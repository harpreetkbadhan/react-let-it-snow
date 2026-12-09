import type { Rng } from "./types";

/** New Year fireworks: rockets rise from the bottom and burst into falling, fading sparks. */

export interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface Show {
  rockets: Rocket[];
  particles: Particle[];
}

export const MAX_PARTICLES = 400;
export const MAX_ROCKETS = 8;
export const SPARK_GRAVITY = 120;
const ROCKET_DECEL = 200;
const DRAG_PER_FRAME = 0.98;
export const DEFAULT_FIREWORK_COLORS = ["#ff5a5a", "#ffd166", "#6ee7b7", "#7dd3fc", "#f0abfc"] as const;

const between = (rng: Rng, min: number, max: number) => min + rng() * (max - min);

export function emptyShow(): Show {
  return { rockets: [], particles: [] };
}

/** A rocket from the bottom edge. Give x/targetY to aim it (e.g. at a click). */
export function createRocket(width: number, height: number, rng: Rng = Math.random, x?: number, targetY?: number): Rocket {
  const ty = targetY ?? height * between(rng, 0.15, 0.45);
  const startY = height;
  const rise = Math.max(startY - ty, 20);
  return {
    x: x ?? width * between(rng, 0.1, 0.9),
    y: startY,
    vy: -Math.sqrt(2 * ROCKET_DECEL * rise),
    targetY: ty,
  };
}

export function burst(rocket: Rocket, rng: Rng = Math.random, colors: readonly string[] = DEFAULT_FIREWORK_COLORS): Particle[] {
  const n = 40 + Math.floor(rng() * 31);
  const main = colors[Math.floor(rng() * colors.length)] ?? "#ffffff";
  const accent = colors[Math.floor(rng() * colors.length * 0.999 + 1) % colors.length] ?? main;
  return Array.from({ length: n }, (_, i) => {
    const angle = (i / n) * Math.PI * 2 + rng() * 0.2;
    const speed = between(rng, 60, 220);
    const life = between(rng, 0.9, 1.6);
    return {
      x: rocket.x,
      y: rocket.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life,
      maxLife: life,
      color: i % 5 === 0 ? accent : main,
    };
  });
}

export function launchRocket(show: Show, rocket: Rocket): Show {
  return { ...show, rockets: [...show.rockets, rocket] };
}

/** Advance by dt seconds. Returns a new show. */
export function stepShow(show: Show, dt: number, rng: Rng = Math.random, colors: readonly string[] = DEFAULT_FIREWORK_COLORS): Show {
  const drag = Math.pow(DRAG_PER_FRAME, dt * 60);
  let particles = show.particles
    .map((p) => ({
      ...p,
      vx: p.vx * drag,
      vy: p.vy * drag + SPARK_GRAVITY * dt,
      x: p.x + p.vx * dt,
      y: p.y + p.vy * dt,
      life: p.life - dt,
    }))
    .filter((p) => p.life > 0);

  const rockets: Rocket[] = [];
  for (const r of show.rockets) {
    const vy = r.vy + ROCKET_DECEL * dt;
    const y = r.y + r.vy * dt;
    if (vy >= -5 || y <= r.targetY) {
      const sparks = burst({ ...r, y: Math.max(y, r.targetY) }, rng, colors);
      // Over the cap: skip this burst rather than queue it.
      if (particles.length + sparks.length <= MAX_PARTICLES) particles = particles.concat(sparks);
    } else {
      rockets.push({ ...r, y, vy });
    }
  }
  return { rockets, particles };
}

export function drawShow(ctx: CanvasRenderingContext2D, show: Show): void {
  ctx.globalCompositeOperation = "lighter";
  for (const r of show.rockets) {
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = "#fff4d6";
    ctx.fillRect(r.x - 1, r.y, 2, 10);
  }
  for (const p of show.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}

export interface FireworksOptions {
  /** [min, max] seconds between automatic launches. Default [1.5, 3]. */
  interval?: readonly [number, number];
  colors?: readonly string[];
}

/** Runs a fireworks show on a full-window canvas. */
export class FireworksEngine {
  private readonly ctx: CanvasRenderingContext2D | null;
  private show: Show = emptyShow();
  private raf = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private last = 0;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private destroyed = false;
  private readonly interval: readonly [number, number];
  private readonly colors: readonly string[];

  constructor(private readonly canvas: HTMLCanvasElement, options: FireworksOptions = {}, private readonly rng: Rng = Math.random) {
    this.ctx = canvas.getContext("2d");
    this.interval = options.interval ?? [1.5, 3];
    this.colors = options.colors?.length ? options.colors : DEFAULT_FIREWORK_COLORS;
  }

  start(): void {
    if (this.destroyed) return;
    this.measure();
    window.addEventListener("resize", this.measure);
    this.scheduleAuto();
    this.raf = requestAnimationFrame(this.tick);
  }

  /** Launch a rocket; with (x, y) it bursts at that point (viewport coordinates). */
  launch(x?: number, y?: number): void {
    if (this.destroyed || this.show.rockets.length >= MAX_ROCKETS) return;
    this.show = launchRocket(this.show, createRocket(this.width, this.height, this.rng, x, y));
  }

  /** Rockets currently in the air (for tests and debugging). */
  rocketCount(): number {
    return this.show.rockets.length;
  }

  destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    clearTimeout(this.timer);
    window.removeEventListener("resize", this.measure);
  }

  private scheduleAuto(): void {
    const [min, max] = this.interval;
    this.timer = setTimeout(() => {
      // A hidden tab doesn't animate; don't queue rockets that would all burst on return.
      if (!document.hidden) this.launch();
      this.scheduleAuto();
    }, (min + this.rng() * (max - min)) * 1000);
  }

  private measure = (): void => {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  };

  private tick = (time: number): void => {
    if (this.destroyed) return;
    const dt = this.last ? Math.min((time - this.last) / 1000, 0.05) : 0;
    this.last = time;
    this.show = stepShow(this.show, dt, this.rng, this.colors);
    const ctx = this.ctx;
    if (ctx) {
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.width, this.height);
      drawShow(ctx, this.show);
    }
    this.raf = requestAnimationFrame(this.tick);
  };
}
