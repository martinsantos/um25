import type { Story } from '../src/components/proto/isoData';
import { journeyContext } from '../src/data/propuesta/recorrido';
import { caseJourney, contactDetailReturn, contactPanelReturn, pageContactLink, sectorWorkEnquiry } from '../src/lib/caseJourney';
import { serviceWorkEnquiry } from '../src/components/proto/serviceReference';
import { datasheetSource } from '../src/utils/datasheets';

jest.mock('../src/components/proto/isoData', () => ({ destacados: (stories: Story[]) => stories }));

describe('returning from a contextual enquiry', () => {
  test('la consulta de radioenlace vuelve a la escena y conserva la pregunta sobre las dos sedes', () => {
    const from = new URL('https://example.invalid/servicios/103');
    const href = pageContactLink({ url: from, locals: {} }, '/contacto?desde=radioenlace');
    const params = new URL(href, from).searchParams;
    expect(journeyContext(params)?.subject).toBe('Telecomunicaciones · Enlace entre sedes');
    expect(contactPanelReturn(from.pathname, params)?.href).toBe('/servicios/103#flujo');
    expect(contactPanelReturn('/servicios/101', params)).toBeUndefined();
    params.delete('desde');
    expect(journeyContext(params)?.subject).toBe('Telecomunicaciones');
  });

  test('retiene la disciplina comparada en Sectores al consultar y regresar', () => {
    const url = new URL('https://example.invalid/sectores?servicio=103');
    const params = new URL(pageContactLink({ url, locals: {} }), url).searchParams;
    expect(journeyContext(params)?.subject).toBe('Telecomunicaciones');
    expect(contactPanelReturn('/sectores', params)?.href).toBe('/sectores?servicio=103#catalogo');
    url.searchParams.set('servicio', '999');
    expect(new URL(pageContactLink({ url, locals: {} }), url).searchParams.has('sistema')).toBe(false);
  });

  test('carries the submitted equipment search into global contact without assuming a service', () => {
    const from = new URL('https://example.invalid/propuesta/servicios/?equipo=%20Fibra%20%26%20UPS%20&otro=privado');
    const href = pageContactLink({ url: from, locals: {} }, '/contacto?intent=presupuesto');
    const contact = new URL(href, from);
    expect(Object.fromEntries(contact.searchParams)).toEqual({
      desde: 'buscador-servicios', equipo: 'Fibra & UPS', origen: '/servicios', intent: 'presupuesto',
    });
    expect(contact.hash).toBe('#formulario');
    from.search = '?equipo=%20';
    expect(pageContactLink({ url: from, locals: {} })).not.toContain('buscador-servicios');
    from.pathname = '/sectores';
    from.search = '?equipo=UPS';
    expect(pageContactLink({ url: from, locals: {} })).not.toContain('equipo');
  });

  test('returns from global contact to a known public detail', () => {
    expect(contactDetailReturn('/servicios/103', 'es')).toEqual({ href: '/servicios/103', label: 'Volver al servicio' });
    expect(contactDetailReturn('/sectores/bodegas', 'es')).toEqual({ href: '/sectores/bodegas', label: 'Volver al sector' });
    expect(contactDetailReturn('/cctvai', 'es')).toEqual({ href: '/cctvai#consulta-principal', label: 'Volver a CCTV AI' });
    expect(contactDetailReturn('/en/services', 'en')).toEqual({ href: '/en/services#catalogo', label: 'Back to services' });
    expect(contactDetailReturn('/en/about', 'en')?.href).toBe('/en/about');
    expect(contactDetailReturn('/seguridad-electronica', 'en')?.href).toBe('/seguridad-electronica');
    expect(contactDetailReturn('/servicios/999', 'es')).toBeUndefined();
    expect(contactDetailReturn('/antecedentes/3104', 'es')).toBeUndefined();
  });

  test('carries only recognized winery zones through a technical sheet', () => {
    const query = (input: string) => datasheetSource(new URLSearchParams(input), '101').query.toString();
    expect(query('sector=bodegas&zona=nave')).toBe('sector=bodegas&zona=nave');
    expect(query('sector=bodegas&zona=otra')).toBe('sector=bodegas');
    expect(query('sector=salud&zona=nave')).toBe('sector=salud');
    expect(query('desde=documentacion&zona=nave')).toBe('desde=documentacion');
  });

  test('lands on the selected prestation, respecting its published alias', () => {
    const params = new URLSearchParams({
      desde: 'prestacion',
      sistema: '108',
      grupo: 'Distribución y puesta a tierra',
    });
    const target = contactPanelReturn('/servicios/108', params);
    const destination = new URL(target!.href, 'https://example.invalid');
    expect(destination.searchParams.get('prestacion')).toBe('Distribución y puesta a tierra');
    expect(destination.hash).toBe('#tableros-de-informatica');

    params.set('retorno', 'consulta');
    const link = new URL(contactPanelReturn('/servicios/108', params)!.href, 'https://example.invalid');
    expect(link.searchParams.get('prestacion')).toBe('Distribución y puesta a tierra');
    expect(link.hash).toBe('#tableros-de-informatica-consulta');
  });

  test('uses the published section for a service group without a curated destination', () => {
    const params = new URLSearchParams({ desde: 'prestacion', sistema: '108', grupo: 'Otro alcance' });
    expect(contactPanelReturn('/servicios/108', params)?.href).toBe(
      '/servicios/108?prestacion=Otro+alcance#provision',
    );
  });

  test('lands at the selected industry task or at the systems section when the task is unavailable', () => {
    const params = new URLSearchParams({ desde: 'sistema', sector: 'industria', sistema: '103' });
    expect(contactPanelReturn('/sectores/industria', params)?.href).toBe(
      '/sectores/industria?sistema=103#enlace-de-planta',
    );
    params.set('retorno', 'consulta');
    expect(contactPanelReturn('/sectores/industria', params)?.href).toBe(
      '/sectores/industria?sistema=103#enlace-de-planta-consulta',
    );
    params.set('sistema', '106');
    expect(contactPanelReturn('/sectores/industria', params)?.href).toBe(
      '/sectores/industria?sistema=106#integracion',
    );
  });
});

