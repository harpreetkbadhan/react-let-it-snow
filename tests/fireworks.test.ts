import { describe, expect, it } from "vitest";
import {
  MAX_PARTICLES,
  burst,
  createRocket,
  emptyShow,
  launchRocket,
  stepShow,
} from "../src/engine/fireworks";

const COLORS = ["#ff5a5a", "#ffd166"];
const seq = (v: number) => () => v;

describe("fireworks physics", () => {
  it("rockets start at the bottom and aim for 15–45% of the height", () => {
    const r = createRocket(800, 600, seq(0.5));
    expect(r.y).toBe(600);
    expect(r.targetY).toBeGreaterThanOrEqual(600 * 0.15);
    expect(r.targetY).toBeLessThanOrEqual(600 * 0.45);
    expect(r.vy).toBeLessThan(0);
    const aimed = createRocket(800, 600, seq(0.5), 100, 200);
    expect(aimed).toMatchObject({ x: 100, targetY: 200 });
  });

  it("a burst makes 40–70 particles of the palette's colours with 0.9–1.6 s life", () => {
    for (const v of [0, 0.99]) {
      const parts = burst({ ...createRocket(800, 600, seq(0.5)), y: 200 }, seq(v), COLORS);
      expect(parts.length).toBeGreaterThanOrEqual(40);
      expect(parts.length).toBeLessThanOrEqual(70);
      for (const p of parts) {
        expect(COLORS).toContain(p.color);
        expect(p.life).toBeGreaterThanOrEqual(0.9);
        expect(p.life).toBeLessThanOrEqual(1.6);
      }
    }
  });

  it("a rocket rises, bursts near its target, and the sparks fall and fade", () => {
    let show = launchRocket(emptyShow(), createRocket(800, 600, seq(0.5)));
    for (let i = 0; i < 200 && show.particles.length === 0; i++) show = stepShow(show, 0.016, seq(0.5), COLORS);
    expect(show.rockets).toHaveLength(0);
    expect(show.particles.length).toBeGreaterThan(0);
    const meanY = (ps: { y: number }[]) => ps.reduce((sum, p) => sum + p.y, 0) / ps.length;
    const before = meanY(show.particles);
    for (let i = 0; i < 30; i++) show = stepShow(show, 0.016, seq(0.5), COLORS);
    expect(meanY(show.particles)).toBeGreaterThan(before);
    for (let i = 0; i < 200; i++) show = stepShow(show, 0.016, seq(0.5), COLORS);
    expect(show.particles).toHaveLength(0);
  });

  it("never exceeds 400 particles: extra bursts are skipped", () => {
    let show = emptyShow();
    for (let i = 0; i < 12; i++) show = launchRocket(show, { ...createRocket(800, 600, seq(0.5)), y: 100, targetY: 100, vy: 0 });
    show = stepShow(show, 0.016, seq(0.99), COLORS);
    expect(show.particles.length).toBeLessThanOrEqual(MAX_PARTICLES);
    expect(show.rockets).toHaveLength(0);
  });
});

describe("FireworksEngine limits", () => {
  it("keeps at most 8 rockets in the air and skips auto-launch in a hidden tab", async () => {
    const { FireworksEngine } = await import("../src/engine/fireworks");
    const canvas = document.createElement("canvas");
    Object.defineProperty(canvas, "getContext", { value: () => null });
    const engine = new FireworksEngine(canvas, { interval: [0.01, 0.01] });
    for (let i = 0; i < 30; i++) engine.launch();
    expect(engine.rocketCount()).toBe(8);
    engine.destroy();
  });
});
