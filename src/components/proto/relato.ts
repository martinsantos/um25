/**
 * El relato de la empresa con datos del sitio (2026-10-30). Nada inventado: la presentación y
 * los principios vienen de /nosotros, la documentación de /certificaciones, los casos y los
 * clientes del catálogo real de antecedentes (registro completo de Directus, con descripción).
 */
import { antecedentesReales as antecedentesCompletos } from '../../data/antecedentes_completos.js';

export const EMPRESA = {
  titulo: 'Una empresa técnica para operaciones que no pueden detenerse',
  lead: 'ULTIMA MILLA integra infraestructura, comunicaciones, seguridad y software con criterio de continuidad operativa. Diseño, instalación y soporte trabajan en un mismo sistema.',
  cobertura: 'Desde Mendoza para Cuyo, Patagonia y el país.',
  coberturaDetalle: 'Base técnica en Mendoza, con cobertura regional para proyectos, mantenimiento y soporte.',
  principios: [
    ['Ingeniería primero', 'Cada decisión se justifica por disponibilidad, seguridad, mantenibilidad y costo operativo.'],
    ['Ejecución en campo', 'Diseñamos con conocimiento real de obra, salas técnicas, racks, tendidos, energía y operación diaria.'],
    ['Documentación útil', 'Cada entrega se puede operar, auditar, ampliar y sostener en el tiempo.'],
    ['Continuidad como criterio', 'El soporte, el mantenimiento y la trazabilidad forman parte del diseño desde el primer día.'],
  ],
  historia: [
    // 9/12/2026: cada hito después de la fundación se apoya en obras del archivo publicado.
    ['2003', 'Fundación en Mendoza', 'ULTIMA MILLA S.A. se constituye en Mendoza para trabajar en infraestructura y telecomunicaciones. De ese año es el tendido de 6,5 km de fibra óptica aérea para la Municipalidad de San Martín.'],
    ['2013', 'Registro continuo de obras', 'El centro de datos de Domaine Bousquet y un sistema de gestión de riego abren el registro continuo del archivo.'],
    ['2016', 'Aeropuerto de Mendoza', 'Empieza el trabajo con Aeropuertos Argentina 2000: detección de incendios, CCTV y redes, con 43 antecedentes hasta 2025.'],
    ['Hoy', 'Obras en Cuyo y otras provincias', '520 antecedentes registrados en Mendoza, San Juan, San Luis y Córdoba, y mantenimiento en aeropuertos de Tucumán, Jujuy y La Pampa.'],
  ],
  sedes: [
    { name: 'Mendoza', role: 'Sede central', detail: 'Houssay 1159, Guaymallén' },
    { name: 'San Juan', role: 'Cuyo' },
    { name: 'San Luis', role: 'Cuyo' },
    { name: 'Neuquén', role: 'Patagonia' },
  ],
};

export const CUMPLIMIENTO = [
  ['Protocolos y entregables de obra', 'Cada proyecto cierra con protocolos de prueba, entregables y documentación de obra según el alcance contratado, listos para recepción técnica y auditoría.'],
  ['Certificación de puntos de cableado', 'Cableado estructurado y canalizaciones certificados punto por punto con equipamiento Fluke, con reporte de mediciones por canal y documentación de obra.'],
  ['Seguridad de la información por proyecto', 'Accesos, respaldos y continuidad se acuerdan con cada cliente y quedan documentados como parte del proyecto.'],
  ['Ingeniería de detección de incendios', 'Ingeniería, instalación y mantenimiento de SDI en aeropuertos, salud, industria y edificios corporativos, según las normas aplicables a cada obra (IRAM, NFPA 72).'],
  ['Dossiers para licitaciones y auditorías', 'Para pliegos, seguros y auditorías de proveedor, ULTIMA MILLA arma un dossier con antecedentes, protocolos y documentación técnica del rubro.'],
];

