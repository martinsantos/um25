import { publicCaseFor } from "../components/proto/casePresentation";

export type TechnicalKind = "network" | "radio" | "fire" | "cabling";
export type TechnicalContent = {
  kind: TechnicalKind;
  kicker: string;
  title: string;
  description: string;
  visual: "switch" | "odf" | "health-cabling" | "airfield-fire" | "alignment"
    | "mining-link" | "fire-zone";
  steps: readonly (readonly [string, string])[];
};
const network: TechnicalContent = {
  kind: "network",
  visual: "switch",
  kicker: "Redes",
  title: "Cada conexión tiene un recorrido",
  description:
    "El switch recibe los datos de los puestos y los envía por el enlace de fibra hacia el resto de la red.",
  steps: [
    ["Entrada", "Los puestos llegan a los puertos de acceso."],
    ["Conmutación", "El switch dirige cada comunicación."],
    ["Enlace", "La fibra conecta con el resto de la red."],
  ],
};
const radio: TechnicalContent = {
  kind: "radio",
  visual: "alignment",
  kicker: "Telecomunicaciones",
  title: "Dos sedes. Una comunicación.",
  description:
    "Un radioenlace conecta las redes de ambos sitios. La alineación, la visibilidad entre antenas y las condiciones del enlace se verifican en campo.",
  steps: [
    ["Línea de vista", "Se comprueba el despeje entre los dos extremos."],
    ["Ajuste", "Se orienta el soporte mientras se mide la señal recibida."],
    ["Validación", "Se verifica el margen del enlace y que el intercambio sea estable en ambos sentidos."],
  ],
};
const fire: TechnicalContent = {
  kind: "fire",
  visual: "fire-zone",
  kicker: "Detección de incendios",
  title: "Detectar. Ubicar. Dar aviso.",
  description:
    "El detector reconoce un evento y lo comunica a la central. La ubicación identificada permite poner en marcha la respuesta prevista para la instalación.",
  steps: [
    ["Detección", "El detector reconoce el evento."],
    ["Ubicación", "La central señala el punto o la zona de origen, según cómo esté configurado el sistema."],
    ["Aviso", "El evento queda disponible para la respuesta."],
  ],
};
const services: Partial<Record<string, TechnicalContent>> = {
  "101": network,
  "103": radio,
  "107": fire,
};
const miningRadio: TechnicalContent = {
  ...radio,
  title: "Radioenlace entre la base y el campamento",
  visual: "mining-link",
  description: "Para evaluar un enlace se relevan la distancia y la visibilidad entre los dos sitios.",
  steps: [
    ["Relevamiento", "Se verifica la línea de vista entre los dos sitios."],
    ["Solicitud", "La base envía datos a la red del campamento."],
    ["Respuesta", "Los datos del campamento regresan a la base."],
  ],
};
export const technicalSceneForService = (code: string, sector?: string) =>
  code === "103" && sector === "mineria" ? miningRadio : services[code];

/** Only reviewed identities and recorded scope get a project-specific scene. */
export function technicalSceneForCase(story: {
  id: number;
  client: string;
  title: string;
  summary: string;
  serviceCodes: string[];
}): TechnicalContent | undefined {
  const detail = publicCaseFor(story);
  if (!detail) return undefined;
  if (story.id === 3126 && story.serviceCodes.includes("107"))
    return {
      ...fire,
      visual: "airfield-fire",
      kicker: "Detección · balizamiento aeroportuario",
      title: "Del detector a la central",
      description:
        "El proyecto incluye detectores, centrales y placas de red para el balizamiento principal, norte, sur y Mantenimiento Central.",
      steps: [
        ["Detector", "El detector comunica un evento a la central."],
        ["Central", "La central identifica el punto que generó el aviso."],
        ["Red del sistema", "Las placas de red conectan los equipos del sistema de detección."],
      ],
    };
  if (![3099, 3144].includes(story.id) || !story.serviceCodes.includes("101"))
    return undefined;
  const yaguar = story.id === 3099;
  return {
    kind: "cabling",
    visual: yaguar ? "odf" : "health-cabling",
    kicker: "Cableado estructurado",
    title: yaguar
      ? "Del puesto al distribuidor óptico"
      : "Datos y telefonía, con un recorrido ordenado",
    description: yaguar
      ? "Los puestos Cat. 6 llegan al rack. El ODF organiza las terminaciones de la fibra monomodo entre racks."
      : "El cableado de los puestos se concentra en racks murales. La fibra monomodo completa el alcance de la infraestructura del edificio.",
    steps: [
      [
        "Puestos",
        yaguar
          ? "16 puestos Cat. 6: 6 estándar y 10 para AP."
          : "43 puestos de datos y 18 de telefonía.",
      ],
      [
        "Concentración",
        yaguar
          ? "Rack mural de 12U y cañería secundaria."
          : "Cuatro racks murales de 9U.",
      ],
      [
        "Fibra",
        yaguar
          ? "ODF, fusiones y fibra monomodo de 12 hilos."
          : "Tendido de cuatro fibras monomodo.",
      ],
    ],
  };
}
