import { equipmentSingular, normalizeSearch } from './catalogFilters';

export const provisionQuery = (params: URLSearchParams) => (params.get('equipo') || '').trim().slice(0, 80);

function words(text: string) {
  return normalizeSearch(text).match(/[a-z0-9]+/g) ?? [];
}

// Un pedido genérico devuelve una cadena vacía. Una búsqueda técnica directa sigue intacta.
export function quotationSubject(query: string): string | undefined {
  const normalized = words(query).join(' ');
  const request = /^(?:(?:necesito|quiero|quisiera|solicito|solicitar) )?(?:(?:un|una) )?(?:cotizar|cotizacion|presupuesto)\b/.exec(normalized);
  if (!request) return;
  return normalized.slice(request[0].length).trim()
    .replace(/^(?:de|del|para|por)\b\s*/, '')
    .replace(/^(?:un|una|el|la|los|las)\b\s*/, '');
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
export interface SearchableProvision extends ProvisionResult { vocabulary: string; names: (string | undefined)[] }

export function provisionResults(query: string, groups: SearchableProvision[]) {
  const subject = quotationSubject(query);
  const find = (term: string): ProvisionResult[] => groups
    .filter(group => matchesProvision(term, group.vocabulary))
    .map(({ id, service, href, label, names }) => {
      const match = names.find(name => name && matchesProvision(term, name)) || label;
      return { id, service, href, label: match, group: match === label ? undefined : label };
    });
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
