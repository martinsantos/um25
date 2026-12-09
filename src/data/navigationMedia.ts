import { SOFTWARE_FILM } from './cine/scenes';
import { detailPhotographs } from './photography';
import { approvedServiceImages } from './approvedImageAssets';
import { photoThumbnail } from '../utils/responsivePhotos';

export const SERVICE_PHOTO: Record<string, string> = {
  '101': '/images/editorial/umsa-service-redes.webp',
  '102': approvedServiceImages['102'],
  '103': approvedServiceImages['103'],
  '104': `/cine/media/cine-${SOFTWARE_FILM}-poster.avif`,
  // 9/12/2026: la foto de stock (Pexels) se reemplaza por la imagen aprobada de una obra de soporte (UM-3249).
  '105': '/images/antecedentes/generated/lote_019/3249-editorial-20261104-principal.webp',
  '106': approvedServiceImages['106'],
  '107': approvedServiceImages['107'],
  '108': approvedServiceImages['108']
};
export const SECTOR_PHOTO: Record<string, string> = {
  software: `/cine/media/cine-${SOFTWARE_FILM}-poster.avif`,
  'seguridad-electronica': '/images/editorial/umsa-sector-seguridad-electronica.webp',
  bodegas: '/images/editorial/umsa-sector-bodegas.webp',
  aeropuertos: '/images/editorial/umsa-sector-aeropuertos.webp',
  salud: '/images/editorial/umsa-sector-salud.webp',
  'hoteleria-turismo': '/images/aprobadas-20261209/3396-1600.webp',
  'comercio-retail': '/images/aprobadas-20261209/3099-1600.webp',
  mineria: '/images/editorial/umsa-sector-mineria.webp',
  industria: '/images/editorial/umsa-sector-industria.webp',
  constructoras: '/images/editorial/umsa-sector-constructoras.webp',
  gobiernosectorpublico: '/images/editorial/umsa-sector-gobierno.webp',
  gobierno: '/images/editorial/umsa-sector-gobierno.webp'
};

function navigationThumbnails(photos: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(photos).map(([key, photo]) => [
    key, photoThumbnail(detailPhotographs[key]?.src || photo),
  ]));
}

export const SERVICE_NAV_MEDIA = navigationThumbnails(SERVICE_PHOTO);
export const SECTOR_NAV_MEDIA = navigationThumbnails(SECTOR_PHOTO);
