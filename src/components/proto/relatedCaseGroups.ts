import type { Story } from './isoData';
import { services } from './isoData';
import { clientKey, catalogHref, matchesCatalogSector } from './catalogFilters';
import { isNamedClient } from './catalogEditorial';
import { pageCaseCandidates } from './caseSelection';
import { caseEquipmentFor, publicCaseFor } from './casePresentation';
import { catalogCaseJourney } from './catalogCaseJourney';
import { caseJourney } from '../../lib/caseJourney';
import { directWorkComparison, featuredProjectJourney, type WorkComparison } from './portadaCases';
import { catalogPresentationFor } from '../../data/catalogCasePresentation';
import type { Parte } from './despiece';

export type RelatedGroup = { name: string; works: Story[] } & (
  | { kind: 'tecnologia'; works: [Story]; evidence: { current: Parte[]; related: Parte[] }; href?: never; all?: never }
  | { kind: 'cliente' | 'sector' | 'servicio'; href: string; all: string }
);

// Some symbols cover multiple functions. Use the recorded label in those cases.
const technologies: Partial<Record<string, { name: string; label?: RegExp }>> = {
  '101:ap': { name: 'Puntos de acceso Wi‑Fi' },
  '101:cableado': { name: 'Cableado de datos' },
  '101:fibra': { name: 'Fibra óptica' },
  '101:rack': { name: 'Racks de comunicaciones' },
  '101:switch': { name: 'Switches de red' },
  '102:acceso': { name: 'Control de accesos', label: /control de acceso/i },
  '102:camara': { name: 'Videovigilancia' },
  '102:nvr': { name: 'Grabación de video' },
  '103:antena': { name: 'Radioenlaces', label: /radioenlace|enlace de radio/i },
  '103:central-ip': { name: 'Centrales telefónicas', label: /central/i },
  '103:telefono': { name: 'Portería IP', label: /porter[oa] ip|portería ip/i },
  '103:parlante': { name: 'Voceo y amplificación' },
  '107:central': { name: 'Centrales de detección', label: /central/i },
  '107:detector': { name: 'Detección de incendios' },
  '107:pulsador': { name: 'Pulsadores de alarma' },
  '107:sirena': { name: 'Sirenas de incendio' },
  '108:tablero': { name: 'Tableros eléctricos', label: /tablero/i },
  '108:ups': { name: 'Alimentación ininterrumpida', label: /\bUPS\b/i },
};

function reviewedTechnologies(story: Story) {
  const parts = publicCaseFor(story)?.parts || catalogPresentationFor(story)?.parts || [];
  const documented = new Map<string, Parte[]>();
  for (const part of parts) {
    const key = part.code + ':' + part.key;
    const technology = technologies[key];
    if (!technology || (technology.label && !technology.label.test(part.label))) continue;
    const matches = documented.get(key);
    if (matches) matches.push(part);
    else documented.set(key, [part]);
  }
  return documented;
}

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

