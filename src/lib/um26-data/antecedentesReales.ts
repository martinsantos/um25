import { isSoftwareSectorCase } from '../sectorSoftwareRelevance';
import antecedentesSnapshot from '../../data/snapshots/antecedentes.json';
import { generateSlug } from '../../utils/slugUtils.js';
import type { Antecedente, AntecedenteStatus, SectorSlug, ServiceCode } from './types';

/**
 * Catálogo real de antecedentes (snapshot de Directus, 518 proyectos) con la forma que
 * usa el listado UM26. Sector y servicios se derivan del área y del texto de cada
 * proyecto; no se agrega ningún dato que no esté en el registro.
 */
type Registro = {
  id: number;
  Titulo?: string;
  Cliente?: string;
  Descripcion?: string;
  Area?: string;
  Fecha?: string;
};

const registros = (Array.isArray(antecedentesSnapshot)
  ? antecedentesSnapshot
  : (antecedentesSnapshot as { data?: Registro[] }).data || []) as Registro[];

const sinTildes = (valor: string) => valor.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const texto = (valor: unknown) => String(valor ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// Palabras del título y la descripción que ubican el sector del proyecto (por orden de prioridad).
const SECTOR_POR_TEXTO: [SectorSlug, RegExp][] = [
  ['aeropuertos', /\b(aeropuerto|aeroportuari|aerolinea|terminal aerea|pista)\b/],
  ['bodegas', /\b(bodega|vitivinicol|vinedo|enolog)/],
  ['mineria', /\b(miner|mina|yacimiento)/],
  ['salud', /\b(hospital|clinica|sanatorio|salud|medic|fuesmen)/],
  ['gobierno', /\b(gobierno|municipal|ministerio|provincia de|secretaria|poder judicial|legislatura)/],
  ['constructoras', /\b(constructora|construcciones|edificio|consorcio|obra)\b/],
  ['industria', /\b(industria|planta|fabrica|frigorific|agricola|logistic)/],
  ['software', /\b(software|sistema de gestion|aplicacion|desarrollo web|erp)\b/],
  ['seguridad-electronica', /\b(cctv|camara|videovigilancia|alarma|control de acceso|intrusion)/],
];

const SECTOR_POR_AREA: Record<string, SectorSlug> = {
  'Aeropuertos & Telecomunicaciones': 'aeropuertos',
  'Salud & Sector Salud': 'salud',
  'Infraestructura Hospitalaria': 'salud',
  'Gobierno & Sector Público': 'gobierno',
  'Industria & Bodegas': 'industria',
  'Soluciones Tecnológicas': 'software',
  'Video Vigilancia & Seguridad': 'seguridad-electronica',
  'Seguridad Electrónica & SDI': 'seguridad-electronica',
  'Detección de Incendios & Seguridad': 'seguridad-electronica',
  'Conectividad & Redes': 'constructoras',
  'Infraestructura de Data Center': 'industria',
  'Servicios Corporativos': 'software',
};

const SERVICIO_POR_TEXTO: [ServiceCode, RegExp][] = [
  [101, /\b(cableado|fibra|red(es)? de datos|switch|rack|patch|wifi|access point|radioenlace)/],
  [102, /\b(cctv|camara|videovigilancia|control de acceso|alarma|intrusion|seguridad electronica)/],
  [103, /\b(telefon|central telef|voip|radio|telecomunicacion|internet dedicado\b|enlace|antena|intercomunicador|amplificador)/],
  [105, /\b(soporte|mantenimiento|mesa de ayuda|servicio tecnico|abono)/],
  [106, /\b(consultoria|consultor(?:es)?|auditoria|relevamiento|ingenieria|proyecto ejecutivo)\b/],
  // Generic detection, detectors, sirens and buttons also occur in other
  // security systems; they do not establish a fire-detection scope alone.
  [107, /\b(incendio|sdi\b|humo|fuego)/],
  [108, /\b(electric|ups|tablero|energia|puesta a tierra|grupo electrogeno)/],
];

// "Soluciones Tecnológicas" es el área comodín del catálogo (110 registros, de los que sólo 22 hablan de software):
// no dice qué servicio fue. El servicio sale del texto o no sale.
const SERVICIO_POR_AREA: Record<string, ServiceCode> = {
  'Conectividad & Redes': 101,
  'Video Vigilancia & Seguridad': 102,
  'Seguridad Electrónica & SDI': 102,
  'Servicios Corporativos': 105,
  'Detección de Incendios & Seguridad': 107,
  'Infraestructura de Data Center': 108,
};

function sectorDe(registro: Registro, contenido: string): SectorSlug {
  const porTexto = SECTOR_POR_TEXTO.find(([, regla]) => regla.test(contenido));
  return porTexto?.[0] ?? SECTOR_POR_AREA[texto(registro.Area)] ?? 'software';
}

function serviciosDe(registro: Registro, contenido: string): ServiceCode[] {
  const codigos = new Set<ServiceCode>();
  const porArea = SERVICIO_POR_AREA[texto(registro.Area)];
  if (porArea) codigos.add(porArea);
  if (isSoftwareSectorCase({ Titulo: registro.Titulo, Descripcion: registro.Descripcion, Area: registro.Area })) codigos.add(104);
  // Directus agrega esta misma frase a fichas de rubros distintos. No es evidencia de
  // consultoría; se elimina sólo del texto usado para inferir servicios y se conservan
  // menciones concretas de ingeniería en el título o alcance.
  const evidenciaServicios = contenido.replace(
    /\bsolucion implementada por el equipo de ingenieria de ultima milla\b/g,
    ' ',
  )
    // These are imported category labels, not evidence that a particular
    // record describes an alarm or a fire-detection installation.
    .replace(/\bsector\s*:\s*(?:seguridad electronica\s*&\s*sdi|deteccion de incendios\s*&\s*seguridad)\b/g, ' ')
    .replace(/\b(?:seguridad electronica\s*&\s*sdi|deteccion de incendios\s*&\s*seguridad)\s*:/g, ' ')
    // This area combines a place and a service; an airport project can be
    // CCTV or fire work without documenting telecommunications.
    .replace(/\bsector\s*:\s*aeropuertos\s*&\s*telecomunicaciones\b/g, ' ')
    .replace(/\baeropuertos\s*&\s*telecomunicaciones\s*:/g, ' ')
    // An organization named Cámara is not a surveillance device.
    .replace(/\bcamara\s+(?:de\s+comercio|de\s+diputados|de\s+senadores)\b/g, ' ');
  for (const [codigo, regla] of SERVICIO_POR_TEXTO) if (regla.test(evidenciaServicios)) codigos.add(codigo);
  // Sin evidencia no se inventa un servicio: la ficha dice que el registro no detalla el alcance.
  return [...codigos].slice(0, 3);
}

function estadoDe(contenido: string): AntecedenteStatus {
  return /\bmantenimiento\b/.test(contenido) ? 'mantenimiento' : 'verificado';
}

export function mapearAntecedentes(fuente: Registro[]): Antecedente[] {
  return fuente
  .filter((registro) => registro && registro.id && texto(registro.Titulo))
  .map((registro) => {
    const titulo = texto(registro.Titulo);
    const descripcion = texto(registro.Descripcion);
    const contenido = sinTildes(`${titulo} ${texto(registro.Cliente)} ${descripcion}`);
    const fecha = texto(registro.Fecha);
    const [anio, mes] = fecha.split('-').map(Number);
    const sector = sectorDe(registro, contenido);
    return {
      id: Number(registro.id),
      title: titulo,
      slug: generateSlug(titulo),
      client: texto(registro.Cliente) || 'Cliente confidencial',
      sectorSlug: sector,
      serviceCodes: serviciosDe(registro, contenido),
      year: anio || 0,
      month: mes || 1,
      location: '',
      scope: [],
      status: estadoDe(contenido),
      image: '',
      summary: descripcion,
      tags: [],
    };
  });
}

/** Copia del catálogo (snapshot): respaldo cuando Directus no responde. */
export const ANTECEDENTES_REALES: Antecedente[] = mapearAntecedentes(registros);
