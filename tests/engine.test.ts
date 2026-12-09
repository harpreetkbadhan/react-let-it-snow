import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SnowEngine } from "../src/engine/engine";
import { FLAKE_STYLES } from "../src/engine/types";

function makeEngine(options = {}) {
  const canvas = document.createElement("canvas");
  let n = 0;
  const rng = () => ((n = (n * 9301 + 49297) % 233280) / 233280);
  const engine = new SnowEngine(canvas, { count: 50, ...options }, { rng });
  return engine;
}

function run(engine: SnowEngine, seconds: number) {
  for (let t = 0; t < seconds; t += 0.05) engine.step(0.05);
}

describe("SnowEngine", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    Object.defineProperty(window, "innerWidth", { value: 800, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 600, configurable: true });
  });
  afterEach(() => vi.restoreAllMocks());

  it("spawns the requested flakes on start", () => {
    const e = makeEngine();
    e.start();
    expect(e.inspect().flakes).toHaveLength(50);
    e.destroy();
  });

  it("piles snow on the ground over time", () => {
    const e = makeEngine();
    e.start();
    run(e, 15);
    const ground = e.inspect().piles[e.inspect().piles.length - 1];
    expect(ground?.el).toBeNull();
    expect(Math.max(...(ground?.heights ?? [0]))).toBeGreaterThan(0);
    e.destroy();
  });

  it("piles snow on [data-snow-pile] elements", () => {
    const card = document.createElement("div");
    card.setAttribute("data-snow-pile", "");
    document.body.appendChild(card);
    vi.spyOn(card, "getBoundingClientRect").mockReturnValue({
      left: 0, top: 300, width: 800, height: 100, right: 800, bottom: 400, x: 0, y: 300, toJSON: () => ({}),
    });
    const e = makeEngine({ stickiness: 1, count: 200 });
    e.start();
    run(e, 10);
    const pile = e.inspect().piles.find((p) => p.el === card);
    expect(pile && Math.max(...pile.heights)).toBeGreaterThan(0);
    e.destroy();
    card.remove();
  });

  it("pause, resume and toggle update state and notify", () => {
    const e = makeEngine();
    const seen: boolean[] = [];
    e.subscribe((s) => seen.push(s.paused));
    e.start();
    e.pause();
    e.pause();
    e.toggle();
    e.resume();
    expect(seen).toEqual([true, false]);
    e.destroy();
  });

  it("a gust pushes the wind, then dies away", () => {
    const e = makeEngine();
    e.start();
    e.gust(300);
    run(e, 0.5);
    expect(e.inspect().wind).toBeGreaterThan(100);
    run(e, 8);
    expect(Math.abs(e.inspect().wind)).toBeLessThan(5);
    e.gust();
    run(e, 0.5);
    expect(Math.abs(e.inspect().wind)).toBeGreaterThan(50);
    e.destroy();
  });

  it("moreSnow adds flakes, capped at maxCount", () => {
    const e = makeEngine({ maxCount: 100 });
    e.start();
    e.moreSnow();
    expect(e.getState().count).toBe(90);
    e.moreSnow(500);
    expect(e.getState().count).toBe(100);
    e.step(0.016);
    expect(e.inspect().flakes).toHaveLength(100);
    e.destroy();
  });

  it("cycles through every flake style", () => {
    const e = makeEngine();
    e.start();
    const seen = FLAKE_STYLES.map(() => e.cycleFlakeStyle());
    expect(new Set(seen).size).toBe(FLAKE_STYLES.length);
    expect(e.getState().flakeStyle).toBe("dot");
    e.destroy();
  });

  it("melt clears flakes and piles; restart brings snow back", () => {
    const e = makeEngine();
    e.start();
    run(e, 10);
    e.melt();
    expect(e.getState().melting).toBe(true);
    run(e, 10);
    const after = e.inspect();
    expect(after.flakes).toHaveLength(0);
    expect(after.piles.every((p) => p.heights.every((h) => h === 0))).toBe(true);
    e.restart();
    expect(e.getState().melting).toBe(false);
    expect(e.inspect().flakes).toHaveLength(50);
    expect(e.inspect().fade).toBe(1);
    e.destroy();
  });

  it("setOptions updates count, style and ground", () => {
    const e = makeEngine();
    e.start();
    e.setOptions({ count: 10, flakeStyle: "crystal", ground: false });
    expect(e.getState()).toMatchObject({ count: 10, flakeStyle: "crystal" });
    e.step(0.016);
    expect(e.inspect().flakes).toHaveLength(10);
    expect(e.inspect().piles.some((p) => p.el === null)).toBe(false);
    e.destroy();
  });

  it("does nothing after destroy", () => {
    const e = makeEngine();
    e.destroy();
    e.start();
    expect(e.inspect().flakes).toHaveLength(0);
  });

  it("runs inside a container", () => {
    const box = document.createElement("div");
    document.body.appendChild(box);
    const e = new SnowEngine(document.createElement("canvas"), { count: 5 }, { container: box });
    e.start();
    e.step(0.016);
    expect(e.inspect().flakes).toHaveLength(5);
    e.destroy();
    box.remove();
  });
});

