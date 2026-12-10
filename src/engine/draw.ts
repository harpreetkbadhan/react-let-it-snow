import { PILE_RESOLUTION } from "./defaults";
import { isEmpty } from "./piles";
import { flakeColor } from "./themes";
import type { Flake, FlakeStyle, Pile } from "./types";

const SPRITE_SIZE = 64;
/** How much bigger than 2r each style is drawn. */
const STYLE_SCALE: Record<FlakeStyle, number> = { dot: 1.7, crystal: 3.2, sparkle: 3 };
const ROTATES: Record<FlakeStyle, boolean> = { dot: false, crystal: true, sparkle: true };

type Sprite = HTMLCanvasElement;
const spriteCache = new Map<string, Sprite | null>();

/** Pre-render one flake shape; drawing an image is far cheaper than paths each frame. */
export function getSprite(style: FlakeStyle, color: string): Sprite | null {
  const key = `${style}|${color}`;
  if (spriteCache.has(key)) return spriteCache.get(key) ?? null;
  const sprite = makeSprite(style, color);
  spriteCache.set(key, sprite);
  return sprite;
}

function makeSprite(style: FlakeStyle, color: string): Sprite | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = SPRITE_SIZE;
  canvas.height = SPRITE_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const c = SPRITE_SIZE / 2;
  ctx.translate(c, c);
  if (style === "dot") drawDot(ctx, c, color);
  else if (style === "crystal") drawCrystal(ctx, c, color);
  else drawSparkle(ctx, c, color);
  return canvas;
}

function drawDot(ctx: CanvasRenderingContext2D, c: number, color: string): void {
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, c);
  g.addColorStop(0, color);
  g.addColorStop(0.45, color);
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, c, 0, Math.PI * 2);
  ctx.fill();
}

function drawCrystal(ctx: CanvasRenderingContext2D, c: number, color: string): void {
  const arm = c * 0.9;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineWidth = c * 0.12;
  for (let k = 0; k < 6; k++) {
    ctx.save();
    ctx.rotate((k * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -arm);
    for (const at of [0.45, 0.7]) {
      const len = arm * (at === 0.45 ? 0.32 : 0.22);
      ctx.moveTo(0, -arm * at);
      ctx.lineTo(-len, -arm * at - len);
      ctx.moveTo(0, -arm * at);
      ctx.lineTo(len, -arm * at - len);
    }
    ctx.stroke();
    ctx.restore();
  }
}

function drawSparkle(ctx: CanvasRenderingContext2D, c: number, color: string): void {
  const outer = c * 0.95;
  const inner = c * 0.18;
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = c * 0.3;
  ctx.beginPath();
  for (let k = 0; k < 8; k++) {
    const rad = k % 2 === 0 ? outer : inner;
    const a = (k * Math.PI) / 4 - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawFlakes(
  ctx: CanvasRenderingContext2D,
  flakes: readonly Flake[],
  style: FlakeStyle,
  colors: readonly string[],
  dpr: number,
  fade: number,
): void {
  for (const color of colors) {
    const sprite = getSprite(style, color);
    if (!sprite) continue;
    drawSprites(ctx, flakes, colors, color, style, sprite, dpr, fade);
  }
  ctx.globalAlpha = 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawSprites(
  ctx: CanvasRenderingContext2D,
  flakes: readonly Flake[],
  colors: readonly string[],
  color: string,
  style: FlakeStyle,
  sprite: Sprite,
  dpr: number,
  fade: number,
): void {
  const scale = STYLE_SCALE[style];
  const rotates = ROTATES[style];
  const mixed = colors.length > 1;
  for (const f of flakes) {
    // Skip in place rather than filtering: no new arrays every frame.
    if (mixed && flakeColor(colors, f.tint) !== color) continue;
    const size = f.r * 2 * scale;
    const alpha = f.opacity * fade;
    if (alpha <= 0.01) continue;
    ctx.globalAlpha = alpha;
    if (rotates) {
      const cos = Math.cos(f.rotation) * dpr;
      const sin = Math.sin(f.rotation) * dpr;
      ctx.setTransform(cos, sin, -sin, cos, f.x * dpr, f.y * dpr);
    } else {
      ctx.setTransform(dpr, 0, 0, dpr, f.x * dpr, f.y * dpr);
    }
    ctx.drawImage(sprite, -size / 2, -size / 2, size, size);
  }
}

export function drawPiles(
  ctx: CanvasRenderingContext2D,
  piles: readonly Pile[],
  color: string,
  shadow = "rgba(255,255,255,0.35)",
): void {
  ctx.fillStyle = color;
  ctx.shadowColor = shadow;
  ctx.shadowBlur = 6;
  for (const pile of piles) {
    if (!pile.visible || isEmpty(pile)) continue;
    tracePile(ctx, pile);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
}

/** Smooth outline: along the snow surface, then back along the element's top edge. */
function tracePile(ctx: CanvasRenderingContext2D, pile: Pile): void {
  const { left, top, width, heights } = pile;
  const n = heights.length;
  const xAt = (i: number) => Math.min(left + i * PILE_RESOLUTION, left + width);
  const yAt = (i: number) => top - (heights[i] ?? 0);
  ctx.beginPath();
  ctx.moveTo(left, top + 1);
  ctx.lineTo(xAt(0), yAt(0));
  for (let i = 1; i < n - 1; i++) {
    const mx = (xAt(i) + xAt(i + 1)) / 2;
    const my = (yAt(i) + yAt(i + 1)) / 2;
    ctx.quadraticCurveTo(xAt(i), yAt(i), mx, my);
  }
  ctx.lineTo(xAt(n - 1), yAt(n - 1));
  ctx.lineTo(left + width, top + 1);
  ctx.closePath();
}
