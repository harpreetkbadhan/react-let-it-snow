# Research: Snow Excavator

Phase 0 for [plan.md](./plan.md). Each section: decision, why, what else was considered.

## R1. When it comes: threshold and fill time

**Decision**: start a trip when the average of all ground-pile columns reaches **70% of `maxGroundHeight`**
(15.4 px at the default 22 px), **and** at least `0.7 × maxGroundHeight × width` px² of snow has landed on the
ground since the last trip ended (or since the start). Check it when element positions are refreshed (every
`RECT_REFRESH_FRAMES` = 30 frames), not every frame. The engine counts landed snow in a `fallen` field, using the
nominal area of each `deposit` (`depositArea`), and resets it when a trip ends or on `restart()`. `dig()` ignores
both conditions.

**Changed during implementation (T009/T017)**: the plan first used an `armed` flag, re-arming once the average
dropped below 70%. Running it showed two failures:

- A trip only dents the average (70% → about 64%), so normal snowfall brought the excavator back **6.5 s**
  after it left.
- Once the snow had settled near its maximum (96–98%), a trip only brought it down to 81–85%. The average
  never dropped below 70% again, so the excavator came **exactly twice** per page view.

Counting fresh snowfall fixes both: the excavator returns about as often as it first came, and never on a timer
(no snowfall, no trip; more snow, more trips).

**Measured with the real engine** (default options, seeded, `digger: true`):

| Window | 1st trip starts | Trip length | Average after | 2nd trip starts | Average after |
|--------|-----------------|-------------|---------------|-----------------|---------------|
| 800 × 600 | 91 s (avg 70%) | 11.4 s, 2 stops | 64% | 193 s (avg 96%) | 81% |
| 1440 × 900 | 244 s (avg 70%) | 18.6 s, 3 stops | 64% | 504 s (avg 97%) | 85% |
| 1920 × 1080 | 385 s (avg 70%) | 24.5 s, 4 stops | 63% | 790 s (avg 98%) | 85% |

**Why**: a simulation of the engine's own `createFlake` / `stepFlake` / `deposit` code, with default options,
ground only, no wind and no cursor, gives these times to reach each average depth:

| Window | 50% | 60% | **70%** | 80% |
|--------|-----|-----|---------|-----|
| 800 × 600 | 66 s | 79 s | **92 s** | 106 s |
| 1440 × 900 | 178 s | 214 s | **250 s** | 287 s |
| 1920 × 1080 | 277 s | 335 s | **391 s** | 454 s |

The flake count is fixed (90), so fill time grows with width × height. A visitor on a desktop sees the excavator
about every 4–7 minutes. Real pages fill more slowly, because `[data-snow-pile]` elements catch flakes and the
cursor sweeps snow away. That suits "calm by default": someone who stays a while sees it, and it is never busy.

**Alternatives**: 50% (it would come every 3 minutes on a laptop, too often next to Santa every 20–30 s); 80%
(close to the cap, where `deposit` saturates, and slow on wide screens); a timer (ruled out by the spec).

**Known limit**: with "More snow" pressed up to 1,200 flakes, fresh snow piles up about 13 times faster, so the
excavator comes back about 13 times as often (at 800 px, roughly every 7 s after a trip). That follows the
snowfall, which is the point, and visitors who press "More snow" asked for a busier scene.

## R2. One trip: timeline, stops and patches

**Decision**:

- **Size**: the drawing is designed at 48 px tall (unit `u = 1`). The tracks are 56 px long, and the arm reaches
  up to about 80 px past the front of the tracks. The whole machine is off screen at the start and end of a trip.
- **Speed**: 120 px/s while driving.
- **Stops**: `clamp(floor(width / 400), 2, 4)`. That gives 2 at 480–1199 px, 3 at 1200–1599 px and 4 from
  1600 px. Chosen at trip start: split the width (minus half a patch at each side) into that many equal segments,
  and in each one pick the patch position with the most snow (a sliding window over the column heights). The
  stops are then visited in driving order.
