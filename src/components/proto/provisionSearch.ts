import type { ParteKey } from './despiece';
import { serviceJourney } from '../../data/propuesta/recorrido';
import { NAV_SERVICES, sectorFromServiceLink } from '../../data/navigation';
import { equipmentSingular, normalizeSearch, normalizeWifi } from './catalogFilters';

export const provisionQuery = (params: URLSearchParams) => (params.get('equipo') || '').trim().slice(0, 80);

function words(text: string) {
  return normalizeWifi(normalizeSearch(text)).match(/[a-z0-9]+/g) ?? [];
}

const quotePrefix = /^(?:(?:necesito|quiero|quisiera|solicito|solicitar) )?(?:(?:un|una) )?(?:cotizar|cotizacion|presupuesto)\b/;
const tenderPrefix = /^(?:licitacion(?: (?:publica|privada))?|pliego)(?: (?:de|para|del) |$)/;
const tenderSuffix = / (?:para (?:una? |la |el )?|segun (?:el |la )?)(?:licitacion(?: (?:publica|privada))?|pliego)$/;
const withoutArticle = (text: string) => text.replace(/^(?:un|una|el|la|los|las)\b\s*/, '');

export function provisionRequest(query: string) {
  const normalized = words(query).join(' ');
  const quote = quotePrefix.exec(normalized);
  const scope = quote ? withoutArticle(normalized.slice(quote[0].length).trim().replace(/^(?:de|del|para|por)\b\s*/, '')) : normalized;
  const tender = tenderPrefix.test(scope) || tenderSuffix.test(scope);
  if (!quote && !tender) return;
  const subject = tender ? withoutArticle(scope.replace(tenderSuffix, '').replace(tenderPrefix, '')) : scope;
  return { subject, tender };
}

export function quotationSubject(query: string) {
  return provisionRequest(query)?.subject;
}

export function namedService(subject: string) {
  const name = words(subject).join(' ');
  return name ? NAV_SERVICES.find(service => words(service.name).join(' ') === name) : undefined;
}

export function matchesProvision(query: string, text: string) {
  const terms = words(query);
  const searchable = words(text);
  return terms.length > 0 && terms.every(term => {
    const singular = equipmentSingular.get(term);
    return searchable.some(word => word.startsWith(term) || word === singular);
  });
}

export interface ProvisionResult { id: string; service: string; label: string; group?: string; href: string }
export interface SearchableProvision extends ProvisionResult {
  vocabulary: string;
  names: (string | undefined)[];
  searchTerms?: string[];
}

const countableEquipment = new Set([...equipmentSingular.keys(), ...equipmentSingular.values(), 'puesto', 'puestos', 'punto', 'puntos', 'ups']);

/** Quantities describe the requested work. Ratings and model numbers describe the equipment. */
export function equipmentScope(text: string) {
  const scope = words(text).join(' ').replace(/^instalar\s+/, '');
  const length = /^\d+\s*(?:m|mts|metros?)\s+(?:de\s+)?(?=fibra\b|cable(?:s|ado)?\b)/;
  const [quantity, equipment] = scope.split(' ', 2);
  if (quantity && /^\d+$/.test(quantity) && equipment && countableEquipment.has(equipment)) {
    return scope.slice(quantity.length).trimStart();
  }
  return scope.replace(length, '');
}

export function provisionResults(query: string, groups: SearchableProvision[]) {
  const subject = quotationSubject(query);
  const find = (part: string): ProvisionResult[] => {
    const term = equipmentScope(part);
    const exact = groups.filter(group => group.searchTerms?.some(alias => words(alias).join(' ') === term));
    const matches = exact.length ? exact : groups.filter(group => matchesProvision(term, group.vocabulary));
    return matches.map(({ id, service, href, label, names }) => {
      const match = names.find(name => name && matchesProvision(term, name)) || label;
      return { id, service, href, label: match, group: match === label ? undefined : label };
    });
  };
  const results = find(subject ?? query);
  if (results.length || !subject?.includes(' y ')) return { results, subject, combined: false };
  const parts = subject.split(' y ').map(find);
  if (parts.some(part => !part.length)) return { results, subject, combined: false };
  const unique = new Map(parts.flat().map(result => [result.id, result]));
  return { results: [...unique.values()], subject, combined: unique.size > 1 };
}

