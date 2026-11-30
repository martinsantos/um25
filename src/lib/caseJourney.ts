import type { APIContext } from 'astro';
import type { Story } from '../components/proto/isoData';
import { sectorSystemEvidence } from '../components/proto/sectorSystemEvidence';
import { NAV_SECTORS, NAV_SERVICES, directoryCardId, sectorFromServiceLink } from '../data/navigation';
import { matchesServiceReference, serviceDetailReference, serviceOverview } from '../components/proto/serviceReference';
import { additionalCaseId, additionalCaseProjects, pageCaseCandidates, sectorReference, showcaseCaseId } from '../components/proto/caseSelection';
import { sectorCaseCollection } from '../components/proto/sectorCaseCollection';
import { serviceCaseCollection, serviceCasesBySector, serviceSectorWorkId } from '../components/proto/serviceCaseCollection';
import { sectorSystemTask } from '../data/propuesta/sector-integration';
import { sectorJourney, serviceJourney } from '../data/propuesta/recorrido';
import { wineryContactParams, wineryZoneForCase, wineryZones } from '../data/propuesta/wineryZones';
import { miningRadioHref, provisionDestination, sectorSystemHref } from '../data/propuesta/workScenes';
import { contactLink } from './contactEntry';
import { publicDespiecePath } from './despieceRoutes';
import { publicCaseFor } from '../components/proto/casePresentation';
import { namedService, quotationSubject, provisionQuery, provisionSearchOrigin } from '../components/proto/provisionSearch';
import { carriedCatalogCaseJourney } from '../components/proto/catalogCaseJourney';

function isDocumentationSample(story: Story | undefined, origin: string | null) {
  return origin === 'muestra-documental' && story?.id === 3102 && Boolean(publicCaseFor(story));
}

