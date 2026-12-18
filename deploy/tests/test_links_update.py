import hashlib
import importlib.util
import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tarfile
import tempfile
import threading
import unittest
from types import SimpleNamespace

ROOT = Path(__file__).parents[1]
spec = importlib.util.spec_from_file_location('updater', ROOT / 'update-links.py')
updater = importlib.util.module_from_spec(spec)
spec.loader.exec_module(updater)
spec = importlib.util.spec_from_file_location('receiver_links', ROOT / 'receive-static.py')
receiver = importlib.util.module_from_spec(spec)
spec.loader.exec_module(receiver)
sys.path.insert(0, str(Path(__file__).parent))
from test_receive_static import files as site_files, REVISION  # noqa: E402

OLD = b'console.log("old")\n'
NEW = b'console.log("new")\n'


def sha(data):
    return hashlib.sha256(data).hexdigest()


class Fake:
    def __init__(self, check_ok=True):
        self.calls = []
        self.check_ok = check_ok

    def __call__(self, args, **kwargs):
        self.calls.append(args)
        if '--check' in args:
            return SimpleNamespace(returncode=0 if self.check_ok else 1, stdout='', stderr='')
        return SimpleNamespace(returncode=0, stdout='', stderr='')


def layout(temp):
    base = Path(temp) / 'opt'
    releases = base / 'releases'
    old = releases / 'app-OLD'
    old.mkdir(parents=True)
    (old / 'server.mjs').write_bytes(OLD)
    (old / 'manage.mjs').write_bytes(b'// manage\n')
    (old / 'extra.txt').write_bytes(b'kept\n')
    (base / 'current').symlink_to(old)
    incoming = Path(temp) / 'incoming'
    incoming.mkdir()
    return base, old, incoming


def drop(incoming, data=NEW, revision='a' * 40, declared=None):
    (incoming / 'server.mjs').write_bytes(data)
    (incoming / 'request.json').write_text(json.dumps({'revision': revision, 'files': {'server.mjs': declared or sha(data)}}))


class UpdaterTests(unittest.TestCase):
    def test_new_release_keeps_other_files_and_restarts_only_links_service(self):
        with tempfile.TemporaryDirectory() as temp:
            base, old, incoming = layout(temp)
            drop(incoming)
            run = Fake()
            revision, message = updater.update(base, incoming, run=run, check_health=lambda: True, node='node')
            current = (base / 'current').resolve()
            self.assertNotEqual(current, old)
            self.assertTrue(current.name.startswith('app-gh-aaaaaaaaaaaa-'))
            self.assertEqual((current / 'server.mjs').read_bytes(), NEW)
            self.assertEqual((current / 'extra.txt').read_bytes(), b'kept\n')
            self.assertEqual((old / 'server.mjs').read_bytes(), OLD)
            self.assertIn(['systemctl', 'restart', 'makesns-links.service'], run.calls)
            self.assertFalse(any('entercrews' in ' '.join(c) or 'pm2' in ' '.join(c) or 'nginx' in ' '.join(c) for c in run.calls))
            self.assertIn('updated', message)

    def test_unchanged_files_do_not_restart(self):
        with tempfile.TemporaryDirectory() as temp:
            base, old, incoming = layout(temp)
            drop(incoming, OLD)
            run = Fake()
            _, message = updater.update(base, incoming, run=run, check_health=lambda: True, node='node')
            self.assertEqual((base / 'current').resolve(), old)
            self.assertEqual(run.calls, [])
            self.assertIn('unchanged', message)

    def test_failed_health_check_restores_previous_release(self):
        with tempfile.TemporaryDirectory() as temp:
            base, old, incoming = layout(temp)
            drop(incoming)
            results = iter([False, True])
            run = Fake()
            with self.assertRaisesRegex(updater.UpdateError, 'restored previous'):
                updater.update(base, incoming, run=run, check_health=lambda: next(results), node='node')
            self.assertEqual((base / 'current').resolve(), old)
            self.assertEqual(run.calls.count(['systemctl', 'restart', 'makesns-links.service']), 2)

    def test_syntax_error_never_switches(self):
        with tempfile.TemporaryDirectory() as temp:
            base, old, incoming = layout(temp)
            drop(incoming)
            run = Fake(check_ok=False)
            with self.assertRaisesRegex(updater.UpdateError, 'Syntax'):
                updater.update(base, incoming, run=run, check_health=lambda: True, node='node')
            self.assertEqual((base / 'current').resolve(), old)
            self.assertEqual([p.name for p in (base / 'releases').iterdir()], ['app-OLD'])
            self.assertNotIn(['systemctl', 'restart', 'makesns-links.service'], run.calls)

    def test_checksum_mismatch_symlinks_and_unknown_files_are_refused(self):
        with tempfile.TemporaryDirectory() as temp:
            base, old, incoming = layout(temp)
            drop(incoming, declared='0' * 64)
            with self.assertRaisesRegex(updater.UpdateError, 'Checksum'):
                updater.update(base, incoming, run=Fake(), check_health=lambda: True, node='node')
            (incoming / 'server.mjs').unlink()
            (incoming / 'server.mjs').symlink_to('/etc/passwd')
            (incoming / 'request.json').write_text(json.dumps({'revision': 'a' * 40, 'files': {'server.mjs': '0' * 64}}))
            with self.assertRaises(OSError):
                updater.update(base, incoming, run=Fake(), check_health=lambda: True, node='node')
            (incoming / 'request.json').write_text(json.dumps({'revision': 'a' * 40, 'files': {'server.mjs': '0' * 64, 'evil.sh': '0' * 64}}))
            with self.assertRaisesRegex(updater.UpdateError, 'file list'):
                updater.update(base, incoming, run=Fake(), check_health=lambda: True, node='node')
            (incoming / 'request.json').write_text(json.dumps({'revision': '../x', 'files': {'server.mjs': '0' * 64}}))
            with self.assertRaisesRegex(updater.UpdateError, 'revision'):
                updater.update(base, incoming, run=Fake(), check_health=lambda: True, node='node')
            self.assertEqual((base / 'current').resolve(), old)

    def test_status_file_never_follows_planted_link(self):
        with tempfile.TemporaryDirectory() as temp:
            incoming = Path(temp)
            victim = incoming / 'victim'
            victim.write_text('safe')
            (incoming / ('.status-' + str(os.getpid()))).symlink_to(victim)
            updater.write_status(incoming, 'a' * 40, True, 'ok')
            self.assertEqual(victim.read_text(), 'safe')
            self.assertTrue(json.loads((incoming / 'status.json').read_text())['ok'])


