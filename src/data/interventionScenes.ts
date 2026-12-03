import { catalogPresentationFor } from "./catalogCasePresentation";

export type InterventionContent = {
  kind: "peripherals" | "pipe-repair" | "flange-repair";
  kicker: string;
  title: string;
  description: string;
  accessible: string;
  enquiry?: { serviceCode: "107" | "108"; question: string };
  steps: readonly (readonly [string, string])[];
};

const scenes: Record<number, InterventionContent> = {
  3604: {
    kind: "peripherals",
    kicker: "Captura y lectura · UM-3604",
    title: "De la imagen y el código al dato.",
    description:
      "Provisión de dos cámaras web y dos lectores de código de barras.",
    accessible:
      "Una cámara web captura imágenes. Un lector reconoce un código de barras y entrega su información al equipo.",
    steps: [
      ["Imagen", "La cámara convierte una imagen en señal."],
      ["Código", "El lector reconoce la información de las barras."],
      ["Entrada", "Los periféricos entregan datos al equipo."],
    ],
  },
  3229: {
    kind: "pipe-repair",
    kicker: "Red de incendio · UM-3229",
    title: "Del tramo de cañería al punto de intervención.",
    description:
      "Búsqueda y reparación de una pérdida en la red de incendio del Aeropuerto de Tucumán.",
    accessible:
      "Ejemplo ilustrado en dos vistas. La primera ubica una unión dentro del tramo de cañería. La segunda muestra de cerca la zona de contacto entre las piezas.",
    enquiry: { serviceCode: "107", question: "¿En qué tramo de la red aparece la pérdida y qué área debe seguir operativa?" },
    steps: [
      ["Ubicar el tramo", "El recorrido permite identificar qué parte de la red requiere inspección."],
      ["Acercarse al punto", "El detalle de la unión ayuda a delimitar el lugar de la intervención."],
      ["Definir el alcance", "El punto identificado orienta la reparación y la revisión posterior."],
    ],
  },
  3490: {
    kind: "flange-repair",
    kicker: "Bridas de transformador · UM-3490",
    title: "La unión de la brida, en contexto y en detalle.",
    description: "La obra documenta la reparación de bridas de transformador para Cervecería y Maltería Quilmes.",
    accessible:
      "Una vista ilustrativa ubica la brida en la conexión de un transformador. En el despiece, dos caras y una junta se aproximan sobre el mismo eje para mostrar el plano de contacto.",
    enquiry: { serviceCode: "108", question: "¿En qué transformador está la brida y qué problema observaste en la unión?" },
    steps: [
      ["Caras", "Las superficies enfrentadas forman la unión."],
      ["Contacto", "La junta ocupa el plano entre las piezas."],
      ["Alineación", "Los elementos comparten un mismo eje de cierre."],
    ],
  },
};

/** A new CMS identity must be reviewed before it can inherit this scene. */
export function interventionSceneForCase(story: {
  id: number;
  client: string;
  title: string;
  summary: string;
}): InterventionContent | undefined {
  return catalogPresentationFor(story) ? scenes[story.id] : undefined;
}
