import type { Story } from './isoData';
import { portadaCases, type Project } from './portadaCases';

const copy: Record<string, Pick<Project, 'title' | 'editorialScope' | 'editorialEvidence'>> = {
  aeropuerto: {
    title: 'Fire detection for operational areas at El Plumerillo Airport',
    editorialScope: 'We installed fire detection in the car park and auxiliary buildings during the airport upgrade. A separate project covered airfield lighting and central maintenance.',
    editorialEvidence: [['3', 'control panels for the airfield lighting project']],
  },
  energia: {
    title: 'New distribution boards for the court’s IT circuits',
    editorialScope: 'We upgraded the distribution boards in Building II in San Martín, using IP65 main enclosures and auxiliary units.',
    editorialEvidence: [['8', 'distribution boards'], ['120', 'connection points per main enclosure']],
  },
  justicia: {
    title: 'User and document verification for the court portal',
    editorialScope: 'We integrated user validation, time-stamped document certification and an enquiry assistant connected to the court’s internal web services.',
  },
};
export function englishProjects(stories: Story[]) {
  return portadaCases(stories, 'nosotros').flatMap(work => {
    const translation = copy[work.key];
    if (!translation) return [];
    return [{
      ...work, ...translation, measure: undefined,
      links: work.links.map(link => ({
        href: link.href,
        label: work.key === 'aeropuerto' ? (link.href.endsWith('#archivo-10737') ? 'Airport upgrade (ES)' : 'Airfield lighting (ES)') : 'View project (ES)',
      })),
    }];
  });
}
