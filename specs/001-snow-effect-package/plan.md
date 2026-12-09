# Implementation Plan: Christmas Snow Effect Package

**Branch**: `001-snow-effect-package` | **Date**: 2026-12-09 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-snow-effect-package/spec.md`

## Summary

Ship `react-let-it-snow`, a public npm package that draws falling snow on one `<canvas>` laid
over the page (or one section), piles snow on marked elements and along the bottom edge, and
exposes pause / restart / gust / more snow / flake style / melt as actions. A framework-free
`SnowEngine` does the simulation and drawing; a thin React layer (`<Snowfall>`, `<SnowProvider>`,
`useSnow()`, `<SnowControls>`, `<ChristmasLights>`) wraps it. A Next.js demo app in
`examples/next-demo` reproduces the reference screenshot and is deployed by the owner.

## Technical Context

**Language/Version**: TypeScript 5.9, compiled to ES2020

**Primary Dependencies**: React ≥17 (peer only). Build: tsup. No runtime dependencies.

**Storage**: N/A

**Testing**: Vitest + jsdom + Testing Library; coverage via v8

**Target Platform**: Evergreen browsers; React 17–19; Next.js App and Pages Router

**Project Type**: Library (npm package) + example web app

**Performance Goals**: 60 fps at default 160 flakes; stays smooth up to the 1200-flake ceiling on a mid-range laptop

**Constraints**: Zero runtime deps; < 15 kB gzipped; no work while paused/melted/unmounted; SSR-safe

**Scale/Scope**: ~8 source modules, 5 public components/hooks, 1 demo app

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | How the design meets it | Status |
|-----------|------------------------|--------|
| I. Never Get In The Way | Canvas has `pointer-events: none` and `aria-hidden`; reduced motion renders nothing; engine only created in `useEffect` (never on server) | PASS |
| II. Drop-In Simple | `<Snowfall />` works alone with defaults; provider/controls/piles are opt-in; styles are inline, no CSS import | PASS |
| III. Smooth On Ordinary Devices | One canvas, pre-rendered flake sprites, `requestAnimationFrame` loop cancelled on pause/finish/unmount, element rects re-read only on scroll/resize or every 30 frames, DPR capped at 2 | PASS |
| IV. Test-First Engine | Engine in `src/engine/` with no React imports; pure `flakes.ts` / `piles.ts` unit-tested; engine controls and React components tested; 80% coverage gate | PASS |
| V. Small Public Surface | Single entry `src/index.ts`; everything else internal; semver from 0.1.0 | PASS |

Post-design re-check: PASS (no new violations introduced by the data model or contracts).

## Project Structure

### Documentation (this feature)

```text
specs/001-snow-effect-package/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── public-api.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── index.ts               # the only public entry
├── engine/                # framework-free
│   ├── types.ts           # Flake, Pile, SnowOptions, SnowState, FlakeStyle
│   ├── defaults.ts        # defaults, tuning constants, option validation
│   ├── flakes.ts          # create/step flakes (pure)
│   ├── piles.ts           # accumulation height maps (pure)
│   ├── draw.ts            # sprite cache + canvas drawing
│   └── engine.ts          # SnowEngine: loop, controls, measuring, listeners
└── react/
    ├── context.tsx        # SnowProvider + context
    ├── Snowfall.tsx       # canvas component
    ├── useSnow.ts         # controls hook
    ├── SnowControls.tsx   # ready-made button bar
    └── ChristmasLights.tsx

tests/
├── engine-units.test.ts   # pure functions
├── engine.test.ts         # SnowEngine behaviour
└── react.test.tsx         # components and hook

examples/next-demo/        # Next.js App Router demo (npm workspace)
└── app/{layout.tsx,page.tsx,globals.css}
```

**Structure Decision**: Single library package at the repo root, with the demo as an npm
workspace so it links the local package and shares one copy of React (avoids the duplicate-React
hooks error that `file:` links cause).

## Complexity Tracking

No constitution violations to justify.
