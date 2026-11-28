export const BLOG_LISTING_CATEGORIES = [
  'noticias',
  'proyectos',
  'tecnico',
  'tecnologia',
  'empresa',
] as const;

export type BlogListingCategory = (typeof BLOG_LISTING_CATEGORIES)[number];

export interface BlogListingRoute {
  page: number;
  category?: BlogListingCategory;
  search?: string;
  invalidCategory: boolean;
  canonicalPath?: string;
  redirectTo?: string;
}

function positiveIntegerOrOne(value: string | null): number {
  if (!value || !/^\d+$/.test(value)) return 1;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 1;
}

export function blogListingHref(page: number, category?: string, search?: string): string {
  const params = new URLSearchParams();
  if (category) params.set('categoria', category);
  if (search) params.set('q', search);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return query ? `/blog?${query}` : '/blog';
}

/** Resolve only links to public notes owned by this site. */
export function blogNoteReference(value: string) {
  return /^(?:(?:https?:\/\/)?(?:www\.)?ultimamilla\.com\.ar)?\/(?:propuesta\/)?blog\/([a-z0-9][a-z0-9-]{0,199})\/?(?:[?#]\S*)?$/i.exec(value.trim())?.[1]?.toLowerCase();
}

/** Parses the archive query and migrates the old `p` parameter to production's `page`. */
export function resolveBlogListingRoute(url: URL): BlogListingRoute {
  const params = url.searchParams;
  const hasCategory = params.has('categoria');
  const rawCategory = params.get('categoria');
  const category = BLOG_LISTING_CATEGORIES.find((allowed) => allowed === rawCategory);
  if (hasCategory && !category) {
    return { page: 1, invalidCategory: true };
  }

  const pageParam = params.has('page') ? params.get('page') : params.get('p');
  const page = positiveIntegerOrOne(pageParam);
  const rawSearch = params.get('q');
  const note = blogNoteReference(rawSearch || '');
  const search = note ? blogNoteHref(note) : rawSearch === null ? undefined
    : Array.from(rawSearch.replace(/[\s\p{Cc}]+/gu, ' ').trim()).slice(0, 100).join('').trimEnd();
  const canonicalPath = blogListingHref(page, category);
  const normalizeSearch = rawSearch !== null && (!search || rawSearch !== search);
  const normalizePage = params.has('page') && (pageParam !== String(page) || page === 1);

  return {
    page,
    category,
    invalidCategory: false,
    ...(search ? { search } : {}),
    canonicalPath,
    ...(params.has('p') || normalizePage || normalizeSearch
      ? { redirectTo: blogListingHref(page, category, search) } : {}),
  };
}

/** Only accept relative archive routes and note anchors carried by the reading links. */
export function resolveBlogReadingReturn(value: string | null) {
  if (!value || !value.startsWith('/blog') || value.length > 1800 || /[\\\u0000-\u0020]/.test(value)) return;
  const url = new URL(value, 'https://example.invalid');
  if (!/^#nota-[a-z0-9][a-z0-9-]*$/.test(url.hash)) return;
  const listing = resolveBlogListingRoute(url);
  if (!listing.canonicalPath) return;

  const categoryPath = BLOG_LISTING_CATEGORIES.some(category => url.pathname === '/blog/categoria/' + category);
  const topicPath = /^\/blog\/tema\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(url.pathname);
  if (url.pathname !== '/blog' && !categoryPath && !topicPath) return;
  const path = url.pathname === '/blog'
    ? blogListingHref(listing.page, listing.category, listing.search)
    : url.pathname + (listing.page > 1 ? '?page=' + listing.page : '');
  return {
    href: path + url.hash,
    ...(listing.search ? { search: listing.search } : {}),
    label: listing.search ? 'Volver a los resultados'
      : listing.page > 1 ? `Volver a la página ${listing.page} del listado` : 'Volver al listado de notas',
  };
}

export function blogRecoveryHref(previous: ReturnType<typeof resolveBlogReadingReturn>) {
  const path = previous?.href.split('#', 1)[0];
  if (!path) return;
  return path === '/blog' || path.startsWith('/blog?') ? path + '#resultados-blog' : path;
}

export function blogNoteHref(slug: string, returnHref?: string) {
  const path = '/blog/' + slug;
  return returnHref ? path + '?' + new URLSearchParams({ lista: returnHref }) : path;
}
