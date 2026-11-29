export const shortCaseImageSizes = '(max-width: 600px) clamp(76px, 25vw, 130px), clamp(130px, 17vw, 240px)';

const landscapeCaseSize = '(max-width: 760px) and (max-height: 480px) and (orientation: landscape) min(34vw, 210px), ';

/** Match the archive card layouts used before and after client-side filtering. */
export function catalogImageSizes(highlights: boolean, first: boolean, resultCount: number) {
  if (highlights && first) return landscapeCaseSize + '(max-width: 600px) calc(100vw - 40px), (max-width: 900px) 54vw, min(43vw, 820px)';
  if (resultCount === 1) return landscapeCaseSize + '(max-width: 600px) calc(100vw - 76px), (max-width: 900px) 36vw, min(26vw, 430px)';
  if (resultCount === 2) return landscapeCaseSize + shortCaseImageSizes;
  const mobile = highlights ? '29vw' : 'clamp(76px, 25vw, 130px)';
  return landscapeCaseSize + `(max-width: 600px) ${mobile}, (max-width: 900px) 46vw, min(24vw, 340px)`;
}
