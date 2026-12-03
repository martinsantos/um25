import { catalogPresentationFor } from '../../data/catalogCasePresentation';
import type { Story } from './isoData';
import { equipmentScope, quotationSubject } from './provisionSearch';

const wifiWorks = [
  { id: 3116, title: 'Wi-Fi para una suite de bodega', environments: ['bodega', 'bodegas', 'suite'] },
  { id: 3213, title: 'Red temporal para Empretón 2022', environments: ['evento', 'eventos'] },
  { id: 3592, title: 'Del rack al punto de acceso de la oficina', environments: ['oficina', 'oficinas'] },
];

export function wifiApplication(story: Pick<Story, 'id' | 'title' | 'client' | 'summary'>) {
  const work = wifiWorks.find(item => item.id === story.id);
  return work && catalogPresentationFor(story) ? work : undefined;
}

export function wifiWorksFor(query: string) {
  const term = equipmentScope(quotationSubject(query) ?? query);
  if (['wifi', 'wifi corporativo', 'wifi empresarial', 'punto de acceso wifi', 'puntos de acceso wifi', 'access point'].includes(term)) return wifiWorks;
  const environment = /^wifi (?:en |para )(?:una? |la |las |los |el )?([a-z]+)$/.exec(term)?.[1];
  return wifiWorks.filter(work => environment && work.environments.includes(environment));
}

export function reviewedWifiWork(story: Story, query: string) {
  const work = wifiApplication(story);
  return work && story.serviceCodes.includes('101') && wifiWorksFor(query).includes(work) ? work : undefined;
}
