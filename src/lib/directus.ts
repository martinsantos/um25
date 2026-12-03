import { getAntecedenteThumb } from './um26-data/images';
import { BASE_POSTER, posterForAntecedente } from '../data/cine/posters';
import { createDirectus, rest, readItems, readItem, staticToken } from '@directus/sdk';
import type {
  ServicioV4,
  ProductoV4,
  AntecedenteV4,
  AntecedenteServicioRelation
} from '../types/directus-v4';
import { getDirectusInternalUrl, getDirectusToken, isLocalProdReplica } from '../config/runtime';
import { normalizeServicioRecord } from '../utils/normalizeServicioRecord';
import { findPublishedEditorialProduct, isValidEmbeddedProductCatalog, normalizeEmbeddedProductCatalog, snapshotProductCatalog } from '../utils/directusProductCatalog';
import { visibleBlogStatusDirectusFilter } from '../utils/blogPublishing';
import { preserveBlogPostCovers } from '../utils/blogCoverDiversity.js';
import { isCanonicalBlogSlug } from '../data/seoRedirects';
import { fetchWithTimeout, getFetchTimeoutMs, withTimeout } from '../utils/fetchWithTimeout';
import { protectPublicCase } from '../utils/publicCasePrivacy.js';

const readItemsAny = readItems as any;
const readItemAny = readItem as any;
const DIRECTUS_TIMEOUT_MS = getFetchTimeoutMs(process.env['DIRECTUS_TIMEOUT_MS']);

// SSR: misma máquina que Directus (prod :8055, réplica local vía túnel o localhost)
export const DIRECTUS_CONFIG = {
  url: getDirectusInternalUrl(),
  token: getDirectusToken(),
};

// 1. Tipos compatibles con tus colecciones (ACTUALIZADOS V4)
type Colecciones = {
  Servicios: ServicioV4; // Nombre correcto con mayúscula (tabla real en DB)
  servicios: ServicioV4; // Alias por compatibilidad legacy
  Antecedentes: AntecedenteV4; // Nombre correcto con mayúscula (tabla real en DB)
  antecedentes: AntecedenteV4; // Alias por compatibilidad legacy
  antecedentes_servicios: AntecedenteServicioRelation; // NUEVO M2M V4
  blog_posts: EntradaBlog;
  casos_de_exito: CasoExito;
};

if (!DIRECTUS_CONFIG.url) {
  throw new Error('Configuración de Directus incompleta: falta DIRECTUS_INTERNAL_URL o PUBLIC_DIRECTUS_URL');
}

if (!DIRECTUS_CONFIG.token && !isLocalProdReplica()) {
  console.warn('[directus] Token ausente: se intentará lectura pública del CMS sin snapshots.');
}

// Exportar cliente con tipos para casos específicos
export const getClient = () => {
  const client = createDirectus<Colecciones>(DIRECTUS_CONFIG.url);
  const restWithTimeout = rest({
    onRequest: (request) => withTimeout(request, DIRECTUS_TIMEOUT_MS),
  });

  if (DIRECTUS_CONFIG.token) {
    return client.with(staticToken(DIRECTUS_CONFIG.token)).with(restWithTimeout);
  }

  return client.with(restWithTimeout);
};

type DirectusJsonOptions = {
  allowMissing?: boolean;
};

function getDirectusFetchHeaders(includeToken = true): Record<string, string> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (includeToken && DIRECTUS_CONFIG.token) {
    headers['Authorization'] = `Bearer ${DIRECTUS_CONFIG.token}`;
  }
  return headers;
}

