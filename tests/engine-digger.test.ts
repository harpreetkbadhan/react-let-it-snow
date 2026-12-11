import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SnowEngine } from "../src/engine/engine";
import { MAX_FRAME_DT, PILE_RESOLUTION } from "../src/engine/defaults";
import { PATCH, SPEED, TRIGGER, diggerPose, worldPoint } from "../src/engine/digger";
import type { Trip } from "../src/engine/digger";
import type { Pile, SnowOptions } from "../src/engine/types";

const MAX = 22;
const DT = 0.05;

function makeEngine(options: Partial<SnowOptions> = {}) {
  const canvas = document.createElement("canvas");
  let n = 7;
  const rng = () => ((n = (n * 9301 + 49297) % 233280) / 233280);
  return new SnowEngine(canvas, { digger: true, ...options }, { rng });
}

function size(w: number, h: number) {
  Object.defineProperty(window, "innerWidth", { value: w, configurable: true });
  Object.defineProperty(window, "innerHeight", { value: h, configurable: true });
}

const groundOf = (e: SnowEngine): Pile | undefined => e.inspect().piles.find((p) => p.el === null);
const tripOf = (e: SnowEngine): Trip | null => e.inspect().digger;
const average = (e: SnowEngine) => {
  const g = groundOf(e);
  return g ? g.heights.reduce((a, b) => a + b, 0) / g.heights.length : 0;
};
const full = TRIGGER * MAX;

/** Step until `done()` or the time runs out; returns the simulated seconds taken. */
function until(e: SnowEngine, done: () => boolean, maxSeconds = 600): number {
  let t = 0;
  for (; t < maxSeconds && !done(); t += DT) e.step(DT);
  return t;
}

/** Fill the ground past the trigger quickly (lots of flakes, excavator off), then go back to calm snow. */
function fill(e: SnowEngine, target = full + 0.5) {
  e.setOptions({ digger: false, count: 1200 });
  until(e, () => average(e) >= target, 300);
  e.setOptions({ count: 90 });
}

/** Fill, then turn the excavator on and wait for it to set off. */
function startTrip(e: SnowEngine): Trip {
  fill(e);
  e.setOptions({ digger: true });
  until(e, () => tripOf(e) !== null, 10);
  const trip = tripOf(e);
  if (!trip) throw new Error("no trip started");
  return trip;
}

