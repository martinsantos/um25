import { generateSlug } from '../../utils/slugUtils';
import { serviceJourney } from './recorrido';
import { connectionSceneForCase } from '../connectionScenes';
import { catalogPresentationFor, catalogSceneForCase, type CatalogContent } from '../catalogCasePresentation';
import { sectorSystemTask } from './sector-integration';

type StoryIdentity = Parameters<typeof connectionSceneForCase>[0];
type Points = readonly [readonly [number, number], readonly [number, number], readonly [number, number]];
type EquipmentExample = Pick<CatalogContent, 'asset' | 'kind' | 'title' | 'steps'> & { id: number; anchor: string; signalRoute?: 'radio-link' | 'fire-loop'; counterView?: boolean; points?: Points };
type ProcessExample = {
  id: number; anchor: string; format: 'software' | 'consulting';
  illustration?: 'exchange'; project: string; title: string; steps: readonly (readonly [string, string])[];
};
type ConnectionExample = { id: number; anchor: string; format: 'connection' };
type Example = EquipmentExample | ProcessExample | ConnectionExample;

const rack: ConnectionExample = {id: 3072, anchor: 'rack-y-patch-panel', format: 'connection'};
const fiber: ConnectionExample = {id: 3080, anchor: 'terminacion-de-fibra', format: 'connection'};
const tracking: ProcessExample = {
  id: 3064, anchor: 'trazabilidad-ambiental', format: 'software', project: 'Secretaría de Ambiente de Mendoza',
  title: 'Cómo se sigue el historial de un registro',
  steps: [
    ['Alta', 'El registro identifica aquello que se necesita seguir.'],
    ['Cambio', 'Cada novedad se incorpora al historial del mismo registro.'],
    ['Consulta', 'La secuencia permite reconstruir qué cambió.'],
  ],
};
const engineering: ProcessExample = {
  id: 3477, anchor: 'ingenieria-de-corrientes-debiles', format: 'consulting', project: 'Ingeniería de corrientes débiles del hospital',
  title: 'Cómo se coordina un recorrido en el proyecto',
  steps: [
    ['Puntos', 'Se ubican los extremos de la instalación.'],
    ['Recorrido', 'Se estudia por dónde unirlos y qué espacios atraviesa el tendido.'],
    ['Coordinación', 'Se revisan los cruces con otras instalaciones antes de ejecutar la obra.'],
  ],
};
const hospitalPhone: EquipmentExample = {
  id: 3094, anchor: 'telefonia-del-schestakow', asset: 'phone-ip', kind: 'call',
  title: 'Telefonía IP por Wi-Fi en el Hospital Schestakow',
  steps: [
    ['Interno', 'La llamada se inicia desde un interno.'],
    ['Red', 'La red del establecimiento transporta la voz.'],
    ['Destino', 'El interno llamado recibe la comunicación.'],
  ],
};
const radioLink: EquipmentExample = {
  id: 3624, anchor: 'enlace-de-planta', signalRoute: 'radio-link', asset: 'radio', kind: 'coverage',
  title: 'Un enlace punto a punto para Nucete',
  steps: [
    ['Origen', 'Un extremo del enlace se encuentra en Nucete.'],
    ['Enlace', 'Los radios de ambos extremos intercambian la señal.'],
    ['Destino', 'El otro extremo está en el chalet documentado en la obra.'],
  ],
};

const wineryWifi: EquipmentExample = {
  id: 3116, anchor: 'wifi-en-la-suite', asset: 'wifi', kind: 'coverage',
  title: 'Del cable de datos al Wi-Fi de la suite',
  steps: [
    ['Cableado', 'El tendido lleva la red hasta la suite de Bodega Sur de los Andes.'],
    ['Punto de acceso', 'El equipo configurado para Luna Maya conecta el tramo cableado con la red inalámbrica.'],
    ['Conexión', 'Los dispositivos de la suite se conectan por Wi-Fi.'],
  ],
};
const parkingCameras: EquipmentExample = {
  id: 3140, anchor: 'cctv-en-los-mostradores', asset: 'camera', kind: 'capture', counterView: true,
  title: 'Qué ve una cámara en el puesto de cobro',
  steps: [
    ['Puesto', 'La obra cubrió los mostradores de cobro del estacionamiento del aeropuerto de Mendoza.'],
    ['Encuadre', 'La orientación de la cámara define qué parte del mostrador entra en imagen.'],
    ['Video', 'El sistema CCTV permite supervisar la atención en el puesto.'],
  ],
};
const smokeDetector: EquipmentExample = {
  id: 3168, anchor: 'detector-de-la-esmeralda', signalRoute: 'fire-loop', asset: 'detector', kind: 'detection',
  title: 'Cómo llega el aviso de humo a la central',
  steps: [
    ['Detección', 'El detector responde a la presencia de humo en el ambiente.'],
    ['Cableado', 'En Bodega La Esmeralda, el adicional incluyó la canalización y el cableado del detector.'],
    ['Aviso', 'La señal llega a la central para que el personal identifique el evento.'],
  ],
};
const invoicing: ProcessExample = {
  id: 3348, anchor: 'servicio-web-de-facturacion', format: 'software', illustration: 'exchange',
  project: 'Fundación Santa María', title: 'Cómo se comunica la aplicación con el servicio de facturación',
  steps: [
    ['Datos', 'La aplicación reúne los datos del comprobante.'],
    ['Solicitud', 'La aplicación envía los datos al servicio web de factura electrónica.'],
    ['Respuesta', 'El servicio devuelve el resultado de la solicitud a la aplicación.'],
  ],
};