/** The caller's query identifies a journey only when the catalogue links that task to this work. */
export function caseJourney(story: Story, params: URLSearchParams, stories: Story[]) {
  const id = story.id;
  const zone = wineryZoneForCase(id, params.get('zona'));
  if (zone) return {
    href: `/sectores/bodegas?zona=${zone.key}#integracion`,
    label: 'Bodegas · ' + zone.label,
    contact: new URLSearchParams({ ...Object.fromEntries(wineryContactParams(zone)), zona: zone.key }),
  };

  const code = params.get('sistema') || '';
  const origin = params.get('desde');
  if (isDocumentationSample(story, origin)) {
    return {
      href: '/documentacion#muestra-de-obra',
      label: 'Volver a la muestra de documentación',
      contact: new URLSearchParams({ desde: 'muestra-documental' }),
    };
  }
  if (origin === 'ejemplo-mineria' && sectorSystemEvidence(stories, 'industria', '103').story?.id === id) {
    return {
      href: miningRadioHref(params.get('via') === 'inicio'),
      label: 'Volver al radioenlace de Minería',
      contact: new URLSearchParams({ desde: origin, ...(params.get('via') === 'inicio' ? { via: 'inicio' } : {}) }),
    };
  }

  const detailSector = params.get('sector') || '';
  if (origin === 'obras-por-sector') {
    const service = NAV_SERVICES.find(entry => entry.code === code);
    if (!service || !detailSector) return;
    const { own, rankedCases } = serviceCaseCollection(stories, code);
    const row = serviceCasesBySector(own, rankedCases).find(entry => entry.slug === detailSector);
    if (!row || row.reference?.id !== id) return;
    return {
      href: service.href + '#' + serviceSectorWorkId(row.slug),
      label: 'Dónde lo hicimos · ' + row.name,
      contact: new URLSearchParams({ desde: origin, sistema: code, sector: row.slug }),
    };
  }
  if (origin === 'obras-realizadas' || origin === 'referencia-ficha' || origin === 'mas-proyectos') {
    const service = NAV_SERVICES.find(entry => entry.code === code);
    const sector = NAV_SECTORS.find(entry => entry.slug === detailSector && entry.href.startsWith('/sectores/'));
    if (Boolean(code) === Boolean(detailSector)) return;
    const source = service || sector;
    if (!source) return;
    if (origin === 'mas-proyectos') {
      if (code === '102') return;
      const { own, rankedCases, selectedCases } = service
        ? serviceCaseCollection(stories, code)
        : sectorCaseCollection(stories, detailSector);
      const { documentedCases, moreCases } = additionalCaseProjects(own, rankedCases, selectedCases);
      if (!documentedCases.some(work => work.id === id) && !moreCases.some(work => work.id === id)) return;
      return {
        href: source.href + '#' + additionalCaseId(id),
        label: 'Más proyectos · ' + source.name,
        contact: new URLSearchParams({ desde: origin, ...(service ? { sistema: code } : { sector: detailSector }) }),
      };
    }
    const cover = origin === 'referencia-ficha';
    if (cover) {
      const reference = service ? serviceDetailReference(stories, code) : sectorCaseCollection(stories, detailSector).reference;
      if (reference?.id !== id) return;
    } else {
      const { selectedCases } = service ? serviceCaseCollection(stories, code) : sectorCaseCollection(stories, detailSector);
      if (!selectedCases.some(({ pub }) => pub.id === id)) return;
    }
    return {
      href: source.href + '#' + (cover ? 'obra-de-referencia' : showcaseCaseId(id)),
      label: (cover ? 'Obra de referencia' : 'Obras realizadas') + ' · ' + source.name,
      contact: new URLSearchParams({ desde: origin, ...(service ? { sistema: code } : { sector: detailSector }) }),
    };
  }
  if (origin === 'directorio' || origin === 'inicio') {
    const slug = params.get('sector');
    const entry = slug ? NAV_SECTORS.find(sector => sector.slug === slug) : NAV_SERVICES.find(service => service.code === code);
    if (!entry || (slug && code)) return;
    const technicalService = slug === 'software' ? '104' : slug === 'seguridad-electronica' ? '102' : undefined;
    const reference = slug ? sectorReference(slug, pageCaseCandidates([story], slug, technicalService))
      : serviceOverview(stories, code).reference;
    if (reference?.id !== id) return;
    const equipo = provisionQuery(params);
    if (origin === 'directorio' && !slug && equipo && namedService(quotationSubject(equipo) ?? equipo)?.code === code) {
      return {
        href: '/servicios?' + new URLSearchParams({ equipo }) + '#obra-de-la-busqueda',
        label: 'Volver a mi búsqueda en Servicios',
        contact: new URLSearchParams({ desde: origin, sistema: code, equipo }),
      };
    }
    const directory = slug ? 'sectores' : 'servicios';
    const href = origin === 'inicio'
      ? slug ? `/#obra-sector-${slug}` : `/?servicio=${code}#referencia-servicio-${code}`
      : `/${directory}#obra-${directoryCardId(entry.href)}`;
    return {
      href,
      label: (origin === 'inicio' ? 'Inicio' : slug ? 'Sectores' : 'Servicios') + ' · ' + entry.name,
      contact: new URLSearchParams({ desde: origin, ...(slug ? { sector: slug } : { sistema: code }) }),
    };
  }
  if (!/^10[1-8]$/.test(code)) return;
  if (origin === 'sector') {
    const slug = params.get('sector') || '';
    if (!Object.prototype.hasOwnProperty.call(sectorJourney, slug)) return;
    const technical = slug === 'software' || slug === 'seguridad-electronica';
    if (technical) {
      const expected = slug === 'software' ? '104' : '102';
      if (expected !== code || !story.serviceCodes.includes(code) || !pageCaseCandidates([story], slug, code).length) return;
    } else if (sectorSystemEvidence(stories, slug, code).story?.id !== id) return;
    const label = sectorJourney[slug]!.name;
    const task = sectorSystemTask(slug, code) || serviceJourney[code]!.name;
    const fromWorks = technical && params.get('via') === 'obras';
    return {
      href: technical ? '/' + slug + (fromWorks ? '#casos-sector' : '#provision') : sectorSystemHref(slug, code),
      label: fromWorks ? 'Obras realizadas · ' + label : technical ? label : label + ' · ' + task,
      contact: new URLSearchParams({ desde: 'sector', sector: slug, sistema: code, ...(fromWorks ? { via: 'obras' } : {}) }),
    };
  }
  if (origin !== 'servicio') return;
  const group = params.get('grupo') || '';
  const service = serviceJourney[code];
  if (!service || !Object.prototype.hasOwnProperty.call(service.groups, group) || service.groups[group]?.reference?.id !== id) return;
  const destination = provisionDestination(code, group);
  const via = params.get('via');
  const originSector = sectorFromServiceLink(params);
  const provisionOrigin: Record<string, string> | undefined = via === 'catalogo' || via === 'inicio' ? { via, ...provisionSearchOrigin(params) }
    : originSector ? { sectorOrigen: originSector.slug } : undefined;
  const returnQuery = provisionOrigin ? '?' + new URLSearchParams({ ...provisionOrigin, prestacion: group }) : '';
  return {
    href: `/servicios/${code}${returnQuery}#${destination.id}`,
    label: service.name + ' · ' + destination.label,
    contact: new URLSearchParams({ desde: 'servicio', sistema: code, grupo: group, ...provisionOrigin }),
  };
}

