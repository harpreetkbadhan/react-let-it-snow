# AGENTS.md: handoff for any coding agent

Read this first. It is the single source of truth for continuing work on this repo on any machine,
with any agent (Claude Code, Codex, Cursor, Copilot, Gemini…). Last updated: 2026-12-11.

## What this is

`react-let-it-snow`: a public npm package (MIT) that adds a Christmas snow effect to websites.

- Snow falls on one canvas and **piles up** on elements marked `data-snow-pile` and along the bottom edge.
- The cursor pushes flakes aside; brushing over piled snow clears it and kicks up a puff.
- Santa's sleigh flies past every 20–30 s (0.7.0; was 5–10 s); clicking it drops a present that lands in the snow.
- Optional extras, all **off by default**: countdown badge, icicles, snowman, New Year fireworks, lights.
- Controls: a small ❄ menu (pause, restart, gust, more snow, flake style, melt).
- Three ways to use it:
  - `npx react-let-it-snow init`: CLI that edits a Next.js layout;
  - `<LetItSnow />`: one React component;
  - `<script src="https://unpkg.com/react-let-it-snow/dist/snow.global.js">`: any website.

Links:
- npm: https://www.npmjs.com/package/react-let-it-snow
- GitHub: https://github.com/harpreetkbadhan/react-let-it-snow

## Current status

