# Feature Specification: Next Features (0.5 → 1.0)

**Feature Branch**: `002-next-features`

**Created**: 2026-12-09

**Status**: Draft

**Input**: User description: "make a plan what more features we can add" — building on the shipped
`react-let-it-snow` 0.4.0 (snow, piles, cursor sweep, controls menu, Santa's sleigh, one-command setup).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Snow on any website with one script tag (Priority: P1)

An owner of a site that isn't built with React (WordPress, Shopify, Webflow, plain HTML) pastes one
line into their page and gets the same snow, Santa and controls.

**Why this priority**: Most websites aren't React apps; this multiplies who can use the product.

**Independent Test**: Add the one line to a blank HTML file and open it: snow falls, Santa flies, the
❄ button works. Settings given on the tag (count, season, no Santa) take effect.

**Acceptance Scenarios**:

1. **Given** a plain HTML page, **When** the owner adds the script line, **Then** snow, Santa and the ❄ menu appear with the same defaults as `<LetItSnow />`.
2. **Given** settings written on the script tag (e.g. fewer flakes, December only, no Santa), **When** the page loads, **Then** those settings apply.
3. **Given** the page also uses React, **When** both are present, **Then** only one snow layer runs.
4. **Given** the owner wants to stop it from their own code, **When** they call the published stop action, **Then** everything is removed.

---

### User Story 2 - See it before installing (Priority: P1)

A developer browsing npm or GitHub sees a moving preview and can open a live demo, so they know what
they'll get before installing.

**Why this priority**: The first impression decides whether anyone tries it; costs little.

**Independent Test**: The npm page and the GitHub README both show an animated preview and a working
"Live demo" link.

**Acceptance Scenarios**:

1. **Given** the README, **When** it is viewed on GitHub or npm, **Then** an animated preview shows snow piling, the cursor sweep and Santa.
2. **Given** the live demo link, **When** opened, **Then** the demo loads and every control works.
3. **Given** the demo, **When** viewed, **Then** it offers the copy-paste setup command and script line.

---

### User Story 3 - Click Santa for a present (Priority: P2)

A visitor who clicks or taps Santa's sleigh sees a wrapped present drop out, fall, and land in the snow
at the bottom of the screen.

**Why this priority**: A memorable, shareable moment; builds directly on the sleigh.

**Independent Test**: Click the passing sleigh: a present falls from that point and rests on the ground
snow, then fades after a while.

**Acceptance Scenarios**:

1. **Given** the sleigh is flying, **When** the visitor clicks or taps it, **Then** a present drops from the sleigh's position.
2. **Given** a present is falling, **When** it reaches the ground snow, **Then** it stops on the snow surface and fades out after about 8 seconds.
3. **Given** many clicks, **When** presents pile up, **Then** at most 10 are visible at once.
4. **Given** the sleigh is not under the pointer, **When** the visitor clicks the page, **Then** the click reaches the page as normal (the sleigh never blocks anything else).
5. **Given** a keyboard user, **When** they use the page, **Then** the sleigh is not a focus stop (it stays decorative).

---

### User Story 4 - Christmas countdown (Priority: P2)

The owner can show a small, unobtrusive badge: "🎄 16 days to Christmas", which changes to
"Merry Christmas!" on the 24th–26th.

**Why this priority**: Cheap, festive, useful context; fits tool-style sites.

**Independent Test**: Turn the countdown on and set the date to 9 December: the badge reads 16 days; on
25 December it reads Merry Christmas.

**Acceptance Scenarios**:

1. **Given** the countdown is on, **When** the page loads before 24 December, **Then** it shows the whole days remaining until 25 December in the visitor's local time.
2. **Given** 24–26 December, **When** the page loads, **Then** it shows a greeting instead.
3. **Given** the owner wants their own words or language, **When** they pass their own text, **Then** it is used.
4. **Given** the badge is visible, **When** the visitor dismisses it, **Then** it stays hidden for that visit.

---

### User Story 5 - Icicles along the top (Priority: P3)

The owner can hang a row of icicles along the top edge of the window as a quieter alternative to lights.

**Why this priority**: Visual variety; the owner removed the lights and may want a calmer edge decoration.

**Independent Test**: Turn icicles on: a row of uneven icicles hangs along the top, matching light or
dark pages, and never blocks clicks.

**Acceptance Scenarios**:

1. **Given** icicles are on, **When** the page loads, **Then** a row of uneven icicles hangs from the top edge.
2. **Given** a light or dark page, **When** icicles show, **Then** their colour contrasts with the page as the snow does.
3. **Given** reduced motion is requested, **When** the page loads, **Then** icicles show without any drip animation.

---

### User Story 6 - New Year fireworks (Priority: P3)

From 31 December to 1 January, the owner can switch the snow to a fireworks show: bursts of colour
rise and pop across the page, with a "Happy New Year" greeting at midnight.

**Why this priority**: Extends the product's season by a week; shareable.

**Independent Test**: Set the date to 31 December with the new-year season: fireworks burst periodically;
clicking anywhere launches one at that spot.

**Acceptance Scenarios**:

1. **Given** the new-year season and the date is 31 Dec–1 Jan, **When** the page loads, **Then** fireworks burst every few seconds instead of snow falling.
2. **Given** fireworks mode, **When** the visitor clicks empty space, **Then** a firework bursts there, and the click still reaches the page.
3. **Given** reduced motion, **When** the page loads, **Then** no fireworks run.

---

### User Story 7 - Snowman who gets buried (Priority: P3)

A small snowman stands in a bottom corner; as ground snow piles up he is slowly buried, and melting
the snow uncovers him.

**Why this priority**: Charming, ties into the existing pile mechanic; lowest necessity.

**Independent Test**: Turn the snowman on, wait 60 seconds: the ground snow covers his lower half; Melt
uncovers him.

**Acceptance Scenarios**:

1. **Given** the snowman is on, **When** ground snow deepens, **Then** the snow covers him from the bottom up.
2. **Given** he is partly buried, **When** the snow melts or restarts, **Then** he is uncovered.

---

### User Story 8 - Safe, automatic releases (Priority: P2)

The maintainer releases a new version by pushing a version tag; checks run automatically and the
package is published only if everything passes. Contributors' changes are checked before merging.

**Why this priority**: Today's manual publish caused confusion (processing delays, "version already
published"); automation prevents broken or duplicate releases as features grow.

**Independent Test**: Open a change with a failing test: it is blocked. Push a version tag on a passing
commit: the new version appears on npm with a release note, without running publish locally.

**Acceptance Scenarios**:

1. **Given** a proposed change, **When** it is opened, **Then** type checks, tests, build and a size check run and report pass/fail.
2. **Given** the package would exceed its size budget, **When** checks run, **Then** they fail.
3. **Given** a version tag on a passing commit, **When** it is pushed, **Then** the package is published and a release note is created.
4. **Given** the tag's version already exists on npm, **When** pushed, **Then** the release stops with a clear message.

### Edge Cases

- Script tag added twice, or alongside the React component: only one instance runs.
- Countdown viewed across time zones and near midnight: uses the visitor's local date.
- Present clicked while paused or melting: no present while melting; while paused, it appears and waits.
- Fireworks season plus the owner's own snow settings: fireworks replace snowfall only during the new-year window.
- Very small screens: icicles, countdown and snowman scale down or hide below 480 px width.
- All decorations respect reduced motion and never block clicks except the sleigh's own hit area.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The product MUST be usable on any web page with one script line and no build step, with settings configurable on that line.
- **FR-002**: The script version MUST offer the same defaults and controls as the React component, and only one instance may run per page.
- **FR-003**: The README and npm page MUST show an animated preview and a live demo link.
- **FR-004**: Clicking or tapping the sleigh MUST drop a present that falls, rests on the ground snow, and fades; at most 10 at once.
- **FR-005**: The sleigh MUST NOT intercept clicks outside its own drawn area and MUST NOT be keyboard-focusable.
- **FR-006**: The owner MUST be able to show a countdown to 25 December with configurable text, a greeting on 24–26 December, and a dismiss control.
- **FR-007**: The owner MUST be able to show icicles along the top edge, colour-matched to the page.
- **FR-008**: A new-year season MUST replace snowfall with fireworks on 31 Dec–1 Jan, with click-to-launch that never swallows the click.
- **FR-009**: The owner MUST be able to show a snowman that is covered by the ground snow and uncovered when it melts.
- **FR-010**: Every new decoration MUST be off unless the owner turns it on, except the present-on-click, which is part of the sleigh.
- **FR-011**: Every new decoration MUST respect reduced motion and MUST NOT run during server rendering.
- **FR-012**: Changes MUST be automatically checked (types, tests, build, size) before merging; releases MUST publish automatically from a version tag and refuse an existing version.
- **FR-013**: The core package MUST stay within 20 kB gzipped with all decorations; decorations not used SHOULD not be downloaded by sites that don't use them.

### Key Entities

- **Present**: a dropped gift: position, fall speed, colour, landed state, time to fade.
- **Countdown**: target date, current local date, text templates, dismissed flag.
- **Firework**: launch point, burst point, colour, particles with lifetime.
- **Decoration settings**: which extras are on (icicles, countdown, snowman, fireworks season) and their options.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A non-React site owner gets snow on their site in under 1 minute using only the README.
- **SC-002**: Weekly npm downloads double within two weeks of the script-tag release and demo link.
- **SC-003**: 100% of clicks outside the sleigh still reach the page with all decorations on.
- **SC-004**: All decorations together keep the page visibly smooth on a mid-range phone.
- **SC-005**: A release takes one command (push a tag) and zero manual npm steps; no broken version is ever published.
- **SC-006**: Core download stays ≤ 20 kB gzipped; a site using none of the new decorations downloads no more than today + 1 kB.

## Assumptions

- Priorities follow the owner's feedback so far: calm by default, nothing that crowds the page; lights stay off by default.
- The script version is served from a public CDN that mirrors npm (no hosting to run).
- The live demo is hosted on the owner's Vercel account; the GIF is recorded from that demo.
- Countdown uses the Gregorian calendar and 25 December; text is English by default but replaceable.
- Release automation uses the GitHub repository already created; publishing needs an npm token stored as a repository secret by the owner.
- Santa, presents, snowman and fireworks are original drawings.
