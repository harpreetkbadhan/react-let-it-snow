import { useContext, useMemo } from "react";
import type { FlakeStyle, SnowState } from "../engine/types";
import { DEFAULT_OPTIONS } from "../engine/defaults";
import { SnowContext } from "./context";

export interface SnowControls extends SnowState {
  /** false until a <Snowfall /> inside the provider has mounted. */
  ready: boolean;
  pause: () => void;
  resume: () => void;
  toggle: () => void;
  restart: () => void;
  gust: (strength?: number) => void;
  moreSnow: (amount?: number) => void;
  setFlakeStyle: (style: FlakeStyle) => void;
  cycleFlakeStyle: () => void;
  melt: () => void;
  /** Drop a present at (x, y) in viewport coordinates. */
  dropPresent: (x: number, y: number) => void;
  /** Send the excavator out now (needs `digger` on and ground snow). */
  dig: () => void;
}

const IDLE_STATE: SnowState = {
  paused: false,
  melting: false,
  flakeStyle: DEFAULT_OPTIONS.flakeStyle,
  count: DEFAULT_OPTIONS.count,
};

/** Control the snow from any component inside <SnowProvider>. */
export function useSnow(): SnowControls {
  const ctx = useContext(SnowContext);
  if (!ctx) {
    throw new Error("useSnow() must be used inside <SnowProvider>. Wrap your app (or layout) in it.");
  }
  const { engine, state } = ctx;

  return useMemo(
    () => ({
      ...(state ?? IDLE_STATE),
      ready: engine !== null,
      pause: () => engine?.pause(),
      resume: () => engine?.resume(),
      toggle: () => engine?.toggle(),
      restart: () => engine?.restart(),
      gust: (strength?: number) => engine?.gust(strength),
      moreSnow: (amount?: number) => engine?.moreSnow(amount),
      setFlakeStyle: (style: FlakeStyle) => engine?.setFlakeStyle(style),
      cycleFlakeStyle: () => {
        engine?.cycleFlakeStyle();
      },
      melt: () => engine?.melt(),
      dropPresent: (x: number, y: number) => engine?.dropPresent(x, y),
      dig: () => engine?.dig(),
    }),
    [engine, state],
  );
}
