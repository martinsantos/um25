#!/usr/bin/env python3
"""Publish a fresh UMSA build on Hostinger; keep releases, data and other services."""
import errno
import fcntl
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import socket
import stat
import struct
import subprocess
import sys
import tarfile
import time

STAGE = Path('/srv/umsa-migration')
RELEASES = Path('/srv/umsa-web-releases')
FRONT = Path('/srv/umsa-clean-proxy/nginx/nginx.conf')
PUBLIC_ROOT = Path('/srv/umsa-public-vhosts')
PUBLIC_FRONT = STAGE / 'sitrep-public-ingress/40607817805-1/nginx.conf'
STATE = STAGE / 'web-publication-state.json'
INITIAL = {'port': 4321, 'unit': 'umsa-clean-astro-ultimamilla.service',
           'config': '/srv/umsa-clean-proxy/nginx',
           'assets': '/srv/umsa-clean-apps/astro-ultimamilla/dist/client'}
ROUTES = ('/', '/servicios', '/antecedentes', '/estilo/fuentes/plantilla', '/status/')
PROC = Path('/proc')
TRANSIENT_CURL_ERRORS = frozenset((7, 18, 28, 52, 55, 56, 92))
REVIEWED_STATIC_SOURCE = 'cece4f1bf457dddf372b19318ea91d285c2be7ea-47850450330-1'
BACKUP_RESERVE = 10 * 1024**3
DEDUPE_RANGE = 0xC0189436
DEDUPE_CHUNK = 8 * 1024**2


def static_digest(fd):
    digest = hashlib.sha256()
    os.lseek(fd, 0, os.SEEK_SET)
    for chunk in iter(lambda: os.read(fd, 1024**2), b''):
        digest.update(chunk)
    return digest.digest()


def static_identity(info):
    return (info.st_dev, info.st_ino, info.st_mode, info.st_nlink, info.st_size,
            info.st_uid, info.st_gid, info.st_mtime_ns, info.st_ctime_ns)


def share_static_ranges(source_fd, candidate_fd, size):
    for offset in range(0, size, DEDUPE_CHUNK):
        length = min(DEDUPE_CHUNK, size - offset)
        request = bytearray(struct.pack('=QQHHI', offset, length, 1, 0, 0)
                            + struct.pack('=qQQiI', candidate_fd, offset, 0, 0, 0))
        fcntl.ioctl(source_fd, DEDUPE_RANGE, request, True)
        _, _, shared, status, _ = struct.unpack_from('=qQQiI', request, 24)
        if status != 0 or shared != length:
            raise RuntimeError('Filesystem did not confirm an identical static range')


def share_candidate_static(source, candidate, minimum_size=65536):
    """Deduplicate only byte-identical regular files in the unpublished candidate."""
    if source.resolve(strict=True) != source or candidate.resolve(strict=True) != candidate:
        raise RuntimeError('Unexpected static root symlink')
    if source == candidate or source in candidate.parents or candidate in source.parents:
        raise RuntimeError('Static release roots must be distinct')
    free_before = shutil.disk_usage(candidate).free
    files = logical = 0
    read_flags = os.O_NOFOLLOW | getattr(os, 'O_NOATIME', 0)
    for folder, _, names in os.walk(candidate, followlinks=False):
        target_folder = Path(folder)
        source_folder = source / target_folder.relative_to(candidate)
        if not source_folder.is_dir() or source_folder.resolve() != source_folder:
            continue
        for name in names:
            target = target_folder / name
            reference = source_folder / name
            target_stat = target.lstat()
            if not stat.S_ISREG(target_stat.st_mode) or target_stat.st_nlink != 1 or target_stat.st_size < minimum_size:
                continue
            try:
                ref_stat = reference.lstat()
            except FileNotFoundError:
                continue
            if not stat.S_ISREG(ref_stat.st_mode) or ref_stat.st_dev != target_stat.st_dev or ref_stat.st_size != target_stat.st_size:
                continue
            if ref_stat.st_ino == target_stat.st_ino:
                raise RuntimeError('Candidate already shares the active inode')
            with open(reference, 'rb', opener=lambda p, _: os.open(p, read_flags | os.O_RDONLY)) as src, \
                 open(target, 'r+b', opener=lambda p, _: os.open(p, read_flags | os.O_RDWR)) as dst:
                source_fd, candidate_fd = src.fileno(), dst.fileno()
                if (static_identity(os.fstat(source_fd)) != static_identity(ref_stat) or
                        static_identity(os.fstat(candidate_fd)) != static_identity(target_stat)):
                    raise RuntimeError('Static file changed while opening')
                digest = static_digest(source_fd)
                if static_digest(candidate_fd) != digest:
                    continue
                share_static_ranges(source_fd, candidate_fd, target_stat.st_size)
                if static_digest(candidate_fd) != digest:
                    raise RuntimeError('Candidate static content changed after sharing')
            files += 1
            logical += target_stat.st_size
    return {'identical_files': files, 'logical_bytes': logical, 'available_before': free_before,
            'available_after': shutil.disk_usage(candidate).free}



