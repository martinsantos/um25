import inventory from "./catalogCasePresentation.json";
import type { Parte } from "../components/proto/despiece";
import {
  operationsSceneForService,
  supportSceneForReviewedCase,
  softwareSceneForReviewedCase,
  webHosting,
  type OperationsContent,
} from "./operationsScenes";

export type CatalogMotion =
  | "inspection"
  | "replacement"
  | "product"
  | "call"
  | "phone-wiring"
  | "attendance"
  | "access"
  | "audio"
  | "energy"
  | "detection"
  | "capture"
  | "backup"
  | "light"
  | "distribution"
  | "coverage"
  | "network"
  | "notification";
export type CatalogAsset =
  | "phone-ip"
  | "phone-analog"
  | "intercom"
  | "access-reader"
  | "amplifier"
  | "ups"
  | "battery"
  | "fire-panel"
  | "detector"
  | "manual-call-point"
  | "camera"
  | "recorder"
  | "drive-v2"
  | "lighting"
  | "distribution"
  | "wifi"
  | "network-switch-v2"
  | "optical"
  | "network-termination"
  | "cctv-termination"
  | "rack"
  | "pbx"
  | "desktop"
  | "radio"
  | "server"
  | "field-tools"
  | "nurse-call"
  | "raised-floor"
  | "capacitor-bank"
  | "phone-power-supply"
  | "halogen-tripod"
  | "weatherproof-enclosure"
  | "optical-lc"
  | "optical-sc"
  | "fiber-drop";
type RecordPresentation = {
  identity: string;
  verifiedIdentities?: readonly string[];
  parts: Parte[];
  kind: CatalogMotion | OperationsContent["kind"] | "existing" | null;
  asset: CatalogAsset | null;
};
type Identity = { id: number; client: string; title: string; summary: string };
const normalize = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const reviewed = inventory as unknown as Record<string, RecordPresentation>;
/** An edited CMS record cannot inherit the equipment assigned to its previous scope. */
export function catalogPresentationFor(
  story: Identity,
): RecordPresentation | undefined {
  const entry = reviewed[String(story.id)];
  const identity = normalize(`${story.client}|${story.title}|${story.summary}`);
  if (!entry || (entry.identity !== identity && !entry.verifiedIdentities?.includes(identity)))
    return undefined;
  if (story.id === 3143 && normalize(story.summary) === "sfp monodomo tl sm311ls para premix s a") {
    return { ...entry, parts: [{ key: "fibra", code: "101", label: "Módulo óptico SFP" }], kind: null, asset: null };
  }
  return entry;
}
export type CatalogContent = {
  kind: CatalogMotion;
  asset: CatalogAsset;
  subject: string;
  title: string;
  kicker: string;
  steps: readonly (readonly [string, string])[];
  description?: string;
  caseDemo?: CatalogCaseDemo;
  enquiry?: { serviceCode: string; question: string };
};
const labels: Record<CatalogAsset, string> = {
  "phone-ip": "Teléfono IP",
  "phone-analog": "Teléfono analógico",
  intercom: "Portería IP",
  "access-reader": "Lectura de credenciales",
  amplifier: "Amplificación de audio",
  ups: "Alimentación ininterrumpida",
  battery: "Batería",
  "fire-panel": "Central de detección",
  detector: "Detector",
  "manual-call-point": "Pulsador manual de alarma",
  camera: "Cámara de seguridad",
  recorder: "Grabador de video",
  "drive-v2": "Discos de almacenamiento",
  lighting: "Luminaria",
  distribution: "Distribución eléctrica",
  wifi: "Punto de acceso",
  "network-switch-v2": "Switch de red",
  optical: "Conexión óptica",
  "network-termination": "Terminación de datos",
  "cctv-termination": "Terminación de CCTV",
  rack: "Rack de comunicaciones",
  pbx: "Central telefónica",
  desktop: "Puesto de trabajo",
  radio: "Radioenlace",
  server: "Servidor",
  "field-tools": "Diagnóstico de red",
  "nurse-call": "Llamado de enfermería",
  "raised-floor": "Piso técnico elevado",
  "capacitor-bank": "Banco de capacitores",
  "phone-power-supply": "Fuente para teléfono IP",
  "halogen-tripod": "Reflector halógeno con trípode",
  "weatherproof-enclosure": "Caja hermética para SDI",
  "optical-lc": "Conector óptico LC/PC",
  "optical-sc": "Conector óptico SC/UPC",
  "fiber-drop": "Cable de fibra óptica drop",
};
const explanations: Record<
  CatalogMotion,
  { title: string; steps: readonly (readonly [string, string])[] }
