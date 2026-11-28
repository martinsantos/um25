import { caseLinkReference } from '../../lib/despieceRoutes';

/** Shared filtering for the rendered catalog and its existing public URLs. */
export type CatalogState = Partial<Record<(typeof filterKeys)[number], string>>;
export type CatalogItem = { id: number; sector: string; services: string[]; year: string; client: string; search: string; status: string; reviewed?: boolean; documented?: boolean };
export const filterKeys = ['sector', 'service', 'year', 'cliente', 'q', 'periodo', 'estado', 'orden'] as const;
export const catalogCriteria = filterKeys.filter((key) => key !== 'orden');
export function catalogHref(state: CatalogState, without?: (typeof catalogCriteria)[number]): string {
  const params = new URLSearchParams();
  for (const key of filterKeys) {
    const value = state[key];
    if (key !== without && value && !(key === 'orden' && value === 'recent')) params.set(key, value);
  }
  const query = params.toString();
  return query ? `/antecedentes?${query}` : '/antecedentes';
}

export const catalogResultsHref = (state: CatalogState) => catalogHref(state) + '#obras-filtradas';

export const catalogCount = (count: number) => `${count} ${count === 1 ? 'antecedente' : 'antecedentes'}`;

export function catalogResultAction(count: number) {
  return count === 0 ? 'Ver opciones para ampliar' : 'Ver ' + catalogCount(count);
}

export const catalogPeriods = [
  ['2024', '2024 en adelante'],
  ['2020', '2020–2023'],
  ['2015', '2015–2019'],
  ['2010', '2010–2014'],
  ['antes', 'Antes de 2010'],
] as const;
export const catalogPeriodLabel = (period: string) => catalogPeriods.find(([value]) => value === period)?.[1] ?? period;

export const catalogBatch = 36;
export function catalogWindow(value: string | null, total: number) {
  const requested = Number(value);
  return Number.isSafeInteger(requested) && requested > catalogBatch
    ? Math.min(total, Math.ceil(requested / catalogBatch) * catalogBatch)
    : catalogBatch;
}

export function catalogWindowHref(state: CatalogState, limit: number) {
  const path = catalogHref(state);
  return limit > catalogBatch ? path + (path.includes('?') ? '&' : '?') + 'mostrar=' + limit : path;
}

/** Use the clean public URL until the archive has a filter, order or expanded list to restore. */
export function caseContextQuery(state: CatalogState, visible: number) {
  const query = catalogWindowHref(state, visible).split('?')[1];
  return query ? '?desde=archivo&' + query : '';
}

export function catalogNextHref(state: CatalogState, visible: number, nextId?: number) {
  if (nextId === undefined) return undefined;
  return catalogWindowHref(state, visible + catalogBatch) + '#resultado-um-' + nextId;
}

export function toggleCatalogHref(state: CatalogState, key: 'sector' | 'service' | 'year', value: string) {
  return catalogHref({ ...state, [key]: state[key] === value ? '' : value });
}

export function showCatalogHighlights(state: CatalogState, count: number): boolean {
  return count >= 12 && (!state.orden || state.orden === 'recent') && catalogCriteria.every((key) => !state[key]);
}

export const normalizeSearch = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const normalizeLegalSuffixes = (value: string) => value
  .replace(/\bs[\W_]*r[\W_]*l\b\.?/g, 'srl')
  .replace(/\bs[\W_]*a\b\.?/g, 'sa');
export const clientKey = (value: string) => normalizeLegalSuffixes(normalizeSearch(value)).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const clientDirectoryAnchor = (value: string) => 'cliente-' + clientKey(value);
export const periodOf = (value: string) => { const y = Number(value); return y >= 2024 ? '2024' : y >= 2020 ? '2020' : y >= 2015 ? '2015' : y >= 2010 ? '2010' : 'antes'; };
export const normalizeCatalogQuery = (value: string) => caseLinkReference(value) || value.trim();

export function catalogReferenceId(query: string): number | undefined {
  const reference = /^um[\s\p{Dash_Punctuation}]*(\d{1,8})$/iu.exec(query.trim());
  return reference ? Number(reference[1]) : undefined;
}

export function catalogState(params: URLSearchParams): Record<(typeof filterKeys)[number], string> {
  const state = Object.fromEntries(filterKeys.map(k => [k, params.get(k) || ''])) as Record<(typeof filterKeys)[number], string>;
  state.q = normalizeCatalogQuery(state.q);
  state.service ||= params.get('servicio') || '';
  state.year ||= params.get('anio') || '';
  if (state.sector === 'gobierno') state.sector = 'gobiernosectorpublico';
  if (!['recent', 'year-desc', 'year-asc', 'client'].includes(state.orden)) state.orden = 'recent';
  return state;
}
const searchText = (value: string) => normalizeLegalSuffixes(normalizeSearch(value)).replace(/\bwi[\s\p{Dash_Punctuation}]*fi\b/gu, 'wifi');

