/**
 * El HTML sirve la primera tanda. Este índice permite buscar, filtrar y ampliar
 * los resultados conservando el orden y el contenido de las fichas públicas.
 */
import { createHash } from 'node:crypto';
import { archiveIdentity } from '../../../components/proto/casePresentation';
import type { APIRoute } from 'astro';
import { loadStories, thumbOf, isoSrc, illustrationSiteFor } from '../../../components/proto/isoData';

export const prerender = false;

const PREFIJO = '/images/antecedentes/generated/';

export const GET: APIRoute = async ({ request }) => {
  const { stories } = await loadStories();
  const sitios: Record<string, string> = {};
  const fichas = stories.map((c) => {
    const identity = archiveIdentity(c);
    const sitio = illustrationSiteFor(c) || '';
    if (sitio) sitios[sitio] = isoSrc(sitio);
    return { id: c.id, slug: c.slug, cliente: c.client, titulo: identity.title, scope: identity.scope.length ? identity.scope : undefined, facts: identity.facts?.slice(0, 2), moreFacts: identity.facts && identity.facts.length > 2 ? identity.facts.slice(2) : undefined, reviewed: identity.reviewed, documented: identity.documented, sector: c.sector, sectorSlug: c.sectorSlug, servicios: c.serviceCodes.join(' '), anio: c.year || 0, foto: c.image ? thumbOf(c.image).replace(PREFIJO, '') : '', sitio, estado: c.status, busqueda: identity.search };
  });
  const body = JSON.stringify({ prefijo: PREFIJO, sitios, fichas });
  const etag = '"' + createHash('sha256').update(body).digest('hex') + '"';
  const headers = {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'public, max-age=600',
    'x-robots-tag': 'noindex',
    etag,
  };
  const unchanged = request.headers.get('if-none-match')?.split(',').some(value => {
    const tag = value.trim().replace(/^W\//, '');
    return tag === etag || tag === '*';
  });
  return unchanged ? new Response(null, { status: 304, headers }) : new Response(body, { headers });
};
