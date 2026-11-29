# Loaded after the reviewed one-archive operations in Hostinger production CI.
ACTIVE = '11efebe62dc325a9f9bd292498e300f17b371a34-46259156068-1'
RETAIN = ('11efebe62dc325a9f9bd292498e300f17b371a34-46259156068-1', 'e1cf12e570d297af88bf10effba10ba75169869c-46194065088-1', '369af42b1a91bf54c95588bc15058fdb82a0b153-46056191122-1')
RETIRED = ('838f085d0c66cc824eb58d2b9d2cd932f3f477fa-46034898409-1',)
FREE_EXPECTED = 2120663040
EXPECTED_ARCHIVE_SIZES = {'838f085d0c66cc824eb58d2b9d2cd932f3f477fa-46034898409-1': 2120660118}
VERIFIED_ARCHIVE_SHA256 = '41e6acc9259dfbbe7f45a1706d669aac7ed63d512304cde81f5d5957a908f931'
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
