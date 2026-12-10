import { useContext } from "react";
import type { CSSProperties } from "react";
import { SNOW_ACTIONS, actionHandlers } from "./actions";
import type { ActionLabels, SnowAction } from "./actions";
import { ExtrasContext } from "./extras";
import { useSnow } from "./useSnow";

export type { SnowAction } from "./actions";

export interface SnowControlsProps {
  /** Which buttons to show, in order. Default: the six snow actions (pause … melt). */
  actions?: readonly SnowAction[];
  /** Where the bar floats. "inline" puts it in normal page flow. Default "bottom". */
  position?: "bottom" | "top" | "inline";
  /** Override button text. */
  labels?: Partial<ActionLabels>;
  className?: string;
  style?: CSSProperties;
  buttonClassName?: string;
  buttonStyle?: CSSProperties;
}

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
  actions = SNOW_ACTIONS,
  position = "bottom",
  labels,
  className,
  style,
  buttonClassName,
  buttonStyle,
}: SnowControlsProps) {
  const snow = useSnow();
  const extras = useContext(ExtrasContext);
  const { run: handlers, label: labelFor, checked, available } = actionHandlers(snow, labels, extras);

  return (
    <div
      role="toolbar"
      aria-label="Snow controls"
      className={className}
      style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", ...BAR_POSITION[position], ...style }}
    >
      {actions.filter(available).map((a) => (
        <button
          key={a}
          type="button"
          onClick={handlers[a]}
          disabled={!snow.ready}
          aria-pressed={a === "pause" ? snow.paused : checked(a)}
          className={buttonClassName}
          style={{ ...(buttonClassName ? {} : BUTTON_STYLE), ...buttonStyle }}
        >
          {labelFor(a)}
        </button>
      ))}
    </div>
  );
}
