// Imágenes que rotan en la apertura de la portada: una al azar por visita.
// El texto ocupa la mitad derecha en escritorio y la parte baja en celular,
// así que cada imagen declara qué zona debe quedar a la vista.
export type PortadaCover = {
  slug: string;
  alt: string;
  /** object-position en escritorio, en celular apaisado y en celular. */
  position: string;
  positionNarrow: string;
  /** El sujeto está a la derecha, donde va el título: en escritorio la imagen se espeja
   *  para que el foco quede en la mitad izquierda, libre de texto. En celular, sin cambio. */
  mirror?: boolean;
};

export const PORTADA_COVERS: readonly PortadaCover[] = [
  { slug: 'noc', alt: 'Operadores frente a un muro de pantallas de monitoreo, con un rack cableado en primer plano.', position: '50% 40%', positionNarrow: '82% top', mirror: true },
  { slug: 'termografia', alt: 'Manos con guantes sostienen una cámara termográfica frente a un transformador de una planta.', position: '50% 72%', positionNarrow: '12% top' },
  { slug: 'planta-luz', alt: 'Nave industrial con tableros y bandejas de cables, atravesada por la luz de la mañana.', position: '50% 60%', positionNarrow: '20% top', mirror: true },
  { slug: 'accesos', alt: 'Cámaras de seguridad en el acceso de un edificio, con la ciudad de Mendoza y la cordillera al atardecer.', position: '50% 40%', positionNarrow: '45% top', mirror: true },
];

export const portadaCoverSources = (slug: string) => {
  const base = `/images/portada/${slug}`;
  return {
    large: `${base}-1440.webp`, small: `${base}-800.webp`, smallMedia: '(max-width: 440px)',
    srcset: `${base}-800.webp 800w, ${base}-1440.webp 1440w`,
    avifSmall: `${base}-800.avif`, avifLarge: `${base}-1440.avif`,
    avifSrcset: `${base}-800.avif 800w, ${base}-1440.avif 1440w`,
  };
};
