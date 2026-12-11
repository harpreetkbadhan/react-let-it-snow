import type { Rng } from "./types";

/** A wrapped present dropped from Santa's sleigh. Pure data; every step returns a new value. */
export interface Present {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  landed: boolean;
  /** Seconds since landing. */
  age: number;
}

export const GRAVITY = 900;
export const TERMINAL_SPEED = 700;
export const REST_SECONDS = 8;
export const FADE_SECONDS = 1;
export const MAX_PRESENTS = 10;
const DRIFT = 60;
const DRAG = 2;
const WRAPPING = ["#d62f2f", "#2f7d4f", "#2f5fd6", "#8e44ad"] as const;
const RIBBON = "#e0b84a";

export function createPresent(x: number, y: number, rng: Rng = Math.random): Present {
  return {
    x,
    y,
    vx: (rng() * 2 - 1) * DRIFT,
    vy: 0,
    size: 14 + rng() * 6,
    color: WRAPPING[Math.floor(rng() * WRAPPING.length)] ?? WRAPPING[0],
    landed: false,
    age: 0,
  };
}

/** Advance by dt seconds. `surfaceAt(x)` is the y of whatever the present lands on. */
export function stepPresent(p: Present, dt: number, surfaceAt: (x: number) => number): Present {
  if (p.landed) {
    // Follow the snow down when it is dug or swept away underneath; new snow doesn't lift it.
    const rest = surfaceAt(p.x) - p.size / 2;
    return { ...p, y: Math.max(p.y, rest), age: p.age + dt };
  }
  const vy = Math.min(p.vy + GRAVITY * dt, TERMINAL_SPEED);
  const vx = p.vx * Math.exp(-DRAG * dt);
  const x = p.x + vx * dt;
  const y = p.y + vy * dt;
  const floor = surfaceAt(x) - p.size / 2;
  if (y >= floor) return { ...p, x, y: floor, vx: 0, vy: 0, landed: true, age: 0 };
  return { ...p, x, y, vx, vy };
}

export function presentAlpha(p: Present): number {
  if (!p.landed || p.age <= REST_SECONDS) return 1;
  return Math.max(0, 1 - (p.age - REST_SECONDS) / FADE_SECONDS);
}

export function isGone(p: Present): boolean {
  return p.landed && p.age >= REST_SECONDS + FADE_SECONDS;
}

/** Add a present, keeping only the newest MAX_PRESENTS. */
export function addPresent(list: readonly Present[], p: Present): Present[] {
  return [...list, p].slice(-MAX_PRESENTS);
}

export function drawPresents(ctx: CanvasRenderingContext2D, presents: readonly Present[]): void {
  for (const p of presents) {
    const alpha = presentAlpha(p);
    if (alpha <= 0) continue;
    const s = p.size;
    const left = p.x - s / 2;
    const top = p.y - s / 2;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.fillRect(left, top, s, s);
    ctx.fillStyle = RIBBON;
    ctx.fillRect(p.x - s * 0.09, top, s * 0.18, s);
    ctx.fillRect(left, p.y - s * 0.09, s, s * 0.18);
    ctx.beginPath();
    ctx.ellipse(p.x - s * 0.18, top - s * 0.08, s * 0.2, s * 0.12, -0.5, 0, Math.PI * 2);
    ctx.ellipse(p.x + s * 0.18, top - s * 0.08, s * 0.2, s * 0.12, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
