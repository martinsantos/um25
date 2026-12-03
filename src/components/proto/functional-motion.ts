import { pageMotionSuspended, sceneHasLeft, sceneInView, sceneViewport } from "./motion-visibility";

/** One meaningful sequence per visit to the scene; no work while hidden. */
export function initFunctionalScenes(root: Document) {
  const scenes = [
    ...root.querySelectorAll<HTMLElement>("[data-functional-scene]"),
  ].filter((scene) => !scene.hasAttribute("data-functional-ready"));
  if (!scenes.length || typeof IntersectionObserver === "undefined") return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const visible = new Set<HTMLElement>();
  const seen = new Set<HTMLElement>();
  const timers = new Map<HTMLElement, ReturnType<typeof setTimeout>[]>();

  function finish(scene: HTMLElement) {
    timers.get(scene)?.forEach(clearTimeout);
    timers.delete(scene);
    scene.dataset["state"] = "complete";
    scene.dataset["phase"] = "2";
  }
  function update() {
    const suspended = pageMotionSuspended(root, reduced);
    for (const scene of scenes) {
      if (!visible.has(scene) || suspended || scene.closest("[inert]")) {
        if (timers.has(scene)) seen.delete(scene);
        finish(scene);
        continue;
      }
      if (seen.has(scene)) continue;
      seen.add(scene);
      scene.dataset["state"] = "running";
      scene.dataset["phase"] = "0";
      const duration = Number(scene.dataset["duration"]) || 4800;
      timers.set(scene, [
        setTimeout(() => {
          scene.dataset["phase"] = "1";
        }, duration * 0.27),
        setTimeout(() => {
          scene.dataset["phase"] = "2";
        }, duration * 0.65),
        setTimeout(() => finish(scene), duration),
      ]);
    }
  }
  const stages = new Map<Element, HTMLElement>();
  for (const scene of scenes) {
    scene.setAttribute("data-functional-ready", "");
    const stage = scene.querySelector("[data-functional-stage]");
    if (stage) stages.set(stage, scene);
  }
  const observer = sceneViewport(
    root,
    stages.keys(),
    (entries) => {
      for (const entry of entries) {
        const scene = stages.get(entry.target);
        if (!scene) continue;
        if (sceneInView(entry, visible.has(scene))) visible.add(scene);
        else visible.delete(scene);
        if (sceneHasLeft(entry)) seen.delete(scene);
      }
      update();
    },
  );
  observer.connect();
  root.addEventListener("visibilitychange", update);
  window.addEventListener("umsa:menu-visibility", update);
  reduced.addEventListener("change", update);
  window.addEventListener("pagehide", () => {
    scenes.forEach(finish);
    visible.clear();
    seen.clear();
    observer.disconnect();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) observer.connect();
  });
}
