import { caseContextQuery } from '../src/components/proto/catalogFilters';
import type { Story } from '../src/components/proto/isoData';
import { catalogCaseJourney } from '../src/components/proto/catalogCaseJourney';
import { relatedCaseGroups, relatedCaseJourney, relatedCaseQuery, sharedRecordedSystem } from '../src/components/proto/relatedCaseGroups';

jest.mock('../src/components/proto/isoData', () => ({ services: [] }));

const work = (id: number, year = 2024): Story => ({
  id,
  slug: 'control-de-acceso',
  href: `/antecedentes/${id}/control-de-acceso`,
  client: 'Aeropuertos Argentina 2000',
  title: 'Control de acceso',
  month: 10,
  year,
  sector: 'Aeropuertos',
  sectorSlug: 'aeropuertos',
  services: ['Seguridad electrónica'],
  serviceCodes: ['102'],
  image: '',
  summary: 'Adecuación de una puerta controlada.',
  status: 'verificado',
});

test('returns through contact to the same filtered selection, with safe catalogue fields only', () => {
  const story = work(3104);
  const list = [work(3110, 2023), story, work(3111, 2025)];
  const search = new URLSearchParams('desde=archivo&sector=aeropuertos&q=control+de+acceso&orden=year-asc&origen=%2Fotra');
  const journey = catalogCaseJourney(story, search, list)!;

  expect(journey.href).toBe('/antecedentes?sector=aeropuertos&q=control+de+acceso&orden=year-asc#resultado-um-3104');
  expect([journey.position, journey.total]).toEqual([2, 3]);
  expect(journey.prev?.id).toBe(3110);
  expect(journey.next?.id).toBe(3111);
  const carried = new URLSearchParams(journey.contact.get('seleccionArchivo')!);
  expect(carried.has('origen')).toBe(false);
  expect(catalogCaseJourney(story, carried, list)?.href).toBe(journey.href);
});

test('rejects an archive selection that does not contain the referenced work', () => {
  const story = work(3104);
  expect(catalogCaseJourney(story, new URLSearchParams('desde=archivo&q=UM+3105'), [story, work(3105)])).toBeUndefined();
  expect(catalogCaseJourney(story, new URLSearchParams('desde=inicio&q=UM+3104'), [story])).toBeUndefined();
});

test('only expanded unfiltered lists carry a selection, including the card anchor', () => {
  const list = Array.from({ length: 80 }, (_, index) => work(4000 + index));
  expect(caseContextQuery({}, 36)).toBe('');
  const query = caseContextQuery({}, 72);
  expect(query).toBe('?desde=archivo&mostrar=72');
  expect(catalogCaseJourney(list[52]!, new URLSearchParams(query), list)?.href)
    .toBe('/antecedentes?mostrar=72#resultado-um-4052');
});

test('a related work retains the source and original results through contact', () => {
  const origin = work(3104);
  const related = work(4104);
  const list = [origin, related];
  const archive = catalogCaseJourney(origin, new URLSearchParams('desde=archivo&q=UM+3104'), list)!;
  const params = new URLSearchParams(relatedCaseQuery(origin, { id: origin.id, ...archive }));
  const journey = relatedCaseJourney(related, params, list)!;

  expect(journey.href).toBe(origin.href + archive.query + '#obra-relacionada-4104');
  expect(journey.archive?.href).toBe('/antecedentes?q=UM+3104#resultado-um-3104');
  expect(relatedCaseJourney(related, journey.contact, list)).toEqual(journey);
  expect(relatedCaseJourney(related, new URLSearchParams('desde=relacionada&obraOrigen=4104'), list)).toBeUndefined();

  params.set('filtrosArchivo', 'desde=archivo&q=UM+9999');
  expect(relatedCaseJourney(related, params, list)?.archive).toBeUndefined();
  expect(relatedCaseJourney(related, params, list)?.href).toBe(origin.href + '#obra-relacionada-4104');
});

test('a related work restores the verified service entry through contact', () => {
  const origin = work(3104);
  const related = work(4104);
  const entries = [origin, related];
  const source = new URLSearchParams({
    desde: 'servicio', sistema: '102', grupo: 'Control de Acceso Biométrico', via: 'catalogo', extra: 'irrelevante',
  });
  const params = new URLSearchParams(relatedCaseQuery(origin, undefined, source));
  const journey = relatedCaseJourney(related, params, entries)!;
  const restored = new URL(journey.href, 'https://example.invalid');
  expect(restored.pathname).toBe(origin.href);
  expect(restored.hash).toBe('#obra-relacionada-4104');
  expect(Object.fromEntries(restored.searchParams)).toEqual({
    desde: 'servicio', sistema: '102', grupo: 'Control de Acceso Biométrico', via: 'catalogo',
  });
  expect(relatedCaseJourney(related, journey.contact, entries)).toEqual(journey);

  source.set('grupo', 'Videovigilancia IP');
  params.set('entradaObra', source.toString());
  const unrelatedEntry = relatedCaseJourney(related, params, entries)!;
  expect(unrelatedEntry.href).toBe(origin.href + '#obra-relacionada-4104');
  expect(unrelatedEntry.contact.has('entradaObra')).toBe(false);
});

