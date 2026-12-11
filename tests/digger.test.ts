import { describe, expect, it } from "vitest";
import { PILE_RESOLUTION } from "../src/engine/defaults";
import { DIG_SLOPE, createPile, digPile } from "../src/engine/piles";
import type { Pile } from "../src/engine/types";
import {
  BACK,
  DIG_NEAR,
  DIG_REACH,
  FLOOR,
  L1,
  L2,
  PATCH,
  PATCH_CENTER,
  SCOOP,
  SCOOP_SECONDS,
  SHOULDER,
  SPEED,
  TRACK_FRONT,
  createTrip,
  diggerBounds,
  diggerPose,
  drawDigger,
  hitDigger,
  waveTrip,
  WAVE_SECONDS,
  planStops,
  solveArm,
  stepTrip,
  stopCount,
  worldPoint,
} from "../src/engine/digger";
import type { Trip } from "../src/engine/digger";

/** A ground pile 400 px wide, every column at `h` (ignoring the rounded ends: this is a test fixture). */
function flatPile(h: number, width = 400): Pile {
  const pile = createPile(null, 0, 300, width, 22);
  return { ...pile, heights: pile.heights.map(() => h) };
}

const col = (x: number) => Math.round(x / PILE_RESOLUTION);

describe("digPile", () => {
  it("lowers every column between the two x values to the floor, in either order", () => {
    const pile = flatPile(18);
    for (const [from, to] of [[100, 200], [200, 100]] as const) {
      const { pile: dug } = digPile(pile, from, to, 4);
      for (let x = 100; x <= 200; x += PILE_RESOLUTION) expect(dug.heights[col(x)]).toBeCloseTo(4);
    }
  });

  it("never raises snow that is already below the floor", () => {
    const pile = flatPile(2);
    const { pile: dug, removed } = digPile(pile, 100, 200, 4);
    expect(Array.from(dug.heights)).toEqual(Array.from(pile.heights));
    expect(removed).toBe(0);
  });

  it("slopes the edges over DIG_SLOPE px and leaves snow farther away alone", () => {
    const { pile: dug } = digPile(flatPile(18), 100, 200, 4);
    // Just outside the span: between floor and full height.
    const inSlope = dug.heights[col(200 + DIG_SLOPE / 2)] ?? 0;
    expect(inSlope).toBeGreaterThan(4);
    expect(inSlope).toBeLessThan(18);
    // Rising steadily away from the patch.
    expect(dug.heights[col(204)] ?? 0).toBeLessThan(dug.heights[col(208)] ?? 0);
    // Beyond the slope: untouched.
    expect(dug.heights[col(200 + DIG_SLOPE + 8)]).toBe(18);
    expect(dug.heights[col(100 - DIG_SLOPE - 8)]).toBe(18);
  });

  it("returns a new pile and leaves the input as it was", () => {
    const pile = flatPile(18);
    const before = Array.from(pile.heights);
    const { pile: dug } = digPile(pile, 100, 200, 4);
    expect(dug).not.toBe(pile);
    expect(dug.heights).not.toBe(pile.heights);
    expect(Array.from(pile.heights)).toEqual(before);
  });

  it("reports how much snow it took, in px²", () => {
    const pile = flatPile(18);
    const { pile: dug, removed } = digPile(pile, 100, 200, 4);
    let expected = 0;
    pile.heights.forEach((h, i) => (expected += (h - (dug.heights[i] ?? 0)) * PILE_RESOLUTION));
    expect(removed).toBeCloseTo(expected);
    expect(removed).toBeGreaterThan(14 * 100); // at least the flat part of the patch
  });

  it("clamps x values beyond the ends of the pile", () => {
    const { pile: dug } = digPile(flatPile(18), -50, 30, 4);
    expect(dug.heights[0]).toBeCloseTo(4);
    expect(dug.heights[col(28)]).toBeCloseTo(4);
    const { pile: end } = digPile(flatPile(18), 380, 999, 4);
    expect(end.heights[end.heights.length - 1]).toBeCloseTo(4);
  });
});

// ---------- the excavator ----------

const MAX = 22;
const GROUND_Y = 600;

