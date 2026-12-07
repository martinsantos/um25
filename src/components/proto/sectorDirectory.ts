import { leadingSectorSystem, sectorDeclaredServices, sectorSystemTask } from '../../data/propuesta/sector-integration';
import { miningRadioHref, sectorSystemAnchor } from '../../data/propuesta/workScenes';
import { detailPhotographs } from '../../data/photography';
import { getSectorVisualSpec } from '../../data/sectorVisualSystem';
import { NAV_SECTORS } from '../../data/navigation';
import { catalogResultsHref, matchesCatalogSector } from './catalogFilters';
import { pageCaseCandidates, sectorReference } from './caseSelection';
import { directoryReference } from './casePresentation';
import { SECTOR_PHOTO, type Story } from './isoData';

export function sectorDirectory(stories: Story[]) {
  return NAV_SECTORS.map((sector) => {
    const members = stories.filter(story => matchesCatalogSector(story.sectorSlug, story.serviceCodes, sector.slug));
    const service = sector.slug === 'software' ? '104' : sector.slug === 'seguridad-electronica' ? '102' : undefined;
    const reference = sectorReference(sector.slug, pageCaseCandidates(members, sector.slug, service));
    const featured = leadingSectorSystem[sector.slug];
    const available = featured && (sectorDeclaredServices(sector.slug).includes(featured) || members.some(story => story.serviceCodes.includes(featured)));
    const task = available && sectorSystemTask(sector.slug, featured);
    const specialtyTask = service === '104' ? 'Seguir un trámite entre áreas' : service === '102' ? 'Reconstruir un ingreso con cámaras y registros' : undefined;
    const systemLink = task
      ? { label: task, href: `${sector.href}?sistema=${featured}#${sectorSystemAnchor(sector.slug, featured)}` }
      : undefined;
    const integration = sector.slug === 'bodegas'
      ? { label: 'Ver la detección en la nave', href: sector.href + '?zona=nave#integracion' }
      : systemLink;
    return {
      task: sector.slug === 'mineria' && task ? { title: task, href: miningRadioHref(true) } : undefined,
      serviceCode: service,
      slug: sector.slug,
      name: sector.name,
      reference: reference && directoryReference(reference),
      subject: sector.slug === 'bodegas' ? 'Atender el portón y detectar humo en la nave' : task || specialtyTask || sector.text,
      summary: getSectorVisualSpec(sector.slug)?.operatingNeed || sector.text,
      photo: detailPhotographs[sector.slug]?.src || SECTOR_PHOTO[sector.slug] || SECTOR_PHOTO.constructoras,
      href: sector.href,
      detailHref: integration?.href || sector.href + (service ? '#provision' : '#integracion'),
      detailLabel: integration?.label || (service ? 'Qué proveemos' : 'Ver integración'),
      archiveHref: catalogResultsHref({ sector: sector.slug }),
      count: members.length,
    };
  });
}
