import { readFileSync } from "node:fs";
import { defineConfig } from "tsup";

const pkg = JSON.parse(readFileSync("./package.json", "utf8")) as { version: string };

export default defineConfig([
  {
    entry: ["src/index.ts"],
    format: ["esm", "cjs"],
    dts: true,
    clean: true,
    sourcemap: true,
    external: ["react", "react-dom"],
    // Every export is a client component or hook: mark the bundle for Next.js App Router.
    banner: { js: '"use client";' },
  },
  {
    // <script src="https://unpkg.com/react-let-it-snow/dist/snow.global.js">: any website, no React.
    // React is swapped for Preact (≈4 kB) in this file only; the npm package stays dependency-free.
    entry: { snow: "src/script/index.ts" },
    format: ["iife"],
    outExtension: () => ({ js: ".global.js" }),
    globalName: "LetItSnowBundle",
    platform: "browser",
    target: "es2019",
    minify: true,
    noExternal: [/.*/],
    define: { __VERSION__: JSON.stringify(pkg.version), "process.env.NODE_ENV": '"production"' },
    esbuildOptions(options) {
      options.alias = {
        react: "preact/compat",
        "react-dom": "preact/compat",
        "react-dom/client": "preact/compat/client",
        "react/jsx-runtime": "preact/jsx-runtime",
      };
      options.jsx = "automatic";
      options.jsxImportSource = "preact";
    },
  },
  {
    // `npx react-let-it-snow init`
    entry: { cli: "src/cli/index.ts" },
    format: ["esm"],
    platform: "node",
    target: "node18",
    banner: { js: "#!/usr/bin/env node" },
  },
]);
