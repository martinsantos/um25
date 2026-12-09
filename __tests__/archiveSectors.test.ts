import { ARCHIVE_SECTOR_ASSIGNMENTS, ARCHIVE_SECTORS, archiveSectorFor } from '../src/data/propuesta/archiveSectors';
import { getAntecedenteSectorLabel } from '../src/utils/antecedenteSectorPresentation';

describe('sectores del archivo', () => {
  test('asigna hotelería y comercio sólo si el cliente del registro coincide', () => {
    expect(archiveSectorFor(3396, 'Cela S.A.')).toBe('hoteleria-turismo');
    expect(archiveSectorFor(3099, 'Headcomm S.A.')).toBe('comercio-retail');
    expect(archiveSectorFor(3396, 'Cela SA')).toBe('hoteleria-turismo');
    expect(archiveSectorFor(3457, 'La casa del Aroma SA')).toBe('comercio-retail');
    expect(archiveSectorFor(3396, 'Otro cliente')).toBeUndefined();
    expect(archiveSectorFor(3065, 'Aeropuertos Argentina 2000')).toBeUndefined();
  });

  test('cada sector del archivo tiene etiqueta pública y registros asignados', () => {
    for (const { slug, name } of ARCHIVE_SECTORS) {
      expect(getAntecedenteSectorLabel(slug)).toBe(name);
      expect([...ARCHIVE_SECTOR_ASSIGNMENTS.values()].some((a) => a.sector === slug)).toBe(true);
    }
    const counts = [...ARCHIVE_SECTOR_ASSIGNMENTS.values()].reduce<Record<string, number>>((acc, a) => {
      acc[a.sector] = (acc[a.sector] || 0) + 1;
      return acc;
    }, {});
    expect(counts).toEqual({ 'hoteleria-turismo': 31, 'comercio-retail': 33 });
    expect(archiveSectorFor(3463, 'TRIUNFO COOPERATIVA DE SEGUROS LIMITADA')).toBe('comercio-retail');
  });
});