/** Link only to the sector registered for this public work. */
export function sectorWorkLink(story: Story, archive?: URLSearchParams) {
  const entry = NAV_SECTORS.find(sector => sector.slug === story.sectorSlug);
  if (!entry) return;

  const source = new URLSearchParams(archive);
  source.set('desde', 'obra');
  source.set('antecedente', String(story.id));
  const anchor = entry.href.startsWith('/sectores/')
    ? entry.slug === 'bodegas' ? '#sistemas' : '#integracion'
    : '#provision';
  return {
    story,
    href: entry.href + '?' + source + anchor,
    contact: new URLSearchParams({ ...Object.fromEntries(source), sector: entry.slug }),
  };
}

export function sectorWorkEnquiry(slug: string, query: URLSearchParams, stories: Story[]) {
  if (query.get('desde') !== 'obra') return;
  const id = query.get('antecedente');
  if (!id || !/^\d{1,8}$/.test(id)) return;
  const story = stories.find(item => item.sectorSlug === slug && String(item.id) === id);
  if (!story) return;
  const archive = carriedCatalogCaseJourney(story, query, stories);
  const link = sectorWorkLink(story, archive?.contact);
  return link && { ...link, archive };
}

/** Return to a verified archive selection from any step that carries it. */
export function pageArchiveLink({ locals }: Pick<APIContext, 'locals'>) {
  return locals.archiveReturnHref || locals.serviceWorkEnquiry?.archive?.href ||
    locals.sectorWorkEnquiry?.archive?.href || '/antecedentes';
}

/** Render the same work, task or explicitly chosen winery zone in all contact links. */
export function pageContactLink({ url: from, locals }: Pick<APIContext, 'url' | 'locals'>, destination = '/contacto') {
  const pathname = publicDespiecePath(from.pathname);
  const search = pathname === '/servicios' && provisionQuery(from.searchParams);
  if (search) {
    const target = new URL(destination, from);
    if (target.pathname === '/contacto' && !target.searchParams.has('desde')) {
      target.searchParams.set('desde', 'buscador-servicios');
      target.searchParams.set('equipo', search);
      return contactLink(pathname, target.pathname + target.search);
    }
  }
  const project = /^\/antecedentes\/(\d+)(?:\/|$)/.exec(pathname);
  const journey = project && locals.caseJourney;
  const zone = pathname === '/sectores/bodegas' && wineryZones.find(item => item.key === from.searchParams.get('zona'));
  const enquiry = locals.serviceWorkEnquiry;
  const sectorEnquiry = locals.sectorWorkEnquiry;
  if (!journey && !zone && !enquiry && !sectorEnquiry) return contactLink(from.pathname, destination);

  const target = new URL(destination, from);
  const reference = target.searchParams.get('antecedente');
  const workId = enquiry?.id ?? sectorEnquiry?.story.id ?? project?.[1];
  if (reference && reference !== String(workId)) return contactLink(from.pathname, destination);
  if (zone && target.searchParams.has('sistema')) return contactLink(from.pathname, destination);

  const params = enquiry
    ? new URLSearchParams({
        sistema: enquiry.code,
        antecedente: String(enquiry.id),
        desde: 'obra',
        ...(enquiry.group ? { grupo: enquiry.group } : {}),
      })
    : zone ? wineryContactParams(zone) : sectorEnquiry?.contact ?? (journey && journey.contact);
  params?.forEach((value, key) => target.searchParams.set(key, value));
  enquiry?.archive?.contact.forEach((value, key) => target.searchParams.set(key, value));
  return contactLink(from.pathname, target.pathname + target.search);
}

