import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SNOWMAN_DEFAULT_HEIGHT, snowmanRect } from "../src/engine/snowman";
import { SnowEngine } from "../src/engine/engine";

describe("snowmanRect", () => {
  it("stands on the bottom edge, 24 px in from the chosen corner", () => {
    const left = snowmanRect(1000, 700, {});
    expect(left).toMatchObject({ x: 24, h: SNOWMAN_DEFAULT_HEIGHT, y: 700 - SNOWMAN_DEFAULT_HEIGHT });
    const right = snowmanRect(1000, 700, { corner: "bottom-right", height: 80 });
    expect(right?.h).toBe(80);
    expect((right?.x ?? 0) + (right?.w ?? 0)).toBe(1000 - 24);
  });

  it("is hidden on screens narrower than 480 px", () => {
    expect(snowmanRect(479, 700, {})).toBeNull();
  });
});

describe("snowman in the engine", () => {
  function fakeContext() {
    const calls: string[] = [];
    const ctx = new Proxy({} as Record<string | symbol, unknown>, {
      get(t, p) {
        if (p in t) return t[p];
        if (p === "createRadialGradient" || p === "createLinearGradient") return () => ({ addColorStop: () => {} });
        return () => calls.push(String(p));
      },
      set(t, p, v) {
        t[p] = v;
        return true;
      },
    });
    return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
  }

  beforeEach(() => {
    Object.defineProperty(window, "innerWidth", { value: 1000, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 700, configurable: true });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function run(options: object) {
    const { ctx, calls } = fakeContext();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => ctx as never);
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => frames.push(cb));
    vi.stubGlobal("cancelAnimationFrame", () => {});
    const e = new SnowEngine(document.createElement("canvas"), { count: 300, ...options });
    e.start();
    for (let i = 0; i < 300; i++) e.step(0.05);
    calls.length = 0;
    frames.shift()?.(16);
    e.destroy();
    return calls;
  }

  it("is drawn before the ground snow, so the snow covers him", () => {
    const calls = run({ snowman: {} });
    const firstArc = calls.indexOf("arc");
    const firstPile = calls.indexOf("quadraticCurveTo");
    expect(firstArc).toBeGreaterThan(-1);
    expect(firstPile).toBeGreaterThan(-1);
    expect(firstArc).toBeLessThan(firstPile);
  });

  it("is off by default", () => {
    expect(run({})).not.toContain("arc");
  });
});
