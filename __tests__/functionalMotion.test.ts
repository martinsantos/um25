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
  it("stops during section selection and respects reduced motion when the index closes", () => {
    document.body.insertAdjacentHTML("afterbegin",
      '<nav class="indice-ficha" data-compact><button class="indice-toggle" aria-expanded="false"></button></nav>');
    const toggle = document.querySelector(".indice-toggle")!;
    visibility(0.8);
    toggle.setAttribute("aria-expanded", "true");
    window.dispatchEvent(new Event("umsa:menu-visibility"));
    expect(scene.dataset.state).toBe("complete");
    expect(jest.getTimerCount()).toBe(0);
    preference.matches = true;
    toggle.setAttribute("aria-expanded", "false");
    window.dispatchEvent(new Event("umsa:menu-visibility"));
    expect(jest.getTimerCount()).toBe(0);
    preference.matches = false;
    reducedListener();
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

  it('waits for the responsive photo to decode and rechecks visibility before starting its overlay', async () => {
    const diagram = document.createElement('figure');
    diagram.dataset.flowGif = '/overlay.gif';
    diagram.innerHTML = '<div data-flow-art><img data-flow-photo /></div>';
    document.body.append(diagram);
    const frame = diagram.firstElementChild!;
    const photo = frame.querySelector('img')!;
    let finish!: () => void;
    const pending = new Promise<void>(resolve => { finish = resolve; });
    Object.defineProperties(photo, {
      currentSrc: { value: 'https://example.test/photo.webp' },
      complete: { value: true },
      naturalWidth: { value: 540 },
      decode: { value: () => pending },
    });
    jest.spyOn(frame, 'getBoundingClientRect').mockReturnValue(rect(200));
    const observe = jest.fn(), unobserve = jest.fn();
    window.IntersectionObserver = jest.fn((cb: IntersectionObserverCallback) => {
      callback = cb;
      return { observe, unobserve, disconnect: jest.fn() };
    }) as unknown as typeof IntersectionObserver;
    initFlowMotion(document);
    photo.dispatchEvent(new Event('load'));
    expect(unobserve).toHaveBeenCalledWith(frame);
    expect(observe).toHaveBeenLastCalledWith(frame);
    const reportPhoto = (ratio: number) => callback([{
      target: frame, isIntersecting: ratio > 0, intersectionRatio: ratio,
    } as IntersectionObserverEntry], {} as IntersectionObserver);

    reportPhoto(0.8);
    expect(frame.querySelector('.flow-gif')).toBeNull();
    reportPhoto(0);
    finish();
    await pending;
    expect(frame.querySelector('.flow-gif')).toBeNull();
    reportPhoto(0.8);
    await pending;
    expect(frame.querySelector('.flow-gif')).not.toBeNull();
  });

  it('plays a GIF filling a short viewport and stops when most of the usable area is empty', () => {
    const notify = (ratio: number) => callback([{
      target: frames[0],
      isIntersecting: true,
      intersectionRatio: ratio,
      boundingClientRect: { height: 640 },
      rootBounds: { height: 300 },
    } as IntersectionObserverEntry], {} as IntersectionObserver);
    notify(0.2);
    expect(frames[0]!.querySelector('img')).toBeNull();
    notify(0.45);
    expect(frames[0]!.querySelector('img')).not.toBeNull();
    notify(0.18);
    expect(frames[0]!.querySelector('img')).toBeNull();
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

  describe('when the browser caches the decoded last frame', () => {
    const originalFetch = Object.getOwnPropertyDescriptor(globalThis, 'fetch');
    const originalCreate = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
    const originalRevoke = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');
    const fetchFile = jest.fn();
    const create = jest.fn();
    const revoke = jest.fn();
    const file = new Blob(['GIF89a'], { type: 'image/gif' });

    beforeEach(() => {
      fetchFile.mockReset().mockResolvedValue({ ok: true, blob: async () => file });
      create.mockReset().mockReturnValueOnce('blob:visit-one').mockReturnValueOnce('blob:visit-two');
      revoke.mockClear();
      Object.defineProperty(globalThis, 'fetch', { configurable: true, value: fetchFile });
      Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: create });
      Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revoke });
    });

    afterEach(() => {
      report(0, 0);
      for (const [target, property, descriptor] of [
        [globalThis, 'fetch', originalFetch], [URL, 'createObjectURL', originalCreate],
        [URL, 'revokeObjectURL', originalRevoke],
      ] as const) {
        if (descriptor) Object.defineProperty(target, property, descriptor);
        else Reflect.deleteProperty(target, property);
      }
    });

    it('starts at frame one on each visit using the same downloaded file', async () => {
      report(0.8, 0);
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(frames[0]!.querySelector('img')?.src).toBe('blob:visit-one');
      report(0, 0);
      expect(revoke).toHaveBeenCalledWith('blob:visit-one');
      report(0.8, 0);
      expect(frames[0]!.querySelector('img')?.src).toBe('blob:visit-two');
      expect(fetchFile).toHaveBeenCalledTimes(1);
      expect(create).toHaveBeenNthCalledWith(2, file);
      report(0, 0);
      expect(revoke).toHaveBeenCalledWith('blob:visit-two');
    });

    it('ignores a late response from a scene that left the viewport', async () => {
      let release!: (response: { ok: boolean; blob: () => Promise<Blob> }) => void;
      fetchFile.mockReturnValueOnce(new Promise(resolve => { release = resolve; }));
      report(0.8, 0);
      const signal = fetchFile.mock.calls[0]![1].signal;
      report(0, 0);
      expect(signal.aborted).toBe(true);
      release({ ok: true, blob: async () => file });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(create).not.toHaveBeenCalled();
      expect(frames[0]!.querySelector('img')).toBeNull();
    });

    it('keeps the static image when the server cannot deliver the GIF', async () => {
      fetchFile.mockResolvedValueOnce({ ok: false });
      report(0.8, 0);
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(diagrams[0]!.hasAttribute('data-flow-error')).toBe(true);
      expect(frames[0]!.querySelector('img')).toBeNull();
      expect(fetchFile).toHaveBeenCalledTimes(1);
    });
  });

  it('starts the next visible scene if the first image fails', () => {
    const intro = document.createElement('source');
    intro.dataset.flowIntro = '';
    intro.media = '(prefers-reduced-motion: no-preference)';
    frames[0]!.prepend(intro);
    report(0.8, 0.8);
    frames[0]!.querySelector('img')!.dispatchEvent(new Event('error'));
    expect(frames[0]!.querySelector('img')).toBeNull();
    expect(diagrams[0]!.hasAttribute('data-flow-error')).toBe(true);
    expect(intro.media).toBe('not all');
    expect(frames[1]!.querySelector('img')?.getAttribute('src')).toBe('/segunda.gif');
    report(0, 0);
    report(0.8, 0);
    frames[0]!.querySelector('img')!.dispatchEvent(new Event('load'));
    expect(diagrams[0]!.hasAttribute('data-flow-error')).toBe(false);
    expect(intro.media).toBe('(prefers-reduced-motion: no-preference)');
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
