export type ConnectionContent = {
  kind: "rack-detail" | "optical-detail";
  kicker: string;
  title: string;
  description: string;
  accessible: string;
  steps: readonly (readonly [string, string])[];
};
const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
/** Only these reviewed records; a changed source identity suppresses the scene. */
export function connectionSceneForCase(story: {
  id: number;
  client: string;
  title: string;
  summary: string;
  serviceCodes: string[];
}): ConnectionContent | undefined {
  const text = normalize(`${story.title} ${story.summary}`);
  if (!story.serviceCodes.includes("101")) return undefined;
  if (
    story.id === 3072 &&
    normalize(story.client) === "hospital a italo perrupato" &&
    /rack/.test(text) &&
    /patch panel/.test(text)
  )
    return {
      kind: "rack-detail",
      kicker: "Rack y patch panel · UM-3072",
      title: "Dónde termina cada cable de red.",
      description:
        "En el rack del Hospital Perrupato, el patch panel reúne los puntos de red. El cableado fijo termina en el panel. Desde el frente, un latiguillo permite cambiar la conexión al switch.",
      accessible:
        "Vista de conjunto de un rack y detalle ilustrativo del frente de un patch panel. Se distingue un puerto libre junto al latiguillo rojo conectado.",
      steps: [
        ["Rack", "Sostiene el panel y los equipos de red."],
        ["Puerto", "Cada toma del frente corresponde a una terminación de cableado."],
        ["Latiguillo", "Une ese punto con un puerto del switch."],
      ],
    };
  if (
    story.id === 3080 &&
    normalize(story.client) === "aeropuertos argentina 2000" &&
    /fibra optica/.test(text)
  )
    return {
      kind: "optical-detail",
      kicker: "Fibra óptica · UM-3080",
      title: "Acercarse al punto de conexión.",
      description:
        "La escena muestra una terminación óptica dúplex. Permite seguir los dos sentidos de la señal y ver cómo el frente ordena el cableado.",
      accessible:
        "Vista cercana de una terminación óptica. El detalle recorre el cable, el conector y el frente de conexiones, con curvas amplias en la fibra.",
      steps: [
        ["Cable", "La fibra llega hasta el punto de conexión."],
        ["Conector", "La unión alinea los extremos ópticos."],
        ["Terminación", "El frente organiza y protege las conexiones."],
      ],
    };
  return undefined;
}
