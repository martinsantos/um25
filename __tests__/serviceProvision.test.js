jest.mock('../src/lib/directus', () => ({ getServiciosV4: jest.fn(), getAllAntecedentes: jest.fn() }));
import { getServiciosV4 } from '../src/lib/directus';
import { getServicios } from '../src/lib/um26-directus';
import { groupServiceProvision, serviceProvisionItems } from '../src/utils/serviceProvision';
import { normalizeEmbeddedProductCatalog } from '../src/utils/directusProductCatalog';
import { groupedProvisionParts } from '../src/data/propuesta/service-provision-visuals';
import reviewed from '../src/data/propuesta/service-provision-copy.json';
import { readFileSync } from 'node:fs';

describe('Service provision survives the redesigned service adapter', () => {
  const current = reviewed.items.map(item => ({ servicio_id: item.serviceCode, titulo: item.title, servicio_asociado: item.sourceText, estado: 'publicado' }));
  const catalog = Array.from({ length: 8 }, (_, i) => ({ id: 101 + i, productos: current.filter(p => p.servicio_id === 101 + i) }));

  test('keeps all 54 current products in their service and preserves the order', async () => {
    getServiciosV4.mockResolvedValue(catalog);
    const services = await getServicios();
    expect(services.map(s => s.products.length)).toEqual([8, 8, 6, 6, 5, 5, 8, 8]);
    for (const service of services) {
      const rows = serviceProvisionItems(service.products, service.code);
      expect(rows.map(row => row.title)).toEqual(catalog.find(c => c.id === service.code).productos.map(p => p.titulo));
      expect(rows.every(row => row.summary.length > 20)).toBe(true);
    }
  });

  test('does not restore removed products from reviewed copy or another service', async () => {
    getServiciosV4.mockResolvedValue([{ id: 101, productos: [] }]);
    const services = await getServicios();
    expect(services.find(s => s.code === 101).products).toEqual([]);
    expect(serviceProvisionItems([], 101)).toEqual([]);
    expect(serviceProvisionItems(current.filter(p => p.servicio_id === 102), 101)).toEqual([]);
  });

  test('an edit in Directus invalidates the old editorial summary; new products remain visible', () => {
    const edited = { ...current[0], servicio_asociado: 'Instalación de fibra en un nuevo alcance.' };
    const added = { servicio_id: 101, titulo: 'Nueva prestación', descripcion: '<p>Alcance actualizado del catálogo.</p>' };
    const result = serviceProvisionItems([edited, added], 101);
    expect(result.map(({ title, summary }) => ({ title, summary }))).toEqual([{ title: edited.titulo, summary: edited.servicio_asociado }, { title: added.titulo, summary: 'Alcance actualizado del catálogo.' }]);
    expect(result[1].parts).toEqual([]);
    expect(result[0].scopeDetail).toBeUndefined();
    const otherFiber = current.find(product => product.titulo === 'Gestión Profesional de Fibra Óptica');
    const blocks = groupServiceProvision(serviceProvisionItems([edited, otherFiber], 101));
    expect(blocks.map(block => block.title)).toEqual([edited.titulo, otherFiber.titulo]);
    expect(blocks.flatMap(block => block.members).map(row => row.summary)).toContain(edited.servicio_asociado);
  });

  test('preserves both camera labels only when the video group includes both products', () => {
    const group = groupServiceProvision(serviceProvisionItems(current, 102)).find(item => item.title === 'Videovigilancia IP');
    const cameraLabel = members => groupedProvisionParts(members).find(part => part.key === 'camara')?.label;
    expect(cameraLabel(group.members)).toBe('Cámaras IP y de exterior');
    expect(cameraLabel(group.members.filter(member => member.title !== 'Cámaras de Exterior Alta Definición'))).toBe('Cámaras IP');
    expect(cameraLabel(group.members.filter(member => member.title !== 'Videovigilancia IP Profesional'))).toBe('Cámaras exteriores');
  });

  test('uses the two equipment photos for the verified fiber group only', () => {
    const groups = groupServiceProvision(serviceProvisionItems(current, 101));
    const fiber = groups.find(group => group.title === 'Fibra óptica');
    expect(groupedProvisionParts(fiber.members).map(part => part.photo)).toEqual(['odf', 'otdr']);
    for (const member of fiber.members) {
      expect(groupedProvisionParts([member]).some(part => part.photo)).toBe(false);
    }
    expect(groups.filter(group => group !== fiber).flatMap(group => groupedProvisionParts(group.members))
      .some(part => ['odf', 'otdr'].includes(part.photo))).toBe(false);
    const copper = groups.find(group => group.title === 'Cableado y certificación');
    expect(groupedProvisionParts(copper.members).filter(part => part.photo).map(part => part.photo)).toEqual(['certificador-cobre']);
  });

  test('Redes keeps its provision details and links only while the source is verified', () => {
    const rows = serviceProvisionItems(current, 101);
    expect(rows.every(row => Boolean(row.scopeDetail?.text))).toBe(true);
    const item = current.find(product => product.titulo === 'Cableado Estructurado Certificado');
    expect(rows.find(row => row.title === item.titulo).referenceCaseId).toBe(3264);
    expect(serviceProvisionItems([{ ...item, servicio_asociado: 'Otro alcance de cableado.' }], 101)[0].referenceCaseId)
      .toBeUndefined();
    expect(serviceProvisionItems(current, 102).every(row => !row.scopeDetail && !row.referenceCaseId)).toBe(true);
  });

  test('does not publish draft entries and reads the technical scope from a legacy snapshot', () => {
    const legacy = { servicio_id: 101, titulo: 'Rack', descripcion: 'Presentación comercial.\n\n🔧 **Instalamos racks** con patch panels.', status: 'published' };
    expect(serviceProvisionItems([legacy, { ...legacy, titulo: 'Borrador', estado: 'borrador' }, { ...legacy, titulo: 'Draft', status: 'draft' }], 101))
      .toEqual([{ title: 'Rack', summary: 'Instalamos racks con patch panels.', parts: [] }]);
  });

  test('the embedded CMS format reaches a concrete scope, without model guarantees becoming universal', () => {
    const entry = reviewed.items[0];
    const products = normalizeEmbeddedProductCatalog([{ nombre: entry.title, headline: 'Promesa comercial', descripcion: 'Descripción', imagen: '/existing.webp', caracteristicas: ['Hasta 100 Gbps'], servicio_asociado: entry.sourceText }], 101);
    const result = serviceProvisionItems(products, 101);
    expect(result).toEqual([expect.objectContaining({ title: entry.title, summary: entry.summary })]);
    expect(result[0].summary).not.toMatch(/25 años|100 Gbps/);
  });

  test('every published product has labeled isometries backed by actual SVG symbols', () => {
    const sprite = readFileSync('public/cine/iso/partes.svg', 'utf8');
    for (const service of catalog) {
      for (const row of serviceProvisionItems(service.productos, service.id)) {
        expect(row.parts.length).toBeGreaterThan(0);
        for (const part of row.parts) {
          expect(part.label.trim()).not.toBe('');
          expect(sprite).toContain(`id="p-${part.key}"`);
        }
      }
    }
    const cctv = serviceProvisionItems(current, 102).find(row => row.title === 'Videovigilancia IP Profesional');
    expect(cctv.parts.map(part => part.key)).toEqual(['camara', 'nvr', 'servidor']);
    const energy = serviceProvisionItems(current, 108);
    expect(energy.find(row => row.title === 'Instalaciones Fotovoltaicas').parts[0].key).toBe('solar');
    expect(energy.find(row => row.title.startsWith('Termografía')).parts[0].key).toBe('termografia');
  });
});