async function requestDirectusJson<T>(
  path: string,
  options: DirectusJsonOptions = {},
  includeToken = true,
): Promise<T | null> {
  const baseUrl = DIRECTUS_CONFIG.url.replace(/\/$/, '');
  const response = await fetchWithTimeout(`${baseUrl}${path}`, {
    headers: getDirectusFetchHeaders(includeToken),
  }, DIRECTUS_TIMEOUT_MS);

  if ((response.status === 401 || response.status === 403) && includeToken && DIRECTUS_CONFIG.token) {
    console.warn(`[directus] Token rechazado para ${path}; reintentando lectura pública.`);
    return requestDirectusJson<T>(path, options, false);
  }

  if (response.status === 404 && options.allowMissing) return null;

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`[directus] ${path} respondió ${response.status}: ${body.slice(0, 280)}`);
  }

  return response.json() as Promise<T>;
}

function directusDataArray<T>(payload: { data?: T[] } | null): T[] {
  return Array.isArray(payload?.data) ? payload.data : [];
}

function directusDataItem<T>(payload: { data?: T } | null): T | null {
  return payload?.data || null;
}

function isDirectusNotFound(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const candidate = error as {
    status?: unknown;
    statusCode?: unknown;
    response?: { status?: unknown };
    errors?: Array<{ extensions?: { status?: unknown } }>;
    cause?: unknown;
  };
  if ([candidate.status, candidate.statusCode, candidate.response?.status].some((status) => Number(status) === 404)) {
    return true;
  }
  if (candidate.errors?.some((item) => Number(item.extensions?.status) === 404)) return true;
  return candidate.cause !== error && isDirectusNotFound(candidate.cause);
}

async function loadSnapshotData<T>(fileName: string): Promise<T[]> {
  const snapshot = await import(`../data/snapshots/${fileName}.json`);
  return (snapshot.data || snapshot.default?.data || []) as T[];
}

async function getServicioFromSnapshot(numId: number): Promise<ServicioV4 | null> {
  const allServicios = await loadSnapshotData<ServicioV4>('servicios');
  const servicio = allServicios.find((s) => Number(s.id) === numId);
  if (!servicio) return null;
  const productos = await getSnapshotProductsForService(numId);
  return normalizeServicioRecord({ ...servicio, productos, Productos: productos });
}

async function getSnapshotProductsForService(serviceId: number): Promise<ProductoV4[]> {
  const [allProducts, services] = await Promise.all([
    loadSnapshotData<ProductoV4>('productos'),
    loadSnapshotData<ServicioV4 & { Productos?: unknown }>('servicios'),
  ]);
  // The service snapshot owns catalog membership, just like the live JSON.
  // The separate product archive also contains editorial landings (CCTV AI).
  return snapshotProductCatalog(services, allProducts, serviceId);
}

async function normalizeProductsWithSnapshot(catalog: unknown, serviceId: number): Promise<ProductoV4[] | null> {
  if (!isValidEmbeddedProductCatalog(catalog)) return null;
  const snapshotProducts = await getSnapshotProductsForService(serviceId);
  return normalizeEmbeddedProductCatalog(catalog, serviceId, snapshotProducts);
}

async function getProductoFromSnapshotBySlug(slug: string): Promise<ProductoV4 | null> {
  const allProductos = await loadSnapshotData<ProductoV4>('productos');
  return (
    allProductos.find((producto: any) =>
      String(producto.slug_producto || producto.slug || '')
        .replace(/^\/|\/$/g, '')
        .toLowerCase() === slug.toLowerCase()
    ) || null
  );
}

async function getAntecedentesFromSnapshot(): Promise<AntecedenteV4[]> {
  return (await loadSnapshotData<AntecedenteV4>('antecedentes')).map(protectPublicCase);
}

async function getAntecedenteFromSnapshot(id: number | string): Promise<AntecedenteV4 | null> {
  const allAntecedentes = await getAntecedentesFromSnapshot();
  return allAntecedentes.find((antecedente) => String(antecedente.id) === String(id)) || null;
}

// 5. Tipos según tu estructura actual
export interface Servicio {
  id: string;
  titulo: string;
  slug: string;
  descripcion: string;
  imagen_destacada: ArchivoDirectus | null;
  contenido: string;
  estado: 'publicado' | 'borrador';
  fecha_publicacion?: string;
}