def rehearsal_manifest(root):
    if root.resolve(strict=True) != root or not root.is_dir():
        raise RuntimeError('Unexpected rehearsal directory')
    out = {}
    for path in sorted(root.rglob('*')):
        info = path.lstat()
        if stat.S_ISDIR(info.st_mode):
            continue
        if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or not info.st_size:
            continue
        fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | getattr(os, 'O_NOATIME', 0))
        try:
            if static_identity(os.fstat(fd)) != static_identity(info):
                raise RuntimeError('Rehearsal changed during inventory')
            out[str(path.relative_to(root))] = (info.st_mode, info.st_uid, info.st_gid,
                                               info.st_size, static_digest(fd))
        finally:
            os.close(fd)
    return out


# Offline rehearsal copies approved for this release. Sources stay read-only.
REHEARSAL_PAIRS = (
    ('umsa-public-archive', 'root/fumbling-field/public', 5502,
     'a5c7783aeb60a23efeea2db74303af3678e481b4389c591c20659d64f0850efa'),
    ('directus-uploads', 'opt/directus-admin/uploads', 2141,
     'd740c50a8e898a0da5d69d123b1508f44a26e005b71d71fbfc2545d694c2f23d'),
)
REHEARSAL_IDS = ('40586524354-1', '40593832809-1')


def manifest_digest(manifest):
    checksum = hashlib.sha256()
    for name, (mode, uid, gid, size, digest) in sorted(manifest.items()):
        entry = json.dumps([name, mode, uid, gid, size, digest.hex()], separators=(',', ':'))
        checksum.update(entry.encode() + b'\n')
    return checksum.hexdigest()


def share_reviewed_rehearsals(required):
    if socket.gethostname() != 'srv2101069.hstgr.cloud' or not re.fullmatch(r'[0-9]+', required):
        raise RuntimeError('Unexpected destination or disk budget')
    if (STAGE / '.target').read_text().strip() != '179.198.115.115':
        raise RuntimeError('Wrong Hostinger target')
    root = STAGE / 'mutable-rehearsals'
    with open('/run/umsa-web-publish.lock', 'rb') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        state = json.loads(STATE.read_text())
        if state['assets'] != str(RELEASES / REVIEWED_STATIC_SOURCE / 'application/dist/client'):
            raise RuntimeError('Active installation changed')
        backup = subprocess.check_output(['systemctl', 'show', 'umsa-active-backup.service',
                                          '-p', 'ActiveState', '--value'], text=True).strip()
        if backup != 'inactive':
            raise RuntimeError('Backup is busy')
        available = shutil.disk_usage(root).free
        if available >= int(required):
            print('Rehearsal sharing unnecessary', available, flush=True)
            return
        if available + 3179307008 < int(required):
            raise RuntimeError('Approved rehearsal cannot cover the shortfall')
        reviewed = []
        for scope, source_path, count, expected in REHEARSAL_PAIRS:
            reference = STAGE / 'source' / source_path
            before = rehearsal_manifest(reference)
            if len(before) != count or manifest_digest(before) != expected:
                raise RuntimeError('Historical source differs from the reviewed inventory')
            for rehearsal in REHEARSAL_IDS:
                target = root / rehearsal / scope
                if rehearsal_manifest(target) != before:
                    raise RuntimeError('Rehearsal differs from the reviewed inventory')
                reviewed.append((reference, target, before))

        protected = {path for source, target, _ in reviewed for path in (source, target)}
        for fd in PROC.glob('[0-9]*/fd/*'):
            try:
                use = Path(os.readlink(fd))
            except FileNotFoundError:
                continue
            if use in protected or protected.intersection(use.parents):
                raise RuntimeError('Rehearsal or source in use')

        for source, target, before in reviewed:
            if shutil.disk_usage(root).free >= int(required):
                break
            result = share_candidate_static(source, target, minimum_size=1)
            if (result['identical_files'] != len(before) or rehearsal_manifest(target) != before
                    or rehearsal_manifest(source) != before):
                raise RuntimeError('Content verification failed after sharing identical blocks')
            print(str(target.relative_to(STAGE)), json.dumps(result), flush=True)