- **Scoop** (1.8 s per stop): lower 0.4 s, drag 0.8 s, lift 0.5 s, settle 0.1 s. During the drag, the bucket tip
  moves along the ground from far out (front of the tracks + 80 px) to close in (front + 8 px). So one patch is
  72 px wide, plus 12 px slopes on each side.
- **Patch depth**: columns the bucket passes over are lowered to `min(h, 0.2 × maxGroundHeight)`, smoothed into
  the snow beside them over 12 px.
- **Trip time** at 1440 px: (1440 + 2 × 100) / 120 = 13.7 s of driving + 3 × 1.8 s = **19.1 s** (FR-006 asks
  for about 20 s at most). At 1920 px: 17.7 + 7.2 = 24.9 s, which is fine, because the limit applies at 1440 px.

**Tuning result (T017)**: the starting values (`DIG_REACH` 80, `DIG_NEAR` 8, stops divisor 400) pass the SC-002
simulation at 800, 1440 and 1920 px and keep the 1440 px trip at 18.6 s, so none were changed. See the table in
R1 for the measured trips.

**Why**: an excavator really digs by dragging the bucket toward the cab, so a patch as wide as the drag looks
right without faking anything. A rough budget shows the patches clear enough to re-arm the trigger (SC-002). At
1440 px the snow rises about 0.28% per second, about 5% during a trip, and 3 patches × 72 px cleared from about
80% to 20% remove about 9% of the average. At 800 px the snow rises faster (about 0.76%/s × 14 s ≈ 11%), so 2
patches may not be enough. The tasks therefore start with a simulation test at 800, 1440 and 1920 px that runs
a full trip with snow still falling, and the patch width (`DIG_REACH`) is tuned until SC-002 passes at all three.

**Alternatives**: a fixed number of stops (too few on wide screens, too many on narrow ones); stops at random
positions (could dig where there is almost no snow); deepest columns overall (stops bunch together where the
wind piled snow).

## R3. Drawing

**Decision**: a new pure module `src/engine/digger.ts`, drawn on the snow canvas **after the ground snow and
presents and before the flakes**, so falling snow passes in front of it and it stands in front of the snowbank.
The arm is a two-link chain (boom and stick) with a bucket. Each pose sets the **bucket tip position and bucket
angle**, and a small two-link inverse kinematics step (law of cosines) works out the boom and stick angles. The
drag phase can then put the tip exactly on the dig line, and the columns it clears match what visitors see.

Colours are fixed, not themed: a yellow body (`#f2b233`) with a 1.5 px dark outline (`#27272a`), dark grey tracks,
a pale blue cab window, and the snow heap in the bucket drawn in the current pile colour (`look.pile`). The
outline keeps it clear on white pages, and the yellow keeps it clear on dark pages.

**Why**: the snowman already draws on the canvas the same way. The excavator has to read and change the ground
pile every frame, which the engine owns. Drawing on the canvas also adds no DOM nodes.

**Alternatives**: an SVG component in React like `SantaSleigh` (it would need the pile heights sent across every
frame, and the script-tag build would carry more code); a sprite image (it can't animate the arm, and adds
bytes).

## R4. Clicks on a canvas that never takes clicks

**Decision**: the canvas stays `pointer-events: none`. While a trip is on screen, the engine listens on `window`
in the **capture phase** for `pointerdown`, `pointerup` and `click`. On `pointerdown`, it hit-tests the point
against the machine's current shape. The shape is a short list of primitives: track rectangle, body and cab
rectangles, boom and stick as capsules (distance to segment ≤ half width + 2 px), and the bucket as a triangle,
all checked after a bounding-box test. If the point hits, the engine:

- starts the wave;
- calls `preventDefault()` and `stopPropagation()` on the `pointerdown`, which also suppresses the compatible
  `mousedown`/`mouseup` events, and blocks focus changes and text selection;
- marks the gesture as taken, then stops the matching `pointerup` and `click` the same way, so a link under the
  machine is not followed. The mark clears after the `click` or after 600 ms.

No listener is attached while no trip is running.

**Why**: this matches what Santa's `<g pointer-events="visiblePainted">` does, where only the painted shape
takes the click. It does that without an extra element per frame, and it works the same in the script-tag build.
`window` capture listeners run before the page's own handlers, including React's root listeners. The engine
uses `stopPropagation`, not `stopImmediatePropagation`, so other `window` capture listeners (analytics, for
example) still see the event.

**Alternatives**:

- A positioned DOM element following the machine: it costs a style write every frame, and a rectangle cannot
  follow the arm's shape.
- `ctx.isPointInPath` with a `Path2D`: it needs a real 2D context, which tests don't have (the canvas context
  is mocked to `null`).
- Letting clicks also reach the page: then a click would do two things at once, for example follow a link and
  wave.

**Known limit**: `touchstart` is not intercepted. A non-passive `window` touch listener would slow scrolling on
every page. On touch screens, a page that acts on `touchstart` under the machine also gets the tap. The cursor
does not change to a pointer over the machine, because that would mean writing to the page's styles.

## R5. The wave

**Decision**: a hit sets `waveLeft = 1.0 s`. While `waveLeft > 0`, the trip's own clock stops: no driving, no
scoop progress, no snow cleared. The bucket angle swings ±25° twice (`sin`) and the arm lifts 6 px. Another hit
sets `waveLeft` back to 1.0, so the stop is never longer than one wave after the last click. A wave during a drag
freezes the drag where it is, and digging resumes from there.

## R6. How it follows the engine's state

| Situation | Behaviour | Where |
|-----------|-----------|-------|
| `digger: false` (default) | no trip, no listeners | `DEFAULT_OPTIONS.digger = false` |
| reduced motion | the engine never starts (`Snowfall` skips it), so `dig()` does nothing | existing |
| `ground: false` | no trigger; `dig()` does nothing; menu switch hidden (`canDig`) | engine + `actions.ts` |
| width < 480 px | no trigger; a running trip is dropped on resize | `measure()` |
| paused | loop stops, so the trip freezes | existing |
| melting | no new trip; a running trip finishes; `isFinished()` also waits for the trip | `step()`, `isFinished()` |
| `restart()` | trip dropped, `fallen = 0` | `restart()` |
| `setOptions({ digger: false })` | trip dropped, listeners removed | `setOptions()` |
| hidden tab | `MAX_FRAME_DT` already limits the step, so no jump | existing |
| presents | a landed present moves **down** to the surface when the snow under it drops (dug, or swept by the cursor), never up. Found during T009: `stepPresent` used to stop following the surface after landing | `presents.ts` (small fix) |
| snowman | drawn before the snow, so the machine passes in front; digging can uncover him | draw order |
| cursor | `pushFlake` only moves flakes; the machine is not affected | existing |

## R7. Wiring through every layer

**Decision**: follow the snowman's path exactly.

- **Engine**: `SnowOptions.digger: boolean`, a `dig()` method, and a `digger` field in `inspect()`.
- **React**:
  - `LetItSnow` takes `digger` out like `snowman`, adds it to `siteOn`, and passes `digger={on.digger}` to
    `Snowfall`.
  - `ExtraName` gains `"digger"` (label "Excavator", placed after "Snowman").
  - `SnowExtras` gains `canDig` (`ground !== false`).
  - `useSnow` gains `dig`.
- **Script tag**: `"digger"` joins `BOOLEANS`. `window.LetItSnow.controls().dig()` works through `controlsRef`
  without further changes.
