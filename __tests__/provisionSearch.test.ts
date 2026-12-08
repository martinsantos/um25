import { wifiWorksFor, wifiApplication } from '../src/components/proto/wifiWorks';
import { searchedProvisionScope, searchedWorkScope, namedService, matchesProvision, provisionEnquiryTerm, provisionQuery, provisionRequest, quotationSubject, provisionResults } from '../src/components/proto/provisionSearch';

describe('búsqueda de prestaciones', () => {
  it('lleva el pedido al formulario sólo para el grupo seleccionado o la obra del directorio', () => {
    const search = 'cotizar fibra óptica';
    const result = new URLSearchParams({ desde: 'servicio', via: 'catalogo', grupo: 'Fibra óptica', grupoBusqueda: 'Fibra óptica', equipo: search });
    expect(provisionEnquiryTerm(result)).toBe(search);
    result.set('grupo', 'Redes inalámbricas');
    expect(provisionEnquiryTerm(result)).toBe('');
    expect(provisionEnquiryTerm(new URLSearchParams({ desde: 'directorio', equipo: search }))).toBe(search);
    expect(provisionEnquiryTerm(new URLSearchParams({ desde: 'sector', equipo: search }))).toBe('');
  });

  it('identifica obras inalámbricas según el ambiente y la ortografía del pedido', () => {
    expect(wifiWorksFor('Wi Fi').map(work => work.id)).toEqual([3116, 3213, 3592]);
    expect(wifiWorksFor('cotizar Wi‑Fi para un evento').map(work => work.id)).toEqual([3213]);
    expect(wifiWorksFor('Wi-Fi 6E')).toEqual([]);
    expect(wifiWorksFor('wifi para un hotel')).toEqual([]);
    expect(wifiApplication({ id: 3213, client: 'Otra empresa', title: 'Otro evento', summary: '' })).toBeUndefined();
  });
  it('reconoce la disciplina completa sin apropiarse de búsquedas por equipo o necesidades específicas', () => {
    expect(namedService(' SEGURIDAD  electronica ')?.code).toBe('102');
    expect(namedService('Soporte 24/7')?.code).toBe('105');
    expect(namedService(quotationSubject('Cotizar eléctricos IT')!)?.code).toBe('108');
    expect(namedService('redes industriales')).toBeUndefined();
    expect(namedService('soporte')).toBeUndefined();
    expect(namedService('')).toBeUndefined();
  });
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
  it.each(['cotización de cableado estructurado para una licitación privada', 'Pliego de cableado estructurado', 'Licitación pública para el cableado estructurado'])(
    'distingue el pliego de su alcance técnico en «%s»',
    query => expect(provisionRequest(query)).toEqual({ subject: 'cableado estructurado', tender: true }),
  );
  it('mantiene los calificadores técnicos y distingue software de licitaciones de un pedido de pliego', () => {
    expect(provisionRequest('cotización de red privada para una licitación')).toEqual({ subject: 'red privada', tender: true });
    expect(provisionRequest('presupuesto para una licitación')).toEqual({ subject: '', tender: true });
    expect(provisionRequest('software de gestión de licitaciones')).toBeUndefined();
    expect(provisionRequest('cotizar software para licitaciones')?.subject).toBe('software para licitaciones');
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
  it('busca el equipo y conserva la cantidad en el pedido y en los enlaces', () => {
    const groups = ['Cámaras IP', 'Fibra óptica', 'UPS'].map(label => ({
      id: label, service: 'Servicio', href: '/ficha?equipo=pedido-original', names: [label], vocabulary: label, label,
    }));
    const result = provisionResults('Cotizar 4 cámaras IP y 500 metros de fibra óptica', groups);
    expect(result.results.map(item => item.label)).toEqual(['Cámaras IP', 'Fibra óptica']);
    expect(result.subject).toBe('4 camaras ip y 500 metros de fibra optica');
    expect(result.results[0].href).toBe(groups[0].href);
    expect(provisionResults('500m de fibra óptica', groups).results).toHaveLength(1);
    expect(provisionResults('cotizar 6 UPS trifásicas', groups).results).toHaveLength(0);
    expect(provisionResults('cámaras IP 4K', groups).results).toHaveLength(0);
    expect(provisionResults('UPS de 24 kVA', groups).results).toHaveLength(0);
  });
  it('lleva un pedido de puestos de red al cableado aunque otra disciplina mencione esas palabras', () => {
    const networks = { id: '101', label: 'Cableado y certificación', vocabulary: 'Cableado', names: [], searchTerms: ['Puestos de red'], service: 'Redes', href: '/servicios/101' };
    const support = { ...networks, id: '105', searchTerms: [], vocabulary: 'Soporte 24/7 de red en puestos operativos' };
    expect(provisionResults('presupuesto para 24 puestos de red', [support, networks]).results.map(item => item.id)).toEqual(['101']);
  });
});

describe('alcance documentado de obras en la búsqueda de Servicios', () => {
  it.each([
    ['Cotizar respaldo eléctrico', 3178, 'UPS', '108'],
    ['Autonomía de una UPS', 3178, 'UPS', '108'],
    ['Cotizar 12 internos telefónicos', 3094, 'telefonía IP', '103'],
    ['Teléfonos IP por Wi-Fi', 3094, 'telefonía IP', '103'],
    ['Cotizar 2 pulsadores manuales', 3660, 'pulsadores', '107'],
    ['Empalme por fusión', 3099, 'fusión', '101'],
    ['Cotizar facturación electrónica', 3348, 'factura electrónica', '104'],
    ['Cotizar integración de facturación', 3348, 'factura electrónica', '104'],
    ['integrar facturacion electronica', 3348, 'factura electrónica', '104'],
    ['Presupuesto de servicios web', 3348, 'servicio web', '104'],
    ['software de trazabilidad', 3064, 'trazabilidad', '104'],
  ])('conserva la obra y el término del archivo para %s', (query, id, archive, code) => {
    expect(searchedWorkScope(String(query))).toMatchObject({ code, reference: { id }, topic: { archive } });
  });

  it.each([['Cotizar 2 baterías para UPS', 'modelo de UPS'], ['Grupo electrógeno', 'potencia']])('pregunta por la prestación sin atribuirla a una obra: %s', (query, text) => {
    expect(searchedProvisionScope(query)?.topic?.question).toContain(text);
    expect(searchedWorkScope(query)).toBeUndefined();
  });

  it.each(['baterías para UPS', 'grupo electrógeno', 'UPS de 24 kVA', 'teléfono analógico', 'interno de videoportero', 'sirena con baliza', 'pulsador de portero', 'factura de energía', 'trazabilidad de medicamentos', 'web hosting'])(
    'no atribuye un alcance distinto al cliente para %s',
    query => expect(searchedWorkScope(query)).toBeUndefined(),
  );
});
