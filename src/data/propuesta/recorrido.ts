import { shellServiceCopy, type ShellLang } from '../../config/i18nShell';
import { wineryZones } from './wineryZones';

type Group = { label?: string; question: string; reference?: { id:number; client:string; title?:string } };
type Service = { name: string; question: string; questionEn: string; groups: Record<string, Group> };

export const preguntaTableros = '¿Qué equipos de informática necesitás alimentar y desde qué tablero?';

export const serviceJourney: Record<string, Service> = {
  '101': { name: 'Redes', question: '¿Qué sectores necesitás conectar y cuántos puntos de red hay que cubrir?', questionEn: 'Which areas need network access, and how many outlets do you need?', groups: {
    'Fibra óptica': { question: '¿Qué puntos necesitás unir con fibra y a qué distancia están?', reference: { id: 3099, client: "Headcomm S.A." } },
    'Racks, switches y salas técnicas': { question: '¿Qué equipos y conexiones tiene que alojar la sala técnica?', reference: { id: 3072, client: "Hospital a Italo Perrupato" } },
    'Cableado y certificación': { question: '¿Cuántos puestos hay que cablear o certificar y en qué sedes?', reference: { id: 3384, client: 'José Nucete e Hijos S.A.' } },
    'Radioenlaces Punto a Punto': { question: '¿Dónde están los dos extremos del enlace y qué distancia los separa?' },
  }},
  '102': { name: 'Seguridad electrónica', question: '¿Qué zonas necesitás proteger y qué cámaras o controles de acceso tenés instalados?', questionEn: 'Which areas do you need to protect, and what cameras or access controls are already installed?', groups: {
    'Videovigilancia IP': { question: '¿Qué zonas necesitás observar y durante cuánto tiempo necesitás conservar las grabaciones?', reference: { id: 3078, client: "Fundación COPROSAMEN" } },
    'Control de Acceso Biométrico': { label: 'Control de accesos', question: '¿Qué accesos querés controlar y quién debe poder ingresar?', reference: { id: 3104, client: "Aeropuertos Argentina 2000" } },
    'Detección de Intrusos PIR': { label: 'Detección de intrusión', question: '¿Qué puertas o ambientes necesitás proteger y quién debería recibir el aviso?' },
    'Integración con detección de incendios': { question: '¿Qué central está instalada y desde dónde se reciben sus avisos?' },
  }},
  '103': { name: 'Telecomunicaciones', question: '¿Qué sedes necesitás conectar y qué conectividad tienen hoy?', questionEn: 'Which sites do you need to connect, and what connectivity do they have today?', groups: {
    'Telefonía IP': { question: '¿Cuántos internos y sedes deben comunicarse?', reference: { id: 3094, client: "Cooperadora Hospital Schestakow" } },
    'Sistema de Voceo y PA': { question: '¿En qué zonas deben escucharse los avisos?', reference: { id: 3087, client: "Aeropuertos Argentina 2000" } },
    'Radiotroncalizado Digital': { question: '¿Qué equipos de trabajo necesitan comunicarse por radio y en qué área?' },
    'Videocolaboración Profesional': { question: '¿Cuántas salas hay que conectar y qué equipos tienen hoy?' },
  }},
  '104': { name: 'Software a medida', question: '¿Qué proceso querés digitalizar y con qué sistemas tiene que integrarse?', questionEn: 'Which process do you want to digitise, and which systems must it integrate with?', groups: {
    'Aplicaciones a medida': { question: '¿Qué proceso querés digitalizar y qué cambios necesitás poder consultar después?', reference: { id: 3064, client: "Gobierno de Mendoza" } },
    'Sistemas ERP/CRM': { question: '¿Qué áreas necesitan compartir información de clientes u operaciones?' },
    'Integración y automatización': { question: '¿Qué datos pasan hoy de un sistema al otro y cómo se cargan?', reference: { id: 3348, client: "Fundación Santa María" } },
    'Business Intelligence': { label: 'Tableros e indicadores', question: '¿Qué decisión necesita el tablero y de qué fuentes salen los datos?' },
  }},
  '105': { name: 'Soporte 24/7', question: '¿Qué sedes o equipos necesitan soporte y en qué horarios?', questionEn: 'Which sites or systems need support, and during which hours?', groups: {
    'Atención y gestión de incidentes': { question: '¿Qué falla estás viendo, desde cuándo y a quiénes afecta?', reference: { id: 3079, client: "Municipalidad de Guaymallén" } },
    'Mantenimiento y monitoreo': { question: '¿Qué equipos necesitás monitorear y en qué horarios se pueden revisar?', reference: { id: 3220, client: "Mendoza Fiduciaria S.A." } },
    'Backup y Recuperación': { question: '¿Qué información necesitás recuperar y en cuánto tiempo?', reference: { id: 3238, client: "José Nucete e Hijos S.A." } },
  }},
  '106': { name: 'Consultoría IT', question: '¿Qué decisión tecnológica necesitás tomar y qué infraestructura tenés hoy?', questionEn: 'What technology decision do you need to make, and what infrastructure do you have today?', groups: {
    'Diagnóstico y evaluación': { question: '¿Qué parte de la infraestructura necesitás evaluar y para qué decisión?', reference: { id: 3672, client: "Cliente Confidencial", title:"Diagnóstico de infraestructura IT" } },
    'Planificación y arquitectura': { question: '¿Qué instalaciones hay que coordinar y en qué etapa está el proyecto?', reference: { id: 3477, client: "Procon S.R.L. · Laugero Construcciones S.A. · Unión Transitoria" } },
    'Cumplimiento Normativo': { question: '¿Qué requisitos o pliego tiene que cumplir el proyecto?' },
  }},
  '107': { name: 'Detección de incendios', question: '¿Qué espacios hay que cubrir y qué detectores o alarmas tenés instalados?', questionEn: 'Which areas need coverage, and what detectors or alarms are already installed?', groups: {
    'Central, control y supervisión': { question: '¿Qué central tienen instalada y en qué puesto se reciben los avisos?', reference: { id: 3114, client: "Hospital a Italo Perrupato" } },
    'Detectores según el ambiente': { question: '¿Qué ambientes necesitás cubrir y qué condiciones tienen?', reference: { id: 3168, client: "Bodega La Esmeralda" } },
    'Activación manual y aviso de alarma': { question: '¿En qué sectores se debe activar o percibir el aviso de alarma?', reference: { id: 3660, client: "Cliente Confidencial", title:"Provisión de detectores, sirena y pulsadores" } },
  }},
  '108': { name: 'Eléctricos IT', question: '¿Qué equipos tienen que seguir funcionando ante un corte y por cuánto tiempo?', questionEn: 'Which equipment needs to keep running during a power outage, and for how long?', groups: {
    'Distribución y puesta a tierra': { question: preguntaTableros, reference: { id: 3119, client: "Poder Judicial Mendoza" } },
    'Respaldo de energía': { question: '¿Qué equipos tienen que seguir funcionando ante un corte y por cuánto tiempo?', reference: { id: 3178, client: "Municipalidad de Gral San Martín" } },
    'Instalaciones Fotovoltaicas': { question: '¿Dónde está el sitio y qué consumo se necesita abastecer?' },
    'Medición y calidad de energía': { question: '¿Qué problemas eléctricos observás y en qué circuitos?' },
  }},
};

