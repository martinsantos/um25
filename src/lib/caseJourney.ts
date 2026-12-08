import type { APIContext } from 'astro';
import type { Story } from '../components/proto/isoData';
import reviewedProvision from '../data/propuesta/service-provision-copy.json';
import { sectorSystemEvidence } from '../components/proto/sectorSystemEvidence';
import { NAV_SECTORS, NAV_SERVICES, directoryCardId, sectorComparisonHref, sectorFromServiceLink } from '../data/navigation';
import { reviewedWifiWork } from '../components/proto/wifiWorks';
import { matchesProvisionMember, matchesSearchedWork, matchesServiceReference, searchedWorkScope, serviceDetailReference, serviceOverview } from '../components/proto/serviceReference';
import { additionalCaseId, additionalCaseProjects, pageCaseCandidates, sectorDirectoryReference, sectorReference, showcaseCaseId } from '../components/proto/caseSelection';
import { sectorEquipment, sectorEquipmentOrigin } from '../components/proto/sectorEquipment';
import { sectorCaseCollection } from '../components/proto/sectorCaseCollection';
import { serviceCaseCollection, serviceCasesBySector, serviceSectorWorkId } from '../components/proto/serviceCaseCollection';
import { sectorSystemTask } from '../data/propuesta/sector-integration';
import { radioLinkEnquiry, sectorJourney, serviceJourney } from '../data/propuesta/recorrido';
import { wineryContactParams, wineryZoneForCase, wineryZones } from '../data/propuesta/wineryZones';
import { isServiceRadioExample, miningRadioHref, panelActionId, provisionDestination, sectorSystemHref } from '../data/propuesta/workScenes';
import { contactLink } from './contactEntry';
import { publicDespiecePath } from './despieceRoutes';
import { publicCaseFor, publicCaseTitle, samePublicClient } from '../components/proto/casePresentation';
import { namedService, quotationSubject, provisionQuery, provisionSearchOrigin, provisionOriginParams } from '../components/proto/provisionSearch';
import { carriedCatalogCaseJourney } from '../components/proto/catalogCaseJourney';
import { interventionSceneForCase } from '../data/interventionScenes';
import { catalogSceneForCase } from '../data/catalogCasePresentation';

function isDocumentationSample(story: Story | undefined, origin: string | null) {
  return origin === 'muestra-documental' && story?.id === 3102 && Boolean(publicCaseFor(story));
}