export function relatedCaseGroups(current: Story, stories: Story[], curated?: WorkComparison): RelatedGroup[] {
  const compared = new Set(curated?.items.map(item => item.workPath));
  const other = stories.filter(s => s.id !== current.id && !compared.has(s.href));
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
  const servicePriority = (technology: string) => {
    const position = current.serviceCodes.indexOf(technology.split(':')[0]!);
    return position < 0 ? current.serviceCodes.length : position;
  };
  const documented = reviewedTechnologies(current);
  const technology = [...documented.keys()]
    .sort((a, b) => servicePriority(a) - servicePriority(b));
  const crossSector = technology.length && current.sectorSlug
    ? pageCaseCandidates(eligible.filter(work => work.sectorSlug && work.sectorSlug !== current.sectorSlug
      && !isClient(work) && isNamedClient(work.client) && !sectorWorks.includes(work)))
      .map(work => {
        const reviewed = reviewedTechnologies(work);
        return { work, reviewed, shared: technology.filter(key => reviewed.has(key)) };
      })
      .filter(match => match.shared.length)
      .sort((a, b) => servicePriority(a.shared[0]!) - servicePriority(b.shared[0]!)
        || b.shared.length - a.shared.length
        || Number(Boolean(publicCaseFor(b.work))) - Number(Boolean(publicCaseFor(a.work)))
        || Number(Boolean(b.work.documentedScope)) - Number(Boolean(a.work.documentedScope))
        || b.work.year - a.work.year || b.work.month - a.work.month)[0]
    : undefined;
  const sharedKey = crossSector?.shared[0] ?? '';
  const comparison = technologies[sharedKey];
  const comparable: RelatedGroup[] = crossSector && comparison
    ? [{
      kind: 'tecnologia', name: comparison.name, works: [crossSector.work],
      evidence: { current: documented.get(sharedKey)!, related: crossSector.reviewed.get(sharedKey)! },
    }]
    : [];
  if (groups.length > 0) return [...comparable, ...groups];
  for (const code of current.serviceCodes) {
    const service = services.find(s => s.code === code);
    if (!service) continue;
    const ranked = rank(pageCaseCandidates(eligible.filter(s => s.serviceCodes.includes(code)), undefined, code));
    const works = firstPerClient(ranked.filter(work => work.id !== crossSector?.work.id)).slice(0, 3);
    if (works.length) return [...comparable, {
      name: service.name, kind: 'servicio', works,
      href: catalogHref({ service: code }), all: 'Ver antecedentes del servicio',
    }];
  }
  return comparable;
}

export const relatedCaseAnchor = (id: number) => 'obra-relacionada-' + id;

type ArchiveReturn = { id: number; href: string; query: string; label: string };
const maxEarlierWorks = 12;

export function relatedCaseQuery(origin: Story, archive?: ArchiveReturn, source?: URLSearchParams, earlier: readonly Story[] = []) {
  const params = new URLSearchParams({ desde: 'relacionada', obraOrigen: String(origin.id) });
  if (source) params.set('entradaObra', source.toString());
  if (earlier.length) params.set('obrasPrevias', earlier.map(work => work.id).join('.'));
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
  if (!origin) return;

  const trail = params.get('obrasPrevias') || '';
  // Keep shareable URLs bounded. Each back link validates the connection it restores.
  const ids = trail ? trail.split('.') : [];
  if (ids.length > maxEarlierWorks) return;
  const earlier: Story[] = [];
  for (const id of ids) {
    if (!/^\d{1,8}$/.test(id)) return;
    const ancestor = stories.find(story => String(story.id) === id);
    if (!ancestor) return;
    earlier.push(ancestor);
  }

  const archiveId = params.get('obraArchivo') || '';
  const filters = params.get('filtrosArchivo') || '';
  const archiveWork = filters && /^\d{1,8}$/.test(archiveId) ? stories.find(story => String(story.id) === archiveId) : undefined;
  const selection = archiveWork ? catalogCaseJourney(archiveWork, new URLSearchParams(filters), stories) : undefined;
  const archive = archiveWork && selection
    ? { id: archiveWork.id, href: selection.href, query: selection.query, label: selection.label }
    : undefined;
  const entry = new URLSearchParams(params.get('entradaObra') || '');
  const first = earlier[0] || origin;
  const source = (featuredProjectJourney(first, entry, stories) || caseJourney(first, entry, stories))?.contact;
  const previous = earlier.at(-1);
  const originQuery = previous ? relatedCaseQuery(previous, archive, source, earlier.slice(0, -1))
    : archive?.id === origin.id ? archive.query : source ? '?' + source.toString() : '';
  const originUrl = new URL(origin.href + originQuery, 'https://example.invalid');
  const curated = featuredProjectJourney(origin, originUrl.searchParams, stories)?.comparison
    ?? directWorkComparison(originUrl, stories, origin.id);
  if (!relatedCaseGroups(origin, stories, curated).some(group => group.works.some(story => story.id === current.id))) return;

  const nextTrail = [...earlier, origin].slice(-maxEarlierWorks);
  return {
    href: origin.href + originQuery + '#' + relatedCaseAnchor(current.id),
    label: 'Volver a la obra UM-' + origin.id,
    contact: new URLSearchParams(relatedCaseQuery(origin, archive, source, earlier)),
    nextQuery: relatedCaseQuery(current, archive, earlier.length < maxEarlierWorks ? source : undefined, nextTrail),
    archive,
  };
}
