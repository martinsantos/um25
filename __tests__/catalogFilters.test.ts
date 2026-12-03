import { archiveIdentity } from '../src/components/proto/casePresentation';
import { catalogFieldChoices, catalogCardFacts, catalogCardExcerpt, caseContextQuery, catalogClientRecovery, catalogHref, catalogMatcher, catalogNavigationHref, catalogRecoveryOptions, catalogState, matchesCatalog, orderCatalog, showCatalogHighlights } from '../src/components/proto/catalogFilters';
import { catalogContext } from '../src/components/proto/catalogContext';
import { clientsForStories } from '../src/components/proto/clientDirectory';

const airport = { id: 3104, sector: 'aeropuertos', services: ['101', '107'], year: '2024', client: 'Aeropuertos Argentina 2000', search: 'Aeropuertos Argentina 2000 · Instalación de detección de incendios', status: 'mantenimiento' };
const government = { id: 3064, sector: 'gobiernosectorpublico', services: ['104'], year: '2020', client: 'Municipalidad de Guaymallén', search: 'Municipalidad de Guaymallén · Software de gestión', status: 'verificado' };

test('shared old service/year links still constrain results after a sort interaction', () => {
  const state = catalogState(new URLSearchParams('servicio=107&anio=2024&orden=client'));
  expect([airport, government].filter(it => matchesCatalog(it, state))).toEqual([airport]);
});
test('changing a date or client retains the other active archive filters', () => {
  const anotherYear = { ...airport, year: '2023' };
  const records = [airport, government, anotherYear];
  const choices = catalogFieldChoices(records, catalogMatcher({ service: '107', year: '2024' }));
  expect([...choices.years].sort()).toEqual(['2023', '2024']);
  expect([...choices.clients]).toEqual(['aeropuertos-argentina-2000']);
  expect([...choices.periods]).toEqual(['2024']);
  const none = catalogFieldChoices(records, catalogMatcher({ service: '104', year: '2010' }));
  expect([...none.years]).toEqual(['2020']);
  expect(none.clients.size).toBe(0);
});

test('search finds accented client and scope with unaccented typing', () => {
  expect(matchesCatalog(government, { q: 'guaymallen' })).toBe(true);
  expect(matchesCatalog(airport, { q: 'deteccion de incendios' })).toBe(true);
  expect(matchesCatalog(government, { q: 'incendios' })).toBe(false);
});
test('equipment plurals find documented units and keep client and sector constraints', () => {
  const record = { ...airport, search: 'Servidor de backup para Nucete' };
  expect(matchesCatalog(record, { q: 'servidores nucete' })).toBe(true);
  expect(matchesCatalog(record, { q: 'servidores', sector: 'bodegas' })).toBe(false);
  expect(matchesCatalog(record, { q: 'servidores Yaguar' })).toBe(false);
  expect(matchesCatalog({ ...record, search: 'Microservidor de pruebas' }, { q: 'servidores' })).toBe(false);
  expect(matchesCatalog({ ...record, search: 'Detector de humo' }, { q: 'detectores humo' })).toBe(true);
});

test('technical prefixes start a word and never match an unrelated word ending', () => {
  const replacement = { ...airport, search: 'Provisión y reemplazo de discos duros para DVR' };
  const loops = { ...airport, search: 'Avisos de lazos Notifier NFS-320-SP' };
  expect(matchesCatalog(replacement, { q: 'lazo' })).toBe(false);
  expect(matchesCatalog(loops, { q: 'lazo NFS-320-SP' })).toBe(true);
  expect(matchesCatalog(replacement, { q: 'reempl' })).toBe(true);
});

test('a search excerpt adds detail from the published scope without duplicating the card', () => {
  const scope = ['Conectamos el frente de portería con las estaciones interiores.',
    'La instalación incluyó switches PoE, rack mural, canal de tensión y UPS.'];
  const visible = 'Portería IP y CCTV para el complejo DTP Marqués · 31 estaciones interiores';
  expect(catalogCardExcerpt(scope, visible, 'canal de tensión')).toBe(scope[1]);
  expect(catalogCardExcerpt(scope, visible, 'estaciones DTP')).toBe('');
  expect(catalogCardExcerpt(scope, visible + ' · 4 switches PoE', 'PoE')).toBe('');
  expect(catalogCardExcerpt(scope, visible, 'UM 3588')).toBe('');
});

