import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';

export const prerender = true;

export async function getStaticPaths() {
  const sprite = await readFile('public/cine/iso/partes.svg', 'utf8');
  const css = sprite.match(/<style>([\s\S]+?)<\/style>/)?.[1];
  const symbols = [...sprite.matchAll(/<symbol id="p-([a-z0-9-]+)" viewBox="([^"]+)">([\s\S]+?)<\/symbol>/g)];
  if (!css || !symbols.length) throw new Error('El catálogo de isometrías no contiene dibujos o estilos.');
  return symbols.map(([, pieza, viewBox, artwork]) => ({
    params: { pieza }, props: { viewBox, artwork, css },
  }));
}

// The inventory uses a light ground. The artwork itself is the same as the catalogue sprite.
const palette = `:root {
  --p-paper:#4a5053; --p-face:#15181c; --p-top:#4a5459;
  --p-s0:#1a2025; --p-s1:#242d31; --p-s2:#30393d; --p-s3:#3a4347;
  --p-hi:#e1e6e6; --p-mid:#bdc7c8; --p-lo:#939ea2; --p-faint:#79888d;
  --p-lit:#dc2626; --p-weight:1px;
}`;

export const GET: APIRoute = ({ props }) => {
  const { viewBox, artwork, css } = props;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="${viewBox}"><style>${palette}${css}</style>${artwork}</svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
};
