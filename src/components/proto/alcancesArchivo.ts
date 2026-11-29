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
    description: 'En la etapa IV de la remodelación, instalamos sistemas de detección de incendios en el estacionamiento y los edificios externos del aeropuerto.',
  },
  10740: {
    description: 'Diseñamos, instalamos y pusimos en servicio el cableado estructurado y la telefonía interna. Construimos el centro de datos donde se reunieron los sistemas del estadio y el CCTV de la Policía de Mendoza.',
    evidence: [{ value: '200', label: 'puestos de prensa' }, { value: '60', label: 'puestos de transmisión' }],
  },
  10742: {
    description: 'Tendimos fibra óptica aérea para conectar la sede de la Municipalidad de San Martín con el Centro de Congresos y Exposiciones.',
    evidence: [{ value: '6,5 km', label: 'de fibra óptica aérea' }],
  },
  10762: {
    description: 'Montamos e instalamos los equipos de telecomunicaciones directamente a bordo de las locomotoras de EMEPA.',
    evidence: [{ value: '9', label: 'locomotoras equipadas' }],
  },
  10768: {
    description: 'Desarrollamos la ingeniería de telecomunicaciones para la red de voz y datos de Tío Pujio, Leones y Candelarias, en Córdoba.',
    evidence: [{ value: '3', label: 'plantas compresoras de gas' }],
  },
  10770: {
    description: 'Implementamos los enlaces de radio y la distribución de servicios para los puntos de conexión del proyecto Wi-Fi Mendoza.',
    evidence: [{ value: '40', label: 'puntos de distribución' }],
  },
  10771: {
    description: 'Proyectamos e implementamos el centro de datos en la bodega.',
  },
  10776: {
    description: 'Diseñamos la infraestructura de telecomunicaciones y el centro de datos del Parque PASIP, en Palmira, Mendoza.',
  },
  10778: {
    description: 'Reunimos los sitios de los ministerios y servicios provinciales en un portal único. La entrega incluyó capacitación a usuarios y mantenimiento.',
    functions: ['Buscador y directorio de contactos', 'API de trámites'],
    question: '¿Qué sitios, trámites y servicios necesitás reunir en el portal?',
  },
  10798: {
    description: 'Diseñamos e instalamos en las oficinas la red de datos, la telefonía, el control de acceso y la detección de incendios.',
  },
  10813: {
    description: 'Desarrollamos un sistema para respaldar el proceso de certificación orgánica de la bodega.',
    functions: ['Registro de trazabilidad de alimentos'],
    question: '¿Qué productos necesitás rastrear y en qué etapas del proceso?',
  },
  10817: {
    description: 'Integramos un asistente de consultas con los servicios web internos de la Suprema Corte.',
    functions: ['Validación de usuarios', 'Certificación de documentos con sello de tiempo mediante blockchain'],
    question: '¿Qué documentos necesitás certificar y con qué sistemas debe integrarse el portal?',
  },
};

export function archiveScopeFor(obra: Caso): ArchiveScope {
  return alcancesArchivo[obra.id] || {
    description: sinTitulo(obra.texto, tituloObraArchivo(obra), obra.cliente),
  };
}
