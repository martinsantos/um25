import { sinTitulo } from './isoData';
import type { Caso } from './relato';
import { tituloObraArchivo } from './titulosArchivo';

export type ArchiveScope = {
  description: string;
  functions?: readonly string[];
  question?: string;
  evidence?: readonly { value: string; label: string }[];
};

// Edición de los registros identificados por el mismo ID en antecedentes_completos.js.
export const alcancesArchivo: Readonly<Partial<Record<number, ArchiveScope>>> = {
  10737: {
    question: '¿Qué edificios o áreas exteriores necesitan detección de incendios?',
    description: 'En la etapa IV de la remodelación, instalamos sistemas de detección de incendios en el estacionamiento y los edificios externos del aeropuerto.',
  },
  10740: {
    question: '¿Dónde van a trabajar los equipos de prensa y transmisión, y qué conexiones necesitan?',
    description: 'Diseñamos, instalamos y pusimos en servicio el cableado estructurado y la telefonía interna. Construimos el centro de datos donde se reunieron los sistemas del estadio y el CCTV de la Policía de Mendoza.',
    evidence: [{ value: '200', label: 'puestos de prensa' }, { value: '60', label: 'puestos de transmisión' }],
  },
  10742: {
    question: '¿Qué sitios necesitás conectar con fibra y qué distancia hay entre ellos?',
    description: 'Tendimos fibra óptica aérea para conectar la sede de la Municipalidad de San Martín con el Centro de Congresos y Exposiciones.',
    evidence: [{ value: '6,5 km', label: 'de fibra óptica aérea' }],
  },
  10762: {
    question: '¿Qué comunicaciones necesitás a bordo y cuántas unidades hay que equipar?',
    description: 'Montamos e instalamos los equipos de telecomunicaciones directamente a bordo de las locomotoras de EMEPA.',
    evidence: [{ value: '9', label: 'locomotoras equipadas' }],
  },
  10768: {
    question: '¿Qué áreas de cada planta necesitan voz o datos?',
    description: 'Desarrollamos la ingeniería de telecomunicaciones para la red de voz y datos de Tío Pujio, Leones y Candelarias, en Córdoba.',
    evidence: [{ value: '3', label: 'plantas compresoras de gas' }],
  },
  10770: {
    question: '¿Desde dónde llega la conexión y en qué puntos necesitás distribuirla?',
    description: 'Implementamos los enlaces de radio y la distribución de servicios para los puntos de conexión del proyecto Wi-Fi Mendoza.',
    evidence: [{ value: '40', label: 'puntos de distribución' }],
  },
  10771: {
    question: '¿Qué equipos o sistemas necesitás alojar en el centro de datos?',
    description: 'Proyectamos e implementamos el centro de datos en la bodega.',
  },
  10776: {
    question: '¿Qué edificios debe conectar la red del parque industrial?',
    description: 'Diseñamos la infraestructura de telecomunicaciones y el centro de datos del Parque PASIP, en Palmira, Mendoza.',
  },
  10778: {
    description: 'Reunimos los sitios de los ministerios y servicios provinciales en un portal único. La entrega incluyó capacitación a usuarios y mantenimiento.',
    functions: ['Buscador y directorio de contactos', 'API de trámites'],
    question: '¿Qué sitios, trámites y servicios necesitás reunir en el portal?',
  },
  10798: {
    question: '¿Qué oficinas vas a equipar y qué sistemas necesitás integrar?',
    description: 'Diseñamos e instalamos en las oficinas la red de datos, la telefonía, el control de acceso y la detección de incendios.',
  },
  10813: {
    description: 'Desarrollamos el software para documentar el recorrido de los alimentos y respaldar su certificación orgánica.',
    question: '¿Qué productos necesitás rastrear y en qué etapas del proceso?',
  },
  10817: {
    description: 'Desarrollamos el portal de la Suprema Corte de Mendoza e integramos un asistente de consultas con sus servicios web internos.',
    functions: ['Validación de usuarios', 'Certificación de documentos con sello de tiempo mediante blockchain'],
    question: '¿Qué documentos necesitás certificar y con qué sistemas debe integrarse el portal?',
  },
  11152: {
    description: 'PISPER necesitaba definir las instalaciones de la vivienda multifamiliar de Emilio Civit 75, en la ciudad de Mendoza. Preparamos la documentación de ingeniería para la construcción.',
    functions: ['Cableado estructurado', 'Portería y control de acceso', 'Videovigilancia'],
    question: '¿Qué instalaciones necesitás coordinar y en qué etapa está la obra?',
  },
};

export function archiveScopeFor(obra: Caso): ArchiveScope {
  return alcancesArchivo[obra.id] || {
    description: sinTitulo(obra.texto, tituloObraArchivo(obra), obra.cliente),
  };
}
