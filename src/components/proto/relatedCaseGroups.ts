import type { Story } from './isoData';
import { services } from './isoData';
import { clientKey, catalogHref, matchesCatalogSector } from './catalogFilters';
import { isNamedClient } from './catalogEditorial';
import { pageCaseCandidates } from './caseSelection';
import { caseEquipmentFor, publicCaseFor } from './casePresentation';
import { catalogCaseJourney } from './catalogCaseJourney';

export type RelatedGroup = {
  name: string;
  kind: 'cliente' | 'sector' | 'servicio';
  works: Story[];
  href: string;
  all: string;
};

/** Prefer distinct clients without discarding additional works in short lists. */
function firstPerClient(works: Story[]) {
  const seen = new Set<string>();
  const diverse: Story[] = [], rest: Story[] = [];
  for (const story of works) {
    const key = clientKey(story.client);
    if (seen.has(key)) rest.push(story);
    else {
      seen.add(key);
      diverse.push(story);
    }
  }
  return [...diverse, ...rest];
}

/** Use evidence of an installed component instead of a broad catalogue tag. */
export function sharedRecordedSystem(codes: readonly string[], story: Story) {
  if (!codes.length) return undefined;
  const documented = caseEquipmentFor(story).partes;
  return codes.find(code => documented.some(part => part.code === code));
}

export function relatedCaseGroups(current: Story, stories: Story[]): RelatedGroup[] {
  const other = stories.filter(s => s.id !== current.id);
  const key = clientKey(current.client);
  const isClient = (s: Story) => isNamedClient(current.client) && isNamedClient(s.client) && clientKey(s.client) === key;
  const codes = caseEquipmentFor(current).partes.map(part => part.code);
  const rank = (works: Story[]) => works
    .map(work => ({ work, shared: Boolean(sharedRecordedSystem(codes, work)), reviewed: Boolean(publicCaseFor(work)) }))
    .sort((a, b) =>
      Number(b.shared) - Number(a.shared) ||
      Number(b.reviewed) - Number(a.reviewed) ||
      Number(Boolean(b.work.documentedScope)) - Number(Boolean(a.work.documentedScope)) ||
      b.work.year - a.work.year || b.work.month - a.work.month)
    .map(entry => entry.work);
  // A dated delivery of parts stays available in the archive. For a recommendation,
  // look for a reviewed case or a registered system and a title that identifies the intervention.
  const intervention = /cableado|instalaci[oó]n|montaje|implementaci[oó]n|ampliaci[oó]n|integraci[oó]n|control de acceso|balizamiento|radioenlace|detecci[oó]n de incendios|mantenimiento|desarrollo|migraci[oó]n|certificaci[oó]n|puesta en (marcha|servicio)|automatizaci[oó]n|ingenier[ií]a/i;
  const eligible = other.filter(s => publicCaseFor(s) || (s.serviceCodes.length > 0 && intervention.test(s.title)));
  const client = rank(pageCaseCandidates(eligible.filter(isClient))).slice(0, 3);
  const sector = current.sectorSlug && current.sector
    ? rank(pageCaseCandidates(eligible.filter(s => !isClient(s) && matchesCatalogSector(s.sectorSlug, s.serviceCodes, current.sectorSlug)), current.sectorSlug))
    : [];
  const sectorWorks = firstPerClient(sector).slice(0, 3);
  const groups: RelatedGroup[] = [
    { name: current.client, kind: 'cliente' as const, works: client, href: catalogHref({ cliente: current.client }), all: 'Ver todas las obras del cliente' },
    { name: current.sector, kind: 'sector' as const, works: sectorWorks, href: catalogHref({ sector: current.sectorSlug }), all: 'Ver todas las obras del sector' },
  ].filter(group => group.works.length);
  if (groups.length > 0) return groups;
  for (const code of current.serviceCodes) {
    const service = services.find(s => s.code === code);
    if (!service) continue;
    const ranked = rank(pageCaseCandidates(eligible.filter(s => s.serviceCodes.includes(code)), undefined, code));
    const works = firstPerClient(ranked).slice(0, 3);
    if (works.length) return [{
      name: service.name, kind: 'servicio', works,
      href: catalogHref({ service: code }), all: 'Ver antecedentes del servicio',
    }];
  }
  return [];
}

export const relatedCaseAnchor = (id: number) => 'obra-relacionada-' + id;

type ArchiveReturn = { id: number; href: string; query: string; label: string };

export function relatedCaseQuery(origin: Story, archive?: ArchiveReturn) {
  const params = new URLSearchParams({ desde: 'relacionada', obraOrigen: String(origin.id) });
  if (archive) {
    params.set('obraArchivo', String(archive.id));
    params.set('filtrosArchivo', archive.query.slice(1));
  }
  return '?' + params.toString();
}

/** A related work can recover its origin and the original catalogue even in a fresh tab. */
export function relatedCaseJourney(current: Story, params: URLSearchParams, stories: Story[]) {
  if (params.get('desde') !== 'relacionada') return;
  const originId = params.get('obraOrigen') || '';
  if (!/^\d{1,8}$/.test(originId) || Number(originId) === current.id) return;
  const origin = stories.find(story => String(story.id) === originId);
  if (!origin || !relatedCaseGroups(origin, stories).some(group => group.works.some(story => story.id === current.id))) return;

  const archiveId = params.get('obraArchivo') || '';
  const filters = params.get('filtrosArchivo') || '';
  const archiveWork = filters && /^\d{1,8}$/.test(archiveId) ? stories.find(story => String(story.id) === archiveId) : undefined;
  const selection = archiveWork ? catalogCaseJourney(archiveWork, new URLSearchParams(filters), stories) : undefined;
  const archive = archiveWork && selection
    ? { id: archiveWork.id, href: selection.href, query: selection.query, label: selection.label }
    : undefined;
  return {
    href: origin.href + (archive?.id === origin.id ? archive.query : '') + '#' + relatedCaseAnchor(current.id),
    label: 'Volver a la obra UM-' + origin.id,
    contact: new URLSearchParams(relatedCaseQuery(origin, archive)),
    archive,
  };
}