test('compiled searches reuse the record text without keeping an outdated scope', () => {
  const entry = { ...airport, search: 'Fibra óptica y Puestos de datos' };
  const match = catalogMatcher({ sector: 'bodegas', q: 'fibra optica' });
  expect(match(entry)).toBe(false);
  expect(match(entry, 'sector')).toBe(true);
  expect(catalogMatcher({ q: 'puestos fibra' })(entry)).toBe(true);
  entry.search = 'Cableado y puesta a tierra';
  expect(match(entry, 'sector')).toBe(false);
  expect(catalogMatcher({ q: 'puesta tierra' })(entry)).toBe(true);
});
test('existing client slug, period and maintenance filter combine without broadening results', () => {
  const state = catalogState(new URLSearchParams('cliente=aeropuertos-argentina-2000&periodo=2024&estado=mantenimiento'));
  expect([airport, government].filter(it => matchesCatalog(it, state))).toEqual([airport]);
  expect(matchesCatalog(airport, { ...state, periodo: '2020' })).toBe(false);
});
test('software and government links remain useful with the physical-sector catalog', () => {
  expect(matchesCatalog(government, { sector: 'software' })).toBe(true);
  expect(matchesCatalog(government, { sector: 'gobierno' })).toBe(true);
});
test('sorting preserves the original list for reset and handles chronological order', () => {
  const source = [airport, government];
  expect(orderCatalog(source, 'year-asc')).toEqual([government, airport]);
  expect(source).toEqual([airport, government]);
  expect(orderCatalog(source, 'client')).toEqual([airport, government]);
});

test('sector and service highlights put documented work before generic records', () => {
  const generic = { ...airport, year: '2026' };
  const documented = { ...airport, documented: true };
  const featured = { ...government, reviewed: true };
  const source = [generic, documented, featured];

  expect(orderCatalog(source, 'recent', true)).toEqual([featured, documented, generic]);
  expect(orderCatalog(source, 'recent')).toEqual(source);
  expect(orderCatalog(source, 'year-desc', true)).toEqual(source);
});

test('a title that names the equipment comes first unless the visitor chooses an order', () => {
  const incidental = { ...airport, reviewed: true, title: 'Sala técnica', year: '2024' };
  const direct = { ...government, title: 'Instalación de UPS', year: '2021' };
  const source = [incidental, direct];
  expect(orderCatalog(source, 'recent', true, 'UPS')).toEqual([direct, incidental]);
  expect(orderCatalog(source, 'year-desc', true, 'UPS')).toEqual(source);
  expect(matchesCatalog({ ...airport, search: 'Mantenimiento de backups' }, { q: 'UPS' })).toBe(false);
});

test('production client links survive editorial accents and legal-suffix punctuation', () => {
  const client = { ...airport, client: 'José Nucete e Hijos S.A.' };
  expect(matchesCatalog(client, { cliente: 'Jose Nucete e Hijos SA' })).toBe(true);
  expect(matchesCatalog(client, { cliente: 'jose-nucete-e-hijos-s-a' })).toBe(true);
  expect(matchesCatalog({ ...airport, client: 'Procon S.R.L.' }, { cliente: 'PROCON SRL' })).toBe(true);
  expect(matchesCatalog(client, { cliente: 'Otra empresa SA' })).toBe(false);
});

test('word search treats legal suffixes consistently without mistaking Sala for S.A.', () => {
  const obras = { ...airport, search: 'Obras S.R.L. · Servicio mensual de infraestructura IT' };
  const headcomm = { ...airport, search: 'Headcomm SA · Instalación de fibra para Yaguar' };
  const falseMatch = { ...airport, search: 'Headcomm · Sala técnica sin marcas' };
  for (const q of ['obras srl', 'Obras S.R.L.', 'Obras S R L', 'Obras SRL infraestructura']) {
    expect(matchesCatalog(obras, { q })).toBe(true);
  }
  for (const q of ['headcomm sa', 'Headcomm S.A.', 'Headcomm S A', 'headcomm sa fibra']) {
    expect(matchesCatalog(headcomm, { q })).toBe(true);
    expect(matchesCatalog(falseMatch, { q })).toBe(false);
  }
  expect(matchesCatalog(headcomm, { q: 'Headcomm S.R.L.' })).toBe(false);
});