const distribution: Example = {
  id: 3119, anchor: 'tableros-de-informatica', asset: 'distribution', kind: 'distribution',
  points: [[45,25], [53,42], [61,78]],
  title: 'Ocho tableros para los circuitos de informática',
  steps: [
    ['Entrada', 'La alimentación de los equipos del Edificio II de San Martín llega al gabinete principal.'],
    ['Protección', 'Cada circuito cuenta con su propia protección.'],
    ['Salidas', 'Los circuitos distribuyen energía hacia los equipos de informática.'],
  ],
};
const paging: Example = {
  id: 3087, anchor: 'voceo-en-terminal', asset: 'amplifier', kind: 'audio',
  title: 'Cómo llega un aviso a los parlantes',
  steps: [
    ['Entrada de audio', 'El amplificador recibe la señal del aviso.'],
    ['Amplificación', 'La etapa de potencia entrega la señal al circuito de parlantes.'],
    ['Difusión', 'Los parlantes reproducen el aviso en la zona que cubren.'],
  ],
};
const productionNetwork: Example = {
  id: 3384, anchor: 'puestos-de-planta', asset: 'network-termination', kind: 'inspection',
  points: [[31,64], [54,56], [78,46]],
  title: 'Cuatro puestos de datos en las selectoras',
  steps: [
    ['Ficha RJ45', 'Conecta el equipo de la selectora al punto de red.'],
    ['Módulo de red', 'Es la unión entre el cable del equipo y el tendido de planta.'],
    ['Frente del puesto', 'La placa sostiene el módulo y deja la conexión accesible.'],
  ],
};

export const serviceWorkExamples: Record<string, Record<string, Example>> = {
  '101': { 'Cableado y certificación': productionNetwork, 'Racks, switches y salas técnicas': rack },
  '103': { 'Sistema de Voceo y PA': paging, 'Telefonía IP': hospitalPhone },
  '104': { 'Aplicaciones a medida': tracking, 'Integración y automatización': invoicing },
  '106': { 'Planificación y arquitectura': engineering },
  '107': { 'Detectores según el ambiente': smokeDetector },
  '108': { 'Distribución y puesta a tierra': distribution },
};
export const sectorWorkExamples: Record<string, Record<string, Example>> = {
  bodegas: { '101': wineryWifi },
  aeropuertos: { '101': fiber, '102': parkingCameras, '103': paging },
  salud: { '101': rack, '103': hospitalPhone, '106': engineering },
  gobiernosectorpublico: { '104': tracking, '108': distribution },
  industria: { '101': productionNetwork, '103': radioLink },
};

export function workScene(example: Example | undefined, story: StoryIdentity | undefined) {
  if (!example || story?.id !== example.id) return;
  if ('format' in example) {
    const reviewed = catalogPresentationFor(story);
    if (example.format === 'connection') {
      if (reviewed?.kind !== 'existing') return;
      const connection = connectionSceneForCase(story);
      return connection ? { format: 'connection' as const, connection } : undefined;
    }
    if (reviewed?.kind !== example.format) return;
    return {format: 'process' as const, process: example};
  }
  const scene = catalogSceneForCase(story);
  if (scene?.asset !== example.asset) return;
  return { ...scene, format: 'equipment' as const, kind: example.kind, counterView: example.counterView, signalRoute: example.signalRoute, title: example.title, steps: example.steps, points: example.points };
}

export function provisionDestination(code: string, title: string) {
  return {
    id: serviceWorkExamples[code]?.[title]?.anchor || `prestacion-${generateSlug(title)}`,
    label: serviceJourney[code]?.groups[title]?.label || title,
  };
}

export function sectorSystemAnchor(slug: string, code: string) {
  return sectorWorkExamples[slug]?.[code]?.anchor || `sistema-${code}`;
}

export function sectorSystemHref(slug: string, code: string, origin?: 'obras-por-sector') {
  const anchor = origin || sectorSystemTask(slug, code)
    ? sectorSystemAnchor(slug, code) : slug === 'bodegas' ? 'sistemas' : 'integracion';
  const query = new URLSearchParams({ sistema: code });
  if (origin) query.set('desde', origin);
  return `/sectores/${slug}?${query}#${anchor}`;
}

export const serviceSectorIntegrationId = (slug: string) => 'integracion-sector-' + slug;

export function miningRadioHref(fromHome = false) {
  return '/sectores/mineria?sistema=103' + (fromHome ? '&desde=inicio' : '') + '#' + sectorSystemAnchor('mineria', '103');
}
