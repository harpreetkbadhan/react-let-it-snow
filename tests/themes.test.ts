import { afterEach, describe, expect, it, vi } from "vitest";
import { DARK_BG_PALETTE } from "../src/engine/color";
import { drawFlakes, getSprite } from "../src/engine/draw";
import { SnowEngine } from "../src/engine/engine";
import { createFlake } from "../src/engine/flakes";
import { SNOW_THEMES, flakeColor, lookFor } from "../src/engine/themes";
import { resolveOptions } from "../src/engine/defaults";

/** A 2D context that keeps assigned properties and records drawImage's sprite. */
function recordingContext() {
  const sprites: unknown[] = [];
  const target: Record<string | symbol, unknown> = {};
  const ctx = new Proxy(target, {
    get(t, prop) {
      if (prop in t) return t[prop];
      if (prop === "createRadialGradient") return () => ({ addColorStop: () => {} });
      if (prop === "drawImage") return (img: unknown) => sprites.push(img);
      return () => {};
    },
    set(t, prop, value) {
      t[prop] = value;
      return true;
    },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, sprites, target };
}

describe("theme presets", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("offers icy, candy-cane and gold, each with flake colours, a pile colour and a shadow", () => {
    expect(Object.keys(SNOW_THEMES).sort()).toEqual(["candy-cane", "gold", "icy"]);
    for (const theme of Object.values(SNOW_THEMES)) {
      expect(theme.flakes.length).toBeGreaterThan(0);
      expect(theme.pile).toBeTruthy();
      expect(theme.pileShadow).toBeTruthy();
    }
  });

  it("defaults to the automatic look", () => {
    expect(resolveOptions().theme).toBe("auto");
  });

  it("resolves the look: explicit colour, then theme, then automatic", () => {
    const auto = () => DARK_BG_PALETTE;
    expect(lookFor("#123456", "gold", auto)).toEqual({ flakes: ["#123456"], pile: "#123456", pileShadow: DARK_BG_PALETTE.pileShadow });
    expect(lookFor("auto", "gold", auto)).toBe(SNOW_THEMES.gold);
    expect(lookFor("auto", "auto", auto)).toEqual({ flakes: [DARK_BG_PALETTE.flake], pile: DARK_BG_PALETTE.pile, pileShadow: DARK_BG_PALETTE.pileShadow });
  });

  it("treats an unknown name (even one on Object.prototype) as auto", () => {
    const auto = () => DARK_BG_PALETTE;
    for (const bad of ["toString", "constructor", "neon"]) {
      expect(lookFor("auto", bad as never, auto).pile).toBe(DARK_BG_PALETTE.pile);
    }
  });

  it("does not look at the page when a colour or theme is set", () => {
    const auto = vi.fn(() => DARK_BG_PALETTE);
    lookFor("#fff", "auto", auto);
    lookFor("auto", "icy", auto);
    expect(auto).not.toHaveBeenCalled();
  });

  it("gives each flake one colour from its tint, spread evenly", () => {
    const colors = ["#a", "#b"];
    expect(flakeColor(colors, 0)).toBe("#a");
    expect(flakeColor(colors, 0.49)).toBe("#a");
    expect(flakeColor(colors, 0.5)).toBe("#b");
    expect(flakeColor(colors, 0.999)).toBe("#b");
    expect(flakeColor(colors, 1)).toBe("#b");
  });

  it("new flakes get a tint between 0 and 1", () => {
    const f = createFlake(100, 100, { radius: [1, 2], speed: [10, 20] }, () => 0.3);
    expect(f.tint).toBeGreaterThanOrEqual(0);
    expect(f.tint).toBeLessThan(1);
  });

  it("drawFlakes draws each flake with its own colour's sprite", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => recordingContext().ctx as never);
    const { ctx, sprites } = recordingContext();
    const base = createFlake(100, 100, { radius: [2, 2], speed: [10, 10] }, () => 0.5, true);
    drawFlakes(ctx, [{ ...base, tint: 0.1 }, { ...base, tint: 0.9 }], "dot", ["#themeA", "#themeB"], 1, 1);
    expect(sprites).toHaveLength(2);
    expect(sprites).toContain(getSprite("dot", "#themeA"));
    expect(sprites).toContain(getSprite("dot", "#themeB"));
  });

  it("the engine paints piles in the theme's colour and follows a theme change", () => {
    const rec = recordingContext();
    const canvas = document.createElement("canvas");
    // Only the engine's canvas records; flake sprites get their own throwaway context.
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (this: HTMLCanvasElement) {
      return (this === canvas ? rec.ctx : recordingContext().ctx) as never;
    });
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => frames.push(cb));
    vi.stubGlobal("cancelAnimationFrame", () => {});
    const engine = new SnowEngine(canvas, { count: 5, theme: "gold" });
    engine.start();
    frames.shift()?.(16);
    expect(rec.target.fillStyle).toBe(SNOW_THEMES.gold.pile);
    engine.pause();
    engine.setOptions({ theme: "icy" });
    expect(rec.target.fillStyle).toBe(SNOW_THEMES.icy.pile);
    engine.setOptions({ color: "#010203" });
    expect(rec.target.fillStyle).toBe("#010203");
    engine.destroy();
  });
});
