"""Release-specific retirement of the encrypted rehearsal verified on the operator's Mac."""
import fcntl
import hashlib
import json
import os
from pathlib import Path
import shutil
import socket
import stat
import subprocess
import sys

STAGE = Path('/srv/umsa-migration')
ACTIVE = '498e32f75c519b19e8108baacdcd57b0736b0239-47519952502-1'
FOLDER = STAGE / 'offsite-encrypted-rehearsals/40609861687-1'
ARCHIVE = FOLDER / 'REHEARSAL-umsa-all-40609861687-1.tar.gz.cms'
EXPECTED_BYTES = 2290761965
EXPECTED_SHA256 = '41703404cbe217ebf94dc067025934dcba30039739479ad1891b26ee1c5bd185'

def require(condition, message):
    if not condition:
        raise RuntimeError(message)

def check_state():
    state = json.loads((STAGE / 'web-publication-state.json').read_text())
    require(state['unit'] == f'umsa-web-{ACTIVE}.service' and
            state['assets'] == f'/srv/umsa-web-releases/{ACTIVE}/application/dist/client',
            'Active release differs from the approved source')
    backup = subprocess.check_output(
        ['systemctl', 'show', 'umsa-active-backup.service', '-pActiveState', '--value'], text=True)
    require(backup.strip() == 'inactive', 'Backup is running or changing state')

def retire(required):
    require(socket.gethostname() == 'srv2101069.hstgr.cloud', 'Unexpected host')
    require(FOLDER.resolve(strict=True) == FOLDER and FOLDER.stat().st_uid == 0 and
            not FOLDER.stat().st_mode & 0o022, 'Unexpected rehearsal directory')
    with open('/run/umsa-web-publish.lock', 'rb') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        check_state()
        available = shutil.disk_usage(STAGE).free
        if available >= required:
            print('Space already sufficient. Kept rehearsal.')
            return
        info = ARCHIVE.lstat()
        require(stat.S_ISREG(info.st_mode) and info.st_uid == 0 and info.st_nlink == 1 and
                info.st_size == EXPECTED_BYTES and not info.st_mode & 0o022, 'Unexpected archive')
        require(available + EXPECTED_BYTES >= required, 'Approved file cannot cover the deficit')
        receipt = json.loads((FOLDER / 'recovery.complete.json').read_text())
        require(receipt['archive'] == ARCHIVE.name and receipt['bytes'] == EXPECTED_BYTES and
                receipt['sha256'] == EXPECTED_SHA256 and receipt['offsite_size_confirmed'] is True and
                receipt['final_cutover_snapshot'] is False, 'Original rehearsal receipt differs')
        digest = hashlib.sha256()
        with os.fdopen(os.open(ARCHIVE, os.O_RDONLY | os.O_NOFOLLOW | os.O_NOATIME), 'rb') as handle:
            for chunk in iter(lambda: handle.read(4 * 1024**2), b''):
                digest.update(chunk)
        require(digest.hexdigest() == EXPECTED_SHA256, 'Archive differs from the verified Mac copy')
        users = subprocess.run(['lsof', '-t', '--', str(ARCHIVE)], capture_output=True)
        require(users.returncode == 1 and not users.stdout and not users.stderr, 'Archive use is uncertain')
        check_state()
        require(ARCHIVE.lstat() == info, 'Archive changed during verification')
        available = shutil.disk_usage(STAGE).free
        if available >= required:
            print('Space recovered during verification. Kept rehearsal.')
            return
        require(available + EXPECTED_BYTES >= required, 'Free space changed during verification')
        ARCHIVE.unlink()
        free = shutil.disk_usage(STAGE).free
        print(json.dumps({'retired': ARCHIVE.name, 'sha256': digest.hexdigest(),
                          'bytes': EXPECTED_BYTES, 'available_before': available, 'available_after': free}))
        require(free >= required, 'Insufficient space for transfer')

if __name__ == '__main__':
    threshold = int(sys.argv[1])
    require(threshold > 10 * 1024**3, 'Missing backup reserve')
    retire(threshold)
