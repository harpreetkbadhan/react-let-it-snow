/** The questions `init` asks, and how the answers become a <LetItSnow … /> tag and a summary. */
import { ALL_ACTIONS, DEFAULT_LABELS } from "../react/actions";
import type { SnowAction } from "../react/actions";
import { THEME_LABELS } from "../engine/themes";
import type { SnowThemeName } from "../engine/themes";
import type { FlakeStyle } from "../engine/types";

export type Season = "always" | "december" | "winter" | "new-year";
export type ControlsChoice = "menu" | "bar" | "none";

export interface Answers {
  theme: SnowThemeName;
  flakeStyle: FlakeStyle;
  count: number;
  wind: number;
  santa: boolean;
  countdown: boolean;
  icicles: boolean;
  snowman: boolean;
  digger: boolean;
  lights: boolean;
  hover: boolean;
  piles: boolean;
  ground: boolean;
  interactive: boolean;
  controls: ControlsChoice;
  menuItems: SnowAction[];
  season: Season;
}

/** The package's own defaults: answering Enter to everything gives the plain <LetItSnow />. */
export const DEFAULT_ANSWERS: Readonly<Answers> = {
  theme: "auto",
  flakeStyle: "dot",
  count: 90,
  wind: 0,
  santa: true,
  countdown: false,
  icicles: false,
  snowman: false,
  digger: false,
  lights: false,
  hover: true,
  piles: true,
  ground: true,
  interactive: true,
  controls: "menu",
  menuItems: [...ALL_ACTIONS],
  season: "always",
};

export interface Choice<T extends string = string> {
  value: T;
  label: string;
}

type Key = keyof Answers;

export type Question =
  | { key: Key; kind: "choice"; text: string; choices: readonly Choice[] }
  | { key: Key; kind: "yesno"; text: string }
  | { key: Key; kind: "number"; text: string; min: number; max: number }
  | { key: Key; kind: "multi"; text: string; choices: readonly Choice[]; when: (a: Answers) => boolean };

const THEMES: readonly Choice<SnowThemeName>[] = [
  { value: "auto", label: "Auto (white on dark pages, icy blue on light)" },
  { value: "icy", label: "Icy" },
  { value: "candy-cane", label: "Candy cane (red and pink)" },
  { value: "gold", label: "Gold" },
];
const FLAKES: readonly Choice<FlakeStyle>[] = [
  { value: "dot", label: "Soft dots" },
  { value: "crystal", label: "Crystals" },
  { value: "sparkle", label: "Sparkles" },
];
const CONTROLS: readonly Choice<ControlsChoice>[] = [
  { value: "menu", label: "A small ❄ menu button" },
  { value: "bar", label: "A bar of buttons" },
  { value: "none", label: "No controls" },
];
const SEASONS: readonly Choice<Season>[] = [
  { value: "always", label: "Always" },
  { value: "december", label: "Only in December" },
  { value: "winter", label: "December to February" },
  { value: "new-year", label: "Always, with fireworks instead on 31 Dec and 1 Jan" },
];
const MENU_ITEMS: readonly Choice<SnowAction>[] = ALL_ACTIONS.map((a) => ({ value: a, label: DEFAULT_LABELS[a] }));

export const QUESTIONS: readonly Question[] = [
  { key: "theme", kind: "choice", text: "Colour of the snow", choices: THEMES },
  { key: "flakeStyle", kind: "choice", text: "Flake style", choices: FLAKES },
  { key: "count", kind: "number", text: "How many flakes (90 is calm, 300 is a blizzard)", min: 0, max: 1200 },
  { key: "wind", kind: "number", text: "Wind in px/s (negative blows left, 0 is calm)", min: -200, max: 200 },
  { key: "santa", kind: "yesno", text: "Santa's sleigh flying past now and then" },
  { key: "countdown", kind: "yesno", text: "Countdown badge (\"15 days to Christmas\")" },
  { key: "icicles", kind: "yesno", text: "Icicles along the top edge" },
  { key: "snowman", kind: "yesno", text: "Snowman in a corner who gets buried by the snow" },
  { key: "digger", kind: "yesno", text: "Excavator that digs away the snow when it gets deep" },
  { key: "lights", kind: "yesno", text: "Christmas lights along the top" },
  { key: "hover", kind: "yesno", text: "Snow puffs off elements marked data-snow-hover when hovered" },
  { key: "piles", kind: "yesno", text: "Snow piles up on elements marked data-snow-pile" },
  { key: "ground", kind: "yesno", text: "Snow piles up along the bottom of the window" },
  { key: "interactive", kind: "yesno", text: "The cursor pushes flakes and sweeps piled snow" },
  { key: "controls", kind: "choice", text: "Controls for visitors", choices: CONTROLS },
  { key: "menuItems", kind: "multi", text: "Menu items to show", choices: MENU_ITEMS, when: (a) => a.controls === "menu" },
  { key: "season", kind: "choice", text: "When to show it", choices: SEASONS },
];

