import { useContext, useEffect, useRef, useState } from "react";
import { SnowContext } from "./context";
import type { CSSProperties } from "react";
import { SantaArt } from "./SantaArt";

export interface SantaSleighProps {
  /** Seconds before the first flight. Default 3. */
  firstDelay?: number;
  /** [min, max] seconds of quiet between flights. Default [20, 30]. */
  interval?: readonly [number, number];
  /** Seconds one crossing takes. Default 8. */
  duration?: number;
  /** Sleigh width in px. Default: scales with the window, 130–220. */
  width?: number;
  /** Highest and lowest flight path, as a fraction of window height. Default [0.06, 0.16]. */
  altitude?: readonly [number, number];
  /** Clicking the sleigh drops a present into the snow. Default true. */
  clickable?: boolean;
  /** Default 9997: behind the snow and the lights. */
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}

type Direction = "ltr" | "rtl";

interface Flight {
  id: number;
  dir: Direction;
  top: number;
}

const CSS = `
@keyframes rlis-fly-ltr { from { transform: translateX(-30vw); } to { transform: translateX(110vw); } }
@keyframes rlis-fly-rtl { from { transform: translateX(110vw); } to { transform: translateX(-30vw); } }
@keyframes rlis-bob { 0%,100% { transform: translateY(0) rotate(-2deg); } 50% { transform: translateY(-14px) rotate(2deg); } }
@keyframes rlis-gallop { 0%,100% { transform: rotate(18deg); } 50% { transform: rotate(-18deg); } }
@keyframes rlis-twinkle-spark { 0%,100% { opacity: .15; } 50% { opacity: 1; } }
.rlis-leg { transform-box: fill-box; transform-origin: top center; animation: rlis-gallop .45s ease-in-out infinite; }
.rlis-leg-b { animation-direction: reverse; }
.rlis-spark { animation: rlis-twinkle-spark .8s ease-in-out infinite; }
`;

function between(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Santa's sleigh flies across the top of the window every few seconds. Decorative only. */
export function SantaSleigh({
  firstDelay = 3,
  interval = [20, 30],
  duration = 8,
  width,
  altitude = [0.06, 0.16],
  zIndex = 9997,
  clickable = true,
  className,
  style,
}: SantaSleighProps) {
  const [flight, setFlight] = useState<Flight | null>(null);
  const engine = useContext(SnowContext)?.engine ?? null;
  const settings = useRef({ interval, duration, altitude });
  settings.current = { interval, duration, altitude };

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let timer: ReturnType<typeof setTimeout>;
    let count = 0;
    const launch = () => {
      const { duration: d, altitude: [lo, hi] } = settings.current;
      count++;
      setFlight({ id: count, dir: count % 2 === 1 ? "ltr" : "rtl", top: between(lo, hi) });
      timer = setTimeout(land, d * 1000);
    };
    const land = () => {
      const [min, max] = settings.current.interval;
      setFlight(null);
      timer = setTimeout(launch, between(min, max) * 1000);
    };
    timer = setTimeout(launch, firstDelay * 1000);
    return () => clearTimeout(timer);
  }, [firstDelay]);

  if (!flight) return null;

  const size = width ? `${width}px` : "clamp(130px, 15vw, 220px)";
  return (
    <div
      key={flight.id}
      data-rlis-santa={flight.dir}
      aria-hidden="true"
      className={className}
      style={{
        position: "fixed",
        left: 0,
        top: `${flight.top * 100}vh`,
        width: size,
        aspectRatio: "290 / 80",
        pointerEvents: "none",
        zIndex,
        animation: `rlis-fly-${flight.dir} ${duration}s linear forwards`,
        willChange: "transform",
        ...style,
      }}
    >
      <style>{CSS}</style>
      <div style={{ width: "100%", height: "100%", animation: "rlis-bob 1.6s ease-in-out infinite" }}>
        <div style={{ width: "100%", height: "100%", transform: flight.dir === "rtl" ? "scaleX(-1)" : undefined }}>
          <SantaArt
            // Only the drawn shapes catch clicks; everything around them stays click-through.
            pointerEvents={clickable ? "visiblePainted" : "none"}
            onPointerDown={clickable ? (e) => engine?.dropPresent(e.clientX, e.clientY) : undefined}
          />
        </div>
      </div>
    </div>
  );
}
