import { SECTOR_ROWS } from '../src/data/sectorDirectoryRows';
import { leadingSectorSystem, sectorAnchorCase, sectorSystemTask } from '../src/data/propuesta/sector-integration';
import { sectorVisualSystem } from '../src/data/sectorVisualSystem';
import { EMPRESA } from '../src/components/proto/relato';

describe('sectores Hotelería y turismo y Comercio y retail', () => {
  test('tienen página, menú, tarea principal y obra ancla acordada', () => {
    for (const [slug, anchor, lead] of [['hoteleria-turismo', 3090, '107'], ['comercio-retail', 3099, '101']] as const) {
      expect(SECTOR_ROWS.some((row) => row.slug === slug)).toBe(true);
      expect(sectorVisualSystem[slug]?.operatingNeed).toBeTruthy();
      expect(leadingSectorSystem[slug]).toBe(lead);
      expect(sectorSystemTask(slug, lead)).toBeTruthy();
      expect(sectorAnchorCase[slug]).toBe(anchor);
    }
  });
});

describe('trayectoria publicada', () => {
  test('después de la fundación sólo nombra hitos respaldados por el archivo', () => {
    const years = EMPRESA.historia.map(([year]) => year);
    expect(years).toEqual(['2003', '2013', '2016', 'Hoy']);
    expect(JSON.stringify(EMPRESA.historia)).not.toMatch(/Patagonia|2010|2018/);
  });
});
