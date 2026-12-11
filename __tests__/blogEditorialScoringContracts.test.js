const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..');
const source = (file) => fs.readFileSync(path.join(repoRoot, file), 'utf8');

describe('Blog editorial GEO scoring contracts', () => {
  test('publishes a dedicated blog editorial scoring command', () => {
    const pkg = JSON.parse(source('package.json'));

    expect(pkg.scripts['blog:score']).toBe('node scripts/blog-editorial-score.mjs');
    expect(pkg.scripts['blog:covers:diversify']).toBe('node scripts/blog-cover-diversity-backfill.mjs');
  });

  test('scores freshness, cover integrity, cover diversity, metadata and governance', () => {
    const scorer = source('scripts/blog-editorial-score.mjs');

    expect(scorer).toContain('BLOG_SCORE_WEIGHTS');
    expect(scorer).toContain('freshnessAlignment: 25');
    expect(scorer).toContain('coverIntegrity: 25');
    expect(scorer).toContain('coverDiversity: 20');
    expect(scorer).toContain('metadataStructuredData: 20');
    expect(scorer).toContain('editorialGovernance: 10');
    expect(scorer).toContain('runBlogEditorialScore');
    expect(scorer).toContain('imageDuplicateEvidence');
    expect(scorer).toContain('Top 10 posts do not repeat cover images');
    expect(scorer).toContain('UMCLI 50-post corpus');
    expect(scorer).toContain('--strict-diversity');
    expect(scorer).toContain('No external runtime dependency');
  });

  test('production deploy runs blog editorial scoring as a release gate', () => {
    const workflow = source('.github/workflows/production-deploy.yml');

    expect(workflow).toContain('Blog editorial GEO score audit');
    expect(workflow).toContain('npm run blog:score -- --base-url https://www.ultimamilla.com.ar --min-score 80 --json');
  });

  test('public GEO score UI exposes the blog editorial score', () => {
    const scorePage = source('src/pages/geo/score.astro');

    expect(scorePage).toContain("from '../../../scripts/blog-editorial-score.mjs'");
    expect(scorePage).toContain('runBlogEditorialScore');
    expect(scorePage).toContain('BLOG_SCORE_WEIGHTS');
    expect(scorePage).toContain('BLOG_SCORE_REFERENCE');
    expect(scorePage).toContain('blogScoreGate = 80');
    expect(scorePage).toContain('Blog editorial / GEO');
    expect(scorePage).toContain('Fallas editoriales del blog');
  });

  test('reading and publishing preserve assigned covers', () => {
    expect(source('src/pages/api/blog.ts')).toContain('normalizeBlogCoverUrl');
    expect(source('src/pages/api/blog.ts')).toContain('preserveBlogPostCovers(data.data)');
    expect(source('src/pages/api/blog/[slug].ts')).toContain('normalizeBlogCoverUrl');
    expect(source('src/utils/getBlogData.ts')).not.toContain('attachDiverseCover');
    expect(source('src/utils/getBlogData.ts')).toContain('preserveBlogPostCovers(contextPosts)');
    // El sitemap y las pestañas usan el mismo índice de notas y conservan sus portadas.
    const blogData = source('src/utils/getBlogData.ts');
    const sitemapEntries = blogData.slice(blogData.indexOf('async function fetchBlogSitemapEntriesRaw'));
    expect(source('src/pages/sitemap-blog.xml.ts')).toContain('await fetchPublishedBlogIndex()');
    expect(source('src/components/blog/BlogCategoryTabs.astro')).toContain('await fetchPublishedBlogIndex()');
    expect(source('src/utils/blogPublishedIndex.ts')).toMatch(/fetchBlogSitemapEntries\(-1(?:,|\))/);
    expect(sitemapEntries).toContain('if (posts.length > 0) return preserveBlogPostCovers(posts) as BlogSitemapEntry[];');
    expect(sitemapEntries).toContain('await fetchPublicBlogIndex()');
    expect(source('scripts/blog-cover-diversity-backfill.mjs')).toContain('--apply');
  });

  test('single posts preserve the editorial reading scale on desktop and mobile', () => {
    // Rediseño 2026-09: el cuerpo del artículo vuelve a .prose sobre fondo blanco.
    // Se exige la misma escala de lectura: >= 17px en móvil, 18px en escritorio,
    // interlineado amplio y medida de línea acotada.
    const post = source('src/pages/blog/[slug].astro');
    const proseBlock = (post.match(/\n  \.prose \{([^}]*)\}/) || [])[1] || '';
    const mobileBlock = (post.match(/@media \(max-width: 680px\) \{([\s\S]*?)\n  \}/) || [])[1] || '';

    // Sistema visual 12/2026: la nota usa el rol Cuerpo de UM Sans 2 (22 px en escritorio,
    // 20 px en celular, interlineado 1,62) y la medida de 65 caracteres de la guía.
    const tokens = source('src/styles/um-type.css');
    expect(proseBlock).toContain('font-size: var(--um-t-cuerpo);');
    expect(proseBlock).toContain('line-height: var(--um-lh-cuerpo);');
    expect(Number((tokens.match(/--um-lh-cuerpo:\s*([0-9.]+);/) || [])[1])).toBeGreaterThanOrEqual(1.6);
    expect(tokens).toMatch(/--um-t-cuerpo:\s*1\.25rem;/);
    expect(tokens).toMatch(/min-width: 900px[\s\S]*--um-t-cuerpo:\s*1\.375rem;/);
    expect(tokens).toMatch(/--um-medida:\s*65ch;/);
    expect(mobileBlock).not.toMatch(/\.prose \{ font-size:/);
    expect(post).toMatch(/\.bp-layout \{[^}]*minmax\(0, var\(--um-medida\)\)/);
    expect(post).not.toContain('font-size: clamp(1.02rem, 1.08vw, 1.12rem);');
  });
});
