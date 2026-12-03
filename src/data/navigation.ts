// Fuente única de los frentes de servicio y sectores para navegación comercial
// (mega-menú desktop, barra de pestañas mobile y home). Los conteos de obras
// salen del catálogo verificado.
import { isSectorSpecialty, SECTOR_ROWS } from './sectorDirectoryRows';

export interface NavService {
  code: string;
  name: string;
  text: string;
  href: string;
  image: string;
}

export const NAV_SERVICES: NavService[] = [
  {
    code: '101',
    name: 'Redes',
    text: 'Instalamos y certificamos redes de cobre y fibra óptica.',
    href: '/servicios/101',
    image: '/cine/media/cine-fachada-redes-poster.jpg',
  },
  {
    code: '102',
    name: 'Seguridad electrónica',
    text: 'Integramos cámaras IP, grabación y control de accesos.',
    href: '/servicios/102',
    image: '/cine/media/cine-aeropuerto-seguridad-poster.jpg',
  },
  {
    code: '103',
    name: 'Telecomunicaciones',
    text: 'Conectamos sedes remotas y puestos de trabajo por voz y datos.',
    href: '/servicios/103',
    image: '/cine/media/cine-planta-telecom-poster.jpg',
  },
  {
    code: '104',
    name: 'Software a medida',
    text: 'Desarrollamos aplicaciones y conectamos los sistemas que ya usás.',
    href: '/servicios/104',
    image: '/cine/media/cine-hospital-software-poster.jpg',
  },
  {
    code: '105',
    name: 'Soporte 24/7',
    text: 'Atendemos incidentes y monitoreamos equipos con tiempos de respuesta acordados.',
    href: '/servicios/105',
    image: '/cine/media/cine-aeropuerto-soporte-poster.jpg',
  },
  {
    code: '106',
    name: 'Consultoría IT',
    text: 'Evaluamos tu infraestructura y definimos qué cambios conviene hacer primero.',
    href: '/servicios/106',
    image: '/cine/media/cine-fachada-consultoria-poster.jpg',
  },
  {
    code: '107',
    name: 'Detección de incendios',
    text: 'Integramos detectores, centrales y alarmas según el ambiente que hay que cubrir.',
    href: '/servicios/107',
    image: '/cine/media/cine-bodega-incendios-poster.jpg',
  },
  {
    code: '108',
    name: 'Eléctricos IT',
    text: 'Diseñamos tableros y respaldo con UPS para los equipos que deben seguir encendidos.',
    href: '/servicios/108',
    image: '/cine/media/cine-hospital-electricos-poster.jpg',
  },
];

export interface NavSector {
  slug: string;
  name: string;
  text: string;
  href: string;
}

export const NAV_SECTORS: NavSector[] = SECTOR_ROWS.map((s) => ({
  slug: s.slug,
  name: s.name,
  text: s.text,
  href: isSectorSpecialty(s.slug) ? `/${s.slug}` : `/sectores/${s.slug}`,
}));

function navigationPath(path: string) {
  const normalized = path.replace(/\/$/, '') || '/';
  const sector = NAV_SECTORS.find(({ slug }) =>
    normalized === '/' + slug || normalized === '/sectores/' + slug,
  );
  return sector?.href ?? normalized;
}

/** Keeps the same exact-page and parent-section semantics in both navigation bars. */
export function navigationCurrent(href: string, path: string): 'page' | 'location' | undefined {
  const target = navigationPath(href);
  const current = navigationPath(path);
  if (current === target) return 'page';
  if (target === '/' || target === '/en') return undefined;
  const inSection = current.startsWith(target + '/') ||
    (target === '/sectores' && NAV_SECTORS.some(sector => current === sector.href));
  return inSection ? 'location' : undefined;
}

export function sectorComparisonHref(code: string, slug: string) {
  return '/sectores?servicio=' + encodeURIComponent(code) + '#' + directoryCardId('/sectores/' + slug);
}

export function directoryCardId(href: string) {
  return 'ficha-' + href.split('/').filter(Boolean).pop();
}

export function directoryProvisionId(href: string, provisionId: string) {
  return directoryCardId(href) + '-' + provisionId;
}

export function homeArchiveId(kind: 'servicio' | 'sector', key: string) {
  return `archivo-${kind}-inicio-${key}`;
}

export function homeServiceHref(code: string, anchor = 'servicios') {
  return (code === '101' ? '/' : '/?servicio=' + code) + '#' + anchor;
}

export function englishServiceOverviewHref(code: string) {
  return '/en/services#' + directoryCardId('/servicios/' + code);
}

export function sectorFromServiceLink(params: URLSearchParams, code?: string) {
  const slug = params.get('sectorOrigen');
  return NAV_SECTORS.find(sector => sector.slug === slug && (sector.href.startsWith('/sectores/')
    || (slug === 'software' && code === '104') || (slug === 'seguridad-electronica' && code === '102')));
}

