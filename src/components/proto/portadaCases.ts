import { anioObraArchivo, titulosArchivo } from './titulosArchivo';
import { isNamedClient } from './catalogEditorial';
import { publicCaseFor, samePublicClient } from './casePresentation';
import { isShowcaseProject } from './caseSelection';
import { casoDe, casoDeConsulta } from './relato';
import { SECTOR_PHOTO, type Story } from './isoData';
import { publicDespiecePath } from '../../lib/despieceRoutes';

type Link = { label: string; href: string; detail?: string; image?: string; year?: number; evidence?: readonly Evidence[] };
export interface WorkComparison {
  title: string;
  shortcut: string;
  items: {
    label: string; detail: string; href: string; workPath: string; selected: boolean;
    year?: number; evidence?: readonly Evidence[]; counts?: { value: number; label: string }[];
  }[];
}

type Evidence = readonly [value: string, label: string];
export type Project = {
  key: string; sector: string; title: string; client: string; scope: string;
  measure?: [string, string]; image?: string; contextImage?: string; links: Link[]; fact?: string; editorialScope?: string; editorialEvidence?: readonly Evidence[];
};

// Cada titular se apoya en el alcance documentado por las fichas enlazadas.
const homeFeatures: Partial<Record<string, { title: string; scope: string }>> = {
  aeropuerto: {
    title: 'Cómo se localiza una alarma de incendio en El Plumerillo',
    scope: 'En balizamiento y Mantenimiento Central conectamos tres centrales Notifier en red. Cuando un detector da aviso, el personal puede identificar el punto de origen.',
  },
  bodega: {
    title: 'Del centro de datos al registro de alimentos orgánicos',
    scope: 'Pusimos en marcha el centro de datos y desarrollamos el software con el que la bodega puede documentar el recorrido de sus alimentos. En las oficinas integramos la red, la telefonía y la seguridad.',
  },
  hospitales: {
    title: 'Puestos de red conectados en tres hospitales de Mendoza',
    scope: 'Adaptamos la red a cada edificio. En Uspallata concentramos las conexiones en un rack mural. En General Las Heras las distribuimos entre uno de piso y cuatro de pared. Perrupato recibió también tableros eléctricos.',
  },
};

