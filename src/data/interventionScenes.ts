import { catalogPresentationFor } from "./catalogCasePresentation";

export type InterventionContent = {
  kind: "peripherals" | "pipe-repair" | "flange-repair";
  kicker: string;
  title: string;
  description: string;
  accessible: string;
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
    steps: [
      ["Ubicar el tramo", "El recorrido permite identificar qué parte de la red requiere inspección."],
      ["Acercarse al punto", "El detalle de la unión ayuda a delimitar el lugar de la intervención."],
      ["Definir el alcance", "El punto identificado orienta la reparación y la revisión posterior."],
    ],
  },
  3490: {
    kind: "flange-repair",
    kicker: "Bridas de transformador · UM-3490",
    title: "Cada superficie cuenta en la unión.",
    description: "Una mirada al encuentro entre las piezas de una brida.",
    accessible:
      "Dos caras de una brida y una junta se presentan separadas y se aproximan sobre un mismo eje. El movimiento permite reconocer el plano de contacto.",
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
