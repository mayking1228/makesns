"""Create the deployment artifact: the static site, plus the short-link service
files only when MAKESNS_INCLUDE_LINKS=1 (the server must run
deploy/setup-links-autodeploy.sh first). Never include data or secrets."""
import os
from pathlib import Path
import hashlib
import json
import re
import subprocess
import sys
import tarfile
import tempfile
import shutil

repo = Path(__file__).resolve().parents[1]
revision = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=repo, text=True).strip()
if not re.fullmatch('[0-9a-f]{40}', revision):
    raise SystemExit('Invalid Git revision')
artifact = Path(sys.argv[1]).resolve()
artifact.parent.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory(prefix='makesns-ci-') as scratch:
    root = Path(scratch)
    shutil.copytree(repo / 'out', root / 'site')
    (root / 'site/deploy-version.json').write_text(json.dumps({'revision': revision}) + '\n')
    hashes = {}
    for path in sorted((root / 'site').rglob('*')):
        if path.is_symlink():
            raise SystemExit('Build contains a symlink')
        if path.is_file():
            hashes[str(path.relative_to(root / 'site'))] = hashlib.sha256(path.read_bytes()).hexdigest()
    manifest = {'schema': 1, 'revision': revision, 'files': hashes}
    if os.environ.get('MAKESNS_INCLUDE_LINKS') == '1':
        (root / 'links').mkdir()
        manifest['links'] = {}
        for name in ('server.mjs', 'manage.mjs'):
            data = (repo / 'services/links' / name).read_bytes()
            (root / 'links' / name).write_bytes(data)
            manifest['links'][name] = hashlib.sha256(data).hexdigest()
    (root / 'manifest.json').write_text(json.dumps(manifest, sort_keys=True) + '\n')
    def mode(info):
        info.uid = info.gid = 0
        info.uname = info.gname = ''
        info.mode = 0o755 if info.isdir() else 0o644
        return info
    with tarfile.open(artifact, 'w:gz') as tar:
        for path in sorted(root.iterdir()):
            tar.add(path, arcname=path.name, filter=mode)
print('Static artifact:', artifact.name, len(hashes), 'files, revision', revision, '+ short-link service' if 'links' in manifest else '(site only)')