export interface CasoExito {
  id: string;
  titulo: string;
  slug: string;
  resumen: string;
  imagen_portada: ArchivoDirectus | null;
  contenido: string;
  estado: 'publicado' | 'borrador';
  fecha_publicacion: string;
}

export interface EntradaBlog {
  id: string;
  status: 'published' | 'draft' | 'scheduled';
  slug: string;
  titulo: string;
  resumen: string;
  contenido: string;
  imagen_portada: string | null;
  imagen_portada_alt?: string;
  categoria: 'noticias' | 'proyectos' | 'tecnico' | 'tecnologia' | 'empresa';
  tags: string[];
  fecha_publicacion: string;
  fecha_modificacion?: string;
  tiempo_lectura: number;
  // SEO override fields (optional — filled via Directus admin)
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
  // Social overrides
  social_image?: string;
}

type ArchivoDirectus = {
  id: string;
  nombre_descarga: string;
  tipo: string;
  ancho?: number;
  alto?: number;
};

function blogSortTime(value: string | null | undefined): number {
  const time = Date.parse(value || '');
  return Number.isFinite(time) ? time : 0;
}

async function getStaticBlogPosts(limite: number = 10): Promise<EntradaBlog[]> {
  try {
    const { blogPosts } = await import('../data/blog-posts');
    const normalizedPosts: EntradaBlog[] = blogPosts
      .map((post: any): EntradaBlog => ({
        id: String(post.id || post.slug),
        status: 'published',
        slug: post.slug,
        titulo: post.title || post.titulo || '',
        resumen: post.excerpt || post.resumen || '',
        contenido: post.content || post.contenido || '',
        imagen_portada: post.image || null,
        categoria: 'tecnico',
        tags: Array.isArray(post.tags) ? post.tags.map(String) : [],
        fecha_publicacion: post.date || post.fecha_publicacion || '',
        tiempo_lectura: Number(post.readTime || post.tiempo_lectura || 5),
      }));

    const visibleCanonicalPosts = normalizedPosts
      .filter((post: EntradaBlog) => isCanonicalBlogSlug(post.slug))
      .sort((a: EntradaBlog, b: EntradaBlog) =>
        blogSortTime(b.fecha_publicacion) - blogSortTime(a.fecha_publicacion),
      );

    return preserveBlogPostCovers(visibleCanonicalPosts).slice(0, limite) as EntradaBlog[];
  } catch {
    return [];
  }
}

// 6. Funciones específicas para cada colección (LEGACY - mantener por compatibilidad)
export const getServicios = async (limite: number = 10) =>
  (await getServiciosV4()).slice(0, limite);

export const getBlogPosts = async (limite: number = 10) => {
  try {
    const client = getClient() as any;
    const posts = await client.request(
      readItemsAny('blog_posts', {
        limit: limite,
        fields: ['*'],
        filter: visibleBlogStatusDirectusFilter(),
        sort: ['-fecha_publicacion'],
      }),
    );
    const visibleCanonicalPosts = ((posts || []) as EntradaBlog[])
      .filter((post) => post?.slug && isCanonicalBlogSlug(post.slug));
    if (visibleCanonicalPosts.length > 0) {
      return preserveBlogPostCovers(visibleCanonicalPosts).slice(0, limite) as EntradaBlog[];
    }
  } catch (error) {
    console.error('[directus] Error fetching sorted blog_posts:', error);
  }
  return getStaticBlogPosts(limite);
};

export const getCasosExito = async (limite: number = 10) =>
  (await getAllAntecedentes()).slice(0, limite);

// ==========================================
// 7. FUNCIONES V4 - Sistema de Diseño V4
// ==========================================

/**
 * Obtiene todos los servicios V4
 * Usado en páginas de listado de servicios
 * Productos viene embebido en Servicios.Productos; solo se usa el snapshot
 * cuando ese campo falta o no tiene el shape publicado.
 */
