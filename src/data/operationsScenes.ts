export type OperationsKind =
  | "software"
  | "support"
  | "consulting"
  | "payments"
  | "workspace"
  | "hosting";
export type OperationsDemo =
  | "support-diagnostics" | "support-workstation" | "support-event"
  | "workflow-record" | "public-website" | "web-hosting" | "irrigation-records"
  | "irrigation-notice" | "sales-discount" | "environmental-trace" | "citizen-services";
export type OperationsContent = {
  kind: OperationsKind;
  demo?: OperationsDemo;
  kicker: string;
  title: string;
  description: string;
  accessible: string;
  steps: readonly (readonly [string, string])[];
};
const scenes: Partial<Record<string, OperationsContent>> = {
  "104": {
    kind: "software",
    demo: "workflow-record",
    kicker: "Software a medida",
    title: "Cómo se completa una operación en el sistema.",
    description:
      "La interfaz reúne los datos de la tarea. El sistema comprueba las reglas del proceso y devuelve un resultado que queda disponible para el trabajo.",
    accessible:
      "Una vista de ejemplo muestra la carga, la revisión y el registro de una operación.",
    steps: [
      ["Carga", "La persona ingresa los datos de la tarea."],
      ["Validación", "El sistema comprueba los datos y las reglas que correspondan."],
      ["Registro", "El resultado queda disponible en la aplicación."],
    ],
  },
  "105": {
    kind: "support",
    demo: "support-diagnostics",
    kicker: "Soporte 24/7",
    title: "Del aviso al diagnóstico, con seguimiento.",
    description:
      "El contexto del aviso orienta la revisión. Lo que se verifica y los pasos siguientes quedan registrados para continuar la atención.",
    accessible:
      "El puesto de atención muestra un aviso, destaca el servicio a revisar y deja la revisión asentada en el registro.",
    steps: [
      ["Aviso", "Se registra qué ocurre, desde cuándo y qué servicio está afectado."],
      ["Diagnóstico", "Se revisa el estado del servicio y se contrasta con lo reportado."],
      ["Seguimiento", "Quedan asentados lo que se verificó y el próximo paso."],
    ],
  },
  "106": {
    kind: "consulting",
    kicker: "Consultoría IT",
    title: "Medir antes de decidir.",
    description:
      "El relevamiento convierte el estado de una instalación en decisiones técnicas: qué conservar, qué corregir y cómo ordenar la próxima etapa.",
    accessible:
      "Un instrumento de medición acompaña un recorrido de relevamiento, análisis y definición de prioridades. El informe organiza los hallazgos de la instalación.",
    steps: [
      ["Relevar", "Registrar la infraestructura y sus condiciones."],
      ["Analizar", "Relacionar los hallazgos con la operación."],
      ["Priorizar", "Ordenar acciones y criterios de implementación."],
    ],
  },
};
export const operationsSceneForService = (code: string) => scenes[code];

const website: OperationsContent = {
  kind: "software",
  demo: "public-website",
  kicker: "Sitio web",
  title: "Del acceso a la información buscada.",
  description: "La navegación organiza los contenidos para que una persona pueda encontrar el tema que necesita.",
  accessible: "El navegador pasa de la portada al menú y de allí a una página de contenido.",
  steps: [
    ["Entrada", "La portada orienta sobre lo que ofrece el sitio."],
    ["Navegación", "El menú agrupa las secciones y permite elegir un tema."],
    ["Contenido", "La página presenta la información de la sección elegida."],
  ],
};

export const webHosting: OperationsContent = {
  kind: "hosting",
  demo: "web-hosting",
  kicker: "Alojamiento web",
  title: "Qué pasa cuando una página se abre.",
  description: "El navegador pide un recurso. El alojamiento atiende la solicitud y devuelve el contenido del sitio.",
  accessible: "La solicitud viaja desde el navegador al alojamiento y el contenido regresa al navegador.",
  steps: [
    ["Solicitud", "Al abrir una página, el navegador pide su contenido."],
    ["Alojamiento", "El servicio web atiende la solicitud."],
    ["Respuesta", "El contenido devuelto se muestra en el navegador."],
  ],
};