/** A ground pile along y = GROUND_Y, every column at `h`. */
function ground(width: number, h: number): Pile {
  const pile = createPile(null, 0, GROUND_Y, width, MAX);
  return { ...pile, heights: pile.heights.map(() => h) };
}

/** A ground pile with smooth bumps (height `peak`) centred at each x in `peaks`, `base` elsewhere. */
function bumpy(width: number, peaks: number[], base = 4, peak = 20): Pile {
  const pile = createPile(null, 0, GROUND_Y, width, MAX);
  const heights = pile.heights.map((_, i) => {
    const x = i * PILE_RESOLUTION;
    const near = Math.min(...peaks.map((p) => Math.abs(p - x)));
    return near < 60 ? base + (peak - base) * (1 - near / 60) : base;
  });
  return { ...pile, heights };
}

const fixed = (v: number) => () => v;
const sum = (p: Pile) => p.heights.reduce((a, b) => a + b, 0);

function trip(over: Partial<Trip> = {}): Trip {
  return { dir: 1, x: 300, stops: [], stage: "drive", t: 0, load: 0, tipX: 0, waveLeft: 0, ...over };
}

describe("planStops and createTrip", () => {
  it("picks 2 to 4 stops depending on the width", () => {
    const expected: [number, number][] = [[480, 2], [800, 2], [1199, 2], [1200, 3], [1440, 3], [1600, 4], [1920, 4]];
    for (const [w, n] of expected) {
      expect(stopCount(w)).toBe(n);
      expect(planStops(ground(w, 15), w, 1)).toHaveLength(n);
    }
  });

  it("keeps every stop inside the window and at least one patch apart", () => {
    for (const w of [480, 800, 1440, 1920]) {
      const stops = planStops(ground(w, 15), w, 1);
      for (const s of stops) {
        expect(s).toBeGreaterThanOrEqual(PATCH / 2);
        expect(s).toBeLessThanOrEqual(w - PATCH / 2);
      }
      for (let i = 1; i < stops.length; i++) expect((stops[i] ?? 0) - (stops[i - 1] ?? 0)).toBeGreaterThanOrEqual(PATCH);
    }
  });

  it("digs where the snow is deepest in each part of the window", () => {
    const stops = planStops(bumpy(1440, [300, 700, 1200]), 1440, 1);
    expect(stops).toHaveLength(3);
    [300, 700, 1200].forEach((x, i) => expect(Math.abs((stops[i] ?? 0) - x)).toBeLessThanOrEqual(8));
  });

  it("lists the stops in driving order", () => {
    const right = planStops(bumpy(1440, [300, 700, 1200]), 1440, 1);
    const left = planStops(bumpy(1440, [300, 700, 1200]), 1440, -1);
    expect(left).toEqual([...right].reverse());
  });

  it("drives in from a random side, starting fully off screen", () => {
    const g = ground(800, 15);
    const fromLeft = createTrip(800, g, fixed(0.2));
    expect(fromLeft.dir).toBe(1);
    expect(diggerBounds(diggerPose(fromLeft, GROUND_Y, MAX)).right).toBeLessThanOrEqual(0);
    const fromRight = createTrip(800, g, fixed(0.8));
    expect(fromRight.dir).toBe(-1);
    expect(diggerBounds(diggerPose(fromRight, GROUND_Y, MAX)).left).toBeGreaterThanOrEqual(800);
    expect(fromLeft).toMatchObject({ stage: "drive", t: 0, load: 0, waveLeft: 0 });
  });
});