> = {
  inspection: {
    title: "El detalle también hace al sistema.",
    steps: [
      ["Conjunto", "Reconocer el equipo y sus conexiones."],
      ["Detalle", "Acercar la mirada al punto de intervención."],
      ["Relación", "Ubicar cada componente dentro del conjunto."],
    ],
  },
  replacement: {
    title: "La intervención, pieza por pieza.",
    steps: [
      ["Componente", "Identificar la pieza que se interviene."],
      ["Cambio", "Distinguir el elemento de su conjunto."],
      ["Conexión", "Reconocer su punto de integración."],
    ],
  },
  product: {
    title: "El equipo, más de cerca.",
    steps: [
      ["Formato", "Una vista del conjunto."],
      ["Construcción", "Materiales y disposición de los elementos."],
      ["Conexiones", "El detalle que vincula cada pieza."],
    ],
  },
  call: {
    title: "De una llamada a una conversación.",
    steps: [
      ["Llamada", "La señal inicia la comunicación."],
      ["Conexión", "El sistema vincula los extremos."],
      ["Voz", "El audio circula durante la conversación."],
    ],
  },
  "phone-wiring": {
    title: "Del tendido a la toma del interno.",
    steps: [
      ["Tendido", "El cableado fijo lleva la línea telefónica hasta el puesto."],
      ["Toma", "La toma mural es el punto donde termina el tendido fijo."],
      ["Puesto", "Un cordón corto conecta la toma con el teléfono."],
    ],
  },
  attendance: {
    title: "Identificar. Registrar. Consultar.",
    steps: [
      ["Identificación", "Una persona presenta su credencial."],
      ["Lectura", "El terminal reconoce la identificación."],
      ["Registro", "El evento se incorpora al control de asistencia."],
    ],
  },
  access: {
    title: "Cada acceso empieza por una identificación.",
    steps: [
      ["Credencial", "El lector recibe la identificación."],
      ["Validación", "El sistema consulta el permiso de acceso."],
      ["Resultado", "La respuesta habilita o rechaza el acceso."],
    ],
  },
  audio: {
    title: "La señal toma volumen.",
    steps: [
      ["Entrada", "El equipo recibe una señal de audio."],
      ["Amplificación", "La etapa de potencia eleva su nivel."],
      ["Salida", "La señal continúa hacia el sistema de sonido."],
    ],
  },
  energy: {
    title: "Energía disponible cuando hace falta.",
    steps: [
      ["Alimentación", "La instalación entrega energía al sistema."],
      ["Reserva", "La batería almacena energía."],
      ["Continuidad", "La reserva acompaña la alimentación de la carga."],
    ],
  },
  detection: {
    title: "Del detector al aviso en la central.",
    steps: [
      ["Detección", "En el ejemplo, el humo entra en la cámara óptica del detector."],
      ["Señal", "El detector comunica la alarma a la central."],
      ["Ubicación", "La zona indicada orienta al personal hacia el sector que debe revisar."],
    ],
  },
  capture: {
    title: "Cómo volver al instante registrado.",
    steps: [
      ["Captura", "La cámara obtiene la imagen."],
      ["Registro", "El sistema conserva el video según su configuración."],
      ["Consulta", "El operador vuelve a un instante del registro."],
    ],
  },
  backup: {
    title: "Cómo se recupera un archivo desde una copia.",
    steps: [
      ["Punto de restauración", "Se elige una copia anterior al incidente."],
      ["Recuperación", "Se restaura el archivo en un destino de prueba."],
      ["Verificación", "Se abre el archivo recuperado y se comprueba su contenido."],
    ],
  },
  light: {
    title: "La energía se convierte en luz.",
    steps: [
      ["Entrada", "La luminaria recibe alimentación."],
      ["Emisión", "Los LED convierten energía en luz."],
      ["Distribución", "La óptica dirige la iluminación."],
    ],
  },
  distribution: {
    title: "Cada circuito tiene su recorrido.",
    steps: [
      ["Entrada", "La alimentación llega al tablero."],
      ["Protección", "Los dispositivos protegen los circuitos."],
      ["Distribución", "Las salidas abastecen los distintos sectores."],
    ],
  },
  coverage: {
    title: "Conectividad a través del aire.",
    steps: [
      ["Equipo", "La interfaz se conecta a la red."],
      ["Radio", "El equipo emite y recibe señales."],
      ["Enlace", "La comunicación vincula ambos extremos."],
    ],
  },
  network: {
    title: "Cada dato sigue su destino.",
    steps: [
      ["Puerto", "Una conexión recibe el tráfico."],
      ["Conmutación", "El switch determina la salida."],
      ["Destino", "La comunicación continúa por el puerto correspondiente."],
    ],
  },
  notification: {
    title: "Un llamado que llega a quien lo atiende.",
    steps: [
      ["Solicitud", "El pulsador inicia el llamado."],
      ["Aviso", "El sistema comunica la solicitud."],
      ["Atención", "El aviso se presenta al personal de enfermería."],
    ],
  },
};
const specificDetails: Partial<
  Record<CatalogAsset, (typeof explanations)["product"]>
