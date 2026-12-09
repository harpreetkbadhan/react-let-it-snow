import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Countdown, LetItSnow } from "../src";

describe("<Countdown />", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
    vi.setSystemTime(new Date(2026, 11, 9, 23, 59, 50));
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("shows the days left and updates at local midnight", () => {
    render(<Countdown />);
    act(() => {});
    expect(screen.getByRole("status")).toHaveTextContent("🎄 16 days to Christmas");
    act(() => vi.advanceTimersByTime(15_000));
    expect(screen.getByRole("status")).toHaveTextContent("🎄 15 days to Christmas");
  });

  it("uses custom text with {n}", () => {
    render(<Countdown texts={{ days: "Noch {n} Tage" }} />);
    act(() => {});
    expect(screen.getByRole("status")).toHaveTextContent("Noch 16 Tage");
  });

  it("✕ hides it for this page view and calls onDismiss", () => {
    const onDismiss = vi.fn();
    render(<Countdown onDismiss={onDismiss} />);
    act(() => {});
    act(() => fireEvent.click(screen.getByRole("button", { name: "Hide countdown" })));
    expect(screen.queryByRole("status")).toBeNull();
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("sits in the chosen corner", () => {
    render(<Countdown position="bottom-left" />);
    act(() => {});
    const box = screen.getByRole("status").parentElement as HTMLElement;
    expect(box.style.bottom).toBe("16px");
    expect(box.style.left).toBe("16px");
  });

  it("is part of <LetItSnow /> when countdown is on, and off by default", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const on = render(<LetItSnow countdown santa={false} />);
    act(() => {});
    expect(screen.getByRole("status")).toHaveTextContent("16 days");
    on.unmount();
    render(<LetItSnow santa={false} />);
    act(() => {});
    expect(screen.queryByRole("status")).toBeNull();
  });
});