describe("excavator in the engine", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    size(800, 600);
  });
  afterEach(() => vi.restoreAllMocks());

  it("comes only once the ground snow averages 70% of its maximum", () => {
    const e = makeEngine({ count: 1200 });
    e.start();
    let started = false;
    until(e, () => {
      if (tripOf(e)) started = true;
      else expect(started).toBe(false);
      return started;
    }, 120);
    expect(started).toBe(true);
    expect(average(e)).toBeGreaterThanOrEqual(full);
    e.destroy();
  });

  it("never comes while the snow is shallow", () => {
    const e = makeEngine({ count: 1200 });
    e.start();
    until(e, () => {
      if (average(e) < full) expect(tripOf(e)).toBeNull();
      return average(e) >= full;
    }, 120);
    e.destroy();
  });

  it("never comes when the option is off", () => {
    const e = makeEngine({ digger: false });
    e.start();
    fill(e, MAX * 0.9);
    until(e, () => false, 5);
    expect(tripOf(e)).toBeNull();
    e.destroy();
  });

  it("doesn't come straight back when the snow is still deep after a trip", () => {
    const e = makeEngine();
    e.start();
    startTrip(e);
    // Snow pours down during the trip, so it is still deep when the excavator leaves.
    e.setOptions({ count: 1200 });
    until(e, () => tripOf(e) === null, 60);
    e.setOptions({ count: 90 });
    expect(tripOf(e)).toBeNull();
    expect(average(e)).toBeGreaterThanOrEqual(full);
    until(e, () => false, 30);
    expect(tripOf(e)).toBeNull();
    e.destroy();
  });

  it("keeps coming back while it keeps snowing, even when the snow stays deep", () => {
    const e = makeEngine();
    e.start();
    let trips = 0;
    let out = false;
    until(e, () => {
      const now = tripOf(e) !== null;
      if (now && !out) trips++;
      out = now;
      return trips >= 3;
    }, 600);
    expect(trips).toBe(3);
    e.destroy();
  });

  it("comes back for the next clearing once the snow has built up again", () => {
    const e = makeEngine();
    e.start();
    startTrip(e);
    until(e, () => tripOf(e) === null, 60);
    expect(average(e)).toBeLessThan(full);
    const wait = until(e, () => tripOf(e) !== null, 400);
    expect(tripOf(e)).not.toBeNull();
    // As much snow as first called it has to fall again: about as long as the first fill (92 s at 800 px).
    expect(wait).toBeGreaterThan(45);
    e.destroy();
  });

  it("doesn't come without ground snow, and leaves when ground snow is turned off", () => {
    const e = makeEngine({ ground: false, count: 1200 });
    e.start();
    until(e, () => false, 10);
    expect(tripOf(e)).toBeNull();
    e.destroy();

    const f = makeEngine();
    f.start();
    startTrip(f);
    f.setOptions({ ground: false });
    expect(tripOf(f)).toBeNull();
    f.destroy();
  });

  it("doesn't come on narrow windows, and leaves when the window gets narrow", () => {
    size(400, 600);
    const e = makeEngine();
    e.start();
    fill(e);
    e.setOptions({ digger: true });
    until(e, () => false, 5);
    expect(tripOf(e)).toBeNull();
    e.destroy();

    size(800, 600);
    const f = makeEngine();
    f.start();
    startTrip(f);
    size(400, 600);
    window.dispatchEvent(new Event("resize"));
    expect(tripOf(f)).toBeNull();
    f.destroy();
  });

  it("leaves at once when turned off, and the snow it dug stays dug", () => {
    const e = makeEngine();
    e.start();
    startTrip(e);
    until(e, () => tripOf(e)?.stage === "dig" && (tripOf(e)?.t ?? 0) > 1.3, 30);
    const dug = Array.from(groundOf(e)?.heights ?? []);
    e.setOptions({ digger: false });
    expect(tripOf(e)).toBeNull();
    expect(Array.from(groundOf(e)?.heights ?? [])).toEqual(dug);
    e.destroy();
  });

  it("keeps its place through pause and resume", () => {
    const e = makeEngine();
    e.start();
    startTrip(e);
    until(e, () => false, 1);
    const x = tripOf(e)?.x;
    e.pause();
    e.resume();
    expect(tripOf(e)?.x).toBe(x);
    e.destroy();
  });

  it("finishes its trip while the snow melts, but starts no new one", () => {
    const e = makeEngine();
    e.start();
    startTrip(e);
    e.melt();
    const finished = () => (e as unknown as { isFinished(): boolean }).isFinished();
    until(e, () => tripOf(e) === null, 60);
    expect(tripOf(e)).toBeNull();
    until(e, finished, 60);
    expect(finished()).toBe(true);
    expect(tripOf(e)).toBeNull();
    e.destroy();
  });

  it("melting waits for a running trip before the loop may stop", () => {
    const e = makeEngine();
    e.start();
    startTrip(e);
    e.melt();
    until(e, () => false, 10); // the snow has melted away by now
    const finished = (e as unknown as { isFinished(): boolean }).isFinished();
    expect(finished).toBe(tripOf(e) === null);
    e.destroy();
  });

  it("waits for fresh snow, not a timer: no new snow means no new trip", () => {
    const e = makeEngine();
    e.start();
    startTrip(e);
    until(e, () => tripOf(e) === null, 60);
    // Deep snow but no snowfall: it must not come back.
    e.setOptions({ count: 0 });
    const g = groundOf(e);
    expect(g).toBeDefined();
    until(e, () => false, 120);
    expect(tripOf(e)).toBeNull();
    e.destroy();
  });

  it("restart sends it away and starts counting fresh snow again", () => {
    const e = makeEngine();
    e.start();
    startTrip(e);
    e.restart();
    expect(tripOf(e)).toBeNull();
    expect((e as unknown as { fallen: number }).fallen).toBe(0);
    e.destroy();
  });

  it("doesn't jump after a hidden tab comes back", () => {
    const e = makeEngine();
    e.start();
    startTrip(e);
    until(e, () => tripOf(e)?.stage === "drive", 5);
    const x = tripOf(e)?.x ?? 0;
    e.step(30);
    expect(Math.abs((tripOf(e)?.x ?? 0) - x)).toBeLessThanOrEqual(MAX_FRAME_DT * SPEED + 1e-6);
    e.destroy();
  });

  it("lets a present resting on the snow sink into a dug patch", () => {
    const e = makeEngine();
    e.start();
    const trip = startTrip(e);
    const stop = trip.stops[0] ?? 0;
    e.dropPresent(stop, 500);
    until(e, () => e.inspect().presents[0]?.landed === true, 3);
    const before = e.inspect().presents[0]?.y ?? 0;
    until(e, () => (tripOf(e)?.stops[0] ?? -1) !== stop, 20);
    const after = e.inspect().presents[0]?.y ?? 0;
    expect(after).toBeGreaterThan(before + 3);
    e.destroy();
  });
});

