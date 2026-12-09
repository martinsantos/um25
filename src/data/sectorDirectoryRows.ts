// Las dos especialidades reúnen obras de varias actividades en el archivo.
export function isSectorSpecialty(slug: string) {
  return slug === 'seguridad-electronica' || slug === 'software';
}

export function sectorChoiceGroups<T>(items: readonly T[], slugOf: (item: T) => string) {
  const activities: T[] = [], specialties: T[] = [], unclassified: T[] = [];
  for (const item of items) {
    const slug = slugOf(item);
    if (slug === 'sin-clasificar') unclassified.push(item);
    else if (isSectorSpecialty(slug)) specialties.push(item);
    else activities.push(item);
  }
  return [
    { label: 'Por actividad', items: activities },
    { label: 'Especialidades', items: specialties },
    { label: 'Otros registros', items: unclassified },
  ].filter(group => group.items.length);
}

// Datos públicos para navegación, filtros y escenas.
export const SECTOR_ROWS = [
  { slug: 'aeropuertos', name: 'Aeropuertos', text: 'Accesos de campo de vuelo y detección de incendios', scene: 'aeropuerto' },
  { slug: 'bodegas', name: 'Bodegas', text: 'Portería IP y detección de incendios', scene: 'bodega' },
  { slug: 'constructoras', name: 'Constructoras', text: 'Portería y cámaras para edificios', scene: 'fachada' },
  { slug: 'gobiernosectorpublico', name: 'Gobierno y Sector Público', text: 'Trazabilidad ambiental y sitios municipales', scene: 'fachada' },
  { slug: 'industria', name: 'Industria', text: 'Radioenlaces entre sitios y cableado de cámaras', scene: 'planta' },
  { slug: 'mineria', name: 'Minería', text: 'Conectividad entre base y campamento', scene: 'planta' },
  { slug: 'salud', name: 'Salud', text: 'Cableado de datos y tableros en hospitales', scene: 'hospital' },
  { slug: 'hoteleria-turismo', name: 'Hotelería y turismo', text: 'Detección de incendios y redes en hoteles y casinos', scene: 'fachada' },
  { slug: 'comercio-retail', name: 'Comercio y retail', text: 'Redes de sucursales y oficinas comerciales', scene: 'fachada' },
  { slug: 'seguridad-electronica', name: 'Seguridad Electrónica', text: 'Cámaras IP y control de accesos', scene: 'aeropuerto' },
  { slug: 'software', name: 'Software', text: 'Trazabilidad y facturación electrónica', scene: 'fachada' },
] as const;
