---
description: "Task list for the Snow Excavator (spec 008)"
---

# Tasks: Snow Excavator

**Input**: Design documents from `specs/008-snow-excavator/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/public-api.md](./contracts/public-api.md), [quickstart.md](./quickstart.md)

**Tests**: Required (constitution principle IV, Test-First Engine). Write each test task first, run it, and see
it fail before doing the implementation task that makes it pass.

**Organization**: Tasks are grouped by user story, so each story can be built and checked on its own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1 = excavator clears snow (P1), US2 = click to wave (P2), US3 = turning it on everywhere + `dig()` (P2)
- Paths are from the repository root. Test setup follows `tests/engine.test.ts`: jsdom, the canvas
  `getContext` mocked to `null`, a seeded random number generator, and `window.innerWidth`/`innerHeight` defined
  per test.

---

## Phase 1: Setup

**Purpose**: a working toolchain and baseline numbers before anything changes.

- [X] T001 The owner runs `pkg-guard approve` once in this folder. Then run `npm install`, `npm run typecheck`, `npm test`, `npm run build` and `npm run size` on unchanged `main`. All must pass. Write the baseline gzipped sizes of `dist/index.js` and `dist/snow.global.js` under "R8. Size budget" in specs/008-snow-excavator/research.md

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: the option and the pile helper that every story builds on.

**⚠️ CRITICAL**: no user story work can begin until this phase is complete.

- [X] T002 [P] Test that `DEFAULT_OPTIONS.digger` is `false` and that `resolveOptions({ digger: true }).digger` is `true`, in tests/engine-units.test.ts
- [X] T003 [P] Tests for `digPile(pile, fromX, toX, floor)`, as described under "Ground pile" in data-model.md:
  - columns between `fromX` and `toX` become `min(h, floor)`, in either order;
  - columns already below `floor` are left alone;
  - columns within 12 px outside the span blend smoothly toward `floor`;
  - columns farther away are untouched;
  - the input pile is not changed (a new `heights` array);
  - `removed` equals the px² taken (column drop × `PILE_RESOLUTION`);
  - `fromX`/`toX` beyond the pile ends are clamped.

  In tests/digger.test.ts (new file).
- [X] T004 Add `digger: boolean` with a doc comment to `SnowOptions` in src/engine/types.ts, and `digger: false` to `DEFAULT_OPTIONS` in src/engine/defaults.ts. This makes T002 pass.
- [X] T005 Implement and export `digPile` in src/engine/piles.ts: pure, returns `{ pile, removed }`, with a 12 px smoothstep slope (export `DIG_SLOPE`). This makes T003 pass.

**Checkpoint**: the option exists, defaults to off, and changes nothing. The pile helper is tested.

---

## Phase 3: User Story 1 - An excavator clears the deep snow (Priority: P1) 🎯 MVP

**Goal**: with `digger` on, a trip starts when the ground averages 70% full. The machine stops at 2–4 of the
deepest spots, drags its bucket through the snow at each (really lowering it), and drives off. It comes back
only after re-arming.

**Independent Test**: in the plain-HTML example, run `LetItSnow.start({ digger: true, maxGroundHeight: 22 })`
from the console. `LetItSnow` already spreads unknown props into `Snowfall`, so this works before US3. Leave it
until the ground fills (about 1.5 min at 800 px), watch one trip, and check that the dug spots stay lower. The
SC-002 simulation test (T009) checks the same thing automatically.

### Tests for User Story 1 ⚠️ (write first, see them fail)

- [X] T006 [US1] Tests for `createTrip` and `planStops` in tests/digger.test.ts:
  - `data-model.md Trip.dir`: `1` or `-1`, taken from the random number generator.
  - `data-model.md Trip.x`: starts fully off screen on the side matching `dir`.
  - `data-model.md Trip.stops`:
    - stop count is `clamp(floor(width / 400), 2, 4)` for widths 480, 800, 1199, 1200, 1440, 1600 and 1920;
    - every stop is within bounds and at least one patch apart;
    - in each segment, the stop is where the heights are greatest over a patch-wide window (use a hand-made pile with known peaks);
    - stops are listed in driving order for both directions.
- [X] T007 [US1] Tests for `diggerPose(trip, groundY, maxDepth)` in tests/digger.test.ts. It returns the shape described under "Pose (derived, not stored)" in data-model.md.
  - In stage `drive`: the carry pose, bucket raised above the snow.
  - During a drag: the inverse kinematics put the tip within 0.5 px of its target on the dig line at `groundY − 0.2 × maxDepth`.
  - A target out of reach is clamped, never `NaN`.
  - `dir = -1` mirrors `dir = 1` around `x`.
- [X] T008 [US1] Tests for `stepTrip(trip, dt, ctx)` in tests/digger.test.ts, where `ctx` provides the ground pile, width and `maxGroundHeight`:
  - `data-model.md Trip.stage`, `Trip.t`: drives at 120 px/s; switches to `dig` when the next stop sits under the drag span; the scoop sub-phases follow the timings in data-model.md (0.4 / 0.8 / 0.5 / 0.1 s).
  - `data-model.md Trip.tipX`: snow is cleared only during the drag phase, exactly from the previous `tipX` to the new tip.
  - `data-model.md Trip.load`: grows with the `removed` px² and stays in [0, 1].
  - A stop is removed after 1.8 s of `dig`, and the trip is reported done only when no stops are left and it is fully past the far edge.
  - A 1440 px trip with 3 stops finishes in ≤ 20 s of stepped time (FR-006).
  - Each step returns a new trip and a new pile; the inputs are not changed.
- [X] T009 [P] [US1] Engine tests in tests/engine-digger.test.ts (new file). Fill the ground with `deposit`, or by stepping with a high `count`, and read state through `inspect().digger`:
  - `data-model.md SnowEngine.trip`: no trip while the average is below 70%; a trip starts at or above 70%, and only when `digger` is on.
  - `data-model.md SnowEngine.fallen`: no second trip until as much fresh snow has fallen as first called it; with no snowfall it never comes back; with steady snow it keeps coming (research R1, changed during implementation).
  - No trip in these cases, with a running trip dropped when it happens mid-trip:
    - `ground: false`;
    - width < 480 px (also via a resize during a trip);
    - `setOptions({ digger: false })`, where the dug columns stay dug.
  - `pause()` freezes the trip's `x`.
  - `melt()`: no new trip starts, a running trip finishes, and the loop's `isFinished` waits for it.
  - `restart()` drops the trip and sets `fallen = 0`.
  - A large `dt` (a hidden tab) moves the trip by at most `MAX_FRAME_DT × 120` px.
  - A present resting on the ground sinks when the patch under it is dug.
- [X] T010 [US1] SC-002 simulation test in tests/engine-digger.test.ts. At 800×600, 1440×900 and 1920×1080 with default options: fill the ground to an average of 70% or more, let one full trip run with snow still falling, then check:
  - every stop's patch centre is lower than the snow halfway between patches;
  - the average depth is below 70%.
- [X] T011 [US1] Drawing test in tests/digger.test.ts with a fake context that records calls (`beginPath`, `moveTo`, `lineTo`, `arc`, `rect`, `fill`, `stroke`, `fillStyle`, and so on): `drawDigger(ctx, pose, look)` doesn't throw for `load` 0 and 1 or for either direction; it draws the heap only when `load > 0`, using `look.pile`; and every point it draws stays within the pose's bounding box.

### Implementation for User Story 1

- [X] T012 [US1] In src/engine/digger.ts (new file), add the constants from research R2 (`DIGGER_HEIGHT = 48`, `SPEED = 120`, `DIG_REACH`, `DIG_NEAR`, `SCOOP` timings, `MIN_VIEW_WIDTH = 480`, `TRIGGER = 0.7`, `FLOOR = 0.2`), the `Trip` type, `createTrip(width, ground, rng)` and `planStops(ground, width, dir)`. Follow the field rules in `data-model.md Trip.dir`, `Trip.x` and `Trip.stops`. This makes T006 pass.
- [X] T013 [US1] Implement the two-link inverse kinematics and `diggerPose` in src/engine/digger.ts: the carry, reach, drag and lift tip targets with linear blends inside each sub-phase. This makes T007 pass.
- [X] T014 [US1] Implement `stepTrip` in src/engine/digger.ts. It uses `digPile` from src/engine/piles.ts during the drag only, and returns `{ trip, ground, done }`. Follow `data-model.md Trip.stage`, `Trip.t`, `Trip.tipX` and `Trip.load`. This makes T008 pass.
- [X] T015 [US1] Implement `drawDigger(ctx, pose, look)` in src/engine/digger.ts:
  - yellow body `#f2b233` with a 1.5 px `#27272a` outline;
  - dark grey tracks with three wheels;
  - a cab with a pale blue window and a counterweight;
  - boom and stick as thick stroked lines;
  - the bucket as a filled polygon;
  - the snow heap as an arc in `look.pile`.

  This makes T011 pass.