> = {
  "raised-floor": {
    title: "La infraestructura también va bajo el piso.",
    steps: [
      ["Superficie", "Las placas forman la superficie transitable."],
      ["Soporte", "Los pedestales sostienen el piso elevado."],
      ["Acceso", "Las placas permiten acceder al espacio inferior."],
    ],
  },
  "capacitor-bank": {
    title: "Compensación, componente a componente.",
    steps: [
      ["Capacitores", "El banco aporta compensación de energía reactiva."],
      ["Maniobra", "Los componentes de maniobra conectan las etapas."],
      ["Conjunto", "Gabinete y conexiones reúnen los componentes."],
    ],
  },
  "phone-power-supply": {
    title: "La alimentación también forma parte del enlace.",
    steps: [
      ["Entrada", "El adaptador recibe alimentación eléctrica."],
      ["Conversión", "La fuente entrega corriente continua al equipo."],
      ["Conector", "El cable vincula la fuente con el teléfono."],
    ],
  },
  "halogen-tripod": {
    title: "Luz de trabajo, con soporte propio.",
    steps: [
      ["Lámparas", "Las lámparas halógenas producen la luz."],
      ["Reflectores", "Cada cabezal permite orientar la iluminación."],
      ["Trípode", "La estructura sostiene ambos proyectores."],
    ],
  },
};
const callDetails: Partial<Record<CatalogAsset, (typeof explanations)["call"]>> = {
  pbx: {
    title: "Cómo la central dirige una llamada al interno.",
    steps: [
      ["Entrada", "La central recibe una llamada."],
      ["Destino", "Según la configuración, la central dirige la llamada a un interno."],
      ["Conversación", "Cuando el interno atiende, se establece la comunicación."],
    ],
  },
  intercom: {
    title: "Del ingreso al puesto que atiende.",
    steps: [
      ["Llamada", "La persona pulsa el botón en el ingreso."],
      ["Aviso", "La red lleva la llamada al puesto que atiende."],
      ["Respuesta", "Al atender, ambas partes pueden hablar por el portero."],
    ],
  },
};
const sipConnection = {
  kind: "call", asset: "pbx", caseDemo: "sip-trunk-call",
  title: "Una llamada a través de SIP.",
  steps: [
    ["Señalización", "La trama SIP lleva el aviso de llamada a la central."],
    ["Destino", "La central dirige la llamada al interno configurado."],
    ["Conversación", "Al atender el interno, comienza la conversación."],
  ],
} as const;
const monitoringCases = new Set([3093, 3095, 3137, 3177, 3180, 3212, 3340, 3414, 3514]);
const conduitCases = new Set([3235, 3295, 3407, 3527]);
const cameraMonitoring = {
  kind: "capture", asset: "camera",
  caseDemo: "camera-monitoring",
  title: "Del mosaico al detalle de una cámara.",
  description: "Desde el puesto se ven varias cámaras a la vez. En el ejemplo, el operador amplía el área de carga y vuelve al mosaico para seguir el ingreso y el pasillo.",
  steps: [],
} as const;
const alarmConduit = {
  kind: "detection", asset: "fire-panel",
  caseDemo: "alarm-conduit",
  title: "Cómo se encamina el tendido hasta una central.",
  steps: [
    ["Canalización", "El conducto define y protege el recorrido del tendido."],
    ["Trayecto", "El trazado acompaña el entorno hasta el punto de llegada."],
    ["Llegada", "La canalización permite que el tendido ingrese al gabinete de la central."],
  ],
} as const;

