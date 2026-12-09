import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { LIGHT_BG_PALETTE, paletteAtPoints } from "../engine/color";

export interface IciclesProps {
  /** Pixels per icicle. Default 28. */
  density?: number;
  /** Longest icicle in px. Default 34 (60% of that below 480 px wide). */
  maxLength?: number;
  /** Icicle colour. Default: matches the page (pale blue on light pages, near-white on dark). */
  color?: string;
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}

const CSS = `
@keyframes rlis-glint { 0%, 85%, 100% { opacity: 0; } 92% { opacity: .9; } }
.rlis-glint { animation: rlis-glint 6s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .rlis-glint { animation: none; opacity: 0; } }
`;

/** Small, stable pseudo-random number for icicle i, so lengths don't change between renders. */
function seeded(i: number): number {
  let t = (i + 1) * 0x6d2b79f5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function iciclePath(x: number, width: number, length: number): string {
  const mid = x + width / 2;
  return `M${x} 0 L${x + width} 0 Q${mid + width * 0.15} ${length * 0.55} ${mid} ${length} Q${mid - width * 0.15} ${length * 0.55} ${x} 0Z`;
}

/** A row of icicles hanging from the top edge of the window. Decorative; never blocks clicks. */
export function Icicles({ density = 28, maxLength = 34, color, zIndex = 9996, className, style }: IciclesProps) {
  const [size, setSize] = useState<{ width: number; auto: string } | null>(null);

  useEffect(() => {
    const measure = () => {
      const w = window.innerWidth;
      const palette = paletteAtPoints([[w * 0.2, 8], [w * 0.5, 8], [w * 0.8, 8]], document.body);
      setSize({ width: w, auto: palette === LIGHT_BG_PALETTE ? "#a9c1de" : "#eaf3ff" });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  if (!size) return null;
  const step = Math.max(8, density);
  const count = Math.ceil(size.width / step);
  const longest = size.width < 480 ? maxLength * 0.6 : maxLength;
  const fill = color ?? size.auto;

  return (
    <div
      data-rlis-icicles=""
      aria-hidden="true"
      className={className}
      style={{ position: "fixed", top: 0, left: 0, right: 0, height: longest + 4, pointerEvents: "none", zIndex, ...style }}
    >
      <style>{CSS}</style>
      <svg width="100%" height="100%" viewBox={`0 0 ${size.width} ${longest + 4}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="rlis-ice" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={fill} stopOpacity="0.95" />
            <stop offset="1" stopColor={fill} stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width={size.width} height="3" fill={fill} opacity="0.9" />
        {Array.from({ length: count }, (_, i) => {
          const r = seeded(i);
          const width = step * (0.45 + 0.35 * seeded(i + 1000));
          const x = i * step + (step - width) * r;
          const length = longest * (0.3 + 0.7 * r);
          return (
            <g key={i}>
              <path data-icicle="" d={iciclePath(x, width, length)} fill="url(#rlis-ice)" />
              {i % 4 === 1 && (
                <circle className="rlis-glint" cx={x + width / 2} cy={length * 0.8} r="1.4" fill="#ffffff" style={{ animationDelay: `${(i % 7) * 0.8}s` }} />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
