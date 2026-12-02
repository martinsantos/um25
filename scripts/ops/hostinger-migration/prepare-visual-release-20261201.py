"""Share identical XFS blocks in the approved inactive UMSA installation."""
import fcntl
import hashlib
import json
import os
from pathlib import Path
import shlex
import socket
import stat
import struct
import subprocess
import sys
import time

ROOT = Path('/srv/umsa-web-releases')
STATE = Path('/srv/umsa-migration/web-publication-state.json')
UNIT = 'umsa-share-portadas-20261201.service'
ACTIVE = 'ce96392b47802e8643db1eb7c57f7b6f5560d724-46622637276-2'
RETURNS = (
    '7567a13fd85172a477961281f4a162cf7ec91228-46522177067-1',
    '5271cf82bbd86630ccb304f4e721e867ec6913e1-46495194922-1',
)
TARGETS = (
    ('a934fef9104e1051045cb8ad6b9aa77379bde181-46441393127-1', 'dist/client'),
)
HDR = struct.Struct('=QQIIII')
EXT = struct.Struct('=QQQQQIIII')
CHUNK = 8 * 1024 * 1024

def require(condition, description):
    if not condition:
        raise RuntimeError(description)

def system_state(unit, prop):
    return subprocess.check_output(['systemctl', 'show', unit, '-p', prop, '--value'], text=True).strip()

BACKUP_IDLE_STATES = {'inactive'}


def guard():
    require(socket.gethostname() == 'srv2101069.hstgr.cloud', 'Wrong host')
    active = ROOT / ACTIVE / 'application/dist/client'
    require(system_state('umsa-active-backup.service', 'ActiveState') in BACKUP_IDLE_STATES, 'Backup running or in transition')
    current = json.loads(STATE.read_bytes())
    require(current['assets'] == str(active) and current['unit'] == 'umsa-web-' + ACTIVE + '.service', 'Active installation changed')
    require(system_state(current['unit'], 'ActiveState') == 'active', 'Web service inactive')
    installed = [p for p in ROOT.glob('*/publication.complete') if (p.parent/'application/dist/server/entry.mjs').is_file()]
    installed.sort(key=lambda p: p.stat().st_mtime_ns, reverse=True)
    require([p.parent.name for p in installed[:3]] == [ACTIVE, *RETURNS], 'Protected versions changed')
    for name, scope in TARGETS:
        unit = 'umsa-web-' + name + '.service'
        require(system_state(unit, 'ActiveState') == 'inactive' and system_state(unit, 'UnitFileState') == 'disabled', 'Target in use')
        require(name not in (ACTIVE, *RETURNS), 'Protected target')
        directory = ROOT / name / 'application' / scope
        require(directory.is_dir() and directory.resolve() == directory
                and (ROOT / name / 'publication.complete').is_file(), 'Unexpected target path')
    require(active.resolve() == active, 'Unexpected reference path')
    return current

def opened(path, writable=False):
    flags = os.O_NOFOLLOW | os.O_NOATIME | (os.O_RDWR if writable else os.O_RDONLY)
    return os.fdopen(os.open(path, flags), 'r+b' if writable else 'rb')

def signature(stream):
    h = hashlib.sha256()
    for block in iter(lambda: stream.read(1024*1024), b''):
        h.update(block)
    return h.digest()

def meta(st):
    return (st.st_dev, st.st_ino, st.st_nlink, st.st_size, st.st_mode, st.st_uid, st.st_gid, st.st_mtime_ns)

def manifest(root):
    records = {}
    for folder, dirs, files in os.walk(root, followlinks=False, onerror=raise_error):
        for name in dirs + files:
            p = Path(folder) / name
            st = p.lstat()
            content = None
            if stat.S_ISREG(st.st_mode):
                with opened(p) as stream:
                    require(meta(os.fstat(stream.fileno())) == meta(st), 'File changed during inventory')
                    content = signature(stream)
            elif stat.S_ISLNK(st.st_mode):
                content = os.readlink(p)
            records[p.relative_to(root)] = (meta(st), content)
    return records

def raise_error(error):
    raise error