function matchesSearch(item: CatalogItem, query: string): boolean {
  const reference = catalogReferenceId(query);
  if (reference !== undefined) return item.id === reference;
  const terms = searchText(query).replace(/\bum[\s\p{Dash_Punctuation}]*(\d+)\b/gu, 'um-$1').trim().split(/\s+/);
  const haystack = searchText(item.search);
  return terms.every(term => {
    if (term === 'sa') return /\bsa\b/.test(haystack);
    if (term === 'srl') return /\bsrl\b/.test(haystack);
    return haystack.includes(term);
  });
}

export function matchesCatalogSector(sector: string, services: readonly string[], filter?: string): boolean {
  const wanted = filter === 'gobierno' ? 'gobiernosectorpublico' : filter;
  return !wanted || sector === wanted || (wanted === 'sin-clasificar' && !sector)
    || (wanted === 'software' && services.includes('104'))
    || (wanted === 'seguridad-electronica' && services.includes('102'));
}

export function matchesCatalog(it: CatalogItem, state: CatalogState, skip?: string): boolean {
  return (skip === 'sector' || matchesCatalogSector(it.sector, it.services, state.sector)) &&
    (skip === 'service' || !state.service || (state.service === 'sin-clasificar' ? it.services.length === 0 : it.services.includes(state.service))) &&
    (!state.year || it.year === state.year) &&
    (!state.cliente || clientKey(it.client) === clientKey(state.cliente)) &&
    (!state.q || matchesSearch(it, state.q)) &&
    (!state.periodo || periodOf(it.year) === state.periodo) &&
    (!state.estado || it.status === state.estado);
}

/** On an empty intersection, keep the client's archive and the chosen sort. */
export function catalogClientRecovery(items: readonly CatalogItem[], state: CatalogState) {
  const { cliente, orden } = state;
  if (!cliente || !catalogCriteria.some((key) => key !== 'cliente' && state[key])) return;

  const retained = { cliente, orden };
  const count = items.filter((item) => matchesCatalog(item, retained)).length;
  if (!count) return;

  return {
    href: catalogHref(retained),
    label: count === 1 ? 'Ver el proyecto de este cliente' : `Ver los ${count} proyectos de este cliente`,
  };
}

export function catalogEmptyMessage(state: CatalogState) {
  const filters = catalogCriteria.some(key => key !== 'q' && state[key]);
  if (!state.q) return filters ? 'Ninguna obra coincide con todos los filtros elegidos.' : 'El archivo no tiene obras disponibles.';
  return filters ? 'Ninguna obra coincide con la búsqueda y todos los filtros.'
    : 'Probá con menos palabras o revisá el código UM.';
}

/** Offer distinct ways to widen an empty selection while retaining the other filters. */
export function catalogRecoveryOptions(items: readonly (CatalogItem & { href: string })[], state: CatalogState) {
  const options: { href: string; label: string }[] = [];
  const reference = /^(?:um[\s\p{Dash_Punctuation}]*)?(\d{1,8})$/iu.exec(state.q?.trim() || '');
  if (reference) {
    const project = items.find(item => item.id === Number(reference[1]));
    if (project) options.push({ href: project.href, label: `Abrir la ficha UM-${project.id}` });
  }

  if (catalogCriteria.filter(key => state[key]).length < 2) return options;
  const facets = { year: 'año', periodo: 'período', estado: 'estado', service: 'servicio', sector: 'sector', q: 'texto de búsqueda', cliente: 'cliente' } as const;
  for (const key of Object.keys(facets) as (keyof typeof facets)[]) {
    if (!state[key]) continue;
    const retained = { ...state, [key]: '' };
    const count = items.filter(item => matchesCatalog(item, retained)).length;
    if (!count) continue;
    const without = key === 'q' ? 'el texto de búsqueda' : 'el filtro de ' + facets[key];
    options.push({
      href: catalogResultsHref(retained),
      label: `Ver ${count} ${count === 1 ? 'obra' : 'obras'} sin ${without}`,
    });
    if (options.length === 3) return options;
  }
  if (options.length) return options;

  const client = catalogClientRecovery(items, state);
  if (client) options.push({ ...client, href: client.href + '#obras-filtradas' });
  if (state.q) {
    const retained = { q: state.q, orden: state.orden };
    const count = items.filter(item => matchesCatalog(item, retained)).length;
    if (count) options.push({
      href: catalogResultsHref(retained),
      label: `Ver ${count} ${count === 1 ? 'obra' : 'obras'} con este texto en todo el archivo`,
    });
  }
  return options;
}

export function orderCatalog<T extends Pick<CatalogItem, 'year' | 'client' | 'reviewed' | 'documented'>>(items: T[], mode: string, scoped = false): T[] {
  const sorted = [...items];
  switch (mode) {
    case 'client': return sorted.sort((a, b) => a.client.localeCompare(b.client, 'es'));
    case 'year-asc': return sorted.sort((a, b) => Number(a.year) - Number(b.year));
    case 'year-desc': return sorted.sort((a, b) => Number(b.year) - Number(a.year));
    default: return scoped ? sorted.sort((a, b) =>
      Number(Boolean(b.reviewed)) - Number(Boolean(a.reviewed)) ||
      Number(Boolean(b.documented)) - Number(Boolean(a.documented))
    ) : sorted;
  }
}
