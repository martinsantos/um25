import { pageMotionSuspended, sceneHasLeft, sceneInView, sceneViewport } from './motion-visibility';

/** GIFs are loaded only for the diagram the visitor can see. */
export function initFlowMotion(root: Document) {
  if (typeof IntersectionObserver === 'undefined') return;
  const frames = new Map<Element, HTMLElement>();
  root.querySelectorAll<HTMLElement>('[data-flow-gif]:not([data-flow-ready])').forEach(diagram => {
    const frame = diagram.querySelector('[data-flow-art]');
    if (frame) frames.set(frame, diagram);
  });
  const diagrams = [...frames.values()];
  if (!diagrams.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set<HTMLElement>();
  const attempted = new Set<HTMLElement>();
  type Playback = {
    diagram: HTMLElement;
    image: HTMLImageElement;
    request?: AbortController;
    objectUrl?: string;
  };
  const photos = new Map<HTMLElement, HTMLImageElement>();
  const staticPhotos = new WeakSet<HTMLImageElement>();
  const files = new Map<string, Blob>();
  const introMedia = new WeakMap<HTMLSourceElement, string>();
  let active: Playback | undefined;

  // A new image element can inherit a completed GIF's decoder from the browser
  // cache. Share the file bytes, but give each visible visit its own decoder.
  async function loadImage(run: Playback, source: string, frame: Element) {
    const photo = photos.get(run.diagram);
    if (photo?.decode) {
      try {
        await photo.decode();
      } catch {
        unavailable(run);
        return;
      }
      if (active !== run) return;
      if (!eligible(run.diagram)) {
        update();
        return;
      }
    }
    frame.append(run.image);
    if (typeof URL.createObjectURL !== 'function' || typeof fetch !== 'function' ||
        new URL(source, root.baseURI).origin !== window.location.origin) {
      run.image.src = source;
      return;
    }
    try {
      let file = files.get(source);
      if (!file) {
        run.request = new AbortController();
        const response = await fetch(source, { signal: run.request.signal });
        if (!response.ok) {
          unavailable(run);
          return;
        }
        file = await response.blob();
        if (active !== run) return;
        files.set(source, file);
      }
      run.objectUrl = URL.createObjectURL(file);
      run.image.src = run.objectUrl;
    } catch {
      if (active === run) run.image.src = source;
    }
  }

  function eligible(diagram: HTMLElement) {
    if (!visible.has(diagram) || pageMotionSuspended(root, reduced) ||
        diagram.closest("[inert]") ||
        diagram.closest('[data-flow-preview]')?.querySelector('.detalle-control:checked')) return false;

    const photo = photos.get(diagram);
    if (photo && (!photo.complete || !photo.naturalWidth || staticPhotos.has(photo))) return false;

    // Motion preferences and menu events can run before the next observer update.
    const frame = diagram.querySelector('[data-flow-art]');
    return frame !== null && observer.isOnScreen(frame);
  }

  function stop() {
    if (!active) return;
    active.diagram.removeAttribute('data-flow-running');
    active.image.remove();
    active.request?.abort();
    if (active.objectUrl) URL.revokeObjectURL(active.objectUrl);
    active = undefined;
  }

  function unavailable(run: Playback) {
    if (active !== run) return;
    run.diagram.setAttribute('data-flow-error', '');
    const intro = run.diagram.querySelector<HTMLSourceElement>('source[data-flow-intro]');
    if (intro && !introMedia.has(intro)) {
      introMedia.set(intro, intro.media);
      intro.media = 'not all';
    }
    stop();
    update();
  }

  function update() {
    if (active && !eligible(active.diagram)) {
      attempted.delete(active.diagram);
      stop();
    }
    if (active) return;
    const diagram = diagrams.find((element) => !attempted.has(element) && eligible(element));
    const frame = diagram?.querySelector('[data-flow-art]');
    const source = diagram?.getAttribute('data-flow-gif');
    if (!diagram || !frame || !source) return;

    attempted.add(diagram);
    const image = new Image(640, 142);
    const run: Playback = { diagram, image };
    active = run;
    image.className = 'flow-gif';
    image.alt = '';
    image.decoding = 'async';
    image.addEventListener('load', () => {
      if (active !== run) return;
      if (eligible(diagram)) {
        if (diagram.hasAttribute('data-flow-error')) {
          const intro = diagram.querySelector<HTMLSourceElement>('source[data-flow-intro]');
          const originalMedia = intro && introMedia.get(intro);
          if (intro && typeof originalMedia === 'string') {
            intro.media = originalMedia;
            introMedia.delete(intro);
          }
          diagram.removeAttribute('data-flow-error');
        }
        diagram.setAttribute('data-flow-running', '');
      } else update();
    }, { once: true });
    image.addEventListener('error', () => {
      if (active !== run) return;
      if (run.objectUrl) {
        // Keep ordinary image delivery available if a browser policy blocks blob URLs.
        URL.revokeObjectURL(run.objectUrl);
        run.objectUrl = undefined;
        image.src = source;
        return;
      }
      unavailable(run);
    });
    void loadImage(run, source, frame);
  }

  const observer = sceneViewport(root, frames.keys(), (entries) => {
    for (const entry of entries) {
      const diagram = frames.get(entry.target);
      if (!diagram) continue;
      if (sceneInView(entry, visible.has(diagram))) visible.add(diagram);
      else visible.delete(diagram);
      if (sceneHasLeft(entry)) attempted.delete(diagram);
    }
    update();
  });

  for (const [frame, diagram] of frames) {
    diagram.setAttribute('data-flow-ready', '');
    const photo = diagram.querySelector<HTMLImageElement>('img[data-flow-photo]');
    if (!photo) continue;
    photos.set(diagram, photo);
    const intro = diagram.querySelector<HTMLSourceElement>('source[data-flow-intro]');
    photo.addEventListener('load', () => observer.remeasure(frame));
    const photoFailed = () => {
      if (intro && intro.media !== 'not all' && window.matchMedia(intro.media).matches) {
        // Keep the composited still if the underlying photo cannot be displayed.
        staticPhotos.add(photo);
        intro.media = 'not all';
      }
      update();
    };
    photo.addEventListener('error', photoFailed);
    if (photo.currentSrc && photo.complete && !photo.naturalWidth) photoFailed();
  }
  observer.connect();
  root.addEventListener('change', (event) => {
    if (event.target instanceof HTMLInputElement && event.target.matches('.selector,.detalle-control')) update();
  });
  root.addEventListener('visibilitychange', update);
  window.addEventListener('umsa:menu-visibility', update);
  reduced.addEventListener('change', update);
  window.addEventListener('pagehide', () => {
    stop();
    visible.clear();
    attempted.clear();
    files.clear();
    observer.disconnect();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) observer.connect();
  });
}
