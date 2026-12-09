import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Fireworks, FireworksEngine, LetItSnow } from "../src";

function setReducedMotion(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: () => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
  });
}

describe("<Fireworks />", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setReducedMotion(false);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("launches on its own every few seconds", () => {
    const launch = vi.spyOn(FireworksEngine.prototype, "launch");
    render(<Fireworks interval={[1, 1]} />);
    act(() => vi.advanceTimersByTime(3500));
    expect(launch.mock.calls.length).toBeGreaterThanOrEqual(2);
  });

  it("a click launches one there, without swallowing the click", () => {
    const launch = vi.spyOn(FireworksEngine.prototype, "launch");
    render(<Fireworks />);
    act(() => vi.advanceTimersByTime(20));
    const e = new MouseEvent("pointerdown", { bubbles: true, cancelable: true, clientX: 120, clientY: 80 });
    act(() => {
      document.body.dispatchEvent(e);
    });
    expect(launch).toHaveBeenCalledWith(120, 80);
    expect(e.defaultPrevented).toBe(false);
  });

  it("is a click-through, hidden canvas; nothing for reduced motion; cleans up", () => {
    const destroy = vi.spyOn(FireworksEngine.prototype, "destroy");
    const { container, unmount } = render(<Fireworks />);
    const canvas = container.querySelector("canvas[data-rlis-fireworks]") as HTMLCanvasElement;
    expect(canvas.style.pointerEvents).toBe("none");
    expect(canvas.getAttribute("aria-hidden")).toBe("true");
    unmount();
    expect(destroy).toHaveBeenCalled();
    setReducedMotion(true);
    const reduced = render(<Fireworks />);
    expect(reduced.container.querySelector("canvas")).toBeNull();
  });

  it("<LetItSnow season='new-year'> shows fireworks on 31 Dec and snow on 30 Dec", () => {
    vi.setSystemTime(new Date(2026, 11, 31, 20));
    const nye = render(<LetItSnow season="new-year" />);
    act(() => vi.advanceTimersByTime(20));
    expect(nye.container.querySelectorAll("canvas[data-rlis-fireworks]")).toHaveLength(1);
    expect(nye.container.querySelectorAll("canvas")).toHaveLength(1);
    nye.unmount();
    vi.setSystemTime(new Date(2027, 0, 1, 0, 5));
    const nyd = render(<LetItSnow season="new-year" countdown />);
    act(() => vi.advanceTimersByTime(20));
    expect(nyd.getByRole("status")).toHaveTextContent("Happy New Year!");
    nyd.unmount();
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 50));
    const eve = render(<LetItSnow season="new-year" countdown />);
    act(() => vi.advanceTimersByTime(20));
    expect(eve.getByRole("status")).toHaveTextContent("New Year's Eve");
    act(() => vi.advanceTimersByTime(15_000));
    expect(eve.getByRole("status")).toHaveTextContent("Happy New Year!");
    eve.unmount();
    vi.setSystemTime(new Date(2026, 11, 30, 23, 59, 50));
    const crossing = render(<LetItSnow season="new-year" />);
    act(() => vi.advanceTimersByTime(20));
    expect(crossing.container.querySelector("canvas[data-rlis-fireworks]")).toBeNull();
    act(() => vi.advanceTimersByTime(15_000));
    expect(crossing.container.querySelector("canvas[data-rlis-fireworks]")).not.toBeNull();
    crossing.unmount();
    vi.setSystemTime(new Date(2026, 11, 30, 20));
    const before = render(<LetItSnow season="new-year" />);
    act(() => vi.advanceTimersByTime(20));
    expect(before.container.querySelector("canvas[data-rlis-fireworks]")).toBeNull();
    expect(before.container.querySelector("canvas")).not.toBeNull();
  });
});
