import { archiveIdentity, caseAlternativesBySlug, caseEquipmentFor, caseIntroduction, openingWorkFact, publicCaseFor, samePublicClient } from '../src/components/proto/casePresentation';
import { CASOS_DESTACADOS } from '../src/data/propuesta/casos-destacados';

describe('public identity in editorial cases', () => {
  test('anonymous labels never relate separate projects', () => {
    expect(samePublicClient('Cliente Confidencial', 'Cliente Confidencial')).toBe(false);
    expect(samePublicClient('Sin datos', 'Sin datos')).toBe(false);
    expect(samePublicClient('Empresa S.A.', 'Empresa SA')).toBe(false);
    expect(samePublicClient('Bódega Norte', 'bodega norte')).toBe(true);
  });
  test('every curated case can render for its verified public client', () => {
    for (const record of CASOS_DESTACADOS) expect(publicCaseFor(record)).toBe(record);
  });
  test('the archive keeps each searchable Yaguar quantity when its page groups the outlets', () => {
    const record = CASOS_DESTACADOS.find(item => item.id === 3099)!;
    const outlets = record.evidence[0]!;
    const subtotal = outlets.breakdown!.reduce((sum, part) => sum + Number(part.value), 0);
    expect(subtotal).toBe(Number(outlets.value));
    const archive = archiveIdentity({ ...record, sector: 'Comercio', services: ['Redes'], summary: '' });
    expect(archive.facts?.map(fact => fact.value)).toEqual(['16', '6', '10', '12 hilos', '12U']);
    expect(archive.search).toContain('10 puestos para puntos de acceso Wi-Fi');
  });
  test('the opening reference uses a reviewed fact for this customer and scope', () => {
    const airport = { id: 3126, client: 'Aeropuertos Argentina 2000' };
    expect(openingWorkFact(airport, '107')).toBe('3 centrales Notifier NFS-320-SP');
    expect(openingWorkFact({ ...airport, client: 'Otro cliente' }, '107')).toBeUndefined();
    const intercomAndVideo = { id: 3588, client: 'Kristich Desarrollos' };
    expect(openingWorkFact(intercomAndVideo)).toBe('31 estaciones interiores');
    expect(openingWorkFact(intercomAndVideo, '102')).toBeUndefined();
  });
  test('a later CMS anonymization or reassignment disables the historical override', () => {
    const record = CASOS_DESTACADOS[0];
    expect(publicCaseFor({ id: record.id, client: 'Cliente Confidencial' })).toBeUndefined();
    expect(publicCaseFor({ id: record.id, client: 'Otro cliente' })).toBeUndefined();
    expect(publicCaseFor({ id: 3552, client: 'Cliente Confidencial' })).toBeUndefined();
  });
  test('equipment does not leak across a changed or anonymized CMS identity', () => {
    const record = CASOS_DESTACADOS[0];
    const story = { id: record.id, client: record.client, title: 'Proyecto', summary: '', serviceCodes: [] };
    expect(caseEquipmentFor(story).partes).toEqual(record.parts);
    expect(caseEquipmentFor({ ...story, client: 'Cliente Confidencial' }).partes).toEqual([]);
    expect(caseEquipmentFor({ ...story, client: 'Otro cliente' }).partes).toEqual([]);
  });
});

test('an editorial title requires the original public client and documented scope', () => {
  const source = {
    id: 3350, client: 'Los Silos Club S.A.', title: 'Gestión y Monitoreo de Seguridad Electrónica',
    summary: 'Soporte técnico mensual para el sistema de CCTV.', sector: 'Industria', services: ['Seguridad electrónica'],
  };
  const item = archiveIdentity(source);
  expect(item.title).toBe('Soporte mensual del sistema de CCTV');
  expect(item.documented).toBe(true);
  expect(item.search).toContain(source.title);
  expect(item.search).toContain(item.title);
  expect(archiveIdentity({ ...source, summary: 'Instalación de controles de acceso' }).title).toBe(source.title);
  expect(archiveIdentity({ ...source, client: 'Cliente Confidencial' }).documented).toBe(false);
});

test('suggests exact public title matches without guessing between projects with the same title', () => {
  const project = { id: 1, client: 'Cliente A', title: 'Fibra óptica en la nave', slug: 'obra-cliente-a' };
  const other = { ...project, id: 2, client: 'Cliente B', slug: 'obra-cliente-b' };
  const stories = [project, other];
  expect(caseAlternativesBySlug(stories, 'fibra-optica-en-la-nave')).toEqual(stories);
  expect(caseAlternativesBySlug(stories, 'obra-cliente-a')).toEqual([project]);
  expect(caseAlternativesBySlug(stories, 'fibra-optica')).toEqual([]);
  expect(caseAlternativesBySlug(stories, 'item')).toEqual([]);
});


test('suppresses dated customer placeholders without deleting descriptions of the work', () => {
  const title = 'Soporte de infraestructura IT';
  const client = 'La Casa del Aroma S.A.';
  expect(caseIntroduction('La casa del Aroma SA - Enero 2021', title, client)).toBe('');
  expect(caseIntroduction('La casa del Aroma SA - Enero 2021 para La casa del Aroma SA.', title, client)).toBe('');
  const scope = 'Soporte de servidores para La Casa del Aroma S.A.';
  expect(caseIntroduction(scope, title, client)).toBe(scope);
});
