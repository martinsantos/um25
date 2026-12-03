import { approvedImageVariants } from '../data/approvedImageAssets';
import { photoWidth } from '../data/photography';

/** Las variantes de ancho de una foto según su familia: de antecedente (1600 → 960 → 480) o editorial (1672 → 960 → 480, y AVIF a 960 y 1672 para la apertura). Sin familia, las tres son la misma y el ancho es 0. */
export const variantes = (image: string) => {
  if (approvedImageVariants[image]) return approvedImageVariants[image];
  if (/^\/images\/antecedentes\/generated\/.+-principal\.webp$/.test(image)) return { w480: image.replace(/-principal\.webp$/, '-principal-480.webp'), w960: image.replace(/-principal\.webp$/, '-principal-960.webp'), full: image, ancho: image.endsWith('-editorial-20261104-principal.webp') ? 1536 : 1600, avif: '' };
  if (image === '/images/software-comunidades/comunidad-rosario.jpg') return { w480: image.replace('.jpg', '-480.webp'), w960: image.replace('.jpg', '-960.webp'), full: image, ancho: 1800, avif: '' };
  if (/^\/images\/photography\/[a-f0-9]+\.webp$/.test(image)) return { w480: image.replace(/\.webp$/, '-480.webp'), w960: image.replace(/\.webp$/, '-960.webp'), full: image, ancho: photoWidth(image), avif: '' };
  if (/^\/images\/editorial\/umsa-[a-z0-9-]+\.webp$/.test(image) && !/-(480|960)\.webp$/.test(image)) return { w480: image.replace(/\.webp$/, '-480.webp'), w960: image.replace(/\.webp$/, '-960.webp'), full: image, ancho: 1672, avif: `${image.replace(/\.webp$/, '-960.avif')} 960w, ${image.replace(/\.webp$/, '.avif')} 1672w` };
  return { w480: image, w960: image, full: image, ancho: 0, avif: '' };
};

const coverPattern = /^(\/images\/portadas-20261201\/[a-z]+)-(1404|1280)\.webp$/;

export function photoThumbnail(image: string) {
  const cover = image.match(coverPattern);
  return cover ? cover[1] + '-320.webp' : variantes(image).w480;
}

/** El srcset de una foto con variantes, o nada. */
export const srcsetDe = (image: string) => {
  const portada = image.match(coverPattern);
  if (portada) {
    const small = portada[2] === '1280' ? 640 : 720;
    return `${portada[1]}-320.webp 320w, ${portada[1]}-${small}.webp ${small}w, ${image} ${portada[2]}w`;
  }
  const v = variantes(image); return v.ancho ? `${v.w480} 480w, ${v.w960} 960w, ${v.full} ${v.ancho}w` : undefined; };