export async function getServiciosV4(): Promise<ServicioV4[]> {
  try {
    const client = getClient();
    const response = await client.request(
      readItemsAny('Servicios', {
        fields: [
          'id',
          'Titulo',
          'Descripcion',
          'Imagen',
          'Subtitulo',
          'Stats',
          'PorQueElegirnos',
          'Area',
          'Cliente',
          'Productos'
        ],
        sort: ['id']
      })
    );

    if (!Array.isArray(response)) throw new Error('Respuesta de Servicios con formato inválido');
    const list = response as unknown as ServicioV4[];
    return Promise.all(list.map(async (item) => {
        const productos = await normalizeProductsWithSnapshot((item as any).Productos ?? (item as any).productos, Number(item.id));
        const finalProducts = productos ?? await getSnapshotProductsForService(Number(item.id));
        return normalizeServicioRecord({
          ...item,
          productos: finalProducts,
          Productos: finalProducts,
        });
    }));
  } catch {
    console.error('[directus] Error fetching servicios V4; trying snapshot.');
    try {
      const snapshot = await loadSnapshotData<ServicioV4>('servicios');
      return Promise.all(snapshot.map(async (item) => {
        const productos = await getSnapshotProductsForService(Number(item.id));
        return normalizeServicioRecord({ ...item, productos, Productos: productos });
      }));
    } catch {
      return [];
    }
  }
}

/**
 * Obtiene un servicio específico con todos sus productos
 * Usado en página de detalle de servicio (/servicios/[id]/[slug])
 * Lee el JSON Productos incluido en el servicio, sin una segunda consulta.
 */
export async function getServicioConProductos(id: number | string): Promise<ServicioV4 | null> {
  const numId = Number(id);
  try {
    const client = getClient();

    // Query 1: Obtener servicio
    const servicio = await client.request(
      readItemAny('Servicios', id, {
        fields: [
          'id',
          'Titulo',
          'Descripcion',
          'Imagen',
          'Subtitulo',
          'Stats',
          'PorQueElegirnos',
          'Area',
          'Cliente',
          'Productos'
        ]
      })
    );

    if (!servicio) {
      return null;
    }

    const productos = await normalizeProductsWithSnapshot(
      (servicio as any).Productos ?? (servicio as any).productos,
      numId,
    );
    const finalProducts = productos ?? await getSnapshotProductsForService(numId);
    return normalizeServicioRecord({
      ...(servicio as any),
      productos: finalProducts,
      Productos: finalProducts,
    });
  } catch (error) {
    if (isDirectusNotFound(error)) return null;
    console.error(`[directus] Error fetching servicio ${id}; trying snapshot.`);
    try {
      return getServicioFromSnapshot(numId);
    } catch {
      return null;
    }
  }
}

/**
 * Obtiene los productos del JSON embebido en Servicios.Productos.
 * Un array válido vacío significa que el servicio no tiene productos; solo errores
 * o datos con shape inválido habilitan el snapshot histórico.
 */
export async function getProductosPorServicio(servicioId: number): Promise<ProductoV4[]> {
  try {
    const response = await getClient().request(
      readItemAny('Servicios', servicioId, { fields: ['id', 'Productos'] })
    );
    if (!response) return [];
    const normalized = await normalizeProductsWithSnapshot(
      (response as any)?.Productos ?? (response as any)?.productos,
      servicioId,
    );
    if (normalized) return normalized;
  } catch (error) {
    if (isDirectusNotFound(error)) return [];
    if (import.meta.env.DEV) console.warn(`[directus] Productos del servicio ${servicioId} no disponibles; usando snapshot.`);
  }
  try { return await getSnapshotProductsForService(servicioId); } catch { return []; }
}

/**
 * Obtiene un producto comercial con template propio.
 * Resuelve el producto editorial CCTV AI desde su registro publicado en snapshot.
 * Los demás slugs se cotejan contra el JSON vivo del servicio; allí los productos no
 * traen slug propio, así que se conserva solo un slug ya existente en snapshot.
 */