test('an empty intersection can return to the client archive with the chosen order', () => {
  const state = catalogState(new URLSearchParams('sector=sin-clasificar&cliente=Aeropuertos+Argentina+2000&orden=year-desc'));
  expect(catalogClientRecovery([airport, government, { ...airport, year: '2025' }], state)).toEqual({
    href: '/antecedentes?cliente=Aeropuertos+Argentina+2000&orden=year-desc',
    label: 'Ver los 2 proyectos de este cliente',
  });
  expect(state.sector).toBe('sin-clasificar');
});

test('an absent or unmatched client has no client-specific recovery action', () => {
  expect(catalogClientRecovery([airport], { sector: 'sin-clasificar' })).toBeUndefined();
  expect(catalogClientRecovery([airport], { sector: 'sin-clasificar', cliente: 'Otro cliente' })).toBeUndefined();
});

test('offers both useful ways to broaden a sector and service intersection, keeping the sort', () => {
  const items = [airport, government].map(item => ({ ...item, href: '/antecedentes/' + item.id }));
  const state = catalogState(new URLSearchParams('sector=aeropuertos&service=104&orden=year-desc'));
  expect(catalogRecoveryOptions(items, state)).toEqual([
    { href: '/antecedentes?sector=aeropuertos&orden=year-desc#obras-filtradas', label: 'Ver 1 obra sin el filtro de servicio' },
    { href: '/antecedentes?service=104&orden=year-desc#obras-filtradas', label: 'Ver 1 obra sin el filtro de sector' },
  ]);
  expect(state.service).toBe('104');
});

test('makes an exact UM reference accessible and rescues the client or text when one relaxation is insufficient', () => {
  const items = [airport, government].map(item => ({ ...item, href: '/antecedentes/' + item.id }));
  expect(catalogRecoveryOptions(items, { sector: 'bodegas', service: '104', q: 'UM-3104' })[0]).toEqual({
    href: '/antecedentes/3104', label: 'Abrir la ficha UM-3104',
  });
  const choices = catalogRecoveryOptions(items, {
    sector: 'bodegas', service: '104', cliente: government.client, q: 'incendios', orden: 'client',
  });
  expect(choices.map(option => option.href)).toEqual([
    '/antecedentes?service=104&cliente=Municipalidad+de+Guaymall%C3%A9n&orden=client#obras-filtradas',
    '/antecedentes?q=incendios&orden=client#obras-filtradas',
  ]);
});

test('offers real results while keeping a filter when no pair of the three matches', () => {
  const winery = { ...airport, id: 3190, sector: 'bodegas', href: '/antecedentes/3190' };
  const energy = { ...government, id: 3119, services: ['108'], href: '/antecedentes/3119' };
  const archived = { ...airport, id: 3300, year: '2015', href: '/antecedentes/3300' };
  const items = [winery, energy, archived];
  const state = { sector: 'bodegas', service: '108', year: '2015', orden: 'year-desc' };
  expect(catalogRecoveryOptions(items, state)).toEqual([
    { href: '/antecedentes?sector=bodegas&orden=year-desc#obras-filtradas', label: 'Ver 1 obra sin los filtros de año y servicio' },
    { href: '/antecedentes?service=108&orden=year-desc#obras-filtradas', label: 'Ver 1 obra sin los filtros de año y sector' },
    { href: '/antecedentes?year=2015&orden=year-desc#obras-filtradas', label: 'Ver 1 obra sin los filtros de servicio y sector' },
  ]);
  const labelFor = (key: string) => key === 'sector' ? 'Bodegas' : key === 'service' ? 'Eléctricos IT' : '2015';
  expect(catalogRecoveryOptions(items, state, labelFor).map(option => option.label)).toEqual([
    'Conservar Bodegas · 1 obra', 'Conservar Eléctricos IT · 1 obra', 'Conservar 2015 · 1 obra',
  ]);
  expect(state).toEqual({ sector: 'bodegas', service: '108', year: '2015', orden: 'year-desc' });
  expect(catalogRecoveryOptions(items, { sector: 'mineria', service: '105', year: '2010' })).toEqual([]);
});

