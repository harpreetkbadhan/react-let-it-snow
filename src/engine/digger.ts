/**
 * A small excavator that drives along the bottom edge and digs away deep ground snow (spec 008).
 * Pure helpers: every step returns a new trip and a new pile. The engine holds the current trip.
 *
 * Drawing units: designed at 48 px tall. "Local" points use x forward (toward where it drives)
 * and y up from the bottom of the tracks; `worldPoint` turns them into canvas coordinates.
 */
import { PILE_RESOLUTION, clamp } from "./defaults";
import { digPile } from "./piles";
import type { Pile, Rng } from "./types";

export interface Point {
  x: number;
  y: number;
}

/** One pass across the snow area. See specs/008-snow-excavator/data-model.md. */
export interface Trip {
  /** 1 drives left → right, -1 right → left. */
  dir: 1 | -1;
  /** Centre of the tracks, px from the left of the snow area. */
  x: number;
  /** Patch centres still to dig, in driving order. */
  stops: number[];
  stage: "drive" | "dig";
  /** Seconds into the current stage. */
  t: number;
  /** How full the bucket looks, 0–1. */
  load: number;
  /** World x of the bucket's teeth at the end of the last drag step. */
  tipX: number;
  /** Seconds of waving left; the trip stands still meanwhile. */
  waveLeft: number;
}

export interface TripContext {
  ground: Pile;
  width: number;
  /** The ground pile's deepest snow (maxGroundHeight). */
  maxDepth: number;
}

export interface Pose {
  x: number;
  dir: 1 | -1;
  groundY: number;
  /** Local points of the arm: boom from SHOULDER to elbow, stick to wrist, bucket teeth. */
  elbow: Point;
  wrist: Point;
  teeth: Point;
  /** Bucket rotation in radians (local frame, counter-clockwise). */
  bucketAngle: number;
  load: number;
}

export const DIGGER_HEIGHT = 48;
/** Driving speed, px/s. */
export const SPEED = 120;
/** No excavator on windows narrower than this. */
export const MIN_VIEW_WIDTH = 480;
/** A trip starts when the ground averages this share of its deepest snow. */
export const TRIGGER = 0.7;
/** Dug patches are left this share of the deepest snow deep. */
export const FLOOR = 0.2;
/** Front of the tracks, local x. */
export const TRACK_FRONT = 28;
/** Bucket teeth at the start and end of a drag, measured from the front of the tracks. */
export const DIG_REACH = 80;
export const DIG_NEAR = 8;
/** Width of one dug patch (without its slopes) and its centre, local x. */
export const PATCH = DIG_REACH - DIG_NEAR;
export const PATCH_CENTER = TRACK_FRONT + (DIG_REACH + DIG_NEAR) / 2;
/** Scoop timings in seconds: lower the bucket, drag it toward the cab, lift, settle. */
export const SCOOP = { lower: 0.4, drag: 0.8, lift: 0.5, settle: 0.1 } as const;
export const SCOOP_SECONDS = SCOOP.lower + SCOOP.drag + SCOOP.lift + SCOOP.settle;
export const WAVE_SECONDS = 1;
/** How far the machine reaches behind and (arm raised) in front of its track centre. */
export const BACK = 34;
export const EXTENT = 104;
/** Arm geometry, local. */
export const SHOULDER: Point = { x: 18, y: 22 };
export const L1 = 50;
export const L2 = 44;
/** px² of snow that makes the bucket look full. */
const LOAD_FULL = 2400;
/** The wrist, as seen from the bucket teeth in the bucket's own frame. */
const WRIST_FROM_TEETH: Point = { x: -8, y: 12 };

// ---------- planning ----------

export function stopCount(width: number): number {
  return clamp(Math.floor(width / 400), 2, 4);
}

export function averageDepth(pile: Pile): number {
  let sum = 0;
  for (const h of pile.heights) sum += h;
  return pile.heights.length > 0 ? sum / pile.heights.length : 0;
}

