import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AUTO_PILE_SELECTOR, LetItSnow, inSeason } from "../src";

describe("inSeason", () => {
  it("always is always on", () => {
    expect(inSeason("always", new Date(2026, 6, 1))).toBe(true);
  });
  it("december is only December", () => {
    expect(inSeason("december", new Date(2026, 11, 24))).toBe(true);
    expect(inSeason("december", new Date(2026, 0, 2))).toBe(false);
  });
  it("new-year is 31 Dec 00:00 to 1 Jan 23:59 local time", () => {
    expect(inSeason("new-year", new Date(2026, 11, 30, 23, 59))).toBe(false);
    expect(inSeason("new-year", new Date(2026, 11, 31, 0, 0))).toBe(true);
    expect(inSeason("new-year", new Date(2027, 0, 1, 23, 59))).toBe(true);
    expect(inSeason("new-year", new Date(2027, 0, 2, 0, 0))).toBe(false);
  });

  it("winter is December to February", () => {
    expect(inSeason("winter", new Date(2027, 1, 10))).toBe(true);
    expect(inSeason("winter", new Date(2027, 2, 1))).toBe(false);
  });
});

describe("<LetItSnow />", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("renders snow and a small menu button with no setup, and no lights", async () => {
    const { container } = render(<LetItSnow />);
    expect(await screen.findByRole("button", { name: "Snow controls" })).toBeInTheDocument();
    expect(screen.queryByRole("toolbar")).toBeNull();
    expect(container.querySelector("canvas")).not.toBeNull();
    expect(container.querySelector(".rlis-bulb")).toBeNull();
  });

  it("passes digger to the snow: off by default, on with the prop", async () => {
    const { SnowEngine } = await import("../src/engine/engine");
    const setOptions = vi.spyOn(SnowEngine.prototype, "setOptions");
    const lastDigger = () => setOptions.mock.calls[setOptions.mock.calls.length - 1]?.[0].digger;
    const { unmount } = render(<LetItSnow />);
    await screen.findByRole("button", { name: "Snow controls" });
    expect(lastDigger()).toBe(false);
    unmount();
    render(<LetItSnow digger />);
    await screen.findByRole("button", { name: "Snow controls" });
    expect(lastDigger()).toBe(true);
  });

  it("lights={true} adds the lights", async () => {
    const { container } = render(<LetItSnow lights />);
    await screen.findByRole("button", { name: "Snow controls" });
    expect(container.querySelectorAll(".rlis-bulb").length).toBeGreaterThan(0);
  });

  it("only piles on elements marked data-snow-pile, not every header/footer", () => {
    expect(AUTO_PILE_SELECTOR).toBe("[data-snow-pile]");
  });

  it("controls='bar' shows the full button bar", async () => {
    render(<LetItSnow controls="bar" />);
    expect(await screen.findByRole("toolbar", { name: "Snow controls" })).toBeInTheDocument();
  });

  it("lights and controls can be turned off or configured", async () => {
    const { container } = render(<LetItSnow lights={false} controls={{ actions: ["pause"] }} />);
    expect(await screen.findByRole("button", { name: "Pause" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Restart" })).toBeNull();
    expect(container.querySelector(".rlis-bulb")).toBeNull();
  });

  it("controls={false} shows no buttons", async () => {
    const { container } = render(<LetItSnow controls={false} />);
    await vi.waitFor(() => expect(container.querySelector("canvas")).not.toBeNull());
    expect(screen.queryByRole("toolbar")).toBeNull();
    expect(screen.queryByRole("button", { name: "Snow controls" })).toBeNull();
  });

  it("shows nothing out of season", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 6, 1));
    const { container } = render(<LetItSnow season="december" />);
    await Promise.resolve();
    expect(container.innerHTML).toBe("");
  });
});
