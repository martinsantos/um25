import { cleanPath, contactClickParams, leadEventParams } from '../src/lib/leadEvents';

describe('medición de consultas', () => {
  test('la consulta enviada lleva origen, intención y servicio, sin datos personales', () => {
    expect(leadEventParams({
      originPath: '/servicios/101?cliente=Juan+Perez#x', search: '?sistema=101&desde=inicio-servicios&intent=presupuesto&sector=salud',
      topic: 'relevamiento', variant: 'contacto-guiado', lang: 'es',
    })).toEqual({
      lead_origin: '/servicios/101', lead_intent: 'presupuesto', lead_entry: 'inicio-servicios', lead_service: '101',
      lead_sector: 'salud', lead_topic: 'relevamiento', form_variant: 'contacto-guiado', language: 'es',
    });
  });

  test('descarta texto libre y parámetros que no son códigos', () => {
    const params = leadEventParams({ originPath: 'https://otro.sitio/x', search: '?q=juan@example.com&cliente=Bodega+X&intent=Quiero%20un%20presupuesto&sistema=101' });
    expect(params).toEqual({ lead_origin: '/contacto', lead_service: '101' });
    expect(JSON.stringify(params)).not.toMatch(/juan|Bodega|Quiero/);
  });

  test('cleanPath sólo acepta rutas locales', () => {
    expect(cleanPath('/antecedentes/3102/obra?x=1')).toBe('/antecedentes/3102/obra');
    expect(cleanPath('//externo.test/a')).toBe('');
    expect(cleanPath(undefined)).toBe('');
  });

  test('el clic a Contacto registra página, texto y contexto', () => {
    expect(contactClickParams('https://www.ultimamilla.com.ar/contacto?intent=presupuesto&desde=inicio-cotizacion&origen=%2F#formulario', ' Cotizar un proyecto → ', '/'))
      .toEqual({ cta_kind: 'form', cta_page: '/', cta_text: 'Cotizar un proyecto', cta_intent: 'presupuesto', cta_entry: 'inicio-cotizacion' });
    expect(contactClickParams('/en/contact', 'Contact', '/en')).toEqual({ cta_kind: 'form', cta_page: '/en', cta_text: 'Contact' });
    expect(contactClickParams('/contacto?sistema=101', 'Consultar', '/servicios/101', 'http://localhost:4381'))
      .toEqual({ cta_kind: 'form', cta_page: '/servicios/101', cta_text: 'Consultar', cta_service: '101' });
  });

  test('el clic al email no registra la dirección', () => {
    expect(contactClickParams('mailto:alguien@example.com?subject=Hola', 'alguien@example.com', '/contacto'))
      .toEqual({ cta_kind: 'email', cta_page: '/contacto', cta_text: 'email' });
  });

  test.each(['/blog', '/servicios/101', 'https://example.com/contacto', '/contacto-falso', 'tel:+54'])('ignora %s', href => {
    expect(contactClickParams(href, 'x', '/')).toBeNull();
  });
});
