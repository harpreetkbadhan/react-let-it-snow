import type { SnowmanOptions } from "./snowman";
import type { SnowThemeName } from "./themes";

export type FlakeStyle = "dot" | "crystal" | "sparkle";

export const FLAKE_STYLES: readonly FlakeStyle[] = ["dot", "crystal", "sparkle"];

export interface Flake {
  x: number;
  y: number;
  /** Radius in CSS pixels. */
  r: number;
  /** Fall speed in px/s. */
  vy: number;
  /** Phase of the side-to-side sway. */
  phase: number;
  swaySpeed: number;
  swayAmp: number;
  opacity: number;
  rotation: number;
  spin: number;
  /** Extra sideways speed from the cursor or a puff (px/s); fades out. */
  vx: number;
  /** Extra downward speed (negative = up) from the cursor or a puff (px/s); fades out. */
  vyKick: number;
  /** Kicked up by the cursor: not replaced when it lands, doesn't count toward `count`. */
  puff: boolean;
  /** 0–1, fixed for life: picks this flake's colour in multi-colour themes. */
  tint: number;
}

export interface Pile {
  /** Element this pile sits on; null for the ground. */
  el: Element | null;
  left: number;
  top: number;
  width: number;
  /** Snow depth per column, in px. */
  heights: Float32Array;
  maxHeight: number;
  visible: boolean;
}

export interface SnowOptions {
  /** Number of flakes. Default 90. */
  count: number;
  /** Flake colour, or "auto" (default): white on dark pages, icy blue on light pages. */
  color: string;
  /** Named colour preset: "auto" (default), "icy", "candy-cane" or "gold". An explicit `color` wins. */
  theme: SnowThemeName;
  /** Flake look. Default "dot". */
  flakeStyle: FlakeStyle;
  /** [min, max] flake radius in px. Default [0.8, 2.6]. */
  radius: readonly [number, number];
  /** [min, max] fall speed in px/s. Default [30, 90]. */
  speed: readonly [number, number];
  /** Constant sideways wind in px/s; negative blows left. Default 0. */
  wind: number;
  /** CSS selector for elements snow piles up on. Default "[data-snow-pile]". Set "" to disable. */
  pileSelector: string;
  /** Pile snow along the bottom edge. Default true. */
  ground: boolean;
  /** Deepest snow on an element, in px. Default 10. */
  maxPileHeight: number;
  /** Deepest snow on the ground, in px. Default 22. */
  maxGroundHeight: number;
  /** Chance (0–1) a flake that hits a pile stays there. Default 0.35. */
  stickiness: number;
  /** Most flakes "More snow" can raise the count to. Default 1200. */
  maxCount: number;
  /** Flakes dodge the cursor and moving it over piled snow clears it. Default true. */
  interactive: boolean;
  /** How far (px) from the cursor flakes are pushed. Default 110. */
  pointerRadius: number;
  /** Width (px) of the path the cursor clears through piled snow. Default 28. */
  sweepRadius: number;
  /** Elements that shake off a little snow when the cursor enters them. Default "[data-snow-hover]". Set "" to disable. */
  hoverSelector: string;
  /** A small snowman in a bottom corner who gets buried by the ground snow. Default false. */
  snowman: false | SnowmanOptions;
  /**
   * An excavator that drives along the bottom edge and digs away the ground snow when it gets deep.
   * Needs `ground`; hidden below 480 px wide. Default false.
   */
  digger: boolean;
}

export interface SnowState {
  paused: boolean;
  melting: boolean;
  flakeStyle: FlakeStyle;
  count: number;
}

export type Rng = () => number;
