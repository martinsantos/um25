/**
 * SEO y GEO de las fichas de obra publicadas (9/12/2026).
 *
 * - Título: el nombre humano de la obra completo. Nunca se corta a mitad de frase con «…»;
 *   si no entra con el código UM, se recorta en un límite natural («para», «en», coma).
 * - Descripción: la introducción real si alcanza; si no, una oración con los datos de la ficha
 *   (cliente, sector, servicios, período), sin fórmulas ni «Cliente reservado».
 * - Datos estructurados: un nodo CreativeWork que describe la obra para buscadores y modelos.
 */
import { SITE_URL } from '../config/seo';
import { cleanSeoText, trimAtWordBoundary } from './seoMetaPolicy';

const MAX_TITLE = 60;
const LOOSE_TITLE = 66;
const ANONYMOUS = /^cliente\s+(reservado|particular|confidencial)$/i;

export const isAnonymousClient = (client: string) => ANONYMOUS.test(client.trim());

/** Recorta en un límite natural de la frase, sin puntos suspensivos. */
function naturalCut(title: string, max: number): string {
  if (title.length <= max) return title;
  const head = title.slice(0, max);
  const breaks = [' para ', ' en el ', ' en la ', ' en ', ', ', ' con ', ' y '];
  for (const mark of breaks) {
    const at = head.lastIndexOf(mark);
    if (at >= 24) return head.slice(0, at).replace(/[\s,;:·-]+$/, '');
  }
  const space = head.lastIndexOf(' ');
  return (space >= 24 ? head.slice(0, space) : head).replace(/[\s,;:·-]+$/, '');
}

export function caseSeoTitle(input: { title: string; reference: string; client: string; duplicate?: boolean }): string {
  const title = cleanSeoText(input.title) || 'Obra de ULTIMA MILLA';
  const ref = input.reference;
  const client = cleanSeoText(input.client);
  // Dos obras con el mismo nombre se distinguen por el cliente identificado o por el código.
  if (input.duplicate && client && !isAnonymousClient(client) && !title.toLowerCase().includes(client.toLowerCase())) {
    const withClient = `${naturalCut(title, MAX_TITLE - client.length - 3)} · ${client}`;
    if (withClient.length <= LOOSE_TITLE) return withClient;
  }
  if (`${title} · ${ref}`.length <= MAX_TITLE) return `${title} · ${ref}`;
  if (!input.duplicate && title.length <= LOOSE_TITLE) return title;
  const room = MAX_TITLE - ref.length - 3;
  return `${naturalCut(title, room)} · ${ref}`;
}

type DescriptionInput = {
  title: string;
  introduction?: string;
  client: string;
  sector?: string;
  services?: string[];
  year?: number;
  group?: { count: number; firstYear: number; lastYear: number; titles: string[] };
};

