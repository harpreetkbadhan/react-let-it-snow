/** A small snowman in a bottom corner. Drawn before the ground snow, so piling snow buries him. */

export interface SnowmanOptions {
  /** Default "bottom-left". */
  corner?: "bottom-left" | "bottom-right";
  /** Height in px. Default 64. */
  height?: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const SNOWMAN_DEFAULT_HEIGHT = 64;
const EDGE = 24;
const MIN_VIEW_WIDTH = 480;

/** Where he stands in an area of width × height, or null when the area is too narrow. */
export function snowmanRect(width: number, height: number, opts: SnowmanOptions): Rect | null {
  if (width < MIN_VIEW_WIDTH) return null;
  const h = opts.height ?? SNOWMAN_DEFAULT_HEIGHT;
  const w = h * 0.75;
  const x = opts.corner === "bottom-right" ? width - EDGE - w : EDGE;
  return { x, y: height - h, w, h };
}

function ball(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

export function drawSnowman(ctx: CanvasRenderingContext2D, r: Rect): void {
  const cx = r.x + r.w / 2;
  const u = r.h / 64; // drawing units: designed at 64 px tall
  const bottom = r.y + r.h;
  ctx.save();
  // twig arms (behind the body)
  ctx.strokeStyle = "#6b4a2b";
  ctx.lineWidth = 1.6 * u;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 9 * u, bottom - 38 * u);
  ctx.lineTo(cx - 22 * u, bottom - 46 * u);
  ctx.moveTo(cx - 18 * u, bottom - 43.5 * u);
  ctx.lineTo(cx - 20 * u, bottom - 49 * u);
  ctx.moveTo(cx + 9 * u, bottom - 38 * u);
  ctx.lineTo(cx + 22 * u, bottom - 47 * u);
  ctx.stroke();
  // body
  ctx.fillStyle = "#f8fbff";
  ctx.strokeStyle = "rgba(90, 110, 140, 0.45)";
  ctx.lineWidth = 1 * u;
  ball(ctx, cx, bottom - 13 * u, 13 * u);
  ball(ctx, cx, bottom - 34 * u, 10 * u);
  ball(ctx, cx, bottom - 50 * u, 7.5 * u);
  // scarf
  ctx.fillStyle = "#d62f2f";
  ctx.fillRect(cx - 7.5 * u, bottom - 44.5 * u, 15 * u, 3 * u);
  ctx.fillRect(cx + 2 * u, bottom - 44 * u, 3 * u, 8 * u);
  // hat
  ctx.fillStyle = "#1f2430";
  ctx.fillRect(cx - 8 * u, bottom - 57 * u, 16 * u, 2 * u);
  ctx.fillRect(cx - 5 * u, bottom - 64 * u, 10 * u, 7.5 * u);
  // face and buttons
  ctx.fillStyle = "#1f2430";
  for (const [dx, dy] of [[-2.6, -52], [2.6, -52], [0, -36], [0, -31]] as const) {
    ctx.beginPath();
    ctx.arc(cx + dx * u, bottom + dy * u, 1 * u, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#f08c2e";
  ctx.beginPath();
  ctx.moveTo(cx, bottom - 50 * u);
  ctx.lineTo(cx + 7 * u, bottom - 48.8 * u);
  ctx.lineTo(cx, bottom - 48 * u);
  ctx.fill();
  ctx.restore();
}