describe("SnowEngine review fixes", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });
  afterEach(() => vi.restoreAllMocks());

  it("start() twice does not double the flakes or listeners", () => {
    const add = vi.spyOn(window, "addEventListener");
    const e = makeEngine();
    e.start();
    const calls = add.mock.calls.length;
    e.start();
    expect(add.mock.calls.length).toBe(calls);
    expect(e.inspect().flakes).toHaveLength(50);
    e.destroy();
  });

  it("a big count increase arrives spread out, not as one sheet", () => {
    const e = makeEngine({ count: 0 });
    e.start();
    e.setOptions({ count: 200 });
    e.step(0.016);
    const ys = e.inspect().flakes.map((f) => f.y);
    expect(Math.min(...ys)).toBeLessThan(-100);
    e.destroy();
  });
});

describe("groundSurfaceAt", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    Object.defineProperty(window, "innerWidth", { value: 800, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 600, configurable: true });
  });
  afterEach(() => vi.restoreAllMocks());

  it("is the bottom edge without ground snow", () => {
    const e = makeEngine({ ground: false });
    e.start();
    e.step(0.016);
    expect(e.groundSurfaceAt(400)).toBe(600);
    e.destroy();
  });

  it("rises as ground snow piles up", () => {
    const e = makeEngine({ count: 300 });
    e.start();
    for (let i = 0; i < 300; i++) e.step(0.05);
    expect(e.groundSurfaceAt(400)).toBeLessThan(600);
    expect(e.groundSurfaceAt(400)).toBeGreaterThanOrEqual(600 - 22);
    e.destroy();
  });
});

describe("dropPresent", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    Object.defineProperty(window, "innerWidth", { value: 800, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 600, configurable: true });
  });
  afterEach(() => vi.restoreAllMocks());

  it("drops a present that lands on the ground snow", () => {
    const e = makeEngine();
    e.start();
    e.dropPresent(400, 100);
    expect(e.inspect().presents).toHaveLength(1);
    for (let i = 0; i < 40; i++) e.step(0.05);
    const p = e.inspect().presents[0];
    expect(p?.landed).toBe(true);
    expect((p?.y ?? 0) + (p?.size ?? 0) / 2).toBeCloseTo(e.groundSurfaceAt(p?.x ?? 0), 0);
    e.destroy();
  });

  it("none while melting; restart clears them; they disappear after resting", () => {
    const e = makeEngine();
    e.start();
    e.dropPresent(400, 100);
    e.restart();
    expect(e.inspect().presents).toHaveLength(0);
    e.melt();
    e.dropPresent(400, 100);
    expect(e.inspect().presents).toHaveLength(0);
    e.restart();
    e.dropPresent(400, 100);
    for (let i = 0; i < 260; i++) e.step(0.05);
    expect(e.inspect().presents).toHaveLength(0);
    e.destroy();
  });
});

describe("review fixes (002)", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });
  afterEach(() => vi.restoreAllMocks());

  it("no present while paused (it would hang mid-air)", () => {
    const e = makeEngine();
    e.start();
    e.pause();
    e.dropPresent(100, 100);
    expect(e.inspect().presents).toHaveLength(0);
    e.destroy();
  });
});
