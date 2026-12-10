import { useContext, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ALL_ACTIONS, actionHandlers, isExtra } from "./actions";
import type { ActionLabels, SnowAction } from "./actions";
import { ExtrasContext } from "./extras";
import { useSnow } from "./useSnow";
import { BUTTON_SIZE, EDGE_TAB, OFFSET, pickPlacement } from "./menuPlacement";
import type { MenuPlacement } from "./menuPlacement";

export type { MenuCorner, MenuPlacement } from "./menuPlacement";

/** Look again after this long (ms), for chat widgets and help buttons that load late. */
const RECHECK_MS = [0, 1500, 5000] as const;

export interface SnowMenuProps {
  /**
   * Where the button sits. Default "bottom-right". If the page already has a button or a floating
   * widget there, it moves to a free corner, or to a slim tab on the side edge if every corner is taken.
   * "right-edge" / "left-edge" put it on the edge tab directly.
   */
  corner?: MenuPlacement;
  /** Which actions to list, in order. Default: all. */
  actions?: readonly SnowAction[];
  labels?: Partial<ActionLabels>;
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}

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
.rlis-menu-item[role=menuitemcheckbox] { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.rlis-menu-item[role=menuitemcheckbox]::after { content: ""; flex: none; width: 26px; height: 15px; border-radius: 999px;
  background: rgba(255,255,255,.22) radial-gradient(circle at 7.5px 50%, #f1f5f9 5px, transparent 5.5px); }
.rlis-menu-item[aria-checked=true]::after { background: #60a5fa radial-gradient(circle at 18.5px 50%, #fff 5px, transparent 5.5px); }
.rlis-menu-sep { height: 1px; margin: 5px 6px; background: rgba(255,255,255,.16); }
`;

function placementStyle(p: MenuPlacement): CSSProperties {
  if (p === "right-edge" || p === "left-edge") {
    const side = p === "right-edge" ? "right" : "left";
    return {
      position: "fixed",
      top: "50%",
      transform: "translateY(-50%)",
      [side]: 0,
      display: "flex",
      flexDirection: side === "right" ? "row-reverse" : "row",
      alignItems: "center",
      gap: 8,
    };
  }
  const [v, h] = p.split("-") as ["top" | "bottom", "left" | "right"];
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

function buttonStyle(p: MenuPlacement): CSSProperties {
  const base: CSSProperties = { ...GLASS, display: "grid", placeItems: "center", cursor: "pointer", padding: 0 };
  if (p === "right-edge") return { ...base, width: EDGE_TAB.width, height: EDGE_TAB.height, borderRadius: "10px 0 0 10px", borderRight: "none" };
  if (p === "left-edge") return { ...base, width: EDGE_TAB.width, height: EDGE_TAB.height, borderRadius: "0 10px 10px 0", borderLeft: "none" };
  return { ...base, width: BUTTON_SIZE, height: BUTTON_SIZE, borderRadius: 999 };
}

function SnowflakeIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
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
  const [placement, setPlacement] = useState<MenuPlacement>(corner);
  const rootRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(open);
  const extras = useContext(ExtrasContext);
  const { run, label, checked, available } = actionHandlers(snow, labels, extras);
  const shown = actions.filter(available);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // Stay clear of the page's own buttons and widgets; never jump while the menu is open,
  // and look again once it closes. clientWidth/Height leave out the scrollbar, like fixed layout does.
  useEffect(() => {
    if (open) return;
    const place = () => {
      if (openRef.current) return;
      const { clientWidth, clientHeight } = document.documentElement;
      setPlacement(pickPlacement(corner, rootRef.current, clientWidth, clientHeight));
    };
    const timers = RECHECK_MS.map((ms) => setTimeout(place, ms));
    let frame = 0;
    const onResize = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        place();
      });
    };
    window.addEventListener("resize", onResize);
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [corner, open]);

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
    <div ref={rootRef} data-placement={placement} className={className} style={{ ...placementStyle(placement), zIndex, ...style }}>
      <style>{MENU_CSS}</style>
      <button
        type="button"
        className="rlis-menu-toggle"
        aria-label="Snow controls"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        style={buttonStyle(placement)}
      >
        <SnowflakeIcon size={placement.endsWith("edge") ? 14 : 18} />
      </button>
      {open && (
        <div role="menu" aria-label="Snow controls" style={{ ...GLASS, borderRadius: 12, padding: 6, minWidth: 170, maxHeight: "calc(100vh - 88px)", overflowY: "auto" }}>
          {shown.map((a, i) => {
            const on = checked(a);
            // A line between the snow actions and the decorations.
            const firstExtra = isExtra(a) && i > 0 && !isExtra(shown[i - 1] ?? a);
            return [
              firstExtra && <div key={`${a}-sep`} role="separator" className="rlis-menu-sep" />,
              <button
                key={a}
                type="button"
                role={on === undefined ? "menuitem" : "menuitemcheckbox"}
                aria-checked={on}
                className="rlis-menu-item"
                // Colour and decorations don't need the snow to be running.
                disabled={!snow.ready && on === undefined && a !== "theme"}
                onClick={run[a]}
              >
                {label(a)}
              </button>,
            ];
          })}
        </div>
      )}
    </div>
  );
}
