const startRatio = 0.55;
const stopRatio = 0.35;
const resetRatio = 0.02;

export const sceneVisibilityThresholds = [0, resetRatio, stopRatio, startRatio];

type Visibility = Pick<IntersectionObserverEntry, "isIntersecting" | "intersectionRatio">;

/** Keep a scene playing across small scroll movements near the entry threshold. */
export function sceneInView(entry: Visibility, wasVisible: boolean) {
  return entry.isIntersecting && entry.intersectionRatio >= (wasVisible ? stopRatio : startRatio);
}

export function sceneHasLeft(entry: Visibility) {
  return !entry.isIntersecting || entry.intersectionRatio < resetRatio;
}