describe("diggerPose", () => {
  it("carries the bucket above the snow while driving", () => {
    const teeth = worldPoint(diggerPose(trip(), GROUND_Y, MAX), diggerPose(trip(), GROUND_Y, MAX).teeth);
    expect(teeth.y).toBeLessThan(GROUND_Y - MAX);
  });

  it("puts the bucket on the dig line, in front of the tracks, during the drag", () => {
    const floorY = GROUND_Y - FLOOR * MAX;
    for (const t of [SCOOP.lower + 0.01, SCOOP.lower + SCOOP.drag / 2, SCOOP.lower + SCOOP.drag - 0.01]) {
      const pose = diggerPose(trip({ stage: "dig", t }), GROUND_Y, MAX);
      const teeth = worldPoint(pose, pose.teeth);
      expect(Math.abs(teeth.y - floorY)).toBeLessThan(0.5);
      expect(teeth.x).toBeGreaterThanOrEqual(300 + TRACK_FRONT + DIG_NEAR - 0.5);
      expect(teeth.x).toBeLessThanOrEqual(300 + TRACK_FRONT + DIG_REACH + 0.5);
    }
  });

  it("clamps a target out of reach instead of breaking", () => {
    for (const target of [{ x: 900, y: 0 }, { x: SHOULDER.x, y: SHOULDER.y }]) {
      const { elbow, wrist } = solveArm(target);
      for (const v of [elbow.x, elbow.y, wrist.x, wrist.y]) expect(Number.isFinite(v)).toBe(true);
      expect(Math.hypot(wrist.x - SHOULDER.x, wrist.y - SHOULDER.y)).toBeLessThanOrEqual(L1 + L2 + 0.01);
    }
  });

  it("mirrors when driving left", () => {
    for (const t of [0, 0.8, 1.5]) {
      const r = diggerPose(trip({ stage: "dig", t }), GROUND_Y, MAX);
      const l = diggerPose(trip({ stage: "dig", t, dir: -1 }), GROUND_Y, MAX);
      const a = worldPoint(r, r.teeth);
      const b = worldPoint(l, l.teeth);
      expect(b.x - 300).toBeCloseTo(-(a.x - 300));
      expect(b.y).toBeCloseTo(a.y);
    }
  });
});