test('two related works preserve both return steps and the original search', () => {
  const origin = work(3104);
  const next = work(4104);
  const last = work(4105);
  const entries = [origin, next, last];
  const archive = catalogCaseJourney(origin, new URLSearchParams('desde=archivo&q=UM+3104'), entries)!;
  const firstQuery = relatedCaseQuery(origin, { id: origin.id, ...archive });
  const firstStep = relatedCaseJourney(next, new URLSearchParams(firstQuery), entries)!;
  const lastStep = relatedCaseJourney(last, new URLSearchParams(firstStep.nextQuery), entries)!;

  expect(lastStep.href).toBe(next.href + firstQuery + '#obra-relacionada-4105');
  expect(lastStep.archive?.href).toBe(archive.href);
  expect(relatedCaseJourney(last, lastStep.contact, entries)).toEqual(lastStep);
  expect(firstStep.href).toBe(origin.href + archive.query + '#obra-relacionada-4104');

  const invalid = new URLSearchParams(firstStep.nextQuery);
  invalid.set('obrasPrevias', '99999');
  expect(relatedCaseJourney(last, invalid, entries)).toBeUndefined();
});

test('recommendations lead with the shared system and the sector group shows other clients', () => {
  const current = work(3104);
  const direct = work(4104, 2023);
  const reviewedFire = { ...work(3126, 2025), serviceCodes: ['107', '102'], title: 'Detección de incendios en el balizamiento' };
  const otherClient = { ...work(4105, 2024), client: 'Procon S.R.L.', title: 'Control de acceso en el Aeropuerto de San Juan' };
  const clientOverflow = [work(4106, 2022), work(4107, 2021), work(4108, 2020)];
  const groups = relatedCaseGroups(current, [current, reviewedFire, direct, otherClient, ...clientOverflow]);
  expect(sharedRecordedSystem(['102'], reviewedFire)).toBeUndefined();
  expect(groups[0]?.works[0]?.id).toBe(direct.id);
  expect(groups[1]?.works.map(story => story.id)).toEqual([otherClient.id]);
});

test('a technical comparison uses reviewed scope from both works and excludes duplicates', () => {
  const current = work(3104);
  const parking = { ...work(3140), title: 'CCTV para los mostradores de cobro del parking' };
  const access = {
    ...work(3149), client: 'Natania Coop. de Vivienda, Consumo y Crédito Ltda.',
    title: 'Control de acceso duplex en Drummond', summary: '',
    sector: 'Constructoras', sectorSlug: 'constructoras',
  };
  const inferredOnly = { ...access, id: 4109, year: 2026 };
  const entries = [current, parking, inferredOnly, access];
  const groups = relatedCaseGroups(current, entries);
  expect(groups[0]).toMatchObject({ kind: 'tecnologia', name: 'Control de accesos', works: [access] });
  expect(groups.flatMap(group => group.works).map(story => story.id)).toEqual([3149, 3140]);
  expect(relatedCaseJourney(access, new URLSearchParams(relatedCaseQuery(current)), entries)?.href)
    .toBe(current.href + '#obra-relacionada-3149');
  expect(relatedCaseGroups(current, [parking, inferredOnly, { ...access, summary: 'Alcance cambiado' }])
    .some(group => group.kind === 'tecnologia')).toBe(false);
});

test('retains the directory search through contact while preserving the archive link', () => {
  const story = work(3104);
  const filters = new URLSearchParams({
    desde: 'archivo', q: 'UM-3104', cliente: story.client, sector: story.sectorSlug, busquedaCliente: 'pañol',
  });
  const journey = catalogCaseJourney(story, filters, [story])!;
  expect(journey.directory?.href).toBe('/sectores/aeropuertos?busquedaCliente=pa%C3%B1ol#coincidencia-cliente-aeropuertos-argentina-2000');
  expect(journey.href).toContain('/antecedentes?sector=aeropuertos');
  const carried = new URLSearchParams(journey.contact.get('seleccionArchivo')!);
  expect(catalogCaseJourney(story, carried, [story])?.directory).toEqual(journey.directory);
  filters.delete('busquedaCliente');
  expect(catalogCaseJourney(story, filters, [story])?.directory).toBeUndefined();
});
