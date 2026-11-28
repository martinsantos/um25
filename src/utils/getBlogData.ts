import { correctBlogEditorial } from './blogEditorialCorrections';
import type { EntradaBlog } from '../lib/directus';
import { MOCK_POSTS } from '../data/blog-mock';
import {
  allowMockBlogFallback,
  allowPublicBlogFallback,
  getDirectusInternalUrl,
  getDirectusToken,
  getPublicSiteUrl,
} from '../config/runtime';
import { SITE_URL } from '../config/seo';
import { isCanonicalBlogSlug, nonCanonicalBlogSlugs } from '../data/seoRedirects';
import { addVisibleBlogStatusFilter } from './blogPublishing';
import { fetchWithTimeout, getFetchTimeoutMs } from './fetchWithTimeout';
import { preserveBlogPostCovers } from './blogCoverDiversity.js';

const DIRECTUS_URL = getDirectusInternalUrl();
const DIRECTUS_TOKEN = getDirectusToken();
const PUBLIC_SITE_URL = allowPublicBlogFallback() ? SITE_URL : getPublicSiteUrl();
const ENABLE_PUBLIC_BLOG_FALLBACK = allowPublicBlogFallback();

const publicBlogIndexCache = new Map<string, { at: number; promise: Promise<BlogSitemapEntry[]> }>();
const publicBlogPostCache = new Map<string, { at: number; promise: Promise<EntradaBlog | null> }>();
const PUBLIC_CACHE_TTL_MS = 10 * 60 * 1000;

// Timeouts cortos: un CMS caído debe degradar al fallback sin frenar el SSR.
const DIRECTUS_BLOG_TIMEOUT_MS = getFetchTimeoutMs(
  typeof process !== 'undefined' ? process.env['DIRECTUS_BLOG_TIMEOUT_MS'] : undefined,
  3500,
);
const PUBLIC_BLOG_TIMEOUT_MS = 6000;
// Circuit breaker: tras un fallo de red/timeout no se reintenta Directus por 60 s.
const DIRECTUS_COOLDOWN_MS = 60 * 1000;
let directusUnavailableUntil = 0;

async function directusFetch(url: string): Promise<Response> {
  if (Date.now() < directusUnavailableUntil) throw new Error('directus cooldown');
  try {
    const res = await fetchWithTimeout(url, { headers: authHeaders() }, DIRECTUS_BLOG_TIMEOUT_MS);
    if (res.status >= 500) directusUnavailableUntil = Date.now() + DIRECTUS_COOLDOWN_MS;
    return res;
  } catch (error) {
    directusUnavailableUntil = Date.now() + DIRECTUS_COOLDOWN_MS;
    throw error;
  }
}

function publicFetch(url: string): Promise<Response> {
  return fetchWithTimeout(url, {}, PUBLIC_BLOG_TIMEOUT_MS);
}

function authHeaders(): HeadersInit {
  return DIRECTUS_TOKEN ? { Authorization: `Bearer ${DIRECTUS_TOKEN}` } : {};
}