/** The project page and its enquiry use the same documented scope. */
export function projectEnquiryQuestion(work: Story, requestedService: string, hasContext: boolean, lang: 'es' | 'en', origin?: string | null) {
  if (origin === 'referencia-ficha' && lang === 'es') {
    const detail = publicCaseFor(work);
    const question = detail?.enquiryByService?.[requestedService];
    if (question) return question;
    if (detail?.enquiryQuestion && (!requestedService || detail.parts.every(part => part.code === requestedService))) return detail.enquiryQuestion;
  }
  if (lang === 'es' && (!requestedService || requestedService === '103') && isServiceRadioExample(work)) return radioLinkEnquiry.question;
  const scopedEnquiry = lang === 'es'
    ? interventionSceneForCase(work)?.enquiry ?? catalogSceneForCase(work)?.enquiry
    : undefined;
  if (scopedEnquiry && (!requestedService || requestedService === scopedEnquiry.serviceCode)) return scopedEnquiry.question;
  const selectedService = /^10[1-8]$/.test(requestedService) ? serviceJourney[requestedService] : undefined;
  const guidedServices = selectedService ? [selectedService] : Object.values(serviceJourney);
  const group = guidedServices.flatMap(service => Object.values(service.groups))
    .find(({reference}) => reference?.id === work.id && (
      samePublicClient(reference.client, work.client) ||
      (reference.client === work.client && reference.title === publicCaseTitle(work))
    ));
  const supportedServices = !group && !selectedService
    ? work.serviceCodes.filter(code => pageCaseCandidates([work], undefined, code).length > 0) : [];
  const inferredService = supportedServices.length === 1 ? serviceJourney[supportedServices[0]!] : undefined;
  const serviceQuestion = lang === 'en' ? inferredService?.questionEn : inferredService?.question;
  if (group && work.id === 3104) {
    return lang === 'en' ? 'Which entrances do you need to control and where?' : '¿Qué accesos necesitás controlar y en qué sitio?';
  }
  const editorial = !hasContext && lang === 'es' ? publicCaseFor(work)?.enquiryQuestion : undefined;
  return editorial || (lang === 'es' ? group?.question : undefined) || serviceQuestion;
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
  if (origin === 'radioenlace' && code === '103' && isServiceRadioExample(story)) {
    return {
      href: '/servicios/103#flujo',
      label: 'Volver al radioenlace de Telecomunicaciones',
      contact: new URLSearchParams({ desde: origin, sistema: code }),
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
  if (origin === 'equipos-sector') {
    const sector = NAV_SECTORS.find(item => item.slug === detailSector && item.href.startsWith('/sectores/'));
    if (!sector || story.sectorSlug !== sector.slug) return;
    const group = sectorEquipment([story]).find(item => item.id === params.get('pieza'));
    if (!group) return;
    const state = new URLSearchParams({ pieza: group.id });
    return {
      href: sector.href + '?' + state + '#pieza-' + encodeURIComponent(group.id),
      label: sector.name + ' · ' + group.label,
      contact: sectorEquipmentOrigin(sector.slug, group.id),
    };
  }
  if (origin === 'obras-por-sector') {
    const service = NAV_SERVICES.find(entry => entry.code === code);
    if (!service || !detailSector) return;
    const { own, rankedCases } = serviceCaseCollection(stories, code);
    const row = serviceCasesBySector(own, rankedCases, code).find(entry => entry.slug === detailSector);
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
    const sectorCases = sector ? sectorCaseCollection(stories, detailSector) : undefined;
    const fromReference = origin === 'referencia-ficha';
    const openingWork = fromReference && (service ? serviceDetailReference(stories, code) : sectorCases?.reference);
    const onCover = openingWork && openingWork.id === id;
    if (!onCover) {
      // An earlier sector reference can still be reached in its list of completed projects.
      if (fromReference && sectorCases?.catalogReference?.id !== id) return;
      const selectedCases = sectorCases?.selectedCases ?? serviceCaseCollection(stories, code).selectedCases;
      if (!selectedCases.some(({ pub }) => pub.id === id)) return;
    }
    return {
      href: source.href + '#' + (onCover ? 'obra-de-referencia' : showcaseCaseId(id)),
      label: (onCover ? 'Obra de referencia' : 'Obras realizadas') + ' · ' + source.name,
      contact: new URLSearchParams({ desde: origin, ...(service ? { sistema: code } : { sector: detailSector }) }),
    };
  }
  if (origin === 'directorio' || origin === 'inicio') {
    const slug = params.get('sector');
    const entry = slug ? NAV_SECTORS.find(sector => sector.slug === slug) : NAV_SERVICES.find(service => service.code === code);
    if (!entry || (slug && code)) return;
    const technicalService = slug === 'software' ? '104' : slug === 'seguridad-electronica' ? '102' : undefined;
    const equipo = origin === 'directorio' && !slug ? provisionQuery(params) : '';
    const scope = equipo ? searchedWorkScope(equipo) : undefined;
    const wifiWork = code === '101' && equipo && reviewedWifiWork(story, equipo);
    const scopedWork = wifiWork || scope && scope.code === code && matchesSearchedWork(story, scope);
    const candidates = slug ? pageCaseCandidates([story], slug, technicalService) : [];
    const reference = slug ? sectorDirectoryReference(slug, candidates) || sectorReference(slug, candidates)
      : scopedWork ? story : serviceOverview(stories, code).reference;
    if (reference?.id !== id) return;
    if (equipo && (scopedWork || namedService(quotationSubject(equipo) ?? equipo)?.code === code)) {
      return {
        href: '/servicios?' + new URLSearchParams({ equipo }) + (wifiWork ? '#wifi-' + id : '#obra-de-la-busqueda'),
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
    if (!technical && params.get('via') === 'catalogo-sistemas') return {
      href: sectorComparisonHref(code, slug),
      label: 'Volver a ' + serviceJourney[code]!.name + ' por sector',
      contact: new URLSearchParams({ desde: 'sector', sector: slug, sistema: code, via: 'catalogo-sistemas' }),
    };
    const fromWorks = technical && params.get('via') === 'obras';
    const fromServiceWorks = !technical && params.get('via') === 'obras-por-sector';
    const action = params.get('retorno') === 'obra' ? 'obra' : undefined;
    const anchor = fromWorks ? 'casos-sector' : action ? panelActionId('provision', action) : 'provision';
    const via = fromWorks ? 'obras' : fromServiceWorks ? 'obras-por-sector' : undefined;
    return {
      href: technical ? '/' + slug + '#' + anchor
        : sectorSystemHref(slug, code, fromServiceWorks ? 'obras-por-sector' : undefined, action),
      label: fromWorks ? 'Obras realizadas · ' + label : technical ? label : label + ' · ' + task,
      contact: new URLSearchParams({ desde: 'sector', sector: slug, sistema: code, ...(via && { via }), ...(action && { retorno: action }) }),
    };
  }
  if (origin !== 'servicio') return;
  const group = params.get('grupo') || '';
  const service = serviceJourney[code];
  if (!service || !Object.prototype.hasOwnProperty.call(service.groups, group)) return;
  const memberWork = reviewedProvision.items.some(
    item => item.serviceCode === Number(code) && item.group?.title === group && matchesProvisionMember(story, code, item.referenceCaseId)
  );
  if (!memberWork && service.groups[group]?.reference?.id !== id) return;
  const destination = provisionDestination(code, group);
  const provisionOrigin = provisionOriginParams(params, code);
  const fromPanelReference = params.get('retorno') === 'obra' && service.groups[group]?.reference?.id === id;
  const returnQuery = fromPanelReference || memberWork || Object.keys(provisionOrigin).length
    ? '?' + new URLSearchParams({ ...provisionOrigin, prestacion: group }) : '';
  const anchor = fromPanelReference ? panelActionId(destination.id, 'obra') : memberWork ? 'obra-prestacion-' + id : destination.id;
  return {
    href: `/servicios/${code}${returnQuery}#${anchor}`,
    label: service.name + ' · ' + destination.label,
    contact: new URLSearchParams({ desde: 'servicio', sistema: code, grupo: group, ...provisionOrigin, ...(fromPanelReference && { retorno: 'obra' }) }),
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
  if (pathname === '/sectores') {
    const code = from.searchParams.get('servicio');
    const target = new URL(destination, from);
    if (code && NAV_SERVICES.some(service => service.code === code) && target.pathname === '/contacto' && !target.searchParams.has('desde')) {
      target.searchParams.set('desde', 'catalogo-sistemas');
      target.searchParams.set('sistema', code);
      return contactLink(pathname, target.pathname + target.search);
    }
  }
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

  if (from === '/servicios/103' && code === '103' && source === 'radioenlace') {
    return { href: from + '#flujo', label: 'Volver al radioenlace' };
  }
  if (from === '/sectores' && source === 'catalogo-sistemas') {
    const service = NAV_SERVICES.find(entry => entry.code === code);
    if (service) return { href: '/sectores?servicio=' + code + '#catalogo', label: 'Volver a ' + service.name + ' por sector' };
  }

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
    const originSector = sectorFromServiceLink(params, code);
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
    const panel = knownGroup && returnToGroup ? provisionDestination(code, group).id : undefined;
    const anchor = panel && source === 'prestacion' && params.get('retorno') === 'consulta'
      ? panelActionId(panel, 'consulta') : panel || 'provision';
    return { href: from + '?' + query + '#' + anchor, label: returnToGroup ? 'Volver a la prestación' : 'Volver al servicio' };
  }

  if (source !== 'sistema') return;
  const sector = NAV_SECTORS.find(entry => entry.href === from && entry.slug === params.get('sector'));
  if (!sector) return;
  const action = params.get('retorno') === 'consulta' ? 'consulta' : undefined;
  if (sector.href.startsWith('/sectores/')) {
    const origin = params.get('via') === 'obras-por-sector' ? 'obras-por-sector' : undefined;
    return { href: sectorSystemHref(sector.slug, code, origin, action), label: 'Volver al sistema' };
  }
  if ((sector.slug === 'software' && code === '104') || (sector.slug === 'seguridad-electronica' && code === '102')) {
    return { href: from + '#' + (action ? panelActionId('provision', action) : 'provision'), label: 'Volver al sistema' };
  }
  return undefined;
}