describe("stepTrip", () => {
  const ctx = (g: Pile, width = 1440) => ({ ground: g, width, maxDepth: MAX });

  it("drives at a steady speed toward the next stop, then stops to dig there", () => {
    const g = ground(1440, 18);
    let t = trip({ x: 0, stops: [600] });
    t = stepTrip(t, 0.5, ctx(g)).trip;
    expect(t.x).toBeCloseTo(SPEED * 0.5);
    for (let i = 0; i < 200 && t.stage === "drive"; i++) t = stepTrip(t, 0.05, ctx(g)).trip;
    expect(t.stage).toBe("dig");
    expect(t.x).toBeCloseTo(600 - PATCH_CENTER);
  });

  it("clears snow only while dragging the bucket, across the whole patch", () => {
    let g = ground(1440, 18);
    let t = trip({ x: 600 - PATCH_CENTER, stops: [600], stage: "dig", t: 0 });
    const clearedAt: number[] = [];
    for (let i = 0; i < 36; i++) {
      const before = sum(g);
      const start = t.t;
      const res = stepTrip(t, 0.05, ctx(g));
      if (sum(res.ground) < before - 1e-6) clearedAt.push(start);
      t = res.trip;
      g = res.ground;
    }
    expect(clearedAt.length).toBeGreaterThan(0);
    expect(Math.min(...clearedAt)).toBeGreaterThanOrEqual(SCOOP.lower - 1e-6);
    expect(Math.max(...clearedAt)).toBeLessThan(SCOOP.lower + SCOOP.drag);
    const floor = FLOOR * MAX;
    const x = 600 - PATCH_CENTER;
    for (let px = x + TRACK_FRONT + DIG_NEAR; px <= x + TRACK_FRONT + DIG_REACH; px += PILE_RESOLUTION) {
      expect(g.heights[col(px)] ?? 0).toBeLessThanOrEqual(floor + 1e-3);
    }
    expect(g.heights[col(x + TRACK_FRONT + DIG_REACH + DIG_SLOPE + 8)]).toBe(18);
  });

  it("records where the bucket was, and clears from there to where it is", () => {
    let g = ground(1440, 18);
    let t = trip({ x: 600 - PATCH_CENTER, stops: [600], stage: "dig", t: SCOOP.lower + 0.2 });
    const res = stepTrip(t, 0.05, ctx(g));
    const pose = diggerPose(res.trip, GROUND_Y, MAX);
    expect(res.trip.tipX).toBeCloseTo(worldPoint(pose, pose.teeth).x);
    // Everything between the old and new tip is down to the floor.
    const lo = Math.min(t.tipX || res.trip.tipX, res.trip.tipX);
    expect(res.ground.heights[col(lo + 2)] ?? 0).toBeLessThanOrEqual(FLOOR * MAX + 1e-3);
    g = res.ground;
    t = res.trip;
    expect(t.load).toBeGreaterThan(0);
  });

  it("fills the bucket as it digs, never past full", () => {
    let g = ground(1440, 22);
    let t = trip({ x: 0, stops: [300, 600, 900, 1200] });
    let maxLoad = 0;
    for (let i = 0; i < 1000; i++) {
      const res = stepTrip(t, 0.05, ctx(g));
      t = res.trip;
      g = res.ground;
      maxLoad = Math.max(maxLoad, t.load);
      expect(t.load).toBeLessThanOrEqual(1);
      expect(t.load).toBeGreaterThanOrEqual(0);
      if (res.done) break;
    }
    expect(maxLoad).toBeGreaterThan(0.5);
  });

  it("moves on after one scoop and is done only past the far edge", () => {
    let g = ground(800, 18);
    let t = trip({ x: 600 - PATCH_CENTER, stops: [600], stage: "dig", t: 0 });
    t = stepTrip(t, SCOOP_SECONDS - 0.01, ctx(g, 800)).trip;
    expect(t.stops).toEqual([600]);
    t = stepTrip(t, 0.02, ctx(g, 800)).trip;
    expect(t.stops).toEqual([]);
    expect(t.stage).toBe("drive");
    let done = false;
    for (let i = 0; i < 400 && !done; i++) {
      const res = stepTrip(t, 0.05, ctx(g, 800));
      if (!res.done) expect(res.trip.x - BACK).toBeLessThanOrEqual(800 + SPEED * 0.05);
      done = res.done;
      t = res.trip;
      g = res.ground;
    }
    expect(done).toBe(true);
    expect(t.x - BACK).toBeGreaterThan(800);
  });

  it("finishes a 1440 px trip in 20 seconds or less", () => {
    let g = ground(1440, 18);
    let t = createTrip(1440, g, fixed(0.2));
    expect(t.stops).toHaveLength(3);
    let time = 0;
    for (let done = false; !done && time < 60; time += 0.05) {
      const res = stepTrip(t, 0.05, ctx(g));
      done = res.done;
      t = res.trip;
      g = res.ground;
    }
    expect(time).toBeLessThanOrEqual(20);
  });

  it("returns a new trip and pile, leaving the inputs alone", () => {
    const g = ground(1440, 18);
    const before = Array.from(g.heights);
    const t = trip({ x: 600 - PATCH_CENTER, stops: [600], stage: "dig", t: SCOOP.lower + 0.1 });
    const snapshot = { ...t, stops: [...t.stops] };
    const res = stepTrip(t, 0.05, ctx(g));
    expect(res.trip).not.toBe(t);
    expect(t).toEqual(snapshot);
    expect(Array.from(g.heights)).toEqual(before);
  });
});

describe("drawDigger", () => {
  function recorder() {
    const points: [number, number][] = [];
    const fills: string[] = [];
    const ctx = new Proxy(
      {},
      {
        get(_target, key) {
          if (key === "moveTo" || key === "lineTo") return (x: number, y: number) => points.push([x, y]);
          if (key === "arc") return (x: number, y: number, r: number) => points.push([x - r, y - r], [x + r, y + r]);
          return () => undefined;
        },
        set(_target, key, value) {
          if (key === "fillStyle") fills.push(String(value));
          return true;
        },
      },
    ) as unknown as CanvasRenderingContext2D;
    return { ctx, points, fills };
  }

  it("draws inside its bounds in both directions, with or without snow in the bucket", () => {
    for (const dir of [1, -1] as const) {
      for (const load of [0, 1]) {
        for (const t of [0, 0.8, 1.5]) {
          const { ctx, points } = recorder();
          const pose = diggerPose(trip({ dir, load, stage: "dig", t }), GROUND_Y, MAX);
          expect(() => drawDigger(ctx, pose, { pile: "#abcdef" })).not.toThrow();
          const b = diggerBounds(pose);
          expect(points.length).toBeGreaterThan(10);
          for (const [x, y] of points) {
            expect(x).toBeGreaterThanOrEqual(b.left - 0.01);
            expect(x).toBeLessThanOrEqual(b.right + 0.01);
            expect(y).toBeGreaterThanOrEqual(b.top - 0.01);
            expect(y).toBeLessThanOrEqual(b.bottom + 0.01);
          }
        }
      }
    }
  });

  it("draws the heap of snow in the pile colour only when the bucket has some", () => {
    const empty = recorder();
    drawDigger(empty.ctx, diggerPose(trip({ load: 0 }), GROUND_Y, MAX), { pile: "#abcdef" });
    expect(empty.fills).not.toContain("#abcdef");
    const full = recorder();
    drawDigger(full.ctx, diggerPose(trip({ load: 1 }), GROUND_Y, MAX), { pile: "#abcdef" });
    expect(full.fills).toContain("#abcdef");
  });
});

