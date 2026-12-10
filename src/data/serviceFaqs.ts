// Preguntas frecuentes por servicio (101–108). Se muestran en la página del
// servicio y van, con el mismo texto, a sus datos estructurados.
//
// Regla: las respuestas sólo repiten lo que ya publica la ficha técnica del
// servicio (serviceSpecs) y la cobertura declarada del sitio. Sin precios,
// plazos ni datos de contacto.
export type ServiceFaq = { question: string; answer: string };

const COBERTURA = 'Trabajamos desde la sede de Guaymallén en toda la provincia y en el resto de Cuyo, con obras en San Juan y San Luis, y también en la Patagonia.';

export const SERVICE_FAQS: Readonly<Record<string, readonly ServiceFaq[]>> = {
  '101': [
    { question: '¿Hacen cableado estructurado y fibra óptica en Mendoza?', answer: `Instalamos cableado estructurado, fibra óptica, redes LAN/WAN y Wi-Fi corporativo para empresas y organismos de Mendoza. ${COBERTURA}` },
    { question: '¿Qué garantía tiene el cableado estructurado?', answer: 'Los materiales tienen 5 años de garantía. El cableado estructurado certificado cuenta con garantía extendida de 25 años.' },
    { question: '¿Qué documentación entregan al terminar una obra de red?', answer: 'Entregamos el reporte de certificación por canal medido con equipamiento Fluke, los planos conforme a obra con el rotulado, la memoria técnica y los protocolos de prueba, según el alcance contratado.' },
  ],
  '102': [
    { question: '¿Instalan cámaras de seguridad para empresas en Mendoza?', answer: `Instalamos cámaras de seguridad IP, control de accesos y alarmas de intrusión en empresas, edificios y organismos de Mendoza. ${COBERTURA}` },
    { question: '¿Qué equipos incluye un sistema de seguridad electrónica?', answer: 'Según el relevamiento del sitio, el sistema combina cámaras IP fijas, domo y PTZ, grabadores con almacenamiento, lectores biométricos y de tarjeta, paneles de alarma y sensores de movimiento.' },
    { question: '¿Ofrecen mantenimiento y monitoreo de las cámaras?', answer: 'El mantenimiento preventivo se programa con cada cliente. El monitoreo 24/7 está disponible según el contrato.' },
  ],
  '103': [
    { question: '¿Conectan sedes con radioenlaces en Mendoza?', answer: `Instalamos radioenlaces punto a punto entre sedes y sitios remotos, y los integramos con telefonía IP y enlaces de respaldo. ${COBERTURA}` },
    { question: '¿Cómo se comprueba que el enlace funciona?', answer: 'Cada enlace se entrega con su protocolo de prueba de voz, datos y video, el diagrama de enlaces con la numeración y el plan de contingencia.' },
    { question: '¿Tienen soporte para las comunicaciones instaladas?', answer: 'El soporte técnico especializado 24/7 se contrata con el servicio. La redundancia y la contingencia se definen para cada sitio.' },
  ],
  '104': [
    { question: '¿Desarrollan software a medida para empresas de Mendoza?', answer: 'Desarrollamos aplicaciones, portales e integraciones para empresas y organismos públicos de Mendoza, San Juan y San Luis, con un equipo propio y sede en Mendoza.' },
    { question: '¿De quién es el código fuente del sistema?', answer: 'El código fuente es propiedad del cliente. Entregamos el repositorio, la documentación técnica y el manual de operación, con capacitación para el equipo que lo usa.' },
    { question: '¿Pueden integrar el software con un ERP que ya está en uso?', answer: 'Integramos el desarrollo con ERP, bases de datos y otros sistemas existentes mediante API, y armamos tableros operativos con esos datos.' },
  ],
  '105': [
    { question: '¿Dan soporte IT a empresas en Mendoza?', answer: `Atendemos la infraestructura IT de empresas y organismos de Mendoza con mesa de ayuda, monitoreo, mantenimiento preventivo y respuesta en sitio. ${COBERTURA}` },
    { question: '¿La mesa de ayuda atiende las 24 horas?', answer: 'La guardia 24/7 depende del abono contratado. Los tiempos de respuesta y de resolución quedan definidos en el contrato.' },
    { question: '¿Qué informes recibe el cliente?', answer: 'Cada mes entregamos un informe de tickets, incidentes y tendencias. También mantenemos actualizados el inventario, la documentación de la infraestructura y el plan de mantenimiento preventivo.' },
  ],
  '106': [
    { question: '¿Hacen auditorías de infraestructura IT en Mendoza?', answer: `Relevamos en sitio redes, sistemas y riesgos de empresas y organismos de Mendoza. ${COBERTURA}` },
    { question: '¿Qué recibe el cliente al terminar una auditoría?', answer: 'Un informe con los hallazgos priorizados, la arquitectura propuesta con sus etapas y, si hace falta comprar o licitar, el pliego técnico o la especificación.' },
    { question: '¿Acompañan la implementación de lo que recomiendan?', answer: 'El seguimiento de la implementación se acuerda por contrato, sobre las etapas definidas en el informe.' },
  ],
  '107': [
    { question: '¿Instalan sistemas de detección de incendios en Mendoza?', answer: `Diseñamos, instalamos y mantenemos sistemas de detección y alarma de incendios en edificios, plantas industriales, bodegas, centros de salud y aeropuertos. ${COBERTURA}` },
    { question: '¿Con qué normas diseñan la detección de incendios?', answer: 'Diseñamos según NFPA 72 y las normas IRAM aplicables a cada obra. Cada lazo y cada dispositivo se entrega con su protocolo de prueba.' },
    { question: '¿Entregan la documentación para la habilitación?', answer: 'Entregamos la ingeniería con las normas aplicadas, los planos de dispositivos y lazos, y los protocolos de prueba con el registro para la habilitación. El mantenimiento periódico se programa después de la puesta en marcha.' },
  ],
  '108': [
    { question: '¿Instalan UPS y tableros para salas de servidores en Mendoza?', answer: `Diseñamos e instalamos tableros, UPS y puesta a tierra para salas de servidores, racks y equipos de comunicaciones en Mendoza. ${COBERTURA}` },
    { question: '¿Cómo se define la autonomía de la UPS?', answer: 'La autonomía de respaldo se dimensiona a partir de la carga crítica: los equipos que deben seguir encendidos durante un corte.' },
    { question: '¿Qué mediciones y planos entregan?', answer: 'Entregamos los planos unifilares y de tableros, el protocolo de medición de puesta a tierra y de calidad de energía, y un informe termográfico cuando corresponde.' },
  ],
};
