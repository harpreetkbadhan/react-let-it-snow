import { useEffect, useRef, useState } from "react";
import { ChristmasLights } from "./ChristmasLights";
import type { ChristmasLightsProps } from "./ChristmasLights";
import { SnowProvider } from "./context";
import { SnowControls } from "./SnowControls";
import { Countdown } from "./Countdown";
import type { CountdownProps } from "./Countdown";
import { Fireworks } from "./Fireworks";
import { Icicles } from "./Icicles";
import type { SnowmanOptions } from "../engine/snowman";
import type { IciclesProps } from "./Icicles";
import { SantaSleigh } from "./SantaSleigh";
import type { SantaSleighProps } from "./SantaSleigh";
import { SnowMenu } from "./SnowMenu";
import type { SnowMenuProps } from "./SnowMenu";
import type { SnowControlsProps } from "./SnowControls";
import { Snowfall } from "./Snowfall";
import type { SnowfallProps } from "./Snowfall";
import { msUntilMidnight } from "./christmasDate";
import { useSnow } from "./useSnow";
import { nextTheme } from "./actions";
import type { ExtraName, SnowExtras } from "./actions";
import { ExtrasContext } from "./extras";
import type { SnowThemeName } from "../engine/themes";
import type { SnowControls as SnowControlsApi } from "./useSnow";

export type Season = "always" | "december" | "winter" | "new-year";

/**
 * Is it in season on this date (local time)? "winter" = December to February;
 * "new-year" = 31 December and 1 January.
 */
export function inSeason(season: Season, date: Date = new Date()): boolean {
  const month = date.getMonth();
  if (season === "new-year") return (month === 11 && date.getDate() === 31) || (month === 0 && date.getDate() === 1);
  if (season === "december") return month === 11;
  if (season === "winter") return month === 11 || month <= 1;
  return true;
}

/** Snow piles only where you ask for it, plus along the bottom of the window. */
export const AUTO_PILE_SELECTOR = "[data-snow-pile]";

export interface LetItSnowProps extends Omit<SnowfallProps, "snowman"> {
  /** Twinkling lights along the top. false (default), true, or ChristmasLights props. */
  lights?: boolean | ChristmasLightsProps;
  /**
   * true / "menu" (default): one small snowflake button in the corner that opens the controls.
   * "bar": the full row of buttons. false: none. Or props for the bar.
   */
  controls?: boolean | "menu" | "bar" | SnowControlsProps;
  /** Corner and options for the menu button. */
  menu?: SnowMenuProps;
  /** Santa's sleigh flying past every few seconds. true (default), false, or SantaSleigh props. */
  santa?: boolean | SantaSleighProps;
  /**
   * When to show it. Default "always". "new-year": snow as usual, but fireworks instead on
   * 31 December and 1 January.
   */
  season?: Season;
  /** A small snowman in a bottom corner who gets buried by the snow. false (default), true, or { corner, height }. */
  snowman?: boolean | SnowmanOptions;
  /** A row of icicles along the top edge. false (default), true, or Icicles props. */
  icicles?: boolean | IciclesProps;
  /** A small "🎄 16 days to Christmas" badge. false (default), true, or Countdown props. */
  countdown?: boolean | CountdownProps;
  /** Receives the controls (pause, gust, melt…) once the snow has started; null when it stops. */
  controlsRef?: { current: SnowControlsApi | null };
}

/** Only one snow layer per page, even if the script tag and the React component are both present. */
const OWNER_KEY = "__rlisOwner";
const RELEASED_EVENT = "rlis:released";
type OwnerWindow = Window & { [OWNER_KEY]?: object };

/** Claims the page; an instance that loses waits and takes over when the owner goes away. */
function useSinglePageOwner(enabled: boolean): boolean {
  const token = useRef({});
  const [owns, setOwns] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const w = window as OwnerWindow;
    const tryClaim = () => {
      if (w[OWNER_KEY] && w[OWNER_KEY] !== token.current) return false;
      w[OWNER_KEY] = token.current;
      setOwns(true);
      return true;
    };
    if (!tryClaim()) w.addEventListener(RELEASED_EVENT, tryClaim);
    return () => {
      w.removeEventListener(RELEASED_EVENT, tryClaim);
      if (w[OWNER_KEY] === token.current) {
        delete w[OWNER_KEY];
        w.dispatchEvent(new Event(RELEASED_EVENT));
      }
      setOwns(false);
    };
  }, [enabled]);
  return owns;
}