describe("one trip clears enough snow (SC-002)", () => {
  beforeEach(() => vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null));
  afterEach(() => vi.restoreAllMocks());

  for (const [w, h] of [[800, 600], [1440, 900], [1920, 1080]] as const) {
    it(`at ${w}×${h} with default snow`, () => {
      size(w, h);
      const e = makeEngine();
      e.start();
      until(e, () => tripOf(e) !== null, 900);
      const trip = tripOf(e);
      expect(trip).not.toBeNull();
      const stops = [...(trip?.stops ?? [])].sort((a, b) => a - b);
      until(e, () => tripOf(e) === null, 60);
      expect(tripOf(e)).toBeNull();
      expect(average(e)).toBeLessThan(full);
      const g = groundOf(e);
      const at = (x: number) => g?.heights[Math.round(x / PILE_RESOLUTION)] ?? 0;
      stops.forEach((s, i) => {
        const next = stops[i + 1];
        const beside = next === undefined ? s - PATCH * 1.5 : (s + next) / 2;
        expect(at(s)).toBeLessThan(at(beside));
      });
      e.destroy();
    }, 60_000);
  }
});

describe("clicking the excavator in the engine", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    size(800, 600);
  });
  afterEach(() => vi.restoreAllMocks());

  /** Screen point of a local point on the machine as it stands now. */
  function onMachine(e: SnowEngine, x = 5, y = 35) {
    const t = tripOf(e);
    if (!t) throw new Error("no trip");
    return worldPoint(diggerPose(t, 600, MAX), { x, y });
  }

  /** A trip parked mid-screen, so the machine is fully visible. */
  function visibleTrip(e: SnowEngine) {
    startTrip(e);
    until(e, () => {
      const t = tripOf(e);
      return t !== null && t.x > 200 && t.x < 600;
    }, 20);
  }

  function press(target: EventTarget, x: number, y: number) {
    const init = { bubbles: true, cancelable: true, clientX: x, clientY: y };
    const down = new MouseEvent("pointerdown", init);
    target.dispatchEvent(down);
    target.dispatchEvent(new MouseEvent("pointerup", init));
    const click = new MouseEvent("click", init);
    target.dispatchEvent(click);
    return { down, click };
  }

  it("waves when its drawn shape is clicked, and the page under it doesn't get the click", () => {
    const e = makeEngine();
    e.start();
    visibleTrip(e);
    const link = document.createElement("a");
    document.body.appendChild(link);
    const seen: string[] = [];
    for (const type of ["pointerdown", "pointerup", "click"]) link.addEventListener(type, () => seen.push(type));
    const p = onMachine(e);
    const { down, click } = press(link, p.x, p.y);
    expect(tripOf(e)?.waveLeft).toBeGreaterThan(0);
    expect(down.defaultPrevented).toBe(true);
    expect(click.defaultPrevented).toBe(true);
    expect(seen).toEqual([]);
    link.remove();
    e.destroy();
  });

  it("lets a click beside the machine through to the page", () => {
    const e = makeEngine();
    e.start();
    visibleTrip(e);
    const link = document.createElement("a");
    document.body.appendChild(link);
    const seen: string[] = [];
    for (const type of ["pointerdown", "click"]) link.addEventListener(type, () => seen.push(type));
    const p = onMachine(e, 60, 6); // under the raised arm
    const { down } = press(link, p.x, p.y);
    expect(tripOf(e)?.waveLeft).toBe(0);
    expect(down.defaultPrevented).toBe(false);
    expect(seen).toEqual(["pointerdown", "click"]);
    link.remove();
    e.destroy();
  });

  it("stops only the click that belongs to its own press, for at most 600 ms", () => {
    const now = vi.spyOn(performance, "now").mockReturnValue(1000);
    const e = makeEngine();
    e.start();
    visibleTrip(e);
    const p = onMachine(e);
    const init = { bubbles: true, cancelable: true, clientX: p.x, clientY: p.y };
    document.body.dispatchEvent(new MouseEvent("pointerdown", init));
    now.mockReturnValue(1700); // the click comes too late to belong to that press
    const late = new MouseEvent("click", { ...init, clientX: 5, clientY: 5 });
    document.body.dispatchEvent(late);
    expect(late.defaultPrevented).toBe(false);
    // A click after a claimed click clears the mark too.
    now.mockReturnValue(2000);
    document.body.dispatchEvent(new MouseEvent("pointerdown", init));
    const own = new MouseEvent("click", init);
    document.body.dispatchEvent(own);
    expect(own.defaultPrevented).toBe(true);
    const next = new MouseEvent("click", { ...init, clientX: 5, clientY: 5 });
    document.body.dispatchEvent(next);
    expect(next.defaultPrevented).toBe(false);
    e.destroy();
  });

  it("listens for clicks only while it is out", () => {
    const add = vi.spyOn(window, "addEventListener");
    const remove = vi.spyOn(window, "removeEventListener");
    const clickListeners = (spy: typeof add) => spy.mock.calls.filter(([type, , opts]) => type === "click" && opts === true).length;
    const e = makeEngine();
    e.start();
    fill(e);
    expect(clickListeners(add)).toBe(0);
    e.setOptions({ digger: true });
    until(e, () => tripOf(e) !== null, 10);
    expect(clickListeners(add)).toBe(1);
    until(e, () => tripOf(e) === null, 60);
    expect(clickListeners(remove)).toBe(1);
    e.destroy();
  });

  it("removes its click listeners when destroyed mid-trip", () => {
    const remove = vi.spyOn(window, "removeEventListener");
    const e = makeEngine();
    e.start();
    startTrip(e);
    e.destroy();
    expect(remove.mock.calls.some(([type, , opts]) => type === "pointerdown" && opts === true)).toBe(true);
  });

  it("doesn't hide the event from the page's other window listeners", () => {
    const e = makeEngine();
    e.start();
    visibleTrip(e);
    const seen: string[] = [];
    const other = () => seen.push("other");
    window.addEventListener("pointerdown", other, true);
    const p = onMachine(e);
    press(document.body, p.x, p.y);
    expect(seen).toEqual(["other"]);
    window.removeEventListener("pointerdown", other, true);
    e.destroy();
  });
});

