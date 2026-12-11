/**
 * Respuesta 410 para registros retirados por la curaduría del archivo (presupuestos y notas internas).
 * Vive fuera de la ficha porque el analizador de ESLint para Astro no admite HTML dentro de un
 * template literal en el frontmatter.
 */
const PAGE = [
  '<!doctype html><html lang="es"><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">',
  '<title>Registro retirado · ULTIMA MILLA</title>',
  '<style>body{margin:0;font:17px/1.55 system-ui,sans-serif;background:#0c0c0d;color:#f2f2f2;display:grid;place-items:center;min-height:100vh;padding:24px}main{max-width:36rem}a{color:#fff;text-decoration-color:#dc2626;text-underline-offset:4px}</style>',
  '</head><body><main><h1>Este registro ya no está publicado.</h1>',
  '<p>Era un presupuesto o una nota interna, no una obra ejecutada.</p>',
  '<p><a href="/antecedentes">Ver los antecedentes</a> · <a href="/contacto">Contactar</a></p>',
  '</main></body></html>',
].join('');

export function retiredCaseResponse(): Response {
  return new Response(PAGE, {
    status: 410,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex' },
  });
}

const RETIRED_PAGE = [
  '<!doctype html><html lang="es"><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">',
  '<title>Página retirada · ULTIMA MILLA</title>',
  '<style>body{margin:0;font:17px/1.55 system-ui,sans-serif;background:#0c0c0d;color:#f2f2f2;display:grid;place-items:center;min-height:100vh;padding:24px}main{max-width:36rem}a{color:#fff;text-decoration-color:#dc2626;text-underline-offset:4px}</style>',
  '</head><body><main><h1>Esta página ya no está publicada.</h1>',
  '<p>Los antecedentes, servicios y notas vigentes están en el sitio.</p>',
  '<p><a href="/antecedentes">Ver los antecedentes</a> · <a href="/blog">Ir al Blog</a> · <a href="/contacto">Contactar</a></p>',
  '</main></body></html>',
].join('');

/** 410 para direcciones retiradas sin equivalente real (ver src/data/retiredUrls.ts). */
export function retiredPageResponse(): Response {
  return new Response(RETIRED_PAGE, {
    status: 410,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex' },
  });
}