/** Where to dig: the deepest patch in each of `stopCount` equal parts of the width, in driving order. */
export function planStops(ground: Pile, width: number, dir: 1 | -1): number[] {
  const n = stopCount(width);
  const half = PATCH / 2;
  const seg = (width - 2 * half) / n;
  const prefix = [0];
  for (const h of ground.heights) prefix.push((prefix[prefix.length - 1] ?? 0) + h);
  const last = ground.heights.length - 1;
  const col = (x: number) => clamp(Math.round((x - ground.left) / PILE_RESOLUTION), 0, last);
  const windowSum = (c: number) => (prefix[col(c + half) + 1] ?? 0) - (prefix[col(c - half)] ?? 0);
  const stops: number[] = [];
  for (let k = 0; k < n; k++) {
    const start = half + k * seg;
    const mid = start + seg / 2;
    let best = Number.NEGATIVE_INFINITY;
    let pick = mid;
    for (let c = start; c <= start + seg + 1e-9; c += PILE_RESOLUTION) {
      const prev = stops[stops.length - 1];
      if (prev !== undefined && c - prev < PATCH) continue;
      // Ties (flat snow) go to the middle of the part, so stops spread out.
      const score = windowSum(c) - Math.abs(c - mid) * 1e-6;
      if (score > best) {
        best = score;
        pick = c;
      }
    }
    stops.push(pick);
  }
  return dir === 1 ? stops : stops.reverse();
}

export function createTrip(width: number, ground: Pile, rng: Rng): Trip {
  const dir = rng() < 0.5 ? 1 : -1;
  return {
    dir,
    x: dir === 1 ? -EXTENT : width + EXTENT,
    stops: planStops(ground, width, dir),
    stage: "drive",
    t: 0,
    load: 0,
    tipX: 0,
    waveLeft: 0,
  };
}

// ---------- pose ----------

interface Key {
  x: number;
  y: number;
  a: number;
}

const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: Key, b: Key, t: number): Key => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  a: a.a + (b.a - a.a) * t,
});

function keys(maxDepth: number) {
  const floor = FLOOR * maxDepth;
  return {
    carry: { x: 84, y: 26, a: 0.9 },
    reach: { x: TRACK_FRONT + DIG_REACH, y: floor, a: -0.3 },
    near: { x: TRACK_FRONT + DIG_NEAR, y: floor, a: 0.4 },
    lift: { x: 64, y: 40, a: 1.3 },
  };
}

/** Bucket teeth target and angle at a moment of the trip. */
function bucketKey(trip: Trip, maxDepth: number): Key {
  const k = keys(maxDepth);
  if (trip.stage === "drive") return k.carry;
  const { lower, drag, lift } = SCOOP;
  const t = trip.t;
  if (t < lower) return mix(k.carry, k.reach, ease(t / lower));
  if (t < lower + drag) return mix(k.reach, k.near, (t - lower) / drag);
  if (t < lower + drag + lift) return mix(k.near, k.lift, ease((t - lower - drag) / lift));
  return mix(k.lift, k.carry, ease(clamp((t - lower - drag - lift) / SCOOP.settle, 0, 1)));
}

const rotate = (p: Point, a: number): Point => ({
  x: p.x * Math.cos(a) - p.y * Math.sin(a),
  y: p.x * Math.sin(a) + p.y * Math.cos(a),
});

/** Two-link arm from SHOULDER, elbow up. A wrist target out of reach is pulled in along its line. */
export function solveArm(target: Point): { elbow: Point; wrist: Point } {
  const dx = target.x - SHOULDER.x;
  const dy = target.y - SHOULDER.y;
  const theta = dx === 0 && dy === 0 ? 0 : Math.atan2(dy, dx);
  const d = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 0.01, L1 + L2 - 0.01);
  const alpha = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const boom = theta + alpha;
  return {
    elbow: { x: SHOULDER.x + L1 * Math.cos(boom), y: SHOULDER.y + L1 * Math.sin(boom) },
    wrist: { x: SHOULDER.x + d * Math.cos(theta), y: SHOULDER.y + d * Math.sin(theta) },
  };
}

/** Waving: the bucket swings ±25° twice and the arm lifts a little, over WAVE_SECONDS. */
function waved(key: Key, waveLeft: number): Key {
  if (waveLeft <= 0) return key;
  const phase = 1 - waveLeft / WAVE_SECONDS;
  return { x: key.x, y: key.y + 6 * Math.sin(Math.PI * phase), a: key.a + 0.44 * Math.sin(4 * Math.PI * phase) };
}

export function diggerPose(trip: Trip, groundY: number, maxDepth: number): Pose {
  const key = waved(bucketKey(trip, maxDepth), trip.waveLeft);
  const offset = rotate(WRIST_FROM_TEETH, key.a);
  const { elbow, wrist } = solveArm({ x: key.x + offset.x, y: key.y + offset.y });
  return {
    x: trip.x,
    dir: trip.dir,
    groundY,
    elbow,
    wrist,
    // From the wrist actually reached, so a clamped arm still holds its bucket.
    teeth: { x: wrist.x - offset.x, y: wrist.y - offset.y },
    bucketAngle: key.a,
    load: trip.load,
  };
}

