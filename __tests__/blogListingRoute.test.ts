import { blogListingHref, blogRecoveryHref, resolveBlogListingRoute, resolveBlogReadingReturn } from '../src/lib/blogListingRoute';

describe('blog archive query routing', () => {
  test('keeps the production page parameter and canonical query', () => {
    const route = resolveBlogListingRoute(new URL('https://example.test/blog?categoria=tecnico&page=3'));

    expect(route).toMatchObject({
      page: 3,
      category: 'tecnico',
      invalidCategory: false,
      canonicalPath: '/blog?categoria=tecnico&page=3',
    });
    expect(route.redirectTo).toBeUndefined();
  });

  test('retains search and category during pagination and article return', () => {
    const route = resolveBlogListingRoute(new URL('https://example.test/blog?categoria=tecnico&q=fibra+%C3%B3ptica&page=2'));
    expect(route.search).toBe('fibra óptica');
    expect(route.canonicalPath).toBe('/blog?categoria=tecnico&page=2');
    const listing = blogListingHref(route.page, route.category, route.search);
    expect(resolveBlogReadingReturn(listing + '#nota-fibra')).toEqual({
      href: '/blog?categoria=tecnico&q=fibra+%C3%B3ptica&page=2#nota-fibra',
      search: 'fibra óptica',
      label: 'Volver a los resultados',
    });
  });

  test('retains search while normalizing legacy pagination and empty terms', () => {
    expect(resolveBlogListingRoute(new URL('https://example.test/blog?p=2&q=%20Node-RED%20')).redirectTo)
      .toBe('/blog?q=Node-RED&page=2');
    expect(resolveBlogListingRoute(new URL('https://example.test/blog?categoria=noticias&q=%20')).redirectTo)
      .toBe('/blog?categoria=noticias');
  });

  test('retains a pasted official note link after removing its host and reading parameters', () => {
    const slug = 'nota-' + 'f'.repeat(130);
    const query = new URLSearchParams({ q: 'https://www.ultimamilla.com.ar/blog/' + slug + '?lista=%2Fblog#aplicacion' });
    const route = resolveBlogListingRoute(new URL('https://example.test/blog?' + query));
    expect(route.search).toBe('/blog/' + slug);
    expect(route.redirectTo).toBe(blogListingHref(1, undefined, route.search));
    expect(resolveBlogReadingReturn(route.redirectTo + '#nota-' + slug)?.search).toBe(route.search);
    expect(resolveBlogListingRoute(new URL('https://example.test/blog?q=https://otro.example/blog/nota')).search)
      .toBe('https://otro.example/blog/nota');
  });

  test('redirects the current p parameter to the canonical production parameter', () => {
    const route = resolveBlogListingRoute(new URL('https://example.test/blog?categoria=empresa&p=2'));

    expect(route.redirectTo).toBe('/blog?categoria=empresa&page=2');
  });

  test.each(['inexistente', '', 'Tecnico'])('rejects unsupported categories (%s)', (category) => {
    const route = resolveBlogListingRoute(new URL(`https://example.test/blog?categoria=${encodeURIComponent(category)}`));

    expect(route.invalidCategory).toBe(true);
    expect(route.redirectTo).toBeUndefined();
  });

  test.each(['', 'abc', '1.5', '0', '-2', '9007199254740992'])('normalizes malformed page values (%s) to page one', (page) => {
    const route = resolveBlogListingRoute(new URL(`https://example.test/blog?page=${encodeURIComponent(page)}`));

    expect(route.page).toBe(1);
    expect(route.canonicalPath).toBe('/blog');
    expect(route.redirectTo).toBe('/blog');
  });
});

test('returns to the filtered Blog listing when a note no longer has an anchor', () => {
  const origin = resolveBlogReadingReturn('/blog?categoria=tecnico&q=fibra&page=2#nota-anterior');
  expect(blogRecoveryHref(origin)).toBe('/blog?categoria=tecnico&q=fibra&page=2#resultados-blog');
  expect(blogRecoveryHref(resolveBlogReadingReturn('/blog/tema/redes?page=2#nota-anterior')))
    .toBe('/blog/tema/redes?page=2');
});

test('the missing-note recovery only uses an existing validated listing return', () => {
  for (const href of ['https://example.invalid/blog#nota-anterior', '/blog/nota-anterior#nota-anterior', '/blog?categoria=otra#nota-anterior']) {
    expect(blogRecoveryHref(resolveBlogReadingReturn(href))).toBeUndefined();
  }
});
