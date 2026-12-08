"""Share identical XFS blocks in two reviewed inactive UMSA installations."""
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

ROOT = Path('/srv/umsa-web-releases')
STATE = Path('/srv/umsa-migration/web-publication-state.json')
UNIT = 'umsa-share-blocks-20261130.service'
ACTIVE = 'e3ee14d73fdd71cdbcb287b8f5f1afc4f054ca38-46279710636-1'
RETURNS = (
    '870f155f56cdef7424db8a3e27f7fb095e5f5e18-46266386003-1',
    '11efebe62dc325a9f9bd292498e300f17b371a34-46259156068-1',
)
TARGETS = (
    ('8ed527635d8c0f3bbdf869c7cb31c3d38457df05-45209428218-1', 'dist/client'),
    ('369af42b1a91bf54c95588bc15058fdb82a0b153-46056191122-1', 'node_modules'),
)
HDR = struct.Struct('=QQIIII')
EXT = struct.Struct('=QQQQQIIII')
CHUNK = 8 * 1024 * 1024

def require(condition, description):
    if not condition:
        raise RuntimeError(description)

def system_state(unit, prop):
    return subprocess.check_output(['systemctl', 'show', unit, '-p', prop, '--value'], text=True).strip()

STAGE = Path('/srv/umsa-migration')
REHEARSALS = {'40586524354-1', '40593832809-1'}

def directories(name, scope):
    if name in REHEARSALS:
        require(scope == 'directus-uploads', 'Unexpected rehearsal scope')
        return (STAGE / 'source/opt/directus-admin/uploads',
                STAGE / 'mutable-rehearsals' / name / scope)
    return ROOT / ACTIVE / 'application' / scope, ROOT / name / 'application' / scope

def guard():
    require(socket.gethostname() == 'srv2101069.hstgr.cloud', 'Wrong host')
    active = ROOT / ACTIVE / 'application/dist/client'
    require(system_state('umsa-active-backup.service', 'ActiveState') == 'inactive', 'Backup running or in transition')
    current = json.loads(STATE.read_bytes())
    require(current['assets'] == str(active) and current['unit'] == 'umsa-web-' + ACTIVE + '.service', 'Active installation changed')
    require(system_state(current['unit'], 'ActiveState') == 'active', 'Web service inactive')
    installed = [p for p in ROOT.glob('*/publication.complete') if (p.parent/'application/dist/server/entry.mjs').is_file()]
    installed.sort(key=lambda p: p.stat().st_mtime_ns, reverse=True)
    require([p.parent.name for p in installed[:3]] == [ACTIVE, *RETURNS], 'Protected versions changed')
    for name, scope in TARGETS:
        reference, target = directories(name, scope)
        require(reference.is_dir() and reference.resolve() == reference and
                target.is_dir() and target.resolve() == target, 'Unexpected target or reference')
        if name in REHEARSALS:
            continue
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
    _, target = directories(name, scope)
    entries = manifest(target)
    initial = free()
    before = after = count = 0
    for k, (m, digest) in entries.items():
        if k not in reference or not stat.S_ISREG(m[4]) or m[2] != 1 or not m[3] or (m[5] != (1000 if name in REHEARSALS else 0)) or m[4] & 0o022:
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

def command(profile=()):
    writable = ' '.join(str(directories(name, scope)[1]) for name, scope in TARGETS)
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
        '/usr/bin/python3', '-IBu', '-', 'apply', *profile,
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
            require(os.statvfs(directories(name, scope)[0]).f_flag & os.ST_RDONLY, "Expected read-only reference")
            require(not os.statvfs(directories(name, scope)[1]).f_flag & os.ST_RDONLY,
                    'Expected writable approved directory')
    with open('/run/umsa-web-publish.lock', 'rb') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        state = guard()
        for name, scope in TARGETS:
            require(guard() == state, 'Publisher state changed')
            active, _ = directories(name, scope)
            require(active.is_dir() and active.resolve() == active, 'Unexpected reference directory')
            release(name, scope, manifest(active), active, apply)
        require(guard() == state, 'Publisher state changed')


