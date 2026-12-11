import { describe, expect, it } from "vitest";
import {
  FADE_SECONDS,
  MAX_PRESENTS,
  REST_SECONDS,
  TERMINAL_SPEED,
  addPresent,
  createPresent,
  isGone,
  presentAlpha,
  stepPresent,
} from "../src/engine/presents";

const rng = () => 0.5;
const flat = () => 500;

describe("presents", () => {
  it("start at the drop point with a size of 14–20 px", () => {
    const p = createPresent(100, 50, rng);
    expect(p).toMatchObject({ x: 100, y: 50, vy: 0, landed: false });
    expect(p.size).toBeGreaterThanOrEqual(14);
    expect(p.size).toBeLessThanOrEqual(20);
    expect(Math.abs(p.vx)).toBeLessThanOrEqual(60);
  });

  it("fall faster and faster up to terminal speed, without changing the original", () => {
    const p = createPresent(100, 0, rng);
    const a = stepPresent(p, 0.1, flat);
    expect(a.vy).toBeGreaterThan(0);
    expect(p.vy).toBe(0);
    let q = a;
    for (let i = 0; i < 4; i++) q = stepPresent(q, 0.05, () => 1e6);
    expect(q.vy).toBeLessThanOrEqual(TERMINAL_SPEED);
  });

  it("land on the snow surface and stop there", () => {
    let p = createPresent(100, 0, rng);
    for (let i = 0; i < 100 && !p.landed; i++) p = stepPresent(p, 0.05, flat);
    expect(p.landed).toBe(true);
    expect(p.y + p.size / 2).toBeCloseTo(500);
    const later = stepPresent(p, 0.5, flat);
    expect(later.y).toBe(p.y);
  });

  it("sink when the snow under them drops, but never rise with new snow", () => {
    let p = createPresent(100, 0, rng);
    for (let i = 0; i < 100 && !p.landed; i++) p = stepPresent(p, 0.05, flat);
    const lower = stepPresent(p, 0.05, () => 512);
    expect(lower.y + lower.size / 2).toBeCloseTo(512);
    expect(lower.age).toBeCloseTo(0.05);
    const higher = stepPresent(lower, 0.05, () => 480);
    expect(higher.y).toBe(lower.y);
  });

  it("stay for 8 s after landing, then fade over 1 s and go", () => {
    const landed = { ...createPresent(0, 0, rng), landed: true, age: 0 };
    expect(presentAlpha(landed)).toBe(1);
    expect(presentAlpha({ ...landed, age: REST_SECONDS + FADE_SECONDS / 2 })).toBeCloseTo(0.5);
    expect(isGone({ ...landed, age: REST_SECONDS })).toBe(false);
    expect(isGone({ ...landed, age: REST_SECONDS + FADE_SECONDS })).toBe(true);
  });

  it("keep at most 10, dropping the oldest", () => {
    let list = [] as ReturnType<typeof createPresent>[];
    for (let i = 0; i < 13; i++) list = addPresent(list, createPresent(i, 0, rng));
    expect(list).toHaveLength(MAX_PRESENTS);
    expect(list[0]?.x).toBe(3);
  });
});