export const sectorJourney: Record<string, {name:string; site:string; question:string}> = {
  aeropuertos: {name:'Aeropuertos', site:'la terminal', question:'¿En qué área de la terminal se interviene y qué horarios debe respetar la obra?'},
  bodegas: {name:'Bodegas', site:'la bodega', question:'¿En qué zona de la bodega y en qué etapa de producción necesitás intervenir?'},
  constructoras: {name:'Constructoras', site:'la obra', question:'¿En qué etapa está la obra y qué instalaciones deben coordinarse?'},
  gobiernosectorpublico: {name:'Gobierno y Sector Público', site:'las dependencias', question:'¿Qué dependencias deben conectarse o seguir atendiendo durante la intervención?'},
  industria: {name:'Industria', site:'la planta', question:'¿Qué línea o área de planta necesita la intervención y cuándo puede detenerse?'},
  mineria: {name:'Minería', site:'la operación minera', question:'¿Dónde está la operación y qué conectividad y energía hay disponibles en el sitio?'},
  salud: {name:'Salud', site:'el establecimiento de salud', question:'¿En qué áreas hay que intervenir y qué servicios deben seguir atendiendo?'},
  'hoteleria-turismo': {name:'Hotelería y turismo', site:'el hotel', question:'¿Qué áreas del hotel o de la sala hay que intervenir y en qué horarios se puede trabajar?'},
  'comercio-retail': {name:'Comercio y retail', site:'la sucursal', question:'¿Cuántas sucursales u oficinas hay que conectar y qué sistemas usan hoy?'},
  'seguridad-electronica': {name:'Seguridad electrónica', site:'la instalación', question:'¿Qué ingreso o área necesitás supervisar y desde qué puesto?'},
  software: {name:'Software', site:'la organización', question:'¿Qué tarea hace hoy tu equipo y con qué sistema necesita intercambiar datos?'},
};