def check_open_files():
    guard()
    for name, scope in TARGETS:
        source, target = directories(name, scope)
        for fd in Path('/proc').glob('[0-9]*/fd/*'):
            try:
                used = Path(os.readlink(fd))
            except FileNotFoundError:
                continue
            require(used != target and target not in used.parents, 'Target in use')


def verify(stream):
    rows = [json.loads(line) for line in stream if line.strip()]
    require([(row['target'], row['scope']) for row in rows] == list(TARGETS), 'Unexpected receipts')
    for row in rows:
        require(row['mode'] == 'apply' and row['pairs'] > 0 and row['exclusive_after'] == 0
                and row['recovered'] == row['exclusive_before'] >= 0, 'Incomplete sharing')
    print('Verified physical bytes recovered:', sum(row['recovered'] for row in rows))


if __name__ == '__main__':
    args = sys.argv[1:]
    profile = args[1:]
    if profile == ['menu-20261205']:
        UNIT = 'umsa-share-menu-20261205.service'
        ACTIVE = '7c295c24ab0a2ef9cb5d20de5195332fa3bc8ecb-47410390702-1'
        RETURNS = ('82b722d812475ae7dea5681053fbf57b1ed9a135-47328657710-1', 'ac982d336b2d943d95d8e3ea5f6ccdec900735a7-47316494291-1')
        TARGETS = (
            ('0ed8cf04ff71339eda0daca1c8741944f5f55553-46729193245-2', 'node_modules'),
            ('0ed8cf04ff71339eda0daca1c8741944f5f55553-46729193245-2', 'dist/client'),
            ('9e21d0dfbe4293a9948cc25fe14716cd1eee8bbf-46863146985-1', 'dist/client'),
        )
    elif profile in (["aa2000-primera"], ["aa2000-segunda"]):
        UNIT = "umsa-share-" + profile[0] + ".service"
        ACTIVE = '279237f182c51914ce672a05c75ac5e13bc543eb-47952742990-1'
        RETURNS = ('17a8832b3683350ea35e3ebe9f564f0edc1a60ae-47936376191-1', 'cece4f1bf457dddf372b19318ea91d285c2be7ea-47850450330-1')
        name = '7451f7c704a8dac4b91fffa6df8bde2a52ec99d9-47713908670-1' if profile[0] == "aa2000-primera" else 'c5cc74da8411fee8fa88f45566174e68822c3ecd-47649639758-1'
        TARGETS = ((name, "dist/client"),)
    elif profile == ['frio-20261208']:
        UNIT = 'umsa-share-frio-20261208.service'
        ACTIVE = 'a7d4266d6c30c52ef02726596d3a28937a92eafb-48050268836-1'
        RETURNS = ('279237f182c51914ce672a05c75ac5e13bc543eb-47952742990-1', '17a8832b3683350ea35e3ebe9f564f0edc1a60ae-47936376191-1')
        TARGETS = (
            ('c5cc74da8411fee8fa88f45566174e68822c3ecd-47649639758-1', 'dist/client'),
            ('40586524354-1', 'directus-uploads'),
            ('40593832809-1', 'directus-uploads'),
            ('7451f7c704a8dac4b91fffa6df8bde2a52ec99d9-47713908670-1', 'node_modules'),
            ('c5cc74da8411fee8fa88f45566174e68822c3ecd-47649639758-1', 'node_modules'),
        )
    elif profile:
        raise SystemExit('Unknown maintenance profile')
    if args == ['check-open-files', 'frio-20261208']:
        check_open_files()
    elif args[:1] == ['command']:
        print(command(profile))
    elif args[:1] == ['verify']:
        verify(sys.stdin)
    elif args[:1] in (['inspect'], ['apply']):
        run(args[0] == 'apply')
    else:
        raise SystemExit('Expected command, inspect, apply or verify')
