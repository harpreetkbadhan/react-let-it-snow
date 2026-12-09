import { useContext, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { SnowEngine } from "../engine/engine";
import { DEFAULT_OPTIONS } from "../engine/defaults";
import type { SnowOptions } from "../engine/types";
import { SnowContext } from "./context";

export interface SnowfallProps extends Partial<SnowOptions> {
  /**
   * true (default): snow covers the whole window.
   * false: snow fills the nearest parent element — give that parent `position: relative`.
   */
  fullScreen?: boolean;
  /** Default 9999. */
  zIndex?: number;
  /** Start paused. Changing it pauses/resumes. */
  paused?: boolean;
  /** Don't animate for people who ask for reduced motion. Default true. */
  respectReducedMotion?: boolean;
  className?: string;
  style?: CSSProperties;
}

function usePrefersReducedMotion(enabled: boolean): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (!enabled || typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, [enabled]);
  return enabled && reduced;
}

/** Falling snow on a canvas that never blocks clicks. Renders nothing on the server. */
export function Snowfall(props: SnowfallProps) {
  const {
    fullScreen = true,
    zIndex = 9999,
    paused,
    respectReducedMotion = true,
    className,
    style,
    ...options
  } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<SnowEngine | null>(null);
  const ctx = useContext(SnowContext);
  const register = ctx?.register;
  const reduced = usePrefersReducedMotion(respectReducedMotion);
  // Options as a stable key so a new object each render doesn't rebuild anything.
  const optionsKey = JSON.stringify(options);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduced) return;
    const container = fullScreen ? null : canvas.parentElement;
    const engine = new SnowEngine(canvas, optionsRef.current, { container });
    engineRef.current = engine;
    engine.start();
    register?.(engine);
    return () => {
      register?.(null);
      engine.destroy();
      engineRef.current = null;
    };
  }, [fullScreen, reduced, register]);

  useEffect(() => {
    // Start from defaults so a prop that is removed goes back to its default value.
    const next = { ...DEFAULT_OPTIONS, ...(JSON.parse(optionsKey) as Partial<SnowOptions>) };
    engineRef.current?.setOptions(next);
  }, [optionsKey]);

  useEffect(() => {
    if (paused === undefined) return;
    if (paused) engineRef.current?.pause();
    else engineRef.current?.resume();
  }, [paused, reduced, fullScreen]);

  if (reduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        position: fullScreen ? "fixed" : "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex,
        ...style,
      }}
    />
  );
}
