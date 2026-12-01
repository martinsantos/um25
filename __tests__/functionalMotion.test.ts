import { sceneViewport } from "../src/components/proto/motion-visibility";
import { initFunctionalScenes } from "../src/components/proto/functional-motion";
import { initFlowMotion } from "../src/components/proto/service-motion";

describe("functional scenes stay quiet outside the viewport", () => {
  let callback: IntersectionObserverCallback;
  let reducedListener: () => void;
  let preference: { matches: boolean; addEventListener: jest.Mock };
  let scene: HTMLElement;
  let stage: HTMLElement;
  const visibility = (ratio: number, height?: number, usableHeight?: number) =>
    callback(
      [
        {
          target: stage,
          isIntersecting: ratio > 0,
          intersectionRatio: ratio,
          boundingClientRect: height === undefined ? undefined : { height },
          rootBounds: usableHeight === undefined ? undefined : { height: usableHeight },
        } as IntersectionObserverEntry,
      ],
      {} as IntersectionObserver,
    );

  beforeEach(() => {
    jest.useFakeTimers();
    document.body.innerHTML =
      '<figure data-functional-scene="energy" data-state="complete"><div data-functional-stage></div></figure>';
    scene = document.querySelector("figure")!;
    stage = scene.firstElementChild as HTMLElement;
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false,
    });
    preference = {
      matches: false,
      addEventListener: jest.fn((_, listener) => {
        reducedListener = listener;
      }),
    };
    window.matchMedia = jest.fn(() => preference as unknown as MediaQueryList);
    window.IntersectionObserver = jest.fn(
      (cb: IntersectionObserverCallback) => {
        callback = cb;
        return { observe: jest.fn(), disconnect: jest.fn() };
      },
    ) as unknown as typeof IntersectionObserver;
    initFunctionalScenes(document);
  });
  afterEach(() => {
    window.dispatchEvent(new Event("pagehide"));
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it("starts only when enough of the scene is visible and stops immediately on exit", () => {
    visibility(0.3);
    expect(scene.dataset.state).toBe("complete");
    visibility(0.8);
    expect(scene.dataset.state).toBe("running");
    jest.advanceTimersByTime(1400);
    expect(scene.dataset.phase).toBe("1");
    visibility(0);
    expect(scene.dataset.state).toBe("complete");
    expect(jest.getTimerCount()).toBe(0);
  });
  it("waits for most of the usable window when the diagram is taller than the viewport", () => {
    visibility(0.20, 700, 198);
    expect(scene.dataset.state).toBe("complete");
    visibility(0.27, 700, 198);
    expect(scene.dataset.state).toBe("running");
    visibility(0.17, 700, 198);
    expect(scene.dataset.state).toBe("running");
    visibility(0.14, 700, 198);
    expect(scene.dataset.state).toBe("complete");
    expect(jest.getTimerCount()).toBe(0);
  });
  it("completes once and does not replay due to small threshold movements", () => {
    visibility(0.8);
    jest.advanceTimersByTime(4800);
    expect(scene.dataset.state).toBe("complete");
    visibility(0.5);
    visibility(0.8);
    expect(scene.dataset.state).toBe("complete");
    visibility(0);
    visibility(0.8);
    expect(scene.dataset.state).toBe("running");
  });
  it("keeps a running sequence across small scroll movements and restarts only when an interruption mattered", () => {
    visibility(0.8);
    jest.advanceTimersByTime(1400);
    visibility(0.49);
    expect(scene.dataset.state).toBe("running");
    expect(scene.dataset.phase).toBe("1");
    visibility(0.3);
    expect(scene.dataset.state).toBe("complete");
    expect(jest.getTimerCount()).toBe(0);
    visibility(0.8);
    expect(scene.dataset.state).toBe("running");
    expect(scene.dataset.phase).toBe("0");
  });
  it("stops behind the mobile navigation and resumes only if visible when it closes", () => {
    visibility(0.8);
    scene.setAttribute("inert", "");
    window.dispatchEvent(new Event("umsa:menu-visibility"));
    expect(scene.dataset.state).toBe("complete");
    expect(jest.getTimerCount()).toBe(0);
    visibility(0);
    scene.removeAttribute("inert");
    window.dispatchEvent(new Event("umsa:menu-visibility"));
    expect(scene.dataset.state).toBe("complete");
    visibility(0.8);
    expect(scene.dataset.state).toBe("running");
  });
  it("allows a longer scene while still stopping offscreen", () => {
    scene.dataset.duration = "7200";
    visibility(0.8);
    jest.advanceTimersByTime(4800);
    expect(scene.dataset.state).toBe("running");
    visibility(0);
    expect(scene.dataset.state).toBe("complete");
    expect(jest.getTimerCount()).toBe(0);
  });
  it("uses the static explanatory state when reduced motion is requested", () => {
    preference.matches = true;
    visibility(0.8);
    expect(scene.dataset.state).toBe("complete");
    expect(jest.getTimerCount()).toBe(0);
    preference.matches = false;
    reducedListener();
    expect(scene.dataset.state).toBe("running");
    preference.matches = true;
    reducedListener();
    expect(scene.dataset.state).toBe("complete");
    expect(jest.getTimerCount()).toBe(0);
  });
  it("cancels pending changes when hidden and restarts an interrupted sequence upon return", () => {
    visibility(0.8);
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    expect(scene.dataset.state).toBe("complete");
    expect(jest.getTimerCount()).toBe(0);
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    expect(scene.dataset.state).toBe("running");
    expect(scene.dataset.phase).toBe("0");
    jest.advanceTimersByTime(4800);
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
    Object.defineProperty(document, "hidden", { configurable: true, value: false });
    document.dispatchEvent(new Event("visibilitychange"));
    expect(scene.dataset.state).toBe("complete");
    expect(jest.getTimerCount()).toBe(0);
  });
});

