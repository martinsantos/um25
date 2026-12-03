# Loaded after the existing, verified XFS sharing helpers. This operation never retires files.
ACTIVE = 'e33f6a8927e48a33e08a889b856405fbec62d698-47089285826-1'
RETURNS = ('9e21d0dfbe4293a9948cc25fe14716cd1eee8bbf-46863146985-1', '0ed8cf04ff71339eda0daca1c8741944f5f55553-46729193245-2')
TARGETS = (('ce96392b47802e8643db1eb7c57f7b6f5560d724-46622637276-2', 'node_modules'),)
UNIT = 'umsa-share-tucuman-dependencies.service'

if __name__ == '__main__':
    operation, = sys.argv[1:]
    if operation == 'command':
        print(command())
    elif operation == 'apply':
        run(True)
    elif operation == 'verify':
        verify(sys.stdin)
    else:
        raise SystemExit('Expected command, apply or verify')
