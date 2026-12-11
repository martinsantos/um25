/** Exact public route scope for the reviewed Despiece delivery. */
const sectors = new Set(['aeropuertos', 'bodegas', 'constructoras', 'gobiernosectorpublico', 'industria', 'mineria', 'salud', 'hoteleria-turismo', 'comercio-retail']);
const fixed = new Set(['/', '/servicios', '/sectores', '/antecedentes', '/nosotros', '/contacto', '/documentacion', '/privacidad', '/blog', '/en', '/en/services', '/en/about', '/en/contact', '/antecedentes/datos.json']);
// Archive IDs 10991, 10980 and 10942 match the current records by client, SGI start date and scope.
const historicalCaseRedirects = new Map([
  ['/antecedentes/10991/jose-nucete-e-hijos-sa-soporte-it', '/antecedentes/3311/soporte-de-infraestructura-it-de-alta-disponibilidad-jose-nucete-e-hijos-sa-abril-2021'],
  ['/antecedentes/10980/hospital-a-italo-perrupato-sdi', '/antecedentes/3332/infraestructura-hospitalaria-servicio-tecnico-hospital-a-italo-perrupato'],
  ['/antecedentes/10942/hospital-a-italo-perrupato-sdi', '/antecedentes/3373/soporte-de-infraestructura-it-de-alta-disponibilidad-hospital-a-italo-perrupato-febrero-2020'],
]);
const legacyRedirects = new Map([
  ['/servicios/redes-de-datos', '/servicios/101'],
  ['/servicios/telefonia-y-citofonia', '/servicios/103'],
  ['/servicios/software-a-medida', '/servicios/104'],
  ['/servicios/web', '/servicios/104'],
  ['/servicios/web-services-servicios-web', '/servicios/104'],
  ['/servicios-live', '/servicios'],
  ['/sector', '/sectores'],
  ['/sector/desarrollos-inmobiliarios', '/sectores/constructoras'],
  ['/blog/categoria', '/blog'],
  ['/ultima-milla', '/nosotros'],
  ['/uma', '/nosotros'],
  ['/en/mineria', '/sectores/mineria'],
  // La página de certificaciones se fusionó con Documentación técnica (10/12/2026).
  ['/certificaciones', '/documentacion'],
]);
/** Resolve only URLs that identify a public project, including verified historical aliases. */
export function caseLinkReference(input: string): string | undefined {
  const match = /^(?:(?:https?:\/\/)?(?:www\.)?ultimamilla\.com\.ar)?(\/(?:propuesta\/)?antecedentes\/[^?#\s]+)(?:[?#]\S*)?$/i.exec(input.trim());
  if (!match) return;
  const path = publicDespiecePath(match[1]!);
  const target = historicalCaseRedirects.get(path) || path;
  const project = /^\/antecedentes\/(?:um-?)?(\d{1,8})(?:\/[^/]+)?$/i.exec(target);
  return project ? 'UM-' + Number(project[1]) : undefined;
}

export function publicDespiecePath(path: string): string {
  return (path.replace(/^\/propuesta(?=\/|$)/, '').replace(/\/$/, '') || '/');
}
export function despieceRoute(path: string, method = 'GET'): { redirect?: string; rewrite?: string } | null {
  if (!['GET', 'HEAD'].includes(method)) return null;
  const p = path.replace(/\/$/, '') || '/';
  const historicalCase = historicalCaseRedirects.get(p);
  if (historicalCase) return { redirect: historicalCase };
  // This diagnostic remains non-indexable and is not a public page alias.
  if (p === '/propuesta/auditoria.json') return null;
  if (p === '/propuesta' || p.startsWith('/propuesta/')) {
    const target = publicDespiecePath(p);
    const publicRoute = despieceRoute(target, method);
    if (publicRoute) return { redirect: publicRoute.redirect ?? target };
    return /^\/blog\/[a-z0-9-]+$/.test(target) ? { redirect: target } : null;
  }
  if (sectors.has(p.slice(1))) return { redirect: '/sectores' + p };
  if (p === '/sectores/software') return { redirect: '/software' };
  if (p === '/sectores/seguridad-electronica') return { redirect: '/seguridad-electronica' };
  if (p === '/sectores/gobierno') return { redirect: '/sectores/gobiernosectorpublico' };
  if (p === '/en/contacto') return { redirect: '/en/contact' };
  // Direcciones viejas que Google sigue rastreando (Search Console, 10/12/2026): se llevan a la página vigente.
  const legacy = legacyRedirects.get(p);
  if (legacy) return { redirect: legacy };
  const oldSector = p.match(/^\/sector\/([^/]+)$/);
  if (oldSector) return { redirect: sectors.has(oldSector[1]!) ? '/sectores/' + oldSector[1] : '/sectores' };
  // No hay versión en inglés del archivo ni del blog: se lleva a la ficha o nota en castellano.
  const englishCase = p.match(/^\/en\/antecedentes(\/\d+\/[^/]+)?$/);
  if (englishCase) return { redirect: '/antecedentes' + (englishCase[1] ?? '') };
  const englishPost = p.match(/^\/en\/blog(\/[a-z0-9-]+)?$/);
  if (englishPost) return { redirect: '/blog' + (englishPost[1] ?? '') };
  const printedCase = /^\/antecedentes\/um-?(\d{1,8})\/[^/]+$/i.exec(p);
  if (printedCase) return { rewrite: '/antecedentes/' + printedCase[1] };
  const oldService = p.match(/^\/servicios\/(10[1-8])\/([^/]+)$/);
  if (oldService && oldService[2] !== 'ficha') return { redirect: '/servicios/' + oldService[1] };
  const sector = p.match(/^\/sectores\/([^/]+)$/);
  if (fixed.has(p) || /^\/servicios\/10[1-8]$/.test(p) ||
      (sector && sectors.has(sector[1]!)) ||
      /^\/antecedentes\/\d+\/[^/]+$/.test(p)) {
    return { rewrite: '/propuesta' + (p === '/' ? '' : p) };
  }
  // Keep the production article renderer: TOC, contextual links, previous/next,
  // FAQ/BlogPosting metadata and editorial normalization are already integrated there.
  return null;
}

/** Parámetros del archivo anterior (paginado, orden y vista) que el catálogo actual ya no usa. */
const LEGACY_ARCHIVE_PARAMS = ['page', 'sort', 'view', 'reset'];
/**
 * Google sigue rastreando variantes viejas del archivo (/antecedentes?sector=…&sort=…&page=…):
 * Search Console las informa como «rastreadas, sin indexar» (593 al 11/12/2026). Se redirigen a la
 * misma búsqueda sin los parámetros viejos; los filtros vigentes se conservan.
 */
export function legacyArchiveRedirect(pathname: string, search: string): string | null {
  if ((pathname.replace(/\/$/, '') || '/') !== '/antecedentes' || !search) return null;
  const params = new URLSearchParams(search);
  if (!LEGACY_ARCHIVE_PARAMS.some(key => params.has(key))) return null;
  for (const key of LEGACY_ARCHIVE_PARAMS) params.delete(key);
  const rest = params.toString();
  return '/antecedentes' + (rest ? '?' + rest : '');
}