export function worldPoint(pose: Pose, p: Point): Point {
  return { x: pose.x + pose.dir * p.x, y: pose.groundY - p.y };
}

// ---------- stepping ----------

/** World x of the teeth at time t of a drag (t inside the drag phase). */
function dragTipX(trip: Trip, t: number): number {
  const f = clamp((t - SCOOP.lower) / SCOOP.drag, 0, 1);
  const local = TRACK_FRONT + DIG_REACH + (DIG_NEAR - DIG_REACH) * f;
  return trip.x + trip.dir * local;
}

/** Advance a trip by dt seconds. `done` once every stop is dug and it has driven off the far side. */
export function stepTrip(trip: Trip, dt: number, ctx: TripContext): { trip: Trip; ground: Pile; done: boolean } {
  // Waving: stand still, dig nothing, just count the wave down.
  if (trip.waveLeft > 0) return { trip: { ...trip, waveLeft: Math.max(0, trip.waveLeft - dt) }, ground: ctx.ground, done: false };
  let ground = ctx.ground;
  let { x, stage, t, load, tipX } = trip;
  // A stop outside the area (after a resize) is skipped.
  let stops = trip.stops.filter((s) => s >= 0 && s <= ctx.width);
  if (stage === "drive") {
    const next = stops[0];
    const moved = x + trip.dir * SPEED * dt;
    const stopAt = next === undefined ? undefined : next - trip.dir * PATCH_CENTER;
    if (stopAt !== undefined && (moved - stopAt) * trip.dir >= 0) {
      x = stopAt;
      stage = "dig";
      t = 0;
    } else {
      x = moved;
    }
  } else {
    const from = Math.max(t, SCOOP.lower);
    const to = Math.min(t + dt, SCOOP.lower + SCOOP.drag);
    if (to > from) {
      const here = { ...trip, x };
      const res = digPile(ground, dragTipX(here, from), dragTipX(here, to), FLOOR * ctx.maxDepth);
      ground = res.pile;
      load = Math.min(1, load + res.removed / LOAD_FULL);
      tipX = dragTipX(here, to);
    }
    t += dt;
    if (t >= SCOOP_SECONDS) {
      stops = stops.slice(1);
      stage = "drive";
      t = 0;
    }
  }
  const gone = trip.dir === 1 ? x - BACK > ctx.width : x + BACK < 0;
  const done = stage === "drive" && stops.length === 0 && gone;
  return { trip: { ...trip, x, stage, t, load, tipX, stops }, ground, done };
}

// ---------- drawing ----------

const BODY = "#f2b233";
const OUTLINE = "#27272a";
const TRACK = "#3f3f46";
const WHEEL = "#a1a1aa";
const WINDOW = "#bfe3ff";

const TRACKS: Point[] = [
  { x: -28, y: 0 }, { x: 28, y: 0 }, { x: 31, y: 5 }, { x: 28, y: 10 }, { x: -28, y: 10 }, { x: -31, y: 5 },
];
const DECK: Point[] = [{ x: -32, y: 11 }, { x: 20, y: 11 }, { x: 20, y: 24 }, { x: -32, y: 24 }];
const CAB: Point[] = [{ x: -4, y: 24 }, { x: 14, y: 24 }, { x: 16, y: 44 }, { x: -2, y: 44 }];
const GLASS: Point[] = [{ x: 1, y: 27 }, { x: 12, y: 27 }, { x: 13, y: 40 }, { x: 2, y: 40 }];
const WHEELS: Point[] = [{ x: -18, y: 5 }, { x: 0, y: 5 }, { x: 18, y: 5 }];
/** Bucket outline in its own frame, teeth at the origin. */
const BUCKET: Point[] = [{ x: 0, y: 0 }, { x: -10, y: -1 }, { x: -14, y: 6 }, { x: -12, y: 12 }, { x: -4, y: 12 }];
const HEAP: Point = { x: -7, y: 13 };

interface Shape {
  kind: "poly" | "line" | "dot";
  points: Point[];
  /** Line width (line) or radius (dot). */
  size: number;
  fill: string;
}