const rackRelocation = {
  kind: "inspection", asset: "rack", caseDemo: "rack-relocation",
  title: "Qué se verifica al volver a montar un rack.",
  steps: [
    ["Identificar", "Las referencias de los cables ayudan a reconocer cada conexión antes de desmontar."],
    ["Montar", "En el nuevo punto se comprueba la fijación del gabinete."],
    ["Reconectar", "Las referencias guían la reconexión y la comprobación de los enlaces."],
  ],
} as const;
const fiberDeployment = {
  kind: "inspection", asset: "optical", caseDemo: "fiber-deployment",
  subject: "Tendido de fibra óptica",
  title: "Cómo se encamina la fibra durante el tendido.",
  enquiry: { serviceCode: "101", question: "¿Qué puntos necesitás conectar con fibra y cómo es el recorrido entre ellos?" },
  steps: [
    ["Carrete", "El cable sale de forma controlada mientras se desenrolla."],
    ["Recorrido", "El tendido conserva curvas amplias para respetar el radio de curvatura del cable."],
    ["Canalización", "Cuando el trayecto usa un ducto, el cable se guía hacia su entrada."],
  ],
} as const;
const ftthDrop = {
  kind: "inspection", asset: "optical", caseDemo: "ftth-last-drop",
  subject: "Última milla FTTH",
  title: "El último tramo de fibra llega al punto de uso.",
  enquiry: { serviceCode: "101", question: "¿Desde qué punto de distribución sale la fibra y hasta qué inmueble tiene que llegar?" },
  steps: [
    ["Distribución", "El punto de distribución da salida al tramo que va hacia el destino."],
    ["Acometida", "La fibra de acometida recorre ese último tramo hasta el inmueble."],
    ["Terminación", "Al llegar, la fibra termina en un punto óptico accesible para la conexión."],
  ],
} as const;

const relocatedDataOutlet = {
  kind: "inspection", asset: "network-termination", caseDemo: "relocated-data-outlet",
  title: "Qué cambia al reubicar un puesto de datos.",
  steps: [
    ["Puesto anterior", "Se identifica la toma que atiende al puesto antes de la intervención."],
    ["Recorrido", "Se revisa por dónde llevar el cable hasta la nueva ubicación."],
    ["Puesto nuevo", "La conexión queda disponible donde se necesita el equipo."],
  ],
} as const;

const networkInspections = {
  optical: {
    kind: "inspection", asset: "optical", caseDemo: "optical-signal",
    title: "Una señal óptica une los dos extremos.",
    steps: [
      ["Transmisión", "El equipo de origen convierte la información en una señal óptica."],
      ["Fibra", "El cable transporta la señal luminosa por el enlace."],
      ["Recepción", "El equipo del otro extremo recibe la señal para entregar los datos."],
    ],
  },
  "network-termination": {
    kind: "inspection", asset: "network-termination", caseDemo: "wall-data",
    title: "Cómo llega la red al puesto de datos.",
    steps: [
      ["Cableado fijo", "El tendido conecta la red con el lugar donde se usa el equipo."],
      ["Toma de datos", "El cable termina en la toma que queda accesible en el puesto."],
      ["Equipo", "Un latiguillo conecta la toma con el dispositivo."],
    ],
  },
} as const;

