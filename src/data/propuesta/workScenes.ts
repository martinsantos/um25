import { generateSlug } from '../../utils/slugUtils';
import { serviceJourney } from './recorrido';
import { connectionSceneForCase } from '../connectionScenes';
import { catalogPresentationFor, catalogSceneForCase, type CatalogContent } from '../catalogCasePresentation';
import { sectorSystemTask } from './sector-integration';

type StoryIdentity = Parameters<typeof connectionSceneForCase>[0];
type EquipmentExample = Pick<CatalogContent, 'asset' | 'kind'> & Partial<Pick<CatalogContent, 'title' | 'steps'>> & { id: number; anchor: string; signalRoute?: 'radio-link' | 'fire-loop'; equipmentDemo?: 'power-panel' | 'parking-camera' | 'suite-wifi' | 'uspallata-rack' | 'camera-installation' | 'wifi-phone' | 'pa-speaker' | 'plant-data' | 'ups-y-zonas' };
type ProcessExample = {
  id: number; anchor: string; project: string; title: string; steps: readonly (readonly [string, string])[];
} & ({ format: 'software'; illustration: 'exchange' | 'trace-history' } | { format: 'splicing'; illustration: 'splice' } | { format: 'consulting' });
type ConnectionExample = { id: number; anchor: string; format: 'connection' };
type Example = EquipmentExample | ProcessExample | ConnectionExample;

export const processSceneDemos = { exchange: 'billing-exchange', 'trace-history': 'environmental-trace', splice: 'fiber-splice' } as const;

