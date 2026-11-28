import { NAV_SECTORS, NAV_SERVICES, catalogArchiveOrigin } from '../../data/navigation';
import { caseContextQuery, catalogBatch, catalogResultsHref, clientDirectoryAnchor, clientKey, type CatalogState } from './catalogFilters';

/** The archive can link back to the commercial fichas named by its active filters. */
export function catalogContext(state: CatalogState, visible = catalogBatch, names: readonly string[] = []) {
  const { service, sector } = state;
  const serviceEntry = NAV_SERVICES.find(item => item.code === service);
  const sectorEntry = NAV_SECTORS.find(item => item.slug === sector);
  const filters = [serviceEntry?.name, sectorEntry?.name].filter(Boolean).join(' · ');
  const key = state.cliente && clientKey(state.cliente);
  const client = key ? names.find(name => clientKey(name) === key) : undefined;
  const query = caseContextQuery(state, visible);
  const sectorSystems = sectorEntry?.href.startsWith('/sectores/');
  const directoryPath = sectorEntry && sectorSystems ? sectorEntry.href : serviceEntry && serviceEntry.code !== '102' ? serviceEntry.href : '/';
  const sectorAnchor = sectorSystems ? (sector === 'bodegas' && serviceEntry ? '#sistemas' : '#integracion') : '#provision';
  const sectorQuery = sectorSystems && serviceEntry ? query + '&sistema=' + serviceEntry.code : query;
  const queryText = state.q?.trim().replace(/\s+/g, ' ') || '';
  const caption = queryText.length > 72 ? queryText.slice(0, 71) + '…' : queryText;
  const searchTitle = caption ? 'Resultados para «' + caption + '»' : '';
  const subject = client ? 'Obras para ' + client : filters;
  return {
    title: subject || searchTitle || 'Resultados',
    qualifier: [client && filters, subject && searchTitle].filter(Boolean).join(' · '),
    search: Boolean(caption),
    client,
    origin: catalogArchiveOrigin(state.catalogo),
    links: {
      service: serviceEntry && { href: serviceEntry.href + query + '#provision' },
      sector: sectorEntry && { href: sectorEntry.href + sectorQuery + sectorAnchor },
      client: client && filters ? { href: catalogResultsHref({ cliente: client, orden: state.orden, catalogo: state.catalogo }) } : undefined,
      directory: client ? { href: directoryPath + '#' + clientDirectoryAnchor(client) } : undefined,
    },
  };
}
