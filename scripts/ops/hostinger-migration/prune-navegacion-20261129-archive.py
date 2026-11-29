# Loaded after the reviewed one-archive operations in Hostinger production CI.
ACTIVE = '870f155f56cdef7424db8a3e27f7fb095e5f5e18-46266386003-1'
RETAIN = ('870f155f56cdef7424db8a3e27f7fb095e5f5e18-46266386003-1', '11efebe62dc325a9f9bd292498e300f17b371a34-46259156068-1', 'e1cf12e570d297af88bf10effba10ba75169869c-46194065088-1')
RETIRED = ('22d51a5e7b55947a320ce8a976eaf3e63b1c368e-45722065914-1',)
FREE_EXPECTED = 2120450048
EXPECTED_ARCHIVE_SIZES = {'22d51a5e7b55947a320ce8a976eaf3e63b1c368e-45722065914-1': 2120449381}
VERIFIED_ARCHIVE_SHA256 = '3051098ea4d03e061fe25852e6694ee29e16ca8b38e26d98104c813a652613fd'
previous_snapshot = snapshot_exact


def snapshot_exact(required):
    snapshot, check_consumers = previous_snapshot(required)
    if snapshot['status'] == 'ready':
        (artifact,) = reviewed_targets()
        reviewed = snapshot['artifacts'][str(artifact)]['meta']
        with os.fdopen(os.open(artifact, os.O_RDONLY | os.O_NOFOLLOW | os.O_NOATIME), 'rb') as handle:
            if metadata(os.fstat(handle.fileno())) != reviewed:
                raise RuntimeError('Transport changed since the guarded inspection')
            hasher = hashlib.sha256()
            for block in iter(lambda: handle.read(4 * 1024 * 1024), b''):
                hasher.update(block)
            checksum = hasher.hexdigest()
        if checksum != VERIFIED_ARCHIVE_SHA256 or metadata(artifact.lstat()) != reviewed:
            raise RuntimeError('Transport does not match the verified private copy')
        snapshot['verified_archive_sha256'] = checksum
    return snapshot, check_consumers


if __name__ == '__main__':
    execute(*sys.argv[1:])