/** On a listed detail page, the directory link returns to that same card. */
export function directoryReturnHref(directory: string, currentPath: string) {
  const path = navigationPath(currentPath);
  const entries = directory === '/servicios' ? NAV_SERVICES : directory === '/sectores' ? NAV_SECTORS : [];
  const entry = entries.find(item => item.href === path ||
    (directory === '/servicios' && path === item.href + '/ficha'));
  return entry ? directory + '#' + directoryCardId(entry.href) : directory;
}

/** The same filtered works can be opened from either commercial ficha. */
export function worksArchiveEntry(side: 'servicio' | 'sector', code: string, slug: string) {
  return {
    key: 'obras-' + side + ':' + code + ':' + slug,
    anchor: 'archivo-obras-' + (side === 'servicio' ? slug : code),
  };
}

const homeWorksLabels = new Map([
  ['casos', 'Obras destacadas'], ['mas-obras', 'Obras por disciplina'],
  ['obra-bodega', 'Bodega'], ['obra-aeropuerto', 'Aeropuerto'], ['obra-hospitales', 'Hospitales'],
  ['obras-seguridad', 'Seguridad e incendios'], ['obras-redes', 'Redes y comunicaciones'],
  ['obras-software', 'Software y datos'], ['obras-energia', 'Ingeniería y energía'], ['obras-otros', 'Otras obras'],
]);

/** Resolve an archive origin against the public navigation entries. */
export function catalogArchiveOrigin(value?: string | null) {
  if (value?.startsWith('buscador-servicios:')) {
    const query = value.slice('buscador-servicios:'.length).trim();
    if (!query || query.length > 80) return;
    return {
      key: 'buscador-servicios:' + query,
      href: '/servicios?' + new URLSearchParams({ equipo: query }) + '#buscar-prestacion',
      label: 'Volver a mi búsqueda en Servicios',
    };
  }
  const [kind, key, slug, ...extra] = (value || '').split(':');
  if (!key || extra.length) return;
  if (kind === 'sectores-sistema') {
    const service = NAV_SERVICES.find(item => item.code === key);
    const sector = NAV_SECTORS.find(item => item.slug === slug && item.href.startsWith('/sectores/'));
    if (!service || !sector) return;
    return { key: [kind,key,sector.slug].join(':'), href: sectorComparisonHref(key, sector.slug), label: 'Volver a ' + service.name + ' por sector' };
  }
  if (kind === 'obras-servicio' || kind === 'obras-sector') {
    const service = NAV_SERVICES.find(item => item.code === key);
    const sector = NAV_SECTORS.find(item => item.slug === slug && item.href.startsWith('/sectores/'));
    const fromService = kind === 'obras-servicio';
    if (!service || !slug || (!sector && !(fromService && slug === 'sin-clasificar'))) return;
    const entry = worksArchiveEntry(fromService ? 'servicio' : 'sector', key, slug);
    if (fromService) return {
      key: entry.key, href: service.href + '#' + entry.anchor,
      label: 'Volver a ' + service.name + (sector ? ' · Obras en ' + sector.name : ' · Obras sin sector'),
    };
    if (sector) return {
      key: entry.key, href: sector.href + '?sistema=' + key + '#' + entry.anchor,
      label: 'Volver a ' + sector.name + ' · ' + service.name,
    };
    return;
  }
  if (slug !== undefined) return;
  if (kind === 'inicio-obras') {
    const label = homeWorksLabels.get(key);
    return label ? { key: kind + ':' + key, href: '/#' + key, label: 'Volver a ' + label + ' en Inicio' } : undefined;
  }
  if (kind === 'obras-especialidad') {
    const specialty = NAV_SECTORS.find(item => item.slug === key && isSectorSpecialty(item.slug));
    return specialty && { key: kind + ':' + key, href: specialty.href + '#casos-sector', label: 'Volver a las obras de ' + specialty.name };
  }
  const service = kind === 'servicios' || kind === 'en-services' || kind === 'inicio-servicio';
  if (!service && kind !== 'sectores' && kind !== 'inicio-sector') return;
  const card = service
    ? NAV_SERVICES.find(item => item.code === key)
    : NAV_SECTORS.find(item => item.slug === key);
  if (!card) return;
  if (kind === 'inicio-servicio' || kind === 'inicio-sector') {
    const anchor = homeArchiveId(service ? 'servicio' : 'sector', key);
    return {
      key: kind + ':' + key,
      href: service ? homeServiceHref(key, anchor) : '/#' + anchor,
      label: 'Volver a ' + card.name + ' en Inicio',
    };
  }
  const directory = kind === 'en-services' ? '/en/services' : '/' + kind;
  return {
    key: kind + ':' + key,
    href: directory + '#' + directoryCardId(card.href),
    label: kind === 'en-services' ? 'Volver a Servicios en inglés' : service ? 'Volver a Servicios' : 'Volver a Sectores',
  };
}

/** Pestañas de la barra inferior en teléfono (app shell). Cuatro destinos
 *  con acceso al inicio desde la marca de la cabecera. */
export const APP_TABS = [
  { href: '/servicios', label: 'Servicios', icon: 'services' },
  { href: '/sectores', label: 'Sectores', icon: 'sectors' },
  { href: '/antecedentes', label: 'Antecedentes', icon: 'projects' },
  { href: '/contacto', label: 'Contacto', icon: 'contact' },
] as const;
