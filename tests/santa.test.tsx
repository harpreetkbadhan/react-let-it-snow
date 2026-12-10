import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LetItSnow, SantaSleigh } from "../src";

function setReducedMotion(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: () => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
  });
}

const sleigh = (c: HTMLElement) => c.querySelector("[data-rlis-santa]");

describe("<SantaSleigh />", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setReducedMotion(false);
    vi.spyOn(Math, "random").mockReturnValue(0.5);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("flies in after the first delay, leaves after the flight, and comes back", () => {
    const { container } = render(<SantaSleigh firstDelay={2} interval={[5, 10]} duration={7} />);
    expect(sleigh(container)).toBeNull();
    act(() => vi.advanceTimersByTime(2000));
    expect(sleigh(container)).not.toBeNull();
    act(() => vi.advanceTimersByTime(7000));
    expect(sleigh(container)).toBeNull();
    // random 0.5 → 7.5 s between flights
    act(() => vi.advanceTimersByTime(7400));
    expect(sleigh(container)).toBeNull();
    act(() => vi.advanceTimersByTime(200));
    expect(sleigh(container)).not.toBeNull();
  });

  it("by default comes back every 20–30 s, not more often", () => {
    const { container } = render(<SantaSleigh firstDelay={0} />);
    act(() => vi.advanceTimersByTime(0));
    expect(sleigh(container)).not.toBeNull();
    act(() => vi.advanceTimersByTime(8000)); // default 8 s flight
    expect(sleigh(container)).toBeNull();
    // random 0.5 → 25 s between flights
    act(() => vi.advanceTimersByTime(24900));
    expect(sleigh(container)).toBeNull();
    act(() => vi.advanceTimersByTime(200));
    expect(sleigh(container)).not.toBeNull();
  });

  it("is decorative: hidden from screen readers and never blocks clicks", () => {
    const { container } = render(<SantaSleigh firstDelay={0} />);
    act(() => vi.advanceTimersByTime(0));
    const el = sleigh(container) as HTMLElement;
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.style.pointerEvents).toBe("none");
    expect(el.querySelector("svg")).not.toBeNull();
  });

  it("alternates direction between flights", () => {
    const { container } = render(<SantaSleigh firstDelay={0} interval={[1, 1]} duration={1} />);
    act(() => vi.advanceTimersByTime(0));
    const first = (sleigh(container) as HTMLElement).dataset.rlisSanta;
    act(() => vi.advanceTimersByTime(1000));
    act(() => vi.advanceTimersByTime(1000));
    const second = (sleigh(container) as HTMLElement).dataset.rlisSanta;
    expect(new Set([first, second])).toEqual(new Set(["ltr", "rtl"]));
  });

  it("stops its timers when removed", () => {
    const { unmount } = render(<SantaSleigh firstDelay={1} />);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("never flies for people who ask for reduced motion", () => {
    setReducedMotion(true);
    const { container } = render(<SantaSleigh firstDelay={0} />);
    act(() => vi.advanceTimersByTime(60000));
    expect(sleigh(container)).toBeNull();
  });

  it("is part of <LetItSnow /> and can be turned off", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const on = render(<LetItSnow santa={{ firstDelay: 0 }} />);
    act(() => vi.advanceTimersByTime(10));
    expect(sleigh(on.container)).not.toBeNull();
    on.unmount();
    const off = render(<LetItSnow santa={false} />);
    act(() => vi.advanceTimersByTime(60000));
    expect(sleigh(off.container)).toBeNull();
  });
});

describe("clicking the sleigh", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setReducedMotion(false);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  async function setup(santaProps = {}) {
    const { SnowProvider, Snowfall } = await import("../src");
    const { SnowContext } = await import("../src/react/context");
    const { useContext } = await import("react");
    const box: { engine: import("../src").SnowEngine | null } = { engine: null };
    function Probe() {
      box.engine = useContext(SnowContext)?.engine ?? null;
      return null;
    }
    const utils = render(
      <SnowProvider>
        <Snowfall />
        <SantaSleigh firstDelay={0} {...santaProps} />
        <Probe />
      </SnowProvider>,
    );
    act(() => vi.advanceTimersByTime(10));
    return { ...utils, box };
  }

  it("only the drawing catches clicks, and a click drops a present", async () => {
    const { container, box } = await setup();
    const wrapper = sleigh(container) as HTMLElement;
    const svg = wrapper.querySelector("svg") as SVGElement;
    const art = wrapper.querySelector("[data-rlis-santa-art]") as SVGElement;
    expect(wrapper.style.pointerEvents).toBe("none");
    expect(svg.style.pointerEvents).toBe("none");
    expect(art.style.pointerEvents.toLowerCase()).toBe("visiblepainted");
    expect(wrapper.querySelector("[tabindex]")).toBeNull();
    act(() => {
      art.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, clientX: 300, clientY: 80 }));
    });
    expect(box.engine?.inspect().presents).toHaveLength(1);
  });

  it("clickable: false turns it off", async () => {
    const { container } = await setup({ clickable: false });
    const art = (sleigh(container) as HTMLElement).querySelector("[data-rlis-santa-art]") as SVGElement;
    expect(art.style.pointerEvents).toBe("none");
  });
});
