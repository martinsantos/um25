import inventory from "./catalogCasePresentation.json";
import type { Parte } from "../components/proto/despiece";
import {
  operationsSceneForService,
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
  | "halogen-tripod";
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
  return entry &&
    (entry.identity === identity ||
      entry.verifiedIdentities?.includes(identity))
    ? entry
    : undefined;
}
export type CatalogContent = {
  kind: CatalogMotion;
  asset: CatalogAsset;
  subject: string;
  title: string;
  kicker: string;
  steps: readonly (readonly [string, string])[];
  caseDemo?: CatalogCaseDemo;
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
    title: "Una señal que llega al punto de control.",
    steps: [
      ["Detección", "Un dispositivo reconoce una condición."],
      ["Comunicación", "La señal llega al sistema de detección."],
      ["Indicación", "La central identifica el evento."],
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
  title: "De la trama SIP al interno.",
  steps: [
    ["Trama SIP", "La trama conecta el servicio telefónico con la central del hospital."],
    ["Central", "La central recibe la llamada y la dirige al interno configurado."],
    ["Interno", "Cuando el interno atiende, se establece la conversación."],
  ],
} as const;
const caseExamples = {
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
    title: "El llamado llega al puesto de enfermería.",
    steps: [
      ["Habitación", "La persona solicita asistencia desde el pulsador."],
      ["Aviso", "El sistema comunica el llamado al puesto de enfermería."],
      ["Ubicación", "El puesto puede identificar desde dónde se solicitó asistencia."],
    ],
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
    title: "Una red para el evento.",
    steps: [
      ["Llegada", "El tendido lleva la red hasta el punto de acceso."],
      ["Acceso", "El equipo habilita la conexión inalámbrica en el salón."],
      ["Uso", "Los dispositivos del evento pueden conectarse desde el área cubierta."],
    ],
  },
  3422: {
    kind: "coverage", asset: "wifi",
    caseDemo: "wifi-event-hall",
    title: "Cómo llega el Wi‑Fi al salón.",
    steps: [
      ["Punto de acceso", "El equipo vincula la red cableada con el área del evento."],
      ["Cobertura", "La ubicación del equipo y los obstáculos influyen en dónde llega la señal."],
      ["Conexión", "Los dispositivos dentro del área cubierta intercambian datos con el punto de acceso."],
    ],
  },
  3482: {
    kind: "coverage", asset: "wifi",
    caseDemo: "wifi-worksite",
    title: "La red llega a los obradores.",
    steps: [
      ["Instalación", "El punto de acceso se monta en una posición desde la que puede cubrir el área de trabajo."],
      ["Cobertura", "El equipo emite y recibe señales en el área que alcanza."],
      ["Puesto de trabajo", "Dentro de esa área, los dispositivos del obrador pueden conectarse a la red."],
    ],
  },
  3592: {
    kind: "coverage", asset: "wifi",
    caseDemo: "wifi-office",
    title: "Del rack al punto de acceso.",
    steps: [
      ["Rack", "El rack reúne los equipos y las conexiones cableadas."],
      ["Punto de acceso", "Un tramo de red une el punto de acceso con la distribución cableada."],
      ["Puesto", "El punto de acceso permite que los equipos cercanos se conecten por Wi‑Fi."],
    ],
  },
  3460: {
    kind: "network", asset: "network-switch-v2",
    caseDemo: "switch-ports",
    title: "Cómo el switch dirige los datos al puerto correcto.",
    steps: [
      ["Entrada", "Una trama de Ethernet llega por un puerto."],
      ["Conmutación", "El equipo consulta qué puerto corresponde a la dirección de destino conocida."],
      ["Salida", "El switch envía la trama por el puerto elegido."],
    ],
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
export type CatalogCaseDemo = (typeof caseExamples)[keyof typeof caseExamples]["caseDemo"];

export function catalogSceneForCase(
  story: Identity,
): CatalogContent | undefined {
  if (story.id === 3300) return undefined;
  const entry = catalogPresentationFor(story);
  if (!entry?.asset || !entry.kind || !(entry.kind in explanations))
    return undefined;
  const kind = entry.kind as CatalogMotion;
  const call = kind === "call"
    ? story.id === 3282 && entry.asset === "pbx" ? sipConnection : callDetails[entry.asset]
    : undefined;
  const subject = kind === "phone-wiring" ? "Cableado telefónico" : labels[entry.asset];
  const candidate = caseExamples[story.id as keyof typeof caseExamples];
  const example = candidate?.kind === kind && candidate.asset === entry.asset
    ? { caseDemo: candidate.caseDemo, title: candidate.title, steps: candidate.steps } : undefined;
  return {
    kind,
    asset: entry.asset,
    subject,
    kicker: `${subject} · UM-${story.id}`,
    ...explanations[kind],
    ...call,
    ...example,
    ...specificDetails[entry.asset],
  };
}
/** General operation explanations are selected by reviewed scope, not the service category. */
export function catalogOperationsForCase(
  story: Identity,
): OperationsContent | undefined {
  const entry = catalogPresentationFor(story);
  if (!entry || entry.asset || !entry.kind) return undefined;
  const map: Partial<Record<string, string>> = {
    software: "104",
    support: "105",
    consulting: "106",
  };
  const code = map[entry.kind];
  if (code) {
    const c = operationsSceneForService(code);
    return c ? { ...c, kicker: `${c.kicker} · UM-${story.id}` } : undefined;
  }
  if (entry.kind === "hosting")
    return {
      kind: "hosting",
      kicker: `Alojamiento web · UM-${story.id}`,
      title: "La consulta llega al servidor.",
      description:
        "El alojamiento conecta la consulta de una persona con los recursos del sitio web.",
      accessible:
        "Una consulta llega al servidor y la respuesta vuelve al navegador.",
      steps: [
        ["Consulta", "El navegador solicita un recurso."],
        ["Alojamiento", "El servidor atiende la solicitud."],
        ["Respuesta", "El recurso vuelve al navegador."],
      ],
    };
  return undefined;
}
