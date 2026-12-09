// Fails (exit 1) if a built file is bigger than its budget, measured the way sites ship it:
// minified (as every bundler does) and then gzipped. Uses esbuild, which tsup already installs.
import { existsSync, readFileSync } from "node:fs";
import { transformSync } from "esbuild";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

export const BUDGETS = [
  { file: "dist/index.js", maxKb: 20 },
  // Optional locally; CI sets REQUIRE_ALL_BUILDS=1 so a missing CDN build fails.
  { file: "dist/snow.global.js", maxKb: 25, optional: process.env.REQUIRE_ALL_BUILDS !== "1" },
];

export function gzipSize(file) {
  const code = readFileSync(file, "utf8");
  const minified = file.endsWith(".js") ? transformSync(code, { minify: true, loader: "js" }).code : code;
  return gzipSync(minified, { level: 9 }).length;
}

export function checkBudgets(budgets) {
  return budgets.map(({ file, maxKb, optional = false }) => {
    if (!existsSync(file)) return { file, ok: optional, size: null, maxKb, note: optional ? "not built (optional)" : "missing" };
    const size = gzipSize(file);
    return { file, ok: size <= maxKb * 1024, size, maxKb };
  });
}

function main() {
  const results = checkBudgets(BUDGETS);
  for (const r of results) {
    const size = r.size === null ? r.note : `${(r.size / 1024).toFixed(1)} kB`;
    process.stdout.write(`${r.ok ? "✓" : "✗"} ${r.file}: ${size} (budget ${r.maxKb} kB minified + gzipped)\n`);
  }
  if (results.some((r) => !r.ok)) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