const detectionInterventions = [
  {
    ids: new Set([3097, 3098, 3120, 3129, 3130, 3142, 3217, 3222, 3262, 3415]),
    kind: "inspection", asset: "fire-panel", caseDemo: "fire-maintenance",
    title: "Qué se observa en el mantenimiento de detección.",
    steps: [
      ["Estado", "La central reúne las indicaciones del sistema antes de la revisión."],
      ["Prueba", "Un estímulo controlado permite observar cómo se informa el aviso en la central."],
      ["Registro", "La indicación que se vio y las observaciones de la visita quedan anotadas."],
    ],
  },
  {
    ids: new Set([3114, 3134, 3136, 3193, 3424]),
    kind: "inspection", asset: "fire-panel", caseDemo: "fire-panel-repair",
    title: "Una reparación de central empieza por localizar la falla.",
    steps: [
      ["Falla", "La revisión parte del síntoma que presenta la central."],
      ["Diagnóstico", "Se acota qué parte del equipo requiere intervención."],
      ["Comprobación", "Después de intervenir, se vuelve a comprobar la respuesta de la central."],
    ],
  },
  {
    ids: new Set([3486, 3487, 3593]),
    kind: "inspection", asset: "detector", caseDemo: "smoke-detector-mount",
    title: "Cómo queda instalado un detector de humo.",
    steps: [
      ["Base", "La base fija el punto de detección al cielorraso."],
      ["Acople", "El detector encastra en su base y deja libres las entradas de aire."],
      ["Identificación", "El punto instalado se puede reconocer cuando se revisa el sistema."],
    ],
  },
] as const;

const cctvCabling = {
  kind: "inspection", asset: "cctv-termination", caseDemo: "cctv-cable-path",
  title: "Por dónde llega la conexión a una cámara.",
  steps: [
    ["Cámara", "La conexión sale del punto de montaje de la cámara."],
    ["Caja de paso", "La caja ordena y protege la unión con el tendido."],
    ["Tendido", "El cable continúa por el recorrido previsto para el sistema de video."],
  ],
} as const;

const cctvRecabling = {
  ...cctvCabling,
  kind: "replacement",
  title: "Qué se reemplaza al recablear una cámara.",
  steps: [
    ["Extremo", "Se identifica la cámara que corresponde al tramo a cambiar."],
    ["Recorrido", "El cable de recambio sigue un trazado protegido hasta la conexión."],
    ["Conexión", "Se vuelve a vincular la cámara con el tendido del sistema."],
  ],
} as const;

const cctvCameraChange = {
  kind: "replacement", asset: "camera", caseDemo: "cctv-camera-change",
  title: "Qué se revisa al reemplazar una cámara.",
  steps: [
    ["Soporte", "Se identifica el punto que ocupa la cámara anterior."],
    ["Recambio", "Se fija la cámara de reemplazo y se conecta al tendido previsto."],
    ["Encuadre", "La vista permite comprobar qué área queda cubierta por la cámara."],
  ],
} as const;

const cctvLiveCheck = {
  kind: "inspection", asset: "camera", caseDemo: "cctv-live-check",
  title: "La revisión de una cámara se completa en la imagen.",
  steps: [
    ["Señal", "El puesto permite observar si llega video desde la cámara."],
    ["Canal", "Se identifica la entrada que corresponde a la vista bajo revisión."],
    ["Imagen", "La vista de prueba permite comprobar si el video se puede observar."],
  ],
} as const;

const cameraInstallationExamples = [3070, 3113, 3122, 3359, 3505, 3639, 3650];
const cctvInstallation = {
  kind: "capture", asset: "camera", caseDemo: "camera-installation",
  title: "Cómo se incorpora una cámara al sistema.",
  steps: [
    ["Montaje", "El soporte fija la cámara en el punto previsto."],
    ["Conexión", "El tendido vincula la cámara con el sistema de video."],
    ["Encuadre", "La imagen permite revisar hacia dónde quedó orientado el equipo."],
  ],
} as const;

const cctvSystem = {
  ...cctvLiveCheck,
  kind: "capture",
  title: "De la cámara al puesto de visualización.",
  steps: [
    ["Imagen", "La cámara toma la vista de su zona."],
    ["Canal", "La entrada identifica la señal que llega al sistema de video."],
    ["Visualización", "El puesto permite consultar la imagen de la cámara."],
  ],
} as const;