export async function getProductoComercialBySlug(slug: string): Promise<ProductoV4 | null> {
  const fallback = await getProductoFromSnapshotBySlug(slug);
  if (!fallback) return null;
  const editorialProduct = findPublishedEditorialProduct(slug, [fallback]);
  if (editorialProduct) return editorialProduct;

  try {
    const client = getClient();
    const serviceId = typeof fallback.servicio_id === 'number'
      ? fallback.servicio_id
      : Number((fallback.servicio_id as ServicioV4)?.id);
    const response = await client.request(
      readItemAny('Servicios', serviceId, { fields: ['id', 'Productos'] })
    );
    if (!response) return null;
    const liveProducts = await normalizeProductsWithSnapshot(
      (response as any)?.Productos ?? (response as any)?.productos,
      serviceId,
    );
    if (!liveProducts) return fallback;
    const live = liveProducts.find((product) =>
      product.id === fallback.id || normalizeProductTitle(product.titulo) === normalizeProductTitle(fallback.titulo)
    );
    if (!live) return null;
    return { ...fallback, ...live };
  } catch (error) {
    if (isDirectusNotFound(error)) return null;
    if (import.meta.env.DEV) {
      console.warn(`[directus] Producto ${slug} no disponible desde API, usando snapshot.`);
    }
    return fallback;
  }
}

function normalizeProductTitle(value: unknown): string {
  return typeof value === 'string'
    ? value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase('es')
    : '';
}

/**
 * Obtiene un antecedente con sus servicios relacionados (M2M)
 * Usado en página de detalle de antecedente (/antecedentes/[id]/[slug])
 */
export async function getAntecedenteConServicios(id: number | string): Promise<AntecedenteV4 | null> {
  try {
    const fields = [
      '*',
      'Imagen.*',
      'ImagenPrincipal.*',
      'Imagenes.*',
      'Imagenes.directus_files_id',
      'servicios_relacionados.Servicios_id.id',
      'servicios_relacionados.Servicios_id.Titulo',
      'servicios_relacionados.Servicios_id.Descripcion',
      'servicios_relacionados.Servicios_id.Imagen',
      'servicios_relacionados.Servicios_id.Area',
      'servicios_relacionados.orden',
      'servicios_relacionados.destacado',
    ].join(',');
    const payload = await requestDirectusJson<{ data?: AntecedenteV4 }>(
      `/items/Antecedentes/${encodeURIComponent(String(id))}?fields=${encodeURIComponent(fields)}`,
      { allowMissing: true },
    );

    const item = directusDataItem<AntecedenteV4>(payload);
    return item ? protectPublicCase(item) : null;
  } catch (error) {
    console.error(`Error fetching antecedente ${id} with services from Directus, trying snapshot:`, error);
    return getAntecedenteFromSnapshot(id);
  }
}

/**
 * Obtiene antecedentes relacionados con un servicio específico (reverso M2M)
 * Útil para mostrar proyectos en la página de un servicio
 */
export async function getAntecedentesPorServicio(servicioId: number, limit: number = 6): Promise<AntecedenteV4[]> {
  try {
    const client = getClient();
    const response = await client.request(
      readItemsAny('Antecedentes', {
        filter: {
          'servicios_relacionados.Servicios_id': { _eq: servicioId }
        },
        limit,
        sort: ['-Fecha', '-id'],
        fields: [
          'id',
          'Titulo',
          'Descripcion',
          'Imagen'
        ]
      })
    );

    return ((response || []) as unknown as AntecedenteV4[]).map(protectPublicCase);
  } catch (error) {
    console.error(`Error fetching antecedentes for servicio ${servicioId}:`, error);
    return [];
  }
}

/**
 * Búsqueda de servicios por área o palabra clave
 * Útil para filtros y búsqueda
 */
