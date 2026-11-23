import { afterEach, expect, it, vi } from "vitest";
import { rooms } from "./definitions";
import { createScene } from "./scene";
import { createVisit } from "./session";

afterEach(() => vi.unstubAllGlobals());

it("cancels frames offscreen and in hidden tabs, resumes without a time jump, and cleans up", async () => {
  const callbacks = new Map<number, FrameRequestCallback>();
  let nextFrame = 0;
  let intersect: (visible: boolean) => void = () => {};
  const disconnect = vi.fn();
  const doc = Object.assign(new EventTarget(), { hidden: false });
  vi.stubGlobal("document", doc);
  vi.stubGlobal("window", {
    devicePixelRatio: 1,
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: (callback: FrameRequestCallback) => { callbacks.set(++nextFrame, callback); return nextFrame; },
    cancelAnimationFrame: (id: number) => callbacks.delete(id),
  });
  vi.stubGlobal("ResizeObserver", class {
    constructor(private callback: () => void) {}
    observe() { this.callback(); }
    disconnect = disconnect;
  });
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
      intersect = visible => callback([{ isIntersecting: visible }]);
    }
    observe() {}
    disconnect = disconnect;
  });
  vi.stubGlobal("Image", class {
    onload?: () => void;
    set src(_value: string) { queueMicrotask(() => this.onload?.()); }
  });
  const ctx = new Proxy({}, { get: () => () => {} });
  const canvas = Object.assign(new EventTarget(), {
    getContext: () => ctx, getBoundingClientRect: () => ({ width: 800, height: 500 }),
    dataset: {} as Record<string, string>, focus: () => {},
  });
  const player = createVisit().office;
  const ready = vi.fn();
  const controller = createScene({
    canvas: canvas as unknown as HTMLCanvasElement,
    prompt: { style: {} } as HTMLButtonElement,
    room: { ...rooms.office, objects: [] }, player,
    onReady: ready, onError: vi.fn(), onMove: vi.fn(), onNearby: vi.fn(), onActivate: vi.fn(),
  });
  await vi.waitFor(() => expect(ready).toHaveBeenCalledOnce());
  const tick = (time: number) => {
    const [id, callback] = [...callbacks][0]; callbacks.delete(id); callback(time);
  };
  expect(callbacks.size).toBe(0);
  intersect(true);
  expect(canvas.dataset.paused).toBe("false");
  expect(callbacks.size).toBe(1);
  tick(10);
  controller.walkTo(rooms.office.hotspots[0]);
  tick(50);
  const beforePause = { ...player.position };
  doc.hidden = true; doc.dispatchEvent(new Event("visibilitychange"));
  expect(callbacks.size).toBe(0);
  expect(canvas.dataset.paused).toBe("true");
  doc.hidden = false; doc.dispatchEvent(new Event("visibilitychange"));
  tick(20_000);
  expect(player.position).toEqual(beforePause);
  tick(20_040);
  expect(player.position).not.toEqual(beforePause);
  intersect(false);
  expect(callbacks.size).toBe(0);
  expect(canvas.dataset.paused).toBe("true");
  // Focus can remain on the room after scrolling down the homepage.
  const arrow = Object.assign(new Event("keydown", { cancelable: true }), { key: "ArrowDown" });
  canvas.dispatchEvent(arrow);
  expect(arrow.defaultPrevented).toBe(false);
  intersect(true);
  controller.destroy();
  expect(callbacks.size).toBe(0);
  expect(player.path).toEqual([]);
  expect(disconnect).toHaveBeenCalledTimes(2);
  doc.dispatchEvent(new Event("visibilitychange"));
  expect(callbacks.size).toBe(0);
});
