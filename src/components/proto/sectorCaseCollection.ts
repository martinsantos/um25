import { leadingSectorSystem, sectorAnchorCase } from '../../data/propuesta/sector-integration';
import { sectorSystemEvidence } from './sectorSystemEvidence';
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
  const catalogReference = directoryReference || selectedCases[0]?.pub;
  const system = leadingSectorSystem[slug];
  const taskReference = system && sectorSystemEvidence(own, slug, system).story;
  const anchor = own.find(story => story.id === sectorAnchorCase[slug]);
  return { own, casos, rankedCases, reference: anchor || taskReference || catalogReference, catalogReference, selectedCases };
}
