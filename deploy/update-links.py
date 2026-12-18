#!/usr/bin/env python3
"""Root-only short-link service updater, started by makesns-links-update.path.

The restricted GitHub deploy account can only drop files into INCOMING. This
script treats them as untrusted: it re-checks every checksum, refuses links and
special files, checks the syntax, switches /opt/makesns-links/current to a new
release, restarts only makesns-links.service and rolls back if health fails.
It never touches the CRM, Nginx, the database or other services.
"""
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
import tempfile
import time
import urllib.request

BASE = Path('/opt/makesns-links')
INCOMING = Path('/var/lib/makesns-links-incoming')
SERVICE = 'makesns-links.service'
HEALTH = 'http://127.0.0.1:3015/api/short-links/health'
ALLOWED = ('server.mjs', 'manage.mjs')
KEEP_RELEASES = 6


class UpdateError(Exception):
    pass


def require(ok, message):
    if not ok:
        raise UpdateError(message)


def read_untrusted(path, limit):
    fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW)
    try:
        info = os.fstat(fd)
        require(stat.S_ISREG(info.st_mode), 'Not a regular file: ' + path.name)
        require(info.st_size <= limit, 'File too large: ' + path.name)
        with os.fdopen(fd, 'rb', closefd=False) as source:
            return source.read(limit + 1)
    finally:
        os.close(fd)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def node_binary(run=subprocess.run):
    shown = run(['systemctl', 'show', SERVICE, '-p', 'ExecStart', '--value'], capture_output=True, text=True, timeout=10).stdout
    match = re.search(r'path=(\S+)', shown)
    candidate = match.group(1) if match else ''
    if candidate and os.path.basename(candidate).startswith('node') and os.access(candidate, os.X_OK):
        return candidate
    found = shutil.which('node', path='/usr/local/bin:/usr/bin:/bin')
    require(found, 'Node.js not found')
    return found


def healthy(url=HEALTH, attempts=15, sleep=time.sleep):
    for _ in range(attempts):
        try:
            with urllib.request.urlopen(url, timeout=3) as response:
                if json.loads(response.read(4096)).get('ok') is True:
                    return True
        except Exception:
            pass
        sleep(1)
    return False


def switch(base, target):
    temporary = base / ('.current-next-' + str(os.getpid()))
    temporary.unlink(missing_ok=True)
    temporary.symlink_to(target)
    os.replace(temporary, base / 'current')


def prune(releases, keep_paths, keep=KEEP_RELEASES):
    made = sorted((p for p in releases.iterdir() if p.is_dir() and not p.is_symlink() and p.name.startswith('app-gh-')), key=lambda p: p.stat().st_mtime, reverse=True)
    for old in made[keep:]:
        if old.resolve() not in keep_paths:
            shutil.rmtree(old)


def write_status(incoming, revision, ok, message):
    temporary = incoming / ('.status-' + str(os.getpid()))
    temporary.unlink(missing_ok=True)
    # The folder is writable by the deploy account: never follow a planted link.
    fd = os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o644)
    os.fchmod(fd, 0o644)
    with os.fdopen(fd, 'w') as out:
        out.write(json.dumps({'revision': revision, 'ok': ok, 'message': message, 'finished_at': int(time.time())}) + '\n')
    os.replace(temporary, incoming / 'status.json')


def update(base=BASE, incoming=INCOMING, run=subprocess.run, check_health=healthy, node=None):
    request = json.loads(read_untrusted(incoming / 'request.json', 64 * 1024))
    revision = request.get('revision', '')
    require(isinstance(revision, str) and re.fullmatch(r'[0-9a-f]{40}', revision), 'Invalid revision')
    files = request.get('files')
    require(isinstance(files, dict) and 'server.mjs' in files and set(files) <= set(ALLOWED), 'Invalid file list')
    payload = {}
    for name, expected in files.items():
        require(isinstance(expected, str) and re.fullmatch(r'[0-9a-f]{64}', expected), 'Invalid checksum')
        data = read_untrusted(incoming / name, 1024 * 1024)
        require(sha(data) == expected, 'Checksum mismatch: ' + name)
        payload[name] = data
    current = base / 'current'
    require(current.is_symlink(), 'current is not a symlink')
    previous_link = os.readlink(current)
    previous = current.resolve(strict=True)
    releases = (base / 'releases').resolve(strict=True)
    require(previous.parent == releases and (previous / 'server.mjs').is_file(), 'Unexpected current release')
    if all((previous / name).is_file() and sha((previous / name).read_bytes()) == sha(data) for name, data in payload.items()):
        return revision, 'unchanged (no restart)'
    release = Path(tempfile.mkdtemp(prefix='app-gh-' + revision[:12] + '-', dir=releases))
    try:
        for item in previous.iterdir():
            if item.is_file() and not item.is_symlink():
                shutil.copy2(item, release / item.name)
        reference = (previous / 'server.mjs').stat()
        for name, data in payload.items():
            (release / name).write_bytes(data)
        for item in release.iterdir():
            os.chown(item, reference.st_uid, reference.st_gid)
            item.chmod(stat.S_IMODE(reference.st_mode))
        os.chown(release, previous.stat().st_uid, previous.stat().st_gid)
        release.chmod(stat.S_IMODE(previous.stat().st_mode))
        node = node or node_binary(run)
        checked = run([node, '--check', str(release / 'server.mjs')], capture_output=True, text=True, timeout=30)
        require(checked.returncode == 0, 'Syntax check failed')
    except BaseException:
        shutil.rmtree(release, ignore_errors=True)
        raise
    target = str(releases / release.name) if os.path.isabs(previous_link) else 'releases/' + release.name
    switch(base, target)
    run(['systemctl', 'restart', SERVICE], check=False, timeout=60)
    if not check_health():
        switch(base, previous_link)
        run(['systemctl', 'restart', SERVICE], check=False, timeout=60)
        restored = check_health()
        raise UpdateError('Health check failed; restored previous release' + ('' if restored else ' (previous release is also unhealthy, check journalctl -u ' + SERVICE + ')'))
    prune(releases, {release.resolve(), previous.resolve()})
    return revision, 'updated to ' + revision[:12] + ' (previous kept: ' + previous.name + ')'


def main():
    require(os.geteuid() == 0, 'Run as root')
    if not (INCOMING / 'request.json').exists():
        return
    with open('/run/makesns-links-update.lock', 'w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        revision = 'unknown'
        try:
            try:
                revision = json.loads(read_untrusted(INCOMING / 'request.json', 64 * 1024)).get('revision', 'unknown')
            except Exception:
                pass
            revision, message = update()
            write_status(INCOMING, revision, True, message)
            print('MakeSNS links ' + message, flush=True)
        except Exception as error:
            message = str(error) if isinstance(error, UpdateError) else type(error).__name__
            write_status(INCOMING, revision if isinstance(revision, str) else 'unknown', False, message)
            print('MakeSNS links update failed: ' + message, file=sys.stderr, flush=True)
        finally:
            for name in ('request.json', *ALLOWED):
                (INCOMING / name).unlink(missing_ok=True)


if __name__ == '__main__':
    main()