export async function buscarServicios(query: string, area?: string): Promise<ServicioV4[]> {
  try {
    const client = getClient();
    const filters: any = {
      _and: []
    };

    // Filtro por área si se especifica
    if (area) {
      filters._and.push({ Area: { _eq: area } });
    }

    // Búsqueda por texto en título o descripción
    if (query) {
      filters._and.push({
        _or: [
          { Titulo: { _icontains: query } },
          { Descripcion: { _icontains: query } },
          { Subtitulo: { _icontains: query } }
        ]
      });
    }

    const response = await client.request(
      readItemsAny('Servicios', {
        filter: filters._and.length > 0 ? filters : undefined,
        fields: [
          'id',
          'Titulo',
          'Descripcion',
          'Imagen',
          'Subtitulo',
          'Area',
          'Cliente',
          'Productos'
        ],
        sort: ['Titulo']
      })
    );

    const list = (response || []) as unknown as ServicioV4[];
    return Promise.all(list.map(async (item) => {
      const productos = await normalizeProductsWithSnapshot((item as any).Productos ?? (item as any).productos, Number(item.id));
      const finalProducts = productos ?? await getSnapshotProductsForService(Number(item.id));
      return normalizeServicioRecord({
        ...item,
        productos: finalProducts,
        Productos: finalProducts,
      });
    }));
  } catch (error) {
    console.error('Error searching servicios:', error);
    return [];
  }
}

/**
 * Obtiene el catálogo agregando los productos embebidos en Servicios.
 * No consulta una colección productos inexistente en Directus.
 */
export async function getAllProductos(): Promise<ProductoV4[]> {
  try {
    const servicios = await getServiciosV4();
    return servicios.flatMap((servicio) => Array.isArray(servicio.productos) ? servicio.productos : []);
  } catch (error) {
    console.error('Error fetching all productos:', error);
    return [];
  }
}

/**
 * Obtiene las imágenes del Hero de la página principal
 * Ordenadas por el campo 'orden'
 */
export async function getHeroHomeImages() {
  try {
    const client = getClient();
    const response = await client.request(
      readItemsAny('Hero_Home', {
        sort: ['orden'],
        fields: ['id', 'titulo', 'orden', 'imagen'],
        limit: -1
      })
    );

    return (response || []) as unknown as Array<{
      id: number;
      titulo: string;
      orden: number;
      imagen: string;
    }>;
  } catch (error) {
    console.error('Error fetching Hero_Home images, trying snapshot:', error);
    try {
      const snapshot = await import('../data/snapshots/hero.json');
      return (snapshot.data || snapshot.default?.data || []) as Array<{
        id: number;
        titulo: string;
        orden: number;
        imagen: string;
      }>;
    } catch {
      return [];
    }
  }
}

// ==========================================
// 8. EXPORT TYPES (para usar en páginas)
// ==========================================

export type { ServicioV4, ProductoV4, AntecedenteV4, AntecedenteServicioRelation };

// ==========================================
// 9. HELPER FUNCTION - Directus Image URL
// ==========================================

/**
 * Convierte un UUID de imagen de Directus a URL utilizable.
 *
 * Estrategia:
 * 1. Si existe copia pública local mapeada → usarla (servicios, productos, hero)
 * 2. Si no está mapeada y Directus disponible → /assets/{uuid} (Nginx proxy)
 *
 * El mapa local se genera con: node scripts/generate-image-map.mjs
 */
const uuidRegex = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

// Mapa de UUIDs a imágenes locales (servicios, productos, hero)
let imageLocalMap: Record<string, string> = {};
try {
  const mapModule = await import('../data/image-local-map.json');
  imageLocalMap = mapModule.default || mapModule;
} catch (error) {
  console.error('[directus] Failed to load image-local-map.json:', error);
  // No map available, will use Directus URLs
}


const directusAssetsAvailable = !import.meta.env?.DEV || isLocalProdReplica();

