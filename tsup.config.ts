import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ["react", "react-dom"],
  // Every export is a client component or hook: mark the bundle for Next.js App Router.
  banner: { js: '"use client";' },
});
