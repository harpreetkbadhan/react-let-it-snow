import type { SnowPalette } from "./color";
import { fixedPalette } from "./color";

/** Named snow looks. "auto" (default) is white on dark pages and icy blue on light pages. */
export type SnowThemeName = "auto" | "icy" | "candy-cane" | "gold";

/** What the snow is painted with. Flakes are spread evenly over `flakes`. */
export interface SnowLook {
  flakes: readonly string[];
  pile: string;
  pileShadow: string;
}

/** Mid-tone colours with a dark-ish shadow, so each preset shows on light and dark pages. */
export const SNOW_THEMES: Readonly<Record<Exclude<SnowThemeName, "auto">, SnowLook>> = Object.freeze({
  icy: Object.freeze({ flakes: ["#7cc4f2", "#c4e6fb"], pile: "#dff1fc", pileShadow: "rgba(40,110,170,0.6)" }),
  "candy-cane": Object.freeze({ flakes: ["#e11d48", "#fda4af"], pile: "#fff1f2", pileShadow: "rgba(225,29,72,0.55)" }),
  gold: Object.freeze({ flakes: ["#fbbf24", "#fde68a"], pile: "#fef3c7", pileShadow: "rgba(180,83,9,0.55)" }),
});

export const SNOW_THEME_NAMES: readonly SnowThemeName[] = ["auto", ...Object.keys(SNOW_THEMES)] as SnowThemeName[];

/** Names for people: menus and the init questions. */
export const THEME_LABELS: Readonly<Record<SnowThemeName, string>> = {
  auto: "Auto",
  icy: "Icy",
  "candy-cane": "Candy cane",
  gold: "Gold",
};

function fromPalette(p: SnowPalette): SnowLook {
  return { flakes: [p.flake], pile: p.pile, pileShadow: p.pileShadow };
}

/** An explicit colour wins, then a named theme, then the automatic look (only read when needed). */
export function lookFor(color: string, theme: SnowThemeName, auto: () => SnowPalette): SnowLook {
  if (color !== "auto") return fromPalette(fixedPalette(color));
  if (theme !== "auto" && Object.prototype.hasOwnProperty.call(SNOW_THEMES, theme)) return SNOW_THEMES[theme];
  return fromPalette(auto());
}

/** The colour for a flake with this tint (0–1); stays the same for the flake's whole life. */
export function flakeColor(colors: readonly string[], tint: number): string {
  const i = Math.min(colors.length - 1, Math.max(0, Math.floor(tint * colors.length)));
  return colors[i] ?? "#ffffff";
}
