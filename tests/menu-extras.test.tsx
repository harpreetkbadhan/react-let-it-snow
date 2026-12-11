import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LetItSnow, SnowMenu, SnowProvider, Snowfall } from "../src";

function openMenu() {
  act(() => fireEvent.click(screen.getByRole("button", { name: "Snow controls" })));
}

/** Every item in the open menu, in order (plain actions and on/off switches). */
function itemNames() {
  return Array.from(screen.getByRole("menu").querySelectorAll('[role^="menuitem"]')).map((b) => b.textContent);
}

function item(name: RegExp | string) {
  return screen.getByRole("menuitemcheckbox", { name });
}

describe("❄ menu extras", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it("lists the snow actions, a colour item, then decorations as on/off switches", async () => {
    render(<LetItSnow santa={false} />);
    await screen.findByRole("button", { name: "Snow controls" });
    openMenu();
    const names = itemNames();
    expect(names).toEqual([
      "Pause", "Restart", "Gust of wind", "More snow", "Flake style", "Colour: Auto", "Melt the snow",
      "Santa's sleigh", "Countdown", "Icicles", "Snowman", "Excavator", "Lights", "Snow on buttons",
    ]);
    expect(screen.getByRole("separator")).toBeInTheDocument();
    expect(item("Santa's sleigh")).toHaveAttribute("aria-checked", "false");
    expect(item("Snow on buttons")).toHaveAttribute("aria-checked", "true");
  });

  it("has an Excavator switch that turns the excavator on in the snow, whatever the site set", async () => {
    const { SnowEngine } = await import("../src/engine/engine");
    const setOptions = vi.spyOn(SnowEngine.prototype, "setOptions");
    const lastDigger = () => setOptions.mock.calls[setOptions.mock.calls.length - 1]?.[0].digger;
    render(<LetItSnow santa={false} />);
    await screen.findByRole("button", { name: "Snow controls" });
    openMenu();
    expect(item("Excavator")).toHaveAttribute("aria-checked", "false");
    expect(lastDigger()).toBe(false);
    act(() => fireEvent.click(item("Excavator")));
    expect(item("Excavator")).toHaveAttribute("aria-checked", "true");
    expect(lastDigger()).toBe(true);
  });

  it("hides the Excavator switch without ground snow, and lets sites relabel it", async () => {
    const { unmount } = render(<LetItSnow santa={false} ground={false} />);
    await screen.findByRole("button", { name: "Snow controls" });
    openMenu();
    expect(screen.queryByRole("menuitemcheckbox", { name: "Excavator" })).toBeNull();
    unmount();
    render(<LetItSnow santa={false} menu={{ labels: { digger: "Bagger" } }} />);
    await screen.findByRole("button", { name: "Snow controls" });
    openMenu();
    expect(item("Bagger")).toBeInTheDocument();
  });

  it("visitors can switch on an extra the site left off, and switch it off again", async () => {
    render(<LetItSnow santa={false} />);
    await screen.findByRole("button", { name: "Snow controls" });
    openMenu();
    expect(screen.queryByText(/Christmas/)).toBeNull();
    act(() => fireEvent.click(item("Countdown")));
    expect(item("Countdown")).toHaveAttribute("aria-checked", "true");
    expect(await screen.findByText(/Christmas/)).toBeInTheDocument();
    act(() => fireEvent.click(item("Countdown")));
    expect(screen.queryByText(/Christmas/)).toBeNull();
  });

  it("visitors can hide an extra the site turned on", async () => {
    const { container } = render(<LetItSnow lights />);
    await screen.findByRole("button", { name: "Snow controls" });
    expect(container.querySelector(".rlis-bulb")).not.toBeNull();
    openMenu();
    act(() => fireEvent.click(item("Lights")));
    expect(container.querySelector(".rlis-bulb")).toBeNull();
  });

  it("the colour item cycles through the themes", async () => {
    render(<LetItSnow theme="gold" santa={false} />);
    await screen.findByRole("button", { name: "Snow controls" });
    openMenu();
    act(() => fireEvent.click(screen.getByRole("menuitem", { name: "Colour: Gold" })));
    expect(screen.getByRole("menuitem", { name: "Colour: Auto" })).toBeInTheDocument();
    act(() => fireEvent.click(screen.getByRole("menuitem", { name: "Colour: Auto" })));
    expect(screen.getByRole("menuitem", { name: "Colour: Icy" })).toBeInTheDocument();
  });

  it("no colour item when the site set a fixed colour", async () => {
    render(<LetItSnow color="#ff0000" santa={false} />);
    await screen.findByRole("button", { name: "Snow controls" });
    openMenu();
    expect(screen.queryByRole("menuitem", { name: /Colour/ })).toBeNull();
  });

  it("the site can still choose which items appear", async () => {
    render(<LetItSnow santa={false} menu={{ actions: ["pause", "countdown"] }} />);
    await screen.findByRole("button", { name: "Snow controls" });
    openMenu();
    expect(itemNames()).toEqual(["Pause", "Countdown"]);
  });

  it("a plain <SnowMenu /> outside <LetItSnow /> shows only the snow actions", () => {
    render(
      <SnowProvider>
        <Snowfall count={5} />
        <SnowMenu />
      </SnowProvider>,
    );
    openMenu();
    expect(itemNames()).toEqual([
      "Pause", "Restart", "Gust of wind", "More snow", "Flake style", "Melt the snow",
    ]);
    expect(screen.queryByRole("separator")).toBeNull();
  });
});
