"""Publish only the four reviewed WebP derivatives for the current web release."""
import base64
import fcntl
import hashlib
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile


RELEASE = 'e33f6a8927e48a33e08a889b856405fbec62d698-47089285826-1'
STATE = Path('/srv/umsa-migration/web-publication-state.json')
ASSETS = Path('/srv/umsa-web-releases') / RELEASE / 'application/dist/client'
DIRECTORY = Path('images/portadas-20261201')
EXPECTED = {
    'constructoras-320.webp': '7ae8bfb912aaca4d42c3ea26c6816d930517e3d0b4899607b03294f82e037ecd',
    'consultoria-320.webp': 'b841278043f0db570afa20785e51ce7951cd35c3071661a85d11f68e46e3c4ca',
    'gobierno-320.webp': 'ba19d24bce41833ad53551cfa1cae45b9c8ad3c88fc3206d965c127b4b5b2acb',
    'salud-320.webp': 'efa5f34990117e9b861677718875057dd908cc01e7eea7a4eedd722521abc33e',
}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def verified_entries(payload):
    if payload.keys() != EXPECTED.keys():
        raise RuntimeError('Unexpected thumbnail set')
    entries = {name: base64.b64decode(value, validate=True) for name, value in payload.items()}
    for name, data in entries.items():
        if digest(data) != EXPECTED[name]:
            raise RuntimeError('Unexpected thumbnail digest: ' + name)
    return entries


def acceptable(path, sha):
    if path.is_symlink() or not path.is_file() or digest(path.read_bytes()) != sha:
        raise RuntimeError('Existing path differs from the reviewed asset: ' + path.name)


def install_missing(folder, entries):
    for name in entries:
        path = folder / name
        if path.exists() or path.is_symlink():
            acceptable(path, EXPECTED[name])
    for name, data in entries.items():
        path = folder / name
        if path.exists():
            continue
        fd, temporary = tempfile.mkstemp(prefix='.umsa-menu-', dir=folder)
        try:
            with os.fdopen(fd, 'wb') as stream:
                os.fchmod(stream.fileno(), 0o644)
                stream.write(data)
                stream.flush()
                os.fsync(stream.fileno())
            os.link(temporary, path, follow_symlinks=False)
        finally:
            os.unlink(temporary)
        acceptable(path, EXPECTED[name])


def apply(payload):
    entries = verified_entries(payload)
    if socket.gethostname() != 'srv2101069.hstgr.cloud':
        raise RuntimeError('Wrong host')
    with open('/run/umsa-web-publish.lock', 'rb') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        state = json.loads(STATE.read_bytes())
        unit = 'umsa-web-' + RELEASE + '.service'
        if state['assets'] != str(ASSETS) or state['unit'] != unit:
            raise RuntimeError('Active release changed')
        subprocess.run(['systemctl', 'is-active', '--quiet', unit], check=True)
        target = ASSETS / DIRECTORY
        info = target.stat()
        if target.resolve(strict=True) != target or not target.is_dir() or info.st_uid != 0 or info.st_mode & 0o022:
            raise RuntimeError('Unexpected static directory')
        install_missing(target, entries)
        if json.loads(STATE.read_bytes()) != state:
            raise RuntimeError('Active release changed during the supplement')
        print(json.dumps({'active': RELEASE, 'files': EXPECTED, 'bytes': sum(map(len, entries.values()))}), flush=True)


if __name__ == '__main__' and sys.argv[1:] == ['pack']:
    bundle = {name: base64.b64encode((Path('public') / DIRECTORY / name).read_bytes()).decode()
              for name in EXPECTED}
    verified_entries(bundle)
    print(Path(__file__).read_text())
    print('apply(json.loads(' + repr(json.dumps(bundle)) + '))')
