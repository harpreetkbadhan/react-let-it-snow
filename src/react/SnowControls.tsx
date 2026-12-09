import type { CSSProperties } from "react";
import { useSnow } from "./useSnow";

export type SnowAction = "pause" | "restart" | "gust" | "more" | "style" | "melt";

export interface SnowControlsProps {
  /** Which buttons to show, in order. Default: all. */
  actions?: readonly SnowAction[];
  /** Where the bar floats. "inline" puts it in normal page flow. Default "bottom". */
  position?: "bottom" | "top" | "inline";
  /** Override button text. */
  labels?: Partial<Record<SnowAction | "resume", string>>;
  className?: string;
  style?: CSSProperties;
  buttonClassName?: string;
  buttonStyle?: CSSProperties;
}

const ALL_ACTIONS: readonly SnowAction[] = ["pause", "restart", "gust", "more", "style", "melt"];

const DEFAULT_LABELS: Record<SnowAction | "resume", string> = {
  pause: "Pause",
  resume: "Resume",
  restart: "Restart",
  gust: "Gust of wind",
  more: "More snow",
  style: "Flake style",
  melt: "Melt the snow",
};

const BAR_POSITION: Record<NonNullable<SnowControlsProps["position"]>, CSSProperties> = {
  bottom: { position: "fixed", bottom: 16, left: "50%", transform: "translateX(-50%)", zIndex: 10000 },
  top: { position: "fixed", top: 16, left: "50%", transform: "translateX(-50%)", zIndex: 10000 },
  inline: {},
};

const BUTTON_STYLE: CSSProperties = {
  font: "inherit",
  fontSize: 14,
  padding: "8px 16px",
  borderRadius: 999,
  border: "1px solid rgba(0,0,0,0.12)",
  background: "rgba(255,255,255,0.92)",
  color: "#1f2937",
  cursor: "pointer",
  whiteSpace: "nowrap",
};

/** A ready-made button bar. Needs <SnowProvider> around it. */
export function SnowControls({
  actions = ALL_ACTIONS,
  position = "bottom",
  labels,
  className,
  style,
  buttonClassName,
  buttonStyle,
}: SnowControlsProps) {
  const snow = useSnow();
  const text = { ...DEFAULT_LABELS, ...labels };
  const handlers: Record<SnowAction, () => void> = {
    pause: snow.toggle,
    restart: snow.restart,
    gust: () => snow.gust(),
    more: () => snow.moreSnow(),
    style: snow.cycleFlakeStyle,
    melt: snow.melt,
  };
  const labelFor = (a: SnowAction) => (a === "pause" && snow.paused ? text.resume : text[a]);

  return (
    <div
      role="toolbar"
      aria-label="Snow controls"
      className={className}
      style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", ...BAR_POSITION[position], ...style }}
    >
      {actions.map((a) => (
        <button
          key={a}
          type="button"
          onClick={handlers[a]}
          disabled={!snow.ready}
          aria-pressed={a === "pause" ? snow.paused : undefined}
          className={buttonClassName}
          style={{ ...(buttonClassName ? {} : BUTTON_STYLE), ...buttonStyle }}
        >
          {labelFor(a)}
        </button>
      ))}
    </div>
  );
}
