import { pageCaseCandidates, selectCaseProjects } from './caseSelection';
import { destacados, type Story } from './isoData';
import { CASOS_SERVICIO, casosDe } from './relato';
import { SECTORS } from '../../data/cine/scenes';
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

export function serviceCasesBySector(own: Story[], rankedCases: Story[]) {
  return SECTORS.filter(({ slug }) => slug !== 'software' && slug !== 'seguridad-electronica')
    .map(({ slug, name }) => ({
      slug,
      name,
      count: own.filter(story => story.sectorSlug === slug).length,
      reference: rankedCases.find(story => story.sectorSlug === slug && (publicCaseFor(story) || story.documentedScope)),
    }))
    .filter(sector => sector.count > 0)
    .sort((a, b) => b.count - a.count);
}