def probe_after_reload(url, log, resolve):
    """Allow transport drain after HUP; HTTP and certificate failures stay fatal."""
    deadline = time.monotonic() + 10
    last_error = 'deadline expired'
    for attempt in range(4):
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            break
        budget = min(3, remaining)
        args = ['curl', '--noproxy', '*', '--http1.1', '-fsS', '--max-time', str(budget),
                '--resolve', resolve, '-o', '/dev/null', '-w', '%{http_code}', url]
        try:
            result = subprocess.run(args, stdout=subprocess.PIPE, stderr=log,
                                    text=True, timeout=budget)
            status = result.stdout.strip()
            # An HTTP error is never a reason to retry, even with a stream error.
            if re.fullmatch(r'[45][0-9]{2}', status):
                raise RuntimeError('Publication probe returned HTTP ' + status + ': ' + url)
            if result.returncode == 0:
                if not re.fullmatch(r'[23][0-9]{2}', status):
                    raise RuntimeError('Publication probe returned no valid HTTP status: ' + url)
                return
            if result.returncode not in TRANSIENT_CURL_ERRORS:
                result.check_returncode()
            last_error = 'curl ' + str(result.returncode)
        except subprocess.TimeoutExpired as error:
            partial = error.stdout or ''
            if isinstance(partial, bytes):
                partial = partial.decode(errors='replace')
            if re.fullmatch(r'[45][0-9]{2}', partial.strip()):
                raise RuntimeError('Publication probe returned HTTP ' + partial.strip() + ': ' + url) from error
            last_error = 'curl timeout'
        log.write(('Transport readiness attempt ' + str(attempt + 1) + ': ' + last_error + '\n').encode())
        log.flush()
        remaining = deadline - time.monotonic()
        if attempt < 3 and remaining > 0:
            time.sleep(min(0.25, remaining))
    raise RuntimeError('Publication transport did not recover within 10s/4 attempts: ' + last_error + ': ' + url)


def verify_web_runtime(unit, application, port, expected_pid=None):
    """Tie the real listener to the exact candidate process and entry point."""
    if port not in (4321, 4322):
        raise RuntimeError('Unexpected candidate web port')
    pid = subprocess.check_output(['systemctl', 'show', unit, '-p', 'MainPID', '--value'],
                                  text=True).strip()
    if not re.fullmatch(r'[1-9][0-9]*', pid) or (expected_pid is not None and pid != expected_pid):
        raise RuntimeError('Candidate process is missing or changed during publication')
    command = (PROC / pid / 'cmdline').read_bytes().split(b'\0')
    if command and command[-1] == b'':
        command.pop()
    expected = [b'/usr/bin/node', str(application / 'dist/server/entry.mjs').encode()]
    if command != expected:
        raise RuntimeError('Candidate PID does not execute the reviewed release entry point')
    listeners = subprocess.check_output(['ss', '-H', '-ltnp', 'sport = :' + str(port)], text=True)
    rows = [line.split() for line in listeners.splitlines() if line.strip()]
    if (len(rows) != 1 or len(rows[0]) < 6 or rows[0][3] != '127.0.0.1:' + str(port)
            or not re.search(r'\bpid=' + pid + r',', ' '.join(rows[0][5:]))):
        raise RuntimeError('Candidate PID does not own the expected loopback web listener')
    return pid


