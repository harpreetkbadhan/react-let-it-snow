# Research: Next Features (0.5 → 1.0)

## R1. Script tag for non-React sites (US1)

- **Decision**: Third tsup entry → `dist/snow.global.js` (IIFE, minified), aliasing `react`/`react-dom` to `preact/compat`. On load it reads `data-*` attributes from its own `<script>` (`document.currentScript`), mounts `<LetItSnow>` into a `<div>` appended to `<body>`, and exposes `window.LetItSnow.{start, stop, controls}`. A global flag prevents double mounting.
- **Rationale**: One source of truth; Preact compat runs these components unchanged; ~4 kB.
- **Alternatives**: Bundling real React (~45 kB gz, too big); separate vanilla DOM implementation (duplicate code/tests); Web Component wrapper (still needs a renderer, same as Preact).
- **CDN**: `https://unpkg.com/react-let-it-snow/dist/snow.global.js` and jsDelivr mirror; pin with `@0.6`. Add `"unpkg"` and `"jsdelivr"` fields in package.json so the bare URL works.

## R2. Clickable sleigh (US3)

- **Decision**: Wrapper keeps `pointer-events: none`; the `<svg>` gets `pointer-events: visiblePainted` so only drawn shapes catch clicks. Click → `engine.dropPresent(x, y)` via the provider. `role`/`tabIndex` not added (decorative).
- **Rationale**: Clicks on transparent parts and everywhere else pass through.
- **Alternatives**: Global listener + hit test (would double-handle page clicks).

## R3. Presents and snowman on the snow canvas (US3, US7)

- **Decision**: Engine gets a small `presents` array (pure step/land/fade functions) and an optional snowman sprite drawn **before** the ground pile each frame, so piled snow covers him with zero extra logic. Present lands on `groundSurfaceAt(x)` (existing pile maths).
- **Rationale**: Reuses pile geometry; one canvas; burial is free.
- **Alternatives**: DOM elements with CSS (can't sit on the canvas pile surface accurately).

## R4. Fireworks (US6)

- **Decision**: Separate `FireworksEngine` on its own canvas: rocket rises → bursts into 40–70 particles with gravity, drag and fade; pooled (max 400). Auto-launch every 1.5–3 s; click-to-launch via passive window `pointerdown` that never calls `preventDefault`. `season: "new-year"` = 31 Dec 00:00 → 1 Jan 23:59 local; during it `<LetItSnow>` renders fireworks instead of snowfall. Midnight greeting via the countdown component.
- **Rationale**: Different physics from snow; keeping it separate keeps the snow engine simple and tree-shakeable.

## R5. Countdown (US4)

- **Decision**: Pure `daysUntilChristmas(now)` using local calendar dates (no time-of-day maths, avoids DST bugs): count from today's local date to 25 Dec of this year (or next year after the 26th). 24–26 Dec → greeting. Text via templates `{ days: "🎄 {n} days to Christmas", greeting: "Merry Christmas!" }` (no singular: 1 day left falls on 24 Dec, already greeting). Dismiss = component state (no storage, per constitution).
- **Alternatives**: `Intl.RelativeTimeFormat` (doesn't give "days to X" phrasing; can be used by owners via custom text).

## R6. Icicles (US5)

- **Decision**: One inline SVG with ~1 icicle per 28 px, seeded random lengths (stable across renders), gradient fill from the snow palette (`paletteAtPoints`, exported). Optional slow "drip" glint animation, disabled under reduced motion.

## R7. CI and release automation (US8)

- **Decision**:
  - `ci.yml` on push/PR: Node 22, `npm ci`, typecheck, `vitest run --coverage` (fail < 80%), build, `node scripts/check-size.mjs` (zlib gzip of `dist/index.js` ≤ 20 kB, `snow.global.js` ≤ 25 kB).
  - `release.yml` on tag `v*`: verify tag = package.json version, `npm view` to refuse an existing version, `npm publish --provenance --access public` with `NPM_TOKEN` secret, then `gh release create` with generated notes.
- **Rationale**: Prevents the issues seen so far (publishing before processing, duplicate version); provenance shows the package was built from this repo.
- **Alternatives**: changesets (more ceremony than needed for one package); size-limit package (extra deps for a 20-line check).

## R8. Preview GIF and live demo (US2)

- **Decision**: Owner deploys `examples/next-demo` to Vercel (Root Directory). `scripts/record-preview.mjs` uses Playwright to record 8 s of the demo (snow piling sped up via `count`, a scripted cursor sweep, a sleigh pass) → ffmpeg → `docs/preview.gif` (< 3 MB, 800 px wide). README top shows the GIF + "Live demo" link + npm badges.
- **Alternatives**: Manual screen recording (not reproducible when visuals change).