const caseExamples = {
  3074: {
    kind: "inspection", asset: "optical", caseDemo: "optical-meter",
    title: "Cuánta potencia llega por la fibra.",
    description: "En este banco de prueba se guarda una referencia y se mide la potencia que llega por la fibra. La diferencia da la pérdida del enlace.",
    steps: [],
  },
  3088: {
    kind: "product", asset: "cctv-termination", caseDemo: "balun-bayoneta",
    subject: "Cableado de CCTV",
    title: "Cómo se conecta el balun de video.",
    description: "La obra incluyó el cableado de cinco cámaras y la provisión del adaptador. El detalle muestra la unión entre el par trenzado y la toma de video.",
    steps: [
      ["Par trenzado", "Los dos hilos del par se fijan en los bornes del balun."],
      ["Alineación", "Las ranuras del conector BNC se alinean con las guías de la toma."],
      ["Cierre", "Se inserta el conector y se gira el collar un cuarto de vuelta para trabarlo."],
    ],
  },
  3282: sipConnection,
  3577: {
    kind: "inspection", asset: "capacitor-bank", caseDemo: "capacitor-maintenance",
    title: "Revisión del banco de capacitores.",
    steps: [
      ["Etapas", "El tablero agrupa los capacitores en etapas."],
      ["Indicaciones", "El controlador indica el estado de cada etapa."],
      ["Registro", "Se anotan las observaciones por tablero."],
    ],
  },
  3591: {
    kind: "replacement", asset: "drive-v2", caseDemo: "dvr-disk-replacement",
    title: "Prueba del DVR tras el recambio.",
    steps: [
      ["Unidad", "El disco guarda las grabaciones del DVR."],
      ["Recambio", "El disco de recambio ocupa la bahía del grabador."],
      ["Comprobación", "Se comprueba que el DVR pueda guardar y abrir una grabación nueva."],
    ],
  },
  3351: cctvSystem,
  3364: cctvSystem,
  3470: cctvSystem,
  3511: {
    kind: "detection", asset: "fire-panel", caseDemo: "fire-valve-supervision",
    title: "Cómo se comunica el estado de una válvula.",
    steps: [
      ["Válvula", "La posición de la válvula es una condición que puede supervisarse."],
      ["Supervisión", "Un sensor de posición informa cuando cambia esa condición."],
      ["Central", "El sistema de detección recibe la señal y puede presentar el aviso."],
    ],
  },
  3115: cctvCabling,
  3117: cctvCabling,
  3263: cctvCabling,
  3269: cctvCabling,
  3358: cctvRecabling,
  3385: cctvRecabling,
  3287: cctvCameraChange,
  3597: cctvCameraChange,
  3278: cctvLiveCheck,
  3578: cctvLiveCheck,
  3350: { ...cameraMonitoring, kind: "inspection" },
  3631: {
    ...cameraMonitoring,
    title: "Un puesto para ver las cámaras del club.",
    description: "La provisión incluyó una computadora para visualizar las cámaras. La escena muestra cómo se pasa de varias vistas en vivo al detalle de una sola.",
  },
  3365: {
    kind: "replacement", asset: "recorder", caseDemo: "cctv-recorder-change",
    title: "Cómo se comprueban las entradas al reemplazar un DVR.",
    steps: [
      ["Entradas", "Se identifican las conexiones de video que llegan al grabador."],
      ["Grabador", "Las entradas se conectan al equipo de reemplazo."],
      ["Comprobación", "Se verifica que cada entrada muestre la vista que corresponde."],
    ],
  },
  3652: {
    kind: "inspection", asset: "amplifier", caseDemo: "amplifier-bench",
    title: "El diagnóstico sigue el recorrido del audio.",
    steps: [
      ["Entrada", "La revisión distingue si el problema está antes del amplificador."],
      ["Amplificación", "Se localiza la etapa del equipo que requiere diagnóstico."],
      ["Salida", "Después de la intervención se comprueba la respuesta de audio."],
    ],
  },
  3152: {
    kind: "inspection", asset: "pbx", caseDemo: "central-call",
    title: "Cómo se comprueba el recorrido de una llamada.",
    steps: [
      ["Entrada", "La comunicación llega a la central telefónica."],
      ["Interno", "La central dirige la llamada al interno indicado."],
      ["Respuesta", "Al atender se puede comprobar que la conversación queda establecida."],
    ],
  },
  3657: {
    kind: "inspection", asset: "wifi", caseDemo: "wifi-event-support", subject: "Soporte en sala",
    title: "Wi-Fi y soporte para un encuentro de 50 personas.",
    description: "El alcance incluyó un punto de acceso para el salón y una jornada de soporte durante el encuentro.",
    steps: [],
  },
  3375: {
    kind: "audio", asset: "amplifier", caseDemo: "pa-speaker",
    title: "La amplificación lleva el audio al salón.",
    steps: [
      ["Entrada", "El sistema recibe la señal de audio."],
      ["Amplificación", "El amplificador alimenta el sistema de parlantes."],
      ["Difusión", "El registro de la obra incluye seis parlantes para el salón."],
    ],
  },
  3086: rackRelocation,
  3228: rackRelocation,
  3127: fiberDeployment,
  3143: fiberDeployment,
  3400: relocatedDataOutlet,
  3403: ftthDrop,
  3606: ftthDrop,
  3609: relocatedDataOutlet,
  3211: {
    kind: "attendance", asset: "access-reader",
    caseDemo: "attendance-plant",
    title: "La marcación queda registrada.",
    steps: [
      ["Identificación", "La persona se identifica en el terminal de asistencia."],
      ["Marcación", "El sistema asocia la hora con la identificación recibida."],
      ["Registro", "La marcación queda disponible para consultar la asistencia."],
    ],
  },
  3318: {
    kind: "audio", asset: "amplifier",
    caseDemo: "remote-siren",
    title: "Del control al aviso sonoro.",
    steps: [
      ["Orden", "El control remoto inicia la orden de aviso."],
      ["Accionamiento", "El sistema recibe la orden y acciona la señal sonora."],
      ["Aviso", "El parlante emite el sonido en el área que cubre."],
    ],
  },
  3401: {
    kind: "notification", asset: "nurse-call",
    caseDemo: "nurse-station",
    title: "Qué ve enfermería cuando alguien llama.",
    description: "Al presionar el botón junto a la cama se enciende el testigo. En el puesto de enfermería aparece la habitación que llama. El visor del ejemplo indica la 04.",
    steps: [],
  },
  3430: {
    kind: "attendance", asset: "access-reader",
    caseDemo: "attendance-fingerprint",
    title: "De la lectura al registro de asistencia.",
    steps: [
      ["Identificación", "La persona utiliza el lector biométrico del terminal."],
      ["Lectura", "El equipo identifica a la persona según su configuración."],
      ["Marcación", "El sistema registra la hora para la consulta de asistencia."],
    ],
  },
  3069: {
    kind: "distribution", asset: "distribution",
    caseDemo: "data-center-power",
    title: "Cómo se distribuye la alimentación a la sala técnica.",
    steps: [
      ["Llegada", "La instalación recibe la alimentación para el centro de datos."],
      ["Tableros", "Los tableros reúnen las protecciones y las salidas por circuito."],
      ["Sala técnica", "La distribución lleva la energía a los equipos de la sala."],
    ],
  },
  3178: {
    kind: "detection", asset: "fire-panel",
    subject: "Energía y detección",
    caseDemo: "ups-y-zonas",
    title: "Cómo leer la UPS y la central de incendios.",
    description: "La obra de San Martín incluyó energía ininterrumpida y detección de incendios. En esta demostración, la UPS indica cuándo pasa a batería y la central señala qué zona está en alarma.",
    steps: [],
  },
  3205: {
    kind: "energy", asset: "ups",
    caseDemo: "fire-panel-backup",
    title: "La central sigue alimentada ante un corte.",
    steps: [
      ["Red eléctrica", "Durante el funcionamiento habitual, la UPS recibe alimentación de la red."],
      ["Respaldo", "Ante un corte, la UPS mantiene la salida con sus baterías."],
      ["Central de detección", "La central sigue alimentada durante la autonomía disponible."],
    ],
  },
  3213: {
    kind: "coverage", asset: "wifi",
    caseDemo: "wifi-event-kit",
    title: "¿Hay conexión desde el salón?",
    description: "La Cámara de Comercio de San Martín contrató el Wi‑Fi de Empretón 2022. En este ejemplo conectamos el punto de acceso y probamos desde una notebook si responde la puerta de enlace.",
    steps: [],
  },
  3422: {
    kind: "coverage", asset: "wifi",
    caseDemo: "wifi-event-hall",
    title: "Del punto de acceso a la mesa técnica.",
    description: "ULTIMA MILLA dio servicio de Wi‑Fi durante el evento de un cliente confidencial.",
    steps: [],
  },
  3482: {
    kind: "coverage", asset: "wifi",
    caseDemo: "wifi-worksite",
    title: "¿Hay conexión desde el puesto de trabajo?",
    description: "En este ejemplo, desde la casilla se mide la señal del punto de acceso de enfrente. Tres consultas a la puerta de enlace comprueban si la red local responde.",
    steps: [],
  },
  3592: {
    kind: "coverage", asset: "wifi",
    caseDemo: "wifi-office",
    title: "Del gabinete de red al Wi-Fi de la oficina.",
    description: "El trabajo para EQALQ reunió dos piezas de la instalación. El rack concentra las conexiones cableadas y el punto de acceso las extiende a los puestos inalámbricos.",
    steps: [],
  },
  3460: {
    kind: "network", asset: "network-switch-v2",
    caseDemo: "aerial-span",
    subject: "Cableado exterior",
    title: "Tres tendidos nuevos y un cuarto por evaluar.",
    description: "La Agrícola necesitaba extender la red por postes e incorporar un switch. Recuperar el cuarto tramo dependía del estado del cable existente.",
    steps: [],
  },
  3674: {
    kind: "light", asset: "lighting",
    caseDemo: "plant-light",
    title: "La iluminación llega al área de trabajo.",
    steps: [
      ["Luminaria", "El equipo emite luz desde su punto de montaje."],
      ["Área iluminada", "La altura y la orientación determinan cómo se reparte la luz en la planta."],
      ["Puesto", "La iluminación debe permitir distinguir el área de trabajo y de circulación."],
    ],
  },
} as const;
export type CatalogCaseDemo =
  | (typeof caseExamples)[keyof typeof caseExamples]["caseDemo"]
  | typeof cameraMonitoring.caseDemo
  | typeof alarmConduit.caseDemo
  | typeof cctvInstallation.caseDemo
  | (typeof detectionInterventions)[number]["caseDemo"]
  | (typeof networkInspections)[keyof typeof networkInspections]["caseDemo"];