- [X] T016 [US1] Wire the trip into src/engine/engine.ts:
  - add the fields `trip` and `fallen` (rules: `data-model.md SnowEngine.trip`, `SnowEngine.fallen`);
  - in `step()`, check the trigger when positions refresh, then advance the trip and update `this.ground`;
  - draw the machine after `drawPresents` and before `drawFlakes` in `render()`;
  - `isFinished()` also requires `trip === null`;
  - `restart()` resets both fields;
  - count landed ground snow into `fallen` with `depositArea` (src/engine/piles.ts);
  - `setOptions()` drops the trip when `digger`/`ground` turns off;
  - `measure()` drops it when the width drops below 480 px;
  - `inspect()` returns `digger: this.trip`;
  - in src/engine/presents.ts, a landed present follows the surface down (never up), so it sinks into a dug patch (research R6), with a test in tests/presents.test.ts.

  This makes T009 pass.
- [X] T017 [US1] Tune `DIG_REACH`/`DIG_NEAR` (and the stops divisor only if needed) in src/engine/digger.ts until T010 passes at all three sizes and T008's trip time stays ≤ 20 s at 1440 px. Write the final values and the measured trip times under "R2" in specs/008-snow-excavator/research.md.

**Checkpoint**: US1 works on its own. `npm test` passes, and the console check above shows a full trip on the
plain-HTML example.