const editorialCopy: Record<string, { title: string; scope: string; client?: string; evidence?: readonly Evidence[]; evidenceLink?: number; links: string[] }> = {
  yaguar: {
    title: 'Red de datos para los puestos y el Wi-Fi de Yaguar',
    scope: 'En dos sucursales, una en Mendoza y otra en San Juan, conectamos los racks con fibra monomodo de 12 hilos y dejamos puntos de red para los equipos Wi-Fi.',
    evidence: [['16', 'puestos Cat. 6 en total'], ['10', 'destinados a equipos Wi-Fi']],
    links: ['Ver la red instalada'],
  },
  hospitales: {
    client: 'FUESMEN',
    title: 'Puestos de trabajo conectados en tres hospitales',
    scope: 'Conectamos los puestos a racks en General Las Heras y Uspallata. En Perrupato integramos el cableado de datos con el armado de tableros eléctricos.',
    evidence: [['56', 'puestos simples en Perrupato'], ['29', 'puestos dobles en Perrupato']],
    links: ['Perrupato', 'General Las Heras', 'Uspallata'],
  },
  bodega: {
    title: 'Redes, seguridad y trazabilidad para la bodega',
    scope: 'Pusimos en marcha el centro de datos, integramos telefonía, accesos y detección en oficinas, y desarrollamos software de trazabilidad para respaldar la certificación orgánica.',
    links: [],
  },
  compresoras: {
    title: 'Ingeniería de voz y datos para las compresoras de gas',
    scope: 'Diseñamos la red de telecomunicaciones de Tío Pujio, Leones y Candelarias, en Córdoba.',
    evidence: [['3', 'plantas en el proyecto de ingeniería']],
    links: ['Ver ingeniería de red'],
  },
  ferrocarril: {
    client: 'EMEPA',
    title: 'Telecomunicaciones a bordo de locomotoras',
    scope: 'Para EMEPA, montamos e instalamos el equipamiento de comunicaciones directamente en las unidades.',
    evidence: [['9', 'locomotoras equipadas']],
    links: ['Ver montaje a bordo'],
  },
  'fibra-municipal': {
    client: 'Municipalidad de San Martín',
    title: 'Fibra entre el municipio y el centro de congresos',
    scope: 'Tendimos la red entre la sede municipal y el Centro de Congresos y Exposiciones de San Martín.',
    evidence: [['6,5 km', 'de fibra óptica aérea']],
    links: ['Ver el tendido'],
  },
  aeropuerto: {
    title: 'Detección de incendios en dos intervenciones de El Plumerillo',
    scope: 'En la remodelación instalamos detección en el estacionamiento y los edificios externos. Otra intervención cubrió balizamiento y Mantenimiento Central.',
    evidence: [['3', 'centrales Notifier']],
    evidenceLink: 1,
    links: ['Remodelación · etapa IV', 'Balizamiento y mantenimiento'],
  },
  justicia: {
    title: 'Validación de usuarios y documentos en el portal judicial',
    scope: 'Integramos la validación de usuarios, la certificación de documentos con sello de tiempo y un asistente de consultas conectado a los servicios internos del Poder Judicial.',
    links: ['Ver el desarrollo del portal'],
  },
  'wifi-mendoza': {
    title: 'Radioenlaces para distribuir Wi-Fi Mendoza',
    scope: 'Implementamos los enlaces de radio y la distribución de los servicios hasta los puntos de conexión del proyecto.',
    evidence: [['40', 'puntos de distribución']],
    links: ['Ver la red de radioenlaces'],
  },
  marques: {
    title: 'Portería IP y videovigilancia para DTP Marqués',
    scope: 'Conectamos el frente de portería con las estaciones interiores del complejo e instalamos videovigilancia con grabación.',
    evidence: [['31', 'estaciones interiores'], ['13', 'cámaras analógicas']],
    links: ['Ver portería y cámaras'],
  },
  estadio: {
    title: 'Red y telefonía para prensa y transmisión en el Malvinas',
    scope: 'Pusimos en servicio los puestos de prensa y transmisión. En el centro de datos reunimos los sistemas del estadio y el CCTV de la Policía de Mendoza.',
    evidence: [['200', 'puestos de prensa'], ['60', 'puestos de transmisión']],
    evidenceLink: 0,
    links: ['Prensa y transmisión', 'Adecuación de la red'],
  },
  pasip: {
    title: 'Ingeniería de infraestructura IT para el Parque PASIP',
    scope: 'Diseñamos el centro de datos y las telecomunicaciones para el parque industrial de Palmira.',
    links: ['Ver alcance de ingeniería'],
  },
  gobierno: {
    title: 'Ministerios y trámites en un portal provincial',
    scope: 'Reunimos los sitios de los ministerios de Mendoza, un buscador, un directorio de contactos y una API de trámites. La entrega incluyó capacitación y mantenimiento.',
    links: ['Ver el proyecto del Gobierno'],
  },
  'campo-vuelo': {
    title: 'Acceso controlado al pañol y al taller del campo de vuelo',
    scope: 'Montamos y probamos el control de acceso perimetral para los espacios donde se guardan los activos de obra.',
    links: ['Ver control de acceso'],
  },
  'torre-cordoba': {
    title: 'Sistemas integrados en la torre de control de Córdoba',
    scope: 'Integramos sonido, detección de incendios, datos y telefonía en la nueva torre de control del aeropuerto.',
    links: ['Ver los sistemas de la torre'],
  },
  quilmes: {
    title: 'Videovigilancia en camarines y elaboración',
    scope: 'Instalamos las cámaras provistas por Quilmes y el cableado Cat. 6 en camarines y oficina de elaboración.',
    evidence: [['5', 'cámaras de seguridad']],
    links: ['Ver la instalación'],
  },
  civit: {
    title: 'Ingeniería de datos y seguridad para Emilio Civit 75',
    scope: 'Documentamos cómo integrar el cableado, la portería, el control de acceso y el CCTV en la vivienda multifamiliar.',
    links: ['Ver alcance de ingeniería'],
  },
  'salud-mujer': {
    title: 'Redes de datos y telefonía para la Casa de la Salud de la Mujer',
    scope: 'El cableado Cat. 6 LSZH distingue los puestos para datos y telefonía, con racks murales y tendido de fibra monomodo.',
    evidence: [['43', 'puestos de datos'], ['18', 'puestos de telefonía']],
    links: ['Ver cableado y distribución'],
  },
  conicet: {
    title: 'Turnos para usar activos científicos del CONICET',
    scope: 'Desarrollamos el software que gestiona los turnos de uso de los activos científicos.',
    links: ['Ver el alcance del software'],
  },
  distribucion: {
    title: 'Gestión de ventas para una red de distribuidores',
    scope: 'Desarrollamos y mantuvimos el sistema de ventas de Sandra Marzzan, con una API de datos para el sitio web.',
    links: ['Ver el alcance del sistema'],
  },
  energia: {
    title: 'Nuevos tableros para los circuitos de informática del Poder Judicial',
    scope: 'Remodelamos los tableros del Edificio II en San Martín con gabinetes principales IP65 y unidades auxiliares.',
    evidence: [['8', 'tableros eléctricos'], ['120', 'bocas por gabinete principal']],
    links: ['Ver los tableros'],
  },
};

