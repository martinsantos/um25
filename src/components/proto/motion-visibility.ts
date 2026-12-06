const startRatio = 0.55;
const stopRatio = 0.35;
const resetRatio = 0.02;

export function pageMotionSuspended(root: Document, reduced: MediaQueryList) {
  return root.hidden || reduced.matches ||
    root.querySelector('.indice-ficha[data-compact] .indice-toggle[aria-expanded="true"]') !== null;
}

export function sceneHeightCoverage(height: number, usableHeight: number) {
  return height > 0 && usableHeight > 0 ? Math.min(1, usableHeight / height) : 1;
}

export function sceneThresholds(coverage = 1): [number, number, number, number] {
  return [0, resetRatio, Math.min(stopRatio, coverage * 0.55), Math.min(startRatio, coverage * 0.8)];
}

type Visibility = Pick<IntersectionObserverEntry, "isIntersecting" | "intersectionRatio">;

/** Keep a scene playing across small scroll movements near the entry threshold. */
export function sceneInView(entry: IntersectionObserverEntry, wasVisible: boolean) {
  const coverage = sceneHeightCoverage(entry.boundingClientRect?.height ?? 0, entry.rootBounds?.height ?? 0);
  const [, , stop, start] = sceneThresholds(coverage);
  return entry.isIntersecting && entry.intersectionRatio >= (wasVisible ? stop : start);
}

export function sceneHasLeft(entry: Visibility) {
  return !entry.isIntersecting || entry.intersectionRatio < resetRatio;
}

/** Observe the content left visible between the sticky header and the mobile tab bar. */
export function sceneViewport(
  root: Document,
  targets: Iterable<Element>,
  onChange: (entries: IntersectionObserverEntry[]) => void,
  threshold?: number | number[],
) {
  const header = root.querySelector<HTMLElement>(".um-ops-header");
  const tabBar = root.querySelector<HTMLElement>(".um-tabbar");
  const elements = [...targets];
  let observer: IntersectionObserver | undefined;
  let observerOptions = "";

  const navInsets = () => ({
    top: header?.offsetHeight ?? 0,
    bottom: tabBar?.offsetHeight ?? 0,
  });

  function updateBounds() {
    // The open menu makes the page inert and temporarily removes the tab bar.
    if (observer && root.documentElement.classList.contains("um-ops-menu-open")) return;
    const { top, bottom } = navInsets();
    const rootMargin = `${-top}px 0px ${-bottom}px 0px`;
    const usableHeight = Math.max(0, root.documentElement.clientHeight - top - bottom);
    const thresholds = threshold ?? [...new Set(elements.flatMap((element) =>
      sceneThresholds(sceneHeightCoverage(element.getBoundingClientRect().height, usableHeight))
    ))];
    const options = `${rootMargin}|${thresholds}`;
    if (observer && options === observerOptions) return;
    observer?.disconnect();
    observerOptions = options;
    const current = new IntersectionObserver((entries) => {
      if (observer === current) onChange(entries);
    }, { rootMargin, threshold: thresholds });
    observer = current;
    for (const target of elements) current.observe(target);
  }

  const resizing = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(updateBounds);
  return {
    remeasure(target: Element) {
      // Loading can finish between scroll frames without crossing an observed threshold.
      observer?.unobserve(target);
      observer?.observe(target);
    },
    isOnScreen(target: Element) {
      const { top, bottom } = navInsets();
      const bounds = target.getBoundingClientRect();
      return bounds.width > 0 && bounds.height > 0 &&
        bounds.right > 0 && bounds.left < root.documentElement.clientWidth &&
        bounds.bottom > top && bounds.top < root.documentElement.clientHeight - bottom;
    },
    connect() {
      if (observer) return;
      updateBounds();
      if (header) resizing?.observe(header);
      if (tabBar) resizing?.observe(tabBar);
      if (threshold === undefined && resizing) {
        for (const target of elements) resizing.observe(target);
      }
      window.addEventListener("resize", updateBounds);
      window.addEventListener("umsa:menu-visibility", updateBounds);
    },
    disconnect() {
      observer?.disconnect();
      observer = undefined;
      resizing?.disconnect();
      window.removeEventListener("resize", updateBounds);
      window.removeEventListener("umsa:menu-visibility", updateBounds);
    },
  };
}
