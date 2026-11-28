describe('fetchBlogListing', () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  afterEach(() => {
    process.env = { ...originalEnv };
    global.fetch = originalFetch;
    jest.resetModules();
    jest.restoreAllMocks();
  });

  test('returns a valid empty Directus listing without consulting fallbacks', async () => {
    process.env.DIRECTUS_INTERNAL_URL = 'https://directus.test';
    process.env.UMSA_LOCAL_REPLICA = '1';
    delete process.env.DIRECTUS_STATIC_TOKEN;
    delete process.env.PUBLIC_DIRECTUS_TOKEN;
    delete process.env.DIRECTUS_ADMIN_TOKEN;

    const jsonResponse = (body) => ({ ok: true, status: 200, json: async () => body });
    global.fetch = jest.fn()
      .mockResolvedValueOnce(jsonResponse({ data: [] }))
      .mockResolvedValueOnce(jsonResponse({ data: [{ count: { id: 0 } }] }));

    jest.doMock('../src/config/runtime', () => ({
      allowMockBlogFallback: () => false,
      allowPublicBlogFallback: () => true,
      getDirectusInternalUrl: () => 'https://directus.test',
      getDirectusToken: () => '',
      getPublicSiteUrl: () => 'https://www.ultimamilla.com.ar',
    }));
    const { fetchBlogListing } = require('../src/utils/getBlogData');
    await expect(fetchBlogListing(1, 10, 'tecnico')).resolves.toEqual({ posts: [], total: 0 });
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  test('distinguishes a source failure from a verified empty listing', async () => {
    jest.doMock('../src/config/runtime', () => ({
      allowMockBlogFallback: () => false,
      allowPublicBlogFallback: () => false,
      getDirectusInternalUrl: () => 'https://directus.test',
      getDirectusToken: () => '',
      getPublicSiteUrl: () => 'https://www.ultimamilla.com.ar',
    }));
    global.fetch = jest.fn().mockRejectedValue(new Error('Offline'));
    const { fetchBlogListing } = require('../src/utils/getBlogData');
    await expect(fetchBlogListing()).resolves.toEqual({ posts: [], total: 0, unavailable: true });
  });

  test('reports unavailable article details without inventing listing cards', async () => {
    jest.doMock('../src/config/runtime', () => ({
      allowMockBlogFallback: () => false,
      allowPublicBlogFallback: () => true,
      getDirectusInternalUrl: () => 'https://directus.test',
      getDirectusToken: () => '',
      getPublicSiteUrl: () => 'https://www.ultimamilla.com.ar',
    }));
    const sitemap = '<url><loc>https://www.ultimamilla.com.ar/blog/nota-tecnica</loc></url>';
    global.fetch = jest.fn(async (url) => url.endsWith('/sitemap-blog.xml')
      ? { ok: true, status: 200, text: async () => sitemap }
      : { ok: false, status: 503 });
    const { fetchBlogListing } = require('../src/utils/getBlogData');
    await expect(fetchBlogListing()).resolves.toEqual({ posts: [], total: 1, unavailable: true });
    await expect(fetchBlogListing(2)).resolves.toEqual({ posts: [], total: 1 });
  });

  test.each([
    [200, { data: [] }, 'missing'],
    [200, { data: null }, 'unavailable'],
    [200, { data: [{ slug: 'otra-nota', titulo: 'Otra nota' }] }, 'unavailable'],
    [403, { data: [] }, 'unavailable'],
    [429, { data: [] }, 'unavailable'],
    [503, { errors: [{ message: 'Offline' }] }, 'unavailable'],
  ])('classifies the note lookup with CMS status %s and payload %j', async (status, payload, expected) => {
    jest.doMock('../src/config/runtime', () => ({
      allowMockBlogFallback: () => false,
      allowPublicBlogFallback: () => false,
      getDirectusInternalUrl: () => 'https://directus.test',
      getDirectusToken: () => '',
      getPublicSiteUrl: () => 'https://www.ultimamilla.com.ar',
    }));
    global.fetch = jest.fn().mockResolvedValue({
      ok: status === 200, status, json: async () => payload,
    });
    const { lookupBlogPost } = require('../src/utils/getBlogData');
    await expect(lookupBlogPost('nota-tecnica')).resolves.toEqual({ status: expected });
  });

  test('rejects a malformed note URL before consulting the CMS', async () => {
    global.fetch = jest.fn();
    const { lookupBlogPost } = require('../src/utils/getBlogData');
    await expect(lookupBlogPost('__invalid_note__')).resolves.toEqual({ status: 'missing' });
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('public fallback keeps the article cover instead of a cached social thumbnail', async () => {
    jest.doMock('../src/config/runtime', () => ({
      allowMockBlogFallback: () => false,
      allowPublicBlogFallback: () => true,
      getDirectusInternalUrl: () => 'https://directus.test',
      getDirectusToken: () => '',
      getPublicSiteUrl: () => 'https://www.ultimamilla.com.ar',
    }));
    global.fetch = jest.fn()
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ data: [] }) })
      .mockResolvedValueOnce({ ok: true, status: 200, text: async () => `<meta property="og:image" content="https://www.ultimamilla.com.ar/blog/og/nota.jpg"><h1 class="article-title">Nota técnica</h1><p class="article-lead">Texto publicado.</p><figure class="bp-cover bp-shell"><img src="https://images.unsplash.com/photo-1483058712412-4245e9b90334?w=1200&amp;q=80"></figure><div class="prose"><div><p>Contenido publicado.</p></div></div><a class="bp-return" href="/blog">Volver</a>` });
    const { fetchBlogPost } = require('../src/utils/getBlogData');
    const post = await fetchBlogPost('nota-tecnica');
    expect(post.imagen_portada).toBe('https://images.unsplash.com/photo-1483058712412-4245e9b90334?w=1200&q=80');
    expect(post.titulo).toBe('Nota técnica');
    expect(post.contenido).toBe('<div><p>Contenido publicado.</p></div>');
  });

  test('sitemap fallback keeps a cover with its own note and excludes category links', async () => {
    jest.doMock('../src/config/runtime', () => ({
      allowPublicBlogFallback: () => true, allowMockBlogFallback: () => false,
      getPublicSiteUrl: () => 'https://www.ultimamilla.com.ar',
      getDirectusInternalUrl: () => 'https://directus.test', getDirectusToken: () => '',
    }));
    const host = 'https://www.ultimamilla.com.ar';
    const xml = '<urlset><url><loc>'+host+'/blog/categoria/tecnico</loc></url>'+
      '<url><loc>'+host+'/blog/primera-nota</loc><image:image><image:loc>https://images.unsplash.com/photo-a?x=1&amp;y=2</image:loc></image:image></url>'+
      '<url><loc>'+host+'/blog/segunda-nota</loc></url></urlset>';
    global.fetch = jest.fn(async (url) => url.startsWith('https://directus.test') ? {ok:false,status:403} : {ok:true,text:async()=>xml});
    const { fetchBlogSitemapEntries } = require('../src/utils/getBlogData');
    expect(await fetchBlogSitemapEntries(-1)).toEqual([
      {slug:'primera-nota',titulo:'primera-nota',imagen_portada:'https://images.unsplash.com/photo-a?x=1&y=2'},
      {slug:'segunda-nota',titulo:'segunda-nota'},
    ]);
  });

  test('public category fallback excludes topic navigation and other nested blog routes', async () => {
    jest.doMock('../src/config/runtime', () => ({
      allowMockBlogFallback: () => false,
      allowPublicBlogFallback: () => true,
      getDirectusInternalUrl: () => 'https://directus.test',
      getDirectusToken: () => '',
      getPublicSiteUrl: () => 'https://www.ultimamilla.com.ar',
    }));
    const archive = `<a href="/blog/tema/redes-e-infraestructura">Redes</a>
      <a href="/blog/categoria/proyectos">Proyectos</a><a href="/blog/og/nota-tecnica.jpg">Imagen</a>
      <a href="/blog/rss.xml">RSS</a><a href="/blog/tema">Temas</a>
      <a href="/blog/nota-tecnica">Nota</a><a href="/blog/nota-tecnica?origen=archivo">Nota</a>`;
    global.fetch = jest.fn(async (url) => {
      const path = new URL(url).pathname;
      if (url.startsWith('https://directus.test')) return { ok: false, status: 403 };
      if (path === '/blog/categoria/proyectos') return { ok: true, text: async () => archive };
      if (path === '/blog/nota-tecnica') return { ok: true, text: async () => '<h1 class="article-title">Nota técnica</h1><meta property="article:section" content="Proyectos">' };
      throw new Error(`Unexpected request: ${url}`);
    });
    const { fetchBlogListing } = require('../src/utils/getBlogData');
    const listing = await fetchBlogListing(1, 10, 'proyectos');
    expect(listing.total).toBe(1);
    expect(listing.posts.map((post) => post.slug)).toEqual(['nota-tecnica']);
    const requestedPaths = global.fetch.mock.calls.map(([url]) => new URL(url).pathname);
    expect(requestedPaths).not.toContain('/blog/tema');
    expect(requestedPaths).not.toContain('/blog/og');
    expect(requestedPaths).not.toContain('/blog/rss.xml');
  });

});
