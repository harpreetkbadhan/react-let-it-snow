import {
  FADE_RATE,
  GUST_DECAY,
  MAX_FRAME_DT,
  PUFF_AREA,
  PUFF_LIVE_MAX,
  PUFF_MAX,
  RECT_REFRESH_FRAMES,
  clamp,
  resolveOptions,
} from "./defaults";
import { paletteAtPoints } from "./color";
import { lookFor } from "./themes";
import { HOVER_BURST, hoverBurst } from "./hover";
import type { SnowLook } from "./themes";
import { drawFlakes, drawPiles } from "./draw";
import { createFlake, isBelow, stepFlake } from "./flakes";
import { addPresent, createPresent, drawPresents, isGone, stepPresent } from "./presents";
import { drawSnowman, snowmanRect } from "./snowman";
import {
  MIN_VIEW_WIDTH,
  TRIGGER,
  averageDepth,
  createTrip,
  diggerPose,
  drawDigger,
  hitDigger,
  stepTrip,
  waveTrip,
} from "./digger";
import type { Trip } from "./digger";
import type { Present } from "./presents";
import {
  containsX,
  createPile,
  deposit,
  depositArea,
  isEmpty,
  meltPile,
  placePile,
  surfaceAt,
} from "./piles";
import { PointerTracker, SWEEP_MIN_SPEED, pushFlake, sweepPile } from "./pointer";
import type { PointerSample } from "./pointer";
import { FLAKE_STYLES } from "./types";
import type { Flake, FlakeStyle, Pile, Rng, SnowOptions, SnowState } from "./types";

export interface EngineConfig {
  /** Element the snow is confined to. Omit for the whole viewport. */
  container?: HTMLElement | null;
  rng?: Rng;
}

type Listener = (state: SnowState) => void;

/** Events of one press that the excavator takes when the press lands on it. */
const CLAIMED_EVENTS = ["pointerdown", "pointerup", "click"] as const;
/** A claimed press's pointerup/click must come within this many ms. */
const CLAIM_MS = 600;

/**
 * Runs the snow animation on a canvas. Framework-free: the React layer only wraps it.
 *
 * The frame loop swaps in new flake/pile values each step rather than editing them,
 * but holds them in instance fields so the loop doesn't re-allocate the engine itself.
 */
