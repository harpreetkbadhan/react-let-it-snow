// Records the demo into docs/preview.gif. Needs the demo running (npm run demo or next start)
// and ffmpeg. Usage: node scripts/record-preview.mjs [url]
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const URL = process.argv[2] ?? "http://localhost:3000";
const OUT = "docs/preview.gif";
const SIZE = { width: 1200, height: 760 };
const KEEP_SECONDS = 9;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function record(dir) {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: SIZE, recordVideo: { dir, size: SIZE } });
  const page = await context.newPage();
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, document.querySelector(".stage").offsetTop - 70));
  await page.getByRole("button", { name: "More snow" }).click();
  await wait(16000); // let snow pile up; this part is trimmed away

  const card = await page.locator(".card").first().boundingBox();
  await page.mouse.move(card.x - 20, card.y - 6);
  await page.mouse.move(card.x + card.width * 0.8, card.y - 6, { steps: 25 });
  await wait(1500);
  await page.getByRole("button", { name: "Gust of wind" }).click();
  await page.mouse.move(SIZE.width / 2, 120, { steps: 10 });
  await wait(KEEP_SECONDS * 1000 - 2000);
  await context.close();
  await browser.close();
  const video = readdirSync(dir).find((f) => f.endsWith(".webm"));
  if (!video) throw new Error("Playwright did not write a video");
  return join(dir, video);
}

function toGif(video) {
  const total = Number(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video]).toString(),
  );
  const start = Math.max(0, total - KEEP_SECONDS).toFixed(2);
  const filters = "fps=10,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle";
  execFileSync("ffmpeg", ["-y", "-ss", start, "-i", video, "-vf", filters, "-loop", "0", OUT], { stdio: "inherit" });
}

const dir = mkdtempSync(join(tmpdir(), "rlis-rec-"));
try {
  toGif(await record(dir));
  const mb = statSync(OUT).size / 1024 / 1024;
  process.stdout.write(`Wrote ${OUT} (${mb.toFixed(2)} MB)\n`);
  if (mb > 3) process.stdout.write("Warning: over 3 MB; lower fps or KEEP_SECONDS.\n");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
