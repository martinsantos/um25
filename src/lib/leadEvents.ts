/**
 * Medición comercial en Google Analytics 4 (11/12/2026).
 *
 * - `generate_lead`: una consulta enviada con éxito desde el formulario de contacto.
 * - `contact_cta_click`: un clic en cualquier enlace que lleva a Contacto o al email.
 *
 * Nunca se envían datos personales: ni nombre, ni email, ni empresa, ni el texto de la consulta,
 * ni búsquedas libres. Los valores salen de la ruta y de parámetros con formato de código.
 */

type Params = Record<string, string>;

const CODE = /^[a-z0-9][a-z0-9-]{0,39}$/;
/** Parámetros de la URL de Contacto que describen de dónde viene la consulta. */
const CONTEXT_KEYS = ['intent', 'desde', 'sistema', 'sector'] as const;

/** Sólo la ruta, sin consulta ni fragmento, para no arrastrar texto libre. */
export function cleanPath(value: string | null | undefined): string {
  if (!value) return '';
  const path = value.split(/[?#]/)[0] ?? '';
  return path.startsWith('/') && !path.startsWith('//') ? path.slice(0, 120) : '';
}

function code(value: string | null | undefined): string {
  const normalized = (value || '').trim().toLowerCase();
  return CODE.test(normalized) ? normalized : '';
}

function contextFrom(search: string | URLSearchParams): Params {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search;
  const context: Params = {};
  for (const key of CONTEXT_KEYS) {
    const value = code(params.get(key));
    if (value) context[key] = value;
  }
  return context;
}

function compact(params: Record<string, string | undefined>): Params {
  return Object.fromEntries(Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1])));
}

/** Parámetros de `generate_lead` para una consulta enviada. */
export function leadEventParams(input: {
  originPath?: string | null; search?: string; topic?: string | null; variant?: string | null; lang?: string | null;
}): Params {
  const context = contextFrom(input.search || '');
  return compact({
    lead_origin: cleanPath(input.originPath) || '/contacto',
    lead_intent: context.intent,
    lead_entry: context.desde,
    lead_service: context.sistema,
    lead_sector: context.sector,
    lead_topic: code(input.topic),
    form_variant: code(input.variant),
    language: code(input.lang),
  });
}

/** Parámetros de `contact_cta_click`; `null` si el enlace no lleva a Contacto ni al email. */
export function contactClickParams(href: string, text: string, pagePath: string, origin = 'https://www.ultimamilla.com.ar'): Params | null {
  if (/^mailto:/i.test(href)) {
    return compact({ cta_kind: 'email', cta_page: cleanPath(pagePath), cta_text: 'email' });
  }
  let url: URL;
  try { url = new URL(href, origin); } catch { return null; }
  if (url.origin !== origin && !/(^|\.)ultimamilla\.com\.ar$/.test(url.hostname)) return null;
  const path = url.pathname.replace(/\/$/, '');
  if (path !== '/contacto' && path !== '/en/contact') return null;
  const context = contextFrom(url.searchParams);
  return compact({
    cta_kind: 'form',
    cta_page: cleanPath(pagePath),
    cta_text: text.replace(/[→↗↓\s]+/g, ' ').trim().slice(0, 50),
    cta_intent: context.intent,
    cta_entry: context.desde,
    cta_service: context.sistema,
    cta_sector: context.sector,
  });
}

/**
 * Envía el evento con la misma forma que usa gtag (el objeto `arguments`). Si Analytics no está
 * cargado (vista previa, bloqueador), el evento queda en `dataLayer` y no sale del navegador.
 */
export function sendAnalyticsEvent(name: string, params: Params): void {
  if (typeof window === 'undefined') return;
  const target = window as Window & { dataLayer?: unknown[] };
  const layer = (target.dataLayer ||= []);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function record(_command: string, _event: string, _fields: Params) { layer.push(arguments); }
  record('event', name, params);
}

/** Escucha global: un solo registro por documento, aunque lo incluyan varias plantillas. */
export function trackContactClicks(): void {
  if (typeof document === 'undefined') return;
  const flag = document.documentElement.dataset;
  if (flag.umContactClicks) return;
  flag.umContactClicks = '1';
  document.addEventListener('click', event => {
    const link = (event.target as Element | null)?.closest?.('a[href]');
    if (!link) return;
    const params = contactClickParams(link.getAttribute('href') || '', link.textContent || link.getAttribute('aria-label') || '', location.pathname, location.origin);
    if (params) sendAnalyticsEvent('contact_cta_click', params);
  }, { capture: true });
}