- **CLI**: `Answers.digger` (default `false`), a yes/no question after the snowman question, `digger` in the
  extras loop of `toProps`, and an "Excavator: on/off" line in `describeAnswers`. `menuItems` defaults to
  `ALL_ACTIONS`, so it picks up the new switch by itself.
- **Playground** (`examples/playground`): an "Excavator" checkbox and a "Dig now" button, for testing by hand.
- **Docs**:
  - README: props table, script attributes, menu items, controls.
  - AGENTS.md: the click rule and the size budgets.

**Out of scope, as follow-ups**: the JTL-Shop plugin's settings page (`EXTRAS` in `Bootstrap.php`,
`info.xml`) and the landing page's "Dress this page" keys. Both list the extras by hand and can come in a later
change.

## R8. Size budget

**Decision**: raise the script-tag budget in `scripts/check-size.mjs` from 25 kB to **30 kB** and the React
budget from 20 kB to **23 kB** in the same change (owner's decisions, 2026-12-11), and record the reason in
AGENTS.md. The plan first raised only the script tag, to 28 kB; T038 showed that the feature costs more than
estimated (below).

**Why**: the published 0.7.0 `snow.global.js` is 25,151 bytes gzipped against a 25,600-byte budget, so about
450 bytes are left. `digger.ts` is expected to be about 180 lines, around 4–5 kB minified and about 1.5–2 kB
gzipped. The published `index.js` is 23.8 kB gzipped before minification. Minification usually takes 25–35% off
that, which leaves about 4 kB of the 20 kB React budget.

**Baseline (T001, unchanged `main`, local build, npm 10.9 / Node 22)**: `dist/index.js` 17,583 B and
`dist/snow.global.js` 25,087 B, minified and gzipped (`npm run size`: 17.2 kB / 24.5 kB). 213 tests pass.

**Measured after implementation (T038)**: `dist/index.js` **20,803 B** (+3,220) and `dist/snow.global.js`
**28,436 B** (+3,349). `digger.ts` on its own minifies to 5,955 B and 2,877 B gzipped; the rest is the engine,
React, script and CLI wiring. The estimate of 1.5–2 kB was too low. With the React build 323 B over 20 kB, the
owner chose to raise both budgets (23 kB / 30 kB) over cutting the click-to-wave. Rewriting the drawing data as
flat number lists made it 35 B *bigger*, so no further shrinking was attempted.

**To check during implementation**: run `npm run size` before and after, and record both numbers in the
change. That needs `npm install`, which is blocked here until the owner runs `pkg-guard approve`.

## R9. Testing approach

- **Pure functions** in `tests/digger.test.ts`, written first:
  - `planStops`: count by width, spread, deepest window;
  - `digPile`: floor, slopes, immutability, amount removed;
  - inverse kinematics: tip reaches its target and stays in reach;
  - `stepTrip`: stage order, timing, waves that never stack;
  - `hitDigger`: inside the shape, inside the bounding box but outside the shape, other direction.
- **Engine** in `tests/engine-digger.test.ts`, using the same setup as `tests/engine.test.ts` (jsdom, canvas
  context mocked to `null`, seeded random numbers):
  - trigger at 70%, re-arming, `dig()`;
  - pause, melt, restart, turning it off, narrow window, no ground;
  - the inspected trip finishes off screen.
- **Clicks**: dispatch `pointerdown` and `click` on an element under the machine, then check that the wave
  started and the element's own listener did not run. Then click just outside the shape and check that it did.
- **SC-002 simulation**: fill the ground to 70% at 800, 1440 and 1920 px, run one trip with snow still falling,
  then check that every patch is lower than the snow beside it and the average is below 70%.
- **React, script tag and CLI**: extend `menu-extras.test.tsx`, `let-it-snow.test.tsx`, `react.test.tsx` (for
  `dig`) and `cli-options.test.ts`, plus the script-option tests.
- **By hand**: playground on a light page and a dark page in a real browser (SC-005, SC-006).