type PropValue = string | number | boolean | { actions: readonly string[] };

/** Only what differs from the defaults, in question order. */
export function toProps(a: Answers): [string, PropValue][] {
  const d = DEFAULT_ANSWERS;
  const props: [string, PropValue][] = [];
  const add = (name: string, value: PropValue, changed: boolean) => changed && props.push([name, value]);
  add("theme", a.theme, a.theme !== d.theme);
  add("flakeStyle", a.flakeStyle, a.flakeStyle !== d.flakeStyle);
  add("count", a.count, a.count !== d.count);
  add("wind", a.wind, a.wind !== d.wind);
  add("santa", false, !a.santa);
  for (const k of ["countdown", "icicles", "snowman", "digger", "lights"] as const) add(k, true, a[k]);
  add("hoverSelector", "", !a.hover);
  add("pileSelector", "", !a.piles);
  add("ground", false, !a.ground);
  add("interactive", false, !a.interactive);
  if (a.controls === "bar") add("controls", "bar", true);
  // A ❄ menu with no items is no controls.
  if (a.controls === "none" || (a.controls === "menu" && a.menuItems.length === 0)) add("controls", false, true);
  const allItems = a.menuItems.length === ALL_ACTIONS.length;
  if (a.controls === "menu") add("menu", { actions: a.menuItems }, !allItems && a.menuItems.length > 0);
  add("season", a.season, a.season !== d.season);
  return props;
}

function formatProp([name, value]: [string, PropValue]): string {
  if (value === true) return ` ${name}`;
  if (typeof value === "string") return ` ${name}="${value}"`;
  if (typeof value === "object") return ` ${name}={{ actions: [${value.actions.map((x) => `"${x}"`).join(", ")}] }}`;
  return ` ${name}={${value}}`;
}

export function toTag(a: Answers): string {
  return `<LetItSnow${toProps(a).map(formatProp).join("")} />`;
}

const onOff = (b: boolean) => (b ? "on" : "off");
const labelOf = (choices: readonly Choice[], value: string) => choices.find((c) => c.value === value)?.label ?? value;

/** The answers in plain words, one line each, for the summary at the end. */
export function describeAnswers(a: Answers): string[] {
  const wind = a.wind === 0 ? "calm" : `${Math.abs(a.wind)} px/s to the ${a.wind > 0 ? "right" : "left"}`;
  const controls =
    a.controls === "menu" && a.menuItems.length > 0
      ? `❄ menu with ${a.menuItems.length === ALL_ACTIONS.length ? `all ${ALL_ACTIONS.length}` : a.menuItems.length} items`
      : a.controls === "bar" ? "button bar" : "none";
  return [
    `Colour: ${THEME_LABELS[a.theme]}`,
    `Flakes: ${labelOf(FLAKES, a.flakeStyle)}`,
    `Amount: ${a.count} flakes`,
    `Wind: ${wind}`,
    `Santa's sleigh: ${onOff(a.santa)}`,
    `Countdown: ${onOff(a.countdown)}`,
    `Icicles: ${onOff(a.icicles)}`,
    `Snowman: ${onOff(a.snowman)}`,
    `Excavator: ${onOff(a.digger)}`,
    `Lights: ${onOff(a.lights)}`,
    `Snow on hover: ${onOff(a.hover)}`,
    `Piles on cards: ${onOff(a.piles)}`,
    `Ground snow: ${onOff(a.ground)}`,
    `Cursor effects: ${onOff(a.interactive)}`,
    `Controls: ${controls}`,
    `Shown: ${labelOf(SEASONS, a.season)}`,
  ];
}
