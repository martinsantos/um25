/** @jest-environment jsdom */
import { readFileSync } from 'node:fs';
import { getStaticPaths } from '../src/pages/cine/iso/equipos/[pieza].svg';

test('publishes every approved component with its original framing and drawing', async () => {
  const parser = new DOMParser();
  const sprite = parser.parseFromString(readFileSync('public/cine/iso/partes.svg', 'utf8'), 'image/svg+xml');
  const symbols = [...sprite.querySelectorAll('symbol')];
  const routes = await getStaticPaths();
  const byKey = new Map(routes.map(route => [route.params.pieza, route.props]));
  expect(symbols.length).toBeGreaterThan(0);
  expect(byKey.size).toBe(symbols.length);
  for (const symbol of symbols) {
    const piece = byKey.get(symbol.id.slice(2));
    expect(piece.viewBox).toBe(symbol.getAttribute('viewBox'));
    const drawing = parser.parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + piece.artwork + '</svg>', 'image/svg+xml');
    expect(drawing.documentElement.innerHTML).toBe(symbol.innerHTML);
  }
});