function bucketPoint(pose: Pose, p: Point): Point {
  const r = rotate(p, pose.bucketAngle);
  return { x: pose.teeth.x + r.x, y: pose.teeth.y + r.y };
}

/** Everything drawn, in drawing order, in world coordinates. */
function shapes(pose: Pose): Shape[] {
  const w = (p: Point) => worldPoint(pose, p);
  const poly = (pts: Point[], fill: string): Shape => ({ kind: "poly", points: pts.map(w), size: 0, fill });
  const list: Shape[] = [
    poly(TRACKS, TRACK),
    ...WHEELS.map((c): Shape => ({ kind: "dot", points: [w(c)], size: 3, fill: WHEEL })),
    poly(DECK, BODY),
    { kind: "line", points: [w({ x: -22, y: 24 }), w({ x: -22, y: 30 })], size: 2, fill: OUTLINE },
    poly(CAB, BODY),
    poly(GLASS, WINDOW),
    { kind: "line", points: [w(SHOULDER), w(pose.elbow)], size: 6, fill: BODY },
    { kind: "line", points: [w(pose.elbow), w(pose.wrist)], size: 5, fill: BODY },
  ];
  if (pose.load > 0) {
    list.push({ kind: "dot", points: [w(bucketPoint(pose, HEAP))], size: 3 + 4 * pose.load, fill: "heap" });
  }
  list.push(poly(BUCKET.map((p) => bucketPoint(pose, p)), TRACK));
  for (const j of [SHOULDER, pose.elbow, pose.wrist]) list.push({ kind: "dot", points: [w(j)], size: 2, fill: OUTLINE });
  return list;
}

/** The box every drawn pixel stays inside, outlines included. */
export function diggerBounds(pose: Pose): { left: number; top: number; right: number; bottom: number } {
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const s of shapes(pose)) {
    const pad = s.kind === "dot" ? s.size + 1 : s.kind === "line" ? s.size / 2 + 1 : 1;
    for (const p of s.points) {
      left = Math.min(left, p.x - pad);
      right = Math.max(right, p.x + pad);
      top = Math.min(top, p.y - pad);
      bottom = Math.max(bottom, p.y + pad);
    }
  }
  return { left, top, right, bottom };
}

export function drawDigger(ctx: CanvasRenderingContext2D, pose: Pose, look: { pile: string }): void {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = OUTLINE;
  for (const s of shapes(pose)) {
    const fill = s.fill === "heap" ? look.pile : s.fill;
    const [first, ...rest] = s.points;
    if (!first) continue;
    ctx.beginPath();
    if (s.kind === "dot") {
      ctx.arc(first.x, first.y, s.size, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.stroke();
      continue;
    }
    ctx.moveTo(first.x, first.y);
    for (const p of rest) ctx.lineTo(p.x, p.y);
    if (s.kind === "line") {
      // An outlined beam: a dark line with a narrower coloured one on top.
      ctx.lineWidth = s.size + 1.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      ctx.lineWidth = s.size - 0.5;
      ctx.strokeStyle = fill;
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      continue;
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- clicking ----------

/** Start (or restart) a wave. Never longer than WAVE_SECONDS. */
export function waveTrip(trip: Trip): Trip {
  return { ...trip, waveLeft: WAVE_SECONDS };
}

function insidePolygon(points: Point[], x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i];
    const b = points[j];
    if (!a || !b) continue;
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

function nearSegment(a: Point, b: Point, x: number, y: number, r: number): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = dx * dx + dy * dy;
  const t = len === 0 ? 0 : clamp(((x - a.x) * dx + (y - a.y) * dy) / len, 0, 1);
  return Math.hypot(x - (a.x + t * dx), y - (a.y + t * dy)) <= r;
}

/** Is the canvas point (x, y) on the drawn machine? Matches drawDigger's shapes, not its bounding box. */
export function hitDigger(pose: Pose, x: number, y: number): boolean {
  const b = diggerBounds(pose);
  if (x < b.left || x > b.right || y < b.top || y > b.bottom) return false;
  return shapes(pose).some((s) => {
    const [first, second] = s.points;
    if (!first) return false;
    if (s.kind === "poly") return insidePolygon(s.points, x, y);
    // Beams get 2 px of slack so thin parts are easy to hit.
    if (s.kind === "line") return second !== undefined && nearSegment(first, second, x, y, s.size / 2 + 2);
    return Math.hypot(x - first.x, y - first.y) <= s.size + 1;
  });
}