---

## Phase 4: User Story 2 - Clicking the excavator makes it wave (Priority: P2)

**Goal**: a click on the drawn machine pauses it and waves the bucket. A click anywhere else reaches the page.

**Independent Test**: start a trip (console or `dig()`), click the body and see one wave, click again during
the wave and see it restart without growing longer, and click beside the arm to see the page's element get the
click.

### Tests for User Story 2 ⚠️

- [X] T018 [US2] Pure tests in tests/digger.test.ts:
  - `hitDigger(pose, x, y)` is true on the tracks, the body, the cab, the middle of the boom, the stick and the bucket; false inside the bounding box but outside the shape (the gap under the raised arm, the corner above the counterweight); true at the mirrored point for `dir = -1`.
  - `data-model.md Trip.waveLeft`:
    - `waveTrip(trip)` sets `waveLeft` to 1.0, and calling it again mid-wave sets it back to 1.0, never higher;
    - while waving, `stepTrip` changes neither `x` nor `t`, and clears no snow;
    - the pose's bucket angle swings during the wave.
- [X] T019 [P] [US2] Engine click tests in tests/engine-digger.test.ts. Put an element under the machine's current pose, give it its own `pointerdown` and `click` listeners, and dispatch real `PointerEvent`/`MouseEvent`s with bubbling at the element:
  - a hit starts the wave, `defaultPrevented` is true, and the element's listeners don't run;
  - a point beside the shape reaches the element normally;
  - `data-model.md SnowEngine.claimed`: the matching `click` after a claimed `pointerdown` is stopped, and the mark clears after the click or 600 ms;
  - no `window` capture listeners are attached while `trip === null` (spy on `addEventListener`/`removeEventListener`), and they are removed on `destroy()`;
  - another `window` capture listener registered before the engine still receives the event.

### Implementation for User Story 2

- [X] T020 [US2] Implement `hitDigger` (bounding-box test first, then the primitives from research R4: rectangles, capsules with a 2 px tolerance, the bucket triangle) and `waveTrip` in src/engine/digger.ts. Make `stepTrip`/`diggerPose` respect `data-model.md Trip.waveLeft` (±25° swing twice, a 6 px lift). This makes T018 pass.
- [X] T021 [US2] In src/engine/engine.ts:
  - attach `pointerdown`/`pointerup`/`click` capture listeners on `window` when a trip starts, and detach them when it ends, is dropped, or on `destroy()`;
  - on a hit, convert client coordinates by `originX`/`originY`, call `waveTrip`, and use `preventDefault()` and `stopPropagation()`;
  - track `data-model.md SnowEngine.claimed` to stop the matching `pointerup`/`click`.

  This makes T019 pass.

**Checkpoint**: US1 and US2 both work. Clicks outside the machine behave exactly as before.

---

## Phase 5: User Story 3 - Turning it on in every place the other extras live (Priority: P2)

**Goal**: the `digger` prop with a menu override, the `❄ → Excavator` switch (hidden without ground snow),
`data-digger`, the `init` question and summary, `dig()` on the controls, and a playground checkbox with a
"Dig now" button.

**Independent Test**: the contract in [contracts/public-api.md](./contracts/public-api.md), sections 1–5, item
by item: one test per row, plus playground steps 1–2 of quickstart §2.

### Tests for User Story 3 ⚠️