type Registro = { id: number; Titulo?: string; Descripcion?: string; Cliente?: string; Fecha?: string; Area?: string };
const registros = (Array.isArray(antecedentesCompletos) ? antecedentesCompletos : []) as Registro[];
// Erratas del registro de origen que se corrigen sólo para mostrar.
const ERRATAS: [RegExp, string][] = [[/\bHospita\b/g, 'Hospital'], [/\bwwwjusmendoza\b/g, 'www.jusmendoza']];
const limpiar = (v: unknown) => ERRATAS.reduce((t, [re, por]) => t.replace(re, por), String(v ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());

/** El registro completo viene cortado a 300 caracteres: se cierra en la última frase entera. */
const SOLICITUD = /^(?:en\s+\S+(?:\s+\S+)?\s+)?(?:hay que|habr[ií]a que|se debe(?:n)?|se solicita|solicitan?|cotizar|presupuestar|adicional para presupuestar)\s+(?:cotizar\s+|presupuestar\s+)?(?:el|la|los|las|un|una)?\s*/i;
export const cerrarTexto = (texto: string, cliente: string) => {
  const origen = limpiar(texto);
  const registroCortado = origen.length >= 340;
  let t = origen;
  const prefijo = `${limpiar(cliente)} - `;
  if (t.toLowerCase().startsWith(prefijo.toLowerCase())) t = t.slice(prefijo.length);
  // Un alcance redactado como pedido ("En Quilmes hay que cotizar el tendido…") se cuenta por lo que se hizo.
  if (SOLICITUD.test(t)) { t = t.replace(SOLICITUD, '').trim(); t = t.charAt(0).toUpperCase() + t.slice(1); }
  // El registro de origen no guarda el punto final de ninguna descripción (469 de 469) y corta las largas a 350 caracteres:
  // detectarlo antes de quitar el prefijo del cliente: de otro modo un registro de 350 chars
  // puede caer debajo del umbral y cerrar una palabra cortada como "WI." o "Detec.".
  if (registroCortado) {
    const inicioLista = t.search(/\s-\sCantidad\b/i);
    if (inicioLista > t.length * .25) {
      t = t.slice(0, inicioLista);
    } else {
      const corte = Math.max(t.lastIndexOf('. '), t.lastIndexOf(', '), t.lastIndexOf('; '));
      if (corte > t.length * .25) t = t.slice(0, corte);
      else t = t.replace(/\s+\S*$/, '');
    }
  }
  if (/[.!?]$/.test(t)) return t;
  // Lo que queda no termina en conector ("… en altura y con") ni en signo.
  for (let i = 0; i < 4; i++) t = t.replace(/\s+(de|del|la|el|y|e|o|u|en|para|por|con|a|un|una|las|los|al|sobre|sin|que|se)$/i, '').replace(/[,;:\s-]+$/, '');
  t += '.';
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const descripcionCompleta = (id: number) => { const r = registros.find((x) => x.id === id); return r ? cerrarTexto(r.Descripcion || '', r.Cliente || '') : ''; };

/** Fichas del catálogo publicado cuya descripción completa está en el registro de origen. */
export const DESCRIPCION_ORIGEN: Record<number, number> = {
  3552: 10728, 3126: 11146, 3144: 11145, 3119: 11141, 3588: 11154, 3102: 11173, 3099: 11176,
  3640: 10927, 3655: 10878, 3646: 10917, 3396: 10914, 3653: 10883, 3165: 11136, 3320: 10961,
  3636: 10940, 3650: 10907, 3431: 10890, 3460: 10863,
};
export const descripcionDeOrigen = (idPublicado: number) => { const o = DESCRIPCION_ORIGEN[idPublicado]; return o ? descripcionCompleta(o) : ''; };

export type Caso = { id: number; publicado?: number; titulo: string; cliente: string; year: number; sector: string; servicios: string[]; texto: string };

/** Título legible a partir del del registro ("Cliente - Lo que se hizo"). */
const tituloDe = (r: Registro) => {
  let t = limpiar(r.Titulo);
  const c = limpiar(r.Cliente);
  if (c && t.toLowerCase().startsWith(c.toLowerCase())) t = t.slice(c.length).replace(/^\s*[-–·.]\s*/, '');
  t = t.replace(/\.\s*Redes y comunicaciones\.?/gi, '').replace(/IncendiosCorr.*$/g, '').replace(/\s+/g, ' ').replace(/[\s.·-]+$/, '').trim();
  for (let i = 0; i < 4; i++) t = t.replace(/\s+(de|del|la|el|y|e|o|u|en|para|por|con|a|un|una|las|los|al|sobre|sin)$/i, '').replace(/[.,:;·\s-]+$/, '');
  return t.charAt(0).toUpperCase() + t.slice(1);
};
/** Nombres de cliente tal como se presentan (el registro trae etiquetas de evento o caja irregular). */
const CLIENTE_PRESENTADO: Record<string, string> = {
  EMEPA: 'EMEPA',
  'COPA AMERICA 2012. Estadio Malvinas Argentinas': 'Estadio Malvinas Argentinas',
  'Cancillería de la República Argentina. Cumbre Mercosur 2017': 'Cancillería de la República Argentina',
  'Suprema Corte de Justicia. Poder Judicial Mendoza': 'Suprema Corte de Justicia de Mendoza',
  'Poder judicial mendoza': 'Poder Judicial de Mendoza',
  'PISPER S. A': 'Pisper S.A.',
  'Headcomm S.A': 'Headcomm S.A.',
  'CERVECERIA Y MALTERIA QUILMES': 'Cervecería y Maltería Quilmes',
  'Inspección de Causes asociadas de San Martín': 'Inspección de Cauces Asociadas de San Martín',
  'Inspecciones de Causes Asociadas de San Martín': 'Inspección de Cauces Asociadas de San Martín',
};
const clienteDe = (r: Registro) => { const c = limpiar(r.Cliente); if (CLIENTE_PRESENTADO[c]) return CLIENTE_PRESENTADO[c]; return c === c.toUpperCase() ? c.toLowerCase().replace(/(^|\s)(\S)/g, (m) => m.toUpperCase()).replace(/\b(Y|De|Del|La)\b/g, (w) => w.toLowerCase()) : c; };
/** Si el título del registro es sólo la categoría ("SDI", "CCTV", "Redes y comunicaciones"), el título es la primera frase del alcance. */
const GENERICO = /^(sdi|cctv|electrico|eléctrico|redes y comunicaciones|redes de cableado estructurado|cableado estructurado|sistema de cctv|detección|deteccion|redes y comunicaciones\.?\s*detección)$/i;
/** Un alcance redactado como pedido ("En Quilmes hay que cotizar el tendido de…") se titula por lo que se hizo: sin el encabezado del pedido y, si sigue una lista de materiales, hasta antes de ella. */
const desdeSolicitud = (f: string) => {
  let t = SOLICITUD.test(f) ? f.replace(SOLICITUD, '').trim() : f;
  // Si la frase trae tres o más cifras (una lista de materiales: "1 cámara entrada, 2 días, 150 m de UTP"), el título queda antes de la primera cifra pasados los 24 caracteres; el detalle sigue en el texto.
  const cifras = [...t.matchAll(/\s\d[\dx.,]*(?=\s|$)/g)];
  if (cifras.length >= 3) { const corte = cifras.find((m) => (m.index || 0) >= 24); if (corte && corte.index) t = t.slice(0, corte.index); }
  return t.charAt(0).toUpperCase() + t.slice(1);
};
const tituloFinal = (r: Registro, texto: string) => {
  const t = tituloDe(r);
  if (t.length >= 28 && !GENERICO.test(t)) return t;
  // La primera frase, sin cortar en abreviaturas ("Hospital Dr. Juan…", "Av.", "Nº").
  // Abreviaturas, y una inicial sólo delante de un nombre ("Alfredo I. Perrupato"; "C.C.T.V. para" sí es fin de frase).
  const primera = texto.replace(/\b(Dr|Dra|Sr|Sra|Ing|Lic|Arq|Av|Gral|Dpto|Depto|Cnel|Tte|Pcia|Nº|N°|SA|SRL|Ltda|Cía|Cia|etc)\.\s/gi, '$1\u0001').replace(/(\s[A-ZÁÉÍÓÚ])\.\s(?=[A-ZÁÉÍÓÚ][a-záéíóúñ])/g, '$1\u0001').split(/[.;]\s/)[0]!.replace(/\u0001/g, '. ');
  // La coletilla de ubicación (", del departamento de…", ", de la provincia de…") no es parte del título; queda en el texto.
  // Una coma del registro entre el objeto y su destino ("Cableado Estructurado, para el Hospital") no va.
  let f = desdeSolicitud(primera).replace(/^([^,]{6,40}),\s+(para|en|de)\b/i, '$1 $2').replace(/,\s+(?:del?\s+(?:departamento|distrito|partido)|de la provincia|provincia de|de uspallata|de [A-ZÁÉÍÓÚ][\wáéíóú]+ de la provincia)\b[^,]*$/i, '').replace(/\s*-\s*/g, ' · ');
  if (f.length > 130) f = f.slice(0, 130).replace(/\s+\S*$/, '');
  // Un título cortado no termina en conector ni en signo: se quitan de a uno hasta que termine en palabra plena.
  for (let i = 0; i < 4; i++) f = f.replace(/\s+(de|del|la|el|y|e|o|u|en|para|por|con|a|un|una|las|los|al|sobre|sin)$/i, '').replace(/[.,:;·\s-]+$/, '');
  return f.replace(/\bSdi\b/g, 'SDI').replace(/\bCctv\b/gi, 'CCTV');
};

/** Casos que cuentan el expertise: los registros con descripción técnica completa. Título y texto son del registro. */
const CASOS_BASE: Omit<Caso, 'texto' | 'year'>[] = [
  { id: 10728, publicado: 3552, titulo: 'Infraestructura de datos y telefonía para la Cumbre de Presidentes del Mercosur', cliente: 'Cancillería de la República Argentina', sector: 'gobiernosectorpublico', servicios: ['101', '103', '105'] },
  { id: 10740, titulo: 'Cableado estructurado, telefonía y data center para la Copa América en el Estadio Malvinas Argentinas', cliente: 'Estadio Malvinas Argentinas', sector: 'gobiernosectorpublico', servicios: ['101', '103', '102'] },
  { id: 11146, publicado: 3126, titulo: 'Sistema de detección de incendios en el balizamiento del aeropuerto', cliente: 'Aeropuertos Argentina 2000', sector: 'aeropuertos', servicios: ['107'] },
  { id: 11173, publicado: 3102, titulo: 'Cableado estructurado para el Hospital General Las Heras', cliente: 'FUESMEN · Fundación Escuela de Medicina Nuclear', sector: 'salud', servicios: ['101'] },
  { id: 11145, publicado: 3144, titulo: 'Cableado estructurado para la Casa de la Salud de la Mujer', cliente: 'Ministerio de Desarrollo Social, Salud y Deportes de Mendoza', sector: 'salud', servicios: ['101', '103'] },
  { id: 11141, publicado: 3119, titulo: 'Tableros eléctricos para circuitos de informática', cliente: 'Poder Judicial de Mendoza', sector: 'gobiernosectorpublico', servicios: ['108'] },
  { id: 11154, publicado: 3588, titulo: 'Portería IP y CCTV para un complejo de departamentos', cliente: 'Kristich Desarrollos', sector: 'constructoras', servicios: ['102', '101'] },
  { id: 11176, publicado: 3099, titulo: 'Red de datos y fibra óptica para las sucursales de Mendoza y San Juan', cliente: 'Headcomm S.A', sector: 'industria', servicios: ['101'] },
];
/** Más registros con alcance técnico completo, por sector y por servicio (ids del registro de origen). */
// Las solicitudes 10877 (cotizar) y 10881 (trabajo futuro) se conservan en origen,
// pero no prueban una obra ejecutada y no forman parte de la vitrina comercial.
export const CASOS_SECTOR: Record<string, number[]> = {
  aeropuertos: [11146, 10737, 11158, 11166, 10738],
  salud: [11173, 11179, 11174, 11145],
  gobiernosectorpublico: [10728, 11141, 10817, 10778, 10792],
  constructoras: [11154, 11152, 10740, 11141],
  industria: [10878, 10927, 11176, 10776, 10768, 10762],
  bodegas: [10798, 10813, 10771, 11162, 10903],
  mineria: [],
  software: [10817, 10778, 10779, 10792, 10813],
  'seguridad-electronica': [11158, 11166, 11154],
};
export const CASOS_SERVICIO: Record<string, number[]> = {
  '101': [10728, 11173, 11145, 11176, 11179, 10742],
  '102': [11154, 11158, 11166, 10740],
  '103': [10728, 10740, 11145, 10798, 10770],
  '104': [10817, 10778, 10813, 10792, 10779, 10783],
  '105': [10903, 10744, 10728, 10778],
  '106': [11152, 10776, 10771],
  '107': [11146, 10737, 10914, 10804, 10903],
  '108': [11141, 10878],
};
const SECTOR_DE: Record<number, string> = { 11146: 'aeropuertos', 10737: 'aeropuertos', 11158: 'aeropuertos', 11166: 'aeropuertos', 11173: 'salud', 11179: 'salud', 11174: 'salud', 11145: 'salud', 10728: 'gobiernosectorpublico', 10881: 'gobiernosectorpublico', 11141: 'gobiernosectorpublico', 10817: 'gobiernosectorpublico', 10778: 'gobiernosectorpublico', 10792: 'gobiernosectorpublico', 11154: 'constructoras', 11152: 'constructoras', 10740: 'constructoras', 10878: 'industria', 10927: 'industria', 11176: 'industria', 10776: 'industria', 10798: 'bodegas', 10813: 'bodegas', 10771: 'bodegas', 11162: 'bodegas', 10903: 'bodegas', 10744: 'bodegas', 10779: 'software', 10877: 'bodegas', 10914: 'industria', 10804: 'constructoras' };
const SERVICIOS_DE: Record<number, string[]> = { 11146: ['107'], 10737: ['107'], 11158: ['102'], 11166: ['102'], 11173: ['101'], 11179: ['101'], 11174: ['101'], 11145: ['101', '103'], 10728: ['101', '103', '105'], 10881: ['101', '108'], 11141: ['108'], 10817: ['104'], 10778: ['104', '105'], 10792: ['104'], 11154: ['102', '101'], 11152: ['106'], 10740: ['101', '103', '102'], 10878: ['108'], 10927: ['102'], 11176: ['101'], 10776: ['106', '101'], 10798: ['101', '103', '102', '107'], 10813: ['104'], 10771: ['106', '101'], 11162: ['101'], 10903: ['105', '107'], 10744: ['105'], 10779: ['104'], 10877: ['102'], 10914: ['107'], 10804: ['107'] };
/** Crosswalks verified by same client, exact SGI start date, and matching scope in both records. */
const PUBLICADO_DE: Record<number, number> = {
  ...Object.fromEntries(Object.entries(DESCRIPCION_ORIGEN).map(([pub, orig]) => [orig, Number(pub)])),
  11158: 3140,
  11179: 3085,
  11174: 3103,
  11162: 3116,
  10903: 3410, // Bodega Caro: same client, SGI start 2019-05-31 and fire-system maintenance scope.
};
const BASE_POR_ID = new Map(CASOS_BASE.map((c) => [c.id, c]));
export const casoDe = (id: number): Caso | null => {
  const r = registros.find((x) => x.id === id); if (!r) return null;
  const base = BASE_POR_ID.get(id);
  const texto = cerrarTexto(r.Descripcion || '', r.Cliente || '');
  if (!texto) return null;
  return { id, publicado: base?.publicado ?? PUBLICADO_DE[id], titulo: base?.titulo || tituloFinal(r, texto), cliente: base?.cliente || clienteDe(r), year: Number((r.Fecha || '').slice(0, 4)), sector: base?.sector || SECTOR_DE[id] || '', servicios: base?.servicios || SERVICIOS_DE[id] || [], texto };
};
/** Identidad histórica que la página de origen expone en su archivo de obras. */
export function casoDeConsulta(origen: string, referencia: string | null) {
  if (!referencia || !/^\d{1,8}$/.test(referencia)) return null;
  const servicio = /^\/servicios\/(10[1-8])$/.exec(origen);
  const sector = /^\/(?:sectores\/([\w-]+)|(software|seguridad-electronica))$/.exec(origen);
  const ids = servicio ? CASOS_SERVICIO[servicio[1]!] : sector && CASOS_SECTOR[(sector[1] || sector[2])!];
  const id = Number(referencia);
  if (!Array.isArray(ids) || !ids.includes(id)) return null;
  const caso = casoDe(id);
  return caso && !caso.publicado ? caso : null;
}

export const casosDe = (ids: number[]): Caso[] => ids.map(casoDe).filter((c): c is Caso => Boolean(c));

export const CASOS: Caso[] = CASOS_BASE.map((c) => { const r = registros.find((x) => x.id === c.id); return { ...c, year: Number((r?.Fecha || '').slice(0, 4)), texto: descripcionCompleta(c.id) }; }).filter((c) => c.texto);

/** Cabecera y necesidad operativa de cada sector (de la página de sector en producción) y sus preguntas. */
import { sectorVisualSystem } from '../../data/sectorVisualSystem';
import { sectorFAQs } from '../../data/sectorFAQs';
export const sectorRelato = (slug: string) => {
  const v = sectorVisualSystem[slug];
  const faqs = sectorFAQs[slug] || [];
  return { headline: v?.headline || '', summary: v?.summary || '', proof: v?.proof || '', need: v?.operatingNeed || '', faqs };
};
