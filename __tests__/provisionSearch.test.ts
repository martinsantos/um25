import { matchesProvision, provisionQuery, quotationSubject, provisionResults } from '../src/components/proto/provisionSearch';

describe('búsqueda de prestaciones', () => {
  it('encuentra siglas como palabras y evita coincidencias dentro de otras palabras', () => {
    expect(matchesProvision('ups', 'Respaldo de energía · UPS')).toBe(true);
    expect(matchesProvision('UPS', 'Backups locales')).toBe(false);
  });
  it('acepta varios términos en cualquier orden, acentos y prefijos', () => {
    expect(matchesProvision('optica fibr', 'Fibra óptica')).toBe(true);
    expect(matchesProvision('óptica cobre', 'Fibra óptica')).toBe(false);
    expect(matchesProvision('!!!', 'Fibra óptica')).toBe(false);
  });
  it('encuentra prestaciones que nombran un equipo en singular', () => {
    expect(matchesProvision('servidores video', 'Servidor de video')).toBe(true);
    expect(matchesProvision('servidores', 'Microservidor')).toBe(false);
    expect(matchesProvision('lectores RFID', 'Lector biométrico')).toBe(false);
  });
  it.each(['cotización de cableado estructurado', 'Quisiera un presupuesto para el cableado estructurado'])(
    'encuentra la prestación en un pedido como «%s»',
    query => expect(quotationSubject(query)).toBe('cableado estructurado'),
  );
  it('conserva los requisitos técnicos y evita coincidencias para pedidos vacíos', () => {
    expect(quotationSubject('cotizar una UPS')).toBe('ups');
    expect(quotationSubject('cotización de UPS trifásica')).toBe('ups trifasica');
    expect(quotationSubject('presupuesto de')).toBe('');
    expect(quotationSubject('presupuesto')).toBe('');
    expect(quotationSubject('mantenimiento de UPS')).toBeUndefined();
  });
  it('combina alcances sólo si cada parte tiene una prestación documentada', () => {
    const groups = ['Cableado estructurado', 'Fibra óptica', 'Programación y control'].map(label => ({
      id: label, service: 'Servicio', href: '/', names: [label], vocabulary: label, label,
    }));
    const combined = provisionResults('Cotizar fibra óptica y cableado estructurado', groups);
    expect(combined.combined).toBe(true);
    expect(combined.results.map(result => result.label)).toEqual(['Fibra óptica', 'Cableado estructurado']);
    expect(provisionResults('Cotizar fibra óptica y energía solar', groups).results).toEqual([]);
    const direct = provisionResults('Presupuesto de programación y control', groups);
    expect(direct.combined).toBe(false);
    expect(direct.results).toHaveLength(1);
  });
  it('acota el texto que se conserva en el regreso desde la ficha', () => {
    expect(provisionQuery(new URLSearchParams({ equipo: '  UPS  ' }))).toBe('UPS');
    expect(provisionQuery(new URLSearchParams({ equipo: 'a'.repeat(100) }))).toHaveLength(80);
  });
});