def validate_archive(archive):
    regular = set()
    seen = set()
    for member in archive.getmembers():
        name = PurePosixPath(member.name)
        if name.is_absolute() or '..' in name.parts or not name.parts:
            raise ValueError('Unsafe archive path')
        if name.parts[0] not in ('dist', 'node_modules', 'package.json', 'package-lock.json'):
            raise ValueError('Unexpected release payload')
        if name in seen:
            raise ValueError('Duplicate archive member')
        seen.add(name)
        if member.isdev() or member.isfifo():
            raise ValueError('Unsupported archive entry')
        if member.islnk():
            # npm installs esbuild's executable as a hardlink. Only accept a
            # backward reference to a regular member already validated here.
            target = PurePosixPath(member.linkname)
            if target.is_absolute() or '..' in target.parts or target not in regular:
                raise ValueError('Unsafe hardlink target')
            regular.add(name)
        elif member.isfile():
            regular.add(name)
        if member.issym():
            target = PurePosixPath(member.linkname)
            if target.is_absolute():
                raise ValueError('Absolute archive link')
            parts = list(name.parent.parts)
            for item in target.parts:
                if item == '..':
                    if not parts: raise ValueError('Escaping archive link')
                    parts.pop()
                elif item != '.': parts.append(item)
            if not parts or parts[0] != 'node_modules':
                raise ValueError('Link outside dependency tree')


def transform_config(text, previous, root, assets, port):
    return (text.replace(previous['config'], str(root)).replace(previous['assets'], str(assets))
        .replace('http://127.0.0.1:' + str(previous['port']) + ';', 'http://127.0.0.1:' + str(port) + ';'))


VERSIONED_ASSET_CACHE = r'''map "$request_method:$uri:$upstream_status:$upstream_http_cache_control" $umsa_revalidate {
    default "no-cache, no-store, must-revalidate";
    "~^(?:GET|HEAD):/_astro/[^/]+\.[A-Za-z0-9_-]{8}\.[A-Za-z0-9]+:(?:200|206|304):public,\s*max-age=31536000,\s*immutable$" "";
}
map $umsa_revalidate $umsa_revalidate_pragma {
    default "no-cache";
    "" "";
}
map $umsa_revalidate $umsa_revalidate_expires {
    default "0";
    "" "";
}
'''


def keep_versioned_asset_cache(text):
    # Only suppress the proxy's anti-cache headers on successful,
    # content-addressed assets that Astro already marked immutable.
    headers = {
        "add_header Cache-Control 'no-cache, no-store, must-revalidate' always;":
            'add_header Cache-Control $umsa_revalidate always;',
        "add_header Pragma 'no-cache' always;":
            'add_header Pragma $umsa_revalidate_pragma always;',
        "add_header Expires '0' always;":
            'add_header Expires $umsa_revalidate_expires always;',
    }
    if text.startswith(VERSIONED_ASSET_CACHE):
        if any(text.count(new) != 1 or old in text for old, new in headers.items()):
            raise RuntimeError('Unexpected UMSA versioned asset cache policy')
        return text
    for old, new in headers.items():
        if text.count(old) != 1:
            raise RuntimeError('Unexpected UMSA anti-cache header: ' + old)
        text = text.replace(old, new, 1)
    return VERSIONED_ASSET_CACHE + '\n' + text


