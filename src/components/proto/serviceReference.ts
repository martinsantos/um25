import { panelActionId, serviceWorkExamples, workScene } from '../../data/propuesta/workScenes';
import { serviceJourney } from '../../data/propuesta/recorrido';
import { isNamedClient } from './catalogEditorial';
import { carriedCatalogCaseJourney } from './catalogCaseJourney';
import { publicCaseFor, samePublicClient } from './casePresentation';
import { pageCaseCandidates } from './caseSelection';
import { destacados, type Story } from './isoData';
import type { searchedWorkScope } from './provisionSearch';
export { featuredServiceProvisions, searchedWorkScope } from './provisionSearch';
import { catalogPresentationFor } from '../../data/catalogCasePresentation';

type ServiceReference = { id: number; client: string; title?: string };

export function matchesSearchedWork(story: Story, scope: NonNullable<ReturnType<typeof searchedWorkScope>>) {
  return story.serviceCodes.includes(scope.code) && isNamedClient(story.client) &&
    matchesServiceReference(story, scope.reference) && Boolean(catalogPresentationFor(story));
}

export function matchesServiceReference(story: Story, reference: ServiceReference) {
  return story.id === reference.id && (samePublicClient(story.client, reference.client)
    || (story.client === reference.client && story.title === reference.title));
}

export const specialtyScenes = {
  '102': { group: 'Control de Acceso Biométrico', label: 'Ver cómo se valida la credencial' },
  '104': { group: 'Integración y automatización', label: 'Ver cómo responde el servicio de facturación' },
} as const;

export function specialtyScene(code: keyof typeof specialtyScenes, story: Story | undefined) {
  const { group, label } = specialtyScenes[code];
  const identity = serviceJourney[code]?.groups[group]?.reference;
  if (!story || !identity || !matchesServiceReference(story, identity)) return;
  if (code === '104' && !workScene(serviceWorkExamples[code]?.[group], story)) return;
  return { story, label, id: panelActionId('provision', 'obra') };
}

/** An explicit provision reference must still match its recorded service and scope. */
export function matchesProvisionMember(story: Story, code: string, referenceCaseId?: number) {
  return story.id === referenceCaseId && story.serviceCodes.includes(code)
    && Boolean(story.documentedScope || catalogPresentationFor(story)?.parts.some(part => part.code === code));
}

export function serviceWorkEnquiry(code: string, query: URLSearchParams, stories: Story[], groups: readonly { title: string }[]) {
  if (query.get('desde') !== 'obra') return;
  const id = query.get('antecedente');
  if (!id || !/^\d{1,8}$/.test(id)) return;
  const story = stories.find(item => String(item.id) === id && item.serviceCodes.includes(code));
  if (!story) return;

  const group = query.get('grupo');
  if (group) {
    if (!groups.some(item => item.title === group)) return;
    const reference = serviceJourney[code]?.groups[group]?.reference;
    if (!reference || !matchesServiceReference(story, reference)) return;
  }
  return { code, group: group || undefined, id: story.id, archive: carriedCatalogCaseJourney(story, query, stories) };
}

const featuredGroup: Record<string, string> = {
  '103': 'Telefonía IP',
  '105': 'Atención y gestión de incidentes',
  '108': 'Distribución y puesta a tierra',
};

export function serviceOverview(stories: Story[], code: string, archive?: Story[]) {
  const related = stories.filter(story => story.serviceCodes.includes(code));
  // La cifra cuenta antecedentes registrados (todo el archivo); la obra de referencia sale de las publicadas.
  const registered = archive ? archive.filter(story => story.serviceCodes.includes(code)).length : related.length;
  const eligible = pageCaseCandidates(related, undefined, code).filter(story => isNamedClient(story.client));
  const group = featuredGroup[code];
  const preferred = group && serviceJourney[code]?.groups[group]?.reference;
  const match = preferred && eligible.find(story => story.id === preferred.id && samePublicClient(story.client, preferred.client));
  const reference = match || eligible.find(story => publicCaseFor(story)) || destacados(eligible, 1)[0];
  return { count: registered, reference };
}

export function serviceDetailReference(stories: Story[], code: string) {
  if (code === '104') return;
  if (code === '105') {
    const event = stories.find(story => story.id === 3429 && story.serviceCodes.includes(code) && catalogPresentationFor(story));
    if (event) return event;
  }
  return serviceOverview(stories, code).reference;
}