const period = (from: number, to: number) => (from && to && from !== to ? `entre ${from} y ${to}` : from ? `en ${from}` : '');
const list = (items: string[]) => items.length <= 1 ? items[0] || '' : `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
const FORMULA = /(Proyecto para|Trabajo relacionado con|Registro del proyecto en|Cliente:|Sector:)/;

export function caseSeoDescription(input: DescriptionInput): string {
  const client = cleanSeoText(input.client);
  const title = cleanSeoText(input.title);
  // Si el título ya nombra al cliente (sin la forma societaria), no se repite.
  const clientCore = client.replace(/\s*(s\.?\s?a\.?|s\.?\s?r\.?\s?l\.?|saci|ute)\.?$/i, '').trim().toLowerCase();
  const named = client && !isAnonymousClient(client);
  const forWhom = named ? (clientCore && title.toLowerCase().includes(clientCore) ? '' : `para ${client}`)
    : input.sector ? `para un cliente de ${input.sector.toLowerCase()}` : '';
  const services = (input.services || []).map((s) => s.toLowerCase());
  // Se elige la versión más completa que entra en 160 caracteres, siempre terminada en oración.
  const fit = (...options: string[]) => {
    const clean = options.map((o) => o.replace(/\s+/g, ' ').trim()).filter(Boolean);
    return clean.find((o) => o.length <= 160) || trimAtWordBoundary(clean[clean.length - 1] || title, 160);
  };
  if (input.group) {
    const { count, firstYear, lastYear } = input.group;
    const what = services.length ? ` de ${list(services)}` : '';
    const when = period(firstYear, lastYear);
    return fit(
      `${title}: ${count} intervenciones${what} ${forWhom} ${when}. La ficha detalla cada una con su fecha.`,
      `${title}: ${count} intervenciones${what} ${forWhom} ${when}.`,
      `${title}: ${count} intervenciones ${forWhom} ${when}.`,
    );
  }
  const raw = cleanSeoText(input.introduction);
  // Notas de trabajo del CMS (mayúsculas sostenidas, listas con guiones, «si es posible») no son descripciones.
  const looksLikeNote = /\b[A-ZÁÉÍÓÚÑ]{3,}\s+[A-ZÁÉÍÓÚÑ]{2,}\s+[A-ZÁÉÍÓÚÑ]{3,}\b|\s-\s\d|si es posible/.test(raw);
  const intro = looksLikeNote || FORMULA.test(raw) ? '' : raw;
  if (intro.length >= 90) {
    // Oraciones completas que entren en 160 caracteres; si la primera no entra, se usa la descripción armada.
    const sentences = intro.match(/[^.!?]+[.!?]+/g) || [intro];
    let text = '';
    for (const sentence of sentences) {
      const next = (text + ' ' + sentence.trim()).trim();
      if (next.length > 160) break;
      text = next;
    }
    if (text.length >= 90) return text;
  }
  const head = `${title} ${forWhom}`.trim() + (input.year ? ` (${input.year})` : '') + '.';
  const kind = services.length ? `Obra de ${list(services)} de ULTIMA MILLA.` : 'Obra de ULTIMA MILLA.';
  const extra = intro && intro.length < 90 ? intro : '';
  return fit(
    `${head} ${extra} ${kind} Alcance y obras relacionadas.`,
    `${head} ${extra} ${kind}`,
    `${head} ${kind}`,
    head,
  );
}

/** Nodo CreativeWork para la ficha: la obra como caso documentado del proveedor. */
export function caseStructuredData(input: {
  path: string; title: string; description: string; client: string; sector?: string; services?: string[];
  year?: number; image?: string; imageAlt?: string; group?: { count: number; firstYear: number; lastYear: number; members: { title: string; href: string; year: number }[] };
}) {
  const url = new URL(input.path, SITE_URL).href;
  const client = cleanSeoText(input.client);
  const temporal = input.group
    ? (input.group.firstYear && input.group.lastYear ? `${input.group.firstYear}/${input.group.lastYear}` : undefined)
    : input.year ? String(input.year) : undefined;
  return {
    '@type': 'CreativeWork',
    '@id': url + '#obra',
    url,
    name: cleanSeoText(input.title),
    description: input.description,
    genre: input.group ? 'Trabajo continuo' : 'Obra ejecutada',
    inLanguage: 'es-AR',
    creator: { '@id': SITE_URL + '/#organization' },
    provider: { '@id': SITE_URL + '/#organization' },
    mainEntityOfPage: { '@id': url + '#webpage' },
    ...(client && !isAnonymousClient(client) ? { sourceOrganization: { '@type': 'Organization', name: client } } : {}),
    ...(input.sector ? { about: [{ '@type': 'Thing', name: input.sector }, ...(input.services || []).map((name) => ({ '@type': 'Service', name }))] } : {}),
    ...(temporal ? { temporalCoverage: temporal } : {}),
    ...(input.image ? { image: { '@type': 'ImageObject', url: new URL(input.image, SITE_URL).href, ...(input.imageAlt ? { caption: input.imageAlt } : {}) } } : {}),
    ...(input.group ? {
      hasPart: input.group.members.map((m) => ({ '@type': 'CreativeWork', name: cleanSeoText(m.title), url: new URL(m.href, SITE_URL).href, ...(m.year ? { temporalCoverage: String(m.year) } : {}) })),
    } : {}),
  };
}