function decodeHtml(value = ''): string {
  return value
    .replace(/&#(\d+);/g, (_match, code) => String.fromCharCode(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

function stripTags(value = ''): string {
  return decodeHtml(value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
}

function metaContent(html: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const propPattern = new RegExp(`<meta[^>]+property=["']${escaped}["'][^>]+content=["']([^"']*)["']`, 'i');
  const namePattern = new RegExp(`<meta[^>]+name=["']${escaped}["'][^>]+content=["']([^"']*)["']`, 'i');
  return decodeHtml((html.match(propPattern) || html.match(namePattern))?.[1] || '');
}

function normalizeCategory(value = ''): EntradaBlog['categoria'] {
  const clean = value.toLowerCase();
  if (clean.includes('proyecto')) return 'proyectos';
  if (clean.includes('técnico') || clean.includes('tecnico')) return 'tecnico';
  if (clean.includes('tecnolog')) return 'tecnologia';
  if (clean.includes('empresa')) return 'empresa';
  return 'noticias';
}

function uniqueSlugsFromBlogHtml(html: string): string[] {
  const slugs = new Set<string>();
  for (const match of html.matchAll(/href=["']\/blog\/([^"'?#/]+)\/?(?:[?#][^"']*)?["']/gi)) {
    const slug = decodeURIComponent(match[1] || '').trim();
    if (slug && !['page', 'categoria', 'tema', 'og', 'rss.xml'].includes(slug) && isCanonicalBlogSlug(slug)) slugs.add(slug);
  }
  return [...slugs];
}

async function fetchPublicBlogIndex(categoria?: string): Promise<BlogSitemapEntry[]> {
  if (!ENABLE_PUBLIC_BLOG_FALLBACK) return [];

  const cacheKey = categoria || 'all';
  const cached = publicBlogIndexCache.get(cacheKey);
  if (cached && Date.now() - cached.at < PUBLIC_CACHE_TTL_MS) return cached.promise;

  const promise = (async () => {
    // The public archive has more than 30 listing pages. Its sitemap supplies
    // the complete, date-ordered index in one request for local CMS fallbacks.
    if (!categoria) {
      try {
        const response = await publicFetch(`${PUBLIC_SITE_URL}/sitemap-blog.xml`);
        if (response.ok) {
          const xml = await response.text();
          const entries = new Map<string, BlogSitemapEntry>();
          for (const [, block] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
            const slug = block?.match(/<loc>https:\/\/www\.ultimamilla\.com\.ar\/blog\/([a-z0-9-]+)<\/loc>/)?.[1];
            if (!slug || !isCanonicalBlogSlug(slug)) continue;
            const cover = block?.match(/<image:loc>([^<]+)<\/image:loc>/)?.[1];
            entries.set(slug, { slug, titulo: slug, ...(cover ? { imagen_portada: decodeHtml(cover) } : {}) });
          }
          if (entries.size) return [...entries.values()];
        }
      } catch { /* Fall back to the visible paginated archive. */ }
    }
    const allSlugs: string[] = [];
    const seen = new Set<string>();
    const basePath = categoria ? `/blog/categoria/${encodeURIComponent(categoria)}` : '/blog';

    for (let page = 1; page <= 200; page += 1) {
      const url = `${PUBLIC_SITE_URL}${basePath}${page === 1 ? '' : `?page=${page}`}`;
      const res = await publicFetch(url);
      if (!res.ok) break;
      const html = await res.text();
      const pageSlugs = uniqueSlugsFromBlogHtml(html).filter((slug) => !seen.has(slug));
      if (pageSlugs.length === 0) break;

      for (const slug of pageSlugs) {
        seen.add(slug);
        allSlugs.push(slug);
      }

      const hasNext = html.includes('rel="next"') || html.includes("rel='next'") || html.includes(`href="${basePath}?page=${page + 1}"`);
      if (!hasNext && page > 1) break;
    }

    return allSlugs.map((slug) => ({ slug, titulo: slug }));
  })();

  publicBlogIndexCache.set(cacheKey, { at: Date.now(), promise });
  // Un fallo no queda cacheado: el próximo request vuelve a intentar.
  const clearFailedIndex = () => {
    if (publicBlogIndexCache.get(cacheKey)?.promise === promise) publicBlogIndexCache.delete(cacheKey);
  };
  void promise.then(entries => { if (!entries.length) clearFailedIndex(); }, clearFailedIndex);
  return promise;
}

async function fetchPublicBlogSlugs(categoria?: string): Promise<string[]> {
  return (await fetchPublicBlogIndex(categoria)).map((entry) => entry.slug);
}

async function fetchPublicBlogPost(slug: string): Promise<EntradaBlog | null> {
  if (!ENABLE_PUBLIC_BLOG_FALLBACK) return null;
  const cached = publicBlogPostCache.get(slug);
  if (cached && Date.now() - cached.at < PUBLIC_CACHE_TTL_MS) return cached.promise;
  const promise = fetchPublicBlogPostUncached(slug);
  publicBlogPostCache.set(slug, { at: Date.now(), promise });
  promise.then((post) => { if (!post) publicBlogPostCache.delete(slug); }, () => publicBlogPostCache.delete(slug));
  return promise;
}

async function fetchPublicBlogPostUncached(slug: string): Promise<EntradaBlog | null> {
  try {
    const res = await publicFetch(`${PUBLIC_SITE_URL}/blog/${encodeURIComponent(slug)}`);
    if (!res.ok) return null;
    const html = await res.text();

    const title = stripTags(html.match(/<h1[^>]*class=["'][^"']*article-title[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '');
    if (!title) return null;

    const lead = stripTags(html.match(/<p[^>]*class=["'][^"']*article-lead[^"']*["'][^>]*>([\s\S]*?)<\/p>/i)?.[1] || '');
    const prose = (
      html.match(
        /<div class=["']prose["'][^>]*>([\s\S]*?)<\/div>\s*(?:<a\b[^>]*class=["'][^"']*bp-return|<section\b[^>]*(?:um-intent-link-graph|post-|bp-author|bp-topic)|<ul\b[^>]*class=["'][^"']*bp-tags|<nav\b[^>]*class=["'][^"']*(?:post-nav|bp-pn)|<aside\b|<div\b[^>]*class=["'][^"']*tags-row|<\/article>)/i,
      )?.[1] || ''
    );
    const category = normalizeCategory(metaContent(html, 'article:section'));
    const tags = Array.from(html.matchAll(/<meta[^>]+property=["']article:tag["'][^>]+content=["']([^"']+)["']/gi)).map((match) => decodeHtml(match[1]));
    const articleCover = html.match(/<figure\b[^>]*class=["'][^"']*\bbp-cover\b[^"']*["'][^>]*>[\s\S]*?<img\b[^>]*src=["']([^"']+)["']/i)?.[1];
    const image = articleCover ? decodeHtml(articleCover) : metaContent(html, 'og:image');
    const published = metaContent(html, 'article:published_time');

    return {
      id: `public-${slug}`,
      status: 'published',
      slug,
      titulo: title,
      resumen: lead || metaContent(html, 'description'),
      contenido: prose || `<p>${lead || metaContent(html, 'description')}</p>`,
      imagen_portada: image || null,
      imagen_portada_alt: title,
      categoria: category,
      tags,
      fecha_publicacion: published || new Date().toISOString(),
      fecha_modificacion: metaContent(html, 'article:modified_time') || published || undefined,
      tiempo_lectura: Number(html.match(/(\d+)\s+min de lectura/i)?.[1] || 4),
      meta_title: metaContent(html, 'title') || `${title} | ULTIMA MILLA`,
      meta_description: metaContent(html, 'description') || lead,
      meta_keywords: metaContent(html, 'keywords') || tags.join(', '),
      social_image: image || undefined,
    };
  } catch {
    return null;
  }
}

interface BlogListing {
  posts: EntradaBlog[];
  total: number;
  unavailable?: boolean;
}

async function fetchPublicBlogListing(page: number, limit: number, categoria?: string): Promise<BlogListing | null> {
  if (!ENABLE_PUBLIC_BLOG_FALLBACK) return null;

  try {
    const all = await fetchPublicBlogSlugs(categoria);
    const offset = (page - 1) * limit;
    const pageItems = all.slice(offset, offset + limit);
    if (pageItems.length === 0) return { posts: [], total: all.length };

    const details = await Promise.all(pageItems.map(fetchPublicBlogPost));
    const posts = details.filter((post): post is EntradaBlog => post !== null);

    return {
      posts: preserveBlogPostCovers(posts) as EntradaBlog[],
      total: all.length,
      ...(posts.length < pageItems.length && { unavailable: true }),
    };
  } catch {
    return null;
  }
}

async function fetchBlogListingRaw(
  page = 1,
  limit = 10,
  categoria?: string
): Promise<BlogListing> {
  const fields = 'id,slug,titulo,resumen,imagen_portada,imagen_portada_alt,categoria,tags,fecha_publicacion,fecha_modificacion,tiempo_lectura,meta_title,meta_description,meta_keywords';
  const offset = (page - 1) * limit;
  const now = new Date();
  const itemsParams = new URLSearchParams();
  const countParams = new URLSearchParams();

  if (categoria) {
    addVisibleBlogStatusFilter(itemsParams, now, 'filter[_and][0]');
    addVisibleBlogStatusFilter(countParams, now, 'filter[_and][0]');
    itemsParams.set('filter[_and][1][categoria][_eq]', categoria);
    countParams.set('filter[_and][1][categoria][_eq]', categoria);
  } else {
    addVisibleBlogStatusFilter(itemsParams, now);
    addVisibleBlogStatusFilter(countParams, now);
  }

  itemsParams.set('filter[slug][_nin]', [...nonCanonicalBlogSlugs].join(','));
  countParams.set('filter[slug][_nin]', [...nonCanonicalBlogSlugs].join(','));
  itemsParams.set('sort', '-fecha_publicacion,id');
  itemsParams.set('limit', String(limit));
  itemsParams.set('offset', String(offset));
  itemsParams.set('fields', fields);
  countParams.set('aggregate[count]', 'id');

  try {
    const [itemsRes, countRes] = await Promise.all([
      directusFetch(`${DIRECTUS_URL}/items/blog_posts?${itemsParams.toString()}`),
      directusFetch(`${DIRECTUS_URL}/items/blog_posts?${countParams.toString()}`),
    ]);

    if (!itemsRes.ok || !countRes.ok) {
      throw new Error(`Directus blog listing failed (${itemsRes.status}/${countRes.status})`);
    }

    const [itemsData, countData] = await Promise.all([itemsRes.json(), countRes.json()]);
    if (!Array.isArray(itemsData?.data) || !Array.isArray(countData?.data)) {
      throw new Error('Directus blog listing returned an invalid payload');
    }
    const rawTotal = countData.data[0]?.count?.id;
    const total = Number(rawTotal);
    if (rawTotal === undefined || !Number.isFinite(total) || total < 0) {
      throw new Error('Directus blog listing returned an invalid count');
    }

    const contextPosts = (itemsData.data as EntradaBlog[]).filter((post) => isCanonicalBlogSlug(post.slug));
    const posts = preserveBlogPostCovers(contextPosts) as EntradaBlog[];
    return { posts, total: Math.max(posts.length, total) };
  } catch {
    const publicListing = await fetchPublicBlogListing(page, limit, categoria);
    if (publicListing && publicListing.total > 0) return publicListing;

    if (!allowMockBlogFallback()) {
      return { posts: [], total: 0, unavailable: true };
    }

    const filtered = (categoria ? MOCK_POSTS.filter(p => p.categoria === categoria) : MOCK_POSTS)
      .filter((post) => isCanonicalBlogSlug(post.slug));
    const diversified = preserveBlogPostCovers(filtered) as EntradaBlog[];
    return { posts: diversified.slice(offset, offset + limit), total: filtered.length };
  }
}

type BlogPostLookup = { status: 'published'; post: EntradaBlog } | { status: 'missing' | 'unavailable' };

async function fetchBlogPostRaw(slug: string): Promise<BlogPostLookup> {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) return { status: 'missing' };
  let verifiedAbsent = false;
  try {
    const params = new URLSearchParams();
    addVisibleBlogStatusFilter(params, new Date(), 'filter[_and][0]');
    params.set('filter[_and][1][slug][_eq]', slug);
    params.set('limit', '1');
    params.set('fields', '*');
    const res = await directusFetch(`${DIRECTUS_URL}/items/blog_posts?${params.toString()}`);
    if (!res.ok) throw new Error('Directus blog post request failed');
    const data = await res.json();
    if (!Array.isArray(data?.data)) throw new Error('Directus blog post returned an invalid payload');
    const post = data.data[0] as EntradaBlog | undefined;
    if (post?.slug === slug && typeof post.titulo === 'string' && post.titulo.trim()) {
      return { status: 'published', post: preserveBlogPostCovers([post])[0] as EntradaBlog };
    }
    verifiedAbsent = data.data.length === 0;
  } catch {
    // A network error, denied access or an invalid payload cannot confirm absence.
  }

  const publicPost = await fetchPublicBlogPost(slug);
  if (publicPost) return { status: 'published', post: publicPost };

  const mock = allowMockBlogFallback() && MOCK_POSTS.find(post => post.slug === slug);
  return mock ? { status: 'published', post: mock }
    : { status: verifiedAbsent ? 'missing' : 'unavailable' };
}

async function fetchBlogBandRaw(limit = 3): Promise<EntradaBlog[]> {
  try {
    const params = addVisibleBlogStatusFilter(new URLSearchParams());
    params.set('filter[slug][_nin]', [...nonCanonicalBlogSlugs].join(','));
    params.set('sort', '-fecha_publicacion');
    params.set('limit', String(limit));
    params.set('fields', 'id,slug,titulo,imagen_portada,categoria,fecha_publicacion');
    const res = await directusFetch(`${DIRECTUS_URL}/items/blog_posts?${params.toString()}`);
    const data = await res.json();
    const posts = (data.data || []) as EntradaBlog[];
    if (posts.length > 0) return preserveBlogPostCovers(posts) as EntradaBlog[];
    throw new Error('empty');
  } catch {
    const publicListing = await fetchPublicBlogListing(1, limit);
    if (publicListing && publicListing.posts.length > 0) return (preserveBlogPostCovers(publicListing.posts) as EntradaBlog[]).slice(0, limit);

    if (!allowMockBlogFallback()) return [];
    return (preserveBlogPostCovers(MOCK_POSTS) as EntradaBlog[]).slice(0, limit);
  }
}

/**
 * Notas puntuales por slug (artículos relacionados por cluster), con los mismos
 * campos que el listado y la misma cadena de fuentes. Respeta el orden pedido.
 */
async function fetchBlogPostsBySlugsRaw(slugs: string[]): Promise<EntradaBlog[]> {
  const wanted = [...new Set(slugs.filter((slug) => slug && isCanonicalBlogSlug(slug)))];
  if (wanted.length === 0) return [];
  // Preserve the requested order and each note’s assigned cover.
  const order = (posts: EntradaBlog[]) => preserveBlogPostCovers(wanted
    .map((slug) => posts.find((post) => post.slug === slug))
    .filter((post): post is EntradaBlog => Boolean(post))) as EntradaBlog[];

  try {
    const params = new URLSearchParams();
    addVisibleBlogStatusFilter(params, new Date(), 'filter[_and][0]');
    params.set('filter[_and][1][slug][_in]', wanted.join(','));
    params.set('limit', String(wanted.length));
    params.set('fields', 'id,slug,titulo,resumen,imagen_portada,imagen_portada_alt,categoria,tags,fecha_publicacion,fecha_modificacion,tiempo_lectura');
    const res = await directusFetch(`${DIRECTUS_URL}/items/blog_posts?${params.toString()}`);
    if (!res.ok) throw new Error(`Directus ${res.status}`);
    const data = await res.json();
    const posts = order((data.data || []) as EntradaBlog[]);
    if (posts.length > 0) return posts;
    throw new Error('empty');
  } catch {
    const fallback = await Promise.all(wanted.map((slug) => fetchPublicBlogPost(slug)));
    return order(fallback.filter((post): post is EntradaBlog => Boolean(post)));
  }
}

export interface BlogSitemapEntry {
  slug: string;
  titulo: string;
  fecha_publicacion?: string;
  fecha_modificacion?: string;
  imagen_portada?: string | null;
  categoria?: string;
  resumen?: string;
  tags?: string[];
}

/**
 * Entradas para sitemap/índices: la misma cadena de fuentes que el blog
 * renderizado (Directus → sitio público), sin traer cuerpos.
 */
async function fetchBlogSitemapEntriesRaw(limit: number, withSearchMetadata: boolean): Promise<BlogSitemapEntry[]> {
  try {
    const params = addVisibleBlogStatusFilter(new URLSearchParams());
    params.set('filter[slug][_nin]', [...nonCanonicalBlogSlugs].join(','));
    params.set('sort', '-fecha_publicacion');
    params.set('limit', String(limit));
    const fields = 'slug,titulo,categoria,fecha_publicacion,fecha_modificacion,imagen_portada';
    params.set('fields', withSearchMetadata ? fields + ',resumen,tags' : fields);
    const res = await directusFetch(`${DIRECTUS_URL}/items/blog_posts?${params.toString()}`);
    if (!res.ok) throw new Error(`Directus ${res.status}`);
    const data = await res.json();
    const posts = ((data.data || []) as BlogSitemapEntry[]).filter((post) => isCanonicalBlogSlug(post.slug));
    if (posts.length > 0) return preserveBlogPostCovers(posts) as BlogSitemapEntry[];
    throw new Error('empty');
  } catch {
    try {
      const entries = await fetchPublicBlogIndex();
      if (entries.length > 0) return limit < 0 ? entries : entries.slice(0, limit);
    } catch {
      // El índice estático de respaldo se combina en la ruta del sitemap.
    }
    return [];
  }
}

export async function fetchBlogListing(page = 1, limit = 10, categoria?: string) {
  const listing = await fetchBlogListingRaw(page, limit, categoria);
  return { ...listing, posts: listing.posts.map(correctBlogEditorial) };
}
export async function lookupBlogPost(slug: string): Promise<BlogPostLookup> {
  const lookup = await fetchBlogPostRaw(slug);
  return lookup.status === 'published' ? { status: 'published', post: correctBlogEditorial(lookup.post) } : lookup;
}

export async function fetchBlogPost(slug: string) {
  const lookup = await lookupBlogPost(slug);
  return lookup.status === 'published' ? lookup.post : null;
}
export async function fetchBlogBand(limit = 3) {
  return (await fetchBlogBandRaw(limit)).filter(post => isCanonicalBlogSlug(post.slug)).map(correctBlogEditorial);
}
export async function fetchBlogPostsBySlugs(slugs: string[]) {
  return (await fetchBlogPostsBySlugsRaw(slugs)).map(correctBlogEditorial);
}
export async function fetchBlogSitemapEntries(limit = 500, { withSearchMetadata = false } = {}) {
  return (await fetchBlogSitemapEntriesRaw(limit, withSearchMetadata)).map(correctBlogEditorial);
}
