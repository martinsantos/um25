import { caseLinkReference } from '../../lib/despieceRoutes';
import { isNamedClient } from './catalogEditorial';
import { catalogArchiveOrigin } from '../../data/navigation';

/** Shared filtering for the rendered catalog and its existing public URLs. */
export type CatalogState = Partial<Record<(typeof filterKeys)[number] | 'catalogo', string>>;
export type CatalogItem = { id: number; sector: string; services: string[]; year: string; client: string; search: string; status: string; reviewed?: boolean; documented?: boolean };
export const filterKeys = ['sector', 'service', 'year', 'cliente', 'q', 'periodo', 'estado', 'orden'] as const;
export const catalogCriteria = filterKeys.filter((key) => key !== 'orden');
export const catalogRefinements = (state: CatalogState) =>
  catalogCriteria.filter(key => key !== 'q' && Boolean(state[key]));

export function catalogRefinementLabel(state: CatalogState) {
  const customOrder = Boolean(state.orden && state.orden !== 'recent');
  const count = catalogRefinements(state).length + Number(customOrder);
  return count ? `${count} ${count === 1 ? 'activo' : 'activos'}` : '';
}
export function catalogHref(state: CatalogState, without?: (typeof catalogCriteria)[number]): string {
  const params = new URLSearchParams();
  for (const key of filterKeys) {
    const value = state[key];
    if (key !== without && value && !(key === 'orden' && value === 'recent')) params.set(key, value);
  }
  const origin = catalogArchiveOrigin(state.catalogo);
  if (origin) params.set('catalogo', origin.key);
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

export function catalogDateLabel({ year, periodo }: CatalogState) {
  return [year, periodo && catalogPeriodLabel(periodo)].filter(Boolean).join(' · ') || 'Todas';
}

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

/** Keep the menu on the current results when the archive has an active selection. */
export function catalogNavigationHref(state: CatalogState, visible: number) {
  const href = catalogWindowHref(state, visible);
  return href.includes('?') ? href + '#obras-filtradas' : href;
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
  // A visitor leaving the home selection has explicitly asked for the full list.
  if (state.catalogo?.startsWith('inicio-obras:')) return false;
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

const referenceText = (value: string) => value.trim().replace(/^\p{Punctuation}+|\p{Punctuation}+$/gu, '').trim();

export function catalogReferenceId(query: string): number | undefined {
  const reference = /^um[\s\p{Dash_Punctuation}]*(\d{1,8})$/iu.exec(referenceText(query));
  return reference ? Number(reference[1]) : undefined;
}

export function catalogState(params: URLSearchParams): Record<(typeof filterKeys)[number] | 'catalogo', string> {
  const state = Object.fromEntries(filterKeys.map(k => [k, params.get(k) || ''])) as Record<(typeof filterKeys)[number], string>;
  state.q = normalizeCatalogQuery(state.q);
  state.service ||= params.get('servicio') || '';
  state.year ||= params.get('anio') || '';
  if (state.sector === 'gobierno') state.sector = 'gobiernosectorpublico';
  if (!['recent', 'year-desc', 'year-asc', 'client'].includes(state.orden)) state.orden = 'recent';
  return { ...state, catalogo: catalogArchiveOrigin(params.get('catalogo'))?.key || '' };
}
export const normalizeWifi = (value: string) => value.replace(/\bwi[\s\p{Dash_Punctuation}]*fi\b/gu, 'wifi');
const searchText = (value: string) => normalizeWifi(normalizeLegalSuffixes(normalizeSearch(value)))
  .replace(/[^\p{L}\p{N}+#]+/gu, ' ')
  .replace(/\bum\s*(\d{1,8})\b/gu, 'um-$1')
  .trim();

const indexedText = new WeakMap<CatalogItem, { source: string; normalized: string }>();

function searchableText(item: CatalogItem) {
  const cached = indexedText.get(item);
  if (cached?.source === item.search) return cached.normalized;
  const normalized = ' ' + searchText(item.search) + ' ';
  indexedText.set(item, { source: item.search, normalized });
  return normalized;
}

// Only expand documented equipment nouns. Client names, model numbers and acronyms
// keep their original meaning, and the alternate form must be a whole word.
export const equipmentSingular: ReadonlyMap<string, string> = new Map([
  ['servidores', 'servidor'], ['detectores', 'detector'], ['sensores', 'sensor'],
  ['camaras', 'camara'], ['sirenas', 'sirena'], ['tableros', 'tablero'],
  ['antenas', 'antena'], ['lectores', 'lector'], ['internos', 'interno'], ['telefonos', 'telefono'], ['extensiones', 'extension'], ['pulsadores', 'pulsador'], ['balizas', 'baliza'], ['paneles', 'panel'],
  ['baterias', 'bateria'], ['grupos', 'grupo'], ['racks', 'rack'], ['routers', 'router'], ['switches', 'switch'],
]);

type CaseFact = { value: string; label: string };

const queryTerms = (query: string) => new Set(searchText(query).split(' ').filter(term =>
  /\d/.test(term) || ['ip', 'ap', 'fo'].includes(term) ||
  (term.length > 2 && !['las', 'los', 'del', 'con', 'por', 'para', 'una', 'entre'].includes(term))
));

const wordStart = (text: string, term: string) =>
  text.includes(' ' + term) ||
  (equipmentSingular.has(term) && text.includes(' ' + equipmentSingular.get(term) + ' '));

/** Keep the editorial order on ties and only promote documented figures. */
export function catalogCardFacts(facts: CaseFact[] | undefined, query = '') {
  if (!facts?.length || !query.trim()) return facts?.slice(0, 2);
  const terms = queryTerms(query);
  return facts.map(fact => {
    const words = new Set(searchText(fact.value + ' ' + fact.label).split(' '));
    let score = 0;
    for (const term of terms) if (words.has(term) || words.has(equipmentSingular.get(term) ?? term)) score++;
    return { fact, score };
  }).sort((a, b) => b.score - a.score).slice(0, 2).map(entry => entry.fact);
}

/** Choose a short passage from the public scope only when the visible card omits a search term. */
export function catalogCardExcerpt(scope: readonly string[] | undefined, visible: string, query: string) {
  if (!scope?.length || !query.trim() || catalogReferenceId(query) !== undefined) return '';
  const visibleText = ' ' + searchText(visible) + ' ';
  const missing = [...queryTerms(query)].filter(term => !wordStart(visibleText, term));
  if (!missing.length) return '';

  let selected = '';
  let best = 0;
  for (const description of scope) {
    const passages = description.trim().split(/(?<=[.!?;])\s+|\n+/u);
    for (const passage of passages) {
      const full = passage.replace(/\s+/g, ' ');
      const excerpt = full.length > 165 ? full.slice(0, 164).replace(/\s+\S*$/, '') + '…' : full;
      if (excerpt.length < 20) continue;
      const normal = ' ' + searchText(excerpt) + ' ';
      const score = missing.filter(term => wordStart(normal, term)).length;
      if (score > best) {
        selected = excerpt;
        best = score;
      }
    }
  }
  return selected;
}

function compileSearch(query: string): (item: CatalogItem) => boolean {
  const reference = catalogReferenceId(query);
  if (reference !== undefined) return item => item.id === reference;
  const text = searchText(query);
  if (!text) return () => false;
  const terms = text.split(' ');
  return item => {
    const haystack = searchableText(item);
    return terms.every(term => {
      if (term.startsWith('um-')) return item.id === Number(term.slice(3));
      if (term === String(item.id)) return true;
      if (term === 'sa') return /\bsa\b/.test(haystack);
      if (term === 'srl') return /\bsrl\b/.test(haystack);
      return wordStart(haystack, term);
    });
  };
}

export function matchesCatalogSector(sector: string, services: readonly string[], filter?: string): boolean {
  const wanted = filter === 'gobierno' ? 'gobiernosectorpublico' : filter;
  return !wanted || sector === wanted || (wanted === 'sin-clasificar' && !sector)
    || (wanted === 'software' && services.includes('104'))
    || (wanted === 'seguridad-electronica' && services.includes('102'));
}

export function catalogMatcher({ sector, service, year, cliente, q, periodo, estado }: CatalogState) {
  const client = cliente ? clientKey(cliente) : undefined;
  const search = q ? compileSearch(q) : undefined;
  return (it: CatalogItem, skip?: string): boolean =>
    (skip === 'sector' || matchesCatalogSector(it.sector, it.services, sector)) &&
    (skip === 'service' || !service || (service === 'sin-clasificar' ? it.services.length === 0 : it.services.includes(service))) &&
    (skip === 'year' || !year || it.year === year) &&
    (skip === 'cliente' || client === undefined || clientKey(it.client) === client) &&
    (skip === 'periodo' || !periodo || periodOf(it.year) === periodo) &&
    (!estado || it.status === estado) &&
    (!search || search(it));
}

/** Each choice replaces its own field while retaining the visitor's other filters. */
export function catalogFieldChoices(items: CatalogItem[], match: ReturnType<typeof catalogMatcher>) {
  const years = new Set<string>();
  const clients = new Set<string>();
  const periods = new Set<string>();
  for (const item of items) {
    if (match(item, 'year')) years.add(item.year);
    if (match(item, 'cliente')) clients.add(clientKey(item.client));
    if (match(item, 'periodo')) periods.add(periodOf(item.year));
  }
  return { years, clients, periods };
}

export function matchesCatalog(it: CatalogItem, state: CatalogState, skip?: string): boolean {
  return catalogMatcher(state)(it, skip);
}

/** On an empty intersection, keep the client's archive and the chosen sort. */
export function catalogClientRecovery(items: readonly CatalogItem[], state: CatalogState) {
  const { cliente, orden } = state;
  if (!cliente || !catalogCriteria.some((key) => key !== 'cliente' && state[key])) return;

  const retained = { cliente, orden, catalogo: state.catalogo };
  const match = catalogMatcher(retained);
  const count = items.filter(item => match(item)).length;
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

const recoveryFacets = { year: 'año', periodo: 'período', estado: 'estado', service: 'servicio', sector: 'sector', q: 'texto de búsqueda', cliente: 'cliente' } as const;
type RecoveryFacet = keyof typeof recoveryFacets;

/** Count the smallest sets of conflicting filters, without trying every possible search. */
function closestFilterRelaxations(items: readonly CatalogItem[], state: CatalogState, active: RecoveryFacet[]) {
  const choices = new Map<string, { removed: RecoveryFacet[]; count: number }>();
  const filters = active.map(key => ({ key, match: catalogMatcher({ [key]: state[key] }) }));
  let fewest = active.length;
  for (const item of items) {
    const removed = filters.filter(({ match }) => !match(item)).map(({ key }) => key);
    if (!removed.length || removed.length >= active.length || removed.length > fewest) continue;
    if (removed.length < fewest) {
      fewest = removed.length;
      choices.clear();
    }
    const key = removed.join(',');
    const choice = choices.get(key);
    if (choice) choice.count++;
    else choices.set(key, { removed, count: 1 });
  }
  return [...choices.values()].sort((a, b) => {
    for (const key of ['q', 'cliente', 'sector', 'service'] as const) {
      const byIntent = Number(a.removed.includes(key)) - Number(b.removed.includes(key));
      if (byIntent) return byIntent;
    }
    return b.count - a.count || a.removed.join(',').localeCompare(b.removed.join(','));
  });
}

// Compare one insertion, deletion, replacement or adjacent transposition.
function oneLetterApart(left: string, right: string) {
  if (Math.abs(left.length - right.length) > 1 || left === right) return false;
  let i = 0;
  while (i < left.length && left[i] === right[i]) i++;
  if (left.length < right.length) return left.slice(i) === right.slice(i + 1);
  if (left.length > right.length) return left.slice(i + 1) === right.slice(i);
  return left.slice(i + 1) === right.slice(i + 1) ||
    (left[i] === right[i + 1] && left[i + 1] === right[i] && left.slice(i + 2) === right.slice(i + 2));
}

function clientSpellingOption(items: readonly CatalogItem[], state: CatalogState) {
  const query = state.q || '';
  if (query.length > 140) return;
  const words = [...query.matchAll(/[\p{L}\p{N}]+/gu)].filter(([word]) => /^\p{L}{5,}$/u.test(word));
  if (!words.length) return;
  const inScope = catalogMatcher({ ...state, q: '' });
  const scoped = items.filter(item => inScope(item));
  const names = new Set(scoped.map(item => item.client));
  const vocabulary = new Map<string, string>();
  for (const name of names) {
    if (!isNamedClient(name)) continue;
    for (const word of name.match(/\p{L}{4,}/gu) || []) vocabulary.set(normalizeSearch(word), word);
  }
  let option;
  for (const { 0: original, index } of words) {
    const token = normalizeSearch(original);
    if (vocabulary.has(token)) continue;
    for (const [key, word] of vocabulary) {
      if (!oneLetterApart(token, key)) continue;
      const q = query.slice(0, index) + word + query.slice(index + original.length);
      const match = catalogMatcher({ q });
      const count = scoped.filter(item => match(item)).length;
      if (!count) continue;
      if (option) return; // Several viable spellings: leave the choice to the search field.
      option = { href: catalogResultsHref({ ...state, q }), label: `Buscar «${q}» · ${count} ${count === 1 ? 'obra' : 'obras'}` };
    }
  }
  return option;
}

/** Offer distinct ways to widen an empty selection while retaining the other filters. */
export function catalogRecoveryOptions(
  items: readonly (CatalogItem & { href: string })[],
  state: CatalogState,
  labelFor?: (key: RecoveryFacet) => string,
) {
  const options: { href: string; label: string }[] = [];
  const reference = /^(?:um[\s\p{Dash_Punctuation}]*)?(\d{1,8})$/iu.exec(referenceText(state.q || ''));
  if (reference) {
    const project = items.find(item => item.id === Number(reference[1]));
    if (project) options.push({ href: project.href, label: `Abrir la ficha UM-${project.id}` });
  }

  if (!reference && state.q) {
    const spelling = clientSpellingOption(items, state);
    if (spelling) options.push(spelling);
  }

  const active = (Object.keys(recoveryFacets) as RecoveryFacet[]).filter(key => state[key]);
  if (active.length < 2) return options;
  for (const key of active) {
    const retained = { ...state, [key]: '' };
    const match = catalogMatcher(retained);
    const count = items.filter(item => match(item)).length;
    if (!count) continue;
    const without = key === 'q' ? 'el texto de búsqueda' : 'el filtro de ' + recoveryFacets[key];
    options.push({
      href: catalogResultsHref(retained),
      label: `Ver ${count} ${count === 1 ? 'obra' : 'obras'} sin ${without}`,
    });
    if (options.length === 3) return options;
  }
  if (options.length) return options;

  const nearest = active.length > 2 ? closestFilterRelaxations(items, state, active).slice(0, 3) : [];
  for (const { removed, count } of nearest) {
    const retained = { ...state };
    removed.forEach(key => delete retained[key]);
    const filters = removed.map(key => recoveryFacets[key]);
    const single = active.length - removed.length === 1 ? active.find(key => retained[key]) : undefined;
    const kept = single === 'q' ? 'el texto de búsqueda' : single ? labelFor?.(single) : undefined;
    const result = `${count} ${count === 1 ? 'obra' : 'obras'}`;
    options.push({
      href: catalogResultsHref(retained),
      label: kept ? `Conservar ${kept} · ${result}`
        : `Ver ${result} sin los filtros de ${filters.slice(0, -1).join(', ')} y ${filters[filters.length - 1]}`,
    });
  }
  if (options.length < 3 && !nearest.some(({ removed }) => !removed.includes('cliente'))) {
    const client = catalogClientRecovery(items, state);
    if (client) options.push({ ...client, href: client.href + '#obras-filtradas' });
  }
  if (options.length < 3 && state.q && !nearest.some(({ removed }) => !removed.includes('q'))) {
    const retained = { q: state.q, orden: state.orden, catalogo: state.catalogo };
    const match = catalogMatcher(retained);
    const count = items.filter(item => match(item)).length;
    if (count) options.push({
      href: catalogResultsHref(retained),
      label: `Ver ${count} ${count === 1 ? 'obra' : 'obras'} con este texto en todo el archivo`,
    });
  }
  return options;
}

export function orderCatalog<T extends Pick<CatalogItem, 'year' | 'client' | 'reviewed' | 'documented'> & { title?: string }>(items: T[], mode: string, scoped = false, query = ''): T[] {
  const sorted = [...items];
  switch (mode) {
    case 'client': return sorted.sort((a, b) => a.client.localeCompare(b.client, 'es'));
    case 'year-asc': return sorted.sort((a, b) => Number(a.year) - Number(b.year));
    case 'year-desc': return sorted.sort((a, b) => Number(b.year) - Number(a.year));
  }
  if (scoped) sorted.sort((a, b) =>
    Number(Boolean(b.reviewed)) - Number(Boolean(a.reviewed)) ||
    Number(Boolean(b.documented)) - Number(Boolean(a.documented))
  );
  const text = searchText(query);
  if (!text || catalogReferenceId(query) !== undefined) return sorted;
  const terms = text.split(' ').map(term => ({ term, singular: equipmentSingular.get(term) }));
  const mentioned: T[] = [];
  const remaining: T[] = [];
  for (const item of sorted) {
    const words = new Set(searchText(item.title || '').split(' '));
    const inTitle = terms.every(({ term, singular }) => words.has(term) || (singular && words.has(singular)));
    (inTitle ? mentioned : remaining).push(item);
  }
  return [...mentioned, ...remaining];
}
