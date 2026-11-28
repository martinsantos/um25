import { directoryReturnHref, navigationCurrent } from '../src/data/navigation';

describe('returning to a directory card', () => {
  test('a printable technical sheet returns to its service', () => {
    expect(directoryReturnHref('/servicios', '/servicios/108/ficha/')).toBe('/servicios#ficha-108');
  });

  test('keeps the same behavior for listed sector pages and unrelated routes', () => {
    expect(directoryReturnHref('/sectores', '/sectores/bodegas')).toBe('/sectores#ficha-bodegas');
    expect(directoryReturnHref('/sectores', '/bodegas/')).toBe('/sectores#ficha-bodegas');
    expect(directoryReturnHref('/servicios', '/servicios/108/otra-ruta')).toBe('/servicios');
  });
});

describe('identifying the current page in the header and quick navigation', () => {
  test.each([
    ['/en/', '/en', 'page'],
    ['/en/', '/en/services', undefined],
    ['/', '/sectores/bodegas', undefined],
    ['/sectores', '/bodegas/', 'location'],
    ['/sectores', '/seguridad-electronica', 'location'],
    ['/sectores/bodegas', '/bodegas/', 'page'],
    ['/software', '/sectores/software', 'page'],
    ['/servicios', '/servicios/108/ficha', 'location'],
    ['/servicios/108', '/servicios/108/ficha', 'location'],
    ['/servicios/108', '/servicios/1080', undefined],
  ])('uses %s on %s with the appropriate marker', (href, path, marker) => {
    expect(navigationCurrent(href, path)).toBe(marker);
  });
});