// The same three public records drive the links from Home and between interventions.
export const bousquetWorks = [
  { id: 10771, page:'/sectores/bodegas', label:'Centro de datos', detail:'Proyectamos la infraestructura y la pusimos en marcha.' },
  { id: 10813, page:'/servicios/104', label:'Trazabilidad', detail:'Desarrollamos el registro de alimentos para respaldar la certificación orgánica.' },
  { id: 10798, page:'/sectores/bodegas', label:'Sistemas de oficinas', detail:'Red de datos, telefonía, control de acceso y detección de incendios.' },
].flatMap(({ id, page, label, detail }) => {
  const record = casoDeConsulta(page, String(id));
  if (record?.cliente !== 'Bodega Domaine Bousquet') return [];
  return [{ id, label, detail, year: record.year || undefined, href: page + '#archivo-' + id }];
});

export function portadaCases(stories: Story[], surface: 'inicio' | 'servicios' | 'sectores' | 'antecedentes' | 'blog' | 'nosotros') {
  const current = (id: number) => stories.find(s => s.id === id && publicCaseFor(s) && isShowcaseProject(s));
  // Unmapped historical records already appear in the public archive of their sector or service.
  // If an identity is subsequently mapped to the CMS, require a fresh editorial review.
  const archived = (id: number) => {
    const record = casoDe(id);
    return record && !record.publicado ? record : undefined;
  };
  const projects: Project[] = [];
  const stadium = archived(10740);
  const stadiumNetwork = stories.find(s => s.id === 3436 && isNamedClient(s.client) && /estadio malvinas/i.test(s.title) && isShowcaseProject(s));
  if (stadium && stadium.texto.includes('200 puestos') && stadium.texto.includes('60 puestos')) {
    projects.push({ key:'estadio', measure:['200', 'puestos de prensa'], sector:'Eventos deportivos', title:'La red que conecta prensa, transmisión y control',
      client:'Estadio Malvinas Argentinas', fact:'200 puestos de prensa · 60 de transmisión', image:stadiumNetwork?.image, scope:'Cableado estructurado y telefonía interna para periodistas y transmisión. El trabajo incluyó el armado del data center que reunió los sistemas del estadio y el CCTV de la Policía de Mendoza.',
      links:[{ label:'Prensa y transmisión', href:'/sectores/constructoras#archivo-10740', detail:'Cableado, telefonía interna y un centro de datos para los sistemas del estadio y el CCTV de la Policía de Mendoza.' }, ...(stadiumNetwork ? [{label:'Adecuación de la red',href:stadiumNetwork.href,detail:[stadiumNetwork.client.replace(/^Secretaria de Deporte$/, 'Secretaría de Deporte'), stadiumNetwork.year].filter(Boolean).join(' · ')}] : [])] });
  }
  const hospitals = [current(3085), current(3102), current(3103)];
  if (hospitals.every(Boolean)) {
    const names = ['Hospital Perrupato', 'General Las Heras', 'Hospital de Uspallata'];
    const installations = [
      '56 puestos simples, 29 dobles y tableros eléctricos.',
      '45 puestos simples y 25 dobles, con racks de piso y murales.',
      '33 puestos de datos Cat. 6 LSZH conectados a un rack mural de 15U.',
    ];
    projects.push({ key:'hospitales', measure:['3','hospitales'], sector:'Salud', title:'Infraestructura de red para tres hospitales',
      client:hospitals[0]!.client, scope:'En Perrupato, la obra combinó red de datos y tableros. En General Las Heras y Uspallata, los puestos de trabajo se conectaron a racks dimensionados para cada edificio.',
      fact:'Perrupato · 56 puestos simples y 29 dobles', contextImage:SECTOR_PHOTO.salud, image:hospitals[0]!.image, links:hospitals.map((s,i) => ({ label:names[i], href:s!.href, detail:installations[i] })) });
  }
  if (archived(10817)) projects.push({key:'justicia', sector:'Software · Justicia', title:'Un portal judicial que valida usuarios y documentos',
    client:'Suprema Corte de Justicia de Mendoza', scope:'El desarrollo integró validación de usuarios, certificación de documentos con sello de tiempo y un chatbot conectado a los servicios web internos.',
    image:SECTOR_PHOTO.software, links:[{ label:'Ver el desarrollo del portal', href:'/servicios/104#archivo-10817' }] });
  if (bousquetWorks.length === 3) projects.push({key:'bodega',sector:'Industria vitivinícola',
    title:'Redes, seguridad y trazabilidad para la bodega',client:'Bodega Domaine Bousquet',
    scope:'Proyectamos e implementamos el data center de la bodega. En las oficinas integramos datos, telefonía, accesos y detección de incendios. Para la producción desarrollamos el sistema de trazabilidad de alimentos.',
    image:SECTOR_PHOTO.bodegas, links:bousquetWorks });
  const runway=current(3126);
  const airportArchive = archived(10737);
  if (airportArchive && runway && samePublicClient(airportArchive.cliente, runway.client)) projects.push({ key:'aeropuerto',measure:['3','centrales de detección'],sector:'Infraestructura aeroportuaria',title:'Detección de incendios en El Plumerillo',
    client:runway.client,scope:'En la etapa IV de El Plumerillo, el alcance incluyó el estacionamiento y las edificaciones externas. Otra ficha documenta la instalación en balizamiento y Mantenimiento Central.',
    fact:'Balizamiento · 3 centrales de detección', contextImage:SECTOR_PHOTO.aeropuertos, image:runway.image,
    links:[
      {label:'Remodelación de El Plumerillo',href:'/sectores/aeropuertos#archivo-10737',
        year:anioObraArchivo(airportArchive),detail:'Detección de incendios en el estacionamiento y los edificios externos.'},
      {label:'Balizamiento',href:runway.href,image:runway.image,
        year:runway.year || undefined,detail:'Cobertura del balizamiento principal, norte y sur, y de Mantenimiento Central.'},
    ]});
  if (archived(10778)) projects.push({ key:'gobierno',sector:'Servicios digitales',title:'Un portal para los trámites y servicios de Mendoza',
    client:'Gobierno de Mendoza', scope:'El trabajo sobre mendoza.gov.ar reunió sitios de ministerios, buscador, directorio y API de trámites. También incluyó capacitación a usuarios y mantenimiento.',
    image:SECTOR_PHOTO.gobierno, links:[{label:'Ver el proyecto del Gobierno',href:'/servicios/104#archivo-10778'}]});
  const power=current(3119);
  if (power) projects.push({key:'energia',sector:'Energía IT',title:'Ocho tableros para los circuitos de informática',client:power.client,
    scope:'En el Edificio II de San Martín, la remodelación incluyó gabinetes IP65 y unidades auxiliares. El gabinete principal tiene capacidad para 120 bocas.',
    fact:'8 tableros eléctricos', image:power.image,links:[{label:'Ver la ficha eléctrica',href:power.href}]});
  for (const [id, key, sector] of [
    [3588, 'marques', 'Edificios residenciales'],
    [3099, 'yaguar', 'Comercio mayorista'],
    [3144, 'salud-mujer', 'Salud pública'],
    [3640, 'quilmes', 'Industria cervecera'],
    [3104, 'campo-vuelo', 'Operación aeroportuaria'],
  ] as const) {
    const story = current(id);
    const detail = story && publicCaseFor(story);
    if (!story || !detail) continue;
    const evidence = detail.evidence[0];
    projects.push({ key, sector, title: detail.title, client: story.client, scope: detail.introduction,
      fact: evidence && [evidence.value, evidence.label].join(' '), image: story.image,
      links: [{ label: 'Ver obra', href: story.href }] });
  }
  if (archived(10776)) projects.push({ key:'pasip', sector:'Parques industriales', client:'Inversora PASIP',
    title:'Ingeniería del data center y las telecomunicaciones del Parque PASIP', scope:'Proyecto de ingeniería para el parque industrial de Palmira, Mendoza.',
    links:[{ label:'Ver alcance de ingeniería',href:'/servicios/106#archivo-10776' }] });
  if (archived(11152)) projects.push({ key:'civit', sector:'Construcción', client:'PISPER S. A.',
    title:'Ingeniería de las corrientes débiles de Emilio Civit 75', scope:'Documentación de ingeniería del cableado estructurado, portería, control de acceso y CCTV de la vivienda multifamiliar.',
    links:[{label:'Ver el alcance de ingeniería',href:'/sectores/constructoras#archivo-11152'}] });
  if (archived(10779)) projects.push({ key:'distribucion', sector:'Software de gestión', client:'Sandra Marzzan',
    title:'Un sistema de ventas para la red de distribuidores', scope:'Desarrollo y mantenimiento del sistema de ventas y de la API de datos para la web.',
    links:[{label:'Ver el alcance del sistema',href:'/servicios/104#archivo-10779'}] });
  // These works have a historical scope in the public service or sector archive.
  const history: Array<{ id: number; page: string; key: string; sector: string; title: string; measure?: [string, string] }> = [
    { id:10742, page:'/servicios/101', key:'fibra-municipal', sector:'Red metropolitana', title:titulosArchivo[10742], measure:['6,5 km','de fibra óptica aérea'] },
    { id:10768, page:'/sectores/industria', key:'compresoras', sector:'Infraestructura de gas', title:titulosArchivo[10768], measure:['3','plantas compresoras'] },
    { id:10762, page:'/sectores/industria', key:'ferrocarril', sector:'Transporte ferroviario', title:titulosArchivo[10762], measure:['9','locomotoras con comunicaciones a bordo'] },
    { id:10738, page:'/sectores/aeropuertos', key:'torre-cordoba', sector:'Aviación', title:'Sonido, detección de incendios, datos y telefonía en la torre de control de Córdoba' },
    { id:10770, page:'/servicios/103', key:'wifi-mendoza', sector:'Telecomunicaciones', title:titulosArchivo[10770], measure:['40','puntos de distribución'] },
    { id:10783, page:'/servicios/104', key:'conicet', sector:'Software para investigación', title:'Gestión de turnos para activos científicos del CONICET' },
  ];
  for (const {id, page, ...project} of history) {
    const record = archived(id);
    if (!record || !isNamedClient(record.cliente)) continue;
    projects.push({...project, client: record.cliente, scope: record.texto,
      links:[{label:'Ver alcance',href:page+'#archivo-'+id}]});
  }
  const order = {
    inicio:['aeropuerto','bodega','hospitales','estadio','compresoras','ferrocarril','fibra-municipal','justicia','wifi-mendoza','marques','yaguar','pasip','gobierno','energia'],
    servicios:['estadio','fibra-municipal','wifi-mendoza','energia','justicia','compresoras','campo-vuelo','aeropuerto','yaguar','pasip','marques'],
    sectores:['aeropuerto','hospitales','compresoras','bodega','ferrocarril','torre-cordoba','quilmes','yaguar','marques','civit'],
    antecedentes:['hospitales','estadio','bodega','fibra-municipal','ferrocarril','torre-cordoba','energia','salud-mujer','marques'],
    nosotros:['aeropuerto','energia','justicia'],
    blog:['wifi-mendoza','conicet','energia','justicia','campo-vuelo','yaguar','distribucion'],
  }[surface];
  const selected = order.flatMap(key => projects.filter(project => project.key === key));
  return selected.map(project => {
    const copy = editorialCopy[project.key];
    if (!copy) return project;
    const narrative = surface === 'inicio' ? homeFeatures[project.key] ?? copy : copy;
    return {
      ...project,
      title: narrative.title,
      client: copy.client || project.client,
      editorialScope: narrative.scope,
      editorialEvidence: copy.evidence,
      links: project.links.map((link, index) => ({
        ...link,
        label: copy.links[index] || link.label,
        evidence: copy.evidenceLink === index ? copy.evidence : undefined,
      })),
    };
  });
}

