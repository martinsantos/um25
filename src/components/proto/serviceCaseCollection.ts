import { pageCaseCandidates, selectCaseProjects } from './caseSelection';
import { destacados, type Story } from './isoData';
import { CASOS_SERVICIO, casosDe } from './relato';
import { SECTORS } from '../../data/cine/scenes';
import { catalogPresentationFor } from '../../data/catalogCasePresentation';
import { sectorWorkExamples, workScene } from '../../data/propuesta/workScenes';
import { publicCaseFor } from './casePresentation';

export const serviceSectorWorkId = (slug: string) => 'obra-por-sector-' + slug;

export function serviceCaseCollection(stories: Story[], code: string) {
  const own = stories.filter(story => story.serviceCodes.includes(code));
  const casos = casosDe(CASOS_SERVICIO[code] || []);
  const eligible = pageCaseCandidates(own, undefined, code);
  const rankedCases = destacados(eligible, eligible.length);
  const selectedCases = selectCaseProjects(casos, stories, rankedCases, code === '102' ? 2 : 4);
  return { own, casos, rankedCases, selectedCases };
}

// These reviewed records identify the job and its sector in the title or client.
const archiveWorks: Record<string, Record<string, number>> = {
  '101': { aeropuertos: 3088, constructoras: 3482, gobiernosectorpublico: 3436 },
  '102': { bodegas: 3138, gobiernosectorpublico: 3269, salud: 3650 },
  '103': { gobiernosectorpublico: 3268 },
  '105': { aeropuertos: 3415, bodegas: 3410, constructoras: 3489, salud: 3373 },
  '107': { bodegas: 3168, constructoras: 3283, gobiernosectorpublico: 3388, industria: 3196, salud: 3114 },
  '108': { industria: 3490 },
};

export function reviewedSectorWork(works: Story[], ranked: Story[], code: string, slug: string) {
  const previous = ranked.find(story => publicCaseFor(story) || story.documentedScope);
  const example = sectorWorkExamples[slug]?.[code];
  const exampleWork = example && works.find(story => story.id === example.id);
  const reviewed = exampleWork && pageCaseCandidates([exampleWork], slug).length && workScene(example, exampleWork)
    ? exampleWork : undefined;
  const archiveId = archiveWorks[code]?.[slug];
  const archived = ranked.find(story => story.id === archiveId && catalogPresentationFor(story));
  return previous || reviewed || archived;
}

export function serviceCasesBySector(own: Story[], rankedCases: Story[], code: string) {
  return SECTORS.filter(({ slug }) => slug !== 'software' && slug !== 'seguridad-electronica')
    .map(({ slug, name }) => {
      const works = own.filter(story => story.sectorSlug === slug);
      const ranked = pageCaseCandidates(rankedCases.filter(story => story.sectorSlug === slug), slug);
      const reference = reviewedSectorWork(works, ranked, code, slug);
      return { slug, name, count: works.length, reference };
    })
    .filter(sector => sector.count > 0)
    .sort((a, b) => b.count - a.count);
}
