import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { countdownText, msUntilMidnight } from "./christmasDate";
import type { CountdownTexts } from "./christmasDate";

export type CountdownPosition = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export interface CountdownProps {
  /** Your own words: `{ days: "Noch {n} Tage", greeting: "Frohe Weihnachten!" }`. */
  texts?: Partial<CountdownTexts>;
  /** Replace the text completely, e.g. for another holiday. Called on mount and at each local midnight. */
  textFor?: (date: Date) => string;
  /** Default "top-right". */
  position?: CountdownPosition;
  /** Also show on screens narrower than 480 px. Default false. */
  showOnMobile?: boolean;
  onDismiss?: () => void;
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}

const OFFSET = 16;

const CSS = `
.rlis-countdown-close { all: unset; display: grid; place-items: center; width: 22px; height: 22px; border-radius: 999px;
  cursor: pointer; opacity: .7; font-size: 13px; line-height: 1; }
.rlis-countdown-close:hover, .rlis-countdown-close:focus-visible { opacity: 1; background: rgba(255,255,255,.12); }
.rlis-countdown-close:focus-visible { outline: 2px solid #93c5fd; outline-offset: 1px; }
@media (max-width: 479px) { .rlis-countdown[data-mobile="false"] { display: none !important; } }
`;

function cornerStyle(position: CountdownPosition): CSSProperties {
  const [v, h] = position.split("-") as ["top" | "bottom", "left" | "right"];
  return { position: "fixed", [v]: OFFSET, [h]: OFFSET };
}

/** A small "🎄 16 days to Christmas" badge. Shows "Merry Christmas!" on 24–26 December. */
export function Countdown({
  texts,
  textFor,
  position = "top-right",
  showOnMobile = false,
  onDismiss,
  zIndex = 10000,
  className,
  style,
}: CountdownProps) {
  // Set after mount: the server's date may differ from the visitor's.
  const [now, setNow] = useState<Date | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const date = new Date();
      setNow(date);
      timer = setTimeout(tick, msUntilMidnight(date) + 50);
    };
    tick();
    return () => clearTimeout(timer);
  }, []);

  if (!now || dismissed) return null;
  const text = textFor ? textFor(now) : countdownText(now, texts).text;

  return (
    <div
      className={`rlis-countdown${className ? ` ${className}` : ""}`}
      data-mobile={String(showOnMobile)}
      style={{
        ...cornerStyle(position),
        zIndex,
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "5px 6px 5px 12px",
        borderRadius: 999,
        background: "rgba(17, 20, 30, 0.82)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        border: "1px solid rgba(255, 255, 255, 0.16)",
        color: "#f1f5f9",
        font: '13px/1.2 system-ui, -apple-system, "Segoe UI", sans-serif',
        ...style,
      }}
    >
      <style>{CSS}</style>
      <span role="status" aria-live="polite">{text}</span>
      <button
        type="button"
        className="rlis-countdown-close"
        aria-label="Hide countdown"
        onClick={() => {
          setDismissed(true);
          onDismiss?.();
        }}
      >
        ✕
      </button>
    </div>
  );
}