const rack: ConnectionExample = {id: 3072, anchor: 'rack-y-patch-panel', format: 'connection'};
const fiber: ConnectionExample = {id: 3080, anchor: 'terminacion-de-fibra', format: 'connection'};
const splicing: ProcessExample = {
  id: 3099, anchor: 'prestacion-fibra-optica', format: 'splicing', illustration: 'splice',
  project: 'Red entre racks de Yaguar',
  title: 'Cómo se unen dos fibras por fusión',
  steps: [
    ['Extremos', 'La cámara de la fusionadora amplía los extremos de las fibras ya cortadas.'],
    ['Alineación', 'El equipo desplaza las fibras hasta que sus ejes coinciden.'],
    ['Fusión', 'Un arco eléctrico calienta el vidrio y une los extremos. En Yaguar, el trabajo incluyó las fusiones y el distribuidor óptico de un enlace monomodo de 12 hilos.'],
  ],
};
const tracking: ProcessExample = {
  id: 3064, anchor: 'trazabilidad-ambiental', format: 'software', illustration: 'trace-history',
  project: 'Secretaría de Ambiente de Mendoza',
  title: 'Cómo se sigue el historial de un registro',
  steps: [
    ['Alta', 'El registro identifica aquello que se necesita seguir.'],
    ['Cambio', 'Cada novedad se incorpora al historial del mismo registro.'],
    ['Consulta', 'La secuencia permite reconstruir qué cambió.'],
  ],
};
const engineering: ProcessExample = {
  id: 3477, anchor: 'ingenieria-de-corrientes-debiles', format: 'consulting', project: 'Ingeniería de corrientes débiles del hospital',
  title: 'Cómo se resuelve un cruce de instalaciones',
  steps: [
    ['En planta', 'Se identifican los dos recorridos y el punto donde se cruzan.'],
    ['En corte', 'Se comparan sus alturas. En la maqueta, la bandeja de datos pasa por debajo del conducto.'],
    ['Antes del montaje', 'Se revisa el espacio disponible para colocar los soportes y acceder al cableado.'],
  ],
};
const hospitalPhone: EquipmentExample = {
  id: 3094, anchor: 'telefonia-del-schestakow', asset: 'phone-ip', kind: 'call', equipmentDemo: 'wifi-phone',
  title: 'Cómo viaja la llamada entre dos internos',
  steps: [
    ['Origen', 'El interno Wi-Fi marca el número del otro puesto.'],
    ['Red', 'La red lleva el aviso de llamada y, al atender, la voz.'],
    ['Destino', 'Suena el otro interno. Al atender, ambos pueden hablar.'],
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
  id: 3116, anchor: 'wifi-en-la-suite', asset: 'wifi', kind: 'coverage', equipmentDemo: 'suite-wifi',
  title: 'Del cable de datos al Wi-Fi de la suite',
  steps: [
    ['Cableado', 'El tendido lleva la red hasta la suite de Bodega Sur de los Andes.'],
    ['Punto de acceso', 'El equipo configurado para Luna Maya conecta el tramo cableado con la red inalámbrica.'],
    ['Conexión', 'Los dispositivos de la suite se conectan por Wi-Fi.'],
  ],
};
const uspallataData: EquipmentExample = {
  id: 3103, anchor: 'puestos-de-datos-de-uspallata', asset: 'network-termination', kind: 'inspection', equipmentDemo: 'uspallata-rack',
  title: 'Del puesto de datos al rack mural',
  steps: [
    ['Canalización', 'El recorrido protegido lleva el cable hasta el puesto de trabajo.'],
    ['Toma de red', 'Cada uno de los 33 puestos tiene una toma simple de datos con cable Cat. 6 LSZH.'],
    ['Distribución', 'El cableado llega al rack mural de 15U y 500 mm de profundidad.'],
  ],
};
const parkingCameras: EquipmentExample = {
  id: 3140, anchor: 'cctv-en-los-mostradores', asset: 'camera', kind: 'capture', equipmentDemo: 'parking-camera',
  title: 'Qué ve una cámara en el puesto de cobro',
  steps: [
    ['Puesto', 'La obra cubrió los mostradores de cobro del estacionamiento del aeropuerto de Mendoza.'],
    ['Encuadre', 'La orientación de la cámara define qué parte del mostrador entra en imagen.'],
    ['Video', 'El sistema CCTV permite supervisar la atención en el puesto.'],
  ],
};
const quilmesCameras: EquipmentExample = {
  id: 3640, anchor: 'instalacion-de-camaras', asset: 'camera', kind: 'capture', equipmentDemo: 'camera-installation',
  title: 'Cómo se monta y conecta una cámara en planta',
  steps: [
    ['Montaje', 'Se instalaron cinco cámaras provistas por Quilmes.'],
    ['Conexión', 'El trabajo incluyó el cableado interior UTP Cat. 6 y los accesorios.'],
    ['Tendido', 'La ficha documenta 150 m de cable por cada uno de los dos sectores.'],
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
  equipmentDemo: 'power-panel',
  title: 'Ocho tableros para los circuitos de informática',
  steps: [
    ['Entrada', 'La alimentación de los equipos del Edificio II de San Martín llega al gabinete principal.'],
    ['Protección', 'Cada circuito cuenta con su propia protección.'],
    ['Salidas', 'Los circuitos distribuyen energía hacia los equipos de informática.'],
  ],
};
const powerContinuity: EquipmentExample = {
  id: 3178, anchor: 'prestacion-respaldo-de-energia', asset: 'fire-panel', kind: 'detection', equipmentDemo: 'ups-y-zonas',
  title: 'Qué indica la UPS y qué indica la central de incendios',
  steps: [
    ['Alimentación', 'El visor de la UPS muestra si los equipos reciben energía de la red o de las baterías.'],
    ['Detección', 'La central informa por separado en qué zona se registró una alarma.'],
  ],
};
const backup: EquipmentExample = {
  id: 3238, anchor: 'recuperacion-desde-una-copia', asset: 'server', kind: 'backup',
};
const paging: Example = {
  id: 3087, anchor: 'voceo-en-terminal', asset: 'amplifier', kind: 'audio', equipmentDemo: 'pa-speaker',
  title: 'Cómo llega un aviso a los parlantes',
  steps: [
    ['Entrada de audio', 'El amplificador recibe la señal del aviso.'],
    ['Amplificación', 'La etapa de potencia entrega la señal al circuito de parlantes.'],
    ['Difusión', 'Los parlantes reproducen el aviso en la zona que cubren.'],
  ],
};
const productionNetwork: Example = {
  id: 3384, anchor: 'puestos-de-planta', asset: 'network-termination', kind: 'inspection',
  equipmentDemo: 'plant-data',
  title: 'Cuatro puestos de datos en las selectoras',
  steps: [
    ['Toma fija', 'El tendido de planta termina en esta toma de red.'],
    ['Conexión al puesto', 'La ficha RJ45 del latiguillo encaja en la toma para conectar el equipo.'],
  ],
};

export const serviceWorkExamples: Record<string, Record<string, Example>> = {
  '101': { 'Cableado y certificación': productionNetwork, 'Racks, switches y salas técnicas': rack, 'Fibra óptica': splicing },
  '103': { 'Sistema de Voceo y PA': paging, 'Telefonía IP': hospitalPhone },
  '104': { 'Aplicaciones a medida': tracking, 'Integración y automatización': invoicing },
  '105': { 'Backup y Recuperación': backup },
  '106': { 'Planificación y arquitectura': engineering },
  '107': { 'Detectores según el ambiente': smokeDetector },
  '108': { 'Distribución y puesta a tierra': distribution, 'Respaldo de energía': powerContinuity },
};
export const sectorWorkExamples: Record<string, Record<string, Example>> = {
  bodegas: { '101': wineryWifi, '107': { ...smokeDetector, anchor: 'sistema-107' } },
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
    if (example.format === 'splicing') {
      if (!story.serviceCodes.includes('101') || !reviewed?.parts.some(part => part.code === '101' && part.key === 'fibra' && /fusionado/i.test(part.label))) return;
    } else if (reviewed?.kind !== example.format) return;
    return {format: 'process' as const, process: example};
  }
  const scene = catalogSceneForCase(story);
  if (scene?.asset !== example.asset) return;
  return { ...scene, format: 'equipment' as const, kind: example.kind, equipmentDemo: example.equipmentDemo, signalRoute: example.signalRoute, title: example.title ?? scene.title, steps: example.steps ?? scene.steps };
}

export function isServiceRadioExample(story: StoryIdentity) {
  return story.id === radioLink.id && story.serviceCodes.includes('103') && Boolean(workScene(radioLink, story));
}

export function reviewedWorkSceneForCase(story: StoryIdentity) {
  const example = [engineering, radioLink, smokeDetector, parkingCameras, distribution, wineryWifi, uspallataData, quilmesCameras, hospitalPhone, invoicing, paging, productionNetwork].find(({ id }) => id === story.id);
  return workScene(example, story);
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

type PanelAction = 'obra' | 'consulta';

export function panelActionId(panel: string, action: PanelAction) {
  return panel + '-' + action;
}

export function sectorSystemHref(slug: string, code: string, origin?: 'obras-por-sector', action?: PanelAction) {
  const panel = sectorSystemAnchor(slug, code);
  const anchor = origin || sectorSystemTask(slug, code)
    ? action ? panelActionId(panel, action) : panel
    : slug === 'bodegas' ? 'sistemas' : 'integracion';
  const query = new URLSearchParams({ sistema: code });
  if (origin) query.set('desde', origin);
  return `/sectores/${slug}?${query}#${anchor}`;
}

export const serviceSectorIntegrationId = (slug: string) => 'integracion-sector-' + slug;

export function miningRadioHref(fromHome = false) {
  return '/sectores/mineria?sistema=103' + (fromHome ? '&desde=inicio' : '') + '#' + sectorSystemAnchor('mineria', '103');
}