describe("file-based scenes", () => {
  let callback: IntersectionObserverCallback;
  let diagrams: HTMLElement[];
  let frames: Element[];
  let reducedListener: () => void;
  const preference = { matches: false };
  const rect = (top: number) => ({ top, bottom: top + 180, left: 0, right: 300, width: 300, height: 180 }) as DOMRect;

  const report = (...ratios: number[]) => callback(ratios.map((ratio, index) => ({
    target: frames[index],
    isIntersecting: ratio > 0,
    intersectionRatio: ratio,
  } as IntersectionObserverEntry)), {} as IntersectionObserver);

  beforeEach(() => {
    document.body.innerHTML = ['primera', 'segunda'].map(name =>
      `<figure data-flow-gif="/${name}.gif"><div data-flow-art></div></figure>`
    ).join('');
    diagrams = [...document.querySelectorAll<HTMLElement>('[data-flow-gif]')];
    frames = diagrams.map(diagram => diagram.firstElementChild!);
    diagrams.forEach(diagram =>
      jest.spyOn(diagram, 'getClientRects').mockReturnValue([{ width: 300, height: 180 }] as unknown as DOMRectList)
    );
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    preference.matches = false;
    window.matchMedia = jest.fn(() => ({
      get matches() { return preference.matches; },
      addEventListener: jest.fn((_, listener) => { reducedListener = listener; }),
    }) as unknown as MediaQueryList);
    jest.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800);
    jest.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1200);
    frames.forEach(frame => jest.spyOn(frame, 'getBoundingClientRect').mockReturnValue(rect(200)));
    window.IntersectionObserver = jest.fn((cb: IntersectionObserverCallback) => {
      callback = cb;
      return { observe: jest.fn(), disconnect: jest.fn() };
    }) as unknown as typeof IntersectionObserver;
    initFlowMotion(document);
  });

  afterEach(() => {
    window.dispatchEvent(new Event('pagehide'));
    jest.restoreAllMocks();
  });

  it('does not load when motion is reenabled after scrolling beyond a stale observation', () => {
    preference.matches = true;
    report(0.8, 0);
    expect(frames[0]!.querySelector('img')).toBeNull();
    jest.spyOn(frames[0]!, 'getBoundingClientRect').mockReturnValue(rect(900));
    preference.matches = false;
    reducedListener();
    expect(frames[0]!.querySelector('img')).toBeNull();
    report(0, 0);
    jest.spyOn(frames[0]!, 'getBoundingClientRect').mockReturnValue(rect(200));
    report(0.8, 0);
    expect(frames[0]!.querySelector('img')).not.toBeNull();
  });

  it('keeps the same image across nearby scroll positions and removes it when mostly hidden', () => {
    report(0.8, 0);
    const first = frames[0]!.querySelector('img')!;
    first.dispatchEvent(new Event('load'));
    report(0.49, 0);
    expect(frames[0]!.querySelector('img')).toBe(first);
    expect(diagrams[0]!.hasAttribute('data-flow-running')).toBe(true);
    report(0.2, 0);
    expect(frames[0]!.querySelector('img')).toBeNull();
    expect(diagrams[0]!.hasAttribute('data-flow-running')).toBe(false);
  });

  it('removes the animated image when the mobile navigation covers the scene', () => {
    report(0.8, 0);
    const first = frames[0]!.querySelector('img')!;
    first.dispatchEvent(new Event('load'));
    diagrams[0]!.setAttribute('inert', '');
    window.dispatchEvent(new Event('umsa:menu-visibility'));
    expect(frames[0]!.querySelector('img')).toBeNull();
    expect(diagrams[0]!.hasAttribute('data-flow-running')).toBe(false);
    diagrams[0]!.removeAttribute('inert');
    window.dispatchEvent(new Event('umsa:menu-visibility'));
    expect(frames[0]!.querySelector('img')).not.toBeNull();
    expect(frames[0]!.querySelector('img')).not.toBe(first);
  });

  it('starts the next visible scene if the first image fails', () => {
    report(0.8, 0.8);
    frames[0]!.querySelector('img')!.dispatchEvent(new Event('error'));
    expect(frames[0]!.querySelector('img')).toBeNull();
    expect(diagrams[0]!.hasAttribute('data-flow-error')).toBe(true);
    expect(frames[1]!.querySelector('img')?.getAttribute('src')).toBe('/segunda.gif');
    report(0, 0);
    report(0.8, 0);
    frames[0]!.querySelector('img')!.dispatchEvent(new Event('load'));
    expect(diagrams[0]!.hasAttribute('data-flow-error')).toBe(false);
  });
});

