import type { SnowOptions } from "./types";

export const DEFAULT_OPTIONS: Readonly<SnowOptions> = Object.freeze({
  count: 90,
  color: "auto",
  theme: "auto",
  flakeStyle: "dot",
  radius: [0.8, 2.6] as const,
  speed: [30, 90] as const,
  wind: 0,
  pileSelector: "[data-snow-pile]",
  ground: true,
  maxPileHeight: 10,
  maxGroundHeight: 22,
  stickiness: 0.35,
  maxCount: 1200,
  interactive: true,
  pointerRadius: 110,
  sweepRadius: 28,
  hoverSelector: "[data-snow-hover]",
  snowman: false,
  digger: false,
});

/** Width of one pile column in px. */
export const PILE_RESOLUTION = 4;
/** Piles thin out over this many px at each end, so they look rounded. */
export const PILE_EDGE_FALLOFF = 14;
/** Longest frame step in seconds; stops jumps after a hidden tab returns. */
export const MAX_FRAME_DT = 0.05;
/** How fast a gust dies away, per second. */
export const GUST_DECAY = 1.4;
/** Fraction of snow depth lost per second while melting. */
export const MELT_RATE = 0.9;
/** Flake fade per second while melting. */
export const FADE_RATE = 0.8;
/** How fast push speed from the cursor fades, per second. */
export const PUSH_DECAY = 2.5;
/** Most flakes one sweep can kick up. */
export const PUFF_MAX = 14;
/** Snow (px²) cleared per kicked-up flake. */
export const PUFF_AREA = 25;
/** Most kicked-up flakes in the air at once. */
export const PUFF_LIVE_MAX = 90;
/** How often (frames) element positions are re-read when nothing scrolled. */
export const RECT_REFRESH_FRAMES = 30;

export function resolveOptions(partial: Partial<SnowOptions> = {}): SnowOptions {
  const merged = { ...DEFAULT_OPTIONS, ...stripUndefined(partial) };
  return {
    ...merged,
    count: clamp(Math.round(merged.count), 0, merged.maxCount),
    stickiness: clamp(merged.stickiness, 0, 1),
    radius: orderPair(merged.radius),
    speed: orderPair(merged.speed),
  };
}

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function orderPair(pair: readonly [number, number]): readonly [number, number] {
  return pair[0] <= pair[1] ? pair : [pair[1], pair[0]];
}

function stripUndefined<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  ) as Partial<T>;
}
