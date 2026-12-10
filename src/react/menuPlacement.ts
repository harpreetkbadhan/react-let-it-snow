/** Where the ❄ menu button sits, and how it avoids sitting on top of the page's own buttons. */

export type MenuCorner = "bottom-right" | "bottom-left" | "top-right" | "top-left";
/** A corner, or a slim tab on the middle of the right or left edge. */
export type MenuPlacement = MenuCorner | "right-edge" | "left-edge";

/** Distance of a corner button from the window edges (px). */
export const OFFSET = 16;
/** Corner button size (px). */
export const BUTTON_SIZE = 40;
/** Edge tab size (px). */
export const EDGE_TAB = { width: 24, height: 44 } as const;

const CORNERS: readonly MenuCorner[] = ["bottom-right", "bottom-left", "top-right", "top-left"];
const EDGES: readonly MenuPlacement[] = ["right-edge", "left-edge"];
/** Something you can click: the menu must not cover it. */
const INTERACTIVE = "a[href],button,input,select,textarea,[role=button],[role=link],[tabindex]:not([tabindex='-1'])";
/** The snow's own things that pass by (Santa); they'd make a corner look taken for a moment. */
const OWN_PASSING = "[data-rlis-santa]";
/** An element covering more than this share of the window in both directions is a page shell, not a widget. */
const SHELL_SHARE = 0.6;

export interface SpotRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The box the button would take at this placement, in a `width` × `height` window. */
export function spotRect(p: MenuPlacement, width: number, height: number): SpotRect {
  if (p === "right-edge" || p === "left-edge") {
    const x = p === "right-edge" ? width - EDGE_TAB.width : 0;
    return { x, y: (height - EDGE_TAB.height) / 2, w: EDGE_TAB.width, h: EDGE_TAB.height };
  }
  const x = p.endsWith("right") ? width - OFFSET - BUTTON_SIZE : OFFSET;
  const y = p.startsWith("bottom") ? height - OFFSET - BUTTON_SIZE : OFFSET;
  return { x, y, w: BUTTON_SIZE, h: BUTTON_SIZE };
}

function isShell(el: Element, width: number, height: number): boolean {
  const b = el.getBoundingClientRect();
  return b.width > width * SHELL_SHARE && b.height > height * SHELL_SHARE;
}

/** Inside a fixed or sticky element that isn't the whole page (a header, a widget…). */
function isFloating(el: Element, width: number, height: number): boolean {
  for (let a: Element | null = el; a && a !== document.body; a = a.parentElement) {
    const pos = getComputedStyle(a).position;
    if ((pos === "fixed" || pos === "sticky") && !isShell(a, width, height)) return true;
  }
  return false;
}

/**
 * Is a floating element (chat widget, help button…) or a clickable control under this spot?
 * Hit-testing skips `pointer-events: none`, so the snow's own decorations never count.
 */
function isTaken(r: SpotRect, own: Element | null, width: number, height: number): boolean {
  const inset = 2;
  const points = [
    [r.x + r.w / 2, r.y + r.h / 2],
    [r.x + inset, r.y + inset],
    [r.x + r.w - inset, r.y + inset],
    [r.x + inset, r.y + r.h - inset],
    [r.x + r.w - inset, r.y + r.h - inset],
  ] as const;
  for (const [x, y] of points) {
    for (const el of document.elementsFromPoint(x, y)) {
      if (el === document.body || el === document.documentElement || own?.contains(el)) continue;
      if (el.closest(OWN_PASSING)) continue;
      const control = el.closest(INTERACTIVE);
      if ((control && !isShell(control, width, height)) || isFloating(el, width, height)) return true;
    }
  }
  return false;
}

/**
 * The first free spot: the preferred one, then the other corners, then an edge tab.
 * If everything is taken, the right-edge tab (least likely to cover anything important).
 */
export function pickPlacement(preferred: MenuPlacement, own: Element | null, width: number, height: number): MenuPlacement {
  if (typeof document === "undefined" || typeof document.elementsFromPoint !== "function") return preferred;
  const order = [preferred, ...CORNERS, ...EDGES].filter((p, i, all) => all.indexOf(p) === i);
  return order.find((p) => !isTaken(spotRect(p, width, height), own, width, height)) ?? "right-edge";
}
