import { MELT_RATE, PILE_EDGE_FALLOFF, PILE_RESOLUTION, clamp } from "./defaults";
import type { Pile } from "./types";

function columnCount(width: number): number {
  return Math.max(2, Math.ceil(width / PILE_RESOLUTION) + 1);
}

export function createPile(
  el: Element | null,
  left: number,
  top: number,
  width: number,
  maxHeight: number,
): Pile {
  return {
    el,
    left,
    top,
    width,
    heights: new Float32Array(columnCount(width)),
    maxHeight,
    visible: true,
  };
}

/** Move/resize a pile, keeping its snow (stretched to the new width). */
export function placePile(
  pile: Pile,
  left: number,
  top: number,
  width: number,
  visible: boolean,
): Pile {
  const cols = columnCount(width);
  const heights = cols === pile.heights.length ? pile.heights : resample(pile.heights, cols);
  return { ...pile, left, top, width, heights, visible };
}

function resample(src: Float32Array, cols: number): Float32Array {
  const out = new Float32Array(cols);
  const scale = (src.length - 1) / Math.max(cols - 1, 1);
  for (let i = 0; i < cols; i++) {
    out[i] = src[Math.min(src.length - 1, Math.round(i * scale))] ?? 0;
  }
  return out;
}

export function columnAt(pile: Pile, x: number): number {
  const i = Math.round((x - pile.left) / PILE_RESOLUTION);
  return clamp(i, 0, pile.heights.length - 1);
}

/** Deepest the snow may be in column i: thinner toward the ends. */
export function capAt(pile: Pile, i: number): number {
  const x = i * PILE_RESOLUTION;
  const dist = Math.min(x, pile.width - x);
  const t = clamp(dist / PILE_EDGE_FALLOFF, 0, 1);
  return pile.maxHeight * t * t * (3 - 2 * t);
}

/** Y of the snow surface above x. */
export function surfaceAt(pile: Pile, x: number): number {
  return pile.top - (pile.heights[columnAt(pile, x)] ?? 0);
}

export function containsX(pile: Pile, x: number): boolean {
  return x >= pile.left && x <= pile.left + pile.width;
}

const SPREAD = [1, 0.85, 0.6, 0.38, 0.2, 0.08] as const;

/** px² of snow one `deposit(pile, x, amount)` adds before any column hits its cap. */
export function depositArea(amount: number): number {
  let shares = 0;
  for (let d = -(SPREAD.length - 1); d < SPREAD.length; d++) shares += SPREAD[Math.abs(d)] ?? 0;
  return amount * shares * PILE_RESOLUTION;
}

/** Add snow around x, spread over neighbouring columns. Returns a new pile. */
export function deposit(pile: Pile, x: number, amount: number): Pile {
  const heights = pile.heights.slice();
  const c = columnAt(pile, x);
  for (let d = -(SPREAD.length - 1); d < SPREAD.length; d++) {
    const i = c + d;
    if (i < 0 || i >= heights.length) continue;
    const share = SPREAD[Math.abs(d)] ?? 0;
    heights[i] = Math.min(capAt(pile, i), (heights[i] ?? 0) + amount * share);
  }
  return { ...pile, heights };
}

/** Melt for dt seconds. Returns a new pile. */
export function meltPile(pile: Pile, dt: number): Pile {
  const keep = Math.exp(-MELT_RATE * dt);
  const heights = pile.heights.map((h) => {
    const next = h * keep - 2 * dt;
    return next > 0 ? next : 0;
  });
  return { ...pile, heights };
}

export function isEmpty(pile: Pile): boolean {
  return pile.heights.every((h) => h <= 0.01);
}

/** Width (px) over which a dug patch slopes back up to the snow beside it. */
export const DIG_SLOPE = 12;

/**
 * Dig snow out between two x values (either order): columns there drop to `floor`, columns within
 * DIG_SLOPE px outside blend smoothly back up. Never raises snow. Returns a new pile and the px² taken.
 */
export function digPile(pile: Pile, fromX: number, toX: number, floor: number): { pile: Pile; removed: number } {
  const lo = Math.max(Math.min(fromX, toX), pile.left);
  const hi = Math.min(Math.max(fromX, toX), pile.left + pile.width);
  const heights = pile.heights.slice();
  let removed = 0;
  for (let i = 0; i < heights.length; i++) {
    const x = pile.left + i * PILE_RESOLUTION;
    const dist = x < lo ? lo - x : x > hi ? x - hi : 0;
    if (dist >= DIG_SLOPE) continue;
    const h = heights[i] ?? 0;
    if (h <= floor) continue;
    const t = dist / DIG_SLOPE;
    const next = floor + (h - floor) * t * t * (3 - 2 * t);
    removed += (h - next) * PILE_RESOLUTION;
    heights[i] = next;
  }
  return { pile: { ...pile, heights }, removed };
}
