import type { CSSProperties } from "react";

export interface ChristmasLightsProps {
  /** Number of bulbs. Default 24. */
  count?: number;
  /** Bulb colours, repeated in order. */
  colors?: readonly string[];
  /** Pin to the top of the window (default) or sit in normal page flow. */
  fixed?: boolean;
  /** Twinkle. Off for people who ask for reduced motion. Default true. */
  twinkle?: boolean;
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_COLORS = ["#ef4444", "#facc15", "#22c55e", "#3b82f6", "#f472b6"] as const;
const MAX_BULBS = 200;

const KEYFRAMES = `
@keyframes rlis-twinkle { 0%,100% { opacity: 1; } 50% { opacity: .35; } }
@media (prefers-reduced-motion: reduce) { .rlis-bulb { animation: none !important; } }
`;

/** A string of glowing bulbs along the top edge. Pure CSS, no canvas. */
export function ChristmasLights({
  count = 24,
  colors = DEFAULT_COLORS,
  fixed = true,
  twinkle = true,
  zIndex = 9998,
  className,
  style,
}: ChristmasLightsProps) {
  const n = Math.max(0, Math.min(MAX_BULBS, Math.round(count)));
  const palette = colors.length > 0 ? colors : DEFAULT_COLORS;

  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        position: fixed ? "fixed" : "relative",
        top: 0,
        left: 0,
        right: 0,
        height: 34,
        display: "flex",
        justifyContent: "space-around",
        pointerEvents: "none",
        zIndex,
        // The wire: a gentle sag between bulbs.
        backgroundImage:
          "radial-gradient(ellipse 50% 14px at 50% 0, transparent 92%, rgba(30,41,59,.9) 93%, rgba(30,41,59,.9) 100%, transparent 101%)",
        backgroundSize: `${100 / Math.max(n, 1)}% 18px`,
        backgroundRepeat: "repeat-x",
        ...style,
      }}
    >
      <style>{KEYFRAMES}</style>
      {Array.from({ length: n }, (_, i) => {
        const color = palette[i % palette.length];
        return (
          <span
            key={i}
            className="rlis-bulb"
            style={{
              marginTop: 12,
              width: 9,
              height: 15,
              borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
              background: color,
              boxShadow: `0 2px 12px 2px ${color}`,
              animation: twinkle ? `rlis-twinkle ${1.4 + (i % 3) * 0.5}s ease-in-out ${(i % 5) * 0.3}s infinite` : undefined,
            }}
          />
        );
      })}
    </div>
  );
}
