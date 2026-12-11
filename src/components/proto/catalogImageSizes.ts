export const shortCaseImageSizes = '(max-width: 600px) clamp(76px, 25vw, 130px), clamp(130px, 17vw, 240px)';

const landscapeCaseSize = '(max-width: 960px) and (max-height: 480px) and (orientation: landscape) min(34vw, 210px), ';

/** Match the archive card layouts used before and after client-side filtering. */
export function catalogImageSizes(highlights: boolean, first: boolean, resultCount: number) {
  if (highlights && first) return landscapeCaseSize + '(max-width: 600px) calc(100vw - 40px), (max-width: 900px) 54vw, min(43vw, 820px)';
  if (resultCount === 1) return landscapeCaseSize + '(max-width: 600px) calc(100vw - 40px), min(34vw, 480px)';
  if (resultCount === 2) return landscapeCaseSize + shortCaseImageSizes;
  // Grilla del archivo (12/2026): una columna a todo el ancho en celular y dos columnas en escritorio.
  return landscapeCaseSize + '(max-width: 600px) calc(100vw - 40px), (max-width: 900px) 46vw, min(33vw, 470px)';
}
