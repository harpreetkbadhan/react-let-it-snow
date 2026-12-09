import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Icicles, LetItSnow } from "../src";

describe("<Icicles />", () => {
  beforeEach(() => {
    Object.defineProperty(window, "innerWidth", { value: 1000, configurable: true });
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
    });
  });
  afterEach(() => vi.restoreAllMocks());

  const icicles = (c: HTMLElement) => Array.from(c.querySelectorAll("path[data-icicle]"));

  it("hangs about one icicle per 28 px across the window", () => {
    const { container } = render(<Icicles />);
    act(() => {});
    expect(icicles(container)).toHaveLength(Math.ceil(1000 / 28));
  });

  it("density changes the count; lengths are the same on every render", () => {
    const { container, rerender } = render(<Icicles density={50} />);
    act(() => {});
    const first = icicles(container).map((p) => p.getAttribute("d"));
    expect(first).toHaveLength(20);
    rerender(<Icicles density={50} />);
    expect(icicles(container).map((p) => p.getAttribute("d"))).toEqual(first);
    expect(new Set(first).size).toBeGreaterThan(5);
  });

  it("is decorative and click-through", () => {
    const { container } = render(<Icicles />);
    act(() => {});
    const root = container.querySelector("[data-rlis-icicles]") as HTMLElement;
    expect(root.getAttribute("aria-hidden")).toBe("true");
    expect(root.style.pointerEvents).toBe("none");
  });

  it("a colour overrides the automatic one, and the glint stops for reduced motion", () => {
    const { container } = render(<Icicles color="rgb(255, 0, 0)" />);
    act(() => {});
    expect(container.querySelector("stop")?.getAttribute("stop-color")).toBe("rgb(255, 0, 0)");
    expect(container.querySelector("style")?.textContent).toMatch(/prefers-reduced-motion: reduce/);
  });

  it("<LetItSnow icicles /> adds them; off by default", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const on = render(<LetItSnow icicles santa={false} />);
    act(() => {});
    expect(on.container.querySelector("[data-rlis-icicles]")).not.toBeNull();
    on.unmount();
    const off = render(<LetItSnow santa={false} />);
    act(() => {});
    expect(off.container.querySelector("[data-rlis-icicles]")).toBeNull();
  });
});
