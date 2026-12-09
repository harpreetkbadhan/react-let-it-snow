/** Picks snow colours that show up on the page behind them. */

export interface SnowPalette {
  flake: string;
  pile: string;
  pileShadow: string;
}

export const DARK_BG_PALETTE: SnowPalette = Object.freeze({
  flake: "#ffffff",
  pile: "#ffffff",
  pileShadow: "rgba(255,255,255,0.35)",
});

/** White snow vanishes on a light page: use icy blue flakes and shaded piles. */
export const LIGHT_BG_PALETTE: SnowPalette = Object.freeze({
  flake: "#9fb4d0",
  pile: "#dfe8f4",
  pileShadow: "rgba(60,85,125,0.6)",
});

/** Background luminance above this counts as a light page. */
const LIGHT_THRESHOLD = 0.5;

/** Parse "rgb(...)"/"rgba(...)" into [r, g, b, a] (0–255, alpha 0–1), or null. */
export function parseRgb(value: string): [number, number, number, number] | null {
  const m = value.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)/i);
  if (!m) return null;
  const alphaRaw = m[4];
  const alpha = alphaRaw === undefined ? 1 : alphaRaw.endsWith("%") ? parseFloat(alphaRaw) / 100 : parseFloat(alphaRaw);
  return [Number(m[1]), Number(m[2]), Number(m[3]), alpha];
}

/** Relative luminance (0 = black, 1 = white). */
export function luminance(r: number, g: number, b: number): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** Palette for a list of background colours, nearest element first; transparent ones are skipped. */
export function paletteFor(backgrounds: readonly string[]): SnowPalette {
  for (const bg of backgrounds) {
    const rgb = parseRgb(bg);
    if (!rgb || rgb[3] < 0.5) continue;
    return luminance(rgb[0], rgb[1], rgb[2]) > LIGHT_THRESHOLD ? LIGHT_BG_PALETTE : DARK_BG_PALETTE;
  }
  // Nothing painted: browsers show white.
  return LIGHT_BG_PALETTE;
}

/** Background colours from `start` up to <html>. */
export function backgroundsFrom(start: Element | null): string[] {
  const out: string[] = [];
  for (let el = start; el; el = el.parentElement) out.push(getComputedStyle(el).backgroundColor);
  return out;
}

/**
 * Palette for what's actually on screen: looks at the topmost element at a few points
 * (left, centre, right) and goes with the majority. Falls back to `fallback`'s ancestors.
 */
export function paletteAtPoints(points: readonly (readonly [number, number])[], fallback: Element | null): SnowPalette {
  if (typeof document.elementFromPoint !== "function") return paletteFor(backgroundsFrom(fallback));
  let light = 0;
  let dark = 0;
  for (const [x, y] of points) {
    const el = document.elementFromPoint(x, y);
    if (!el) continue;
    if (paletteFor(backgroundsFrom(el)) === LIGHT_BG_PALETTE) light++;
    else dark++;
  }
  if (light + dark === 0) return paletteFor(backgroundsFrom(fallback));
  return light > dark ? LIGHT_BG_PALETTE : DARK_BG_PALETTE;
}

export function fixedPalette(color: string): SnowPalette {
  return { flake: color, pile: color, pileShadow: DARK_BG_PALETTE.pileShadow };
}
