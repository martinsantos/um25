import { fetchBlogPostsBySlugs, fetchBlogSitemapEntries } from '../src/utils/getBlogData';
import { searchPublishedBlogIndex } from '../src/utils/blogPublishedIndex';

jest.mock('../src/utils/getBlogData', () => ({
  fetchBlogPostsBySlugs: jest.fn(),
  fetchBlogSitemapEntries: jest.fn(),
}));
jest.mock('../src/utils/blogTopicMap', () => {
  const topics: Record<string, unknown> = {
    'camaras-en-fabrica': { title: 'Cámaras en fábrica', category: 'tecnico', services: [{ key: '102', evidence: ['control de acceso'] }], sectors: [] },
    'switches-para-hoteles': { title: 'Switches para hoteles', category: 'proyectos', services: [{ key: '101', evidence: ['switches'] }], sectors: [] },
  };
  return {
    getBlogTopicEntry: (slug: string) => topics[slug],
    resolveBlogTopics: ({ slug }: { slug: string }) => topics[slug] || { services: [], sectors: [] },
  };
});

beforeEach(() => {
  jest.mocked(fetchBlogPostsBySlugs).mockImplementation(async slugs =>
    slugs.map(slug => ({
      slug,
      ...(slug === 'sensores-con-node-red' ? { categoria: 'tecnico' } : {}),
    } as Awaited<ReturnType<typeof fetchBlogPostsBySlugs>>[number])),
  );
  jest.mocked(fetchBlogSitemapEntries).mockResolvedValue([
    { slug: 'fibra-para-hospitales', titulo: 'Fibra óptica para hospitales', categoria: 'proyectos' },
    { slug: 'wifi-fibra', titulo: 'Wi-Fi y fibra óptica', categoria: 'tecnico' },
    { slug: 'diagnostico-fibra', titulo: 'Diagnóstico de fibra óptica', categoria: 'tecnico' },
    { slug: 'sensores-con-node-red', titulo: 'Sensores con Node-RED' },
    { slug: 'camaras-en-fabrica', titulo: 'Cámaras en fábrica', categoria: 'tecnico' },
    { slug: 'switches-para-hoteles', titulo: 'Switches para hoteles', resumen: 'Segmentación por VLAN', tags: ['red wifi'], categoria: 'proyectos' },
    { slug: 'segmentacion-por-vlan-en-red-wifi', titulo: 'Segmentación por VLAN en red Wi-Fi', categoria: 'tecnico' },
  ]);
});

test('searches accent-tolerant titles, respects category, and loads only the requested page', async () => {
  const page = await searchPublishedBlogIndex('optica fibra', 2, 1, 'tecnico');

  expect(page).toEqual({ posts: [{ slug: 'diagnostico-fibra' }], total: 2, unavailable: false });
  expect(fetchBlogPostsBySlugs).toHaveBeenLastCalledWith(['diagnostico-fibra']);
  expect(fetchBlogSitemapEntries).toHaveBeenCalledWith(-1, { withSearchMetadata: true });
});

test('accepts Wi-Fi variants and keeps normal empty matches distinct from a failed load', async () => {
  const found = await searchPublishedBlogIndex('wifi', 1, 10);
  const copied = await searchPublishedBlogIndex('Wi‑Fi', 1, 10);
  const empty = await searchPublishedBlogIndex('wifi', 1, 10, 'empresa');

  expect(found.posts).toEqual([{ slug: 'wifi-fibra' }, { slug: 'segmentacion-por-vlan-en-red-wifi' }, { slug: 'switches-para-hoteles' }]);
  expect(copied).toEqual(found);
  expect(empty).toEqual({ posts: [], total: 0, unavailable: false });
});

test('a new note still matches its category before the sitemap has that metadata', async () => {
  const page = await searchPublishedBlogIndex('Node RED', 1, 10, 'tecnico');

  expect(page).toEqual({
    posts: [{ slug: 'sensores-con-node-red', categoria: 'tecnico' }],
    total: 1,
    unavailable: false,
  });
});

test('looks up a pasted note link without accepting a similar slug or bypassing category', async () => {
  const href = '/blog/segmentacion-por-vlan-en-red-wifi';
  const result = await searchPublishedBlogIndex(href, 1, 10, 'tecnico');
  expect(result.posts.map(post => post.slug)).toEqual(['segmentacion-por-vlan-en-red-wifi']);
  expect((await searchPublishedBlogIndex(href, 1, 10, 'proyectos')).total).toBe(0);
  expect((await searchPublishedBlogIndex(href + '-inexistente', 1, 10)).total).toBe(0);
});

test('looks through tags and summaries while giving title matches priority', async () => {
  const page = await searchPublishedBlogIndex('segmentación de red wifi', 1, 10);
  expect(page.posts.map(post => post.slug)).toEqual(['segmentacion-por-vlan-en-red-wifi', 'switches-para-hoteles']);
});

test('matches editorial topic evidence without loading every article', async () => {
  const results = await searchPublishedBlogIndex('control de acceso', 1, 10, 'tecnico');
  expect(results).toEqual({ posts: [{ slug: 'camaras-en-fabrica' }], total: 1, unavailable: false });
  expect(fetchBlogPostsBySlugs).toHaveBeenLastCalledWith(['camaras-en-fabrica']);
});

test('finds notes by their assigned editorial topic label and keeps the category filter', async () => {
  const result = await searchPublishedBlogIndex('redes', 1, 10, 'proyectos');
  expect(result.posts.map(post => post.slug)).toEqual(['switches-para-hoteles']);
  expect((await searchPublishedBlogIndex('redes', 1, 10, 'tecnico')).total).toBe(0);
});

test('suggests shorter queries from titles in the selected category when all words fail', async () => {
  const result = await searchPublishedBlogIndex('Wi‑Fi óptica ultramontana', 1, 10, 'tecnico');
  expect(result).toEqual({
    posts: [],
    total: 0,
    unavailable: false,
    suggestions: ['Wi‑Fi', 'óptica'],
  });
  expect((await searchPublishedBlogIndex('Wi‑Fi óptica ultramontana', 1, 10, 'empresa')).suggestions).toBeUndefined();
});

test('keeps suggestions distinct from exact note links and true result matches', async () => {
  expect((await searchPublishedBlogIndex('/blog/wifi-ultramontana', 1, 10)).suggestions).toBeUndefined();
  expect((await searchPublishedBlogIndex('fibra optica', 1, 10)).suggestions).toBeUndefined();
});
