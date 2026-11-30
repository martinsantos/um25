import { blogNoteReference } from '../lib/blogListingRoute';
import { getTopicCluster } from '../data/blogTopicTaxonomy';
import { getBlogTopicEntry, resolveBlogTopics } from './blogTopicMap';
import { sanitizeBlogExcerpt } from './blogUtils';
import { fetchBlogPostsBySlugs, fetchBlogSitemapEntries, type BlogSitemapEntry } from './getBlogData';

const INDEX_TTL_MS = 5 * 60 * 1000;
const CONNECTORS = new Set(['a', 'al', 'con', 'de', 'del', 'el', 'en', 'la', 'las', 'los', 'o', 'para', 'por', 'un', 'una', 'y']);
let cache: { expiresAt: number; entries: Promise<BlogSitemapEntry[]> } | undefined;

function words(value: string): string[] {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/\bwi[\s\p{Dash_Punctuation}]*fi\b/gu, 'wifi').match(/[\p{L}\p{N}]+/gu) || [];
}

function matchesTerm(word: string, term: string) {
  return word === term || (term.length >= 3 && word.startsWith(term));
}

function shorterQueries(query: string, entries: BlogSitemapEntry[], category?: string) {
  const parts = query.match(/\bwi[\s\p{Dash_Punctuation}]*fi\b|[\p{L}\p{M}\p{N}]+/giu) || [];
  const terms = new Map(parts.map(part => [words(part)[0] ?? '', part]));
  const titleWords = [...new Set(
    entries.filter(entry => !category || entry.categoria === category).flatMap(entry => words(entry.titulo))
  )];
  return [...terms]
    .filter(([normalized]) => normalized.length >= 4 && !CONNECTORS.has(normalized))
    .filter(([normalized]) => titleWords.some(word => matchesTerm(word, normalized)))
    .slice(0, 3)
    .map(([, original]) => original);
}

export async function searchPublishedBlogIndex(query: string, page: number, limit: number, category?: string) {
  const entries = await fetchPublishedBlogIndex();
  const note = blogNoteReference(query);
  const queryWords = words(query);
  const keywords = queryWords.filter(term => !CONNECTORS.has(term));
  const terms = keywords.length ? keywords : queryWords;
  const phrase = queryWords.join(' ');
  const includesTerms = (index: string[]) =>
    terms.every(term => index.some(word => matchesTerm(word, term)));
  const candidates = terms.length ? entries.flatMap(entry => {
    if (category && entry.categoria && entry.categoria !== category) return [];
    if (note) return entry.slug === note ? [{ entry, score: 4 }] : [];
    const title = words(entry.titulo);
    const titlePhrase = title.join(' ');
    if (titlePhrase === phrase) return [{ entry, score: 4 }];
    if (` ${titlePhrase} `.includes(` ${phrase} `)) return [{ entry, score: 3 }];
    if (includesTerms(title)) return [{ entry, score: 2 }];

    const topic = resolveBlogTopics(entry);
    const evidence = [
      ...topic.services.flatMap(ref => [getTopicCluster('service', ref.key)?.label || '', ...ref.evidence]),
      ...topic.sectors.flatMap(ref => [getTopicCluster('sector', ref.key)?.label || '', ...ref.evidence]),
    ];
    const tags = Array.isArray(entry.tags) ? entry.tags : [];
    const summary = sanitizeBlogExcerpt(entry.resumen, 1000);
    const index = title.concat(words([entry.slug, summary, ...tags, ...evidence].join(' ')));
    return includesTerms(index) ? [{ entry, score: 1 }] : [];
  }).sort((a, b) => b.score - a.score).map(({ entry }) => entry) : [];
  // A sitemap fallback may know the slug before the editorial index knows its category.
  const unclassified = category ? candidates.filter(entry => !entry.categoria) : [];
  const details = new Map<string, Awaited<ReturnType<typeof fetchBlogPostsBySlugs>>[number]>();
  for (let i = 0; i < unclassified.length; i += 8) {
    const slugs = unclassified.slice(i, i + 8).map(entry => entry.slug);
    for (const post of await fetchBlogPostsBySlugs(slugs)) details.set(post.slug, post);
  }
  const incompleteCategories = details.size < unclassified.length;
  const matches = category
    ? candidates.filter(entry => (entry.categoria || details.get(entry.slug)?.categoria) === category)
    : candidates;
  const start = (page - 1) * limit;
  const items = matches.slice(start, start + limit);
  const missing = items.filter(entry => !details.has(entry.slug));
  for (const post of await fetchBlogPostsBySlugs(missing.map(entry => entry.slug))) details.set(post.slug, post);
  const posts = items.flatMap(entry => {
    const post = details.get(entry.slug);
    return post ? [post] : [];
  });
  const unavailable = entries.length === 0 || incompleteCategories || posts.length < items.length;
  const suggestions = !matches.length && !unavailable && !note && new Set(terms).size > 1
    ? shorterQueries(query, entries, category)
    : [];
  return {
    posts,
    total: matches.length,
    unavailable,
    ...(suggestions.length ? { suggestions } : {}),
  };
}

export function fetchPublishedBlogIndex(): Promise<BlogSitemapEntry[]> {
  if (cache && cache.expiresAt > Date.now()) return cache.entries;

  // El índice de respaldo puede traer sólo slugs. El mapa temático aporta los metadatos de la nota.
  const entries = fetchBlogSitemapEntries(-1, { withSearchMetadata: true }).then((posts) => posts.map((post) => {
    const entry = getBlogTopicEntry(post.slug);
    if (!entry) return post;
    return {
      ...post,
      titulo: post.titulo && post.titulo !== post.slug ? post.titulo : entry.title,
      categoria: post.categoria || entry.category,
      fecha_publicacion: post.fecha_publicacion || entry.published || undefined,
      fecha_modificacion: post.fecha_modificacion || entry.modified || undefined,
    };
  }));
  cache = { expiresAt: Date.now() + INDEX_TTL_MS, entries };
  const clearFailedIndex = () => { if (cache?.entries === entries) cache = undefined; };
  void entries.then(posts => { if (!posts.length) clearFailedIndex(); }, clearFailedIndex);
  return entries;
}
