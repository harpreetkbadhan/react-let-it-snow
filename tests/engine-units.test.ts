import { describe, expect, it } from "vitest";
import { DEFAULT_OPTIONS, clamp, resolveOptions } from "../src/engine/defaults";
import { createFlake, isBelow, stepFlake } from "../src/engine/flakes";
import {
  capAt,
  columnAt,
  containsX,
  createPile,
  deposit,
  isEmpty,
  meltPile,
  placePile,
  surfaceAt,
} from "../src/engine/piles";

const seq = (...values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length] ?? 0;
};

describe("resolveOptions", () => {
  it("fills defaults and ignores undefined", () => {
    const o = resolveOptions({ count: undefined, color: "red" });
    expect(o.count).toBe(DEFAULT_OPTIONS.count);
    expect(o.color).toBe("red");
  });

  it("clamps count and stickiness and orders ranges", () => {
    const o = resolveOptions({ count: 99999, stickiness: 4, radius: [5, 1], speed: [90, 10] });
    expect(o.count).toBe(DEFAULT_OPTIONS.maxCount);
    expect(o.stickiness).toBe(1);
    expect(o.radius).toEqual([1, 5]);
    expect(o.speed).toEqual([10, 90]);
  });

  it("leaves the excavator off by default and keeps it when asked", () => {
    expect(DEFAULT_OPTIONS.digger).toBe(false);
    expect(resolveOptions({}).digger).toBe(false);
    expect(resolveOptions({ digger: true }).digger).toBe(true);
  });

  it("clamp treats NaN as min", () => {
    expect(clamp(Number.NaN, 2, 5)).toBe(2);
  });
});

describe("flakes", () => {
  const opts = { radius: [1, 3] as const, speed: [20, 60] as const };

  it("starts above the top unless asked to start anywhere", () => {
    expect(createFlake(100, 100, opts, seq(0.5)).y).toBeLessThan(0);
    expect(createFlake(100, 100, opts, seq(0.5), true).y).toBe(50);
  });

  it("keeps size and speed within range", () => {
    for (const v of [0, 0.3, 0.99]) {
      const f = createFlake(100, 100, opts, seq(v));
      expect(f.r).toBeGreaterThanOrEqual(1);
      expect(f.r).toBeLessThanOrEqual(3);
      expect(f.vy).toBeGreaterThanOrEqual(20);
      expect(f.vy).toBeLessThanOrEqual(60);
    }
  });

  it("handles equal min and max radius", () => {
    const f = createFlake(100, 100, { radius: [2, 2], speed: [10, 10] }, seq(0.5));
    expect(f.r).toBe(2);
    expect(f.vy).toBe(10);
  });

  it("falls and drifts with the wind without changing the original", () => {
    const f = createFlake(100, 100, opts, seq(0.5), true);
    const calm = stepFlake(f, 0.1, 0, 100);
    const windy = stepFlake(f, 0.1, 200, 100);
    expect(calm.y).toBeCloseTo(f.y + f.vy * 0.1);
    expect(windy.x).toBeGreaterThan(calm.x);
    expect(f.y).toBe(50);
  });

  it("wraps around the sides", () => {
    const f = { ...createFlake(100, 100, opts, seq(0.5)), x: 105, swayAmp: 0 };
    expect(stepFlake(f, 0.1, 500, 100).x).toBeLessThan(0);
    const g = { ...f, x: -5 };
    expect(stepFlake(g, 0.1, -500, 100).x).toBeGreaterThan(100);
  });

  it("isBelow is true once fully past the bottom", () => {
    const f = createFlake(100, 100, opts, seq(0.5));
    expect(isBelow({ ...f, y: 200 }, 100)).toBe(true);
    expect(isBelow({ ...f, y: 50 }, 100)).toBe(false);
  });
});

describe("piles", () => {
  it("maps x to a column within bounds", () => {
    const p = createPile(null, 10, 100, 100, 10);
    expect(columnAt(p, 10)).toBe(0);
    expect(columnAt(p, -50)).toBe(0);
    expect(columnAt(p, 9999)).toBe(p.heights.length - 1);
    expect(containsX(p, 50)).toBe(true);
    expect(containsX(p, 200)).toBe(false);
  });

  it("is thin at the ends and full in the middle", () => {
    const p = createPile(null, 0, 100, 200, 10);
    expect(capAt(p, 0)).toBe(0);
    expect(capAt(p, 25)).toBe(10);
  });

  it("deposit adds snow, spreads it, caps it, and returns a new pile", () => {
    const p = createPile(null, 0, 100, 200, 10);
    const q = deposit(p, 100, 4);
    expect(p.heights[25]).toBe(0);
    expect(q.heights[25]).toBe(4);
    expect(q.heights[24]).toBeCloseTo(3.4);
    expect(surfaceAt(q, 100)).toBe(96);
    let full = q;
    for (let i = 0; i < 20; i++) full = deposit(full, 100, 4);
    expect(full.heights[25]).toBe(10);
  });

  it("melts to empty", () => {
    let p = deposit(createPile(null, 0, 100, 200, 10), 100, 8);
    expect(isEmpty(p)).toBe(false);
    for (let i = 0; i < 100; i++) p = meltPile(p, 0.05);
    expect(isEmpty(p)).toBe(true);
  });

  it("placePile keeps snow when width changes", () => {
    const p = deposit(createPile(null, 0, 100, 200, 10), 100, 8);
    const wider = placePile(p, 5, 50, 400, false);
    expect(wider.heights.length).toBeGreaterThan(p.heights.length);
    expect(Math.max(...wider.heights)).toBeGreaterThan(0);
    expect(wider.visible).toBe(false);
    expect(placePile(p, 0, 0, 200, true).heights).toBe(p.heights);
  });
});
