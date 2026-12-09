import { caseSeoDescription, caseSeoTitle, caseStructuredData } from '../src/utils/caseSeo';

describe('SEO de fichas publicadas', () => {
  test('el título nunca se corta con puntos suspensivos y respeta el límite', () => {
    const long = 'Cableado estructurado, redes de datos y tableros eléctricos para el Hospital Perrupato y la Escuela de Medicina';
    for (const title of [long, 'Sistema de portería IP', 'Mantenimiento de detección de incendios en el casino y hotel']) {
      const result = caseSeoTitle({ title, reference: 'UM-3085', client: 'FUESMEN' });
      expect(result).not.toContain('…');
      expect(result.length).toBeLessThanOrEqual(66);
    }
    expect(caseSeoTitle({ title: 'Sistema de portería IP', reference: 'UM-3138', client: 'Luna Maya' })).toBe('Sistema de portería IP · UM-3138');
  });

  test('dos obras con el mismo nombre se distinguen por cliente o código', () => {
    const named = caseSeoTitle({ title: 'Reparación de central de detección', reference: 'UM-3134', client: 'Allex S.A.', duplicate: true });
    const reserved = caseSeoTitle({ title: 'Reparación de central de detección', reference: 'UM-3136', client: 'Cliente reservado', duplicate: true });
    expect(named).toContain('Allex S.A.');
    expect(reserved).toContain('UM-3136');
    expect(reserved).not.toContain('Cliente reservado');
  });

  test('la descripción no usa fórmulas ni nombra al cliente anónimo y termina en oración', () => {
    const text = caseSeoDescription({ title: 'Colocación de cámaras en el predio', client: 'Cliente reservado', sector: 'Constructoras', services: ['Seguridad electrónica'], year: 2019 });
    expect(text).not.toMatch(/Proyecto para|Trabajo relacionado con|Registro del proyecto|Cliente reservado/);
    expect(text).toMatch(/\.$/);
    expect(text.length).toBeLessThanOrEqual(160);
  });

  test('una ficha de grupo se describe por el trabajo completo', () => {
    const text = caseSeoDescription({
      title: 'Mantenimiento de detección de incendios en el casino y hotel', client: 'Cela S.A.', services: ['Detección de incendios'],
      group: { count: 20, firstYear: 2019, lastYear: 2025, titles: [] },
    });
    expect(text).toContain('20 intervenciones');
    expect(text).toContain('entre 2019 y 2025');
    expect(text.length).toBeLessThanOrEqual(160);
    expect(text).not.toContain('…');
  });

  test('el nodo de la obra identifica proveedor, período y partes del grupo, sin clientes anónimos', () => {
    const node = caseStructuredData({
      path: '/antecedentes/3090/x', title: 'Trabajo continuo', description: 'd', client: 'Cliente reservado', sector: 'Hotelería y turismo',
      group: { count: 2, firstYear: 2019, lastYear: 2025, members: [{ title: 'A', href: '/antecedentes/1/a', year: 2019 }, { title: 'B', href: '/antecedentes/2/b', year: 2025 }] },
    });
    expect(node['@type']).toBe('CreativeWork');
    expect(node.provider).toEqual({ '@id': 'https://www.ultimamilla.com.ar/#organization' });
    expect(node.temporalCoverage).toBe('2019/2025');
    expect(node.hasPart).toHaveLength(2);
    expect(node).not.toHaveProperty('sourceOrganization');
  });
});
