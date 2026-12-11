/**
 * Datos compartidos de las propuestas de portada con despieces (2026-10-30).
 * Sólo reúne lo que ya existe en el sitio: las isometrías de /cine/iso, las fotos editoriales,
 * los ocho servicios de la navegación y el catálogo de antecedentes. La curaduría cita registros existentes.
 */
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { serialize, deserialize } from 'node:v8';
import { getAntecedenteById, getAntecedentes } from '../../lib/um26-directus';
import { getAntecedenteSectorLabel } from '../../utils/antecedenteSectorPresentation';
import { curateAntecedente } from '../../utils/antecedentesCuration';
import { getAntecedentesCatalogCount } from '../../utils/verifiedProof';
import { NAV_SERVICES } from '../../data/navigation';
import { antecedentesReales } from '../../data/antecedentes_completos.js';
import { SECTORS } from '../../data/cine/scenes';
import { descripcionDeOrigen } from './relato';
import { addEvidenceBackedService, addEvidenceBackedSector, correctCuratedClassification, correctUnsupportedServices, CURATED_CLASSIFICATION_CORRECTIONS, curateCatalogImage, withholdUnverifiedSector } from './catalogEditorial';
import { publicCaseFor } from './casePresentation';
import { documentedCompletion, type CompletionEntry } from './catalogCompletion';
import completionJson from '../../data/propuesta/catalog-completions.json';
import { nombreCliente, tituloProyecto, desambiguarTitulos, fechaDeTitulo } from './titulos';
import sgiJson from '../../data/sgi/fechas.json';
import extraJson from '../../data/propuesta/antecedentes-extra.json';
import { SECTOR_PHOTO } from '../../data/navigationMedia';
export { SECTOR_PHOTO, SERVICE_PHOTO } from '../../data/navigationMedia';
export { variantes, srcsetDe, photoThumbnail as thumbOf } from '../../utils/responsivePhotos';
import { verifiedCaseCorrection } from '../../utils/verifiedCaseCorrection';

/** Lo que SGI sabe mejor que el catálogo web: cuándo empezó y cerró cada proyecto, y en qué estado está. Por id web; sin datos internos. */
export type Estado = 'finalizado' | 'en-curso' | 'pendiente';
type SgiFecha = { inicio: string | null; cierre: string | null; estado: Estado };
const SGI_JSON = sgiJson as { sgiTotal: number; conFichaWeb: number; sinFichaWeb: number; fichasSinSgi: number; fechas: Record<string, SgiFecha> };
export const SGI_RESUMEN = { total: SGI_JSON.sgiTotal, conFichaWeb: SGI_JSON.conFichaWeb, sinFichaWeb: SGI_JSON.sinFichaWeb, fichasSinSgi: SGI_JSON.fichasSinSgi };
export const sgiDe = (id: number): SgiFecha | undefined => SGI_JSON.fechas[String(id)];

const SOURCE_RECORDS = new Map((antecedentesReales as { id: number; Titulo?: string; Descripcion?: string; Cliente?: string; Fecha?: string }[]).map((row) => [row.id, row]));
const normalizeIdentity = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\bmza\b/g, 'mendoza').replace(/[^a-z0-9]+/g, ' ').trim();
const sameIdentity = (a: string, b: string) => normalizeIdentity(a) === normalizeIdentity(b);
/** Full source wording is admitted to a curated correction only on exact client and SGI start-date match. */
const verifiedClassificationSource = (id: number, client: string): string => {
  const sourceId = CURATED_CLASSIFICATION_CORRECTIONS[id]?.sourceRecordId;
  if (!sourceId) return '';
  const source = SOURCE_RECORDS.get(sourceId);
  const start = sgiDe(id)?.inicio;
  if (!source || !source.Cliente || !start || source.Fecha !== start || !sameIdentity(client, source.Cliente)) return '';
  return `${source.Titulo || ''} ${source.Descripcion || ''}`;
};

