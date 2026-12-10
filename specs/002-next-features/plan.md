# Implementation Plan: Next Features (0.5 → 1.0)

**Branch**: `002-next-features` | **Date**: 2026-12-09 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-next-features/spec.md`

> **Status (2026-12-10): implemented.** All 61 tasks in [tasks.md](./tasks.md) are done and on `main`.
> Not yet released: npm `latest` is 0.4.0. Next: add the `NPM_TOKEN` secret, then
> `npm version 0.5.0 && git push --follow-tags`. Handoff for another machine or agent: [AGENTS.md](../../AGENTS.md).

## Summary

Grow `react-let-it-snow` from a React-only snow effect into a seasonal decoration kit that works on
any website, while staying calm by default. Eight stories, shipped as five small releases:

| Release | Stories | Why this order |
|---------|---------|----------------|
| **0.5.0** | US8 safe releases, US2 preview + live demo | Removes publish pain before shipping more; demo/GIF drives adoption |
| **0.6.0** | US1 one-line script tag | Biggest reach (non-React sites) |
| **0.7.0** | US3 click Santa → present, US4 countdown | Festive, builds on what exists; needed before 25 Dec |
| **0.8.0** | US6 New Year fireworks | Date-bound: must be live by ~28 Dec |
| **0.9.0** | US5 icicles, US7 snowman | Nice-to-have; no deadline |

Technical approach: keep one framework-free engine. Presents and the snowman are drawn on the existing
snow canvas so the ground pile naturally covers them. Fireworks are a second, small canvas engine.
Countdown and icicles are tiny React components. The script-tag build renders the **same React
components** with Preact bundled in (only in that file), so there's one source of truth.

## Technical Context

**Language/Version**: TypeScript 5.9 → ES2020

**Primary Dependencies**: React ≥17 (peer). Build: tsup. Script build bundles `preact/compat` (dev dependency, inlined only into `snow.global.js`). CI: GitHub Actions.

**Storage**: None (constitution: no cookies/storage). Countdown "dismiss" lasts for the page's lifetime in memory.

**Testing**: Vitest + jsdom + Testing Library; one Playwright smoke test for the script-tag page (new dev dependency).

**Target Platform**: Evergreen browsers; React 17–19; Next.js App/Pages Router; any HTML page via CDN (unpkg/jsDelivr).

**Project Type**: Library + example web app + CDN bundle.

**Performance Goals**: 60 fps with snow + sleigh + presents; fireworks ≤ 400 live particles.

**Constraints**: npm package ≤ 20 kB minified + gzipped (as sites ship it; measured by scripts/check-size.mjs); site using no new decorations grows ≤ 1 kB; `snow.global.js` ≤ 25 kB gzipped; zero runtime deps in the npm package.

**Scale/Scope**: ~10 new source modules, 6 new public components/functions, 2 workflows, 1 CDN bundle.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Assessment | Status |
|-----------|-----------|--------|
| I. Never Get In The Way | All decorations `pointer-events: none`, `aria-hidden`, reduced-motion aware, client-only. **Exception:** the sleigh's drawn shapes accept clicks (US3). Fireworks click-to-launch listens passively and never stops the click. | PASS with justified exception (see Complexity Tracking) |
| II. Drop-In Simple | Script tag = one line; new decorations are single props on `<LetItSnow />` (`countdown`, `icicles`, `snowman`, `season="new-year"`), all off by default except present-on-click | PASS |
| III. Smooth On Ordinary Devices | Presents/snowman on the existing canvas (no DOM per item); fireworks capped particle pool; size budgets enforced in CI; Preact only in the CDN file | PASS |
| IV. Test-First Engine | New engine logic (presents, snowman burial, fireworks physics, countdown date maths) as pure functions with tests first; CI enforces ≥ 80% coverage | PASS |
| V. Small Public Surface, Semver | Additions only → MINOR releases; existing defaults unchanged. 1.0.0 after 0.9.0 stabilises | PASS |

**Post-design re-check (after Phase 1)**: PASS — data model and contracts add no storage, no runtime
dependency, and only additive API.

## Project Structure

### Documentation (this feature)

```text
specs/002-next-features/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── public-api.md          # new React/engine API
│   └── script-tag.md          # CDN script contract
├── checklists/requirements.md
└── tasks.md                   # next: /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── engine/
│   ├── presents.ts            # NEW US3: drop, fall, land on ground surface, fade (pure)
│   ├── snowman.ts             # NEW US7: placement + sprite; burial = drawn under ground pile
│   ├── fireworks.ts           # NEW US6: FireworksEngine (pool, launch, burst, gravity)
│   └── engine.ts              # + dropPresent(), groundSurfaceAt(), snowman option
├── react/
│   ├── SantaSleigh.tsx        # + clickable shapes → dropPresent at click point
│   ├── Countdown.tsx          # NEW US4 + countdown.ts pure date maths
│   ├── Icicles.tsx            # NEW US5 (SVG, palette-matched)
│   ├── Fireworks.tsx          # NEW US6 React wrapper
│   └── LetItSnow.tsx          # + countdown, icicles, snowman, season "new-year"
├── script/
│   └── index.ts               # NEW US1: reads data-* from <script>, mounts <LetItSnow/>, window.LetItSnow API
└── cli/                       # unchanged

scripts/
├── check-size.mjs             # NEW US8: gzip budgets, no deps
└── record-preview.mjs         # NEW US2: Playwright → webm → GIF (ffmpeg)

.github/workflows/
├── ci.yml                     # NEW US8: typecheck, test+coverage, build, size on PR/push
└── release.yml                # NEW US8: on tag v*: verify version unused → publish --provenance → GitHub release

tests/  presents, snowman, fireworks, countdown, icicles, script-tag (jsdom), sleigh-click
e2e/    script-tag.spec.ts (Playwright smoke on a plain HTML page)
```

**Structure Decision**: Same single package; CDN build is a third tsup entry (IIFE, `globalName:
LetItSnow`, `react`→`preact/compat` alias). Demo stays in `examples/next-demo` and gains a "plain
HTML" page that uses the CDN script.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Sleigh accepts clicks (Principle I) | US3 needs a click target | A global click listener with hit-testing would also fire for clicks meant for the page underneath; limiting hits to the sleigh's painted shapes (`pointer-events: visiblePainted` on the SVG only) affects ~0.5% of the screen for 8 s at a time and can be turned off (`santa={{ clickable: false }}`) |
| Preact bundled into the CDN file | One source for React and script versions | Hand-writing DOM versions of menu/Santa/countdown doubles code and tests; Preact adds ~4 kB to the CDN file only |
