// Fails (exit 1) if a built file is bigger than its gzipped budget. No dependencies.
import { existsSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

export const BUDGETS = [
  { file: "dist/index.js", maxKb: 20 },
  { file: "dist/snow.global.js", maxKb: 25, optional: true },
];

export function gzipSize(file) {
  return gzipSync(readFileSync(file), { level: 9 }).length;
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
    process.stdout.write(`${r.ok ? "✓" : "✗"} ${r.file}: ${size} (budget ${r.maxKb} kB gzipped)\n`);
  }
  if (results.some((r) => !r.ok)) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