const irrigation: OperationsContent = {
  kind: "software",
  demo: "irrigation-records",
  kicker: "Gestión de riego",
  title: "La distribución queda organizada en el sistema.",
  description: "La aplicación reúne los datos de distribución para que se puedan registrar y consultar. La escena muestra la gestión de información.",
  accessible: "Una pantalla pasa del registro de una distribución a su consulta en el sistema.",
  steps: [
    ["Datos", "Se reúne la información necesaria para administrar la distribución."],
    ["Registro", "El sistema conserva la información de la distribución."],
    ["Consulta", "Los datos quedan disponibles para revisar la operación."],
  ],
};

const softwareCases: Partial<Record<number, OperationsContent>> = {
  3064: {
    kind: "software",
    demo: "environmental-trace",
    kicker: "Trazabilidad ambiental",
    title: "El historial permite seguir un registro.",
    description: "La trazabilidad vincula un registro con los cambios que se hacen sobre él y permite consultarlos después.",
    accessible: "El ejemplo muestra un registro, una actualización y su aparición en el historial.",
    steps: [
      ["Registro", "Se incorpora el dato que necesita seguimiento."],
      ["Actualización", "El cambio queda asociado al mismo registro."],
      ["Historial", "La secuencia se puede consultar después."],
    ],
  },
  3496: {
    kind: "software",
    demo: "citizen-services",
    kicker: "Plataforma de servicios y trámites",
    title: "Cómo se encuentra la información de un trámite.",
    description: "El ejemplo muestra cómo una plataforma organiza los servicios del organismo para llegar a la información de un trámite.",
    accessible: "En un puesto de atención, la pantalla muestra los servicios, la selección de un trámite y la consulta de requisitos.",
    steps: [
      ["Servicios", "La pantalla inicial reúne los servicios del organismo."],
      ["Selección", "La persona elige el trámite que necesita consultar."],
      ["Requisitos", "La vista reúne la información necesaria para continuar."],
    ],
  },
  3288: irrigation,
  3380: {
    kind: "software",
    demo: "sales-discount",
    kicker: "Descuentos configurables",
    title: "La regla de descuento actualiza el importe.",
    description: "Un módulo configurable aplica la regla que corresponde al importe. La secuencia usa montos de ejemplo.",
    accessible: "En el ejemplo, el importe de diez mil pasa a nueve mil al aplicar un descuento del diez por ciento.",
    steps: [
      ["Base", "El módulo toma el importe de partida."],
      ["Regla", "Se aplica el descuento configurado."],
      ["Importe", "El importe actualizado queda visible para usarlo en la operación."],
    ],
  },
  3547: {
    ...irrigation,
    demo: "irrigation-notice",
    title: "Del registro de riego al aviso por SMS.",
    description: "El antecedente incluye un módulo SMS. La escena sigue el paso desde la información de riego hasta el canal de aviso.",
    accessible: "El registro de riego se vincula con un módulo de aviso por SMS.",
    steps: [
      ["Registro", "La aplicación reúne la información de riego."],
      ["Aviso", "El módulo prepara la comunicación con los datos previstos."],
      ["Canal SMS", "La comunicación se encamina por el módulo de mensajes."],
    ],
  },
};

const websiteCases = new Set([3363, 3370, 3449, 3451, 3476, 3513, 3525, 3540]);

/** Only reviewed catalog identities reach this selection. */
export function softwareSceneForReviewedCase(id: number): OperationsContent | undefined {
  return softwareCases[id] ?? (websiteCases.has(id) ? website : operationsSceneForService("104"));
}

const supportWorkstation: OperationsContent = {
  kind: "support",
  demo: "support-workstation",
  kicker: "Soporte en el puesto",
  title: "Cómo se acota un problema en el puesto de trabajo.",
  description: "La primera revisión parte de la tarea que no se puede completar. El registro ayuda a seguir la consulta o derivarla con contexto.",
  accessible: "El portátil muestra una consulta, la comprobación de la tarea y el registro del hallazgo.",
  steps: [
    ["Consulta", "Se identifica la tarea que la persona necesita completar."],
    ["Comprobación", "Se reproduce el problema desde el puesto o el sistema."],
    ["Registro", "Se deja el hallazgo para resolver o derivar la consulta."],
  ],
};