const sectorSystemContacts: Record<string, { subject:string; question:string }> = {
  'constructoras/103': { subject: 'Constructoras · Portería IP', question: '¿Cuántos ingresos y departamentos hay que comunicar con la portería?' },
  'constructoras/101': { subject: 'Constructoras · Red de obra', question: '¿Dónde está el obrador y qué puestos necesitan conexión?' },
  'constructoras/105': { subject: 'Constructoras · Soporte a oficinas', question: '¿Cuántos puestos de oficina necesitan soporte y en qué horarios se usan?' },
  'industria/108': { subject: 'Industria · Alimentación de planta', question: '¿Qué equipo o circuito de planta requiere intervención y en qué horario se puede trabajar?' },
  'gobiernosectorpublico/103': { subject: 'Gobierno y Sector Público · Enlaces entre sitios', question: '¿Qué sedes o predios necesitan comunicarse y qué distancia hay entre ellos?' },
  'mineria/103': { subject: 'Minería · Enlace entre base y campamento', question: '¿Qué distancia hay entre la base y el campamento y qué necesitás transmitir entre ambos?' },
  'aeropuertos/103': { subject: 'Aeropuertos · Voceo en la terminal', question: '¿En qué zonas de la terminal deben oírse los avisos y desde qué puesto se emiten?' },
  'gobiernosectorpublico/108': { subject: 'Gobierno y Sector Público · Circuitos de informática', question: '¿En qué dependencia están los tableros y qué equipos de informática alimentan?' },
  'industria/101': { subject: 'Industria · Puestos de red en planta', question: '¿En qué línea de producción necesitás los puestos de red y cuántos puntos hay que conectar?' },
  'bodegas/101': { subject: 'Bodegas · Cableado y Wi-Fi', question: '¿Qué espacios de la bodega necesitan Wi-Fi y hasta dónde llega hoy el cableado?' },
  'aeropuertos/102': { subject: 'Aeropuertos · CCTV del parking', question: '¿Qué puestos de cobro querés supervisar y desde dónde se verá el video?' },
  'aeropuertos/101': { subject: 'Aeropuertos · Fibra en la terminal', question: '¿Qué puntos de la terminal hay que unir por fibra y qué distancia los separa?' },
  'salud/101': { subject: 'Salud · Rack de comunicaciones', question: '¿Qué áreas del establecimiento llegan al rack y cuántos puntos necesitás organizar?' },
  'salud/103': { subject: 'Salud · Telefonía interna', question: '¿Qué áreas necesitan internos y en cuáles se usarán teléfonos por Wi-Fi?' },
  'salud/106': { subject: 'Salud · Ingeniería de corrientes débiles', question: '¿En qué etapa está el proyecto del establecimiento y qué instalaciones deben coordinarse?' },
  'gobiernosectorpublico/104': { subject: 'Gobierno y Sector Público · Trazabilidad', question: '¿Qué registro necesita seguir el organismo y quién debe consultar sus cambios?' },
  'gobiernosectorpublico/106': { subject: 'Gobierno y Sector Público · Evaluación de infraestructura', question: '¿Qué sistemas o dependencias necesitás relevar y qué decisión tiene que respaldar el diagnóstico?' },
  'gobiernosectorpublico/107': { subject: 'Gobierno y Sector Público · Detección por edificio', question: '¿En qué edificios necesitás detección y en qué puesto se gestionan los avisos de alarma?' },
  'industria/103': { subject: 'Industria · Enlace punto a punto', question: '¿Qué dos sitios necesitás enlazar y qué hay entre ellos?' },
};

