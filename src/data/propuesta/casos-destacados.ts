/** Curaduría local respaldada por el catálogo vivo, SGI y registros existentes. */
import type { Parte } from '../../components/proto/despiece';

import { preguntaTableros } from './recorrido';

type Measure = { value: string; label: string };
export interface ProjectMeasure extends Measure {
  breakdown?: readonly [Measure, Measure];
}

export interface CasoDestacado {
  id: number;
  client: string;
  kicker: string;
  title: string;
  introduction: string;
  scopeTitle?: string;
  evidenceFormat?: 'equipment';
  scope: Array<{ label: string; description: string }>;
  evidence: ProjectMeasure[];
  parts: Parte[];
  sourceRefs: string[];
  imageKind: 'illustration' | 'documented-photo';
  outcome?: string;
  enquiryQuestion?: string;
  enquiryByService?: Partial<Record<string, string>>;
}

const preguntaBalizamiento = '¿Qué sectores necesitás cubrir y ya tienen alguna central de incendios?';

export const CASOS_DESTACADOS: readonly CasoDestacado[] = [
  {
    id: 3126,
    client: 'Aeropuertos Argentina 2000',
    kicker: 'Aeropuertos · detección de incendios',
    title: 'Detección de incendios en el balizamiento del aeropuerto',
    introduction: 'Instalamos centrales Notifier, placas de red y detectores de incendio en las áreas de balizamiento y mantenimiento del aeropuerto.',
    scopeTitle: 'Detección en el balizamiento y en Mantenimiento Central',
    evidenceFormat: 'equipment',
    enquiryQuestion: preguntaBalizamiento,
    enquiryByService: { '107': preguntaBalizamiento },
    scope: [
      { label: 'Balizamiento', description: 'La instalación abarcó el balizamiento principal y los sectores norte y sur.' },
      { label: 'Mantenimiento Central', description: 'El montaje de detección de incendios también incluyó esta área del aeropuerto.' },
    ],
    evidence: [
      { value: '3', label: 'centrales Notifier NFS-320-SP' },
      { value: '3', label: 'placas de red Notifier NC-NCM-SF' },
      { value: '3', label: 'detectores Notifier FSP-951 base B501' },
    ],
    parts: [
      { key: 'central', code: '107', label: 'Central Notifier NFS-320-SP', qty: 3 },
      { key: 'modulo', code: '107', label: 'Placa de red Notifier NC-NCM-SF', qty: 3 },
      { key: 'detector', code: '107', label: 'Detector Notifier FSP-951 base B501', qty: 3 },
    ],
    sourceRefs: ['auditoría viva: ficha 3126', 'src/data/sgi/fechas.json#3126', 'src/data/snapshots/antecedentes.json#3126', 'src/data/antecedentes_completos.js#11146'],
    imageKind: 'illustration',
  },
  {
    id: 3144,
    client: 'Ministerio de Desarrollo Social, Salud y Deportes del Gobierno de MZA',
    kicker: 'Salud · cableado estructurado',
    title: 'Cableado estructurado para la Casa de la Salud de la Mujer',
    introduction: 'El nuevo edificio de la Casa de la Salud de la Mujer contempla cableado Cat. 6 LSZH para datos y telefonía, racks murales y fibra monomodo.',
    enquiryQuestion: '¿Qué áreas necesitan puestos de datos o telefonía y cuántos puestos estimás por área?',
    enquiryByService: {
      '101': '¿Cuántos puestos de datos necesitás por área y dónde están los racks?',
      '103': '¿En qué áreas necesitás puestos de telefonía y cuántos por área?',
    },
    scope: [
      { label: 'Puestos de datos y telefonía', description: 'Se especificó cableado Cat. 6 LSZH y puestos diferenciados para cada uso en el edificio nuevo.' },
      { label: 'Distribución y fibra', description: 'El alcance incluye racks murales de 9U y tendido de fibra monomodo.' },
    ],
    evidence: [
      { value: '43', label: 'puestos de datos Cat. 6 LSZH' },
      { value: '18', label: 'puestos de telefonía Cat. 6 LSZH' },
      { value: '4 × 9U', label: 'racks murales' },
      { value: '4', label: 'fibras monomodo tendidas' },
    ],
    parts: [
      { key: 'cableado', code: '101', label: 'Puestos de datos Cat. 6 LSZH', qty: 43 },
      { key: 'cableado', code: '103', label: 'Puestos de telefonía Cat. 6 LSZH', qty: 18 },
      { key: 'rack', code: '101', label: 'Racks murales de 9U', qty: 4 },
      { key: 'fibra', code: '101', label: 'Fibras monomodo tendidas', qty: 4 },
    ],
    sourceRefs: ['auditoría viva: ficha 3144', 'src/data/sgi/fechas.json#3144', 'src/data/snapshots/antecedentes.json#3144', 'src/data/antecedentes_completos.js#11145'],
    imageKind: 'illustration',
  },
  {
    id: 3119,
    client: 'Poder Judicial Mendoza',
    kicker: 'Gobierno · infraestructura eléctrica IT',
    title: 'Tableros eléctricos para circuitos de informática',
    introduction: 'Armamos ocho tableros para los circuitos de informática del Edificio II del Poder Judicial en San Martín. Cada tablero combina un gabinete principal IP65 con un gabinete auxiliar.',
    enquiryQuestion: preguntaTableros,
    enquiryByService: { '108': preguntaTableros },
    scope: [
      { label: 'Alimentación de informática', description: 'Se armaron los tableros para los circuitos de informática del Edificio II en San Martín.' },
      { label: 'Gabinetes auxiliares', description: 'La remodelación incluyó unidades secundarias para funciones auxiliares y un gabinete principal IP65.' },
    ],
    evidence: [
      { value: '8', label: 'tableros eléctricos' },
      { value: '120', label: 'bocas de capacidad · gabinete principal IP65' },
      { value: '10', label: 'bocas de capacidad · gabinete secundario' },
    ],
    parts: [
      { key: 'tablero', code: '108', label: 'Tablero eléctrico', qty: 8 },
      { key: 'tablero', code: '108', label: 'Gabinete principal IP65 · capacidad: 120 bocas' },
      { key: 'tablero', code: '108', label: 'Gabinete secundario · capacidad: 10 bocas' },
    ],
    sourceRefs: ['auditoría viva: ficha 3119', 'src/data/sgi/fechas.json#3119', 'src/data/snapshots/antecedentes.json#3119', 'src/data/antecedentes_completos.js#11141'],
    imageKind: 'illustration',
  },
  {
    id: 3588,
    client: 'Kristich Desarrollos',
    kicker: 'Construcción · portería IP y CCTV',
    title: 'Portería IP y CCTV para el complejo DTP Marqués',
    introduction: 'En DTP Marqués integramos la portería de los departamentos y la videovigilancia del complejo, con grabación y respaldo eléctrico.',
    enquiryQuestion: '¿Qué ingresos necesitan portería y desde dónde querés ver las cámaras?',
    enquiryByService: {
      '102': '¿Qué áreas necesitás vigilar y cuánto tiempo querés conservar las grabaciones?',
      '103': '¿Cuántos ingresos y cuántas viviendas necesitás comunicar?',
    },
    scope: [
      { label: 'Portería IP', description: 'Conectamos el frente de portería con las estaciones interiores del complejo.' },
      { label: 'Videovigilancia', description: 'Instalamos cámaras analógicas y grabación en un DVR de 16 canales.' },
      { label: 'Distribución y respaldo', description: 'La instalación incluyó switches PoE, rack mural, canal de tensión y UPS.' },
    ],
    evidence: [
      { value: '31', label: 'estaciones interiores' },
      { value: '13', label: 'cámaras analógicas' },
      { value: '4', label: 'switches PoE' },
      { value: '1', label: 'DVR de 16 canales' },
    ],
    parts: [
      { key: 'telefono', code: '103', label: 'Frente de portero IP', qty: 1 },
      { key: 'telefono', code: '103', label: 'Estaciones interiores', qty: 31 },
      { key: 'camara', code: '102', label: 'Cámaras analógicas', qty: 13 },
      { key: 'switch', code: '101', label: 'Switches PoE', qty: 4 },
      { key: 'nvr', code: '102', label: 'DVR de 16 canales', qty: 1 },
      { key: 'rack', code: '101', label: 'Rack mural con canal de tensión', qty: 1 },
      { key: 'ups', code: '108', label: 'UPS' },
    ],
    sourceRefs: ['auditoría viva: ficha 3588', 'src/data/sgi/fechas.json#3588', 'src/data/snapshots/antecedentes.json#3588', 'src/data/antecedentes_completos.js#11154'],
    imageKind: 'illustration',
  },
  {
    id: 3102,
    client: 'FUESMEN · Fundación Escuela Medicina Nuclear',
    kicker: 'Salud · red de datos',
    title: 'Cableado estructurado para el Hospital General Las Heras',
    introduction: 'En el Hospital General Las Heras, en Tupungato, la red de datos combina puestos simples y dobles con racks de piso y murales.',
    scopeTitle: 'Cómo se distribuyó la red entre los racks',
    enquiryQuestion: '¿En qué áreas necesitás puestos de red y cuántos estimás por área?',
    scope: [
      { label: 'Puestos de trabajo', description: 'El cableado de datos Cat. 6 LSZH distingue puestos simples y dobles.' },
      { label: 'Distribución', description: 'Un rack de piso de 40U y cuatro racks murales de 15U concentran las conexiones.' },
    ],
    evidence: [
      { value: '45', label: 'puestos simples de datos Cat. 6 LSZH' },
      { value: '25', label: 'puestos dobles de datos Cat. 6 LSZH' },
      { value: '1 × 40U', label: 'rack de piso · 1000 mm' },
      { value: '4 × 15U', label: 'racks murales · 500 mm' },
    ],
    parts: [
      { key: 'cableado', code: '101', label: 'Puestos simples de datos Cat. 6 LSZH', qty: 45 },
      { key: 'cableado', code: '101', label: 'Puestos dobles de datos Cat. 6 LSZH', qty: 25 },
      { key: 'rack', code: '101', label: 'Rack de piso · 40U · 1000 mm', qty: 1 },
      { key: 'rack', code: '101', label: 'Racks murales · 15U · 500 mm', qty: 4 },
    ],
    sourceRefs: ['auditoría viva: ficha 3102', 'src/data/sgi/fechas.json#3102', 'src/data/snapshots/antecedentes.json#3102', 'src/data/antecedentes_completos.js#11173'],
    imageKind: 'illustration',
  },
  {
    id: 3099,
    client: 'Headcomm S.A.',
    kicker: 'Comercio mayorista · datos y fibra óptica',
    title: 'Red de datos y fibra óptica para sucursales de Yaguar',
    introduction: 'Para las sucursales de Yaguar en Mendoza y San Juan, integramos la red que conecta los puestos de trabajo y los equipos Wi-Fi.',
    enquiryQuestion: '¿Qué sucursales vas a equipar y dónde necesitás red cableada o Wi-Fi?',
    scope: [
      { label: 'Puestos cableados y Wi-Fi', description: 'El tendido Cat. 6 separa los puestos estándar de los destinados a puntos de acceso Wi-Fi.' },
      { label: 'Red entre racks', description: 'La fibra monomodo conecta los racks. El trabajo incluyó el distribuidor óptico (ODF) y la fusión de las fibras.' },
      { label: 'Canalización y montaje', description: 'Instalamos la cañería secundaria y el rack mural con canal de tensión.' },
    ],
    evidence: [
      {
        value: '16', label: 'puestos de datos Cat. 6',
        breakdown: [
          { value: '6', label: 'puestos estándar' },
          { value: '10', label: 'puestos para puntos de acceso Wi-Fi' },
        ],
      },
      { value: '12 hilos', label: 'de fibra monomodo entre racks' },
      { value: '12U', label: 'rack mural' },
    ],
    parts: [
      { key: 'cableado', code: '101', label: 'Puestos de datos Cat. 6', qty: 16 },
      { key: 'fibra', code: '101', label: 'Fibra monomodo entre racks · 12 hilos' },
      { key: 'rack', code: '101', label: 'Rack mural de 12U' },
      { key: 'canalizacion', code: '101', label: 'Cañería secundaria' },
      { key: 'fibra', code: '101', label: 'ODF y fusionado de fibra' },
    ],
    sourceRefs: ['auditoría viva: ficha 3099', 'src/data/sgi/fechas.json#3099', 'src/data/snapshots/antecedentes.json#3099', 'src/data/antecedentes_completos.js#11176'],
    imageKind: 'illustration',
  },
  {
    id: 3103,
    client: 'FUESMEN · Fundación Escuela Medicina Nuclear',
    kicker: 'Salud · Hospital Uspallata',
    title: 'Cableado y puestos de datos para el Hospital Uspallata',
    introduction: 'La red del Hospital Uspallata concentra los puestos de datos en un rack mural. La obra incluyó la canalización y el tendido hasta cada puesto.',
    scopeTitle: 'Del rack mural a los puestos de trabajo',
    enquiryQuestion: '¿En qué salas faltan tomas de red y qué equipos querés conectar?',
    scope: [
      { label: 'Puestos de trabajo', description: 'El cableado Cat. 6 LSZH llega a los puestos simples de datos por la canalización prevista.' },
      { label: 'Distribución', description: 'Un rack mural de 15U concentra el cableado de los puestos.' },
    ],
    evidence: [
      { value: '33', label: 'puestos de datos Cat. 6 LSZH' },
      { value: '1 × 15U', label: 'rack mural' },
    ],
    parts: [
      { key: 'cableado', code: '101', label: 'Puestos simples de datos Cat. 6 LSZH', qty: 33 },
      { key: 'canalizacion', code: '101', label: 'Canalización y cableado a puestos de trabajo' },
      { key: 'rack', code: '101', label: 'Rack mural de 15U', qty: 1 },
    ],
    sourceRefs: ['auditoría viva: ficha 3103', 'src/data/sgi/fechas.json#3103', 'src/data/snapshots/antecedentes.json#3103', 'src/data/antecedentes_completos.js#11174'],
    imageKind: 'illustration',
  },
  {
    id: 3085,
    client: 'FUESMEN · Fundación Escuela Medicina Nuclear',
    kicker: 'Salud · Hospital Perrupato',
    title: 'Redes de datos y tableros para el Hospital Perrupato',
    introduction: 'En el Hospital Perrupato, la obra abarcó los tableros eléctricos y la red de datos, con cableado Cat. 6 LSZH para los puestos simples y dobles.',
    scopeTitle: 'Puestos de datos y tableros eléctricos',
    enquiryQuestion: '¿Qué sectores necesitan nuevos puestos de red y qué tableros los alimentan hoy?',
    enquiryByService: {
      '101': '¿Qué áreas necesitan puestos de red simples o dobles?',
      '108': '¿Qué tableros alimentan los equipos de informática y qué circuitos necesitás ampliar?',
    },
    scope: [
      { label: 'Red de datos', description: 'El cableado estructurado Cat. 6 LSZH distingue puestos simples y dobles e incluye racks murales.' },
      { label: 'Infraestructura eléctrica', description: 'La obra también incluyó tableros eléctricos para el hospital.' },
    ],
    evidence: [
      { value: '56', label: 'puestos simples Cat. 6 LSZH' },
      { value: '29', label: 'puestos dobles Cat. 6 LSZH' },
    ],
    parts: [
      { key: 'cableado', code: '101', label: 'Puestos simples de datos Cat. 6 LSZH', qty: 56 },
      { key: 'cableado', code: '101', label: 'Puestos dobles de datos Cat. 6 LSZH', qty: 29 },
      { key: 'rack', code: '101', label: 'Racks murales de 15U' },
      { key: 'tablero', code: '108', label: 'Tableros eléctricos' },
    ],
    sourceRefs: ['auditoría viva: ficha 3085', 'src/data/sgi/fechas.json#3085', 'src/data/snapshots/antecedentes.json#3085', 'src/data/antecedentes_completos.js#11179'],
    imageKind: 'illustration',
  },
  {
    id: 3640,
    client: 'Cervecería y Maltería Quilmes',
    kicker: 'Industria · CCTV',
    title: 'Cámaras de seguridad para camarines y oficina de elaboración',
    introduction: 'En camarines y oficina de elaboración se colocaron cámaras de seguridad con UTP Cat. 6 interior y accesorios; las cámaras fueron provistas por Quilmes.',
    scope: [
      { label: 'Videovigilancia', description: 'Instalamos las cámaras provistas por Quilmes en camarines y en la oficina de elaboración.' },
      { label: 'Cableado y conexión', description: 'El trabajo incluyó el tendido de UTP Cat. 6 interior y los accesorios de conexión.' },
    ],
    evidence: [
      { value: '5', label: 'cámaras de seguridad' },
      { value: '150 m', label: 'UTP Cat. 6 interior · camarines' },
      { value: '150 m', label: 'UTP Cat. 6 interior · oficina de elaboración' },
    ],
    parts: [
      { key: 'camara', code: '102', label: 'Cámaras de seguridad', qty: 5 },
      { key: 'cableado', code: '101', label: '150 m UTP Cat. 6 interior · camarines' },
      { key: 'cableado', code: '101', label: '150 m UTP Cat. 6 interior · oficina de elaboración' },
    ],
    sourceRefs: ['auditoría viva: ficha 3640', 'src/data/sgi/fechas.json#3640', 'src/data/snapshots/antecedentes.json#3640', 'src/data/antecedentes_completos.js#10927'],
    imageKind: 'illustration',
  },
  {
    id: 3104,
    client: 'Aeropuertos Argentina 2000',
    kicker: 'Aeropuertos · control de acceso',
    title: 'Control de acceso para pañol y taller en el campo de vuelo',
    introduction: 'Instalamos y probamos el control de acceso al pañol y al taller del campo de vuelo, donde se resguardaban los activos de obra.',
    scope: [
      { label: 'Control perimetral', description: 'Montamos el sistema de acceso para el pañol y el taller donde se guardaban los activos de obra.' },
      { label: 'Pruebas de funcionamiento', description: 'El alcance incluyó las pruebas y el control del sistema instalado.' },
    ],
    evidence: [],
    parts: [
      { key: 'acceso', code: '102', label: 'Control de acceso perimetral a activos de obra' },
    ],
    sourceRefs: ['auditoría viva: ficha 3104', 'src/data/sgi/fechas.json#3104', 'src/data/snapshots/antecedentes.json#3104'],
    imageKind: 'illustration',
  },
  {
    id: 3140,
    client: 'Aeropuertos Argentina 2000',
    kicker: 'Aeropuertos · CCTV',
    title: 'CCTV para los mostradores de cobro del parking del aeropuerto',
    introduction: 'Para Aeropuertos Argentina 2000, instalamos y pusimos en marcha el sistema de videovigilancia de los mostradores de cobro del estacionamiento del aeropuerto de Mendoza.',
    scope: [
      { label: 'Videovigilancia en los puestos de cobro', description: 'La provisión, el montaje y la puesta en marcha cubrieron los mostradores del estacionamiento.' },
    ],
    evidence: [],
    parts: [
      { key: 'camara', code: '102', label: 'Sistema CCTV · mostradores de cobro del parking' },
    ],
    sourceRefs: ['auditoría viva: ficha 3140', 'src/data/sgi/fechas.json#3140', 'src/data/snapshots/antecedentes.json#3140', 'src/data/antecedentes_completos.js#11158'],
    imageKind: 'illustration',
  },
  {
    id: 3116,
    client: 'Luna Maya',
    kicker: 'Bodega · conectividad',
    title: 'Cableado de datos y punto de acceso para Bodega Sur de los Andes',
    introduction: 'En una suite de Bodega Sur de los Andes, el alcance une cableado de datos con provisión y configuración de un punto de acceso para Luna Maya.',
    enquiryQuestion: '¿En qué espacio necesitás Wi-Fi y hasta dónde llega hoy el cableado?',
    scope: [
      { label: 'Cableado de datos', description: 'El tendido de red corresponde a una suite de la bodega.' },
      { label: 'Acceso inalámbrico', description: 'El alcance incluye la provisión y configuración de un punto de acceso.' },
    ],
    evidence: [],
    parts: [
      { key: 'cableado', code: '101', label: 'Cableado de datos para una suite' },
      { key: 'ap', code: '101', label: 'Punto de acceso configurado' },
    ],
    sourceRefs: ['auditoría viva: ficha 3116', 'src/data/sgi/fechas.json#3116', 'src/data/snapshots/antecedentes.json#3116', 'src/data/antecedentes_completos.js#11162'],
    imageKind: 'illustration',
  },
];

export const PORTADA_CASOS_IDS: readonly number[] = [3588, 3144, 3126];

export const casoDestacadoDe = (id: number): CasoDestacado | undefined =>
  CASOS_DESTACADOS.find((caso) => caso.id === id);
