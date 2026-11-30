// An eager cover may have finished loading before this module runs.
for (const cover of document.querySelectorAll<HTMLImageElement>('img[data-blog-cover]')) {
  cover.addEventListener('error', () => { cover.hidden = true; });
  cover.addEventListener('load', () => { cover.hidden = false; });
  if (cover.complete && !cover.naturalWidth) cover.hidden = true;
}
