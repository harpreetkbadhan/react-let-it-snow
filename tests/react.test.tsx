import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ChristmasLights, DEFAULT_OPTIONS, SnowControls, SnowProvider, Snowfall, useSnow } from "../src";

function setReducedMotion(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: () => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
  });
}

describe("React components", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    setReducedMotion(false);
  });
  afterEach(() => vi.restoreAllMocks());

  it("Snowfall renders a click-through canvas", () => {
    const { container } = render(<Snowfall />);
    const canvas = container.querySelector("canvas");
    expect(canvas).not.toBeNull();
    expect(canvas?.style.pointerEvents).toBe("none");
    expect(canvas?.style.position).toBe("fixed");
  });

  it("useSnow().dig() asks the engine to send the excavator, and is safe before it is ready", async () => {
    const { SnowEngine } = await import("../src/engine/engine");
    const dig = vi.spyOn(SnowEngine.prototype, "dig");
    let controls: ReturnType<typeof useSnow> | null = null;
    function Grab() {
      controls = useSnow();
      return null;
    }
    render(<SnowProvider><Grab /></SnowProvider>);
    expect(() => controls?.dig()).not.toThrow();
    expect(dig).not.toHaveBeenCalled();
    render(<SnowProvider><Snowfall digger /><Grab /></SnowProvider>);
    act(() => controls?.dig());
    expect(dig).toHaveBeenCalledTimes(1);
  });

  it("Snowfall in a container is absolute", () => {
    const { container } = render(<div style={{ position: "relative" }}><Snowfall fullScreen={false} /></div>);
    expect(container.querySelector("canvas")?.style.position).toBe("absolute");
  });

  it("renders nothing for reduced motion", () => {
    setReducedMotion(true);
    const { container } = render(<Snowfall />);
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("SnowControls drives the engine", async () => {
    render(
      <SnowProvider>
        <Snowfall count={20} />
        <SnowControls />
      </SnowProvider>,
    );
    const pause = await screen.findByRole("button", { name: "Pause" });
    expect(pause).not.toBeDisabled();
    act(() => fireEvent.click(pause));
    expect(screen.getByRole("button", { name: "Resume" })).toHaveAttribute("aria-pressed", "true");
    act(() => fireEvent.click(screen.getByRole("button", { name: "Restart" })));
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
    act(() => fireEvent.click(screen.getByRole("button", { name: "More snow" })));
    act(() => fireEvent.click(screen.getByRole("button", { name: "Gust of wind" })));
    act(() => fireEvent.click(screen.getByRole("button", { name: "Flake style" })));
    act(() => fireEvent.click(screen.getByRole("button", { name: "Melt the snow" })));
  });

  it("useSnow exposes state", async () => {
    function Probe() {
      const snow = useSnow();
      return <output>{`${snow.ready}:${snow.count}:${snow.flakeStyle}`}</output>;
    }
    render(
      <SnowProvider>
        <Snowfall count={20} />
        <Probe />
      </SnowProvider>,
    );
    expect(await screen.findByText("true:20:dot")).toBeInTheDocument();
  });

  it("useSnow outside a provider throws a clear error", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    function Bad() {
      useSnow();
      return null;
    }
    expect(() => render(<Bad />)).toThrow(/SnowProvider/);
  });

  it("ChristmasLights draws the requested bulbs, capped", () => {
    const { container, rerender } = render(<ChristmasLights count={5} />);
    expect(container.querySelectorAll(".rlis-bulb")).toHaveLength(5);
    rerender(<ChristmasLights count={5000} colors={[]} />);
    expect(container.querySelectorAll(".rlis-bulb")).toHaveLength(200);
  });
});

describe("Snowfall prop updates", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    setReducedMotion(false);
  });
  afterEach(() => vi.restoreAllMocks());

  it("removing a prop resets it to the default", async () => {
    function Probe() {
      const snow = useSnow();
      return <output>{`count:${snow.count}`}</output>;
    }
    const { rerender } = render(
      <SnowProvider>
        <Snowfall count={20} />
        <Probe />
      </SnowProvider>,
    );
    expect(await screen.findByText("count:20")).toBeInTheDocument();
    rerender(
      <SnowProvider>
        <Snowfall />
        <Probe />
      </SnowProvider>,
    );
    expect(await screen.findByText(`count:${DEFAULT_OPTIONS.count}`)).toBeInTheDocument();
  });

  it("starts paused when paused is set", async () => {
    function Probe() {
      const snow = useSnow();
      return <output>{`paused:${snow.paused}`}</output>;
    }
    render(
      <SnowProvider>
        <Snowfall paused />
        <Probe />
      </SnowProvider>,
    );
    expect(await screen.findByText("paused:true")).toBeInTheDocument();
  });
});