export function catalogSceneForCase(
  story: Identity,
): CatalogContent | undefined {
  if (story.id === 3300) return undefined;
  const entry = catalogPresentationFor(story);
  if (!entry?.asset || !entry.kind || !(entry.kind in explanations))
    return undefined;
  const kind = entry.kind as CatalogMotion;
  const call = kind === "call" ? callDetails[entry.asset] : undefined;
  const subject = kind === "phone-wiring" ? "Cableado telefónico"
    : story.id === 3631 ? "Puesto de visualización"
    : monitoringCases.has(story.id) || story.id === 3350 ? "Monitoreo de video"
    : conduitCases.has(story.id) ? "Canalización de detección" : labels[entry.asset];
  const networkExample = kind === "inspection" &&
    (entry.asset === "optical" || entry.asset === "network-termination")
      ? networkInspections[entry.asset] : undefined;
  const candidate = monitoringCases.has(story.id) ? cameraMonitoring
    : conduitCases.has(story.id) ? alarmConduit
    : cameraInstallationExamples.includes(story.id) ? cctvInstallation
    : detectionInterventions.find(({ ids }) => ids.has(story.id))
      ?? caseExamples[story.id as keyof typeof caseExamples]
      ?? networkExample;
  const example = candidate?.kind === kind && candidate.asset === entry.asset
    ? { subject: "subject" in candidate ? candidate.subject : subject, caseDemo: candidate.caseDemo, title: candidate.title, steps: candidate.steps,
        description: "description" in candidate ? candidate.description : undefined,
        enquiry: "enquiry" in candidate ? candidate.enquiry : undefined } : undefined;
  return {
    kind,
    asset: entry.asset,
    subject,
    kicker: `${example?.subject ?? subject} · UM-${story.id}`,
    ...explanations[kind],
    ...specificDetails[entry.asset],
    ...call,
    ...example,
  };
}
/** General operation explanations are selected by reviewed scope, not the service category. */
export function catalogOperationsForCase(
  story: Identity,
): OperationsContent | undefined {
  const entry = catalogPresentationFor(story);
  if (!entry || entry.asset || !entry.kind) return undefined;
  if (entry.kind === "support") {
    const scene = supportSceneForReviewedCase(story.id);
    return scene && { ...scene, kicker: `${scene.kicker} · UM-${story.id}` };
  }
  const scene = entry.kind === "software" ? softwareSceneForReviewedCase(story.id)
    : entry.kind === "hosting" ? webHosting
    : entry.kind === "consulting" ? operationsSceneForService("106")
    : undefined;
  return scene && { ...scene, kicker: `${scene.kicker} · UM-${story.id}` };
}
