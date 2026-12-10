type ServiceSeo = { title: string; description: string };

// Títulos y descripciones con los términos que la gente escribe en Google
// (Search Console, 10/12/2026): el oficio y la plaza, «en Mendoza».
export const serviceDetailSeo: Readonly<Partial<Record<string, ServiceSeo>>> = {
  '101': {
    title: 'Cableado estructurado y fibra óptica en Mendoza | ULTIMA MILLA',
    description: 'Cableado estructurado y fibra óptica para empresas en Mendoza. Instalación, certificación por punto y documentación de obra según el alcance.',
  },
  '102': {
    title: 'Cámaras y sistemas de seguridad electrónica en Mendoza | ULTIMA MILLA',
    description: 'Instalamos cámaras de seguridad, control de accesos y alarmas para empresas en Mendoza y Cuyo. Entregamos el plano de cobertura y las pruebas de grabación.',
  },
  '103': {
    title: 'Radioenlaces y telefonía IP para empresas en Mendoza | ULTIMA MILLA',
    description: 'Conectamos sedes con radioenlaces y enlaces de datos desde Mendoza. Integramos telefonía IP y comunicaciones de respaldo según las condiciones de cada sitio.',
  },
  '104': {
    title: 'Desarrollo de software a medida en Mendoza | ULTIMA MILLA',
    description: 'Desarrollamos software a medida desde Mendoza: aplicaciones, integraciones con ERP y tableros. Automatizamos procesos sobre los datos de tu operación.',
  },
  '105': {
    title: 'Soporte IT 24/7 y mesa de ayuda en Mendoza | ULTIMA MILLA',
    description: 'Mesa de ayuda, monitoreo y mantenimiento de infraestructura IT para empresas de Mendoza y Cuyo. La guardia 24/7 y los tiempos de respuesta se fijan por abono.',
  },
  '106': {
    title: 'Consultoría IT y auditoría de redes en Mendoza | ULTIMA MILLA',
    description: 'Relevamos redes, sistemas y riesgos de empresas y organismos desde Mendoza. Entregamos hallazgos priorizados y etapas de renovación o migración.',
  },
  '107': {
    title: 'Sistemas de detección de incendios en Mendoza | ULTIMA MILLA',
    description: 'Diseñamos, instalamos y mantenemos sistemas de detección de incendios en Mendoza y Cuyo. Definimos sensores, centrales y pruebas según el riesgo de cada sector.',
  },
  '108': {
    title: 'UPS, tableros y respaldo eléctrico IT en Mendoza | ULTIMA MILLA',
    description: 'Diseñamos e instalamos tableros, UPS y puesta a tierra para infraestructura IT en Mendoza y Cuyo. Calculamos la autonomía según la carga de los equipos.',
  },
};