export const radioLinkEnquiry = {
  subject: 'Telecomunicaciones · Enlace entre sedes',
  question: '¿Qué dos sedes necesitás conectar y qué distancia aproximada hay entre ellas?',
};

export function journeyContext(params: URLSearchParams, lang: ShellLang = 'es') {
  const code = params.get('sistema') || '';
  const service = /^10[1-8]$/.test(code) ? serviceJourney[code] : undefined;
  if (lang === 'en') {
    return service && { subject: shellServiceCopy('en', code, service.name, '').name, question: service.questionEn };
  }
  if (params.get('budgetSector') === 'Bodegas') {
    const zone = wineryZones.find(item => item.label === params.get('budgetScope'));
    if (zone) return { subject: 'Bodegas · ' + zone.label, question: zone.question };
  }
  const slug = params.get('sector') || '';
  const sector = Object.prototype.hasOwnProperty.call(sectorJourney, slug) ? sectorJourney[slug] : undefined;
  if (!service) return sector ? { subject: sector.name, question: sector.question } : undefined;
  if (sector?.name) {
    const specific = sectorSystemContacts[slug + '/' + code];
    if (specific) return specific;
    if ((slug === 'seguridad-electronica' && code === '102') || (slug === 'software' && code === '104')) {
      return { subject: service.name, question: sector.question };
    }
    const site = sector.site;
    const questions: Record<string,string> = {
      '101': `¿Qué áreas hay que conectar en ${site} y cuántos puestos necesitan red?`,
      '102': `¿Qué accesos necesitás supervisar en ${site} y desde dónde se monitorean?`,
      '103': `¿Qué puntos de ${site} deben comunicarse y qué enlaces existen hoy?`,
      '104': `¿Qué proceso de ${site} querés digitalizar y con qué sistema intercambia datos?`,
      '105': `¿Qué equipos de ${site} necesitan soporte y en qué horarios?`,
      '106': sector.question,
      '107': `¿Qué ambientes necesitás cubrir en ${site} y dónde se reciben las alarmas?`,
      '108': `¿Qué equipos de ${site} necesitan respaldo y durante cuánto tiempo?`,
    };
    return { subject: sector.name + ' · ' + service.name, question: (questions[code] || sector.question).replace('de el ', 'del ') };
  }
  if (code === '103' && params.get('desde') === 'radioenlace' && params.get('origen') === '/servicios/103') {
    return radioLinkEnquiry;
  }
  const title = params.get('grupo') || '';
  const group = service.groups[title];
  if (group?.question) return { subject: service.name + ' · ' + (group.label || title), question: group.question };
  return { subject: service.name, question: service.question };
}