export const homeReferenceKeys = ['estadio', 'fibra-municipal', 'ferrocarril'] as const;
const featuredSources = {
  'portada-inicio': 'inicio',
  'obras-inicio': 'inicio',
  'obras-servicios': 'servicios',
  'obras-sectores': 'sectores',
  'obras-antecedentes': 'antecedentes',
} as const;
type FeaturedWorkSource = keyof typeof featuredSources;
export type DirectoryWorkSource = Extract<FeaturedWorkSource, 'obras-servicios' | 'obras-sectores'>;


export function featuredWorkLink(href: string, key: string, source: FeaturedWorkSource, position = 0) {
  const target = new URL(href, 'https://example.invalid');
  target.searchParams.set('desde', source);
  target.searchParams.set('obra', key);
  return {
    href: target.pathname + target.search + target.hash,
    id: featuredWorkAnchor(key, source, position),
  };
}

export function featuredProjectLinks(obra: Project, source?: FeaturedWorkSource) {
  return obra.links.map((link, index) => ({
    ...link,
    ...(source ? featuredWorkLink(link.href, obra.key, source, index) : { id: undefined }),
  }));
}

function featuredWorkAnchor(key: string, source: FeaturedWorkSource, position: number) {
  return source === 'portada-inicio' ? 'referencia-portada-' + key : 'obra-' + key + '-enlace-' + (position + 1);
}

