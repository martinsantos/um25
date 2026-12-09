/**
 * Curaduría del archivo de obras (decidida por Martín el 9/12/2026).
 *
 * A · referencia y B · publicada: se listan, van al sitemap y al catálogo GEO.
 * G · trabajo continuo: una sola ficha por grupo (la cabecera) reúne los registros del mismo trabajo;
 *     el resto de los registros del grupo queda accesible con noindex y remite a la cabecera.
 * C · registro: provisión, asistencia puntual o título genérico; accesible con noindex, fuera de listados.
 * D · retirada: presupuestos, cotizaciones y registros internos; responde 410.
 * La cifra pública de antecedentes registrados no cambia: todos siguen contando.
 *
 * Cada entrada lleva una huella del cliente del registro: si el CMS cambia el cliente, la curaduría
 * de esa ficha no se aplica y la ficha vuelve a comportarse como antes.
 */
import data from './curaduria.json';

export type CurationLevel = 'A' | 'B' | 'G' | 'C' | 'D';
type Entry = { n: CurationLevel; c: string; g?: string; h?: 1; s?: string; p?: 'particular' | 'reservado'; nombre?: string };

const entries = data.fichas as Record<string, Entry>;
export const CURATION_GROUPS = data.grupos as Record<string, string>;

/** «Cela SA», «Cela S.A.» y «CELA S.A» son el mismo cliente. */
export const clientIdentity = (value: string) =>
  value.replace(/\./g, '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** FNV-1a de 32 bits: huella corta y estable, igual a la que calcula el script de curaduría. */
export function clientFingerprint(value: string): string {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(clientIdentity(value))) {
    hash ^= byte;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export type Curation = {
  level: CurationLevel;
  /** Se muestra en listados, sitemap y catálogo GEO. */
  listed: boolean;
  group?: string;
  groupTitle?: string;
  groupHead?: boolean;
  sector?: string;
  publicClient?: string;
};

/** Curaduría de la ficha si el cliente coincide con alguno de los nombres conocidos del registro. */
export function curationFor(id: number, ...clients: string[]): Curation | undefined {
  const entry = entries[String(id)];
  if (!entry || !clients.some((client) => client && clientFingerprint(client) === entry.c)) return undefined;
  const publicClient = entry.p === 'particular' ? 'Cliente particular'
    : entry.p === 'reservado' ? 'Cliente reservado'
    : entry.nombre;
  return {
    level: entry.n,
    listed: entry.n === 'A' || entry.n === 'B' || (entry.n === 'G' && entry.h === 1),
    group: entry.g,
    groupTitle: entry.g ? CURATION_GROUPS[entry.g] : undefined,
    groupHead: entry.h === 1,
    sector: entry.s,
    publicClient,
  };
}
