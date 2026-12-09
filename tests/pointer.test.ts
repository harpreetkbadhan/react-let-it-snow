import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createFlake, stepFlake } from "../src/engine/flakes";
import { createPile, deposit } from "../src/engine/piles";
import { PointerTracker, pushFlake, sweepPile } from "../src/engine/pointer";
import { SnowEngine } from "../src/engine/engine";

const flakeAt = (x: number, y: number) => ({
  ...createFlake(400, 400, { radius: [2, 2], speed: [40, 40] }, () => 0.5, true),
  x,
  y,
});

describe("pushFlake", () => {
  const still = { x: 100, y: 100, vx: 0, vy: 0 };

  it("pushes nearby flakes away from the cursor", () => {
    const right = pushFlake(flakeAt(120, 100), still, 0.016, 100);
    const left = pushFlake(flakeAt(80, 100), still, 0.016, 100);
    expect(right.vx).toBeGreaterThan(0);
    expect(left.vx).toBeLessThan(0);
  });

  it("drags flakes along with a moving cursor", () => {
    const moving = { x: 100, y: 100, vx: 0, vy: -1500 };
    expect(pushFlake(flakeAt(100, 110), moving, 0.016, 100).vyKick).toBeLessThan(0);
  });

  it("ignores flakes outside the radius and leaves the original alone", () => {
    const f = flakeAt(300, 300);
    expect(pushFlake(f, still, 0.016, 100)).toBe(f);
    const g = flakeAt(110, 100);
    pushFlake(g, still, 0.016, 100);
    expect(g.vx).toBe(0);
  });

  it("caps the push speed", () => {
    const fast = { x: 100, y: 100, vx: 1e6, vy: 0 };
    expect(pushFlake(flakeAt(101, 100), fast, 1, 100).vx).toBeLessThanOrEqual(700);
  });
});

describe("stepFlake with push velocity", () => {
  it("moves by the push and lets it die away", () => {
    const f = { ...flakeAt(100, 100), vx: 300, swayAmp: 0 };
    const next = stepFlake(f, 0.1, 0, 400);
    expect(next.x).toBeGreaterThan(120);
    expect(next.vx).toBeLessThan(300);
  });
});

describe("sweepPile", () => {
  const full = () => {
    let p = createPile(null, 0, 200, 200, 10);
    for (let i = 0; i < 40; i++) p = deposit(p, 20 + i * 4, 10);
    return p;
  };

  it("clears snow under the cursor and reports how much", () => {
    const p = full();
    const { pile, removed } = sweepPile(p, 100, 195, 24);
    expect(pile.heights[25]).toBe(0);
    expect(removed).toBeGreaterThan(0);
    expect(p.heights[25]).toBeGreaterThan(0);
    expect(pile.heights[2]).toBe(p.heights[2]);
  });

  it("does nothing when the cursor is far above the snow", () => {
    const p = full();
    const res = sweepPile(p, 100, 100, 24);
    expect(res.pile).toBe(p);
    expect(res.removed).toBe(0);
  });

  it("does nothing beside the pile or on a hidden pile", () => {
    const p = full();
    expect(sweepPile(p, 500, 195, 24).removed).toBe(0);
    expect(sweepPile({ ...p, visible: false }, 100, 195, 24).removed).toBe(0);
  });
});

describe("PointerTracker", () => {
  it("tracks position, speed, and forgets when the cursor leaves", () => {
    const t = new PointerTracker();
    expect(t.get()).toBeNull();
    t.move(100, 100, 1000);
    t.move(110, 100, 1010);
    expect(t.get()?.vx).toBeGreaterThan(0);
    t.decay(1);
    expect(Math.abs(t.get()?.vx ?? 1)).toBeLessThan(1);
    t.leave();
    expect(t.get()).toBeNull();
  });
});

describe("SnowEngine with a cursor", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    Object.defineProperty(window, "innerWidth", { value: 400, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 400, configurable: true });
  });
  afterEach(() => vi.restoreAllMocks());

  const move = (x: number, y: number, t: number) => {
    const e = new Event("pointermove");
    Object.defineProperties(e, {
      clientX: { value: x },
      clientY: { value: y },
      timeStamp: { value: t },
    });
    window.dispatchEvent(e);
  };

  it("a moving cursor sweeps the ground snow and kicks up a puff", () => {
    const e = new SnowEngine(document.createElement("canvas"), { count: 300 });
    e.start();
    for (let i = 0; i < 400; i++) e.step(0.05);
    const ground = () => e.inspect().piles.find((p) => p.el === null);
    const before = ground()?.heights[50] ?? 0;
    expect(before).toBeGreaterThan(0);
    const flakesBefore = e.inspect().flakes.length;
    move(180, 395, 1000);
    move(220, 395, 1016);
    e.step(0.016);
    expect(ground()?.heights[50]).toBeLessThan(before * 0.1);
    expect(e.inspect().flakes.length).toBeGreaterThan(flakesBefore);
    e.destroy();
  });

  it("puffs never crowd out regular snowfall", () => {
    const e = new SnowEngine(document.createElement("canvas"), { count: 300 });
    e.start();
    for (let i = 0; i < 400; i++) e.step(0.05);
    for (let k = 0; k < 30; k++) {
      move(k * 13, 395, 1000 + k * 16);
      e.step(0.016);
    }
    const flakes = e.inspect().flakes;
    const puffs = flakes.filter((f) => f.puff).length;
    expect(puffs).toBeGreaterThan(0);
    expect(puffs).toBeLessThanOrEqual(90);
    expect(flakes.length - puffs).toBe(300);
    e.destroy();
  });

  it("a slow drag doesn't let a later flick clear the whole earlier path", () => {
    const e = new SnowEngine(document.createElement("canvas"), { count: 300 });
    e.start();
    for (let i = 0; i < 400; i++) e.step(0.05);
    const ground = () => e.inspect().piles.find((p) => p.el === null);
    const farLeft = ground()?.heights[10] ?? 0;
    // Slow drag far above the snow from x=40 to x=300.
    for (let k = 0; k <= 26; k++) {
      move(40 + k * 10, 100, 1000 + k * 100);
      e.step(0.1);
    }
    // Then a quick flick down onto the snow near x=300.
    move(300, 395, 4000);
    move(310, 395, 4016);
    e.step(0.016);
    expect(ground()?.heights[10]).toBeGreaterThanOrEqual(farLeft * 0.9);
    e.destroy();
  });

  it("interactive: false ignores the cursor", () => {
    const e = new SnowEngine(document.createElement("canvas"), { count: 300, interactive: false });
    e.start();
    for (let i = 0; i < 400; i++) e.step(0.05);
    const before = e.inspect().piles.find((p) => p.el === null)?.heights[50];
    move(180, 395, 1000);
    move(220, 395, 1016);
    e.step(0.016);
    expect(e.inspect().piles.find((p) => p.el === null)?.heights[50]).toBeGreaterThanOrEqual(before ?? 0);
    e.destroy();
  });

  it("extra puff flakes drain back to the set count", () => {
    const e = new SnowEngine(document.createElement("canvas"), { count: 300 });
    e.start();
    for (let i = 0; i < 400; i++) e.step(0.05);
    move(0, 395, 1000);
    move(400, 395, 1100);
    e.step(0.016);
    window.dispatchEvent(new Event("blur"));
    for (let i = 0; i < 400; i++) e.step(0.05);
    expect(e.inspect().flakes.length).toBe(300);
    e.destroy();
  });
});
