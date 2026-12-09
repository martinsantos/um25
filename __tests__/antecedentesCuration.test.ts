import antecedentesSnapshot from '../src/data/snapshots/antecedentes.json';
import {
  curateAntecedente,
  formatAntecedenteYear,
  isPromotableAntecedente,
  sortAntecedentesForPublicList,
} from '../src/utils/antecedentesCuration';
import { buildGeoCaseResourcesFromAntecedentes, buildGeoCasesResource } from '../src/data/geoResources';

const antecedentes = (antecedentesSnapshot as { data: Array<Record<string, any>> }).data;
const byId = (id: number) => antecedentes.find((item) => Number(item.id) === id) as Record<string, any>;

describe('antecedentes curation', () => {
  test('curates the complete published antecedentes snapshot without dropping records', () => {
    const curated = antecedentes.map((item) => curateAntecedente(item));

    expect(curated).toHaveLength(518);
    expect(curated.every((item) => item.displayTitle.length > 0)).toBe(true);
    expect(curated.every((item) => item.displayDescription.length > 0)).toBe(true);
    expect(curated.every((item) => item.canonicalPath.startsWith(`/antecedentes/${item.id}/`))).toBe(true);
  });

  test('keeps strategic cases promotable and demotes low-value supply records', () => {
    const softwareGobierno = curateAntecedente(byId(3064));
    const pcMonitor = curateAntecedente(byId(3623));
    const discoDuro = curateAntecedente(byId(3591));

    expect(softwareGobierno.curation.quality).toBe('strong-case');
    expect(softwareGobierno.curation.recordLabel).toBe('Caso operativo');
    expect(isPromotableAntecedente(softwareGobierno)).toBe(true);
    expect(pcMonitor.curation.quality).toBe('low-value-candidate');
    expect(pcMonitor.curation.recordLabel).toBe('Proyecto técnico');
    expect(discoDuro.curation.quality).toBe('low-value-candidate');
    expect(isPromotableAntecedente(pcMonitor)).toBe(false);
  });

  test('flags real data errors and only applies deterministic spelling cleanup for display', () => {
    const remplazo = curateAntecedente(byId(3087));
    const universidad = curateAntecedente(byId(3484));
    const camaras = curateAntecedente(byId(3578));

    expect(remplazo.curation.quality).toBe('data-error-candidate');
    expect(remplazo.curation.issues).toContain('typo:remplazo');
    expect(remplazo.displayTitle).toContain('Reemplazo');
    expect(universidad.curation.issues).toContain('typo:univercidad');
    expect(universidad.displayTitle).toContain('Universidad del Aconcagua');
    expect(camaras.curation.issues).toContain('typo:cpamaras');
    expect(camaras.displayTitle).toContain('cámaras');
  });

  test('public ordering starts with promotable cases and never renders Invalid Date as a year', () => {
    const sorted = sortAntecedentesForPublicList(antecedentes);

    expect(sorted.slice(0, 12).every((item) => item.curation.quality === 'strong-case')).toBe(true);
    expect(formatAntecedenteYear('Invalid Date')).toBe('sin fecha');
    expect(formatAntecedenteYear('')).toBe('sin fecha');
  });

  test('includes the two reviewed references with the published case URLs', () => {
    const cases = buildGeoCaseResourcesFromAntecedentes([
      { ...byId(3094), id: 3094, Titulo: 'Telefonía IP por Wi-Fi', canonicalPath: '/antecedentes/3094/telefonia-ip-wifi' },
      { ...byId(3238), id: 3238, Titulo: 'Servidor de backup', canonicalPath: '/antecedentes/3238/aeropuertos-telecomunicaciones-servidor-de-backup-jose-nucete-e-hijos-sa' },
    ]);

    expect(cases.map((item) => [item.id, item.url])).toEqual([
      [3094, 'https://www.ultimamilla.com.ar/antecedentes/3094/telefonia-ip-wifi'],
      [3238, 'https://www.ultimamilla.com.ar/antecedentes/3238/aeropuertos-telecomunicaciones-servidor-de-backup-jose-nucete-e-hijos-sa'],
    ]);
  });

  test('exports the complete public catalog without internal editorial grading', () => {
    const cases = buildGeoCasesResource(buildGeoCaseResourcesFromAntecedentes(antecedentes as any)).cases;

    expect(cases).toHaveLength(antecedentes.length);
    expect(new Set(cases.map((item) => item.id))).toEqual(new Set(antecedentes.map((item) => item.id)));
    expect(cases.every((item) => item.title && item.url.startsWith('https://www.ultimamilla.com.ar/antecedentes/'))).toBe(true);
    // 9/12/2026: la calificación editorial ordena el catálogo, pero no se publica.
    for (const item of cases) {
      expect(item).not.toHaveProperty('quality');
      expect(item).not.toHaveProperty('issues');
      expect(item).not.toHaveProperty('priority');
    }
    expect(typeof cases.find((item) => item.id === 3064)?.featured).toBe('boolean');
  });
});
