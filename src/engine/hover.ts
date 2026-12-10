import { createFlake } from "./flakes";
import type { Flake, Rng, SnowOptions } from "./types";

/** Flakes in one hover burst. */
export const HOVER_BURST = 14;
/** Bursts start up to this many px above the element's top edge. */
const BURST_RISE = 8;

export interface BurstRect {
  left: number;
  top: number;
  width: number;
}

/** Kicked-up flakes along the top edge of `rect`, thrown upward so they fall back with the snow. */
export function hoverBurst(
  rect: BurstRect,
  n: number,
  opts: Pick<SnowOptions, "radius" | "speed">,
  rng: Rng = Math.random,
): Flake[] {
  if (n <= 0) return [];
  return Array.from({ length: n }, () => ({
    ...createFlake(0, 0, opts, rng),
    x: rect.left + rng() * rect.width,
    y: rect.top - rng() * BURST_RISE,
    vx: (rng() - 0.5) * 120,
    vyKick: -(80 + rng() * 120),
    puff: true,
  }));
}
