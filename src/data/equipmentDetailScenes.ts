import { catalogPresentationFor } from "./catalogCasePresentation";

export type EquipmentDetailContent = {
  kind: "cable-duct" | "videowall" | "barcode" | "siren";
  kicker: string;
  title: string;
  description: string;
  accessible: string;
  steps: readonly (readonly [string, string])[];
};

const scenes: Record<number, EquipmentDetailContent> = {
  3568: {
    kind: "siren",
    kicker: "Montaje de sirenas · UM-3568",
    title: "Avisos de emergencia en el campo de vuelo.",
    description:
      "Montamos sirenas en el campo de vuelo. La boca de la sirena orienta el sonido hacia el sector que debe recibir el aviso.",
    accessible:
      "Detalle de una sirena exterior. Tres ondas sucesivas se alejan de la boca de la sirena en la dirección del aviso.",
    steps: [],
  },
  3292: {
    kind: "siren",
    kicker: "Provisión de equipo · UM-3292",
    title: "Una sirena para el perímetro exterior.",
    description:
      "Proveímos una sirena para el perímetro. Al activarse, la bocina dirige el aviso sonoro hacia el espacio exterior.",
    accessible:
      "Sirena de exterior vista de costado. La animación muestra cómo se propaga el sonido desde la bocina.",
    steps: [],
  },
  3602: {
    kind: "cable-duct",
    kicker: "Canalización · UM-3602",
    title: "El recorrido empieza por su contención.",
    description:
      "Insumos de cable canal para la Municipalidad de General San Martín: una mirada a la base y la tapa que forman el conjunto.",
    accessible:
      "La tapa de un cable canal se separa de su base para mostrar el interior. Ambas piezas vuelven a aproximarse sobre el mismo recorrido.",
    steps: [
      ["Base", "El perfil contiene el recorrido del cableado."],
      ["Acceso", "La tapa separable permite llegar al interior."],
      ["Conjunto", "Base y tapa forman la canalización."],
    ],
  },
  3463: {
    kind: "videowall",
    kicker: "Videowall · UM-3463",
    title: "Un paisaje en cuatro pantallas.",
    description:
      "El videowall de Triunfo reúne cuatro televisores de 55 pulgadas. Cada uno muestra un cuadrante del paisaje. La línea de las montañas continúa de una pantalla a la siguiente.",
    accessible:
      "Cuatro televisores forman un rectángulo de dos filas. El paisaje se desplaza a través de las uniones y los marcos quedan fijos.",
    steps: [],
  },
  3667: {
    kind: "barcode",
    kicker: "Lectura de códigos · UM-3667",
    title: "De las barras a la información.",
    description:
      "El lector reconoce el patrón de un código y lo convierte en un dato para el equipo receptor.",
    accessible:
      "Un lector de códigos se muestra junto a una etiqueta. Una línea recorre las barras y la información leída aparece en un campo de entrada.",
    steps: [
      ["Patrón", "Las barras y los espacios representan información."],
      ["Lectura", "El lector reconoce y decodifica el patrón."],
      ["Dato", "El resultado pasa al equipo receptor."],
    ],
  },
};

/** Keep each device bound to the client and scope that were reviewed. */
export function equipmentDetailForCase(story: {
  id: number;
  client: string;
  title: string;
  summary: string;
}): EquipmentDetailContent | undefined {
  return catalogPresentationFor(story) ? scenes[story.id] : undefined;
}
