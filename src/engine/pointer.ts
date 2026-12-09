import { PILE_RESOLUTION, clamp } from "./defaults";
import type { Flake, Pile } from "./types";

/** Cursor position (px) and velocity (px/s), in the snow area's coordinates. */
export interface PointerPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** Where the cursor was when the snow was last swept, so fast moves clear a continuous path. */
export interface PointerSample extends PointerPoint {
  fromX: number;
  fromY: number;
}

/** How hard flakes are shoved away from a still cursor (px/s²). */
const REPEL = 1400;
/** How much of the cursor's own speed is passed on to flakes. */
const DRAG = 6;
/** Fastest a flake can be pushed (px/s). */
export const MAX_PUSH = 700;
/** Cursor speed (px/s) needed before it clears piled snow; hovering alone doesn't. */
export const SWEEP_MIN_SPEED = 60;
/** How fast the remembered cursor speed fades once it stops moving. */
const POINTER_DECAY = 8;

/** Remembers the latest cursor position and a smoothed velocity. */
export class PointerTracker {
  private point: (PointerSample & { t: number }) | null = null;

  move(x: number, y: number, t: number): void {
    const prev = this.point;
    if (!prev) {
      this.point = { x, y, vx: 0, vy: 0, fromX: x, fromY: y, t };
      return;
    }
    const dtMs = Math.max(t - prev.t, 1);
    const fresh = dtMs < 120;
    const ivx = fresh ? ((x - prev.x) / dtMs) * 1000 : 0;
    const ivy = fresh ? ((y - prev.y) / dtMs) * 1000 : 0;
    this.point = {
      x,
      y,
      vx: prev.vx * 0.5 + ivx * 0.5,
      vy: prev.vy * 0.5 + ivy * 0.5,
      fromX: prev.fromX,
      fromY: prev.fromY,
      t,
    };
  }

  leave(): void {
    this.point = null;
  }

  /** Let the remembered speed fade while the cursor rests. */
  decay(dt: number): void {
    if (!this.point) return;
    const k = Math.exp(-POINTER_DECAY * dt);
    this.point = { ...this.point, vx: this.point.vx * k, vy: this.point.vy * k };
  }

  /** The next sweep starts from where the cursor is now. */
  markSwept(): void {
    if (this.point) this.point = { ...this.point, fromX: this.point.x, fromY: this.point.y };
  }

  get(): PointerSample | null {
    return this.point;
  }
}

/** Shove a flake away from the cursor and along with its movement. Returns a new flake. */
export function pushFlake(flake: Flake, p: PointerPoint, dt: number, radius: number): Flake {
  const dx = flake.x - p.x;
  const dy = flake.y - p.y;
  const dist = Math.hypot(dx, dy);
  if (dist >= radius) return flake;
  const falloff = (1 - dist / radius) ** 2;
  const nx = dist > 0.001 ? dx / dist : 0;
  const ny = dist > 0.001 ? dy / dist : -1;
  const ax = (nx * REPEL + p.vx * DRAG) * falloff;
  const ay = (ny * REPEL + p.vy * DRAG) * falloff;
  return {
    ...flake,
    vx: clamp(flake.vx + ax * dt, -MAX_PUSH, MAX_PUSH),
    vyKick: clamp(flake.vyKick + ay * dt, -MAX_PUSH, MAX_PUSH),
  };
}

/**
 * Clear snow from a pile around the cursor at (x, y).
 * Returns the new pile and how much snow (px²) was removed.
 */
export function sweepPile(pile: Pile, x: number, y: number, radius: number): { pile: Pile; removed: number } {
  const none = { pile, removed: 0 };
  if (!pile.visible) return none;
  if (x < pile.left - radius || x > pile.left + pile.width + radius) return none;
  if (y < pile.top - pile.maxHeight - radius * 0.6 || y > pile.top + radius * 0.5) return none;

  let removed = 0;
  const heights = pile.heights.map((h, i) => {
    const dist = Math.abs(pile.left + i * PILE_RESOLUTION - x);
    if (dist >= radius || h <= 0) return h;
    const next = h * (dist / radius) ** 2;
    removed += (h - next) * PILE_RESOLUTION;
    return next;
  });
  return removed > 0 ? { pile: { ...pile, heights }, removed } : none;
}