test('finds a project by its printed reference and by words across fields in either order', () => {
  const project = { ...airport, search: 'UM-3104 Aeropuertos Argentina 2000 Control de acceso para pañol' };
  for (const q of ['UM-3104', 'um 3104', 'UM3104', '3104', 'pañol aeropuertos', 'aeropuertos panol']) {
    expect(matchesCatalog(project, { q })).toBe(true);
  }
  expect(matchesCatalog(project, { q: 'pañol bodega' })).toBe(false);
  expect(matchesCatalog(project, { q: 'UM 3105' })).toBe(false);
});

test('pasted public project links use the reference in both historical and current routes', () => {
  for (const q of [
    'https://www.ultimamilla.com.ar/antecedentes/3104/obra?origen=mail#alcance',
    'ultimamilla.com.ar/antecedentes/3104', '/propuesta/antecedentes/3104/obra/',
    '/antecedentes/UM-3104',
  ]) expect(catalogState(new URLSearchParams({ q })).q).toBe('UM-3104');
  const old = '/antecedentes/10980/hospital-a-italo-perrupato-sdi';
  expect(catalogState(new URLSearchParams({ q: old })).q).toBe('UM-3332');
  for (const q of ['control de acceso', 'https://otro.example/antecedentes/3104', '/antecedentes/3104/obra/extra']) {
    expect(catalogState(new URLSearchParams({ q })).q).toBe(q);
  }
});

test('a printed UM reference does not match a longer ID or a case that mentions that code', () => {
  const named = { ...airport, search: 'Actualización de accesos' };
  const longer = { ...airport, id: 31042, search: 'UM-31042, segunda instalación' };
  const other = { ...airport, id: 3359, search: 'UM-3359, ampliación de la obra UM-3104' };
  for (const q of ['UM-3104', 'UM 3104', 'um‑3104', ' UM–3104 ']) {
    expect([named, longer, other].filter(item => matchesCatalog(item, { q }))).toEqual([named]);
  }
});

test('punctuation around real search terms does not hide matching work', () => {
  const work = { ...airport, search: 'Aeropuertos Argentina 2000 · Control. Acceso / pañol' };
  for (const q of ['«UM-3104»', 'Aeropuertos, pañol', 'control/acceso', 'UM-3104; pañol']) {
    expect(matchesCatalog(work, { q })).toBe(true);
    expect(matchesCatalog({ ...work, id: 3105 }, { q })).toBe(!q.includes('UM-3104'));
  }
  expect(matchesCatalog(work, { q: '« ; »' })).toBe(false);
});

test('a quoted project code is still recoverable when another active filter excludes it', () => {
  const items = [{ ...airport, href: '/antecedentes/3104/obra' }];
  expect(catalogRecoveryOptions(items, { q: '«UM-3104»', sector: 'bodegas' })[0]).toEqual({
    href: '/antecedentes/3104/obra', label: 'Abrir la ficha UM-3104',
  });
});

test('Wi-Fi searches work with hyphens, spaces and unpunctuated text', () => {
  const work = { ...airport, search: 'Cableado de puestos y Wi-Fi de Yaguar' };
  for (const q of ['wifi yaguar', 'wi fi yaguar', 'Wi‑Fi Yaguar']) {
    expect(matchesCatalog(work, { q })).toBe(true);
  }
});

test('publicly documented scope is searchable by the words used on the site', () => {
  const source = {
    ...airport, id: 3099, client: 'Headcomm S.A.', title: 'Red de datos y fibra óptica',
    summary: 'Cableado de datos para Yaguar con 10 puestos destinados a AP.',
  };
  const search = (client: string) => archiveIdentity({ ...source, client }).search;
  expect(matchesCatalog({ ...source, search: search(source.client) }, { q: 'wifi yaguar' })).toBe(true);
  expect(matchesCatalog({ ...source, search: search('Otro cliente') }, { q: 'wifi yaguar' })).toBe(false);
});

