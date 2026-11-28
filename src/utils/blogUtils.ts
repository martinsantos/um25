import {
  fixLiteralMarkdownInHtml,
  markdownToHtml,
  plainTextFromHtml,
} from './editorialContent';

const CATEGORY_COLORS: Record<string, string> = {
  noticias: '#111111',
  proyectos: '#DC2626',
  tecnico: '#111111',
  tecnologia: '#111111',
  empresa: '#DC2626',
};

const CATEGORY_LABELS: Record<string, string> = {
  noticias: 'Noticias',
  proyectos: 'Proyectos',
  tecnico: 'Técnico',
  tecnologia: 'Tecnología',
  empresa: 'Empresa',
};

export function getCategoryColor(cat: string): string {
  return CATEGORY_COLORS[cat] || '#111111';
}

export function getCategoryLabel(cat: string): string {
  return CATEGORY_LABELS[cat] || cat;
}

export function formatBlogDate(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Argentina/Mendoza' });
}

/** Fecha larga para cabeceras de artículo: "3 de septiembre de 2026". */
export function formatBlogDateLong(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Argentina/Mendoza' });
}

/** ISO 8601 válido o undefined (para <time datetime> y JSON-LD). */
export function toIsoDate(dateStr: string | undefined | null): string | undefined {
  if (!dateStr) return undefined;
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

export { markdownToHtml };

export async function addHeadingIds(content: string): Promise<{
  html: string;
  headings: Array<{ level: number; id: string; text: string }>;
}> {
  // Blog content is authored copy, not generated case boilerplate. Preserve Markdown
  // block boundaries and code samples; stripMarketingFluff collapses newlines and
  // can rewrite text inside code fences before Markdown gets a chance to parse it.
  const normalized = String(content || '').replace(/\r\n/g, '\n').trim();
  const html = fixLiteralMarkdownInHtml((await markdownToHtml(normalized))
    .replace(/<h1([^>]*)>/gi, '<h2$1>')
    .replace(/<\/h1>/gi, '</h2>'));

  const headings: Array<{ level: number; id: string; text: string }> = [];
  const usedIds = new Map<string, number>();

  const processed = html.replace(
    /<h([2-4])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_match, level, attrs, inner) => {
      const plainText = inner.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      if (!plainText) return _match;

      const baseId = plainText
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 80) || 'seccion';
      const count = usedIds.get(baseId) || 0;
      usedIds.set(baseId, count + 1);
      const id = count > 0 ? `${baseId}-${count + 1}` : baseId;
      const cleanAttrs = String(attrs || '').replace(/\s+id=(["']).*?\1/gi, '');

      headings.push({ level: Number(level), id, text: plainText });
      return `<h${level}${cleanAttrs} id="${id}">${inner}</h${level}>`;
    },
  );

  return { html: processed, headings };
}

export function extractFaqSchema(html: string): object | null {
  const pairs: Array<{ question: string; answer: string }> = [];

  const h3Regex = /<h3[^>]*>(.*?)<\/h3>\s*<p[^>]*>(.*?)<\/p>/gis;
  let match: RegExpExecArray | null;
  while ((match = h3Regex.exec(html)) !== null) {
    const question = (match[1] ?? '').replace(/<[^>]+>/g, '').trim();
    const answer = (match[2] ?? '').replace(/<[^>]+>/g, '').trim();
    if ((question.includes('¿') || question.endsWith('?')) && answer.length > 20) {
      pairs.push({ question, answer });
    }
  }

  if (pairs.length === 0) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: pairs.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
}

export function sanitizeBlogExcerpt(value: unknown, maxLength = 160): string {
  const text = normalizeInlineBlogMarkdown(plainTextFromHtml(value));
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

/** Keep labels from inline Markdown links in plain-text leads and card excerpts. */
export function normalizeInlineBlogMarkdown(value: unknown): string {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  return text
    .replace(/([A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9])(?=\[[^\]]+\]\((?:https?:\/\/|\/))/g, '$1 ')
    .replace(/\[([^\]]+)\]\((?:https?:\/\/|\/)[^\s)]*(?:\)|$)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/(^|\s)(\*|_)([^*_]+)\2(?=\s|[.,;:!?]|$)/g, '$1$3');
}

/** Plain-text lead with link labels retained and sentence-aware length control. */
export function normalizeBlogLead(value: unknown, maxLength = 220): string {
  const clean = normalizeInlineBlogMarkdown(value);
  if (clean.length <= maxLength) return clean;
  const sentence = clean.match(/^(.{96,215}?[.!?])\s/);
  if (sentence?.[1] && sentence[1].length <= maxLength) return sentence[1];
  return `${clean.slice(0, maxLength - 1).trimEnd()}…`;
}
