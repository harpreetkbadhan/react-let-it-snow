import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SnowMenu, SnowProvider } from "../src";
import { pickPlacement, spotRect } from "../src/react/menuPlacement";
import type { MenuPlacement } from "../src/react/menuPlacement";

const W = 800;
const H = 600;

/** Something already on the page, covering the given placements' spots. */
function thing(over: readonly MenuPlacement[], opts: { fixed?: boolean; tag?: string } = {}) {
  const el = document.createElement(opts.tag ?? "div");
  if (opts.fixed) el.style.position = "fixed";
  document.body.appendChild(el);
  return { el, rects: over.map((p) => spotRect(p, W, H)) };
}

/** Fake hit-testing: a point hits every thing whose spots contain it, then body and html. */
function stubHitTest(things: ReturnType<typeof thing>[]) {
  const fn = (x: number, y: number) => [
    ...things.filter((t) => t.rects.some((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)).map((t) => t.el),
    document.body,
    document.documentElement,
  ];
  Object.defineProperty(document, "elementsFromPoint", { configurable: true, value: fn });
}

describe("menu placement", () => {
  beforeEach(() => {
    // A 15px classic scrollbar: fixed elements are laid out against clientWidth, not innerWidth.
    Object.defineProperty(window, "innerWidth", { value: W + 15, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: H, configurable: true });
    Object.defineProperty(document.documentElement, "clientWidth", { value: W, configurable: true });
    Object.defineProperty(document.documentElement, "clientHeight", { value: H, configurable: true });
  });
  afterEach(() => {
    delete (document as unknown as Record<string, unknown>).elementsFromPoint;
    document.body.innerHTML = "";
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("keeps the chosen corner when the browser can't hit-test", () => {
    expect(pickPlacement("top-left", null, W, H)).toBe("top-left");
  });

  it("keeps the chosen corner when nothing is there", () => {
    stubHitTest([]);
    expect(pickPlacement("bottom-right", null, W, H)).toBe("bottom-right");
  });

  it("moves away from another floating element, to the next free corner", () => {
    stubHitTest([thing(["bottom-right"], { fixed: true })]);
    expect(pickPlacement("bottom-right", null, W, H)).toBe("bottom-left");
  });

  it("treats a button or link under the spot as taken, even if not floating", () => {
    stubHitTest([thing(["bottom-right"], { tag: "button" }), thing(["bottom-left"], { tag: "a" })]);
    (document.querySelector("a") as HTMLAnchorElement).href = "#x";
    expect(pickPlacement("bottom-right", null, W, H)).toBe("top-right");
  });

  it("plain page content under the spot doesn't count", () => {
    stubHitTest([thing(["bottom-right"])]);
    expect(pickPlacement("bottom-right", null, W, H)).toBe("bottom-right");
  });

  it("ignores things that cover most of the window, like a fixed app shell", () => {
    const shell = thing(["bottom-right", "bottom-left", "top-right", "top-left"], { fixed: true });
    shell.el.getBoundingClientRect = () => ({ left: 0, top: 0, width: W, height: H, right: W, bottom: H, x: 0, y: 0, toJSON: () => ({}) });
    shell.el.tabIndex = 0;
    stubHitTest([shell]);
    expect(pickPlacement("bottom-right", null, W, H)).toBe("bottom-right");
    // Plain content inside the shell doesn't count either; a real button inside it does.
    const content = { el: shell.el.appendChild(document.createElement("p")), rects: shell.rects };
    const button = { el: shell.el.appendChild(document.createElement("button")), rects: [spotRect("bottom-right", W, H)] };
    stubHitTest([button, content, shell]);
    expect(pickPlacement("bottom-right", null, W, H)).toBe("bottom-left");
  });

  it("ignores the snow's own passing decorations, like Santa", () => {
    const santa = thing(["bottom-right"], { fixed: true });
    santa.el.setAttribute("data-rlis-santa", "ltr");
    stubHitTest([santa]);
    expect(pickPlacement("bottom-right", null, W, H)).toBe("bottom-right");
  });

  it("ignores itself", () => {
    const own = thing(["bottom-right"], { fixed: true, tag: "button" });
    stubHitTest([own]);
    expect(pickPlacement("bottom-right", own.el, W, H)).toBe("bottom-right");
  });

  it("all corners taken: a tab on the right edge, else the left edge", () => {
    const corners = ["bottom-right", "bottom-left", "top-right", "top-left"] as const;
    stubHitTest([thing(corners, { fixed: true })]);
    expect(pickPlacement("bottom-right", null, W, H)).toBe("right-edge");
    stubHitTest([thing([...corners, "right-edge"], { fixed: true })]);
    expect(pickPlacement("bottom-right", null, W, H)).toBe("left-edge");
    stubHitTest([thing([...corners, "right-edge", "left-edge"], { fixed: true })]);
    expect(pickPlacement("bottom-right", null, W, H)).toBe("right-edge");
  });

  it("<SnowMenu /> moves out of the way, and checks again for widgets that load late", () => {
    vi.useFakeTimers();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    stubHitTest([]);
    render(
      <SnowProvider>
        <SnowMenu />
      </SnowProvider>,
    );
    act(() => vi.advanceTimersByTime(0));
    const root = () => screen.getByRole("button", { name: "Snow controls" }).parentElement as HTMLElement;
    expect(root().dataset.placement).toBe("bottom-right");
    const corners = ["bottom-right", "bottom-left", "top-right", "top-left"] as const;
    stubHitTest([thing(corners, { fixed: true })]);
    act(() => vi.advanceTimersByTime(6000));
    expect(root().dataset.placement).toBe("right-edge");
    expect(root().style.right).toBe("0px");
  });

  it("checks again when the menu closes and after a resize", () => {
    vi.useFakeTimers();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    stubHitTest([]);
    render(
      <SnowProvider>
        <SnowMenu />
      </SnowProvider>,
    );
    act(() => vi.advanceTimersByTime(0));
    const toggle = screen.getByRole("button", { name: "Snow controls" });
    const root = () => toggle.parentElement as HTMLElement;
    act(() => toggle.click());
    stubHitTest([thing(["bottom-right"], { fixed: true })]);
    act(() => vi.advanceTimersByTime(6000));
    expect(root().dataset.placement).toBe("bottom-right");
    act(() => toggle.click());
    act(() => vi.advanceTimersByTime(0));
    expect(root().dataset.placement).toBe("bottom-left");
    stubHitTest([thing(["bottom-left"], { fixed: true })]);
    act(() => {
      window.dispatchEvent(new Event("resize"));
      window.dispatchEvent(new Event("resize"));
      vi.advanceTimersByTime(50);
    });
    expect(root().dataset.placement).toBe("bottom-right");
  });

  it("can be put on an edge on purpose", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    render(
      <SnowProvider>
        <SnowMenu corner="left-edge" />
      </SnowProvider>,
    );
    const root = screen.getByRole("button", { name: "Snow controls" }).parentElement as HTMLElement;
    expect(root.dataset.placement).toBe("left-edge");
    expect(root.style.left).toBe("0px");
  });
});
