import { despieceRoute, publicDespiecePath } from '../src/lib/despieceRoutes';

describe('Despiece public routing', () => {
  test.each(['/', '/contacto', '/servicios/101', '/sectores/salud', '/antecedentes/100/obra', '/en/contact', '/antecedentes/datos.json'])('renders %s from the delivered page', path => {
    expect(despieceRoute(path)).toEqual({ rewrite: '/propuesta' + (path === '/' ? '' : path) });
  });
  test.each(['/blog/una-nota', '/software', '/seguridad-electronica', '/api/contact', '/api/monitoring/services', '/dge/login', '/status/', '/directus/admin', '/admin/', '/plantilla-arca/', '/estilo/fuentes/plantilla', '/downloads/presupuesto.xlsx', '/servicios/101/ficha', '/blog/og/nota.jpg', '/blog/categoria/redes', '/sgi', '/aceite', '/propuesta-maliciosa', '//externo.test', '/servicios/999'])('preserves operational or out-of-scope route %s', path => {
    expect(despieceRoute(path)).toBeNull();
  });
  test.each(['POST', 'PUT', 'DELETE', 'OPTIONS'])('does not rewrite %s requests', method => {
    expect(despieceRoute('/contacto', method)).toBeNull();
    expect(despieceRoute('/propuesta/contacto', method)).toBeNull();
  });
  test.each([['/propuesta/blog/una-nota', '/blog/una-nota'], ['/propuesta', '/'], ['/propuesta/antecedentes', '/antecedentes'], ['/servicios/101/redes', '/servicios/101'], ['/bodegas', '/sectores/bodegas'], ['/sectores/software', '/software'], ['/sectores/seguridad-electronica', '/seguridad-electronica'], ['/en/contacto', '/en/contact']])('keeps old URL %s reachable', (path, destination) => {
    expect(despieceRoute(path)).toEqual({ redirect: destination });
  });
  test.each([
    ['/propuesta/bodegas', '/sectores/bodegas'],
    ['/propuesta/servicios/101/redes', '/servicios/101'],
    ['/propuesta/en/contacto', '/en/contact'],
    ['/certificaciones', '/documentacion'],
    ['/certificaciones/', '/documentacion'],
    ['/propuesta/certificaciones', '/documentacion'],
  ])('redirects %s directly to its public destination', (path, destination) => {
    expect(despieceRoute(path)).toEqual({ redirect: destination });
  });
  test('internal render paths have public canonicals', () => {
    expect(publicDespiecePath('/propuesta')).toBe('/');
    expect(publicDespiecePath('/propuesta/antecedentes/17/obra')).toBe('/antecedentes/17/obra');
    expect(publicDespiecePath('/propuesta-other')).toBe('/propuesta-other');
  });
  test.each([
    ['/antecedentes/10991/jose-nucete-e-hijos-sa-soporte-it', '/antecedentes/3311/soporte-de-infraestructura-it-de-alta-disponibilidad-jose-nucete-e-hijos-sa-abril-2021'],
    ['/antecedentes/10980/hospital-a-italo-perrupato-sdi', '/antecedentes/3332/infraestructura-hospitalaria-servicio-tecnico-hospital-a-italo-perrupato'],
    ['/antecedentes/10942/hospital-a-italo-perrupato-sdi', '/antecedentes/3373/soporte-de-infraestructura-it-de-alta-disponibilidad-hospital-a-italo-perrupato-febrero-2020'],
  ])('redirects verified historical case %s to its canonical URL', (path, destination) => {
    expect(despieceRoute(path)).toEqual({ redirect: destination });
    expect(despieceRoute(path + '/', 'HEAD')).toEqual({ redirect: destination });
    expect(despieceRoute(path, 'POST')).toBeNull();
    expect(despieceRoute(path + '-otro')).toEqual({ rewrite: '/propuesta' + path + '-otro' });
  });

  test.each([
    ['/servicios/redes-de-datos', '/servicios/101'],
    ['/servicios/telefonia-y-citofonia/', '/servicios/103'],
    ['/servicios/software-a-medida', '/servicios/104'],
    ['/sector', '/sectores'],
    ['/sector/constructoras', '/sectores/constructoras'],
    ['/sector/desarrollos-inmobiliarios', '/sectores/constructoras'],
    ['/blog/categoria/', '/blog'],
    ['/ultima-milla', '/nosotros'],
    ['/en/mineria', '/sectores/mineria'],
    ['/en/antecedentes', '/antecedentes'],
    ['/en/antecedentes/3282/puesta-en-marcha-trama-sip-central-telefonica', '/antecedentes/3282/puesta-en-marcha-trama-sip-central-telefonica'],
    ['/en/blog', '/blog'],
    ['/en/blog/fleetdm-en-concesionarias-inventario-parches-y-salida', '/blog/fleetdm-en-concesionarias-inventario-parches-y-salida'],
  ])('lleva la dirección vieja %s a %s', (path, destination) => {
    expect(despieceRoute(path)).toEqual({ redirect: destination });
  });

  test('no inventa destino para obras de prueba que nunca existieron', () => {
    expect(despieceRoute('/antecedentes/3017')).toBeNull();
  });
});

describe('variantes viejas del archivo', () => {
  const { legacyArchiveRedirect } = jest.requireActual('../src/lib/despieceRoutes') as typeof import('../src/lib/despieceRoutes');
  test.each([
    ['?page=3', '/antecedentes'],
    ['?sector=salud&sort=recientes&view=lista', '/antecedentes?sector=salud'],
    ['?cliente=Municipalidad+de+Guaymallen&sector=gobierno&page=2', '/antecedentes?cliente=Municipalidad+de+Guaymallen&sector=gobierno'],
    ['?page=2&reset=1', '/antecedentes'],
  ])('limpia %s', (search, target) => {
    expect(legacyArchiveRedirect('/antecedentes', search)).toBe(target);
  });
  test.each([
    ['/antecedentes', '?sector=salud&year=2024'],
    ['/antecedentes', '?mostrar=todo'],
    ['/antecedentes', ''],
    ['/antecedentes/3065/x', '?page=2'],
    ['/blog', '?page=2'],
  ])('no toca %s%s', (path, search) => {
    expect(legacyArchiveRedirect(path, search)).toBeNull();
  });
});