def artifact_with_links(links, declared=None):
    data = site_files()
    manifest = {'schema': 1, 'revision': REVISION, 'files': {n: sha(b) for n, b in data.items()}}
    if declared is not False:
        manifest['links'] = declared if declared is not None else {n: sha(b) for n, b in links.items()}
    stream = io.BytesIO()
    with tarfile.open(fileobj=stream, mode='w:gz') as tar:
        entries = [('manifest.json', json.dumps(manifest).encode()), *[('site/' + n, b) for n, b in data.items()], *[('links/' + n, b) for n, b in links.items()]]
        for name, body in entries:
            info = tarfile.TarInfo(name)
            info.size = len(body)
            tar.addfile(info, io.BytesIO(body))
    stream.seek(0)
    return stream


class ReceiverLinkTests(unittest.TestCase):
    def test_links_are_optional_and_checked(self):
        with tempfile.TemporaryDirectory() as temp:
            manifest = receiver.unpack(artifact_with_links({'server.mjs': NEW, 'manage.mjs': b'm'}), Path(temp))
            self.assertEqual(set(manifest['links']), {'server.mjs', 'manage.mjs'})
        for links, declared, message in [({'server.mjs': NEW}, {'server.mjs': '0' * 64}, 'checksum mismatch'), ({'server.mjs': NEW}, False, 'Unlisted short link'), ({'manage.mjs': b'm'}, None, 'file set mismatch')]:
            with self.subTest(message=message), tempfile.TemporaryDirectory() as temp:
                with self.assertRaisesRegex(receiver.DeployError, message):
                    receiver.unpack(artifact_with_links(links, declared), Path(temp))
        with tempfile.TemporaryDirectory() as temp:
            with self.assertRaisesRegex(receiver.DeployError, 'Unexpected artifact entry'):
                receiver.unpack(artifact_with_links({'evil.sh': b'x'}, {}), Path(temp))

    def test_hand_off_waits_for_matching_root_status(self):
        with tempfile.TemporaryDirectory() as temp:
            source, incoming = Path(temp) / 'src', Path(temp) / 'in'
            source.mkdir()
            incoming.mkdir()
            (source / 'server.mjs').write_bytes(NEW)
            manifest = {'revision': REVISION, 'links': {'server.mjs': sha(NEW)}}
            (incoming / 'status.json').write_text(json.dumps({'revision': 'c' * 40, 'ok': True}))

            def fake_root(_):
                request = json.loads((incoming / 'request.json').read_text())
                self.assertEqual((incoming / 'server.mjs').read_bytes(), NEW)
                (incoming / 'status.json').write_text(json.dumps({'revision': request['revision'], 'ok': True, 'message': 'updated'}))
            status = receiver.request_links_update(source, manifest, incoming=incoming, wait=3, sleep=fake_root)
            self.assertEqual(status['message'], 'updated')
            (incoming / 'status.json').unlink()
            failing = lambda _: (incoming / 'status.json').write_text(json.dumps({'revision': REVISION, 'ok': False, 'message': 'Health check failed'}))
            with self.assertRaisesRegex(receiver.DeployError, 'Health check failed'):
                receiver.request_links_update(source, manifest, incoming=incoming, wait=3, sleep=failing)
            with self.assertRaisesRegex(receiver.DeployError, 'did not finish'):
                receiver.request_links_update(source, manifest, incoming=incoming, wait=2, sleep=lambda _: None)
            with self.assertRaisesRegex(receiver.DeployError, 'setup-links-autodeploy'):
                receiver.request_links_update(source, manifest, incoming=Path(temp) / 'missing', wait=1)


if __name__ == '__main__':
    unittest.main()