def public_listeners(text):
    text = re.sub(r'(?m)^\s*listen \[::1\]:(?:80|443)[^;]*;\s*\n', '\n', text)
    text, count = re.subn(r'\blisten 127\.0\.0\.1:(80|443)\b', r'listen 179.198.115.115:\1', text)
    if not count or re.search(r'\blisten\s+(?!179\.198\.115\.115:)', text):
        raise RuntimeError('Unexpected public UMSA listener')
    return text


def atomic_text(path, text, mode=0o600):
    temp = path.with_name(path.name + '.pending')
    with temp.open('x') as stream:
        stream.write(text)
        stream.flush()
        os.fsync(stream.fileno())
    temp.chmod(mode)
    os.replace(temp, path)


def validate_previous(previous):
    if previous == INITIAL:
        return
    root = Path(previous['config'])
    if (root.parent.parent != RELEASES or root.name != 'nginx' or root.is_symlink()
            or not re.fullmatch(r'[0-9a-f]{40}-[0-9]+-[0-9]+', root.parent.name)
            or previous['assets'] != str(root.parent / 'application/dist/client')
            or previous['unit'] != 'umsa-web-' + root.parent.name + '.service'
            or previous['port'] not in (4321, 4322)):
        raise ValueError('Invalid current release state')


def retire_drained_web_release(previous, port):
    """Reclaim only a completed, unreferenced release after proxy workers drained."""
    validate_previous(previous)
    if previous == INITIAL or port not in (4321, 4322) or port == previous['port']:
        raise RuntimeError('Cannot retire the active or an unreviewed web port')
    listeners = subprocess.check_output(['ss', '-H', '-ltnp', 'sport = :' + str(port)], text=True)
    pids = re.findall(r'\bpid=([1-9][0-9]*),', listeners)
    if len(pids) != 1:
        raise RuntimeError('Occupied web port has no unique owner')
    pid = pids[0]
    group = (PROC / pid / 'cgroup').read_text()
    match = re.fullmatch(r'0::/system.slice/(umsa-web-([0-9a-f]{40}-[0-9]+-[0-9]+)\.service)\n?', group)
    if not match or match[1] == previous['unit']:
        raise RuntimeError('Occupied port is not an inactive UMSA release')
    unit, identifier = match.groups()
    root = RELEASES / identifier
    receipt = root / 'publication.complete'
    application = root / 'application'
    if root.is_symlink() or receipt.is_symlink() or application.is_symlink():
        raise RuntimeError('Inactive release paths must not be symlinks')
    retired = json.loads(receipt.read_text())
    validate_previous(retired)
    if retired['unit'] != unit or retired['port'] != port or Path(retired['config']).parent != root:
        raise RuntimeError('Inactive release receipt does not match the listener')
    verify_web_runtime(unit, application, port, pid)
    current_application = Path(previous['assets']).parents[1]
    verify_web_runtime(previous['unit'], current_application, previous['port'])
    # Inspect effective configurations in memory; never log credentials they may contain.
    for config in (FRONT, PUBLIC_FRONT):
        text = subprocess.check_output(['/usr/sbin/nginx', '-T', '-c', str(config)],
                                       stderr=subprocess.STDOUT, text=True)
        if (re.search(r'127\.0\.0\.1:' + str(port) + r'\b', text)
                or not re.search(r'127\.0\.0\.1:' + str(previous['port']) + r'\b', text)):
            raise RuntimeError('A live proxy may still reference the inactive release')
    processes = subprocess.check_output(['ps', '-eo', 'args'], text=True)
    if any(line.lstrip().startswith('nginx: worker process is shutting down') for line in processes.splitlines()):
        raise RuntimeError('Proxy workers have not finished draining; keep the old runtime')
    connections = subprocess.check_output(['ss', '-H', '-tn', 'state', 'established',
        '( sport = :' + str(port) + ' or dport = :' + str(port) + ' )'], text=True)
    if connections.strip():
        raise RuntimeError('Inactive runtime still has established connections')
    if json.loads(STATE.read_text()) != previous:
        raise RuntimeError('Current release changed before retiring the inactive runtime')
    verify_web_runtime(unit, application, port, pid)
    subprocess.run(['systemctl', 'disable', unit], check=True)
    subprocess.run(['systemctl', 'stop', unit], check=True)
    print('Retired drained runtime ' + unit + '; release files retained.', flush=True)


