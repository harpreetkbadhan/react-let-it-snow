# Tasks: Christmas Snow Effect Package

**Input**: Design documents from `/specs/001-snow-effect-package/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/public-api.md, quickstart.md

**Tests**: Required (constitution Principle IV: test-first engine, ≥ 80% coverage).

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [x] T001 Create package manifest with exports map, peer deps, workspaces and scripts in package.json
- [x] T002 [P] Configure TypeScript in tsconfig.json
- [x] T003 [P] Configure tsup ESM+CJS+d.ts build with "use client" banner in tsup.config.ts
- [x] T004 [P] Configure Vitest (jsdom, coverage) in vitest.config.ts
- [x] T005 [P] Add MIT licence and .gitignore in LICENSE and .gitignore
- [x] T006 Install dev dependencies and confirm `npm run typecheck` runs

## Phase 2: Foundational (blocks all stories)

- [x] T007 [P] Define FlakeStyle, Flake, Pile, SnowOptions, SnowState types in src/engine/types.ts (data-model.md: Flake.*, Pile.*, SnowOptions.*, SnowState.*)
- [x] T008 [P] Write tests for option defaults and validation in tests/engine-units.test.ts (data-model.md: SnowOptions.count, SnowOptions.stickiness, SnowOptions.radius, SnowOptions.speed)
- [x] T009 Implement defaults, constants and resolveOptions in src/engine/defaults.ts (data-model.md: SnowOptions.*)

## Phase 3: User Story 1 - Falling snow (P1) 🎯 MVP

**Goal**: One component makes snow fall over the page without blocking anything.

**Independent Test**: Add `<Snowfall />` to an app; snow falls; page stays clickable.

- [x] T010 [P] [US1] Write flake creation/stepping tests in tests/engine-units.test.ts (data-model.md: Flake.x, Flake.r, Flake.vy, Flake.swayAmp, Flake.opacity)
- [x] T011 [US1] Implement createFlake, stepFlake, isBelow in src/engine/flakes.ts
- [x] T012 [P] [US1] Implement sprite cache and drawFlakes for dot/crystal/sparkle in src/engine/draw.ts
- [x] T013 [US1] Write SnowEngine start/step/destroy tests in tests/engine.test.ts
- [x] T014 [US1] Implement SnowEngine loop, measuring, resize and DPR handling in src/engine/engine.ts
- [x] T015 [US1] Write Snowfall tests (click-through canvas, reduced motion → null) in tests/react.test.tsx
- [x] T016 [US1] Implement Snowfall component in src/react/Snowfall.tsx
- [x] T017 [US1] Export public API in src/index.ts per contracts/public-api.md

**Checkpoint**: US1 works alone — MVP.

## Phase 4: User Story 2 - Snow piles up (P2)

**Goal**: Snow builds up on `[data-snow-pile]` elements and the bottom edge.

**Independent Test**: Mark two cards; after 20 s each has a ridge; scrolling keeps piles attached.

- [x] T018 [P] [US2] Write pile tests (columns, edge cap, deposit, max depth, melt, resample) in tests/engine-units.test.ts (data-model.md: Pile.heights, Pile.maxHeight, Pile.visible)
- [x] T019 [US2] Implement pile height maps in src/engine/piles.ts
- [x] T020 [US2] Write element-pile and ground-pile engine tests in tests/engine.test.ts
- [x] T021 [US2] Implement landing, pile refresh on scroll/resize/every 30 frames in src/engine/engine.ts (data-model.md: Pile.left, Pile.top, Pile.width, Pile.visible)
- [x] T022 [US2] Implement drawPiles smooth outline in src/engine/draw.ts

## Phase 5: User Story 3 - Visitor controls (P3)

**Goal**: Pause/Resume, Restart, Gust, More snow, Flake style, Melt.

**Independent Test**: Each SnowControls button visibly changes the snow.

- [x] T023 [US3] Write engine control tests (pause/toggle, gust decay, moreSnow cap, style cycle, melt → empty, restart) in tests/engine.test.ts (data-model.md: SnowState.*)
- [x] T024 [US3] Implement controls and state notifications in src/engine/engine.ts
- [x] T025 [P] [US3] Implement SnowProvider and context in src/react/context.tsx
- [x] T026 [P] [US3] Implement useSnow hook in src/react/useSnow.ts
- [x] T027 [US3] Implement SnowControls button bar in src/react/SnowControls.tsx
- [x] T028 [US3] Write provider/hook/controls tests in tests/react.test.tsx

## Phase 6: User Story 4 - Section snow & lights (P4)

**Goal**: Snow confined to one element; twinkling Christmas lights.

**Independent Test**: `fullScreen={false}` keeps snow inside its box; lights render and pass clicks through.

- [x] T029 [US4] Support container mode (origin offset, ResizeObserver, scoped pile query) in src/engine/engine.ts
- [x] T030 [P] [US4] Implement ChristmasLights in src/react/ChristmasLights.tsx
- [x] T031 [US4] Test container mode and lights in tests/engine.test.ts and tests/react.test.tsx

## Phase 6b: User Story 6 - Cursor interaction (P3)

**Goal**: Flakes dodge/follow the cursor; a moving cursor clears piled snow with a puff.

**Independent Test**: Sweep the cursor over a card's snow: it clears and puffs; a still cursor leaves a gap in the falling snow.

- [x] T041 [P] [US6] Write tests for pushFlake, sweepPile, PointerTracker and engine sweep/puff behaviour in tests/pointer.test.ts (data-model.md: Flake.vx, Flake.vyKick, Flake.puff)
- [x] T042 [US6] Implement PointerTracker, pushFlake, sweepPile in src/engine/pointer.ts
- [x] T043 [US6] Add push speed (vx, vyKick, decaying) to flakes in src/engine/flakes.ts and src/engine/types.ts
- [x] T044 [US6] Wire pointer listeners, sweep along path, capped puffs that never replace regular flakes in src/engine/engine.ts (data-model.md: SnowOptions.interactive, SnowOptions.pointerRadius, SnowOptions.sweepRadius)
- [x] T045 [US6] Document options and add demo hint in README.md and examples/next-demo/app/page.tsx

## Phase 6c: User Story 7 - One-step setup (P2)

- [x] T046 [P] [US7] Tests for layout/_app edits, entry detection, installer choice, init/remove in tests/cli.test.ts
- [x] T047 [US7] Pure add/remove transforms in src/cli/transform.ts
- [x] T048 [US7] Project detection, install and init/remove commands in src/cli/project.ts and src/cli/index.ts (bin: react-let-it-snow)
- [x] T049 [P] [US7] All-in-one LetItSnow component with season and auto header/footer piles in src/react/LetItSnow.tsx, tests in tests/let-it-snow.test.tsx
- [x] T050 [US7] Automatic snow colour from page background in src/engine/color.ts, tests in tests/color.test.ts
- [x] T051 [US7] End-to-end: fresh create-next-app → init → build → browser → remove restores file
- [x] T052 [US7] Owner publishes 0.2.0 (manual)

### Feedback from a real site (2026-12-09): "too crowded"

- [x] T053 [US7] Piles only on [data-snow-pile] (cards' inner header/footer were getting snow lines) in src/react/LetItSnow.tsx
- [x] T054 [P] [US7] Compact SnowMenu (one corner button) as LetItSnow default instead of the full bar, in src/react/SnowMenu.tsx with tests/snow-menu.test.tsx
- [x] T055 [US7] Lighter defaults: 90 flakes, radius 0.8–2.6 in src/engine/defaults.ts
- [x] T056 [US7] Snow colour sampled from what's on screen (elementFromPoint), re-checked periodically, in src/engine/color.ts
- [x] T057 Owner publishes 0.3.0 (manual)

### Santa's sleigh (2026-12-09: "make Santa come in 5 sec or 10")

- [x] T058 [P] Tests: timing, alternating direction, cleanup, reduced motion, LetItSnow toggle in tests/santa.test.tsx
- [x] T059 Original SVG sleigh + reindeer with galloping legs in src/react/SantaArt.tsx
- [x] T060 SantaSleigh flight scheduler (default every 5–10 s) in src/react/SantaSleigh.tsx; on by default in LetItSnow
- [ ] T061 Owner publishes 0.4.0 (manual)

## Phase 7: User Story 5 - Publish and share (P5)

**Goal**: Public npm package and live demo.

**Independent Test**: Fresh app installs the packed tarball and follows the README successfully.

- [x] T032 [P] [US5] Build Next.js demo matching the screenshot in examples/next-demo/app/page.tsx, layout.tsx, globals.css
- [x] T033 [P] [US5] Demo workspace config in examples/next-demo/package.json, next.config.mjs, tsconfig.json
- [x] T034 [US5] Write README with quick start, every option, Next.js notes, publish and deploy steps in README.md
- [x] T035 [US5] Verify `npm pack --dry-run` contents and bundle size ≤ 15 kB gzipped
- [ ] T036 [US5] Owner runs `npm login` and `npm publish --access public` (manual)
- [ ] T037 [US5] Owner deploys examples/next-demo to Vercel (manual)

## Phase 8: Polish

- [x] T038 Run coverage and confirm ≥ 80% (`npm run coverage`)
- [x] T039 Code review of src/ for correctness and leaks (loop stops on pause/melt/unmount)
- [x] T040 Run quickstart.md validation end to end in a browser

## Dependencies & Execution Order

- Setup → Foundational → US1 → (US2, US3, US4 in any order; all touch src/engine/engine.ts so run sequentially) → US5 → Polish.
- US5 demo (T032–T033) can start once US3 is done.

## Parallel Example: User Story 1

```text
T010 flake tests  ‖  T012 draw.ts sprites
```

## Implementation Strategy

1. MVP = Phases 1–3: `<Snowfall />` alone is a shippable 0.1.0.
2. Add US2 + US3 for the screenshot experience.
3. US4 extras, then publish (US5).
