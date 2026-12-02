# Profile for the maintenance helpers assembled by the workflow.
ACTIVE = '9e21d0dfbe4293a9948cc25fe14716cd1eee8bbf-46863146985-1'
RETURNS = (
    '0ed8cf04ff71339eda0daca1c8741944f5f55553-46729193245-2',
    'ce96392b47802e8643db1eb7c57f7b6f5560d724-46622637276-2',
)
COLD_RELEASES = (
    '7567a13fd85172a477961281f4a162cf7ec91228-46522177067-1',
    '5271cf82bbd86630ccb304f4e721e867ec6913e1-46495194922-1',
    'a934fef9104e1051045cb8ad6b9aa77379bde181-46441393127-1',
    '870f155f56cdef7424db8a3e27f7fb095e5f5e18-46266386003-1',
    '11efebe62dc325a9f9bd292498e300f17b371a34-46259156068-1',
)
TARGETS = tuple((name, 'node_modules') for name in COLD_RELEASES)
UNIT = 'umsa-share-dependencies-20261202.service'
BACKUP_IDLE_STATES = {'inactive'}
TRANSPORT = '7567a13fd85172a477961281f4a162cf7ec91228-46522177067-1'
# size, inode, nanosecond mtime, SHA-256 of the verified Mac copy
IDENTITY = (2120694046, 397131413, 1796076381470106986,
            '88ccb4f844a7ca0d3b7fb82e16be924316ffb68d4c6f54c6ae0fce1e1ee0edef')


def check_transport(remove=False):
    if remove:
        require(os.environ.get('GITHUB_ACTIONS') == 'true', 'Retirement requires the maintenance job')
    with open('/run/umsa-web-publish.lock', 'rb') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        state = guard()
        require(system_state('umsa-active-backup.service', 'Result') == 'success', 'Check last backup')
        path, identity, allocated = eligible_package(TRANSPORT, IDENTITY)
        before = free()
        if remove:
            require(guard() == state, 'Publication or backup changed')
            pending_consumers(path)
            require(meta(path.lstat()) == identity, 'Transport changed before retirement')
            path.unlink()
            directory_fd = os.open(path.parent, os.O_RDONLY | os.O_DIRECTORY)
            try:
                os.fsync(directory_fd)
            finally:
                os.close(directory_fd)
            require(guard() == state and not os.path.lexists(path), 'Incomplete retirement')
        print(json.dumps(dict(package=path.name, retired=remove, copied_sha256=IDENTITY[3],
                              exclusive_bytes=allocated, free_before=before, free_after=free())), flush=True)


if __name__ == '__main__':
    arguments = sys.argv[1:]
    if arguments == ['command']:
        print(command())
    elif arguments == ['apply']:
        run(True)
    elif arguments == ['verify']:
        verify(sys.stdin)
    elif arguments == ['check-transport']:
        check_transport()
    elif arguments == ['retire-transport']:
        check_transport(remove=True)
    else:
        raise SystemExit('Unrecognized maintenance operation')