test('the client directory indexes the reviewed work title under the published client name', () => {
  const clients = clientsForStories([{
    client: 'Headcomm S.A.', id: 3099, title: 'Implementación de redes de datos y fibra óptica', year: 2024,
  }]);
  expect(clients[0]?.name).toBe('Headcomm S.A.');
  expect(clients[0]?.works).toEqual([{ id: 3099, title: 'Red de datos y fibra óptica para sucursales de Yaguar' }]);
});

test('the archive points at the public client row on the matching directory', () => {
  const names = ['Municipalidad de Guaymallén'];
  const cliente = 'municipalidad de guaymallen';
  const anchor = '#cliente-municipalidad-de-guaymallen';
  expect(catalogContext({ cliente, service: '104' }, 36, names).links.directory?.href).toBe('/servicios/104' + anchor);
  expect(catalogContext({ cliente, sector: 'gobiernosectorpublico' }, 36, names).links.directory?.href).toBe('/sectores/gobiernosectorpublico' + anchor);
  expect(catalogContext({ cliente, service: '102' }, 36, names).links.directory?.href).toBe('/servicios/102' + anchor);
  expect(catalogContext({ cliente }, 36, names).links.directory?.href).toBe('/' + anchor);
  expect(catalogContext({ cliente: 'Cliente sin publicar' }, 36, names).links.directory).toBeUndefined();
});


test('carries only a real catalogue card through an archive query and its result links', () => {
  const state = catalogState(new URLSearchParams('sector=bodegas&catalogo=sectores%3Abodegas'));
  expect(catalogContext(state).origin?.href).toBe('/sectores#ficha-bodegas');
  expect(catalogHref({ ...state, q: 'UM 3168' })).toBe('/antecedentes?sector=bodegas&q=UM+3168&catalogo=sectores%3Abodegas');
  expect(caseContextQuery({ catalogo: state.catalogo }, 36)).toBe('?desde=archivo&catalogo=sectores%3Abodegas');
  expect(catalogContext({ catalogo: 'en-services:102' }).origin?.href).toBe('/en/services#ficha-102');
  expect(catalogHref({ catalogo: 'sectores:https://example.invalid' })).toBe('/antecedentes');
  expect(catalogState(new URLSearchParams('catalogo=servicios%3A999')).catalogo).toBe('');
});

test('keeps active results and the expanded window in the archive navigation link', () => {
  expect(catalogNavigationHref({}, 36)).toBe('/antecedentes');
  expect(catalogNavigationHref({ service: '101', q: 'red', orden: 'recent' }, 72))
    .toBe('/antecedentes?service=101&q=red&mostrar=72#obras-filtradas');
  expect(catalogNavigationHref({ catalogo: 'sectores:bodegas' }, 36))
    .toBe('/antecedentes?catalogo=sectores%3Abodegas#obras-filtradas');
});

test.each([
  ['inicio-obras:obra-hospitales', '/#obra-hospitales'],
  ['inicio-obras:obras-redes', '/#obras-redes'],
  ['inicio-obras:casos', '/#casos'],
  ['inicio-obras:mas-obras', '/#mas-obras'],
  ['inicio-sector:salud', '/#archivo-sector-inicio-salud'],
  ['inicio-servicio:102', '/?servicio=102#archivo-servicio-inicio-102'],
  ['inicio-servicio:101', '/#archivo-servicio-inicio-101'],
])('keeps the home entry %s when search or filters change', (origin, href) => {
  const filtered = catalogHref({ catalogo: origin, q: 'UM-3104', year: '2022' }, 'year');
  const state = catalogState(new URL(filtered, 'https://example.org').searchParams);
  expect(catalogContext(state).origin?.href).toBe(href);
  expect(caseContextQuery(state, 36)).toContain('catalogo=' + encodeURIComponent(origin));
});

test('rejects unlisted home entries and keys from the wrong directory', () => {
  for (const catalogo of ['inicio-sector:102', 'inicio-servicio:salud', 'inicio-sector:ajeno', 'inicio-obras:ajeno', 'inicio-obras:casos:extra']) {
    expect(catalogContext({ catalogo }).origin).toBeUndefined();
  }
});