export function featuredWorkContext(params: URLSearchParams): { desde: FeaturedWorkSource; obra: string } | undefined {
  const desde = params.get('desde');
  const obra = params.get('obra');
  if (desde && Object.prototype.hasOwnProperty.call(featuredSources, desde) && obra && /^[a-z-]{1,32}$/.test(obra)) {
    return { desde: desde as FeaturedWorkSource, obra };
  }
}

function comparisonFor(project: Project, position: number, stories: Story[], source?: FeaturedWorkSource): WorkComparison | undefined {
  const heading = project.key === 'hospitales' ? { title: 'Tres hospitales de FUESMEN', shortcut: 'Comparar hospitales' }
    : project.key === 'aeropuerto' ? { title: 'Intervenciones en El Plumerillo', shortcut: 'Comparar intervenciones' } : undefined;
  return heading && {
    ...heading,
    items: project.links.map((link, index) => {
      const hospital = project.key === 'hospitales' && stories.find(story => story.href === link.href);
      const record = hospital ? publicCaseFor(hospital) : undefined;
      const counts = record?.parts.flatMap(part => {
        const type = /^puestos (simples|dobles)\b/i.exec(part.label)?.[1];
        return part.key === 'cableado' && part.qty && type ? [{ value: part.qty, label: type }] : [];
      });
      const distribution = record?.scope.find(part => part.label === 'Distribución' || part.label === 'Infraestructura eléctrica');
      return {
        label: link.label, detail: (counts?.length && distribution ? distribution.description : link.detail) || '',
        workPath: link.href, year: link.year, evidence: link.evidence, counts, selected: index === position,
        href: source ? featuredWorkLink(link.href, project.key, source, index).href : link.href,
      };
    }),
  };
}

