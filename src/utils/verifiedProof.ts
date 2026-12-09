/**
 * Métricas y nombres verificables desde snapshot CMS (src/data/snapshots/antecedentes.json).
 * No inventar ISO, certificaciones corporativas ni conteos distintos al catálogo publicado.
 */
import antecedentesSnapshot from '../data/snapshots/antecedentes.json';
import extraProjects from '../data/propuesta/antecedentes-extra.json';
import { yearsOfExperience } from '../config/publicFacts';
import { clientKey } from '../components/proto/catalogFilters';

type SnapshotCase = {
  id?: number | string;
  Cliente?: string;
  Titulo?: string;
  Area?: string;
};

type Snapshot<T> = { data?: T[] } | T[];

function isPresentableClient(name: string): boolean {
  return name.length >= 3 && !/confidencial|reservad[oa]|^cliente particular$|^sin cliente$/i.test(name);
}

function snapshotCases(): SnapshotCase[] {
  const raw = antecedentesSnapshot as Snapshot<SnapshotCase>;
  return Array.isArray(raw) ? raw : raw.data || [];
}

/** Total de registros en el snapshot publicado (alineado con Directus en build). */
export function getAntecedentesCatalogCount(): number {
  return new Set([...snapshotCases().map((item) => String(item.id)), ...extraProjects.proyectos.map((item) => String(item.id))]).size;
}

/**
 * Etiqueta corta para chips/stats (redondeo conservador ≥500 según DESIGN.md).
 */
export function getAntecedentesCountShort(): string {
  const n = getAntecedentesCatalogCount();
  if (n <= 0) return '—';
  // Cifra exacta del catálogo: la misma en todas las páginas.
  return String(n);
}

/** Etiqueta explícita con conteo del catálogo (p. ej. copy factual / llms). */
export function getAntecedentesCountExactPhrase(): string {
  const n = getAntecedentesCatalogCount();
  if (n <= 0) return 'antecedentes técnicos';
  return `${n} antecedentes técnicos`;
}

/** Clientes con más proyectos en el campo Cliente del CMS (solo texto, sin logos). */
export function getTopClienteNames(limit = 6): string[] {
  const counts = new Map<string, number>();

  for (const item of snapshotCases()) {
    const name = String(item.Cliente || '').trim();
    if (!isPresentableClient(name)) continue;
    counts.set(name, (counts.get(name) || 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'))
    .slice(0, limit)
    .map(([name]) => name);
}

/** Use the archive's public sector for each project, including unclassified projects in the denominator. */
export function getTopClienteRecords(stories: readonly { client: string; sectorSlug: string }[], limit = 6) {
  const clients = new Map<string, { name: string; count: number; sectors: Map<string, number> }>();
  for (const { client, sectorSlug } of stories) {
    const name = client.trim();
    if (!isPresentableClient(name)) continue;
    const key = clientKey(name);
    const row = clients.get(key) ?? { name, count: 0, sectors: new Map<string, number>() };
    row.count++;
    if (sectorSlug) row.sectors.set(sectorSlug, (row.sectors.get(sectorSlug) || 0) + 1);
    clients.set(key, row);
  }
  return [...clients.values()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'es'))
    .slice(0, limit)
    .map(({ name, count, sectors }) => {
      const majority = [...sectors.entries()].find(([, projects]) => projects > count / 2);
      return { name, count, sectorSlug: majority?.[0] };
    });
}

/** Líneas de prueba para hubs GEO / llms — sin ISO ni certificaciones inventadas. */
export function getInstitutionalProofLines(): string[] {
  return [
    getAntecedentesCountExactPhrase(),
    `${yearsOfExperience()} años de trayectoria`,
    '8 frentes de servicio',
    'Soporte y operación 24/7',
  ];
}
