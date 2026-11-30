import { NAV_SERVICES } from '../../data/navigation';
import { equipmentSingular, normalizeSearch } from './catalogFilters';

export const provisionQuery = (params: URLSearchParams) => (params.get('equipo') || '').trim().slice(0, 80);

function words(text: string) {
  return normalizeSearch(text).match(/[a-z0-9]+/g) ?? [];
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