// Cache-bust version: incrementar cuando se actualizan imágenes en Directus
const IMAGE_CACHE_VERSION = '20260201';

export function getDirectusImageUrl(imageId: string | null | undefined): string {
  if (!imageId) {
    console.warn('[directus] getDirectusImageUrl called with empty imageId');
    return '';
  }
  if (!uuidRegex.test(imageId)) {
    console.warn(`[directus] Invalid UUID format: ${imageId}`);
    return '';
  }

  // Prioridad 1: copia pública local cuando existe.
  // Productos/servicios tienen UUIDs privados en Directus; /assets puede responder 403 en producción.
  const localPath = imageLocalMap[imageId];
  if (localPath) {
    return localPath;
  }

  // Prioridad 2: Directus /assets/ en runtime público cuando no hay copia local.
  if (directusAssetsAvailable) {
    return `/assets/${imageId}?v=${IMAGE_CACHE_VERSION}`;
  }

  // Réplica: convención pública de prod (/uploads/antecedentes/{uuid}.jpg)
  if (isLocalProdReplica()) {
    return `/uploads/antecedentes/${imageId}.jpg`;
  }

  console.warn(`[directus] No local mapping for UUID ${imageId}, using default placeholder`);
  return '/images/default-background.jpg';
}

/**
 * Devuelve la URL de fallback local para una imagen de Directus.
 * Para uso en onerror de <img> tags.
 */
export function getDirectusImageFallback(imageId: string | null | undefined): string {
  if (!imageId) return '/images/default-background.jpg';
  if (!uuidRegex.test(imageId)) return '/images/default-background.jpg';
  const localPath = imageLocalMap[imageId];
  if (localPath) return localPath;
  return '/images/default-background.jpg';
}

export function getGeneratedAntecedenteImageUrl(id: string | number | null | undefined): string {
  if (id === null || id === undefined || id === '') return '';
  return getAntecedenteThumb(id) || posterForAntecedente(id);
}

export function getAntecedenteImageUrl(
  item: { id?: string | number | null; original_id?: string | number | null; Imagen?: string | { id?: string; directus_files_id?: string } | null } | null | undefined
): string {
  if (!item) return '/images/default-background.jpg';
  // Sin recurrir a los archivos de Directus: también eran imágenes generadas.
  return getGeneratedAntecedenteImageUrl(item.id) || getGeneratedAntecedenteImageUrl(item.original_id) || BASE_POSTER;
}

/**
 * Obtiene todos los antecedentes V4 desde Directus
 * Usado en página de listado de antecedentes con todas las imágenes únicas
 */
export async function getAllAntecedentes(id?: number): Promise<AntecedenteV4[]> {
  try {
    const fields = [
      'id',
      'Titulo',
      'Descripcion',
      'Cliente',
      'Imagen',
      'Area',
      'Unidad_de_negocio',
      'Fecha',
      'Presupuesto',
      'original_id',
    ].join(',');
    const selection = id === undefined ? 'sort[]=-Fecha&sort[]=-id&limit=-1'
      : new URLSearchParams({ 'filter[id][_eq]': String(id), limit: '1' }).toString();
    const response = await requestDirectusJson<{ data?: AntecedenteV4[] }>(
      `/items/Antecedentes?fields=${encodeURIComponent(fields)}&${selection}`,
    );

    const list = directusDataArray<AntecedenteV4>(response).map(protectPublicCase);
    if (id !== undefined) return list.filter(item => Number(item.id) === id);
    if (list.length > 0) return list;

    console.warn('[directus] Antecedentes vacíos desde API, usando snapshot');
    return getAntecedentesFromSnapshot();
  } catch (error) {
    console.error('Error fetching antecedentes V4 from Directus, trying snapshot:', error);
    try {
      if (id === undefined) return await getAntecedentesFromSnapshot();
      const row = await getAntecedenteFromSnapshot(id);
      return row ? [row] : [];
    } catch {
      return [];
    }
  }
}
