import type { SnowControls } from "./useSnow";

export type SnowAction = "pause" | "restart" | "gust" | "more" | "style" | "melt";

export const ALL_ACTIONS: readonly SnowAction[] = ["pause", "restart", "gust", "more", "style", "melt"];

export type ActionLabels = Record<SnowAction | "resume", string>;

export const DEFAULT_LABELS: ActionLabels = {
  pause: "Pause",
  resume: "Resume",
  restart: "Restart",
  gust: "Gust of wind",
  more: "More snow",
  style: "Flake style",
  melt: "Melt the snow",
};

/** What each button does, and its current text. */
export function actionHandlers(snow: SnowControls, labels?: Partial<ActionLabels>) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const run: Record<SnowAction, () => void> = {
    pause: snow.toggle,
    restart: snow.restart,
    gust: () => snow.gust(),
    more: () => snow.moreSnow(),
    style: snow.cycleFlakeStyle,
    melt: snow.melt,
  };
  const label = (a: SnowAction) => (a === "pause" && snow.paused ? text.resume : text[a]);
  return { run, label };
}