describe("dig() sends the excavator out now", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    size(800, 600);
  });
  afterEach(() => vi.restoreAllMocks());

  it("starts a trip at once, even on shallow snow", () => {
    const e = makeEngine();
    e.start();
    expect(average(e)).toBeLessThan(full);
    e.dig();
    expect(tripOf(e)).not.toBeNull();
    e.destroy();
  });

  it("does nothing when the excavator can't be out, or already is", () => {
    const cases: [string, Partial<SnowOptions>, number][] = [
      ["off", { digger: false }, 800],
      ["no ground", { ground: false }, 800],
      ["narrow", {}, 400],
    ];
    for (const [, options, width] of cases) {
      size(width, 600);
      const e = makeEngine(options);
      e.start();
      e.dig();
      expect(tripOf(e)).toBeNull();
      e.destroy();
    }
    size(800, 600);
    const melting = makeEngine();
    melting.start();
    melting.melt();
    melting.dig();
    expect(tripOf(melting)).toBeNull();
    melting.destroy();

    const busy = makeEngine();
    busy.start();
    busy.dig();
    until(busy, () => false, 2);
    const trip = tripOf(busy);
    busy.dig();
    expect(tripOf(busy)).toBe(trip);
    busy.destroy();
  });

  it("after a dig() trip, the normal snowfall rule applies", () => {
    const e = makeEngine();
    e.start();
    e.dig();
    until(e, () => tripOf(e) === null, 60);
    expect((e as unknown as { fallen: number }).fallen).toBe(0);
    until(e, () => false, 20);
    expect(tripOf(e)).toBeNull();
    e.destroy();
  });
});
