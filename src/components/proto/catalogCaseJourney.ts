import type { Story } from './isoData';
import { archiveRecord } from './casePresentation';
import { caseContextQuery, catalogBatch, catalogMatcher, catalogState, catalogWindow, catalogWindowHref, orderCatalog } from './catalogFilters';

/** Restore an archive selection only when it still includes this work. */
export function catalogCaseJourney(story: Story, params: URLSearchParams, stories: Story[]) {
  if (params.get('desde') !== 'archivo') return;
  const filters = catalogState(params);
  const windowSize = catalogWindow(params.get('mostrar'), stories.length);
  if (!caseContextQuery(filters, windowSize)) return;

  const match = catalogMatcher(filters);
  const results = orderCatalog(stories.map(archiveRecord).filter(record => match(record)),
    filters.orden, Boolean(filters.sector || filters.service));
  const index = results.findIndex(record => record.story.id === story.id);
  if (index === -1) return;

  const visible = Math.max(windowSize, Math.ceil((index + 1) / catalogBatch) * catalogBatch);
  const query = caseContextQuery(filters, visible);
  return {
    href: catalogWindowHref(filters, visible) + '#resultado-um-' + story.id,
    label: 'Volver a resultados',
    query,
    position: index + 1,
    total: results.length,
    prev: results[index - 1]?.story,
    next: results[index + 1]?.story,
    contact: new URLSearchParams({ seleccionArchivo: query.slice(1) }),
  };
}

/** A link from a work can carry its archive selection into a different page. */
export function carriedCatalogCaseJourney(story: Story, input: URLSearchParams, stories: Story[]) {
  const selection = input.get('seleccionArchivo');
  return selection ? catalogCaseJourney(story, new URLSearchParams(selection), stories) : undefined;
}