export class SnowEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly container: HTMLElement | null;
  private readonly rng: Rng;
  private options: SnowOptions;
  private flakes: Flake[] = [];
  private piles: Pile[] = [];
  private ground: Pile | null = null;
  private presents: Present[] = [];
  private width = 0;
  private height = 0;
  private dpr = 1;
  private gustTarget = 0;
  private gustVelocity = 0;
  private fade = 1;
  private frame = 0;
  private rectsDirty = true;
  private raf = 0;
  private lastTime = 0;
  private destroyed = false;
  private started = false;
  private state: SnowState;
  private readonly listeners = new Set<Listener>();
  private resizeObserver: ResizeObserver | null = null;
  private readonly pointer = new PointerTracker();
  private originX = 0;
  private look: SnowLook = { flakes: ["#ffffff"], pile: "#ffffff", pileShadow: "rgba(255,255,255,0.35)" };
  private originY = 0;
  /** The [data-snow-hover] element the cursor is in, so moving inside it doesn't burst again. */
  private hovered: Element | null = null;
  /** The excavator's current trip, if it is out. */
  private trip: Trip | null = null;
  /** px² of snow that has landed on the ground since the last trip ended (or since the start). */
  private fallen = 0;
  /** performance.now() of a press the excavator took; its pointerup/click are stopped too. 0 = none. */
  private claimed = 0;

  constructor(canvas: HTMLCanvasElement, options: Partial<SnowOptions> = {}, config: EngineConfig = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.container = config.container ?? null;
    this.rng = config.rng ?? Math.random;
    this.options = resolveOptions(options);
    this.state = {
      paused: false,
      melting: false,
      flakeStyle: this.options.flakeStyle,
      count: this.options.count,
    };
  }

  // ---------- lifecycle ----------

  start(): void {
    if (this.destroyed || this.started) return;
    this.started = true;
    this.measure();
    this.flakes = this.spawn(this.state.count, true);
    this.attachListeners();
    this.refreshPiles();
    this.render();
    if (!this.state.paused) this.loop();
  }

  destroy(): void {
    this.destroyed = true;
    this.stopLoop();
    this.setTrip(null);
    this.detachListeners();
    this.listeners.clear();
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getState(): SnowState {
    return this.state;
  }

  // ---------- controls ----------

  pause(): void {
    if (this.state.paused) return;
    this.stopLoop();
    this.setState({ paused: true });
    this.renderIfStill();
  }

  resume(): void {
    if (!this.state.paused) return;
    this.setState({ paused: false });
    this.loop();
  }

  toggle(): void {
    if (this.state.paused) this.resume();
    else this.pause();
  }

  /** Clear all snow and start falling again from the top. */
  restart(): void {
    this.presents = [];
    this.setTrip(null);
    this.fallen = 0;
    this.piles = [];
    this.ground = null;
    this.rectsDirty = true;
    this.fade = 1;
    this.gustTarget = 0;
    this.gustVelocity = 0;
    this.flakes = this.spawn(this.options.count, true);
    this.setState({ paused: false, melting: false, count: this.options.count });
    this.stopLoop();
    this.loop();
  }

  /** A burst of wind. Positive blows right. Default: a strong gust in a random direction. */
  gust(strength?: number): void {
    const dir = this.rng() < 0.5 ? -1 : 1;
    this.gustTarget = strength ?? dir * (220 + this.rng() * 140);
  }

  /** Add flakes (default: half as many again), up to maxCount. */
  moreSnow(amount?: number): void {
    const add = amount ?? Math.max(40, Math.round(this.state.count * 0.5));
    const count = clamp(this.state.count + add, 0, this.options.maxCount);
    this.setState({ count });
  }

  setFlakeStyle(flakeStyle: FlakeStyle): void {
    this.setState({ flakeStyle });
    this.renderIfStill();
  }

  /** Switch to the next flake style; returns it. */
  cycleFlakeStyle(): FlakeStyle {
    const i = FLAKE_STYLES.indexOf(this.state.flakeStyle);
    const next = FLAKE_STYLES[(i + 1) % FLAKE_STYLES.length] ?? "dot";
    this.setFlakeStyle(next);
    return next;
  }

  /** Stop the snowfall and melt what has piled up. restart() brings it back. */
  melt(): void {
    if (this.state.melting) return;
    this.setState({ melting: true, paused: false });
    this.loop();
  }

  /** Change options while running (e.g. from new React props). */
  setOptions(partial: Partial<SnowOptions>): void {
    const prev = this.options;
    this.options = resolveOptions({ ...prev, ...partial });
    const patch: Partial<SnowState> = {};
    if (partial.count !== undefined && this.options.count !== prev.count) patch.count = this.options.count;
    if (partial.flakeStyle !== undefined && this.options.flakeStyle !== prev.flakeStyle) {
      patch.flakeStyle = this.options.flakeStyle;
    }
    if (partial.pileSelector !== undefined || partial.ground !== undefined) this.rectsDirty = true;
    if (!this.options.digger || !this.options.ground) this.setTrip(null);
    if (this.options.color !== prev.color || this.options.theme !== prev.theme) this.updatePalette();
    if (Object.keys(patch).length > 0) this.setState(patch);
    if (this.regularCount() > this.state.count) {
      const regular = this.flakes.filter((f) => !f.puff).slice(0, this.state.count);
      this.flakes = regular.concat(this.flakes.filter((f) => f.puff));
    }
    if (!this.options.interactive) this.pointer.leave();
    this.renderIfStill();
  }

  /** Drop a present at (x, y) in viewport coordinates; it falls onto the ground snow. Not while paused or melting. */
  dropPresent(x: number, y: number): void {
    // Paused: the loop is stopped, so a present would hang mid-air. Melting: snow is going away.
    if (this.state.melting || this.state.paused || this.destroyed) return;
    // Re-read the snow area's position: it may have moved without a scroll event.
    this.refreshPiles();
    this.presents = addPresent(this.presents, createPresent(x - this.originX, y - this.originY, this.rng));
    this.renderIfStill();
  }

  /**
   * Send the excavator out now, however deep the snow is. Only when it is turned on, there is ground
   * snow, the area is at least 480 px wide, the snow isn't melting and no trip is running.
   */
  dig(): void {
    if (this.destroyed || this.trip || this.state.melting) return;
    // Re-read the area first: dig() may come before the first frame.
    this.refreshPiles();
    if (!this.diggerAllowed() || !this.ground) return;
    this.setTrip(createTrip(this.width, this.ground, this.rng));
    this.renderIfStill();
  }

  /** Y (px, in the snow area) of the ground snow surface above x; the bottom edge if there's no ground snow. */
  groundSurfaceAt(x: number): number {
    return this.ground ? surfaceAt(this.ground, x) : this.height;
  }

  /** Advance the simulation by dt seconds (exposed for tests). */
  step(dt: number): void {
    const t = clamp(dt, 0, MAX_FRAME_DT);
    this.frame++;
    if (this.rectsDirty || this.frame % RECT_REFRESH_FRAMES === 0) this.refreshPiles();
    this.updateWind(t);
    if (this.options.interactive) this.applyPointer(t);
    this.updateFlakes(t);
    this.updatePresents(t);
    this.updateDigger(t);
    if (this.state.melting) this.updateMelt(t);
    else this.topUpFlakes();
  }

  /** Snapshot for tests and debugging. */
  inspect(): {
    flakes: readonly Flake[];
    piles: readonly Pile[];
    presents: readonly Present[];
    digger: Trip | null;
    wind: number;
    fade: number;
  } {
    return {
      flakes: this.flakes,
      digger: this.trip,
      presents: this.presents,
      piles: this.allPiles(),
      wind: this.options.wind + this.gustVelocity,
      fade: this.fade,
    };
  }

  // ---------- internals ----------

  private setState(patch: Partial<SnowState>): void {
    this.state = { ...this.state, ...patch };
    for (const l of this.listeners) l(this.state);
  }

  private loop = (): void => {
    if (this.destroyed || this.raf) return;
    this.lastTime = 0;
    const tick = (time: number) => {
      this.raf = 0;
      if (this.destroyed || this.state.paused) return;
      const dt = this.lastTime ? (time - this.lastTime) / 1000 : 0;
      this.lastTime = time;
      this.step(dt);
      this.render();
      if (this.isFinished()) return;
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  };

  private stopLoop(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private isFinished(): boolean {
    return this.state.melting && this.fade <= 0 && this.trip === null && this.allPiles().every(isEmpty);
  }

  private spawn(n: number, anywhere: boolean): Flake[] {
    return Array.from({ length: n }, () =>
      createFlake(this.width, this.height, this.options, this.rng, anywhere),
    );
  }

  private regularCount(): number {
    let n = 0;
    for (const f of this.flakes) if (!f.puff) n++;
    return n;
  }

  private topUpFlakes(): void {
    const missing = this.state.count - this.regularCount();
    if (missing <= 0) return;
    // Spread a big batch over a tall band above the top so it arrives gradually, not as a sheet.
    const band = missing > 10 ? this.height * 0.6 : 0;
    const fresh = this.spawn(missing, false).map((f) => ({ ...f, y: f.y - this.rng() * band }));
    this.flakes = this.flakes.concat(fresh);
  }

  private updateWind(dt: number): void {
    this.gustVelocity += (this.gustTarget - this.gustVelocity) * Math.min(1, dt * 4);
    this.gustTarget *= Math.exp(-GUST_DECAY * dt);
    if (Math.abs(this.gustTarget) < 0.5) this.gustTarget = 0;
  }

  private updateFlakes(dt: number): void {
    const wind = this.options.wind + this.gustVelocity;
    const next: Flake[] = [];
    // Puffs are never replaced; regular flakes are replaced while below the target count.
    let alive = this.regularCount();
    for (const flake of this.flakes) {
      const moved = stepFlake(flake, dt, wind, this.width);
      const landed = this.land(flake, moved);
      const gone = landed || isBelow(moved, this.height);
      if (!gone) {
        next.push(moved);
        continue;
      }
      if (flake.puff) continue;
      alive--;
      if (!this.state.melting && alive < this.state.count) {
        next.push(createFlake(this.width, this.height, this.options, this.rng));
        alive++;
      }
    }
    this.flakes = next;
  }

  private updatePresents(dt: number): void {
    if (this.presents.length === 0) return;
    const surface = (x: number) => this.groundSurfaceAt(x);
    this.presents = this.presents.map((p) => stepPresent(p, dt, surface)).filter((p) => !isGone(p));
  }

  // ---------- excavator ----------

  /** The one place a trip starts or ends, so click listeners exist exactly while it is out. */
  private setTrip(next: Trip | null): void {
    if (!this.trip && next) {
      for (const type of CLAIMED_EVENTS) window.addEventListener(type, this.onClaim, true);
    } else if (this.trip && !next) {
      for (const type of CLAIMED_EVENTS) window.removeEventListener(type, this.onClaim, true);
      this.claimed = 0;
    }
    this.trip = next;
  }

  /**
   * Window capture listener while a trip is out: a press on the drawn machine makes it wave, and
   * that press, its pointerup and its click don't reach the page (like Santa's clickable shape).
   * Everything else passes untouched. stopPropagation, not stopImmediatePropagation, so the page's
   * own window listeners still see the event.
   */
  private onClaim = (e: Event): void => {
    const now = performance.now();
    if (e.type !== "pointerdown") {
      if (!this.claimed) return;
      if (now - this.claimed > CLAIM_MS) {
        this.claimed = 0;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      if (e.type === "click") this.claimed = 0;
      return;
    }
    const trip = this.trip;
    const p = e as PointerEvent;
    if (!trip || !this.ground) return;
    const pose = diggerPose(trip, this.ground.top, this.options.maxGroundHeight);
    if (!hitDigger(pose, p.clientX - this.originX, p.clientY - this.originY)) return;
    e.preventDefault();
    e.stopPropagation();
    this.claimed = now;
    this.trip = waveTrip(trip);
    this.renderIfStill();
  };

  /** Can the excavator be out at all right now? */
  private diggerAllowed(): boolean {
    return this.options.digger && this.options.ground && this.ground !== null && this.width >= MIN_VIEW_WIDTH;
  }

  private updateDigger(dt: number): void {
    if (!this.diggerAllowed() || !this.ground) {
      this.setTrip(null);
      return;
    }
    if (this.trip) {
      const res = stepTrip(this.trip, dt, { ground: this.ground, width: this.width, maxDepth: this.options.maxGroundHeight });
      this.ground = res.ground;
      this.setTrip(res.done ? null : res.trip);
      if (res.done) this.fallen = 0;
      return;
    }
    // The average only changes slowly; look at it when element positions are re-read.
    if (this.frame % RECT_REFRESH_FRAMES !== 0) return;
    // Deep snow, and as much fresh snow as first called it has fallen since the last trip: a trip
    // only dents the average, so the depth alone would bring it straight back. Snowfall, not a
    // timer: no snow, no excavator.
    const need = TRIGGER * this.options.maxGroundHeight;
    const deep = averageDepth(this.ground) >= need;
    if (deep && this.fallen >= need * this.width && !this.state.melting) {
      this.setTrip(createTrip(this.width, this.ground, this.rng));
    }
  }

  // ---------- cursor ----------

  /** Push flakes away from the cursor; a moving cursor clears piled snow it passes over. */
  private applyPointer(dt: number): void {
    const client = this.pointer.get();
    this.pointer.decay(dt);
    if (!client) return;
    const p: PointerSample = {
      ...client,
      x: client.x - this.originX,
      y: client.y - this.originY,
      fromX: client.fromX - this.originX,
      fromY: client.fromY - this.originY,
    };
    const radius = this.options.pointerRadius;
    // Kicked-up flakes already have their own motion; pushing them too flings them off screen.
    if (radius > 0) this.flakes = this.flakes.map((f) => (f.puff ? f : pushFlake(f, p, dt, radius)));
    // Only a moving cursor clears snow; either way the next sweep starts from here.
    if (!this.state.melting && Math.hypot(p.vx, p.vy) >= SWEEP_MIN_SPEED) this.sweepAlong(p);
    this.pointer.markSwept();
  }

  /** Clear snow along the cursor's path since the last sweep. */
  private sweepAlong(p: PointerSample): void {
    const r = this.options.sweepRadius;
    if (r <= 0) return;
    const steps = Math.max(1, Math.ceil(Math.hypot(p.x - p.fromX, p.y - p.fromY) / (r / 2)));
    let removed = 0;
    for (let s = 1; s <= steps; s++) {
      const x = p.fromX + ((p.x - p.fromX) * s) / steps;
      const y = p.fromY + ((p.y - p.fromY) * s) / steps;
      this.piles = this.piles.map((pile) => {
        const res = sweepPile(pile, x, y, r);
        removed += res.removed;
        return res.pile;
      });
      if (this.ground) {
        const res = sweepPile(this.ground, x, y, r);
        removed += res.removed;
        this.ground = res.pile;
      }
    }
    if (removed > 0) this.puff(p, removed);
  }

  /** How many more kicked-up flakes may be in the air. */
  private puffRoom(): number {
    return Math.max(0, PUFF_LIVE_MAX - (this.flakes.length - this.regularCount()));
  }

  /** Shake a little snow off a [data-snow-hover] element when the cursor enters it. */
  private onPointerOver = (e: Event): void => {
    const { hoverSelector, interactive } = this.options;
    const el = hoverSelector && e.target instanceof Element ? e.target.closest(hoverSelector) : null;
    // Track the element even when bursts are off, so re-entering it later counts as entering.
    if (el === this.hovered) return;
    this.hovered = el;
    if (!el || !interactive || this.state.paused || this.state.melting) return;
    if (this.container && !this.container.contains(el)) return;
    const r = el.getBoundingClientRect();
    const rect = { left: r.left - this.originX, top: r.top - this.originY, width: r.width };
    this.flakes = this.flakes.concat(hoverBurst(rect, Math.min(HOVER_BURST, this.puffRoom()), this.options, this.rng));
  };

  /** Throw some cleared snow back into the air. */
  private puff(p: PointerSample, removed: number): void {
    const n = Math.min(PUFF_MAX, Math.ceil(removed / PUFF_AREA), this.puffRoom());
    const r = this.options.sweepRadius;
    const small = { ...this.options, radius: [this.options.radius[0], (this.options.radius[0] + this.options.radius[1]) / 2] as const };
    const puffs = Array.from({ length: n }, () => {
      const f = createFlake(this.width, this.height, small, this.rng);
      return {
        ...f,
        x: p.x + (this.rng() - 0.5) * r * 2,
        y: p.y - this.rng() * 8,
        vx: clamp(p.vx * 0.3 + (this.rng() - 0.5) * 240, -400, 400),
        vyKick: -(120 + this.rng() * 160),
        puff: true,
      };
    });
    this.flakes = this.flakes.concat(puffs);
  }

  /** If the flake crossed a snow surface this step, add it to that pile. */
  private land(before: Flake, after: Flake): boolean {
    if (this.state.melting) return false;
    const bottomBefore = before.y + before.r;
    const bottomAfter = after.y + after.r;
    for (let i = 0; i < this.piles.length; i++) {
      const pile = this.piles[i];
      if (!pile || !pile.visible || !containsX(pile, after.x)) continue;
      const surface = surfaceAt(pile, after.x);
      if (bottomBefore < surface && bottomAfter >= surface && this.rng() < this.options.stickiness) {
        this.piles[i] = deposit(pile, after.x, after.r * 0.8);
        return true;
      }
    }
    if (this.ground && bottomAfter >= surfaceAt(this.ground, after.x)) {
      this.ground = deposit(this.ground, after.x, after.r * 0.45);
      this.fallen += depositArea(after.r * 0.45);
      return true;
    }
    return false;
  }

  private updateMelt(dt: number): void {
    this.fade = Math.max(0, this.fade - FADE_RATE * dt);
    this.piles = this.piles.map((p) => meltPile(p, dt));
    if (this.ground) this.ground = meltPile(this.ground, dt);
    if (this.fade <= 0) this.flakes = [];
  }

  private allPiles(): Pile[] {
    return this.ground ? [...this.piles, this.ground] : this.piles;
  }

  // ---------- measuring ----------

  private origin(): { x: number; y: number } {
    if (!this.container) return { x: 0, y: 0 };
    const r = this.container.getBoundingClientRect();
    return { x: r.left + this.container.clientLeft, y: r.top + this.container.clientTop };
  }

  private measure(): void {
    const w = this.container ? this.container.clientWidth : window.innerWidth;
    const h = this.container ? this.container.clientHeight : window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.rectsDirty = true;
    if (w < MIN_VIEW_WIDTH) this.setTrip(null);
    this.updatePalette();
  }

  /** Explicit colour, else the theme, else match the snow to the background behind it. */
  private updatePalette(): void {
    this.look = lookFor(this.options.color, this.options.theme, () => {
      const r = this.container?.getBoundingClientRect() ?? { left: 0, top: 0, width: this.width, height: this.height };
      const y = r.top + r.height / 2;
      const points = [0.2, 0.5, 0.8].map((f) => [r.left + r.width * f, y] as const);
      return paletteAtPoints(points, this.container ?? document.body);
    });
  }

  private refreshPiles(): void {
    this.rectsDirty = false;
    // Re-check the background now and then, so the snow follows a dark-mode switch.
    if (this.frame % (RECT_REFRESH_FRAMES * 4) === 0) this.updatePalette();
    const { x: ox, y: oy } = this.origin();
    this.originX = ox;
    this.originY = oy;
    const selector = this.options.pileSelector;
    const root: ParentNode = this.container ?? document;
    const elements = selector ? Array.from(root.querySelectorAll(selector)) : [];
    const byEl = new Map(this.piles.map((p) => [p.el, p] as const));
    this.piles = elements.map((el) => {
      const r = el.getBoundingClientRect();
      const left = r.left - ox;
      const top = r.top - oy;
      const visible = r.width > 0 && top > 0 && top < this.height && left < this.width && left + r.width > 0;
      const existing = byEl.get(el);
      return existing
        ? placePile(existing, left, top, r.width, visible)
        : { ...createPile(el, left, top, r.width, this.options.maxPileHeight), visible };
    });
    this.ground = this.options.ground
      ? this.ground
        ? placePile(this.ground, 0, this.height, this.width, true)
        : createPile(null, 0, this.height, this.width, this.options.maxGroundHeight)
      : null;
  }

  private onResize = (): void => {
    this.measure();
    this.renderIfStill();
  };

  private onScroll = (): void => {
    this.rectsDirty = true;
    this.renderIfStill();
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.options.interactive) return;
    this.pointer.move(e.clientX, e.clientY, e.timeStamp);
  };

  private onPointerGone = (e?: Event): void => {
    if (e && "relatedTarget" in e && (e as PointerEvent).relatedTarget) return;
    this.pointer.leave();
    this.hovered = null;
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (e.pointerType === "touch") this.pointer.leave();
  };

  private attachListeners(): void {
    window.addEventListener("pointermove", this.onPointerMove, { passive: true });
    window.addEventListener("pointerout", this.onPointerGone);
    window.addEventListener("pointerover", this.onPointerOver, { passive: true });
    window.addEventListener("pointerup", this.onPointerUp);
    window.addEventListener("blur", this.onPointerGone);
    window.addEventListener("resize", this.onResize);
    window.addEventListener("scroll", this.onScroll, { passive: true, capture: true });
    if (this.container && typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(this.onResize);
      this.resizeObserver.observe(this.container);
    }
  }

  private detachListeners(): void {
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerout", this.onPointerGone);
    window.removeEventListener("pointerover", this.onPointerOver);
    window.removeEventListener("pointerup", this.onPointerUp);
    window.removeEventListener("blur", this.onPointerGone);
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("scroll", this.onScroll, { capture: true });
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }

  // ---------- drawing ----------

  private renderIfStill(): void {
    if (this.raf || this.destroyed) return;
    if (this.rectsDirty) this.refreshPiles();
    this.render();
  }

  private render(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);
    if (this.options.snowman) {
      const spot = snowmanRect(this.width, this.height, this.options.snowman);
      if (spot) drawSnowman(ctx, spot);
    }
    drawPiles(ctx, this.allPiles(), this.look.pile, this.look.pileShadow);
    drawPresents(ctx, this.presents);
    if (this.trip && this.ground) {
      drawDigger(ctx, diggerPose(this.trip, this.ground.top, this.options.maxGroundHeight), this.look);
    }
    drawFlakes(ctx, this.flakes, this.state.flakeStyle, this.look.flakes, this.dpr, this.fade);
  }
}
