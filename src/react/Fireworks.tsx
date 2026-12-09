import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { FireworksEngine } from "../engine/fireworks";

export interface FireworksProps {
  /** [min, max] seconds between automatic launches. Default [1.5, 3]. */
  interval?: readonly [number, number];
  /** Clicking anywhere also launches one there. The click still reaches the page. Default true. */
  clickToLaunch?: boolean;
  colors?: readonly string[];
  /** Default 9998. */
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** A New Year fireworks show over the page. Decorative; never blocks clicks. */
export function Fireworks({ interval, clickToLaunch = true, colors, zIndex = 9998, className, style }: FireworksProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reduced] = useState(prefersReducedMotion);
  const key = JSON.stringify({ interval, colors });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parsed = JSON.parse(key) as { interval?: [number, number]; colors?: string[] };
    const engine = new FireworksEngine(canvas, parsed);
    engine.start();
    const onDown = (e: PointerEvent) => engine.launch(e.clientX, e.clientY);
    if (clickToLaunch) window.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onDown);
      engine.destroy();
    };
  }, [key, clickToLaunch]);

  if (reduced) return null;
  return (
    <canvas
      ref={canvasRef}
      data-rlis-fireworks=""
      aria-hidden="true"
      className={className}
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex, ...style }}
    />
  );
}
