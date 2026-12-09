import { useEffect, useState } from "react";
import { ChristmasLights } from "./ChristmasLights";
import type { ChristmasLightsProps } from "./ChristmasLights";
import { SnowProvider } from "./context";
import { SnowControls } from "./SnowControls";
import { SantaSleigh } from "./SantaSleigh";
import type { SantaSleighProps } from "./SantaSleigh";
import { SnowMenu } from "./SnowMenu";
import type { SnowMenuProps } from "./SnowMenu";
import type { SnowControlsProps } from "./SnowControls";
import { Snowfall } from "./Snowfall";
import type { SnowfallProps } from "./Snowfall";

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

export interface LetItSnowProps extends SnowfallProps {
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
  /** When to show it. Default "always". */
  season?: Season;
}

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
  pileSelector = AUTO_PILE_SELECTOR,
  ...snowProps
}: LetItSnowProps) {
  // Decided after mount so the server and browser render the same markup.
  const [active, setActive] = useState(false);
  useEffect(() => setActive(inSeason(season)), [season]);
  if (!active) return null;

  return (
    <SnowProvider>
      {santa && <SantaSleigh {...(santa === true ? {} : santa)} />}
      {lights && <ChristmasLights {...(lights === true ? {} : lights)} />}
      <Snowfall pileSelector={pileSelector} {...snowProps} />
      {(controls === true || controls === "menu") && <SnowMenu {...menu} />}
      {controls === "bar" && <SnowControls />}
      {typeof controls === "object" && <SnowControls {...controls} />}
    </SnowProvider>
  );
}