export function provisionResultId(code: string, groupId: string) {
  return 'resultado-' + code + '-' + groupId;
}

/** Keep the original match while the visitor explores other groups in this service. */
export function provisionSearchOrigin(params: URLSearchParams) {
  if (params.get('via') !== 'catalogo') return;
  const equipo = provisionQuery(params);
  const grupoBusqueda = (params.get('grupoBusqueda') || params.get('prestacion') || '').trim();
  if (!equipo || !grupoBusqueda || grupoBusqueda.length > 160) return;
  return { equipo, grupoBusqueda };
}

/** Only carry the original search into the enquiry for the result the visitor followed. */
export function provisionEnquiryTerm(selection?: URLSearchParams) {
  if (!selection) return '';
  const source = selection.get('desde');
  if (source === 'directorio') return provisionQuery(selection);
  if (source !== 'servicio' && source !== 'prestacion') return '';
  const search = provisionSearchOrigin(selection);
  return search && search.grupoBusqueda === selection.get('grupo') ? search.equipo : '';
}

export function provisionOriginParams(params: URLSearchParams, code: string, search: ReturnType<typeof provisionSearchOrigin> | null = provisionSearchOrigin(params)): Record<string, string> {
  const via = params.get('via');
  if (via === 'inicio' || via === 'catalogo') return { via, ...(via === 'catalogo' ? search : undefined) };
  const sector = sectorFromServiceLink(params, code);
  return sector ? { sectorOrigen: sector.slug } : {};
}

type ProvisionTopic = { archive?: string; part?: ParteKey; question: string; terms: string[] };
type FeaturedProvision = { group: string; label?: string; searchTerms?: string[]; topics?: ProvisionTopic[] };

