// Assembles the landing page in site/ for GitHub Pages: copies the freshly built CDN script next to
// index.html, so the page snows with exactly the code on main. Run after `npm run build`.
import { copyFileSync, existsSync } from "node:fs";

const files = [
  ["dist/snow.global.js", "site/snow.global.js"],
];
for (const [from, to] of files) {
  if (!existsSync(from)) throw new Error(`${from} is missing. Run npm run build first.`);
  copyFileSync(from, to);
}
process.stdout.write("site/ is ready: open site/index.html or serve the folder.\n");
