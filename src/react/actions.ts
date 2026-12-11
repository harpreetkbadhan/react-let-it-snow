import { SNOW_THEME_NAMES, THEME_LABELS } from "../engine/themes";
import type { SnowThemeName } from "../engine/themes";
import type { SnowControls } from "./useSnow";

/** Decorations a visitor can switch on and off from the ❄ menu. */
export type ExtraName = "santa" | "countdown" | "icicles" | "snowman" | "digger" | "lights" | "hover";

export type SnowAction = "pause" | "restart" | "gust" | "more" | "style" | "theme" | "melt" | ExtraName;

/** The snow actions: what the button bar shows by default. */
export const SNOW_ACTIONS: readonly SnowAction[] = ["pause", "restart", "gust", "more", "style", "melt"];
export const EXTRA_ACTIONS: readonly ExtraName[] = ["santa", "countdown", "icicles", "snowman", "digger", "lights", "hover"];
/** Everything, in menu order: what the ❄ menu shows by default. */
export const ALL_ACTIONS: readonly SnowAction[] = ["pause", "restart", "gust", "more", "style", "theme", "melt", ...EXTRA_ACTIONS];

export type ActionLabels = Record<SnowAction | "resume", string>;

export const DEFAULT_LABELS: ActionLabels = {
  pause: "Pause",
  resume: "Resume",
  restart: "Restart",
  gust: "Gust of wind",
  more: "More snow",
  style: "Flake style",
  theme: "Colour",
  melt: "Melt the snow",
  santa: "Santa's sleigh",
  countdown: "Countdown",
  icicles: "Icicles",
  snowman: "Snowman",
  digger: "Excavator",
  lights: "Lights",
  hover: "Snow on buttons",
};

/** What <LetItSnow /> lets the menu change on top of the site's own settings. */
export interface SnowExtras {
  theme: SnowThemeName;
  /** false when the site set a fixed `color` (it wins over any theme). */
  canTheme: boolean;
  /** false without ground snow: the excavator has nothing to dig. */
  canDig: boolean;
  on: Readonly<Record<ExtraName, boolean>>;
  cycleTheme: () => void;
  toggle: (name: ExtraName) => void;
}

export function isExtra(a: SnowAction): a is ExtraName {
  return (EXTRA_ACTIONS as readonly string[]).includes(a);
}

export function nextTheme(theme: SnowThemeName): SnowThemeName {
  const i = SNOW_THEME_NAMES.indexOf(theme);
  return SNOW_THEME_NAMES[(i + 1) % SNOW_THEME_NAMES.length] ?? "auto";
}

/** What each item does, its text, whether it's an on/off switch, and whether it can show at all. */
export function actionHandlers(snow: SnowControls, labels?: Partial<ActionLabels>, extras?: SnowExtras | null) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const toggle = (name: ExtraName) => () => extras?.toggle(name);
  const run: Record<SnowAction, () => void> = {
    pause: snow.toggle,
    restart: snow.restart,
    gust: () => snow.gust(),
    more: () => snow.moreSnow(),
    style: snow.cycleFlakeStyle,
    theme: () => extras?.cycleTheme(),
    melt: snow.melt,
    santa: toggle("santa"),
    countdown: toggle("countdown"),
    icicles: toggle("icicles"),
    snowman: toggle("snowman"),
    digger: toggle("digger"),
    lights: toggle("lights"),
    hover: toggle("hover"),
  };
  const label = (a: SnowAction) => {
    if (a === "pause" && snow.paused) return text.resume;
    if (a === "theme" && extras) return `${text.theme}: ${THEME_LABELS[extras.theme]}`;
    return text[a];
  };
  /** true/false for on/off switches, undefined for plain actions. */
  const checked = (a: SnowAction) => (isExtra(a) && extras ? extras.on[a] : undefined);
  // Colour and decorations need <LetItSnow /> around the menu; colour also needs no fixed `color`.
  const available = (a: SnowAction) => {
    if (a === "theme") return Boolean(extras?.canTheme);
    if (a === "digger") return Boolean(extras?.canDig);
    return isExtra(a) ? Boolean(extras) : true;
  };
  return { run, label, checked, available };
}
