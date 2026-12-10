import { editorialImages } from './editorialImageSystem';

export interface SectorVisualSpec {
  slug: string;
  label: string;
  headline: string;
  summary: string;
  proof: string;
  cases?: string;
  image: string;
  imageAlt: string;
  services: string[];
  operatingNeed: string;
}

export const sectorVisualSystem: Record<string, SectorVisualSpec> = {
  'hoteleria-turismo': {
    slug: 'hoteleria-turismo',
    label: 'Hotelería y turismo',
    headline: 'Infraestructura para hoteles y casinos en operación',
    summary: 'Detección de incendios, redes y soporte para establecimientos que atienden huéspedes todos los días del año.',
    proof: 'Mantenimiento de detección en un casino y hotel desde 2019, centrales en hoteles de Mendoza y Tunuyán y cableado estructurado para un casino.',
    image: '/images/aprobadas-20261209/3396-1600.webp',
    imageAlt: 'Detector de humo en el cielorraso de una sala de juego de casino',
    services: ['Detección de incendios', 'Redes', 'Soporte 24/7'],
    operatingNeed: 'Las salas, los pasillos y las habitaciones siguen abiertos mientras se prueban y se mantienen los detectores.'
  },
  'comercio-retail': {
    slug: 'comercio-retail',
    label: 'Comercio y retail',
    headline: 'Infraestructura para sucursales y oficinas comerciales',
    summary: 'Redes, sistemas de venta, seguridad y soporte para comercios con varias sucursales y oficinas de atención al público.',
    proof: 'Red de datos y fibra para sucursales de un mayorista en Mendoza y San Juan, módulos del sistema de ventas de una cadena y portería, videowall y UPS para oficinas comerciales.',
    image: '/images/aprobadas-20261209/3099-1600.webp',
    imageAlt: 'Rack de red con fibra óptica en la trastienda de un mayorista',
    services: ['Redes', 'Software a medida', 'Seguridad electrónica'],
    operatingNeed: 'Cada sucursal nueva tiene que quedar conectada con la red de la empresa y con los puntos Wi-Fi del salón.'
  },
  aeropuertos: {
    slug: 'aeropuertos',
    label: 'Aeropuertos',
    headline: 'Infraestructura IT para operación aeroportuaria continua',
    summary: 'Redes, seguridad electrónica, comunicaciones y soporte para sitios donde la disponibilidad no admite improvisación.',
    proof: 'Operación 24/7, enlaces redundantes, control de acceso y trazabilidad de incidentes.',
    image: editorialImages.sectors.aeropuertos,
    imageAlt: 'Infraestructura de comunicaciones para operación aeroportuaria',
    services: ['Telecomunicaciones', 'Seguridad electrónica', 'Soporte 24/7'],
    operatingNeed: 'El personal necesita localizar qué detector dio la alarma y controlar quién ingresa al campo de vuelo.'
  },
  bodegas: {
    slug: 'bodegas',
    label: 'Bodegas',
    headline: 'Conectividad y control para producción vitivinícola',
    summary: 'Infraestructura preparada para plantas productivas, trazabilidad, monitoreo y continuidad en entornos industriales.',
    proof: 'Redes industriales, CCTV, sensores, automatización e integración de datos.',
    image: editorialImages.sectors.bodegas,
    imageAlt: 'Infraestructura tecnológica en planta productiva vitivinícola',
    services: ['Redes', 'Seguridad electrónica', 'Software a medida'],
    operatingNeed: 'Hay que atender a quien llega al portón y saber en qué punto de la nave se activó una alarma.'
  },
  gobiernosectorpublico: {
    slug: 'gobiernosectorpublico',
    label: 'Gobierno y sector público',
    headline: 'Plataformas tecnológicas para servicios públicos',
    summary: 'Redes, videovigilancia, software y soporte para organismos con escala, auditoría y continuidad institucional.',
    proof: 'Proyectos para municipios, organismos, edificios públicos y operaciones distribuidas.',
    image: editorialImages.sectors.gobiernosectorpublico,
    imageAlt: 'Centro técnico para infraestructura de gobierno y sector público',
    services: ['Redes', 'Telecomunicaciones', 'Software a medida'],
    operatingNeed: 'Las dependencias necesitan compartir datos y poder reconstruir qué pasó con un trámite.'
  },
  salud: {
    slug: 'salud',
    label: 'Salud',
    headline: 'Infraestructura estable para ámbitos clínicos',
    summary: 'Redes, seguridad, soporte y comunicaciones para edificios sanitarios que dependen de disponibilidad permanente.',
    proof: 'Cableado, CCTV, control de acceso, soporte y mantenimiento para entornos sensibles.',
    image: editorialImages.sectors.salud,
    imageAlt: 'Equipamiento de seguridad y conectividad para sector salud',
    services: ['Redes', 'Seguridad electrónica', 'Soporte 24/7'],
    operatingNeed: 'Hay que conectar los puestos de cada sala y permitir que el personal se comunique entre áreas de atención.'
  },
  constructoras: {
    slug: 'constructoras',
    label: 'Construcción',
    headline: 'Tecnología incorporada desde la obra',
    summary: 'Pre-cableado, energía, seguridad, redes y documentación para edificios preparados desde su etapa constructiva.',
    proof: 'Coordinación con obra civil, tableros, racks, canalizaciones y puesta en marcha.',
    image: editorialImages.sectors.constructoras,
    imageAlt: 'Infraestructura eléctrica y de datos en obra tecnológica',
    services: ['Eléctricos para IT', 'Redes', 'Detección de incendios'],
    operatingNeed: 'Antes de cerrar muros y cielorrasos hay que coordinar por dónde pasan los cables y cómo se prueba la portería de cada unidad.'
  },
  industria: {
    slug: 'industria',
    label: 'Industria',
    headline: 'Redes, control y soporte para plantas activas',
    summary: 'Soluciones IT/OT para ambientes productivos, con foco en robustez, mantenimiento y mínima interrupción.',
    proof: 'Cableado industrial, enlaces, CCTV, monitoreo y soporte operativo.',
    image: editorialImages.sectors.industria,
    imageAlt: 'Sistemas técnicos en planta industrial',
    services: ['Redes', 'Telecomunicaciones', 'Soporte 24/7'],
    operatingNeed: 'El puesto de red tiene que llegar adonde trabaja el equipo. Definimos el tendido según la ubicación de las máquinas y las áreas que necesitan comunicarse.'
  },
  mineria: {
    slug: 'mineria',
    label: 'Minería',
    headline: 'Comunicaciones para sitios remotos y exigentes',
    summary: 'Enlaces, seguridad perimetral, energía y soporte para operaciones con distancia, clima y continuidad como variables críticas.',
    proof: 'Radioenlaces, redes, soporte remoto, seguridad y evidencia técnica.',
    image: editorialImages.sectors.mineria,
    imageAlt: 'Equipamiento de soporte y comunicaciones para operación remota',
    services: ['Telecomunicaciones', 'Eléctricos para IT', 'Seguridad electrónica'],
    operatingNeed: 'Una base y un campamento alejados necesitan intercambiar datos. La distancia, la línea de vista y la alimentación condicionan el enlace.'
  },
  'seguridad-electronica': {
    slug: 'seguridad-electronica',
    label: 'Seguridad electrónica',
    headline: 'Control visual, acceso y perímetro con criterio operativo',
    summary: 'CCTV, accesos, intrusión y monitoreo para proteger activos físicos y continuidad del negocio.',
    proof: 'Arquitectura de cámaras, accesos, analítica, retención y soporte.',
    image: editorialImages.sectors['seguridad-electronica'],
    imageAlt: 'Sistema de CCTV y control para seguridad electrónica',
    services: ['Seguridad electrónica', 'Redes', 'Soporte 24/7'],
    operatingNeed: 'Ante un ingreso, el operador necesita saber qué acceso se usó y recuperar la grabación de ese momento.'
  },
  software: {
    slug: 'software',
    label: 'Software',
    headline: 'Sistemas propios conectados a la operación real',
    summary: 'Aplicaciones, APIs, tableros e integraciones que reducen tareas manuales y dejan evidencia de gestión.',
    proof: 'SGI, licitaciones, integraciones internas, automatización y soporte evolutivo.',
    image: editorialImages.sectors.software,
    imageAlt: 'Software operativo e integraciones para empresa',
    services: ['Software a medida', 'Consultoría IT', 'Soporte 24/7'],
    operatingNeed: 'Cuando un trámite pasa de un área a otra, quien lo recibe necesita ver en qué estado quedó y consultar su historial.'
  }
};

export const sectorVisualOrder = [
  'aeropuertos',
  'bodegas',
  'gobiernosectorpublico',
  'salud',
  'constructoras',
  'industria',
  'hoteleria-turismo',
  'comercio-retail',
  'mineria',
  'seguridad-electronica',
  'software'
];

export function getSectorVisualSpec(slug: string): SectorVisualSpec | undefined {
  return sectorVisualSystem[slug];
}