describe("scene viewport", () => {
  it("excludes the navigation bars, handles breakpoint changes and detaches when cached", () => {
    document.body.innerHTML =
      '<header class="um-ops-header"></header><main></main><nav class="um-tabbar"></nav>';
    const target = document.querySelector("main")!;
    const header = document.querySelector("header")!;
    const tabs = document.querySelector("nav")!;
    let tabHeight = 59;
    Object.defineProperty(header, "offsetHeight", { value: 64 });
    Object.defineProperty(tabs, "offsetHeight", { get: () => tabHeight });
    const measurements: {
      callback: IntersectionObserverCallback;
      options: IntersectionObserverInit;
      observe: jest.Mock;
      disconnect: jest.Mock;
    }[] = [];
    const originalObserver = window.IntersectionObserver;
    window.IntersectionObserver = jest.fn((callback, options) => {
      const sample = { callback, options, observe: jest.fn(), disconnect: jest.fn() };
      measurements.push(sample);
      return sample;
    }) as unknown as typeof IntersectionObserver;
    const receive = jest.fn();
    const viewport = sceneViewport(document, [target], receive, [0, 0.25]);

    try {
      viewport.connect();
      expect(measurements[0]?.options.rootMargin).toBe("-64px 0px -59px 0px");
      expect(measurements[0]?.observe).toHaveBeenCalledWith(target);
      window.dispatchEvent(new Event("resize"));
      expect(measurements).toHaveLength(1);

      document.documentElement.classList.add("um-ops-menu-open");
      tabHeight = 0;
      window.dispatchEvent(new Event("resize"));
      expect(measurements).toHaveLength(1);
      document.documentElement.classList.remove("um-ops-menu-open");
      window.dispatchEvent(new Event("umsa:menu-visibility"));
      expect(measurements[1]?.options.rootMargin).toBe("-64px 0px 0px 0px");
      expect(measurements[0]?.disconnect).toHaveBeenCalledTimes(1);
      measurements[0]?.callback([], {} as IntersectionObserver);
      expect(receive).not.toHaveBeenCalled();
      measurements[1]?.callback([], {} as IntersectionObserver);
      expect(receive).toHaveBeenCalledTimes(1);
      viewport.disconnect();
      expect(measurements[1]?.disconnect).toHaveBeenCalledTimes(1);
      tabHeight = 59;
      window.dispatchEvent(new Event("resize"));
      expect(measurements).toHaveLength(2);
      viewport.connect();
      expect(measurements[2]?.options.rootMargin).toBe("-64px 0px -59px 0px");
    } finally {
      viewport.disconnect();
      document.documentElement.classList.remove("um-ops-menu-open");
      window.IntersectionObserver = originalObserver;
    }
  });
});
