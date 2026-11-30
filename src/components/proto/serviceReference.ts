import { serviceJourney } from '../../data/propuesta/recorrido';
import { isNamedClient } from './catalogEditorial';
import { carriedCatalogCaseJourney } from './catalogCaseJourney';
import { publicCaseFor, samePublicClient } from './casePresentation';
import { pageCaseCandidates } from './caseSelection';
import { destacados, type Story } from './isoData';

type ServiceReference = { id: number; client: string; title?: string };

export const featuredServiceProvisions: Record<string, { group: string; label?: string; searchTerms?: string[] }[]> = {
  '101': [{ group: 'Cableado y certificación', searchTerms: ['Certificar cableado'] }, { group: 'Fibra óptica' }],
  '102': [{ group: 'Videovigilancia IP', label: 'Cámaras IP', searchTerms: ['CCTV'] }, { group: 'Control de Acceso Biométrico', searchTerms: ['Biometría'] }],
  '103': [{ group: 'Telefonía IP' }, { group: 'Sistema de Voceo y PA', label: 'Voceo y avisos' }],
  '104': [{ group: 'Aplicaciones a medida' }, { group: 'Integración y automatización' }],
  '105': [{ group: 'Atención y gestión de incidentes', label: 'Mesa de ayuda' }, { group: 'Backup y Recuperación', label: 'Recuperación de datos', searchTerms: ['Copias de seguridad'] }],
  '106': [{ group: 'Diagnóstico y evaluación', label: 'Diagnóstico IT' }, { group: 'Planificación y arquitectura' }],
  '107': [{ group: 'Detectores según el ambiente', label: 'Detectores' }, { group: 'Activación manual y aviso de alarma', label: 'Pulsadores y avisos' }],
  '108': [{ group: 'Respaldo de energía' }, { group: 'Distribución y puesta a tierra', label: 'Tableros y puesta a tierra' }],
};

export function matchesServiceReference(story: Story, reference: ServiceReference) {
  return story.id === reference.id && (samePublicClient(story.client, reference.client)
    || (story.client === reference.client && story.title === reference.title));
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

export function serviceOverview(stories: Story[], code: string) {
  const related = stories.filter(story => story.serviceCodes.includes(code));
  const eligible = pageCaseCandidates(related, undefined, code).filter(story => isNamedClient(story.client));
  const group = featuredGroup[code];
  const preferred = group && serviceJourney[code]?.groups[group]?.reference;
  const match = preferred && eligible.find(story => story.id === preferred.id && samePublicClient(story.client, preferred.client));
  const reference = match || eligible.find(story => publicCaseFor(story)) || destacados(eligible, 1)[0];
  return { count: related.length, reference };
}

export function serviceDetailReference(stories: Story[], code: string) {
  return code === '104' ? undefined : serviceOverview(stories, code).reference;
}