- [X] T022 [US3] Engine `dig()` tests in tests/engine-digger.test.ts: it starts a trip at once with a shallow ground; it does nothing when `digger` is off, without ground, below 480 px, while melting, or when a trip is already running; it ignores `data-model.md SnowEngine.fallen` and the average; after the trip, the normal snowfall rule applies.
- [X] T023 [P] [US3] Test that `useSnow().dig()` calls `engine.dig()`, and does nothing safely before the engine is ready, in tests/react.test.tsx
- [X] T024 [P] [US3] Menu tests in tests/menu-extras.test.tsx:
  - an "Excavator" `menuitemcheckbox` appears right after "Snowman", unchecked by default;
  - flipping it turns `digger` on in the engine options, whatever the site set;
  - it is absent with `ground={false}`;
  - it can be relabelled through `labels.digger`.
- [X] T025 [P] [US3] Tests in tests/let-it-snow.test.tsx: `<LetItSnow digger />` passes `digger: true` to the engine; the default passes `false`; `digger={false}` with a visitor override turns it on.
- [X] T026 [P] [US3] Tests in tests/script-options.test.ts: `data-digger` and `data-digger="true"` → `true`; `"false"` → `false`; `"maybe"` is ignored.
- [X] T027 [P] [US3] CLI tests in tests/cli-options.test.ts:
  - the question comes right after the snowman question and defaults to no;
  - a yes gives ` digger` in `toTag`, and `<LetItSnow />` stays unchanged for the defaults;
  - `describeAnswers` shows `Excavator: on/off` right after `Snowman:`;
  - the default `menuItems` include `"digger"`.

### Implementation for User Story 3

- [X] T028 [US3] Add a public `dig()` to `SnowEngine` in src/engine/engine.ts, with the start conditions from data-model.md, "When a trip may start", minus the average and `fallen`. This makes T022 pass.
- [X] T029 [P] [US3] Add `dig: () => void` to the `SnowControls` interface and to the memoised object in src/react/useSnow.ts. This makes T023 pass.
- [X] T030 [P] [US3] In src/react/actions.ts:
  - add `"digger"` to `ExtraName`, and to `EXTRA_ACTIONS` after `"snowman"`, so `ALL_ACTIONS` gets it;
  - add `digger: "Excavator"` to `DEFAULT_LABELS`;
  - add a `digger` entry in `run` that calls `toggle("digger")`;
  - add `canDig: boolean` to `SnowExtras`;
  - make `available` return `Boolean(extras?.canDig)` for `"digger"`.
- [X] T031 [US3] In src/react/LetItSnow.tsx:
  - destructure `digger = false` and add it to `siteOn`;
  - set `canDig = snowProps.ground !== false` in `extras`;
  - pass `digger={on.digger}` to `<Snowfall>`;
  - document the prop in `LetItSnowProps`.

  This makes T024 and T025 pass (depends on T030).
- [X] T032 [P] [US3] Add `"digger"` to `BOOLEANS` in src/script/options.ts. This makes T026 pass.
- [X] T033 [P] [US3] In src/cli/options.ts:
  - add `digger` to `Answers` and to `DEFAULT_ANSWERS` (as `false`);
  - add the question `{ key: "digger", kind: "yesno", text: "Excavator that digs away the snow when it gets deep" }` after the snowman question;
  - add `digger` to the `toProps` extras loop;
  - add `Excavator: ${onOff(a.digger)}` after the snowman line in `describeAnswers`.

  This makes T027 pass.
- [X] T034 [P] [US3] In examples/playground/index.html:
  - add an "Excavator" checkbox next to "Snowman" (state, `DEFAULTS`, the change-listener list, the props passed to `start`, and the generated code snippet);
  - add a "Dig now" button that calls `window.LetItSnow.controls()?.dig()`.

