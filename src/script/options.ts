import type { LetItSnowProps, Season } from "../react/LetItSnow";
import type { SantaSleighProps } from "../react/SantaSleigh";
import { FLAKE_STYLES } from "../engine/types";
import type { FlakeStyle } from "../engine/types";
import { SNOW_THEME_NAMES } from "../engine/themes";

/** Turns `data-*` attributes on the <script> tag into <LetItSnow> props. Unknown or invalid ones are ignored. */

const NUMBERS = ["count", "maxCount", "wind", "maxPileHeight", "maxGroundHeight", "stickiness", "pointerRadius", "sweepRadius", "zIndex"] as const;
const BOOLEANS = ["ground", "interactive", "lights", "countdown", "icicles", "snowman", "digger", "fullScreen", "respectReducedMotion"] as const;
const RANGES = ["radius", "speed"] as const;
const SEASONS: readonly Season[] = ["always", "december", "winter", "new-year"];

function toNumber(v: string): number | undefined {
  if (v.trim() === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function toBoolean(v: string): boolean | undefined {
  if (v === "true" || v === "") return true;
  if (v === "false") return false;
  return undefined;
}

function toRange(v: string): [number, number] | undefined {
  const parts = v.split(",").map((p) => toNumber(p));
  if (parts.length !== 2 || parts.some((p) => p === undefined)) return undefined;
  return [parts[0] as number, parts[1] as number];
}

function santaOptions(data: DOMStringMap): boolean | SantaSleighProps | undefined {
  const opts: SantaSleighProps = {};
  const interval = data.santaInterval !== undefined ? toRange(data.santaInterval) : undefined;
  const duration = data.santaDuration !== undefined ? toNumber(data.santaDuration) : undefined;
  const firstDelay = data.santaFirstDelay !== undefined ? toNumber(data.santaFirstDelay) : undefined;
  if (interval) opts.interval = interval;
  if (duration !== undefined) opts.duration = duration;
  if (firstDelay !== undefined) opts.firstDelay = firstDelay;
  const flag = data.santa !== undefined ? toBoolean(data.santa) : undefined;
  if (flag === false) return false;
  if (Object.keys(opts).length > 0) return opts;
  return flag;
}

export function readScriptOptions(script: HTMLScriptElement | null): LetItSnowProps {
  if (!script) return {};
  const data = script.dataset;
  const out: Record<string, unknown> = {};

  for (const key of NUMBERS) {
    const v = data[key];
    const n = v === undefined ? undefined : toNumber(v);
    if (n !== undefined) out[key] = n;
  }
  for (const key of BOOLEANS) {
    const v = data[key];
    const b = v === undefined ? undefined : toBoolean(v);
    if (b !== undefined) out[key] = b;
  }
  for (const key of RANGES) {
    const v = data[key];
    const r = v === undefined ? undefined : toRange(v);
    if (r) out[key] = r;
  }
  if (data.color) out.color = data.color;
  if (data.theme && (SNOW_THEME_NAMES as readonly string[]).includes(data.theme)) out.theme = data.theme;
  if (data.pileSelector !== undefined) out.pileSelector = data.pileSelector;
  if (data.hoverSelector !== undefined) out.hoverSelector = data.hoverSelector;
  if (data.flakeStyle && (FLAKE_STYLES as readonly string[]).includes(data.flakeStyle)) out.flakeStyle = data.flakeStyle as FlakeStyle;
  if (data.season && (SEASONS as readonly string[]).includes(data.season)) out.season = data.season;
  if (data.controls === "menu" || data.controls === "bar") out.controls = data.controls;
  else if (data.controls === "false") out.controls = false;
  const santa = santaOptions(data);
  if (santa !== undefined) out.santa = santa;

  return out as LetItSnowProps;
}