/** The global contact entry from a detail page can return to that public page. */
export function contactDetailReturn(from: string, lang: 'es' | 'en') {
  if (from === '/cctvai' && lang === 'es') return { href: '/cctvai#consulta-principal', label: 'Volver a CCTV AI' };
  if (lang === 'en') {
    if (from === '/en') return { href: '/en/', label: 'Back to the English home page' };
    if (from === '/en/about') return { href: '/en/about', label: 'Back to About us' };
    if (from === '/en/services') return { href: '/en/services#catalogo', label: 'Back to services' };
  }
  const service = NAV_SERVICES.find(item => item.href === from);
  if (service) return { href: service.href, label: lang === 'en' ? 'Back to the service' : 'Volver al servicio' };
  const sector = NAV_SECTORS.find(item => item.href === from);
  return sector ? { href: sector.href, label: lang === 'en' ? 'Back to the sector' : 'Volver al sector' } : undefined;
}

/** The page restores only a selection available in its current catalogue. */
export function contactPanelReturn(from: string, params: URLSearchParams, work?: Story, archive?: URLSearchParams) {
  const source = params.get('desde');
  if (from === '/documentacion' && params.get('intent') === 'documentacion' && isDocumentationSample(work, source)) {
    return { href: '/documentacion#dossier', label: 'Volver a la solicitud de dossier' };
  }
  if (source === 'obra' && work) {
    const sector = NAV_SECTORS.find(item => item.href === from && item.slug === params.get('sector'));
    const enquiry = sector && work.sectorSlug === sector.slug ? sectorWorkLink(work, archive) : undefined;
    if (enquiry) return { href: enquiry.href, label: 'Volver al sector' };
  }

  const code = params.get('sistema') || '';
  if (!/^10[1-8]$/.test(code)) return;

  if (from === '/sectores/bodegas' && params.get('sector') === 'bodegas' && params.get('budgetSector') === 'Bodegas') {
    const zone = wineryZones.find(item => item.service === code && item.label === params.get('budgetScope'));
    if (zone) return { href: from + '?zona=' + zone.key + '#integracion', label: 'Volver a la zona' };
  }

  if (from === '/servicios/' + code && (source === 'obra' || source === 'prestacion')) {
    if (source === 'obra' && !work?.serviceCodes.includes(code)) return;
    const group = params.get('grupo')?.trim() || '';
    if (source === 'prestacion' && (!group || group.length > 160)) return;
    const groups = serviceJourney[code]!.groups;
    const knownGroup = Object.prototype.hasOwnProperty.call(groups, group);
    const reference = knownGroup ? groups[group]?.reference : undefined;
    const relatedWork = work && reference && matchesServiceReference(work, reference) ? work : undefined;
    const originWork = source === 'obra' ? work : relatedWork;
    const query = originWork ? new URLSearchParams(archive) : new URLSearchParams({ prestacion: group });
    if (originWork) {
      query.set('desde', 'obra');
      query.set('antecedente', String(originWork.id));
      if (relatedWork) query.set('grupo', group);
    }
    const via = params.get('via');
    const originSector = sectorFromServiceLink(params);
    if (via === 'catalogo' || via === 'inicio') {
      query.set('via', via);
      const search = provisionSearchOrigin(params);
      if (search) {
        query.set('equipo', search.equipo);
        query.set('grupoBusqueda', search.grupoBusqueda);
      }
    }
    else if (originSector) query.set('sectorOrigen', originSector.slug);
    const returnToGroup = source === 'prestacion' || Boolean(relatedWork);
    const anchor = knownGroup && returnToGroup ? provisionDestination(code, group).id : 'provision';
    return { href: from + '?' + query + '#' + anchor, label: returnToGroup ? 'Volver a la prestación' : 'Volver al servicio' };
  }

  if (source !== 'sistema') return;
  const sector = NAV_SECTORS.find(entry => entry.href === from && entry.slug === params.get('sector'));
  if (!sector) return;
  if (sector.href.startsWith('/sectores/')) {
    const origin = params.get('via') === 'obras-por-sector' ? 'obras-por-sector' : undefined;
    return { href: sectorSystemHref(sector.slug, code, origin), label: 'Volver al sistema' };
  }
  if ((sector.slug === 'software' && code === '104') || (sector.slug === 'seguridad-electronica' && code === '102')) {
    return { href: from + '#provision', label: 'Volver al sistema' };
  }
  return undefined;
}
