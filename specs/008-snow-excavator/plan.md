# Implementation Plan: Snow Excavator

**Branch**: `008-snow-excavator` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/008-snow-excavator/spec.md`

## Summary

An opt-in excavator (`digger`) that clears deep ground snow. When the average ground depth reaches 70% of its
maximum, a small yellow excavator drives across the bottom edge. It stops at 2–4 of the deepest spots, drags
its bucket toward itself through the snow there (really lowering the pile), and drives off with a heaped
bucket. Clicking its drawn shape makes it wave. It lives in a new framework-free engine module
(`src/engine/digger.ts`) and is drawn on the existing snow canvas. Clicks are detected by a window capture-phase
hit test, so the canvas never takes pointer events. It is wired through every layer the snowman already uses:
React prop, ❄ menu switch, `data-digger`, the `init` question, and a new `dig()` control. The script-tag size
budget goes from 25 kB to 30 kB and the React budget from 20 kB to 23 kB, the owner's decisions (research R8). Details are in [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript 5.9 (pinned; tsup d.ts build), ES2020 output; Node 22+ for tooling

**Primary Dependencies**: none at runtime (React ≥ 17 is a peer). Preact only inside `snow.global.js`. Build: tsup 9, esbuild

**Storage**: N/A (the constitution forbids storage; the visitor's menu choices last only for the visit)

**Testing**: Vitest 5 (jsdom, canvas context mocked to `null`, seeded random numbers), @testing-library/react, Playwright for the script-tag e2e

**Target Platform**: evergreen browsers. React 17+, Next.js App and Pages Router, plain HTML through the script tag

**Project Type**: library (npm package) + CLI (`npx react-let-it-snow init`) + CDN script

**Performance Goals**: no visible stutter during a trip on a mid-range laptop and phone (SC-006). Per frame during a trip: one pose calculation, about 25 canvas path operations, and clearing at most about 20 columns. Outside a trip: one O(columns) average every 30 frames

**Constraints**:

- The canvas stays `pointer-events: none` and `aria-hidden`.
- Nothing runs on the server.
- Nothing appears under reduced motion.
- No DOM nodes per frame.
- Pure helpers return new objects.
- Size budgets: React build ≤ 23 kB (raised from 20 kB), script-tag build ≤ 30 kB (raised from 25 kB), both minified and gzipped (research R8).

**Scale/Scope**:

- One new engine module (about 180 lines) and one new pile helper.
- Small edits in 8 existing source files, plus the playground, README and AGENTS.md.
- About 40 new tests.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|-----------|-------|--------|
| I. Never Get In The Way | The canvas stays `pointer-events: none`; decorations stay `aria-hidden`; the engine never runs on the server; under reduced motion `Snowfall` never starts the engine, so no excavator and `dig()` does nothing. **One deliberate exception**: while a trip is on screen, a click on the machine's *drawn shape* goes to the excavator, not the page (R4). This mirrors Santa's clickable `<g>`, is opt-in and off by default, covers about 48 × 130 px of the bottom edge for about 20 s every few minutes, and is never focusable. | ⚠ Justified in Complexity Tracking |
| II. Drop-In Simple | One prop (`digger`) or one attribute (`data-digger`); no setup; off by default; works without reading the source. | ✅ |
| III. Smooth On Ordinary Devices | Drawn on the existing canvas, with no new DOM nodes and no per-frame allocations beyond the immutable pile copy the engine already makes. Listeners are only attached during a trip. The loop still stops when paused or when melting has finished (`isFinished` waits for a running trip). Zero runtime dependencies. | ✅ |
| IV. Test-First Engine | All behaviour lives in framework-free `digger.ts` / `piles.ts` with tests written first (R9). The new public control `dig()` has tests. Coverage target ≥ 80% stays. | ✅ |
| V. Small Public Surface, SemVer | Adds the `digger` prop and option, `dig()` on `SnowControls`, the `"digger"` menu action and the `data-digger` attribute. All additive, so MINOR. No default changes behaviour; the menu gains one switch, as in spec 006 (MINOR). | ✅ |

**Constraints and workflow gates**:

- The README is updated in the same change.
- The demo builds against the local package.
- Commits are `feat:` / `test:` / `docs:`.
- The script-tag budget change is a project rule in AGENTS.md, not a constitution principle. It is recorded
  there with its reason.

**Post-design re-check** (after Phase 1): the design artifacts add nothing beyond the table above. The data model
keeps state in engine fields and pure step functions; the contracts are all additive; the quickstart includes the
light/dark and click-through checks. Gate passes, with the one justified exception.

## Project Structure

### Documentation (this feature)

```text
specs/008-snow-excavator/
├── plan.md              # This file
├── research.md          # Phase 0: threshold data, timeline, clicks, wiring, size
├── data-model.md        # Phase 1: Trip, stages, engine fields
├── quickstart.md        # Phase 1: how to see and check it working
├── contracts/
│   └── public-api.md    # Phase 1: every public surface that changes
├── checklists/
│   └── requirements.md  # spec quality checklist
└── tasks.md             # Phase 2 (/speckit-tasks, not created here)
```

### Source Code (repository root)

```text
src/
  engine/
    digger.ts         NEW  trip state, planStops, stepTrip, pose + 2-link IK, hitDigger, drawDigger
    piles.ts          +    digPile(pile, fromX, toX, floor) → { pile, removed }
    engine.ts         +    trip/fallen fields, trigger check, dig(), capture-phase click listeners,
                           draw after presents, isFinished/restart/setOptions/measure hooks, inspect().digger
    types.ts          +    SnowOptions.digger
    defaults.ts       +    digger: false
  react/
    LetItSnow.tsx     +    digger prop → siteOn / overrides → <Snowfall digger>, canDig
    actions.ts        +    ExtraName "digger", label "Excavator", canDig availability
    useSnow.ts        +    dig()
  script/
    options.ts        +    "digger" in BOOLEANS
  cli/
    options.ts        +    Answers.digger, question, toProps, describeAnswers
  index.ts                 (no new export needed: types flow through SnowOptions / SnowControlsApi)

tests/
  digger.test.ts          NEW  pure helpers
  engine-digger.test.ts   NEW  engine integration, clicks, SC-002 simulation
  menu-extras.test.tsx, let-it-snow.test.tsx, react.test.tsx, script-options.test.ts, cli-options.test.ts  (+)

scripts/check-size.mjs    budgets: snow.global.js 25 → 30 kB, index.js 20 → 23 kB
examples/playground/index.html   Excavator checkbox + "Dig now" button
README.md, AGENTS.md      docs
```

**Structure Decision**: same single-package layout as before. The machine is an engine concern, like the
snowman, because it reads and writes the ground pile every frame. The React, script and CLI layers only pass a
boolean through and add one switch.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Principle I: a click on the excavator's drawn shape goes to the excavator, not the page under it | The spec's click-to-wave (Story 2, FR-009/010). If the page also got the click, one click would do two things, for example follow a link *and* wave. | Making it not clickable at all drops Story 2. Letting the click through causes those double actions. A DOM overlay costs per-frame style writes and can't follow the arm's shape. The capture-phase hit test claims only the drawn pixels, only during a trip, never takes focus, and matches the existing Santa exception. |
