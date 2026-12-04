const urls = import.meta.glob<string>('../../media/initial-load/*.avif', {
  eager: true,
  import: 'default',
  query: '?url',
});

const photos: Record<string, string> = {
  '/images/editorial/umsa-sector-bodegas.webp': 'bodegas',
  '/images/editorial/umsa-sector-constructoras.webp': 'constructoras',
  '/images/editorial/umsa-sector-salud.webp': 'salud',
  '/images/antecedentes/generated/lote_002/3079-soporte-telefonia-municipal-v2-principal.webp': 'telefonia-3079',
  '/images/antecedentes/generated/lote_001/3068-implementacion-de-redes-de-datos-y-fibra-optica-aeropuertos-argentina-2000-principal.webp': 'aeropuerto-3068',
  '/images/photography/23614df493f377214960.webp': 'foto-3064',
  '/cine/media/cine-fachada-poster.avif': 'fachada',
};

export function initialAvifSrcset(image: string) {
  const name = photos[image.replace(/-(480|960)\.webp$/, '.webp')];
  if (!name) return undefined;
  const widths = name.endsWith('-3079') || name.endsWith('-3068') || name.endsWith('-3064')
    ? [320, 480, 720] : [480, 720, 960];
  return widths.flatMap(width => {
    const url = urls[`../../media/initial-load/${name}-${width}.avif`];
    return url ? [`${url} ${width}w`] : [];
  }).join(', ') || undefined;
}
