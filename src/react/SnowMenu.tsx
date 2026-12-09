import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ALL_ACTIONS, actionHandlers } from "./actions";
import type { ActionLabels, SnowAction } from "./actions";
import { useSnow } from "./useSnow";

export type MenuCorner = "bottom-right" | "bottom-left" | "top-right" | "top-left";

export interface SnowMenuProps {
  /** Which corner the button sits in. Default "bottom-right". */
  corner?: MenuCorner;
  /** Which actions to list, in order. Default: all. */
  actions?: readonly SnowAction[];
  labels?: Partial<ActionLabels>;
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}

const OFFSET = 16;

const GLASS: CSSProperties = {
  background: "rgba(17, 20, 30, 0.82)",
  backdropFilter: "blur(8px)",
  WebkitBackdropFilter: "blur(8px)",
  border: "1px solid rgba(255, 255, 255, 0.16)",
  boxShadow: "0 6px 24px rgba(0, 0, 0, 0.25)",
  color: "#f1f5f9",
};

const MENU_CSS = `
.rlis-menu-item { all: unset; box-sizing: border-box; display: block; width: 100%; padding: 7px 10px;
  border-radius: 8px; font: 13px/1.2 system-ui, -apple-system, "Segoe UI", sans-serif; cursor: pointer; white-space: nowrap; }
.rlis-menu-item:hover, .rlis-menu-item:focus-visible { background: rgba(255,255,255,0.12); }
.rlis-menu-item:focus-visible, .rlis-menu-toggle:focus-visible { outline: 2px solid #93c5fd; outline-offset: 2px; }
.rlis-menu-item:disabled { opacity: .5; cursor: default; }
`;

function cornerStyle(corner: MenuCorner): CSSProperties {
  const [v, h] = corner.split("-") as ["top" | "bottom", "left" | "right"];
  return {
    position: "fixed",
    [v]: OFFSET,
    [h]: OFFSET,
    display: "flex",
    flexDirection: v === "bottom" ? "column-reverse" : "column",
    alignItems: h === "right" ? "flex-end" : "flex-start",
    gap: 8,
  };
}

function SnowflakeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M4 10.5l3.4-.4-1.4-3.1M20 13.5l-3.4.4 1.4 3.1M4 13.5l3.4.4-1.4 3.1M20 10.5l-3.4-.4 1.4-3.1" />
    </svg>
  );
}

/** One small snowflake button in a corner that opens the snow controls. Needs <SnowProvider>. */
export function SnowMenu({
  corner = "bottom-right",
  actions = ALL_ACTIONS,
  labels,
  zIndex = 10000,
  className,
  style,
}: SnowMenuProps) {
  const snow = useSnow();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const { run, label } = actionHandlers(snow, labels);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: Event) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={className} style={{ ...cornerStyle(corner), zIndex, ...style }}>
      <style>{MENU_CSS}</style>
      <button
        type="button"
        className="rlis-menu-toggle"
        aria-label="Snow controls"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        style={{ ...GLASS, width: 40, height: 40, borderRadius: 999, display: "grid", placeItems: "center", cursor: "pointer", padding: 0 }}
      >
        <SnowflakeIcon />
      </button>
      {open && (
        <div role="menu" aria-label="Snow controls" style={{ ...GLASS, borderRadius: 12, padding: 6, minWidth: 150 }}>
          {actions.map((a) => (
            <button
              key={a}
              type="button"
              role="menuitem"
              className="rlis-menu-item"
              disabled={!snow.ready}
              onClick={run[a]}
            >
              {label(a)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
