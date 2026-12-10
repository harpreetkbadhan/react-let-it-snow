import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SnowEngine } from "../src/engine/engine";
import { resolveOptions } from "../src/engine/defaults";
import { HOVER_BURST, hoverBurst } from "../src/engine/hover";

const opts = { radius: [1, 3] as const, speed: [20, 40] as const };

function seeded() {
  let n = 0;
  return () => ((n = (n * 9301 + 49297) % 233280) / 233280);
}

function hover(el: Element) {
  el.dispatchEvent(new MouseEvent("pointerover", { bubbles: true }));
}

function puffs(engine: SnowEngine) {
  return engine.inspect().flakes.filter((f) => f.puff).length;
}

describe("hoverBurst", () => {
  it("makes n kicked-up flakes along the top edge, moving up", () => {
    const flakes = hoverBurst({ left: 100, top: 200, width: 80 }, 10, opts, seeded());
    expect(flakes).toHaveLength(10);
    for (const f of flakes) {
      expect(f.puff).toBe(true);
      expect(f.x).toBeGreaterThanOrEqual(100);
      expect(f.x).toBeLessThanOrEqual(180);
      expect(f.y).toBeLessThanOrEqual(200);
      expect(f.y).toBeGreaterThan(190);
      expect(f.vyKick).toBeLessThan(0);
    }
  });

  it("makes nothing for n <= 0", () => {
    expect(hoverBurst({ left: 0, top: 0, width: 10 }, 0, opts, seeded())).toEqual([]);
    expect(hoverBurst({ left: 0, top: 0, width: 10 }, -3, opts, seeded())).toEqual([]);
  });
});

describe("snow on hover", () => {
  let button: HTMLButtonElement;
  let child: HTMLSpanElement;
  let outside: HTMLDivElement;

  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    vi.stubGlobal("requestAnimationFrame", () => 1);
    vi.stubGlobal("cancelAnimationFrame", () => {});
    Object.defineProperty(window, "innerWidth", { value: 800, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 600, configurable: true });
    button = document.createElement("button");
    button.setAttribute("data-snow-hover", "");
    child = document.createElement("span");
    button.appendChild(child);
    outside = document.createElement("div");
    document.body.append(button, outside);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  function start(options = {}) {
    const e = new SnowEngine(document.createElement("canvas"), { count: 5, ...options }, { rng: seeded() });
    e.start();
    return e;
  }

  it("is on for [data-snow-hover] by default", () => {
    expect(resolveOptions().hoverSelector).toBe("[data-snow-hover]");
  });

  it("bursts when the cursor enters, not while it moves inside, and again on re-entry", () => {
    const e = start();
    hover(child);
    expect(puffs(e)).toBe(HOVER_BURST);
    hover(button);
    hover(child);
    expect(puffs(e)).toBe(HOVER_BURST);
    hover(outside);
    hover(button);
    expect(puffs(e)).toBe(HOVER_BURST * 2);
    e.destroy();
  });

  it("ignores elements that don't match, and can use another selector", () => {
    const e = start({ hoverSelector: ".cta" });
    hover(button);
    expect(puffs(e)).toBe(0);
    outside.className = "cta";
    hover(outside);
    expect(puffs(e)).toBe(HOVER_BURST);
    e.destroy();
  });

  it("does nothing when off, paused, melting or not interactive", () => {
    for (const setup of [
      (e: SnowEngine) => e.setOptions({ hoverSelector: "" }),
      (e: SnowEngine) => e.setOptions({ interactive: false }),
      (e: SnowEngine) => e.pause(),
      (e: SnowEngine) => e.melt(),
    ]) {
      const e = start();
      setup(e);
      hover(button);
      expect(puffs(e)).toBe(0);
      e.destroy();
    }
  });

  it("never goes past the cap on kicked-up flakes", () => {
    const e = start();
    for (let i = 0; i < 50; i++) {
      hover(outside);
      hover(button);
    }
    expect(puffs(e)).toBeLessThanOrEqual(90);
    e.destroy();
  });

  it("the cursor moving onto the element doesn't blow the burst away", () => {
    button.getBoundingClientRect = () => ({ left: 100, top: 300, width: 120, height: 40, right: 220, bottom: 340, x: 100, y: 300, toJSON: () => ({}) });
    const e = start({ count: 0, ground: false });
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 60, clientY: 320 }));
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 160, clientY: 320 }));
    hover(button);
    for (let i = 0; i < 6; i++) e.step(0.016);
    const burst = e.inspect().flakes.filter((f) => f.puff);
    expect(burst).toHaveLength(HOVER_BURST);
    for (const f of burst) {
      expect(f.y).toBeLessThan(300);
      expect(f.x).toBeGreaterThan(80);
      expect(f.x).toBeLessThan(240);
    }
    e.destroy();
  });

  it("bursts again on re-entry after a pause or after the cursor left the window", () => {
    const e = start();
    hover(button);
    e.pause();
    hover(outside);
    hover(button);
    e.resume();
    hover(button);
    expect(puffs(e)).toBe(HOVER_BURST);
    hover(outside);
    hover(button);
    expect(puffs(e)).toBe(HOVER_BURST * 2);
    window.dispatchEvent(new MouseEvent("pointerout", { relatedTarget: null }));
    hover(button);
    expect(puffs(e)).toBe(HOVER_BURST * 3);
    e.destroy();
  });

  it("in a container, only elements inside it burst", () => {
    const box = document.createElement("div");
    const inner = document.createElement("button");
    inner.setAttribute("data-snow-hover", "");
    box.appendChild(inner);
    document.body.appendChild(box);
    const e = new SnowEngine(document.createElement("canvas"), { count: 0 }, { rng: seeded(), container: box });
    e.start();
    hover(button);
    expect(puffs(e)).toBe(0);
    hover(inner);
    expect(puffs(e)).toBe(HOVER_BURST);
    e.destroy();
  });

  it("stops listening after destroy", () => {
    const e = start();
    e.destroy();
    hover(button);
    expect(puffs(e)).toBe(0);
  });
});