test.each([
  ['obras-especialidad:software', '/software#casos-sector'],
  ['obras-especialidad:seguridad-electronica', '/seguridad-electronica#casos-sector'],
  ['obras-servicio:103:salud', '/servicios/103#archivo-obras-salud'],
  ['obras-sector:103:salud', '/sectores/salud?sistema=103#archivo-obras-103'],
  ['obras-servicio:101:sin-clasificar', '/servicios/101#archivo-obras-sin-clasificar'],
])('keeps the point of entry %s when the visitor changes the archive filters', (catalogo, href) => {
  const query = caseContextQuery({ service: '103', sector: 'salud', catalogo }, 36);
  const state = catalogState(new URLSearchParams(query));
  expect(catalogContext({ ...state, sector: '' }).origin?.href).toBe(href);
});

test('rejects works origins without a corresponding public service or sector route', () => {
  for (const catalogo of ['obras-especialidad:salud', 'obras-especialidad:software:extra', 'obras-sector:103:sin-clasificar', 'obras-sector:999:salud', 'obras-sector:103:software', 'obras-servicio:103:salud:extra']) {
    expect(catalogHref({ catalogo })).toBe('/antecedentes');
  }
});

describe('corregir el nombre de un cliente sin perder el alcance', () => {
  const item = { ...airport, client: 'Headcomm S.A.', search: 'Headcomm S.A. · fibra óptica', href: '/antecedentes/3099' };
  const state = { service: '101', orden: 'year-desc', catalogo: 'servicios:101' };
  test.each(['Haedcomm', 'Hedcomm', 'Heaadcomm', 'Headcomx'])('sugiere la grafía registrada para %s', q => {
    const option = catalogRecoveryOptions([item], { ...state, q: 'fibra ' + q })[0];
    expect(option).toEqual({ href: '/antecedentes?service=101&q=fibra+Headcomm&orden=year-desc&catalogo=servicios%3A101#obras-filtradas', label: 'Buscar «fibra Headcomm» · 1 obra' });
  });
  test('descarta opciones ambiguas, no identificadas o que no tienen resultados dentro de los filtros', () => {
    const other = { ...item, client: 'Healcomm', search: 'Healcomm fibra' };
    expect(catalogRecoveryOptions([item, other], { q: 'Heaxcomm' })).toEqual([]);
    expect(catalogRecoveryOptions([{ ...item, client: 'Cliente Confidencial', search: 'Cliente Confidencial' }], { q: 'Confidenical' })).toEqual([]);
    expect(catalogRecoveryOptions([item], { q: 'HaedcommUPS42' })).toEqual([]);
    expect(catalogRecoveryOptions([item], { q: 'Haedcomm sirenas' })).toEqual([]);
    expect(catalogRecoveryOptions([item], { q: 'Haedcomm', sector: 'bodegas' }).some(o => o.label.startsWith('Buscar «'))).toBe(false);
  });
});

test('ranks only documented figures, with the editorial order as the fallback', () => {
  const facts = [
    { value: '16', label: 'puestos de datos Cat. 6' },
    { value: '6', label: 'puestos estándar' },
    { value: '12 hilos', label: 'de fibra monomodo entre racks' },
    { value: '12U', label: 'rack mural' },
  ];
  expect(catalogCardFacts(facts, 'fibra Headcomm')).toEqual([facts[2], facts[0]]);
  expect(catalogCardFacts(facts, '12U')).toEqual([facts[3], facts[0]]);
  expect(catalogCardFacts(facts, 'UM-3099')).toEqual(facts.slice(0, 2));
  expect(catalogCardFacts(facts, 'entre los')).toEqual(facts.slice(0, 2));
  expect(catalogCardFacts(undefined, 'UPS')).toBeUndefined();
});

test('opens the full results from featured work while keeping the editorial selection on the archive homepage', () => {
  expect(showCatalogHighlights({ catalogo: 'inicio-obras:obra-hospitales' }, 520)).toBe(false);
  expect(showCatalogHighlights({}, 520)).toBe(true);
});