import { resolverSector } from './sectorReal';
import { archiveSectorFor } from '../../data/propuesta/archiveSectors';
import { curationFor, type Curation } from '../../data/propuesta/curaduria';

export type IsoSite = 'building' | 'winery' | 'terminal' | 'clinic' | 'mine' | 'plant';

/** Sitios ya redibujados con el kit (v3); los demás siguen en v2. */
const V3: ReadonlySet<IsoSite> = new Set<IsoSite>(['building', 'terminal', 'winery']);   // sitios renderizados desde su modelo 3D
export const isoSrc = (site: IsoSite): string => `/cine/iso/site-${site}-${V3.has(site) ? 'v3' : 'v2'}.svg`;

/** El paquete CI contiene dist/client, no public/. Desarrollo conserva public/. */
const archivoPublico = (rel: string): URL => {
  const built = new URL(`../../client/${rel}`, import.meta.url);
  return existsSync(built) ? built : new URL(`../../../public/${rel}`, import.meta.url);
};
export const existePublico = (rel: string): boolean => existsSync(archivoPublico(rel));
export const leerPublico = (rel: string): string => (existePublico(rel) ? readFileSync(archivoPublico(rel), 'utf8').replace(/<\?xml[^>]*>/, '') : '');
/** Proporción ancho/alto del viewBox de un SVG de public/, para reservar su caja antes de traerlo (sin salto). 1 si no se puede leer. */
const RATIO_PUBLICO: Record<string, number> = {};
export const ratioDe = (src: string): number => {
  if (RATIO_PUBLICO[src]) return RATIO_PUBLICO[src];
  const vb = leerPublico(src.replace(/^\//, '')).match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/);
  RATIO_PUBLICO[src] = vb && Number(vb[4]) > 0 ? Number(vb[3]) / Number(vb[4]) : 1;
  return RATIO_PUBLICO[src];
};
/** La isometría completa (SVG) de un sitio, para incrustar en el HTML. */
export const readIso = (site: IsoSite): string =>
  readFileSync(archivoPublico(isoSrc(site).slice(1)), 'utf8')
    .replace(/<\?xml[^>]*>/, '')
    .replace(/ id="sp-[a-z]+-(title|desc)"/g, '')
    .replace(/ aria-labelledby="[^"]*"/, ' aria-hidden="true"');

/** Proporción ancho/alto del dibujo de un sitio, leída de su viewBox: la caja se reserva antes de que llegue el SVG y la página no salta. */
const RATIO: Partial<Record<IsoSite, number>> = {};
export const isoRatio = (site: IsoSite): number => {
  if (RATIO[site]) return RATIO[site]!;
  try { const vb = readFileSync(archivoPublico(isoSrc(site).slice(1)), 'utf8').match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/); RATIO[site] = vb ? Number(vb[3]) / Number(vb[4]) : 1; } catch { RATIO[site] = 1; }
  return RATIO[site]!;
};

/** El despiece de un equipo (switch, cámara, panel…), por código de servicio. */
export const readDevice = (code: string): string =>
  readFileSync(archivoPublico(`cine/iso/service-${code}.svg`), 'utf8').replace(/<\?xml[^>]*>/, '');

export const services = NAV_SERVICES;

/** Lugares: sector existente, su foto editorial y su isometría. */
export const PLACES: { slug: string; site: IsoSite; image: string }[] = [
  { slug: 'bodegas', site: 'winery', image: '/images/editorial/umsa-sector-bodegas.webp' },
  { slug: 'aeropuertos', site: 'terminal', image: '/images/editorial/umsa-sector-aeropuertos.webp' },
  { slug: 'salud', site: 'clinic', image: '/images/editorial/umsa-sector-salud.webp' },
  { slug: 'mineria', site: 'mine', image: '/images/editorial/umsa-sector-mineria.webp' },
  { slug: 'industria', site: 'plant', image: '/images/editorial/umsa-sector-industria.webp' },
  { slug: 'constructoras', site: 'building', image: '/images/editorial/umsa-sector-constructoras.webp' },
];

const cleanText = (value: unknown) => String(value ?? '').replace(/\b(Rubro|Cliente|Sector|Área|Area)\s*:\s*/gi, '').replace(/\s*(\.{3}|…)\s*$/u, '').replace(/\s+/g, ' ').trim();

export type StoryGroup = { key: string; title: string; firstYear: number; lastYear: number; members: { id: number; title: string; href: string; year: number; month: number }[] };
export type Story = { id: number; slug: string; href: string; client: string; title: string; year: number; month: number; sourceTitleDate?: string; inicio?: string; cierre?: string; estado?: Estado; sgiId?: string; sector: string; sectorSlug: string; serviceCodes: string[]; services: string[]; image: string; summary: string; status: string; documentedScope?: true; curation?: Curation; group?: StoryGroup };

const SOFTWARE_GENERIC_TITLE = /^desarrollo de software y digitalizacion de procesos\b/i;
const SOFTWARE_SCOPE_EVIDENCE = /\b(software|digitalizaci[oó]n|aplicaci[oó]n|plataforma|erp|web|api|programaci[oó]n|desarrollos? y actualizaci[oó]n (?:del )?sistema de ventas)\b/i;
const normalizeEvidence = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/**
 * El CMS usa un título genérico de software en algunos registros de otros rubros.
 * Si el título y el resumen ya curados describen un alcance concreto sin evidencia
 * de software, no mostramos el código 104 que sólo pudo venir de ese título genérico.
 */
export function reconcileGeneratedSoftwareService(
  sourceTitle: string,
  curatedTitle: string,
  curatedSummary: string,
  serviceCodes: string[],
): string[] {
  if (!SOFTWARE_GENERIC_TITLE.test(normalizeEvidence(sourceTitle))) return serviceCodes;
  if (!serviceCodes.includes('104')) return serviceCodes;
  const titleEvidence = SOFTWARE_GENERIC_TITLE.test(normalizeEvidence(curatedTitle)) ? '' : curatedTitle;
  if (!titleEvidence && !curatedSummary) return serviceCodes;
  if (SOFTWARE_SCOPE_EVIDENCE.test(`${titleEvidence} ${curatedSummary}`)) return serviceCodes;
  return serviceCodes.filter((code) => code !== '104');
}

const TEMPLATE_PHRASES: Array<[RegExp, string]> = [
  [/(^|>)\s*Ejecución integral de\s+/gi, '$1'],
  [/,?\s*asegurando continuidad operativa y cumplimiento de estándares técnicos de calidad\.?/gi, '.'],
  [/\s*Cliente:\s*[^.<]+\.?\s*(?:Sector:\s*[^.<]+\.?)?\s*(?=<|$)/gi, ''],
];
const comparable = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\(\d+\)/g, ' ').replace(/[.,:;()·|-]/g, ' ').replace(/\s+/g, ' ').trim();
/** Si un texto empieza repitiendo el título, se queda con lo que sigue ("… para el sector de parking."); si no queda nada que valga, vacío. */
export const sinTitulo = (text: string, title: string, client = ''): string => {
  // Comparación sin puntos ni signos: "C.C.T.V." y "CCTV" son lo mismo.
  const llano = (v: string) => v.toLowerCase().replace(/[.·]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const body = llano(text), t = llano(title);
  if (!t || !body.startsWith(t) || body === t) return body === t ? '' : text;
  // Se avanza por palabras del texto original hasta cubrir el título.
  let i = 0; const re = /\S+/g; let m: RegExpExecArray | null;
  while ((m = re.exec(text))) { i = m.index + m[0].length; if (llano(text.slice(0, i)).length >= t.length) break; }
  const resto = text.slice(i).replace(/^[\s.,:;·()-]+/, '');
  const rc = comparable(resto);
  if (rc.length < 20 || rc === comparable(client)) return '';
  // Si lo que sigue no arranca como frase (un conector o mayúscula), el título salió de las primeras palabras del texto y el texto va entero.
  if (!/^(para|en|con|sobre|y|e)\b|^[A-ZÁÉÍÓÚÑ]/.test(resto)) return text;
  return resto.charAt(0).toUpperCase() + resto.slice(1);
};
/** Descripción sin plantillas ni repeticiones del título; vacía si no aporta nada. */
export const cleanSummary = (raw: unknown, title: string, client: string): string => {
  let text = String(raw ?? '').replace(/<[^>]+>/g, ' ');
  for (const [re, rep] of TEMPLATE_PHRASES) text = text.replace(re, rep);
  text = text.replace(/\s*Solución implementada por el equipo de ingeniería de Última Milla\.?/gi, '');
  if (comparable(text) === comparable(`Para ${client}`)) return '';
  text = text.replace(/\.\s*\./g, '.').replace(/\s+/g, ' ').trim();
  const body = comparable(text);
  if (!body || body === comparable(title) || body === comparable(`${client} ${title}`) || body === comparable(`${title} ${client}`)) return '';
  const result = sinTitulo(text, title, client);
  const remaining = comparable(result).replace(/^para\s+/, '');
  const identity = comparable(client);
  const residue = remaining.split(identity || '\u0000').join(' ').replace(/\b(?:para|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|de|del|\d+)\b/g, '').replace(/\s+/g, '').trim();
  return !residue || remaining === identity || remaining === `${identity} para ${identity}` ? '' : result;
};

/** Escena de película y clave de servicio, con la convención de /cine/media. */
export const SCENE_OF: Record<string, string> = { bodegas: 'bodega', aeropuertos: 'aeropuerto', salud: 'hospital', mineria: 'planta', industria: 'planta', constructoras: 'fachada', gobiernosectorpublico: 'fachada', gobierno: 'fachada' };
export const SERVICE_KEY: Record<string, string> = { '101': 'redes', '102': 'seguridad', '103': 'telecom', '104': 'software', '105': 'soporte', '106': 'consultoria', '107': 'incendios', '108': 'electricos' };
export const SITE_OF: Record<string, IsoSite> = { bodegas: 'winery', aeropuertos: 'terminal', salud: 'clinic', mineria: 'mine', industria: 'plant', constructoras: 'building', gobiernosectorpublico: 'building', gobierno: 'building' };
/** A place cutaway needs both a known setting and a physical system. */
export function illustrationSiteFor(story: Pick<Story, 'sectorSlug' | 'serviceCodes'>): IsoSite | undefined {
  return story.serviceCodes.some(code => ['101', '102', '103', '107', '108'].includes(code))
    ? SITE_OF[story.sectorSlug] : undefined;
}
/** Fotos editoriales: la imagen a pleno de cada servicio y de cada sector. */
// Ancho real de la imagen de apertura en las fichas de Servicios y Sectores.
export const EDITORIAL_HERO_SIZES = '(max-width: 500px) calc(100vw - 40px), (max-width: 760px) 92vw, (max-width: 1520px) 48vw, 725px';
/** Las fichas que mejor representan un conjunto, con la curaduría del sitio (utils/antecedentesCuration): los casos fuertes primero, las ventas de insumos y los registros con error al final; dentro de cada grupo, las más recientes. Para las ocho tarjetas de un servicio o un sector. */
const ORDEN_CALIDAD: Record<string, number> = { 'strong-case': 0, 'needs-editorial-review': 1, 'low-value-candidate': 2, 'data-error-candidate': 3 };
export const destacados = (lista: Story[], n: number): Story[] => {
  const rango = (c: Story) => ORDEN_CALIDAD[curateAntecedente({ id: c.id, Titulo: c.title, Descripcion: c.summary, Cliente: c.client, Area: c.sector, Fecha: c.inicio || (c.year ? `${c.year}-${String(c.month || 1).padStart(2, '0')}-01` : '') }).curation.quality] ?? 1;
  return lista.map((c, i) => ({ c, i, r: rango(c) })).sort((a, b) => a.r - b.r || a.i - b.i).slice(0, n).map((x) => x.c);
};
/** La miniatura de ficha: la variante de 480 px. */
/** La película de Blender de la escena del sector, con su póster JPG (1920×1080). */
export const filmOf = (sectorSlug: string) => { const scene = SCENE_OF[sectorSlug] || 'fachada'; return { film: `/cine/media/cine-${scene}.mp4`, poster: `/cine/media/cine-${scene}-poster.jpg` }; };
export const posterOf = (sectorSlug: string, code?: string) => {
  const scene = SCENE_OF[sectorSlug] || 'fachada';
  return `/cine/media/cine-${scene}${code && SERVICE_KEY[code] ? `-${SERVICE_KEY[code]}` : ''}-poster.avif`;
};

type Catalog = Awaited<ReturnType<typeof getAntecedentes>>;
let preparedCatalog: { revision: string; data: Buffer; readAt: number } | undefined;
let readingCatalog: Promise<Buffer> | undefined;
/** Cada página del sitio usa el catálogo: se relee del CMS como mucho una vez por minuto.
 *  Sin esto, el tráfico pedía el catálogo completo ~15 veces por segundo (11/12/2026). */
let storyCatalogTtlMs = process.env['NODE_ENV'] === 'test' ? 0 : 60_000;
/** Sólo para tests: los casos cambian el CMS simulado entre lecturas. */
export function setStoryCatalogTtlForTests(ms: number) { storyCatalogTtlMs = ms; preparedCatalog = undefined; }

async function readStoryCatalog() {
  const catalog = await getAntecedentes({ limit: 1000 });
  const revision = createHash('sha256').update(JSON.stringify(catalog)).digest('hex');
  if (revision !== preparedCatalog?.revision) {
    preparedCatalog = { revision, data: serialize(prepareStories(catalog)), readAt: Date.now() };
  } else {
    preparedCatalog.readAt = Date.now();
  }
  return preparedCatalog.data;
}

export async function loadStories(): Promise<ReturnType<typeof prepareStories>> {
  if (preparedCatalog && Date.now() - preparedCatalog.readAt < storyCatalogTtlMs) {
    return deserialize(preparedCatalog.data);
  }
  // Overlapping requests can share a CMS read.
  readingCatalog ??= readStoryCatalog().finally(() => { readingCatalog = undefined; });
  // Each caller owns its arrays and records, including references shared with places.
  return deserialize(await readingCatalog);
}

export async function loadCatalogStory(id: number) {
  const row = await getAntecedenteById(id);
  return row ? prepareStories([row], false).archive[0] : undefined;
}

function prepareStories(catalog: Catalog, includeExtraProjects = true) {
  // El total que ve el sitio es el de las fichas servidas: catálogo más obras en curso de SGI. Así portada, nosotros y muro dicen lo mismo.
  const totalCatalogo = getAntecedentesCatalogCount();
  const byCode = new Map(NAV_SERVICES.map((s) => [s.code, s.name]));
  // Obras de SGI que todavía no están en el catálogo web (en curso): entran con lo que SGI sabe.
  const slugDe = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90);
  type Extra = { id: number; original_id: string; Titulo: string; Cliente: string; sector: string; servicios: string[]; inicio: string; cierre: string; estado: Estado; Descripcion: string };
  const extras = includeExtraProjects ? (extraJson as { proyectos: Extra[] }).proyectos.filter((e) => !catalog.some((c) => c.id === e.id)) : [];
  const EXTRA_DE = new Map(extras.map((e) => [e.id, e]));
  const catalogoCompleto = [...catalog, ...extras.map((e) => ({ id: e.id, title: e.Titulo, slug: slugDe(e.Titulo), client: e.Cliente, sector_slug: e.sector, service_codes: e.servicios.map(Number), year: Number(e.inicio.slice(0, 4)), month: Number(e.inicio.slice(5, 7)), location: '', scope: [] as string[], status: 'operativo' as const, image: SECTOR_PHOTO[e.sector] || SECTOR_PHOTO['constructoras'], summary: e.Descripcion, tags: [] as string[] }))];
  const tituloOrigenPorId = new Map(catalogoCompleto.map((c) => [c.id, c.title]));
  const origenPorId = new Map(catalogoCompleto.map((c) => [c.id, c]));
  // Correcciones locales revisadas: una edición posterior del CMS invalida la clave completa.
  const completions = new Map(catalogoCompleto.map((c) => [c.id, documentedCompletion(c.id, c, completionJson.entries as CompletionEntry[])]));
  const sectorDe = resolverSector(catalogoCompleto.map((c) => ({ client: c.client, sector: c.sector_slug })));
  const stories: Story[] = [...catalogoCompleto]
    .sort((a, b) => (b.year - a.year) || (b.month - a.month) || (b.id - a.id))
    .map((c) => {
      const client = nombreCliente(c.client);
      const completion = completions.get(c.id);
      const correction = verifiedCaseCorrection({ id: c.id, client: c.client, title: c.title, summary: c.summary, year: c.year });
      const title = completion?.title ?? correction?.title ?? tituloProyecto(c.title, c.client, c.summary);
      const sourceDescription = /confidencial|reservad[oa]/i.test(c.client) ? '' : descripcionDeOrigen(c.id);
      const summary = completion?.summary ?? correction?.summary ?? (sinTitulo(sourceDescription, title, client) || cleanSummary(c.summary, title, client));
      const publicCase = publicCaseFor({ id: c.id, client: c.client });
      const sourceEvidence = publicCase ? verifiedClassificationSource(c.id, c.client) : '';
      const inferredSector = addEvidenceBackedSector(c.id, c.title, c.summary, sectorDe(c.client, c.sector_slug, `${c.title} ${c.summary}`));
      const sectorReal = publicCase
        ? correctCuratedClassification(c.id, c.title, `${c.title} ${c.summary} ${summary} ${sourceEvidence}`, inferredSector, c.service_codes.map(String)).sector
        : inferredSector;
      // El catálogo dice "gobierno"; la navegación del sitio, "gobiernosectorpublico".
      const sectorSlug = sectorReal === 'gobierno' ? 'gobiernosectorpublico' : sectorReal;
      const extra = EXTRA_DE.get(c.id);
      const sgi = extra ? { inicio: extra.inicio, cierre: extra.cierre, estado: extra.estado } : sgiDe(c.id);
      const inicio = sgi?.inicio || '';
      return {
        id: c.id,
        slug: c.slug,
        href: `/antecedentes/${c.id}/${c.slug}`,
        client,
        title,
        sourceTitleDate: fechaDeTitulo(c.title) || undefined,
        // SGI es el sistema de registro: su fecha de inicio manda sobre la del catálogo cuando existe.
        year: inicio ? Number(inicio.slice(0, 4)) : c.year,
        month: inicio ? Number(inicio.slice(5, 7)) : c.month,
        inicio: inicio || undefined,
        cierre: sgi?.cierre || undefined,
        estado: sgi?.estado,
        sgiId: extra ? extra.original_id : sgi ? String(c.id) : undefined,
        sector: sectorReal ? getAntecedenteSectorLabel(sectorReal === 'gobiernosectorpublico' ? 'gobierno' : sectorReal) || '' : '',
        sectorSlug,
        serviceCodes: c.service_codes.map(String),
        services: c.service_codes.map((code) => byCode.get(String(code)) || '').filter(Boolean),
        image: curateCatalogImage(c.id, c.image || ''),
        summary,
        documentedScope: completion?.documentedScope ?? correction?.documentedScope,
        status: c.status,
      };
    });
  // Sector heredado por regla: las fichas sin sector toman el de su cliente sólo si la evidencia pesa (tres o más con ese sector, un tercio o más de todas las del cliente).
  const sectoresDe = new Map<string, Map<string, number>>();
  const fichasDe = new Map<string, number>();
  stories.forEach((s) => { const k = s.client.toLowerCase(); fichasDe.set(k, (fichasDe.get(k) || 0) + 1); if (s.sectorSlug) { const m = sectoresDe.get(k) || new Map<string, number>(); m.set(s.sectorSlug, (m.get(s.sectorSlug) || 0) + 1); sectoresDe.set(k, m); } });
  stories.forEach((s) => {
    if (s.sectorSlug) return;
    const k = s.client.toLowerCase(); const m = sectoresDe.get(k); if (!m) return;
    const [top, n] = [...m.entries()].sort((a, b) => b[1] - a[1])[0]!;
    if (n >= 3 && n >= (fichasDe.get(k) || 0) / 3) { s.sectorSlug = top; s.sector = getAntecedenteSectorLabel(top === 'gobiernosectorpublico' ? 'gobierno' : top) || ''; }
  });
  // Con las fechas de SGI, el orden se rehace: lo más reciente primero.
  stories.sort((a, b) => (b.year - a.year) || (b.month - a.month) || (b.id - a.id));
  // Ningún proyecto se oculta por repetir título: se distingue por su descripción o por su fecha.
  desambiguarTitulos(stories);
  // El título concreto de algunas fichas se obtiene al desambiguar descripciones que
  // comparten el rótulo genérico del CMS. Reconciliar antes dejaba heredar Software.
  stories.forEach((story) => {
    if (story.id === 3138 && normalizeIdentity(story.client) === 'luna maya'
        && normalizeIdentity(story.title) === 'sistema de porteria ip'
        && story.slug === 'desarrollo-de-software-y-digitalizacion-de-procesos-luna-maya') {
      story.slug = 'sistema-de-porteria-ip-luna-maya';
      story.href = `/antecedentes/${story.id}/${story.slug}`;
    }
    const serviceCodes = reconcileGeneratedSoftwareService(
      tituloOrigenPorId.get(story.id) || '',
      story.title,
      story.summary,
      story.serviceCodes,
    );
    const origin = origenPorId.get(story.id);
    const publicCase = publicCaseFor({ id: story.id, client: origin?.client || story.client });
    const evidenceText = `${origin?.title || ''} ${origin?.summary || ''} ${story.title} ${story.summary} ${publicCase ? verifiedClassificationSource(story.id, origin?.client || story.client) : ''}`;
    const classification = publicCase
      ? correctCuratedClassification(story.id, evidenceText, '', story.sectorSlug, serviceCodes)
      : { sector: story.sectorSlug, services: serviceCodes };
    classification.sector = withholdUnverifiedSector(story.id, origin?.client || story.client, `${origin?.title || ''} ${origin?.summary || ''}`, classification.sector);
    const completion = completions.get(story.id);
    if (completion?.sector !== undefined) classification.sector = completion.sector;
    story.sectorSlug = classification.sector;
    story.sector = classification.sector ? getAntecedenteSectorLabel(classification.sector === 'gobiernosectorpublico' ? 'gobierno' : classification.sector) || '' : '';
    story.serviceCodes = classification.services;
    // Reviewed live identity plus the guarded 10903 → 3410 source crosswalk.
    if (story.id === 3410 && normalizeIdentity(story.client) === 'bodega caro' && completion?.title === 'Mantenimiento de un sistema de detección') story.serviceCodes = ['105'];
    story.serviceCodes = correctUnsupportedServices(story.id, origin?.client || story.client, origin?.title || '', story.serviceCodes, origin?.summary);
    story.serviceCodes = addEvidenceBackedService(story.id, origin?.title || '', origin?.summary || '', story.serviceCodes);
    if (!story.serviceCodes.length && completion?.services) story.serviceCodes = [...completion.services];
    const verified = origin && verifiedCaseCorrection({ id: origin.id, client: origin.client, title: origin.title, summary: origin.summary, year: origin.year });
    if (verified) {
      story.serviceCodes = verified.services.map(String);
      if (verified.sector !== undefined) {
        story.sectorSlug = verified.sector;
        story.sector = verified.sector ? getAntecedenteSectorLabel(verified.sector === 'gobiernosectorpublico' ? 'gobierno' : verified.sector) || '' : '';
      }
    }
    // Sectores del archivo curados a mano: mandan sobre la inferencia si el cliente sigue siendo el mismo.
    const archiveSector = archiveSectorFor(story.id, origin?.client || story.client);
    if (archiveSector) {
      story.sectorSlug = archiveSector;
      story.sector = getAntecedenteSectorLabel(archiveSector) || '';
    }
    story.services = story.serviceCodes.map((code) => byCode.get(code) || '').filter(Boolean);
  });
  // Si la descripción no dice más que el título, la ficha no la repite.
  for (const story of stories) {
    if (!story.summary) continue;
    story.summary = story.summary.replace(/(?:^|\s+)Unidad SGI-Import\.?$/i, '').trimEnd();
    if (comparable(story.summary) === comparable(story.title)) story.summary = '';
  }
  // Curaduría del archivo (9/12/2026): nombre público del cliente, sector faltante y trabajos continuos.
  for (const story of stories) {
    const curation = curationFor(story.id, story.client, origenPorId.get(story.id)?.client || '');
    if (!curation) continue;
    story.curation = curation;
    if (curation.publicClient) story.client = curation.publicClient;
    if (!story.sectorSlug && curation.sector) {
      story.sectorSlug = curation.sector;
      story.sector = getAntecedenteSectorLabel(curation.sector === 'gobiernosectorpublico' ? 'gobierno' : curation.sector) || '';
    }
  }
  const groups = new Map<string, Story[]>();
  for (const story of stories) {
    const key = story.curation?.group;
    if (key) groups.set(key, [...(groups.get(key) || []), story]);
  }
  for (const [key, members] of groups) {
    const head = members.find((story) => story.curation?.groupHead);
    if (!head?.curation?.groupTitle) continue;
    const ordered = [...members].sort((a, b) => (a.year - b.year) || (a.month - b.month) || (a.id - b.id));
    const years = ordered.map((story) => story.year).filter(Boolean);
    head.group = {
      key,
      title: head.curation.groupTitle,
      firstYear: Math.min(...years),
      lastYear: Math.max(...years),
      members: ordered.map(({ id, title, href, year, month }) => ({ id, title, href, year, month })),
    };
    head.title = head.curation.groupTitle;
  }
  // Todas las fichas siguen existiendo y contando; los listados sólo muestran las publicadas.
  const archive = stories;
  const listed = stories.filter((story) => !story.curation || story.curation.listed);
  const countOf = (slug: string) => archive.filter((c) => c.sectorSlug === slug).length;
  const places = PLACES.map((p) => {
    const row = SECTORS.find((s) => s.slug === p.slug)!;
    return { ...p, name: row.name, text: row.text, href: `/sectores/${p.slug}`, count: countOf(p.slug), stories: listed.filter((s) => s.sectorSlug === p.slug).slice(0, 3) };
  });
  const years = catalog.map((c) => c.year).filter(Boolean);
  return { total: Math.max(totalCatalogo, archive.length), stories: listed, archive, places, firstYear: Math.min(...years), lastYear: Math.max(...years) };
}
