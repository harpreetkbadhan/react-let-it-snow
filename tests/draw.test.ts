import { afterEach, describe, expect, it, vi } from "vitest";
import { drawFlakes, drawPiles, getSprite } from "../src/engine/draw";
import { createFlake } from "../src/engine/flakes";
import { createPile, deposit } from "../src/engine/piles";
import { SnowEngine } from "../src/engine/engine";

/** A 2D context that records which methods were called. */
function fakeContext() {
  const calls: string[] = [];
  const gradient = { addColorStop: () => {} };
  const ctx = new Proxy({} as Record<string | symbol, unknown>, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (prop === "createRadialGradient") return () => gradient;
      return (..._args: unknown[]) => {
        calls.push(String(prop));
      };
    },
    set(target, prop, value) {
      target[prop] = value;
      return true;
    },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
}

describe("draw", () => {
  afterEach(() => vi.restoreAllMocks());

  it("builds a sprite per style and colour, and caches it", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      () => fakeContext().ctx as never,
    );
    for (const style of ["dot", "crystal", "sparkle"] as const) {
      const a = getSprite(style, "#abc");
      expect(a).toBeInstanceOf(HTMLCanvasElement);
      expect(getSprite(style, "#abc")).toBe(a);
    }
  });

  it("returns null when canvas is unavailable", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    expect(getSprite("dot", "#nocanvas")).toBeNull();
  });

  it("draws visible flakes, skipping faded ones, rotating non-dot styles", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      () => fakeContext().ctx as never,
    );
    const { ctx, calls } = fakeContext();
    const f = createFlake(100, 100, { radius: [2, 2], speed: [10, 10] }, () => 0.5, true);
    drawFlakes(ctx, [f, { ...f, opacity: 0 }], "crystal", ["#fff"], 2, 1);
    expect(calls.filter((c) => c === "drawImage")).toHaveLength(1);
    drawFlakes(ctx, [f], "dot", ["#fff"], 1, 1);
    expect(calls.filter((c) => c === "drawImage")).toHaveLength(2);
  });

  it("draws only visible piles", () => {
    const { ctx, calls } = fakeContext();
    const pile = deposit(createPile(null, 0, 100, 100, 10), 50, 5);
    drawPiles(ctx, [pile, { ...pile, visible: false }, createPile(null, 0, 100, 100, 10)], "#fff");
    expect(calls.filter((c) => c === "fill")).toHaveLength(1);
    expect(calls).toContain("quadraticCurveTo");
  });

  it("the engine renders frames through requestAnimationFrame", () => {
    const { ctx, calls } = fakeContext();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => ctx as never);
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => frames.push(cb));
    vi.stubGlobal("cancelAnimationFrame", () => {});
    const engine = new SnowEngine(document.createElement("canvas"), { count: 5 });
    engine.start();
    frames.shift()?.(16);
    frames.shift()?.(32);
    expect(calls).toContain("clearRect");
    expect(calls).toContain("drawImage");
    engine.dropPresent(100, 100);
    frames.shift()?.(48);
    const lastPile = calls.lastIndexOf("quadraticCurveTo");
    expect(calls.lastIndexOf("fillRect")).toBeGreaterThan(lastPile);
    engine.pause();
    window.dispatchEvent(new Event("resize"));
    window.dispatchEvent(new Event("scroll"));
    engine.setFlakeStyle("sparkle");
    engine.destroy();
    vi.unstubAllGlobals();
  });
});