describe("clicking the excavator", () => {
  const pose = (over: Partial<Trip> = {}) => diggerPose(trip(over), GROUND_Y, MAX);
  /** World point of a local point for the given pose. */
  const at = (p: ReturnType<typeof pose>, x: number, y: number) => worldPoint(p, { x, y });
  const mid = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

  it("hits the drawn machine: tracks, body, cab, boom, stick and bucket", () => {
    for (const dir of [1, -1] as const) {
      const p = pose({ dir });
      const parts = [
        at(p, 0, 5),
        at(p, -20, 18),
        at(p, 5, 35),
        worldPoint(p, mid(SHOULDER, p.elbow)),
        worldPoint(p, mid(p.elbow, p.wrist)),
        worldPoint(p, mid(p.teeth, p.wrist)),
      ];
      for (const q of parts) expect(hitDigger(p, q.x, q.y)).toBe(true);
    }
  });

  it("misses inside its box but outside its shape", () => {
    for (const dir of [1, -1] as const) {
      const p = pose({ dir });
      const b = diggerBounds(p);
      for (const q of [at(p, 60, 6), at(p, -30, 40)]) {
        expect(q.x).toBeGreaterThan(b.left);
        expect(q.x).toBeLessThan(b.right);
        expect(q.y).toBeGreaterThan(b.top);
        expect(q.y).toBeLessThan(b.bottom);
        expect(hitDigger(p, q.x, q.y)).toBe(false);
      }
      expect(hitDigger(p, b.right + 5, b.bottom - 2)).toBe(false);
    }
  });

  it("a wave lasts one second and never adds up", () => {
    const waving = waveTrip(trip());
    expect(waving.waveLeft).toBe(WAVE_SECONDS);
    const half = stepTrip(waving, 0.5, { ground: ground(1440, 18), width: 1440, maxDepth: MAX }).trip;
    expect(half.waveLeft).toBeCloseTo(0.5);
    expect(waveTrip(half).waveLeft).toBe(WAVE_SECONDS);
    expect(waveTrip(waving).waveLeft).toBe(WAVE_SECONDS);
  });

  it("stands still and digs nothing while waving", () => {
    const g = ground(1440, 18);
    const digging = trip({ x: 600 - PATCH_CENTER, stops: [600], stage: "dig", t: SCOOP.lower + 0.2 });
    const res = stepTrip(waveTrip(digging), 0.3, { ground: g, width: 1440, maxDepth: MAX });
    expect(res.trip.x).toBe(digging.x);
    expect(res.trip.t).toBe(digging.t);
    expect(Array.from(res.ground.heights)).toEqual(Array.from(g.heights));
    const driving = stepTrip(waveTrip(trip({ stops: [900] })), 0.3, { ground: g, width: 1440, maxDepth: MAX });
    expect(driving.trip.x).toBe(300);
  });

  it("swings its bucket while waving", () => {
    const still = pose();
    const swung = pose({ waveLeft: WAVE_SECONDS * 0.875 });
    expect(Math.abs(swung.bucketAngle - still.bucketAngle)).toBeGreaterThan(0.3);
  });
});