test('preserves the selected system and its service-works origin on return from contact', () => {
  const input = new URLSearchParams('desde=sistema&sector=industria&sistema=103&via=obras-por-sector');
  expect(contactPanelReturn('/sectores/industria', input)?.href).toBe(
    '/sectores/industria?sistema=103&desde=obras-por-sector#enlace-de-planta',
  );
  expect(contactPanelReturn('/sectores/aeropuertos', input)).toBeUndefined();
});

describe('returning to a technical sector from an actual project', () => {
  const accessCase: Story = {
    id: 3104, slug: 'control-de-acceso', href: '/antecedentes/3104/control-de-acceso',
    client: 'Aeropuertos Argentina 2000', title: 'Control de acceso para pañol y taller',
    year: 2024, month: 1, sector: 'Aeropuertos', sectorSlug: 'aeropuertos',
    serviceCodes: ['102'], services: ['Seguridad electrónica'], image: '',
    summary: 'Instalación de control de acceso para el pañol y el taller.', status: 'published',
  };

  test('returns from a documented installation to the work link inside its prestation', () => {
    const work: Story = { ...accessCase, id: 3264, serviceCodes: ['101'], documentedScope: true };
    const params = new URLSearchParams({ desde: 'servicio', sistema: '101', grupo: 'Cableado y certificación', via: 'catalogo', equipo: 'cableado', grupoBusqueda: 'Cableado y certificación' });
    const journey = caseJourney(work, params, [work]);
    expect(journey?.href).toContain('#obra-prestacion-3264');
    expect(journey?.contact.get('equipo')).toBe('cableado');
    expect(caseJourney({ ...work, documentedScope: undefined }, params, [work])).toBeUndefined();
    expect(caseJourney({ ...work, serviceCodes: ['103'] }, params, [work])).toBeUndefined();
    params.set('grupo', 'Fibra óptica');
    expect(caseJourney(work, params, [work])).toBeUndefined();
  });

  test('keeps the Services origin through a verified sector work and its enquiry', () => {
    const repair: Story = { ...accessCase, id: 3114, client: 'Hospital A Italo Perrupato',
      title: 'H Perrupato reparación de central de detección de incendio',
      summary: 'Reparación de la central de detección de incendio del Hospital Perrupato',
      sectorSlug: 'salud', sector: 'Salud', serviceCodes: ['107'] };
    const origin = new URLSearchParams('desde=sector&sector=salud&sistema=107&via=obras-por-sector');
    const journey = caseJourney(repair, origin, [repair]);
    expect(journey?.href).toBe('/sectores/salud?sistema=107&desde=obras-por-sector#sistema-107');
    expect(journey?.contact.get('via')).toBe('obras-por-sector');
    origin.set('retorno', 'obra');
    const exact = caseJourney(repair, origin, [repair]);
    expect(exact?.href).toBe('/sectores/salud?sistema=107&desde=obras-por-sector#sistema-107-obra');
    expect(exact?.contact.get('retorno')).toBe('obra');
    const edited = { ...repair, title: 'Otro trabajo' };
    expect(caseJourney(edited, origin, [edited])).toBeUndefined();
  });

  test('restores the exact service search from its reference work and ignores a mismatched search', () => {
    const origin = new URLSearchParams({ desde: 'directorio', sistema: '102', equipo: 'Cotización de seguridad electrónica' });
    const journey = caseJourney(accessCase, origin, [accessCase])!;
    const back = new URL(journey.href, 'https://example.invalid');
    expect(back.pathname).toBe('/servicios');
    expect(back.hash).toBe('#obra-de-la-busqueda');
    expect(back.searchParams.get('equipo')).toBe(origin.get('equipo'));
    expect(journey.contact.toString()).toBe(origin.toString());
    origin.set('equipo', 'Cotizar Redes');
    const mismatch = caseJourney(accessCase, origin, [accessCase])!;
    expect(mismatch.href).not.toContain('equipo');
    expect(mismatch.contact.has('equipo')).toBe(false);
  });

  test('restores an equipment quotation only from its documented project', () => {
    const origin = new URLSearchParams({ desde: 'directorio', sistema: '102', equipo: 'cotizar 4 cámaras IP' });
    const cameraCase = { ...accessCase, id:3078, client:'Fundación COPROSAMEN', title:'Cámaras de CCTV IP para Fundación COPROSAMEN', summary:'' };
    const result = caseJourney(cameraCase, origin, [accessCase, cameraCase]);
    expect(result?.contact.toString()).toBe(origin.toString());
    expect(new URL(result!.href,'https://example.invalid').searchParams.get('equipo')).toBe(origin.get('equipo'));
    expect(caseJourney({ ...cameraCase, client:'Otro cliente' }, origin, [accessCase])?.contact.has('equipo')).toBeFalsy();
    expect(caseJourney({ ...cameraCase, title:'Intervención distinta' }, origin, [accessCase])?.contact.has('equipo')).toBeFalsy();
    origin.set('equipo', 'UPS trifásica');
    expect(caseJourney(cameraCase, origin, [accessCase])?.contact.has('equipo')).toBeFalsy();
  });

  test('returns to the gallery or the provision section and retains the contact context', () => {
    const origin = new URLSearchParams({
      desde: 'sector', sector: 'seguridad-electronica', sistema: '102', via: 'obras',
    });
    const result = caseJourney(accessCase, origin, [accessCase]);
    expect(result?.href).toBe('/seguridad-electronica#casos-sector');
    expect(result?.contact.get('via')).toBe('obras');
    expect(journeyContext(result!.contact)?.subject).toBe('Seguridad electrónica');

    origin.delete('via');
    expect(caseJourney(accessCase, origin, [accessCase])?.href).toBe('/seguridad-electronica#provision');
    expect(caseJourney({ ...accessCase, serviceCodes: ['101'] }, origin, [])).toBeUndefined();
  });

  test.each(['catalogo', 'inicio'])('keeps the %s origin on a detour through a related work or contact', (via) => {
    const source = new URLSearchParams({
      desde: 'servicio', sistema: '102', grupo: 'Control de Acceso Biométrico', via,
    });
    const journey = caseJourney(accessCase, source, [accessCase])!;
    const workReturn = new URL(journey.href, 'https://example.invalid');
    expect(workReturn.pathname).toBe('/servicios/102');
    expect(workReturn.searchParams.get('via')).toBe(via);
    expect(workReturn.searchParams.get('prestacion')).toBe('Control de Acceso Biométrico');
    expect(workReturn.hash).toBe('#prestacion-control-de-acceso-biometrico');
    expect(journey.contact.get('via')).toBe(via);

    source.set('desde', 'prestacion');
    const contactReturn = new URL(contactPanelReturn('/servicios/102', source)!.href, workReturn);
    expect(contactReturn.searchParams.get('via')).toBe(via);
    expect(contactReturn.hash).toBe(workReturn.hash);
  });

  test('returns to the chosen panel and retains the initial catalog search after changing panels', () => {
    const source = new URLSearchParams({
      desde: 'servicio', sistema: '102', grupo: 'Control de Acceso Biométrico', via: 'catalogo',
      equipo: 'CCTV', grupoBusqueda: 'Videovigilancia IP',
    });
    const work = caseJourney(accessCase, source, [accessCase])!;
    expect(work.contact.get('equipo')).toBe('CCTV');
    expect(new URL(work.href, 'https://example.invalid').searchParams.get('grupoBusqueda')).toBe('Videovigilancia IP');
    source.set('desde', 'prestacion');
    const target = new URL(contactPanelReturn('/servicios/102', source)!.href, 'https://example.invalid');
    expect(target.searchParams.get('equipo')).toBe('CCTV');
    expect(target.searchParams.get('grupoBusqueda')).toBe('Videovigilancia IP');
    expect(target.searchParams.get('prestacion')).toBe('Control de Acceso Biométrico');
    source.set('via', 'inicio');
    expect(contactPanelReturn('/servicios/102', source)?.href).not.toContain('equipo=');
  });

  test('retains the sector when visiting a service prestation and its work', () => {
    const source = new URLSearchParams({
      desde: 'servicio', sistema: '102', grupo: 'Control de Acceso Biométrico', sectorOrigen: 'aeropuertos',
    });
    const journey = caseJourney(accessCase, source, [accessCase])!;
    expect(new URL(journey.href, 'https://example.invalid').searchParams.get('sectorOrigen')).toBe('aeropuertos');
    expect(journey.contact.get('sectorOrigen')).toBe('aeropuertos');
    source.set('desde', 'prestacion');
    expect(contactPanelReturn('/servicios/102', source)?.href).toContain('sectorOrigen=aeropuertos');

    source.set('sectorOrigen', 'salud/otro');
    expect(contactPanelReturn('/servicios/102', source)?.href).not.toContain('sectorOrigen');
  });

  test('retains a specialty only when it offers the service of the selected group', () => {
    const source = new URLSearchParams({
      desde: 'servicio', sistema: '102', grupo: 'Control de Acceso Biométrico', sectorOrigen: 'seguridad-electronica',
    });
    expect(caseJourney(accessCase, source, [accessCase])?.contact.get('sectorOrigen')).toBe('seguridad-electronica');
    source.set('desde', 'prestacion');
    expect(contactPanelReturn('/servicios/102', source)?.href).toContain('sectorOrigen=seguridad-electronica');
    source.set('sectorOrigen', 'software');
    expect(contactPanelReturn('/servicios/102', source)?.href).not.toContain('sectorOrigen');
    source.set('sistema', '104');
    source.set('grupo', 'Integración y automatización');
    expect(contactPanelReturn('/servicios/104', source)?.href).toContain('sectorOrigen=software');
  });

  test('preserves vetted archive filters on a service or sector detour and through contact', () => {
    const group = 'Control de Acceso Biométrico';
    const source = new URLSearchParams({
      desde: 'obra', antecedente: '3104',
      seleccionArchivo: 'desde=archivo&q=UM-3104&origen=%2Fotra',
    });
    const sector = sectorWorkEnquiry('aeropuertos', source, [accessCase])!;
    source.set('grupo', group);
    const service = serviceWorkEnquiry('102', source, [accessCase], [{ title: group }])!;
    for (const [pathname, enquiry] of [
      ['/servicios/102', { serviceWorkEnquiry: service }],
      ['/sectores/aeropuertos', { sectorWorkEnquiry: sector }],
    ] as const) {
      const url = new URL(pathname, 'https://example.invalid');
      const toContact = new URL(pageContactLink({ url, locals: enquiry }), url);
      const selection = 'desde=archivo&q=UM-3104';
      expect(toContact.searchParams.get('antecedente')).toBe('3104');
      expect(toContact.searchParams.get('seleccionArchivo')).toBe(selection);
      const returned = contactPanelReturn(pathname, toContact.searchParams, accessCase, service.archive?.contact);
      const location = new URL(returned!.href, url);
      expect(location.pathname).toBe(pathname);
      expect(location.searchParams.get('seleccionArchivo')).toBe(selection);
      expect(location.hash).toBe(pathname.startsWith('/servicios/') ? '#prestacion-control-de-acceso-biometrico' : '#integracion');
    }

    source.set('seleccionArchivo', 'desde=archivo&q=UM-3105');
    expect(serviceWorkEnquiry('102', source, [accessCase], [{ title: group }])?.archive).toBeUndefined();
    expect(sectorWorkEnquiry('aeropuertos', source, [accessCase])?.archive).toBeUndefined();
    expect(sectorWorkEnquiry('bodegas', source, [accessCase])).toBeUndefined();
  });
});

test('only the published UM-3102 can be reached and referenced from the dossier sample', () => {
  const work = {
    id: 3102, client: 'FUESMEN · Fundación Escuela Medicina Nuclear',
  } as Story;
  const params = new URLSearchParams('desde=muestra-documental&intent=documentacion');
  expect(caseJourney(work, params, [work])?.href).toBe('/documentacion#muestra-de-obra');
  expect(caseJourney(work, params, [work])?.contact.toString()).toBe('desde=muestra-documental');
  expect(contactPanelReturn('/documentacion', params, work)?.href).toBe('/documentacion#dossier');
  expect(contactPanelReturn('/', params, work)).toBeUndefined();
  expect(contactPanelReturn('/documentacion', new URLSearchParams('desde=muestra-documental'), work)).toBeUndefined();
  for (const unverified of [{ ...work, client: 'Cliente reservado' }, { ...work, id: 3104 }]) {
    expect(caseJourney(unverified, params, [unverified])).toBeUndefined();
    expect(contactPanelReturn('/documentacion', params, unverified)).toBeUndefined();
  }
});
