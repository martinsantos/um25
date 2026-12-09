/**
 * Sectores del archivo de obras (curaduría del 9/12/2026, docs/curaduria/).
 *
 * Hotelería y turismo y Comercio y retail ordenan obras que antes figuraban sin sector o en un
 * sector ajeno (un casino en Gobierno, una perfumería en Aeropuertos). Por ahora existen sólo en
 * el archivo: filtro de Antecedentes y ficha. No tienen página en /sectores ni entrada en el menú
 * hasta contar con su problema, obra de referencia y consulta propios.
 *
 * Cada asignación lleva el cliente del registro: si el CMS cambia el cliente, la asignación no se aplica.
 */

export const ARCHIVE_SECTORS = [
  { slug: 'hoteleria-turismo', name: 'Hotelería y turismo' },
  { slug: 'comercio-retail', name: 'Comercio y retail' },
] as const;

export type ArchiveSectorSlug = (typeof ARCHIVE_SECTORS)[number]['slug'];

const HOTELERIA: ArchiveSectorSlug = 'hoteleria-turismo';
const COMERCIO: ArchiveSectorSlug = 'comercio-retail';

const asignar = (sector: ArchiveSectorSlug, client: string, ids: number[]) =>
  ids.map((id) => [id, { sector, client }] as const);

/** Registros reasignados, con el cliente que debe tener el registro para aplicar el cambio. */
export const ARCHIVE_SECTOR_ASSIGNMENTS: ReadonlyMap<number, { sector: ArchiveSectorSlug; client: string }> = new Map([
  // Cela S.A. opera el Hotel Sheraton y su casino en Mendoza.
  ...asignar(HOTELERIA, 'Cela S.A.', [
    3071, 3077, 3090, 3098, 3120, 3124, 3129, 3142, 3167, 3185, 3217, 3240, 3302, 3303, 3324, 3325, 3396,
    3417, 3427, 3429, 3472, 3582, 3652, 3654, 3657, 3658,
  ]),
  ...asignar(HOTELERIA, 'Fuente Mayor S.A.', [3163, 3193, 3299]),
  // Obras de la desarrolladora dentro del Hotel y el Casino Fuente Mayor.
  ...asignar(HOTELERIA, 'Kristich Desarrollos', [3194, 3286]),
  ...asignar(COMERCIO, 'La Casa del Aroma S.A.', [3331, 3379, 3380, 3428, 3440, 3457, 3500, 3664]),
  // Red de las sucursales del mayorista Yaguar.
  ...asignar(COMERCIO, 'Headcomm S.A.', [3082, 3099]),
  ...asignar(COMERCIO, 'Cliente Confidencial', [3171, 3383]),
  // Oficinas comerciales y de atención al público, asignadas por Martín el 9/12/2026.
  ...asignar(COMERCIO, 'Triunfo Cooperativa de Seguros Limitada', [
    3338, 3362, 3400, 3404, 3419, 3426, 3430, 3433, 3435, 3456, 3463, 3464, 3468, 3479, 3485, 3649,
  ]),
  ...asignar(COMERCIO, 'Camer S.A.', [3312, 3313]),
  ...asignar(COMERCIO, 'Eqalq S.R.L.', [3128, 3161, 3592]),
]);

// «Cela SA», «Cela S.A.» y «CELA S.A» son el mismo cliente.
const identity = (value: string) =>
  value.replace(/\./g, '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Sector curado para el registro, o undefined si no tiene asignación o cambió su cliente. */
export function archiveSectorFor(id: number, client: string): ArchiveSectorSlug | undefined {
  const assignment = ARCHIVE_SECTOR_ASSIGNMENTS.get(id);
  return assignment && identity(assignment.client) === identity(client) ? assignment.sector : undefined;
}