**Checkpoint**: all three stories work. The contract rows in sections 1–5 each have a passing test.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T035 [P] Raise the `dist/snow.global.js` budget from 25 to 30 kB, and `dist/index.js` from 20 to 23 kB, in scripts/check-size.mjs, with comments that give the reason (0.7.0 was within about 450 bytes of the script-tag limit; the excavator adds about 3.2 kB to each build; owner's decisions 2026-12-11; spec 008).
- [X] T036 [P] Update README.md:
  - a `digger` row in the props table, next to `snowman`: what it does, that it needs ground snow, that it's hidden below 480 px, and that clicking it waves;
  - `data-digger="true"` in the script-tag attributes line;
  - "Excavator" in the ❄ menu items list and in the `actions` union;
  - `dig()` in the controls list;
  - "excavator" in the `init` questions sentence;
  - "008 = excavator" in the Spec Kit line.
- [X] T037 [P] Update AGENTS.md:
  - the status table: spec 008 done on `main`, not released, ships with the next MINOR;
  - the "Never get in the way" rule: only Santa's `<g>` and the excavator's drawn shape may take clicks;
  - the size budgets: index ≤ 23 kB, CDN ≤ 30 kB, with the reason;
  - the code map: `digger.ts`;
  - the backlog: the JTL-Shop plugin settings (`EXTRAS` in `Bootstrap.php`, `info.xml`) and the landing-page "Dress this page" key for the excavator.
- [X] T038 Run `npm run typecheck`, `npm run coverage` (lines ≥ 80%), `npm run build`, `npm run size` and `npm run e2e`; all pass. Write the after sizes next to the T001 baseline under "R8" in specs/008-snow-excavator/research.md
- [ ] T039 Go through quickstart §2–§5 in a real browser, on a light stage and a dark stage, at about 1440 px and 800 px wide. This checks SC-005 (visible on both), SC-006 (no stutter during a trip) and every row of the edge-case table. Write anything that differs as a note at the end of specs/008-snow-excavator/quickstart.md
- [ ] T040 Set **Status** to `Implemented` in specs/008-snow-excavator/spec.md and mark every task `[X]` in specs/008-snow-excavator/tasks.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (T001)**: needs the owner to run `pkg-guard approve`. It blocks everything, because no test can run without `node_modules`.
- **Foundational (T002–T005)**: after Setup. It blocks every story.
- **US1 (T006–T017)**: after Foundational.
- **US2 (T018–T021)**: after US1. It needs `diggerPose`, `stepTrip` and the engine trip from US1.
- **US3 (T022–T034)**: the engine `dig()` (T022, T028) needs US1's trip. The wiring tasks (T023–T027, T029–T034) only need Foundational, and can start in parallel with US1.
- **Polish (T035–T040)**: T035–T037 can be done any time. T038–T040 come last.

### Within each story

- Tests first, failing; then the implementation that makes them pass.
- digger.ts: T012 → T013 → T014 → T015 (same file, in order).
- Engine: T016 → T021 → T028 (same file, in order).
- T017 (tuning) comes after T016, because it needs the engine for the T010 simulation.

### Parallel Opportunities

- T002 ∥ T003 (different test files). T004 ∥ T005 (types/defaults vs piles).
- In US1, T009 (engine tests) ∥ T006–T008 and T011 (digger tests).
- US3's wiring can run alongside US1: T023, T024, T025, T026, T027 (five test files), then T029, T030, T032, T033, T034 (five source files). T031 waits for T030.
- T035, T036, T037 (three different files).

## Parallel Example: User Story 3 (wiring, alongside US1)

```bash
# Tests, all different files:
Task: "T023 useSnow().dig test in tests/react.test.tsx"
Task: "T024 Excavator menu switch tests in tests/menu-extras.test.tsx"
Task: "T026 data-digger tests in tests/script-options.test.ts"
Task: "T027 init question tests in tests/cli-options.test.ts"

# Then implementation, all different files:
Task: "T029 dig() in src/react/useSnow.ts"
Task: "T030 digger extra in src/react/actions.ts"
Task: "T032 data-digger in src/script/options.ts"
Task: "T033 init question in src/cli/options.ts"
```

## Parallel Example: User Story 1

```bash
Task: "T009 engine trigger/re-arm/state tests in tests/engine-digger.test.ts"
Task: "T006–T008, T011 pure helper tests in tests/digger.test.ts"   # one agent, same file, in order
```

---

## Implementation Strategy

### MVP first (User Story 1 only)

1. T001 (owner approves `pkg-guard`), then Foundational T002–T005.
2. US1: T006–T017. **Stop and check**: the SC-002 simulation passes, and the console check shows a real trip.
3. At this point the excavator already works through `<LetItSnow digger />` (props pass through), without the menu, script attribute, CLI or click.

### Incremental delivery

1. Foundation → US1 (MVP: it digs).
2. → US2 (it waves when clicked; clicks elsewhere are untouched).
3. → US3 (switches everywhere and `dig()`; the playground makes it easy to demo).
4. → Polish (budget, docs, full checks, real-browser light/dark check). Release as the next MINOR.

---

## Notes

- Work on a branch `008-snow-excavator` (create it before T002). Don't commit or push without the owner asking; when asked, show the commit plan first.
- Conventional commits when the time comes: `test:`/`feat(engine):` for digger work, `feat(react):`, `feat(cli):`, `docs:`, `chore(size):`.
- Keep pure helpers immutable (they return new trip and pile objects). The engine holds state in fields.
- If a number in research.md changes during tuning (T017), update research.md in the same change rather than leaving the docs out of step with the code.
