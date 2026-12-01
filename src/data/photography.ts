/** Real photographic sources, separate from the explanatory drawings and films. */
import manifest from './photography-manifest.json';
export type Photograph = {
  src: string; source: string; title: string; author: string; license: string;
  licenseUrl: string; sha1: string; sha256: string; width: number; height: number;
  uploaded: string; context: string;
};
const photos = manifest.photos as Record<string, Photograph>;
const cases = manifest.cases as Record<string, string>;
const services = manifest.services as Record<string, string>;
export const PHOTOGRAPHS = photos;
export const detailPhotographs: Partial<Record<string, Pick<Photograph, "src" | "title"> & { wide?: boolean }>> = {
  '102': photos['9ccbea1245af9088fa45'],
  '108': photos['b0fa37381aa35ca4003b'],
  '106': { src: '/images/portadas-20261201/consultoria-1404.webp', title: 'Relevamiento de instalaciones sobre planos de proyecto' },
  constructoras: { src: '/images/portadas-20261201/constructoras-1404.webp', title: 'Canalización y bandejas portacables en una obra en construcción' },
  salud: { src: '/images/portadas-20261201/salud-1404.webp', title: 'Infraestructura de comunicaciones en un entorno hospitalario' },
  gobiernosectorpublico: { src: '/images/portadas-20261201/gobierno-1280.webp', title: 'Consulta de un trámite digital en un puesto de atención pública', wide: true },
};
export const photographForCase = (id: number | string) => {
  const key = cases[String(id)];
  return key ? photos[key] : undefined;
};
export const casePhotograph = (id: number | string) => photographForCase(id)?.src || '';
export const servicePhotograph = (id: number | string) => {
  const key = services[String(id)];
  return key ? photos[key]?.src || '' : '';
};

/** Ancho real del archivo descargado por el navegador. */
const widths = new Map(Object.values(manifest.photos).map(p => [p.src, p.publicWidth]));
export const photoWidth = (src: string) => widths.get(src) || 1200;