def main(mode, revision, run_id, attempt, expected, share_static='0'):
    os.umask(0o022)
    if mode not in ('rehearse', 'publish') or not re.fullmatch('[0-9a-f]{40}', revision):
        raise ValueError('Invalid mode or revision')
    if not re.fullmatch('[0-9]+', run_id) or not re.fullmatch('[0-9]+', attempt) or not re.fullmatch('[0-9a-f]{64}', expected):
        raise ValueError('Invalid release identity')
    if socket.gethostname() != 'srv2101069.hstgr.cloud' or STAGE.is_symlink() or (STAGE / '.target').read_text().strip() != '179.198.115.115':
        raise RuntimeError('Wrong destination')
    if not (STAGE / 'persist-rehearsal.complete').is_file():
        raise RuntimeError('Persistent target rehearsal must pass first')
    production = (STAGE / 'production.active').is_file()
    if (mode == 'publish') != production:
        raise RuntimeError('Publishing requires the completed migration cutover; rehearsal is pre-cutover only')
    identifier = revision + '-' + run_id + '-' + attempt
    package = STAGE / 'incoming' / (identifier + '.tar.gz')
    if package.is_symlink() or not package.is_file():
        raise RuntimeError('Missing immutable CI package')
    h = hashlib.sha256()
    with package.open('rb') as stream:
        while chunk := stream.read(1024 * 1024): h.update(chunk)
    if h.hexdigest() != expected:
        raise RuntimeError('CI package digest differs')
    lock = open('/run/umsa-web-publish.lock', 'w')
    fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    previous = json.loads(STATE.read_text()) if STATE.exists() else INITIAL.copy()
    validate_previous(previous)
    reviewed_source = RELEASES / REVIEWED_STATIC_SOURCE / 'application/dist/client'
    if share_static not in ('0', '1') or (share_static == '1' and
            (not production or Path(previous['assets']) != reviewed_source)):
        raise RuntimeError('Static sharing does not match this reviewed publication')
    port = 4322 if previous['port'] == 4321 else 4321
    try:
        with socket.socket() as probe:
            probe.bind(('127.0.0.1', port))
    except OSError as error:
        if error.errno != errno.EADDRINUSE:
            raise
        retire_drained_web_release(previous, port)
        with socket.socket() as probe:
            probe.bind(('127.0.0.1', port))
    if RELEASES.is_symlink() or shutil.disk_usage('/srv').free < max(5 * 1024**3, package.stat().st_size * 5):
        raise RuntimeError('Unsafe release root or insufficient free disk')
    RELEASES.mkdir(mode=0o755, exist_ok=True)
    release = RELEASES / identifier
    release.mkdir(mode=0o755)
    application = release / 'application'
    application.mkdir()
    with tarfile.open(package) as archive:
        validate_archive(archive)
    with (release / 'publication.log').open('xb') as log:
        os.chmod(log.name, 0o600)
        def run(args, **kwargs):
            return subprocess.run(args, check=True, stdout=log, stderr=log, **kwargs)
        run(['tar', '--no-same-owner', '-xzf', str(package), '-C', str(application)])
        if not (application / 'dist/server/entry.mjs').is_file() or (application / '.env').exists():
            raise RuntimeError('Incomplete or credential-bearing runtime')
        assets = application / 'dist/client'
        # Preserve historical URLs missing from the new build. Never remove data.
        run(['rsync', '-a', '--ignore-existing', previous['assets'] + '/', str(assets) + '/'])
        if share_static == '1':
            if not STATE.is_file() or json.loads(STATE.read_text()) != previous:
                raise RuntimeError('Active release changed before sharing candidate statics')
            summary = share_candidate_static(reviewed_source, assets, minimum_size=1)
            print('Candidate static sharing: ' + json.dumps(summary), flush=True)
            active_app = reviewed_source.parents[1]
            dependencies = share_candidate_static(
                active_app / 'node_modules', application / 'node_modules', minimum_size=1,
            )
            print('Candidate dependency sharing: ' + json.dumps(dependencies), flush=True)
            if dependencies['available_after'] < BACKUP_RESERVE:
                raise RuntimeError('Candidate would leave insufficient disk for the next backup')
        env = (STAGE / 'clean-astro-ultimamilla.environment').read_text()
        env, count = re.subn(r'(?m)^PORT=.*$', 'PORT="' + str(port) + '"', env)
        if count != 1 or 'HOST="127.0.0.1"' not in env:
            raise RuntimeError('Unexpected reviewed web environment')
        if production and not re.search(r'(?m)^\s*SMTP_(HOST|PORT|USER|PASS)\s*=', env):
            env = env.rstrip('\n') + '\nSMTP_HOST="127.0.0.1"\nSMTP_PORT="25"\n'
        envfile = release / 'web.environment'
        atomic_text(envfile, env)
        unit_name = 'umsa-web-' + identifier + '.service'
        unit = ('[Unit]\nDescription=UMSA verified web release ' + identifier + '\nAfter=network-online.target\n'
            '[Service]\nType=simple\nWorkingDirectory=' + str(application) + '\nEnvironmentFile=' + str(envfile) + '\n'
            'ExecStart=/usr/bin/node ' + str(application / 'dist/server/entry.mjs') + '\n'
            'Restart=on-failure\nRestartSec=3\nUMask=0027\n')
        if not production: unit += 'IPAddressDeny=any\nIPAddressAllow=localhost\n'
        unit += '[Install]\nWantedBy=multi-user.target\n'
        unit_path = Path('/etc/systemd/system') / unit_name
        atomic_text(unit_path, unit, 0o644)
        run(['systemd-analyze', 'verify', str(unit_path)])
        run(['systemctl', 'daemon-reload'])
        old_front = FRONT.read_text()
        front_unit_path = Path('/etc/systemd/system/umsa-clean-front.service')
        old_unit = front_unit_path.read_text()
        if old_unit.count(previous['unit']) != 2:
            raise RuntimeError('Persistent proxy dependencies differ from current web release')
        switched = False
        unit_switched = False
        public_before = {}
        committed = False
        try:
            run(['systemctl', 'start', unit_name])
            for trial in range(30):
                result = subprocess.run(['curl', '-fsS', '--max-time', '3', '-o', '/dev/null',
                    'http://127.0.0.1:' + str(port) + '/'], stdout=log, stderr=log)
                if result.returncode == 0: break
                time.sleep(1)
            else: raise RuntimeError('Candidate did not become ready')
            for route in ROUTES:
                run(['curl', '-fsS', '--max-time', '20', '-o', '/dev/null', 'http://127.0.0.1:' + str(port) + route])
            if production and Path(previous['assets']) == reviewed_source and shutil.disk_usage('/srv').free < BACKUP_RESERVE:
                raise RuntimeError('Insufficient backup reserve before traffic switch')
            candidate_pid = verify_web_runtime(unit_name, application, port)
            config = release / 'nginx'
            shutil.copytree(previous['config'], config)
            changes = 0
            for path in config.rglob('*'):
                if path.is_symlink(): raise RuntimeError('Unexpected proxy config symlink')
                if not path.is_file(): continue
                text = path.read_text()
                changes += text.count('http://127.0.0.1:' + str(previous['port']) + ';')
                text = transform_config(text, previous, config, assets, port)
                if path == config / 'sites-enabled/ultimamilla.com.ar':
                    text = keep_versioned_asset_cache(text)
                path.write_text(text)
            if changes < 1: raise RuntimeError('UMSA upstream missing from active config')
            run(['/usr/sbin/nginx', '-t', '-c', str(config / 'nginx.conf')])
            if mode == 'rehearse':
                run(['systemctl', 'stop', unit_name])
                atomic_text(release / 'rehearsal.complete', 'Candidate HTTP routes and Nginx configuration passed. Live proxy unchanged.\n')
                print('Fresh publisher rehearsal passed. No public route, DNS, database or other service changed.')
                return
            atomic_text(release / 'previous-front.conf', old_front)
            atomic_text(FRONT, 'include ' + str(config / 'nginx.conf') + ';\n', 0o644)
            switched = True
            run(['systemctl', 'reload', 'umsa-clean-front'])
            for route in ROUTES:
                probe_after_reload('https://www.ultimamilla.com.ar' + route, log,
                                   'www.ultimamilla.com.ar:443:127.0.0.1')
            verify_web_runtime(unit_name, application, port, candidate_pid)
            # The live ingress has its own listeners. Switch both UMSA vhosts
            # before retiring the previous Astro port; leave all other vhosts alone.
            if PUBLIC_ROOT.is_symlink() or PUBLIC_FRONT.is_symlink() or not PUBLIC_FRONT.is_file():
                raise RuntimeError('Public ingress is missing or unsafe')
            for name in ('ultimamilla.com.ar', 'directus-admin'):
                destination = PUBLIC_ROOT / (name + '.conf')
                source = config / 'sites-enabled' / name
                if destination.is_symlink() or not destination.is_file() or source.is_symlink() or not source.is_file():
                    raise RuntimeError('Active public UMSA vhost is missing')
                public_before[destination] = destination.read_text()
                atomic_text(release / ('previous-public-' + name + '.conf'), public_before[destination])
                atomic_text(destination, public_listeners(source.read_text()))
            run(['/usr/sbin/nginx', '-t', '-c', str(PUBLIC_FRONT)])
            run(['systemctl', 'reload', 'umsa-sitrep-ingress'])
            for route in ROUTES:
                probe_after_reload('https://www.ultimamilla.com.ar' + route, log,
                                   'www.ultimamilla.com.ar:443:179.198.115.115')
            probe_after_reload('https://sitrep.ultimamilla.com.ar/api/health', log,
                               'sitrep.ultimamilla.com.ar:443:179.198.115.115')
            verify_web_runtime(unit_name, application, port, candidate_pid)
            current = {'port': port, 'unit': unit_name, 'config': str(config), 'assets': str(assets)}
            run(['systemctl', 'enable', unit_name])
            atomic_text(release / 'previous-front.service', old_unit)
            atomic_text(front_unit_path, old_unit.replace(previous['unit'], unit_name), 0o644)
            unit_switched = True
            run(['systemctl', 'daemon-reload'])
            atomic_text(STATE, json.dumps(current) + '\n')
            committed = True
            # Existing workers may still finish requests against the old runtime.
            for trial in range(30):
                processes = subprocess.check_output(['ps', '-eo', 'args'], text=True)
                if 'nginx: worker process is shutting down' not in processes:
                    run(['systemctl', 'disable', previous['unit']])
                    run(['systemctl', 'stop', previous['unit']])
                    break
                time.sleep(2)
            atomic_text(release / 'publication.complete', json.dumps(current) + '\n')
        except Exception:
            if not committed:
                if public_before:
                    for destination, text in public_before.items():
                        atomic_text(destination, text)
                    run(['/usr/sbin/nginx', '-t', '-c', str(PUBLIC_FRONT)])
                    run(['systemctl', 'reload', 'umsa-sitrep-ingress'])
                if unit_switched:
                    atomic_text(front_unit_path, old_unit, 0o644)
                    run(['systemctl', 'daemon-reload'])
                if switched:
                    atomic_text(FRONT, old_front, 0o644)
                    run(['systemctl', 'reload', 'umsa-clean-front'])
                run(['systemctl', 'stop', unit_name])
                run(['systemctl', 'disable', unit_name])
            raise
    print('UMSA release activated and checked on Hostinger. Previous files retained; other services and databases unchanged.')


if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == 'share-reviewed-rehearsals':
        share_reviewed_rehearsals(sys.argv[2])
    else:
        main(*sys.argv[1:])