| Item | State |
|------|-------|
| npm `latest` | **0.7.0**: Santa every 20–30 s by default (was 5–10). 0.6.0: ❄ menu colour + switches, `init` asks for options. Published manually (`npm publish`, owner's browser login) |
| `main` branch | Features through **0.9** scope done (spec 002: script tag, presents, countdown, fireworks, icicles, snowman, CI/release). `package.json` still says `0.4.0` |
| Tests | 277 passing (Vitest), 96.8% line coverage; 1 Playwright e2e passing |
| CI | `.github/workflows/ci.yml` green on `main` |
| JTL-Shop 5 plugin | `integrations/jtl-shop/`: plugin `let_it_snow` (German settings page, script bundled, no CDN). `bash integrations/jtl-shop/build.sh` makes the zip. Tested by upload + install in a local JTL-Shop 5.8.3 (Docker; public GitLab source + `install/initial_schema.sql` from tag v5.2.7, then `php cli migration:migrate`). Not in the Extension Store |
| Spec 008 excavator | Done on branch `008-snow-excavator`, not released (next MINOR): opt-in `digger` prop / `data-digger` / ❄ switch / `init` question / `dig()` control. An excavator digs the ground snow at its deepest spots when the average reaches 70%, and comes back after as much fresh snow has fallen again. Click it to wave. Size budgets raised for it (index 23 kB, CDN 30 kB) |
| Spec 006 menu extras + init options | Released in 0.6.0: ❄ menu gets Colour and on/off switches for every extra (visitors can switch any); `init` asks about every option and prints a summary last; `init --yes` skips questions |
| Spec 005 menu placement | Done on branch `005-menu-placement`: the ❄ menu avoids corners where the page has a clickable or fixed/sticky element; falls back to a slim edge tab (`src/react/menuPlacement.ts`). Ships with 0.5.0 |
| Spec 004 snow on hover | Merged to `main`, not released: `data-snow-hover` / `hoverSelector` bursts snow off an element's top edge when the cursor enters. Kicked-up flakes are no longer pushed by the cursor. Ships with 0.5.0 |
| Spec 003 theme presets | Merged to `main`, not released: `theme` option + `data-theme` (`icy`, `candy-cane`, `gold`). Ships with 0.5.0 |
| Release workflow | `.github/workflows/release.yml` written, **never run** (needs `NPM_TOKEN` secret) |
| Landing page | **Live** at https://harpreetkbadhan.github.io/react-let-it-snow/ (GitHub Pages). Source in `site/`; `.github/workflows/pages.yml` redeploys on pushes to `main` touching `site/` or `src/`. README "Live demo" and `package.json` `homepage` point to it |

## Next steps, in order

1. **Owner:** add repo secret `NPM_TOKEN`: npmjs.com → Access Tokens → Granular, with publish rights for `react-let-it-snow`; then GitHub → Settings → Secrets and variables → Actions.
2. **Release 0.5.0:** `npm version 0.5.0 && git push --follow-tags`.
   - Watch the "Release" workflow.
   - Then check `npm view react-let-it-snow version` and the unpkg URL `https://unpkg.com/react-let-it-snow/dist/snow.global.js`.
   - Fallback without CI: `npm version 0.5.0 && npm publish && git push --follow-tags`.
3. ~~Deploy a demo~~ Done: the landing page in `site/` is live on GitHub Pages (spec 007). `homepage` changes reach npm with the next release. The Next.js demo (`examples/next-demo`) is optional to deploy now.
4. Re-record `docs/preview.gif` against the live demo if visuals changed: `node scripts/record-preview.mjs <url>`.
5. After about a week without issues, release **1.0.0**.
6. Backlog (not specced yet; start each with `/speckit-specify`):
   - Vue and Svelte wrappers;
   - better Christmas lights (visible wire on dark pages, glass bulbs, chase patterns), if the owner wants lights again. They removed them, so they stay off by default;
   - excavator follow-ups from spec 008: a setting in the JTL-Shop plugin (`EXTRAS` in `integrations/jtl-shop/let_it_snow/Bootstrap.php`, `info.xml`) and a key on the landing page's "Dress this page" panel (`site/index.html`, `site/app.js`).

## Set up on a new machine

```bash
git clone https://github.com/harpreetkbadhan/react-let-it-snow.git
cd react-let-it-snow
npm install                         # root package + examples/next-demo (npm workspaces)
npx playwright install chromium     # for the e2e test
npm run typecheck && npm test && npm run build && npm run size && npm run e2e
npm run demo                        # builds the package, runs the Next.js demo on :3000
```

Requires Node 22+ (developed on 26) and npm 11. Optional: ffmpeg (preview GIF) and uv (Spec Kit CLI).

## Commands

| Command | What |
|---------|------|
| `npm test` / `npm run coverage` | Vitest (jsdom). Coverage threshold: 80% lines |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run build` | tsup → `dist/index.{js,cjs,d.ts}` ("use client"), `dist/cli.js`, `dist/snow.global.js` (IIFE, Preact) |
| `npm run size` | Minified + gzipped budgets: index ≤ 23 kB, CDN ≤ 30 kB (`REQUIRE_ALL_BUILDS=1` in CI). Raised from 20 / 25 kB for the excavator (spec 008, owner's decision): 0.7.0 was 17.2 / 24.5 kB and the excavator adds about 3.2 kB to each |
| `npm run e2e` | Playwright: `e2e/script-tag.spec.ts` against `examples/plain-html/index.html` |
| `npm run demo` | Next.js demo (workspace `next-demo`) |
| `node scripts/record-preview.mjs <url>` | Re-record `docs/preview.gif` (needs ffmpeg + a running demo) |

## Code map

```text
src/
  index.ts            public API (only exports here are public)
  engine/             framework-free: engine.ts (loop, controls, piles, presents, cursor), flakes, piles,
                      pointer (cursor push + sweep), draw (sprites), color (auto palette), presents,
                      fireworks (own engine), snowman, digger (excavator trips, drawing, click test),
                      themes, hover (bursts), defaults, types
  react/              LetItSnow (all-in-one), Snowfall, SnowProvider/useSnow, SnowMenu, SnowControls,
                      SantaSleigh + SantaArt, Countdown + christmasDate, Fireworks, Icicles, ChristmasLights
  script/             CDN entry: options.ts (data-* parsing), index.ts (window.LetItSnow)
  cli/                npx init/remove: options.ts (questions → tag, summary), prompt.ts (parse/ask),
                      transform.ts (pure text edits), project.ts, index.ts (readline)
tests/                one file per area; see names
e2e/                  Playwright
examples/next-demo/   Next.js demo (workspace); examples/plain-html/ (script tag + New Year preview);
                      examples/playground/ (try every option, copy the code; loads snow.global.js beside it, else ../../dist, else unpkg)
specs/                Spec Kit: 001 (shipped package), 002 (next features), 003 (theme presets), 004 (snow on hover), 005 (menu placement), 006, 007, 008 (excavator); all tasks [X]
.specify/             Spec Kit config, constitution (.specify/memory/constitution.md), templates
```

## Rules (from the constitution and the owner's feedback)

- **Never get in the way:**
  - decorations use `pointer-events: none` and `aria-hidden`;
  - nothing renders on the server;
  - nothing animates under `prefers-reduced-motion`;
  - only Santa's drawn `<g>` and the excavator's drawn shape may take clicks. The excavator has no element: while it is out, the engine hit-tests window capture-phase `pointerdown`/`pointerup`/`click` against its shape and stops only the events of a press that lands on it (spec 008).
- **Calm by default.** The owner found early versions "too crowded". Defaults are 90 flakes, the small ❄ menu (not the button bar), piles only on `[data-snow-pile]`, lights off, and every extra off.
- **Test first.** Write a failing test, then the code. Keep coverage ≥ 80%. Every public control has a test.
- **Zero runtime dependencies** in the npm package (React is a peer). Preact exists only inside `snow.global.js`.
- **Semver.** Adding options is MINOR; changing a default or removing something is MAJOR.
- **Immutable updates** in pure engine helpers (they return new objects). The engine class holds state in fields.
- Conventional commits (`feat:`, `fix:`, `docs:`, `ci:`, `chore:`). Update the README in the same change as any behaviour change.
- Verify visual changes in a real browser on a **light and a dark** page before calling them done.

## Gotchas already hit (don't repeat)

- **macOS file names ignore case:** `countdown.ts` + `Countdown.tsx` clash. That's why the date helpers live in `christmasDate.ts`.
- **jsdom lowercases CSS keywords**: `visiblePainted` reads back as `visiblepainted`.
- **esbuild can't run under jsdom**: `tests/check-size.test.ts` uses `// @vitest-environment node`.
- **The outer `<svg>` box catches clicks over its whole rectangle**, even with `pointer-events: visiblePainted`. Put pointer handling on an inner `<g>`, and keep the `<svg>` at `none`.
- **tsup tree-shaking drops the `"use client"` banner.** Keep `treeshake` off in the library build.
- **TypeScript is pinned to 5.9**, because the tsup d.ts build uses the TS compiler API (TypeScript 7's native port changes it).
- **npm `publish` → "processing"**: a new version can take 1–2 minutes to appear. You can't republish an existing version.
- **The demo links the local package** via `"react-let-it-snow": "file:../.."` in the workspace. Run `npm run build` at the root before building the demo (its build script does this).
- The owner's own site uses `<LetItSnow />` in `src/app/layout.tsx` (Next.js 16, dark theme, cards with inner `<header>`/`<footer>`, a bottom nav bar). Don't reintroduce auto-piling on `header`/`footer`.

## Landing page (`site/`)

- Design: "The Christmas Cracker" (impeccable skill; brief in `.impeccable/surfaces/site-index-html.md`, product truth in `PRODUCT.md`). Finish review and DESIGN.md still to do.
- Plain HTML/CSS/JS, no framework: `site/index.html`, `site/styles.css` (first lines are a Hallmark design stamp: shape, theme, decisions), `site/tokens.css` (all colours and fonts), `site/base.css`, `site/app.js` (copy buttons + the "Dress this page" playground, which calls `window.LetItSnow.start()`), images: `street.jpg` (Wikimedia photo, CC BY-SA 4.0, credit in the footer, keep it), `settled.jpg`, `candy.jpg`, `fireworks.jpg` (real captures from `examples/plain-html`).
- It snows with the package's own script tag: `npm run site` builds and copies `dist/snow.global.js` into `site/` (gitignored); the Pages workflow does the same, so the page always runs `main`'s code.
- Preview locally: `npm run site && npx serve site`.
- Design rules it was built to (Hallmark skill): every colour/font via tokens, no eyebrows or tracked caps, ≤ about 80 words per screen, one red fill (the Copy button), never invent numbers or quotes. Keep the copy factual (e.g. Santa "every 20 to 30 seconds" must match `SantaSleigh` defaults; update the page if defaults change).

## Spec Kit workflow

The project is managed with GitHub Spec Kit ("speckit" commands).

- Claude Code: the skills are committed in `.claude/skills/speckit-*`, so `/speckit-specify`, `/speckit-plan`, `/speckit-tasks`, `/speckit-implement` work right away.
- Other agents: install your agent's commands with `uvx --from git+https://github.com/github/spec-kit.git specify init --here --integration <agent> --non-interactive` (e.g. `codex`, `cursor`, `copilot`, `gemini`). This adds that agent's files without touching `specs/`.
- `.specify/feature.json` (local, gitignored) points at the active feature (last: `specs/008-snow-excavator`, finished). **Start new work with `/speckit-specify <description>`**; it creates the next `specs/NNN-…` and repoints the file. Don't run `/speckit-plan` before that, or it overwrites the last feature's plan.
- The constitution is in `.specify/memory/constitution.md` (v1.0.0). Every plan needs a Constitution Check.