/** Direct entries link between the same verified works without inventing a return journey. */
export function directWorkComparison(url: URL, stories: Story[], id: number, archive = false) {
  if (url.search || ![3085, 3102, 3103, 3126, 10737].includes(id)) return;
  const target = publicDespiecePath(url.pathname) + (archive ? '#archivo-' + id : '');
  const project = portadaCases(stories, 'inicio').find(work =>
    (work.key === 'hospitales' || work.key === 'aeropuerto') && work.links.some(link => link.href === target));
  if (!project) return;
  return comparisonFor(project, project.links.findIndex(link => link.href === target), stories);
}

/** Resolve only destinations actually linked from the named public page. */
export function featuredWorkReturn(url: URL, stories: Story[], archiveId?: number) {
  const context = featuredWorkContext(url.searchParams);
  if (!context) return;
  const target = publicDespiecePath(url.pathname) + (archiveId ? '#archivo-' + archiveId : '');
  const surface = featuredSources[context.desde];
  const project = portadaCases(stories, surface).find(obra => obra.key === context.obra);
  if (!project) return;

  const position = project.links.findIndex(link => link.href === target);
  if (position < 0) return;
  if (context.desde === 'portada-inicio' && (!project.measure || position !== 0 || !homeReferenceKeys.some(key => key === project.key))) return;
  const pathname = surface === 'inicio' ? '/' : '/' + surface;
  const label = {
    inicio: 'Volver a obras de Inicio',
    servicios: 'Volver a obras de Servicios',
    sectores: 'Volver a obras de Sectores',
    antecedentes: 'Volver a la selección de Antecedentes',
  }[surface];
  const comparison = comparisonFor(project, position, stories, context.desde);
  return { href: pathname + '#' + featuredWorkAnchor(project.key, context.desde, position), label, comparison };
}

/** Keep the verified entry page available while browsing related projects. */
export function featuredProjectJourney(current: Story, input: URLSearchParams, stories: Story[]) {
  const context = featuredWorkContext(input);
  if (!context) return;
  const featuredId = input.get('destacada');
  if (featuredId !== null && !/^\d{1,8}$/.test(featuredId)) return;
  const featured = featuredId === null || featuredId === String(current.id)
    ? current
    : stories.find(story => String(story.id) === featuredId);
  if (!featured) return;

  const params = new URLSearchParams(context);
  const original = new URL(featured.href, 'https://example.invalid');
  original.search = params.toString();
  const entry = featuredWorkReturn(original, stories);
  if (!entry) return;

  const onFeatured = featured.id === current.id;
  const relatedParams = new URLSearchParams(params);
  relatedParams.set('destacada', String(featured.id));
  return {
    href: onFeatured ? entry.href : original.pathname + original.search + '#obras-relacionadas',
    label: onFeatured ? entry.label : 'Volver a la obra destacada',
    contact: onFeatured ? params : relatedParams,
    comparison: onFeatured ? entry.comparison : undefined,
  };
}
