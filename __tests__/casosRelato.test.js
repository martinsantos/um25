const { primerAnioDocumentado } = require('../src/components/proto/titulosArchivo');
const { CASOS, CASOS_SECTOR, CASOS_SERVICIO, casoDe, casosDe, cerrarTexto } = require('../src/components/proto/relato');
const { antecedentesReales } = require('../src/data/antecedentes_completos.js');

const origenPorId = new Map(antecedentesReales.map((row) => [row.id, row]));

describe('relato editorial de casos', () => {
  test.each([
    [10728, '50 centros de impresión operativos para la sala de prensa.'],
    [11146, 'Notifier NFS-320-SP.'],
  ])('cierra la descripción limitada del origen sin dejar palabras cortadas (%i)', (id, expectedEnd) => {
    const row = origenPorId.get(id);
    expect(row).toBeDefined();
    const text = cerrarTexto(row.Descripcion, row.Cliente);
    expect(text.endsWith(expectedEnd)).toBe(true);
    expect(text).not.toMatch(/\b(?:WI|Detec)\.$/);
  });

  test('enlaza sólo los cuatro cruces inequívocos con fichas publicadas', () => {
    expect([11158, 11179, 11174, 11162].map((id) => casoDe(id)?.publicado)).toEqual([3140, 3085, 3103, 3116]);
  });

  test('conserva fallback sectorial cuando no hay cruce de ficha inequívoco', () => {
    expect(casoDe(11166)?.publicado).toBeUndefined();
    expect(casoDe(10740)?.publicado).toBeUndefined();
    expect(CASOS.find((item) => item.id === 10740)?.publicado).toBeUndefined();
  });
});

describe('primer año documentado en una ficha', () => {
  test.each([
    [CASOS_SECTOR.aeropuertos, 2016, 2003],
    [CASOS_SECTOR.bodegas, 2019, 2013],
    [CASOS_SECTOR.gobiernosectorpublico, 2014, 2009],
    [CASOS_SECTOR.industria, 2016, 2008],
    [CASOS_SERVICIO['101'], 2014, 2003],
    [CASOS_SERVICIO['105'], 2016, 2009],
    [CASOS_SERVICIO['106'], 2017, 2013],
  ])('combina el catálogo y su archivo %j', (ids, catalogYear, expected) => {
    expect(primerAnioDocumentado([{ year: catalogYear }], casosDe(ids))).toBe(expected);
  });

  test('respeta la fecha pública y omite años desconocidos o disputados', () => {
    const casos = casosDe([11146, 10740]);
    expect(primerAnioDocumentado([{ year: 2025 }], casos)).toBe(2025);
    expect(primerAnioDocumentado([{ year: 0 }], casos)).toBeUndefined();
    expect(primerAnioDocumentado([{ year: 2003 }], casosDe([10771]))).toBe(2003);
  });
});