/** Re-checks the date at each local midnight, so an open tab switches snow ↔ fireworks on time. */
function useToday(): Date | null {
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const now = new Date();
      setToday(now);
      timer = setTimeout(tick, msUntilMidnight(now) + 50);
    };
    tick();
    return () => clearTimeout(timer);
  }, []);
  return today;
}

function ControlsBridge({ target }: { target: { current: SnowControlsApi | null } }) {
  const snow = useSnow();
  useEffect(() => {
    target.current = snow.ready ? snow : null;
  }, [snow, target]);
  useEffect(() => () => {
    target.current = null;
  }, [target]);
  return null;
}

/** What a visitor changed from the ❄ menu, on top of the site's own settings. */
type Overrides = Partial<Record<ExtraName, boolean>> & { theme?: SnowThemeName };

/**
 * Everything in one line: snow, lights and controls. Drop it anywhere in your layout;
 * it doesn't wrap your content.
 */
export function LetItSnow({
  lights = false,
  controls = true,
  season = "always",
  menu,
  santa = true,
  countdown = false,
  icicles = false,
  snowman = false,
  digger = false,
  pileSelector = AUTO_PILE_SELECTOR,
  controlsRef,
  ...snowProps
}: LetItSnowProps) {
  // Decided after mount so the server and browser render the same markup.
  const today = useToday();
  const inSeasonNow = today !== null && (season === "new-year" || inSeason(season, today));
  const newYearNow = today !== null && season === "new-year" && inSeason("new-year", today);
  const owns = useSinglePageOwner(inSeasonNow);
  const [overrides, setOverrides] = useState<Overrides>({});
  const siteOn: Record<ExtraName, boolean> = {
    santa: Boolean(santa),
    countdown: Boolean(countdown),
    icicles: Boolean(icicles),
    snowman: Boolean(snowman),
    digger: Boolean(digger),
    lights: Boolean(lights),
    hover: snowProps.hoverSelector !== "",
  };
  const on = { ...siteOn, ...overrides } as Record<ExtraName, boolean>;
  const theme = overrides.theme ?? snowProps.theme ?? "auto";
  const canTheme = !snowProps.color || snowProps.color === "auto";
  const extras: SnowExtras = {
    theme,
    canTheme,
    canDig: snowProps.ground !== false,
    on,
    // From the latest overrides, so two quick clicks both count.
    cycleTheme: () => setOverrides((o) => ({ ...o, theme: nextTheme(o.theme ?? snowProps.theme ?? "auto") })),
    toggle: (name) => setOverrides((o) => ({ ...o, [name]: !(o[name] ?? siteOn[name]) })),
  };
  // Fireworks mode has no snow controls: make sure nobody holds stale ones.
  useEffect(() => {
    if (newYearNow && controlsRef) controlsRef.current = null;
  }, [newYearNow, controlsRef]);
  if (!inSeasonNow || !owns) return null;

  if (newYearNow) {
    const newYearText = (d: Date) => (d.getMonth() === 0 ? "🎆 Happy New Year!" : "🎆 New Year's Eve");
    return (
      <>
        <Fireworks />
        {on.countdown && <Countdown textFor={newYearText} {...(typeof countdown === "object" ? countdown : {})} />}
      </>
    );
  }

  return (
    <SnowProvider>
      <ExtrasContext.Provider value={extras}>
      {on.icicles && <Icicles {...(typeof icicles === "object" ? icicles : {})} />}
      {on.santa && <SantaSleigh {...(typeof santa === "object" ? santa : {})} />}
      {on.lights && <ChristmasLights {...(typeof lights === "object" ? lights : {})} />}
      <Snowfall
        pileSelector={pileSelector}
        {...snowProps}
        snowman={on.snowman ? (typeof snowman === "object" ? snowman : {}) : false}
        digger={on.digger}
        theme={theme}
        hoverSelector={on.hover ? snowProps.hoverSelector || "[data-snow-hover]" : ""}
      />
      {(controls === true || controls === "menu") && <SnowMenu {...menu} />}
      {controls === "bar" && <SnowControls />}
      {typeof controls === "object" && <SnowControls {...controls} />}
      {on.countdown && <Countdown {...(typeof countdown === "object" ? countdown : {})} />}
      {controlsRef && <ControlsBridge target={controlsRef} />}
      </ExtrasContext.Provider>
    </SnowProvider>
  );
}
