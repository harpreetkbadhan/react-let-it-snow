import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SnowMenu, SnowProvider, Snowfall } from "../src";

function setup(props = {}) {
  return render(
    <SnowProvider>
      <Snowfall count={10} />
      <SnowMenu {...props} />
    </SnowProvider>,
  );
}

describe("<SnowMenu />", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it("starts as one small button and opens a menu of actions", async () => {
    setup();
    const toggle = await screen.findByRole("button", { name: "Snow controls" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).toBeNull();
    act(() => fireEvent.click(toggle));
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const items = screen.getAllByRole("menuitem").map((b) => b.textContent);
    expect(items).toEqual(["Pause", "Restart", "Gust of wind", "More snow", "Flake style", "Melt the snow"]);
  });

  it("actions work and the menu stays open; Pause becomes Resume", async () => {
    setup();
    act(() => fireEvent.click(screen.getByRole("button", { name: "Snow controls" })));
    act(() => fireEvent.click(screen.getByRole("menuitem", { name: "Pause" })));
    expect(screen.getByRole("menuitem", { name: "Resume" })).toBeInTheDocument();
  });

  it("closes with Escape and with a click outside", async () => {
    setup();
    const toggle = screen.getByRole("button", { name: "Snow controls" });
    act(() => fireEvent.click(toggle));
    act(() => fireEvent.keyDown(document, { key: "Escape" }));
    expect(screen.queryByRole("menu")).toBeNull();
    act(() => fireEvent.click(toggle));
    act(() => fireEvent.pointerDown(document.body));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("can sit in another corner and show only some actions", () => {
    setup({ corner: "bottom-left", actions: ["melt"] });
    const toggle = screen.getByRole("button", { name: "Snow controls" });
    expect(toggle.parentElement?.style.left).toBe("16px");
    act(() => fireEvent.click(toggle));
    expect(screen.getAllByRole("menuitem")).toHaveLength(1);
  });
});
