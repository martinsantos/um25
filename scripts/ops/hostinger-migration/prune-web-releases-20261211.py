#!/usr/bin/env python3
"""Retención de versiones del sitio en Hostinger (11/12/2026).

Cada publicación deja una versión completa en /srv/umsa-web-releases (~2,5 GB). Con 27
guardadas, el disco quedó por debajo de lo que exige el publicador. Este programa conserva:

- las KEEP versiones más recientes (por número de corrida de GitHub Actions);
- la versión activa según web-publication-state.json;
- toda versión cuyo servicio umsa-web-<id>.service esté activo;
- las versiones que nombran umsa-share-static.service y publish-web.py.

Uso remoto (por SSH, programa por stdin):
  python3 -B - inspect KEEP           -> JSON con candidatas y snapshot_sha256
  python3 -B - apply KEEP SNAPSHOT    -> borra sólo si la lista no cambió desde inspect
"""
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import socket
import subprocess
import sys

HOST = 'srv2101069.hstgr.cloud'
RELEASES = Path('/srv/umsa-web-releases')
STATE = Path('/srv/umsa-migration/web-publication-state.json')
SHARE_UNIT = Path('/etc/systemd/system/umsa-share-static.service')
NAME = re.compile(r'[0-9a-f]{40}-([0-9]+)-([0-9]+)')
# Fuentes nombradas en scripts/ops/hostinger-migration/publish-web.py.
PUBLISHER_SOURCES = {
    'd8e0b5a70ab072546026d5b74495da6ecc0d422f-48134972354-1',
    '279237f182c51914ce672a05c75ac5e13bc543eb-47952742990-1',
}
MIN_KEEP = 3


def release_of(path):
    path = Path(path)
    if path.parent == RELEASES or RELEASES not in path.parents:
        return None
    return path.relative_to(RELEASES).parts[0]


def unit_active(name):
    state = subprocess.run(['systemctl', 'is-active', 'umsa-web-' + name + '.service'],
                           capture_output=True, text=True).stdout.strip()
    return state not in ('inactive', 'unknown', 'failed', '')


def plan(keep):
    if socket.gethostname() != HOST:
        raise RuntimeError('Servidor inesperado')
    if RELEASES.is_symlink() or not RELEASES.is_dir():
        raise RuntimeError('Directorio de versiones inseguro')
    names = []
    for entry in RELEASES.iterdir():
        match = NAME.fullmatch(entry.name)
        if not match or entry.is_symlink() or not entry.is_dir():
            raise RuntimeError('Entrada inesperada en el directorio de versiones: ' + entry.name)
        names.append((int(match[1]), int(match[2]), entry.name))
    names.sort(reverse=True)
    state = json.loads(STATE.read_text())
    active = {release_of(state['config']), release_of(state['assets'])}
    if None in active or len(active) != 1:
        raise RuntimeError('Estado de publicación inesperado')
    protected = {name for _, _, name in names[:keep]} | active | PUBLISHER_SOURCES
    if SHARE_UNIT.exists():
        for line in SHARE_UNIT.read_text().splitlines():
            if line.startswith('ReadWritePaths=') and (name := release_of(line.split('=', 1)[1])):
                protected.add(name)
    protected |= {name for _, _, name in names if unit_active(name)}
    candidates = [name for _, _, name in names if name not in protected]
    listing = '\n'.join(candidates)
    return {
        'host': HOST,
        'releases': len(names),
        'keep_newest': keep,
        'active': sorted(active)[0],
        'protected': sorted(protected & {name for _, _, name in names}),
        'candidates': candidates,
        'available_bytes': shutil.disk_usage('/srv').free,
        'snapshot_sha256': hashlib.sha256(listing.encode()).hexdigest(),
    }


def main(argv):
    if len(argv) < 2 or argv[0] not in ('inspect', 'apply') or not argv[1].isdigit():
        raise SystemExit('uso: inspect KEEP | apply KEEP SNAPSHOT')
    keep = int(argv[1])
    if keep < MIN_KEEP:
        raise SystemExit('Hay que conservar al menos %d versiones' % MIN_KEEP)
    with open('/run/umsa-web-publish.lock', 'a') as lock:
        # El mismo candado que toma publish-web.py: nunca en paralelo con una publicación.
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        backup = subprocess.check_output(['systemctl', 'show', 'umsa-active-backup.service',
                                          '-p', 'ActiveState', '--value'], text=True).strip()
        if backup not in ('inactive', 'failed', ''):
            raise RuntimeError('La copia de seguridad está corriendo')
        result = plan(keep)
        if argv[0] == 'inspect':
            print(json.dumps(result, indent=1))
            return
        if len(argv) != 3 or argv[2] != result['snapshot_sha256']:
            raise RuntimeError('La lista cambió desde la inspección; volver a inspeccionar')
        before = result['available_bytes']
        for name in result['candidates']:
            target = RELEASES / name
            if target.is_symlink() or target.parent != RELEASES or not NAME.fullmatch(name):
                raise RuntimeError('Ruta inesperada: ' + str(target))
            shutil.rmtree(target)
            print('borrada ' + name, flush=True)
        active = RELEASES / result['active']
        if not (active / 'application/dist/server/entry.mjs').is_file() or not unit_active(result['active']):
            raise RuntimeError('La versión activa no quedó en marcha')
        after = shutil.disk_usage('/srv').free
        print(json.dumps({'deleted': len(result['candidates']), 'available_before': before,
                          'available_after': after, 'freed': after - before}))


if __name__ == '__main__':
    os.umask(0o077)
    main(sys.argv[1:])
