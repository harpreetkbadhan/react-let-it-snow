import { act, render } from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { LetItSnow } from "../src";

declare global {
  interface Window {
    LetItSnow?: {
      start: (o?: object) => void;
      stop: () => void;
      controls: () => { gust: () => void } | null;
      version: string;
    };
  }
}

describe("script tag API", () => {
  beforeAll(async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
    });
    await act(async () => {
      await import("../src/script/index");
    });
  });
  afterAll(() => vi.restoreAllMocks());

  const roots = () => document.querySelectorAll("[data-rlis-root]");

  it("starts by itself and exposes the global API", async () => {
    expect(window.LetItSnow?.version).toEqual(expect.any(String));
    await vi.waitFor(() => expect(roots()).toHaveLength(1));
    await vi.waitFor(() => expect(document.querySelector("[data-rlis-root] canvas")).not.toBeNull());
    await vi.waitFor(() => expect(window.LetItSnow?.controls()).not.toBeNull());
    expect(() => window.LetItSnow?.controls()?.gust()).not.toThrow();
  });

  it("start() again replaces rather than duplicates", async () => {
    act(() => window.LetItSnow?.start({ count: 10 }));
    await vi.waitFor(() => expect(roots()).toHaveLength(1));
  });

  it("a React <LetItSnow /> on the same page stays quiet while the script owns the page", async () => {
    const { container } = render(<LetItSnow />);
    await act(async () => {});
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("stop() removes everything, and a waiting React <LetItSnow /> takes over", async () => {
    const waiting = render(<LetItSnow />);
    await act(async () => {});
    expect(waiting.container.querySelector("canvas")).toBeNull();
    act(() => window.LetItSnow?.stop());
    await vi.waitFor(() => expect(waiting.container.querySelector("canvas")).not.toBeNull());
    waiting.unmount();
    expect(roots()).toHaveLength(0);
    expect(window.LetItSnow?.controls()).toBeNull();
  });

  it("after stop, a React <LetItSnow /> works again", async () => {
    const { container } = render(<LetItSnow />);
    await vi.waitFor(() => expect(container.querySelector("canvas")).not.toBeNull());
  });
});