def exclusive_bytes(fd):
    start = total = 0
    while True:
        buf = bytearray(HDR.pack(start, 2**64-1-start, 0, 0, 128, 0) + bytes(EXT.size * 128))
        fcntl.ioctl(fd, 0xC020660B, buf, True)
        count = HDR.unpack_from(buf)[3]
        if not count:
            return total
        for index in range(count):
            logical, _, length, _, _, flags, *_ = EXT.unpack_from(buf, HDR.size + index * EXT.size)
            require(length > 0 and logical >= start, 'Invalid FIEMAP extent')
            if not flags & ~(1 | 0x800):
                total += length
            start = logical + length
        if flags & 1:
            return total

def share(source, dest, size):
    for offset in range(0, size, CHUNK):
        length = min(CHUNK, size-offset)
        buf = bytearray(struct.pack('=QQHHI', offset, length, 1, 0, 0) + struct.pack('=qQQiI', dest, offset, 0, 0, 0))
        fcntl.ioctl(source, 0xC0189436, buf, True)
        _, _, done, status, _ = struct.unpack_from('=qQQiI', buf, 24)
        require(status == 0 and done == length, 'XFS did not confirm identical range')

def free():
    s = os.statvfs(ROOT)
    return s.f_bavail * s.f_frsize

def release(name, scope, reference, active, apply):
    target = ROOT / name / 'application' / scope
    entries = manifest(target)
    initial = free()
    before = after = count = 0
    for k, (m, digest) in entries.items():
        if k not in reference or not stat.S_ISREG(m[4]) or m[2] != 1 or not m[3] or m[5] != 0 or m[4] & 0o022:
            continue
        original, h = reference[k]
        if not stat.S_ISREG(original[4]) or original[2] != 1 or original[3:7] != m[3:7] or h != digest:
            continue
        require(original[0] == m[0] and original[1] != m[1], 'Unexpected identity')
        with opened(active/k) as src, opened(target/k, apply) as dst:
            require(meta(os.fstat(src.fileno())) == original and meta(os.fstat(dst.fileno())) == m, 'File changed after comparison')
            size = exclusive_bytes(dst.fileno())
            before += size
            if apply and size:
                share(src.fileno(), dst.fileno(), m[3])
            after += exclusive_bytes(dst.fileno()) if apply else size
            count += 1
    if apply:
        require(manifest(target) == entries and manifest(active) == reference, 'File identity or content changed')
    guard()
    print(json.dumps(dict(target=name, scope=scope, mode='apply' if apply else 'inspect', pairs=count, exclusive_before=before, exclusive_after=after, recovered=before-after, free_before=initial, free_after=free(), checked_entries=len(entries))), flush=True)

def command():
    writable = ' '.join(str(ROOT / name / 'application' / scope) for name, scope in TARGETS)
    properties = [
        'ProtectSystem=strict', 'ReadWritePaths=' + writable,
        'ProtectHome=yes', 'PrivateNetwork=yes', 'PrivateTmp=yes',
        'NoNewPrivileges=yes', 'RestrictAddressFamilies=AF_UNIX',
        'CapabilityBoundingSet=CAP_DAC_OVERRIDE CAP_FOWNER',
        'UMask=0077', 'Nice=19', 'IOSchedulingClass=idle', 'RuntimeMaxSec=25min',
    ]
    return shlex.join([
        'systemd-run', '--quiet', '--wait', '--pipe', '--collect', '--service-type=exec',
        '--unit=' + UNIT, *['--property=' + value for value in properties],
        '/usr/bin/python3', '-IBu', '-', 'apply',
    ])


def run(apply):
    if apply:
        groups = Path('/proc/self/cgroup').read_text().splitlines()
        require(any(line.split(':', 2)[-1] == '/system.slice/' + UNIT for line in groups),
                'Apply only in the designated transient unit')
        for name in (ACTIVE, *RETURNS):
            require(os.statvfs(ROOT / name / 'application').f_flag & os.ST_RDONLY,
                    'Expected read-only protected application')
        for name, scope in TARGETS:
            require(not os.statvfs(ROOT / name / 'application' / scope).f_flag & os.ST_RDONLY,
                    'Expected writable approved directory')
    with open('/run/umsa-web-publish.lock', 'rb') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        state = guard()
        for name, scope in TARGETS:
            require(guard() == state, 'Publisher state changed')
            active = ROOT / ACTIVE / 'application' / scope
            require(active.is_dir() and active.resolve() == active, 'Unexpected reference directory')
            release(name, scope, manifest(active), active, apply)
        require(guard() == state, 'Publisher state changed')