const supportEvent: OperationsContent = {
  kind: "support",
  demo: "support-event",
  kicker: "Soporte IT en eventos",
  title: "Preparar el puesto y acompañar el evento.",
  description: "El soporte empieza con la puesta a punto. Durante el evento, el puesto técnico permite revisar lo que afecta la operación.",
  accessible: "La escena pasa de la preparación del puesto a la operación en sala y la atención técnica.",
  steps: [
    ["Preparación", "Se comprueba que los puestos estén listos para el uso previsto."],
    ["Operación", "El puesto técnico acompaña los momentos de mayor actividad."],
    ["Asistencia", "Si surge una consulta, se revisa el punto afectado."],
  ],
};

const eventSupportCases = new Set([3281, 3429, 3515]);
const workstationSupportCases = new Set([3125, 3489]);

/** A verified catalog identity is required before selecting support examples. */
export function supportSceneForReviewedCase(id: number): OperationsContent | undefined {
  if (eventSupportCases.has(id)) return supportEvent;
  if (workstationSupportCases.has(id)) return supportWorkstation;
  const scene = operationsSceneForService("105");
  return scene && { ...scene, kicker: "Soporte de infraestructura IT" };
}
const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Named, reviewed records only. A changed identity or scope disables the scene. */
export function operationsSceneForCase(story: {
  id: number;
  client: string;
  title: string;
  summary: string;
  serviceCodes: string[];
}): OperationsContent | undefined {
  const text = normalize(`${story.title} ${story.summary}`);
  if (
    story.id === 3529 &&
    normalize(story.client) === "cliente confidencial" &&
    story.serviceCodes.includes("104") &&
    /mercado pago/.test(text) &&
    /notas de pedido/.test(text)
  )
    return {
      kind: "payments",
      kicker: "Integración de pagos · UM-3529",
      title: "El pedido se comunica con el servicio de pago.",
      description:
        "La integración conecta el módulo de notas de pedido con la API de Mercado Pago. El recorrido distingue el pedido, la comunicación entre sistemas y la respuesta.",
      accessible:
        "Recorrido conceptual entre una nota de pedido y la API del servicio de pago. El pedido y el servicio de pago intercambian información.",
      steps: [
        ["Pedido", "Módulo de creación de notas de pedido."],
        ["API", "Integración con Mercado Pago."],
        ["Intercambio", "Comunicación entre ambos sistemas."],
      ],
    };
  if (
    story.id === 3128 &&
    normalize(story.client) === "eqalq s r l" &&
    story.serviceCodes.includes("105") &&
    /correo/.test(text) &&
    /carpetas/.test(text)
  )
    return {
      kind: "workspace",
      kicker: "Correo y colaboración · UM-3128",
      title: "Cada carpeta, con el acceso que corresponde.",
      description:
        "Una cuenta de correo y una estructura de carpetas personales y compartidas en Google Drive. Los permisos definen quién puede acceder a cada espacio.",
      accessible:
        "Una cuenta de correo acompaña dos espacios: personal y compartido. Un permiso se asocia a la carpeta compartida.",
      steps: [
        ["Cuenta", "Configuración de correo."],
        ["Estructura", "Carpetas personales y compartidas."],
        ["Acceso", "Organización de permisos."],
      ],
    };
  if (
    story.id === 3083 &&
    normalize(story.client) === "municipalidad guaymallen" &&
    story.serviceCodes.includes("105") &&
    /alojamiento/.test(text) &&
    /mantenimiento/.test(text)
  )
    return {
      ...webHosting,
      kicker: "Sitio web municipal · UM-3083",
      title: "El sitio, detrás de cada consulta.",
      description:
        "El antecedente registra alojamiento y mantenimiento de la página web municipal. El recorrido sitúa el servidor detrás de la consulta que realiza una persona al sitio.",
      accessible:
        "Una consulta llega al alojamiento web y la respuesta vuelve al navegador. El alojamiento atiende la solicitud del navegador.",
      steps: [
        ["Consulta", "Una persona accede al sitio web."],
        ["Alojamiento", "El servidor atiende la solicitud."],
        ["Mantenimiento", "El servicio acompaña la operación del sitio."],
      ],
    };
  return undefined;
}
