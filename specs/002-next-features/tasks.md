---
description: "Task list for Next Features (0.5 → 1.0)"
---

# Tasks: Next Features (0.5 → 1.0)

**Input**: Design documents from `/specs/002-next-features/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/public-api.md, contracts/script-tag.md, quickstart.md

**Tests**: Required. Constitution Principle IV (test-first engine, ≥ 80% coverage) applies, so every story writes its tests first and sees them fail.

**Organization**: One phase per user story. Phases follow the plan's **release order**: US8 and US2 → 0.5.0, US1 → 0.6.0, US3 and US4 → 0.7.0, US6 → 0.8.0, US5 and US7 → 0.9.0. This differs from strict P1→P3 order for two reasons: release safety (US8) unblocks every later release, and fireworks (US6) must ship before 31 Dec. See Dependencies.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: US1–US8 from spec.md

---

## Phase 1: Setup

- [X] T001 Add dev dependencies `preact` and `@playwright/test` and scripts `size` (`node scripts/check-size.mjs`) and `e2e` (`playwright test`) in package.json
- [X] T002 [P] Create `e2e/` folder with Playwright config (chromium only, webServer serving repo root on port 4321) in playwright.config.ts
- [X] T003 [P] Add `docs/` folder with placeholder `docs/.gitkeep` and ignore `test-results/`, `playwright-report/` in .gitignore

---

## Phase 2: Foundational (blocks the stories noted)

- [X] T004 [P] Write tests for the `"new-year"` season (31 Dec 00:00 – 1 Jan 23:59 local, per data-model.md Season.new-year) in tests/let-it-snow.test.tsx
- [X] T005 Extend `Season` and `inSeason()` with `"new-year"` in src/react/LetItSnow.tsx (needed by US6)
- [X] T006 [P] Write tests for `SnowEngine.groundSurfaceAt(x)` (returns window bottom when ground is off; pile surface when on) in tests/engine.test.ts
- [X] T007 Implement and document `groundSurfaceAt(x)` in src/engine/engine.ts (needed by US3, US7)
- [X] T008 [P] Export `paletteAtPoints` and the `SnowPalette` type from src/index.ts (needed by US5)

**Checkpoint**: Foundation ready. All existing 99 tests are still green.

---

## Phase 3: User Story 8 - Safe, automatic releases (P2) → 0.5.0

**Goal**: Pull requests are checked automatically; pushing a version tag publishes to npm and refuses a version that already exists.

**Independent Test**: A pull request with a failing test turns red. Pushing tag `v0.5.0` on a green commit publishes 0.5.0 and creates a GitHub release. Pushing the same tag again fails with a clear message.

- [X] T009 [P] [US8] Write tests for the size checker (fails when a fixture is over budget, passes under it) in tests/check-size.test.ts
- [X] T010 [US8] Implement the gzip budget check (`dist/index.js` ≤ 20 kB, `dist/snow.global.js` ≤ 25 kB if present, prints sizes, exit 1 over budget) in scripts/check-size.mjs
- [X] T011 [US8] Add the CI workflow (Node 22: `npm ci`, typecheck, `vitest run --coverage` with an 80% lines threshold, build, size) on push and pull_request in .github/workflows/ci.yml
- [X] T012 [US8] Add an 80% coverage threshold to vitest.config.ts so CI fails below it
- [X] T013 [US8] Add the release workflow on tags `v*`: check the tag equals the package.json version, refuse if `npm view react-let-it-snow@<version>` exists, `npm publish --provenance --access public` with `NODE_AUTH_TOKEN=${{ secrets.NPM_TOKEN }}`, then `gh release create --generate-notes` (permissions: `contents: write`, `id-token: write`) in .github/workflows/release.yml
- [X] T014 [US8] Document the release steps (add the `NPM_TOKEN` secret once; then `npm version minor && git push --follow-tags`) in README.md under "Publishing (maintainers)"

**Checkpoint**: CI badge green; the next release ships from a tag.

---

## Phase 4: User Story 2 - See it before installing (P1) → 0.5.0

**Goal**: The README and npm page show an animated preview and a live demo link.

**Independent Test**: The GitHub README and the npm page both show the GIF and a working "Live demo" link.

- [X] T015 [P] [US2] Add a "plain HTML" demo page (copy-paste setup command and script line, links back to the main demo) in examples/next-demo/app/install/page.tsx
- [X] T016 [US2] Write the recording script: Playwright opens the demo, raises `count`, sweeps the cursor along a card, waits for a sleigh pass, records 8 s of webm, converts to an 800 px GIF under 3 MB with ffmpeg, in scripts/record-preview.mjs
- [X] T017 [US2] Generate and commit the preview GIF at docs/preview.gif (run `node scripts/record-preview.mjs` against the local demo)
- [X] T018 [US2] Add the GIF (absolute raw.githubusercontent URL so npm renders it), a "Live demo" link (placeholder until the owner deploys), and npm version/size/CI badges to the top of README.md
- [X] T019 [US2] Add `homepage` (demo URL once deployed) and `funding`-free metadata check; confirm `npm pack --dry-run` doesn't ship docs/preview.gif, in package.json

**Checkpoint**: Release **0.5.0** (`npm version minor && git push --follow-tags`).

---

## Phase 5: User Story 1 - One-line script tag for any website (P1) → 0.6.0

**Goal**: Any HTML page gets snow, Santa and the ❄ menu from one `<script>` line (contracts/script-tag.md).

**Independent Test**: A blank HTML file with the script line shows snow, Santa and the menu; `data-count="30"` visibly reduces the flakes; `window.LetItSnow.stop()` removes everything.

### Tests for User Story 1 ⚠️ write first, watch them fail

- [X] T020 [P] [US1] Unit-test the `data-*` parsing (kebab→camel, booleans, numbers, ranges like `"5,10"`, unknown attributes ignored; per data-model.md Script-tag settings) in tests/script-options.test.ts
- [X] T021 [P] [US1] Test `start`/`stop`/`controls`/`version`, single instance when loaded twice, and coexistence with a React `<LetItSnow />` (the global flag set by either wins) in tests/script-tag.test.tsx
- [X] T022 [P] [US1] Playwright smoke test: a plain page loads `dist/snow.global.js`, the canvas exists, the ❄ button opens the menu, `stop()` removes the nodes, in e2e/script-tag.spec.ts

### Implementation for User Story 1

- [X] T023 [US1] Implement attribute parsing `readScriptOptions(script: HTMLScriptElement): LetItSnowProps` in src/script/options.ts
- [X] T024 [US1] Implement the CDN entry: on DOMContentLoaded mount `<LetItSnow {...options} />` into an appended `<div data-rlis-root>`, expose `window.LetItSnow = { start, stop, controls, version }`, and guard with `window.__rlisMounted`, in src/script/index.ts
- [X] T025 [US1] Make `<LetItSnow />` respect `window.__rlisMounted` (set on mount, clear on unmount; skip if another instance owns it) in src/react/LetItSnow.tsx
- [X] T026 [US1] Add a third tsup build: IIFE `snow.global.js`, minified, `globalName: "LetItSnowBundle"`, alias `react`/`react-dom`/`react/jsx-runtime` to `preact/compat` and `preact/jsx-runtime`, in tsup.config.ts
- [X] T027 [US1] Add `"unpkg": "dist/snow.global.js"` and `"jsdelivr": "dist/snow.global.js"` in package.json
- [X] T028 [P] [US1] Add a plain HTML example using the local build in examples/plain-html/index.html
- [X] T029 [US1] Document "Any website (no React)" with the script line, a `data-*` table and the global API in README.md

**Checkpoint**: Release **0.6.0**. Check unpkg serves the bare URL.

---

## Phase 6: User Story 3 - Click Santa for a present (P2) → 0.7.0

**Goal**: Clicking the sleigh drops a present that lands on the ground snow and fades.

**Independent Test**: Click the passing sleigh; a present falls and rests on the snow, then fades after about 8 s. Clicks elsewhere still reach page buttons.

### Tests for User Story 3 ⚠️

- [X] T030 [P] [US3] Test the pure present functions: create at the click point, fall under gravity with terminal speed, land on the surface, fade timing, cap of 10 with the oldest removed (data-model.md Present.x, Present.y, Present.vy, Present.vx, Present.size, Present.color, Present.landed, Present.fadeIn) in tests/presents.test.ts
- [X] T031 [P] [US3] Test engine `dropPresent`: none while melting, restart clears, presents drawn after the ground pile; and `useSnow().dropPresent` in tests/engine.test.ts and tests/react.test.tsx
- [X] T032 [P] [US3] Test sleigh clicks: the svg has `pointer-events: visiblePainted`, the wrapper `none`; a click calls `dropPresent` at the click point; `santa={{ clickable: false }}` disables it; no tabIndex, in tests/santa.test.tsx

### Implementation for User Story 3

- [X] T033 [US3] Implement `createPresent`, `stepPresent`, `isGone` and present sprite drawing (wrapping colour + gold ribbon) per data-model.md Present.* in src/engine/presents.ts
- [X] T034 [US3] Add the presents array to the engine (step, land on `groundSurfaceAt`, cap per data-model.md Present rules, draw after piles) and `dropPresent(x, y)` in src/engine/engine.ts
- [X] T035 [US3] Expose `dropPresent` on the hook in src/react/useSnow.ts
- [X] T036 [US3] Make the sleigh clickable (svg `pointer-events: visiblePainted`, `onPointerDown` → `useSnow().dropPresent(clientX, clientY)` when inside a provider, `clickable` prop default true) in src/react/SantaSleigh.tsx
- [X] T037 [US3] Document the present drop and `santa={{ clickable }}` in README.md

---

## Phase 7: User Story 4 - Christmas countdown (P2) → 0.7.0

**Goal**: An optional badge "🎄 16 days to Christmas" that becomes "Merry Christmas!" on 24–26 Dec and can be dismissed.

**Independent Test**: With the date set to 9 Dec it reads 16 days; on 25 Dec it reads Merry Christmas; ✕ hides it.

### Tests for User Story 4 ⚠️

- [X] T038 [P] [US4] Test `daysUntilChristmas` and `countdownText` across 1 Dec, 23 Dec, 24–26 Dec, 27 Dec (rolls to next year), 31 Dec, and a DST date, using local calendar dates (data-model.md Countdown.today, Countdown.daysLeft, Countdown.mode, Countdown.texts) in tests/countdown.test.ts
- [X] T039 [P] [US4] Test the `<Countdown />` render: text, custom texts with `{n}`, ✕ dismiss held in memory only (data-model.md Countdown.dismissed), the `position` prop, a refresh at local midnight with fake timers, and `<LetItSnow countdown />` in tests/countdown-component.test.tsx

### Implementation for User Story 4

- [X] T040 [US4] Implement `daysUntilChristmas(date)` and `countdownText(date, texts?)` in src/react/christmasDate.ts
- [X] T041 [US4] Implement the `<Countdown />` badge (small glass pill matching SnowMenu, ✕ button, `aria-live="polite"`, hidden under 480 px unless `showOnMobile`) in src/react/Countdown.tsx
- [X] T042 [US4] Add the `countdown` prop (default false) to src/react/LetItSnow.tsx and export `Countdown`, `daysUntilChristmas` and `countdownText` from src/index.ts
- [X] T043 [US4] Document the countdown in README.md

**Checkpoint**: Release **0.7.0** before 20 Dec.

---

## Phase 8: User Story 6 - New Year fireworks (P3, date-bound) → 0.8.0

**Goal**: On 31 Dec – 1 Jan with `season="new-year"`, fireworks replace snowfall. A click launches one and still reaches the page.

**Independent Test**: With the date set to 31 Dec: bursts every few seconds; clicking a button launches a firework there and the button still works; reduced motion shows none.

### Tests for User Story 6 ⚠️

- [X] T044 [P] [US6] Test the pure fireworks physics: rocket rises to the burst height range, the burst makes 40–70 particles, gravity, drag, life, and the 400-particle cap where excess bursts are skipped (data-model.md Firework.rocket.x, Firework.rocket.y, Firework.rocket.vy, Firework.particles[], Firework.palette) in tests/fireworks.test.ts
- [X] T045 [P] [US6] Test `<Fireworks />` (auto-launch interval, a passive pointerdown that never calls `preventDefault`, reduced motion → nothing, cleanup) and `<LetItSnow season="new-year" />` choosing fireworks over snow on 31 Dec but snow on 30 Dec, in tests/fireworks-component.test.tsx

### Implementation for User Story 6

- [X] T046 [US6] Implement `FireworksEngine` (pool, launch(x?, y?), step, draw with additive glow, start/destroy) per data-model.md Firework.* in src/engine/fireworks.ts
- [X] T047 [US6] Implement the `<Fireworks interval? clickToLaunch? colors? />` canvas component in src/react/Fireworks.tsx
- [X] T048 [US6] Make `<LetItSnow season="new-year">` render Fireworks instead of Snowfall in the new-year window and show a "Happy New Year!" countdown greeting at local midnight, in src/react/LetItSnow.tsx
- [X] T049 [US6] Export `Fireworks` and `FireworksEngine` from src/index.ts, and document fireworks in README.md

**Checkpoint**: Release **0.8.0** by 28 Dec.

---

## Phase 9: User Story 5 - Icicles along the top (P3) → 0.9.0

**Goal**: An optional row of uneven icicles along the top edge, colour-matched to the page.

**Independent Test**: With `icicles` on, light and dark pages each show contrasting icicles; no animation under reduced motion; clicks pass through.

- [X] T050 [P] [US5] Test `<Icicles />`: one icicle per ~28 px (density), lengths stable across re-renders (seeded), `aria-hidden`, `pointer-events: none`, the colour prop overrides auto, reduced motion disables the glint, in tests/icicles.test.tsx
- [X] T051 [US5] Implement `<Icicles density? maxLength? color? />` as one SVG with a gradient from `paletteAtPoints` in src/react/Icicles.tsx
- [X] T052 [US5] Add the `icicles` prop (default false) to src/react/LetItSnow.tsx, export `Icicles` from src/index.ts, and document it in README.md

---

## Phase 10: User Story 7 - Snowman who gets buried (P3) → 0.9.0

**Goal**: A small snowman in a bottom corner, covered by the ground snow and uncovered when it melts.

**Independent Test**: With `snowman` on, after 60 s his lower half is under the snow; Melt uncovers him.

- [X] T053 [P] [US7] Test snowman placement per corner, the size default, hidden under 480 px, and draw order (snowman before the ground pile) via a fake 2D context (data-model.md Snowman.corner, Snowman.height, Snowman.x) in tests/snowman.test.ts
- [X] T054 [US7] Implement the snowman sprite (original drawing: three snowballs, twig arms, scarf, hat) and `snowmanRect(width, height, opts)` in src/engine/snowman.ts
- [X] T055 [US7] Add the `snowman` option to SnowOptions and draw it before `drawPiles` in src/engine/engine.ts and src/engine/types.ts
- [X] T056 [US7] Add the `snowman` prop (default false) to src/react/LetItSnow.tsx and document it in README.md

**Checkpoint**: Release **0.9.0**. After a week with no issues → **1.0.0**.

---

## Phase 11: Polish & Cross-Cutting

- [X] T057 [P] Add all new features (present click, countdown, fireworks toggle, icicles, snowman) to the demo controls in examples/next-demo/app/page.tsx
- [X] T058 [P] Update specs/002-next-features/contracts/public-api.md if any signature changed during implementation
- [X] T059 Run the code-reviewer agent over src/ changes; fix CRITICAL and HIGH findings
- [X] T060 Run every row of specs/002-next-features/quickstart.md in a browser on light and dark pages and on a 390 px viewport
- [X] T061 Confirm `npm run size` stays within budget and coverage is ≥ 80% (CI)

---

## Dependencies & Execution Order

```text
Setup (T001–T003)
  └─ Foundational (T004–T008)
       ├─ US8 safe releases ──┐
       ├─ US2 preview/demo ───┴─► release 0.5.0
       ├─ US1 script tag ─────────► 0.6.0  (benefits from US3–US7 later automatically; same components)
       ├─ US3 present (needs T007) ┐
       ├─ US4 countdown ───────────┴► 0.7.0
       ├─ US6 fireworks (needs T005) ► 0.8.0  ← deadline 28 Dec
       ├─ US5 icicles (needs T008) ─┐
       └─ US7 snowman (needs T007) ─┴► 0.9.0
