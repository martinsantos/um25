# Appended to the established static-sharing program by the production workflow.
ACTIVE = '0ed8cf04ff71339eda0daca1c8741944f5f55553-46729193245-2'
RETURNS = ('ce96392b47802e8643db1eb7c57f7b6f5560d724-46622637276-2', '7567a13fd85172a477961281f4a162cf7ec91228-46522177067-1')
TARGETS = (('5271cf82bbd86630ccb304f4e721e867ec6913e1-46495194922-1', 'dist/client'),)
UNIT = 'umsa-share-scenes-20261202.service'
BACKUP_IDLE_STATES = {'inactive', 'failed'}
TRANSPORTS = {'5271cf82bbd86630ccb304f4e721e867ec6913e1-46495194922-1': (2120600057, 396935085, 1796067273680376582, '5811864b86befbeb6a90874eb0aa5546b391a0a4b60735f1df5b76bcbdf652d4'), '870f155f56cdef7424db8a3e27f7fb095e5f5e18-46266386003-1': (2120665594, 396615596, 1795958661434934529, 'eeef3206c6f5e208933b2303d25a4e541fec25ccb787a35f05690fd10e391a41')}


def eligible_package(name, identity):
    require(name not in (ACTIVE, *RETURNS), 'Protected release')
    unit = 'umsa-web-' + name + '.service'
    require(system_state(unit, 'ActiveState') == 'inactive' and
            system_state(unit, 'UnitFileState') == 'disabled', 'Transport release in use')
    require((ROOT/name/'publication.complete').is_file() and
            (ROOT/name/'application/dist/server/entry.mjs').is_file(), 'Installed application missing')
    path = PACKAGE_ROOT / (name + '.tar.gz')
    s = path.lstat()
    require(path.resolve() == path and stat.S_ISREG(s.st_mode) and s.st_nlink == 1 and
            s.st_uid == 0 and not s.st_mode & 0o022, 'Unexpected transport metadata')
    require((s.st_size, s.st_ino, s.st_mtime_ns) == identity[:3], 'Approved transport changed')
    pending_consumers(path)
    with opened(path) as f:
        require(meta(os.fstat(f.fileno())) == meta(s), 'Path changed')
        require(signature(f).hex() == identity[3], 'Local recovery copy checksum mismatch')
        size = exclusive_bytes(f.fileno())
    require(meta(path.lstat()) == meta(s), 'Transport changed during verification')
    return path, meta(s), size


def retire_if_needed(required):
    require(os.environ.get('GITHUB_ACTIONS') == 'true' and required > 10 * 1024**3,
            'Expected a production Actions capacity check')
    with open('/run/umsa-web-publish.lock', 'rb') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        state = guard()
        if free() >= required:
            return
        checked = []
        for name, identity in TRANSPORTS.items():
            path = PACKAGE_ROOT / (name + '.tar.gz')
            if path.exists() or path.is_symlink():
                checked.append(eligible_package(name, identity))
        require(free() + sum(size for _, _, size in checked) >= required,
                'Approved transports would not cover the deployment and backup')
        for path, expected, size in checked:
            if free() >= required:
                break
            require(guard() == state and meta(path.lstat()) == expected, 'Publisher or file changed')
            name = path.name[:-7]
            require(system_state('umsa-web-' + name + '.service','ActiveState') == 'inactive', 'Consumer changed')
            pending_consumers(path)
            path.unlink()
            print(json.dumps({'retired': path.name, 'exclusive_bytes': size,
                              'copied_sha256': TRANSPORTS[name][3]}), flush=True)
        require(free() >= required and guard() == state, 'Insufficient final capacity or state change')


if __name__ == '__main__':
    if sys.argv[1:] == ['command']:
        print(command())
    elif sys.argv[1:] == ['apply']:
        run(True)
    elif sys.argv[1:] == ['verify']:
        verify(sys.stdin)
    elif len(sys.argv) == 3 and sys.argv[1] == 'retire':
        retire_if_needed(int(sys.argv[2]))
    else:
        raise SystemExit('Unknown maintenance operation')
