import { describe, expect, it } from "vitest";
import {
  DARK_BG_PALETTE,
  LIGHT_BG_PALETTE,
  backgroundsFrom,
  fixedPalette,
  luminance,
  paletteAtPoints,
  paletteFor,
  parseRgb,
} from "../src/engine/color";

describe("snow colour", () => {
  it("parses rgb and rgba forms", () => {
    expect(parseRgb("rgb(10, 20, 30)")).toEqual([10, 20, 30, 1]);
    expect(parseRgb("rgba(10, 20, 30, 0.5)")).toEqual([10, 20, 30, 0.5]);
    expect(parseRgb("rgb(10 20 30 / 40%)")).toEqual([10, 20, 30, 0.4]);
    expect(parseRgb("transparent")).toBeNull();
  });

  it("luminance runs from black to white", () => {
    expect(luminance(0, 0, 0)).toBe(0);
    expect(luminance(255, 255, 255)).toBeCloseTo(1);
  });

  it("uses icy snow on light pages and white snow on dark pages", () => {
    expect(paletteFor(["rgb(255, 255, 255)"])).toBe(LIGHT_BG_PALETTE);
    expect(paletteFor(["rgb(17, 19, 31)"])).toBe(DARK_BG_PALETTE);
  });

  it("skips transparent layers and defaults to light", () => {
    expect(paletteFor(["rgba(0, 0, 0, 0)", "", "rgb(10, 10, 10)"])).toBe(DARK_BG_PALETTE);
    expect(paletteFor(["rgba(0, 0, 0, 0)"])).toBe(LIGHT_BG_PALETTE);
  });

  it("reads backgrounds up the tree", () => {
    const outer = document.createElement("div");
    outer.style.backgroundColor = "rgb(1, 2, 3)";
    const inner = document.createElement("div");
    outer.appendChild(inner);
    document.body.appendChild(outer);
    const list = backgroundsFrom(inner);
    expect(list[1]).toBe("rgb(1, 2, 3)");
    expect(paletteFor(list)).toBe(DARK_BG_PALETTE);
    outer.remove();
  });

  it("samples what's on screen and goes with the majority", () => {
    const dark = document.createElement("main");
    dark.style.backgroundColor = "rgb(0, 0, 0)";
    document.body.appendChild(dark);
    const original = document.elementFromPoint;
    document.elementFromPoint = (x: number) => (x < 100 ? document.body : dark);
    expect(paletteAtPoints([[50, 10], [200, 10], [300, 10]], document.body)).toBe(DARK_BG_PALETTE);
    document.elementFromPoint = () => null;
    expect(paletteAtPoints([[1, 1]], dark)).toBe(DARK_BG_PALETTE);
    document.elementFromPoint = original;
    dark.remove();
  });

  it("a fixed colour is used for flakes and piles", () => {
    expect(fixedPalette("red")).toMatchObject({ flake: "red", pile: "red" });
  });
});