export const featuredServiceProvisions: Record<string, FeaturedProvision[]> = {
  '101': [{ group: 'Cableado y certificación', searchTerms: ['Certificar cableado', 'Cableado estructurado', 'Puesto de red', 'Puestos de red'] }, { group: 'Fibra óptica', topics: [
    { archive: 'fusión', question: '¿En qué puntos del enlace necesitás hacer los empalmes y cuántas fibras tiene el cable?', terms: ['Fusión de fibra óptica', 'Fusión de fibra', 'Fusiones de fibra', 'Empalme por fusión', 'Empalme de fibra', 'Empalmes de fibra', 'Empalme de fibra óptica', 'Empalmes de fibra óptica'] },
  ] }],
  '102': [{ group: 'Videovigilancia IP', label: 'Cámaras IP', searchTerms: ['CCTV', 'Cámaras de seguridad', 'Cámara de seguridad'] }, { group: 'Control de Acceso Biométrico', searchTerms: ['Biometría'] }],
  '103': [{ group: 'Telefonía IP', topics: [
    { archive: 'telefonía IP', question: '¿En qué sedes se usarían los internos y qué central telefónica tienen hoy?', terms: ['Internos telefónicos', 'Interno telefónico', 'Teléfono IP', 'Teléfonos IP', 'Extensiones telefónicas', 'Extensión telefónica'] },
    { archive: 'telefonía IP', question: '¿En qué sectores necesitás usar teléfonos por Wi-Fi y qué cobertura tienen hoy?', terms: ['Telefonía IP por Wi-Fi', 'Telefonía por Wi-Fi', 'Teléfono IP por Wi-Fi', 'Teléfonos IP por Wi-Fi'] },
  ] }, { group: 'Sistema de Voceo y PA', label: 'Voceo y avisos' }],
  '104': [
    { group: 'Aplicaciones a medida', topics: [
      { archive: 'trazabilidad', question: '¿Qué necesitás registrar y qué cambios tenés que poder reconstruir?', terms: ['Trazabilidad ambiental', 'Software de trazabilidad'] },
    ] },
    { group: 'Integración y automatización', topics: [
      { archive: 'factura electrónica', question: '¿Qué sistema genera hoy los comprobantes y con cuál necesitás conectarlo?', terms: ['Factura electrónica', 'Facturas electrónicas', 'Facturación electrónica',
        'Integrar facturación', 'Integrar facturación electrónica', 'Integración de facturación', 'Integración de facturación electrónica'] },
      { archive: 'servicio web', question: '¿Qué sistemas necesitás conectar y qué información intercambian?', terms: ['Servicio web', 'Servicios web', 'Web service', 'Web services'] },
    ] },
    { group: 'Business Intelligence', searchTerms: ['Tableros BI', 'Tablero BI', 'Tablero de indicadores', 'Tableros de indicadores', 'Power BI'] },
  ],
  '105': [{ group: 'Atención y gestión de incidentes', label: 'Mesa de ayuda' }, { group: 'Backup y Recuperación', label: 'Recuperación de datos', searchTerms: ['Copias de seguridad'] }],
  '106': [{ group: 'Diagnóstico y evaluación', label: 'Diagnóstico IT' }, { group: 'Planificación y arquitectura' }],
  '107': [{ group: 'Detectores según el ambiente', label: 'Detectores', searchTerms: ['Sensor de humo', 'Sensores de humo'] }, { group: 'Activación manual y aviso de alarma', label: 'Pulsadores y avisos', topics: [
    { archive: 'pulsadores', question: '¿En qué sectores necesitás pulsadores y qué central de incendios tienen instalada?', terms: ['Pulsadores manuales', 'Pulsador manual', 'Pulsador manual de incendio', 'Pulsadores manuales de incendio', 'Pulsador de incendio', 'Pulsadores de incendio'] },
  ] }],
  '108': [{ group: 'Respaldo de energía', topics: [
    { archive: 'UPS', question: '¿Qué equipos necesitás alimentar y cuántos minutos deben seguir funcionando si se corta la luz?', terms: ['UPS', 'Alimentación ininterrumpida', 'Respaldo eléctrico', 'Autonomía de UPS', 'Autonomía de una UPS'] },
    { part: 'bateria', question: '¿Qué modelo de UPS tenés y qué autonomía necesitás recuperar?', terms: ['Baterías para UPS', 'Batería para UPS', 'Baterías de UPS', 'Cambio de baterías de UPS'] },
    { part: 'generador', question: '¿Qué equipos tienen que quedar alimentados por el grupo y qué potencia necesitás cubrir?', terms: ['Grupo electrógeno', 'Grupos electrógenos'] },
  ] }, { group: 'Distribución y puesta a tierra', label: 'Tableros y puesta a tierra' },
    { group: 'Medición y calidad de energía', topics: [
      { part: 'termografia', question: '¿Qué tableros necesitás medir y en qué condiciones de carga trabajan?', terms: ['Termografía de tableros', 'Termografía', 'Inspección termográfica', 'Cámara termográfica'] },
    ] },
  ],
};

/** Match a service enquiry even when its topic has no documented reference work. */
export function searchedProvisionScope(query: string) {
  const subject = equipmentScope(quotationSubject(query) ?? query);
  if (!subject) return;
  const matches = Object.entries(serviceJourney).flatMap(([code, service]) =>
    Object.entries(service.groups).flatMap(([group, definition]) => {
      const shortcut = featuredServiceProvisions[code]?.find(item => item.group === group);
      const terms = [group, definition.label, shortcut?.label, ...(shortcut?.searchTerms ?? [])];
      const topic = shortcut?.topics?.find(item => item.terms.some(term => equipmentScope(term) === subject));
      return topic || terms.some(term => term && equipmentScope(term) === subject)
        ? [{ code, group, reference: definition.reference, topic }] : [];
    })
  );
  return matches.length === 1 ? matches[0] : undefined;
}

export function searchedWorkScope(query: string) {
  const scope = searchedProvisionScope(query);
  if (!scope?.reference || (scope.topic && !scope.topic.archive)) return;
  return { ...scope, reference: scope.reference };
}
