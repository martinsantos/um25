import type { Story } from '../src/components/proto/isoData';
import { sectorEquipment } from '../src/components/proto/sectorEquipment';
import { caseJourney } from '../src/lib/caseJourney';

jest.mock('../src/components/proto/isoData', () => ({}));

const work = (id: number, title: string, code: string) => ({
  id, title, summary: '', client: 'Cliente de prueba', sectorSlug: 'salud', serviceCodes: [code],
  href: '/antecedentes/' + id + '/obra',
} as Story);

test('a CCTV balun and a fire module get distinct counts and links even when their symbol is shared', () => {
  const balun = work(9501, 'Balun CCTV', '102');
  const fire = work(9502, 'Módulo de supervisión', '107');
  const second = work(9503, 'Balun CCTV', '102');
  const records = [balun, fire, second, work(9504, 'Proyecto', '107')];
  const groups = sectorEquipment(records).filter(g => g.key === 'modulo');
  expect(groups.map(g => [g.code, g.works.map(w => w.id)])).toEqual([['102', [9501, 9503]], ['107', [9502]]]);
  const origin = new URLSearchParams({ desde: 'equipos-sector', sector: 'salud', pieza: groups[0]!.id });
  expect(caseJourney(balun, origin, records)?.contact).toEqual(origin);
  expect(caseJourney(fire, origin, records)).toBeUndefined();
  origin.set('sector', 'mineria');
  expect(caseJourney(balun, origin, records)).toBeUndefined();
});
