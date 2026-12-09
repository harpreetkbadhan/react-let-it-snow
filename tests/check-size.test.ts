// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
// @ts-expect-error plain .mjs script without types
import { checkBudgets, gzipSize } from "../scripts/check-size.mjs";

describe("size check", () => {
  let dir = "";
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "rlis-size-"));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  const random = (n: number) => Array.from({ length: n }, () => Math.random().toString(36)).join("");

  it("measures gzipped bytes", () => {
    writeFileSync(join(dir, "a.js"), "a".repeat(10000));
    expect(gzipSize(join(dir, "a.js"))).toBeLessThan(200);
  });

  it("passes under budget, fails over it, and skips optional missing files", () => {
    writeFileSync(join(dir, "small.js"), "x".repeat(100));
    writeFileSync(join(dir, "big.js"), `export const s = ${JSON.stringify(random(20000))};`);
    const res = checkBudgets([
      { file: join(dir, "small.js"), maxKb: 1 },
      { file: join(dir, "big.js"), maxKb: 1 },
      { file: join(dir, "missing.js"), maxKb: 1, optional: true },
    ]);
    expect(res.map((r: { ok: boolean }) => r.ok)).toEqual([true, false, true]);
  });

  it("a required missing file fails", () => {
    expect(checkBudgets([{ file: join(dir, "nope.js"), maxKb: 1 }])[0].ok).toBe(false);
  });
});
