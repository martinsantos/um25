import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RETIRED_CASE_IDS, RETIRED_PATHS } from '../src/data/retiredUrls';

describe('direcciones retiradas (410)', () => {
  const snapshot = JSON.parse(readFileSync(join(__dirname, '../src/data/snapshots/antecedentes.json'), 'utf8')) as { data: { id: number | string }[] };
  const realIds = new Set(snapshot.data.map((item) => Number(item.id)));

  test('ninguna ficha real del archivo figura como retirada', () => {
    expect([...RETIRED_CASE_IDS].filter((id) => realIds.has(id))).toEqual([]);
  });

  test('las rutas retiradas no incluyen secciones vigentes', () => {
    for (const path of ['/', '/blog', '/antecedentes', '/servicios', '/sectores', '/contacto']) {
      expect(RETIRED_PATHS.has(path)).toBe(false);
    }
  });
});
