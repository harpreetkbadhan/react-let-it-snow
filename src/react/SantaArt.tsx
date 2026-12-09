import type { PointerEvent as ReactPointerEvent } from "react";

/** Original drawing of Santa's sleigh pulled by two reindeer, facing right. viewBox 240 × 80. */

const FUR = "#8a5a33";
const FUR_LIGHT = "#c79a6b";
const ANTLER = "#e8d3a8";
const RED = "#d62f2f";
const RED_DARK = "#a51f22";
const GOLD = "#e0b84a";
const SKIN = "#f2c9a0";
const WHITE = "#fbfbfb";

function Reindeer({ x, delay }: { x: number; delay: string }) {
  return (
    <g transform={`translate(${x} 20)`}>
      {/* legs gallop */}
      <g stroke={FUR} strokeWidth="2.6" strokeLinecap="round">
        <line x1="6" y1="26" x2="0" y2="38" className="rlis-leg" style={{ animationDelay: delay }} />
        <line x1="10" y1="26" x2="12" y2="38" className="rlis-leg rlis-leg-b" style={{ animationDelay: delay }} />
        <line x1="26" y1="26" x2="22" y2="38" className="rlis-leg rlis-leg-b" style={{ animationDelay: delay }} />
        <line x1="30" y1="26" x2="36" y2="37" className="rlis-leg" style={{ animationDelay: delay }} />
      </g>
      <ellipse cx="18" cy="22" rx="15" ry="7.5" fill={FUR} />
      <ellipse cx="18" cy="25" rx="10" ry="3.5" fill={FUR_LIGHT} />
      <path d="M2 18 L-3 15" stroke={FUR} strokeWidth="3" strokeLinecap="round" />
      {/* neck and head */}
      <path d="M28 18 Q33 8 37 4" stroke={FUR} strokeWidth="6" strokeLinecap="round" fill="none" />
      <ellipse cx="40" cy="4" rx="6" ry="4.2" fill={FUR} />
      <ellipse cx="45" cy="5.5" rx="2.6" ry="2.2" fill={FUR_LIGHT} />
      <circle cx="39.5" cy="2.6" r="0.9" fill="#1b1b1b" />
      <path d="M36 1 L34 -2" stroke={FUR} strokeWidth="2" strokeLinecap="round" />
      {/* antlers */}
      <g stroke={ANTLER} strokeWidth="1.6" strokeLinecap="round" fill="none">
        <path d="M38 0 L35 -9 M36.5 -5 L32 -7 M35.8 -7.5 L37.5 -12" />
        <path d="M41 0 L43 -9 M42.2 -5 L46.5 -7 M42.7 -7.5 L41.5 -12" />
      </g>
      {/* harness */}
      <path d="M10 16 Q18 19 27 16" stroke={RED} strokeWidth="2" fill="none" />
      <circle cx="18" cy="18.5" r="1.4" fill={GOLD} />
    </g>
  );
}

function Sleigh() {
  return (
    <g>
      {/* reins */}
      <path d="M62 38 Q95 30 118 37 M62 38 Q140 26 172 36" stroke="#5b3a1e" strokeWidth="1" fill="none" />
      {/* sack */}
      <path d="M8 30 Q4 12 18 8 Q30 6 30 26 Z" fill="#5c7a3a" />
      <path d="M14 9 Q18 4 23 8" stroke="#3f5626" strokeWidth="2" fill="none" />
      {/* Santa */}
      <path d="M28 40 Q30 18 44 18 Q56 18 56 40 Z" fill={RED} />
      <rect x="29" y="31" width="26" height="4" rx="2" fill={WHITE} />
      <circle cx="44" cy="12" r="7" fill={SKIN} />
      <path d="M36 13 Q44 30 52 13 Q48 18 44 18 Q40 18 36 13 Z" fill={WHITE} />
      <path d="M37 9 Q43 -4 53 4 L50 8 Q45 3 39 9 Z" fill={RED} />
      <rect x="36" y="7.5" width="16" height="3.4" rx="1.7" fill={WHITE} />
      <circle cx="54.5" cy="4.5" r="2.6" fill={WHITE} />
      <circle cx="47" cy="11" r="0.9" fill="#1b1b1b" />
      <path d="M54 28 Q62 30 64 37" stroke={RED} strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <circle cx="64" cy="38" r="2.4" fill={WHITE} />
      {/* sleigh body */}
      <path d="M2 34 Q2 54 22 54 L58 54 Q70 54 72 40 L66 40 Q64 47 56 47 L22 47 Q12 47 10 34 Z" fill={RED_DARK} />
      <path d="M4 30 L60 34 Q64 50 52 50 L20 50 Q6 50 4 30 Z" fill={RED} />
      <path d="M6 34 Q30 40 58 37" stroke={GOLD} strokeWidth="1.8" fill="none" />
      {/* runner */}
      <path d="M10 54 L14 60 L66 60 Q78 60 78 52 Q78 46 72 47" stroke={GOLD} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M24 54 L24 60 M50 54 L50 60" stroke={GOLD} strokeWidth="2" />
    </g>
  );
}

function Sparkles() {
  return (
    <g fill="#fff6c8">
      {[
        [-6, 46, 0],
        [-16, 40, 0.3],
        [-26, 50, 0.6],
        [-36, 43, 0.9],
      ].map(([x, y, d]) => (
        <circle key={`${x}`} cx={x} cy={y} r="1.6" className="rlis-spark" style={{ animationDelay: `${d}s` }} />
      ))}
    </g>
  );
}

interface SantaArtProps {
  pointerEvents?: "visiblePainted" | "none";
  onPointerDown?: (e: ReactPointerEvent<SVGGElement>) => void;
}

export function SantaArt({ pointerEvents = "none", onPointerDown }: SantaArtProps) {
  return (
    <svg
      viewBox="-40 -14 290 80"
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
      // The outer <svg> box would catch clicks over its whole rectangle, so it stays click-through;
      // only the drawn shapes inside the <g> do.
      style={{ overflow: "visible", pointerEvents: "none" }}
    >
      <g
        data-rlis-santa-art=""
        style={{ pointerEvents, cursor: onPointerDown ? "pointer" : undefined }}
        onPointerDown={onPointerDown}
      >
        <Sparkles />
        <Sleigh />
        <Reindeer x={112} delay="0s" />
        <Reindeer x={170} delay="0.15s" />
      </g>
    </svg>
  );
}
