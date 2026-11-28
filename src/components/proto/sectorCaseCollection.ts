import { pageCaseCandidates, sectorReference, selectCaseProjects } from './caseSelection';
import { destacados, type Story } from './isoData';
import { CASOS_SECTOR, casosDe } from './relato';

export function sectorCaseCollection(stories: Story[], slug: string) {
  const own = stories.filter(story => story.sectorSlug === slug);
  const casos = casosDe(CASOS_SECTOR[slug] || []);
  const showcase = pageCaseCandidates(own, slug);
  const rankedCases = destacados(showcase, showcase.length);
  const directoryReference = sectorReference(slug, showcase);
  const selectedCases = selectCaseProjects(casos, stories, rankedCases, 4, directoryReference?.id);
  const reference = directoryReference || selectedCases[0]?.pub;
  return { own, casos, rankedCases, reference, selectedCases };
}
