import { PUSH_DECAY } from "./defaults";
import type { Flake, Rng, SnowOptions } from "./types";

type FlakeOptions = Pick<SnowOptions, "radius" | "speed">;

function between(rng: Rng, min: number, max: number): number {
  return min + rng() * (max - min);
}

/**
 * Make a flake. With `anywhere` it starts at a random height (first frame);
 * otherwise just above the top edge.
 */
export function createFlake(
  width: number,
  height: number,
  opts: FlakeOptions,
  rng: Rng = Math.random,
  anywhere = false,
): Flake {
  const r = between(rng, opts.radius[0], opts.radius[1]);
  // Bigger flakes are nearer, so they fall faster.
  const sizeT = opts.radius[1] === opts.radius[0]
    ? 0.5
    : (r - opts.radius[0]) / (opts.radius[1] - opts.radius[0]);
  const vy = opts.speed[0] + (opts.speed[1] - opts.speed[0]) * (0.6 * sizeT + 0.4 * rng());
  return {
    x: rng() * width,
    y: anywhere ? rng() * height : -r * 2 - rng() * 20,
    r,
    vy,
    phase: rng() * Math.PI * 2,
    swaySpeed: between(rng, 0.6, 1.6),
    swayAmp: between(rng, 8, 24),
    opacity: between(rng, 0.55, 1),
    rotation: rng() * Math.PI * 2,
    spin: between(rng, -1, 1),
    vx: 0,
    vyKick: 0,
    puff: false,
    tint: rng(),
  };
}

/**
 * Move a flake by dt seconds. Returns a new flake; x wraps around the width.
 */
export function stepFlake(flake: Flake, dt: number, wind: number, width: number): Flake {
  const phase = flake.phase + flake.swaySpeed * dt;
  // Smaller flakes are pushed around more by the wind.
  const drift = wind * (0.6 + 0.8 / Math.max(flake.r, 0.5));
  let x = flake.x + (Math.sin(phase) * flake.swayAmp + drift + flake.vx) * dt;
  const margin = flake.r * 2;
  if (width > 0) {
    if (x > width + margin) x = -margin;
    else if (x < -margin) x = width + margin;
  }
  const fade = Math.exp(-PUSH_DECAY * dt);
  return {
    ...flake,
    x,
    y: flake.y + (flake.vy + flake.vyKick) * dt,
    vx: flake.vx * fade,
    vyKick: flake.vyKick * fade,
    phase,
    rotation: flake.rotation + flake.spin * dt,
  };
}

export function isBelow(flake: Flake, height: number): boolean {
  return flake.y - flake.r > height;
}