Polish (T057–T061) after each release as relevant
```

- Every story depends only on the Foundational phase, not on other stories.
- US3, US6 and US7 all edit src/engine/engine.ts, so run their engine tasks one after another.
- src/react/LetItSnow.tsx is edited by US1, US4, US5, US6 and US7: one story at a time.

## Parallel Examples

```text
Foundational:  T004 ‖ T006 ‖ T008
US8:           T009 then T010; T011 ‖ T013 (different workflow files)
US1 tests:     T020 ‖ T021 ‖ T022, then T023 → T024 → T026; T028 alongside
US3 tests:     T030 ‖ T031 ‖ T032
US4 + US3:     whole US4 phase can run alongside US3 except T042 (LetItSnow.tsx)
US5 ‖ US7:     T050 ‖ T053, T051 ‖ T054
```

## Implementation Strategy

1. **MVP = 0.5.0** (Setup + Foundational + US8 + US2): no new visuals, but safe releases and a page that sells the package. Ship today.
2. **0.6.0** (US1): widest reach. Validate on a plain HTML page and one WordPress test site.
3. **0.7.0** (US3 + US4) before 20 Dec, **0.8.0** (US6) before 28 Dec: seasonal deadlines.
4. **0.9.0** (US5 + US7), then **1.0.0** once stable.
5. Each release: the tests written first fail, then pass; CI green; quickstart rows for that release checked; tag pushed.

## Owner Actions (cannot be automated)

- Not run (need NPM_TOKEN): quickstart rows "PR with failing test turns red" and "push tag publishes". CI on main runs green; release.yml validated as YAML only.
- Status 2026-12-09: README "Live demo" link and package.json `homepage` still point to GitHub; swap in the Vercel URL after deploying.

- Add the `NPM_TOKEN` repository secret (npm → Access Tokens → Granular, publish rights for react-let-it-snow) before T013 is used.
- Deploy examples/next-demo on Vercel and paste the URL into README.md and package.json `homepage` (T018/T019).
