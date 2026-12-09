import { useEffect, useState } from "react";
import { ChristmasLights } from "./ChristmasLights";
import type { ChristmasLightsProps } from "./ChristmasLights";
import { SnowProvider } from "./context";
import { SnowControls } from "./SnowControls";
import type { SnowControlsProps } from "./SnowControls";
import { Snowfall } from "./Snowfall";
import type { SnowfallProps } from "./Snowfall";

export type Season = "always" | "december" | "winter";

/** Is the snow in season on this date? "winter" = December to February. */
export function inSeason(season: Season, date: Date = new Date()): boolean {
  const month = date.getMonth();
  if (season === "december") return month === 11;
  if (season === "winter") return month === 11 || month <= 1;
  return true;
}

/** Snow also piles on the page's <header> and <footer> without any markup changes. */
export const AUTO_PILE_SELECTOR = "[data-snow-pile], header, footer";

export interface LetItSnowProps extends SnowfallProps {
  /** Twinkling lights along the top. true (default), false, or ChristmasLights props. */
  lights?: boolean | ChristmasLightsProps;
  /** Button bar. true (default), false, or SnowControls props. */
  controls?: boolean | SnowControlsProps;
  /** When to show it. Default "always". */
  season?: Season;
}

/**
 * Everything in one line: snow, lights and controls. Drop it anywhere in your layout;
 * it doesn't wrap your content.
 */
export function LetItSnow({
  lights = true,
  controls = true,
  season = "always",
  pileSelector = AUTO_PILE_SELECTOR,
  ...snowProps
}: LetItSnowProps) {
  // Decided after mount so the server and browser render the same markup.
  const [active, setActive] = useState(false);
  useEffect(() => setActive(inSeason(season)), [season]);
  if (!active) return null;

  return (
    <SnowProvider>
      {lights && <ChristmasLights {...(lights === true ? {} : lights)} />}
      <Snowfall pileSelector={pileSelector} {...snowProps} />
      {controls && <SnowControls {...(controls === true ? {} : controls)} />}
    </SnowProvider>
  );
}