def verify(stream):
    rows = [json.loads(line) for line in stream if line.strip()]
    require([(row['target'], row['scope']) for row in rows] == list(TARGETS), 'Unexpected receipts')
    for row in rows:
        require(row['mode'] == 'apply' and row['pairs'] > 0 and row['exclusive_after'] == 0
                and row['recovered'] == row['exclusive_before'] >= 0, 'Incomplete sharing')
    print('Verified physical bytes recovered:', sum(row['recovered'] for row in rows))


PACKAGE_RELEASE = 'a934fef9104e1051045cb8ad6b9aa77379bde181-46441393127-1'
PACKAGE_ROOT = Path('/srv/umsa-migration/incoming')
PACKAGE_BYTES = 2120660357
PACKAGE_COPIED_SHA256 = '523b23875f5d46f1fba119e03a951fd69121f88fbfd95cd668773b93dbed5d69'
PACKAGE_INODE = 396862497
PACKAGE_MTIME = 1796050004228511643


def pending_consumers(package):
    handles = subprocess.run(['/usr/bin/lsof', '-t', '--', str(package)],
                             capture_output=True, text=True)
    require(handles.returncode == 1 and not handles.stdout and not handles.stderr,
            'The approved package is open or lsof did not complete cleanly')


def retire(required):
    require(os.environ.get('GITHUB_ACTIONS') == 'true', 'Retire only through Actions')
    require(required > 10 * 1024**3, 'Invalid publisher space requirement')
    package = PACKAGE_ROOT / (PACKAGE_RELEASE + '.tar.gz')
    with open('/run/umsa-web-publish.lock', 'rb') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        state = guard()
        before = free()
        if before >= required:
            print(json.dumps({'retired': False, 'available': before}))
            return
        require(PACKAGE_RELEASE not in (ACTIVE, *RETURNS), 'Protected package')
        unit = 'umsa-web-' + PACKAGE_RELEASE + '.service'
        require(system_state(unit, 'ActiveState') == 'inactive' and
                system_state(unit, 'UnitFileState') == 'disabled', 'Package release in use')
        release = ROOT / PACKAGE_RELEASE
        require((release / 'publication.complete').is_file() and
                (release / 'application/dist/server/entry.mjs').is_file(),
                'Installed release or receipt missing')
        check = package.lstat()
        require(package.resolve() == package and stat.S_ISREG(check.st_mode) and
                check.st_nlink == 1 and check.st_uid == 0 and not check.st_mode & 0o022 and
                (check.st_size, check.st_ino, check.st_mtime_ns) ==
                (PACKAGE_BYTES, PACKAGE_INODE, PACKAGE_MTIME), 'Approved transport changed')
        require(before + check.st_blocks * 512 >= required, 'The approved package would not give enough space')
        pending_consumers(package)
        with opened(package) as handle:
            require(meta(os.fstat(handle.fileno())) == meta(check) and
                    signature(handle).hex() == PACKAGE_COPIED_SHA256,
                    'Hostinger package does not match the verified copy')
            require(free() + exclusive_bytes(handle.fileno()) >= required,
                    'Exclusive package blocks would not cover the remaining deficit')
            require(meta(package.lstat()) == meta(check), 'Transport changed during read')
        require(guard() == state, 'Publisher state changed')
        pending_consumers(package)
        require(meta(package.lstat()) == meta(check), 'Transport changed before retirement')
        package.unlink()
        available = free()
        deadline = time.monotonic() + 30
        while available < required and time.monotonic() < deadline:
            time.sleep(1)
            available = free()
        require(guard() == state, 'Publisher state changed after retirement')
        require(available >= required, f'Available {available} bytes, required {required}')
        print(json.dumps({'retired': True, 'package': package.name, 'sha256': PACKAGE_COPIED_SHA256,
                          'available_before': before, 'available': available}))


if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == 'retire':
        retire(int(sys.argv[2]))
    elif sys.argv[1:] == ['command']:
        print(command())
    elif sys.argv[1:] == ['verify']:
        verify(sys.stdin)
    elif sys.argv[1:] in (['inspect'], ['apply']):
        run(sys.argv[1] == 'apply')
    else:
        raise SystemExit('Expected command, inspect, apply or verify')
