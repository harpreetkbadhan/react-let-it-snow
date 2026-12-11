# Feature Specification: Snow Excavator

**Feature Branch**: `008-snow-excavator`

**Created**: 2026-12-11

**Status**: Draft

**Input**: User description: "Excavator with a bucket that clears piled snow. Off by default. When the snow along the bottom edge of the page gets deep (about 70% of its max height on average), a small excavator drives in from one side along the bottom edge, lowers its bucket, scoops snow (really lowering the pile heights where the bucket digs), lifts the full bucket and drives off the other side carrying the snow. It only appears when the snow is deep, not on a timer, and at most once per clearing; it must never appear under prefers-reduced-motion. Clicking the excavator makes it wave its bucket (like clicking Santa drops a present); apart from the drawn machine nothing takes clicks, decorations stay aria-hidden. Drawn on the canvas inside the engine (like the snowman) because it must read and change pile heights every frame. Turned on with a `digger` prop on LetItSnow, `data-digger` on the script tag, an on/off switch in the ❄ menu, and a question in `npx react-let-it-snow init`. Must fit the bundle size budgets (index ≤ 20 kB, CDN ≤ 25 kB gzipped), zero runtime dependencies, calm by default, adding the option is a MINOR semver change, README updated, verified on a light and a dark page."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - An excavator clears the deep snow (Priority: P1)

A site owner turns on the excavator with one option. Visitors who stay on the page see snow build up
along the bottom edge. When it gets deep, a small yellow excavator drives in from one side along the
bottom edge. It stops at the few spots where the snow is deepest. At each one it lowers its bucket,
scoops and lifts, and the snow really disappears there. With a heaped bucket, it drives off the other side. Then the snow starts building up again. The excavator
comes back only once fresh snow has built it up again.

**Why this priority**: this is the feature. Everything else (clicking, the menu switch, the CLI
question) only adds to it.

**Independent Test**: turn the option on, let the bottom snow fill up (or call `dig()`, see Story 3),
and watch one trip. The snow where the excavator dug is visibly lower afterwards, and the excavator
does not come back right away.

**Acceptance Scenarios**:

1. **Given** the excavator is on and the bottom snow is shallow, **When** time passes but the average depth stays below the threshold, **Then** no excavator appears.
2. **Given** the excavator is on, **When** the average depth of the bottom snow reaches about 70% of its maximum, **Then** an excavator drives in from the left or the right edge along the bottom of the page.
3. **Given** a trip has started, **When** the excavator reaches one of the deepest spots, **Then** it stops, lowers its bucket, scoops and lifts. The snow there is left as a visible dug patch, and the heap in the bucket grows.
4. **Given** a 1440 px wide window, **When** one trip ends, **Then** the excavator has stopped to dig 3 or 4 times. A narrower window gets fewer stops, but never fewer than 2.
5. **Given** the excavator has finished, **When** it reaches the far edge, **Then** it drives out of view with its bucket raised, and nothing of it stays on the page.
6. **Given** a trip has just ended, **When** the snow is still deep, **Then** no new trip starts until as much fresh snow has fallen on the bottom edge as first called the excavator, and the average depth is at the threshold. So it comes back about as often as it first came, never on a timer.
7. **Given** the option is off (the default), **Then** no excavator ever appears and the snow behaves exactly as in 0.7.0.

---

### User Story 2 - Clicking the excavator makes it wave (Priority: P2)

A visitor notices the excavator and clicks it. It stops for a moment and waves its bucket up and
down, then carries on. This is the same kind of small reward as clicking Santa to drop a present.

**Why this priority**: it is the delight that makes people notice the excavator. Story 1 works fine
without it.

**Independent Test**: start a trip, click the machine's body, and see one bucket wave. Then click
just outside its shape and see the page under it get the click instead.

**Acceptance Scenarios**:

1. **Given** the excavator is on screen, **When** a visitor clicks its drawn shape, **Then** it pauses for about a second, waves its bucket, and carries on with its trip.
2. **Given** it is already waving, **When** the visitor clicks again, **Then** the wave starts again but never adds up into a longer stop.
3. **Given** the excavator is on screen, **When** a visitor clicks right next to it, outside the drawn machine, **Then** the click reaches the page as if the excavator were not there.
4. **Given** no excavator is on screen, **Then** nothing on the page takes clicks for it.

---

### User Story 3 - Turning it on in every place the other extras live (Priority: P2)

A site owner can turn the excavator on the same way as the snowman or icicles: a `digger` prop on
`<LetItSnow />`, `data-digger` on the script tag, or by answering "yes" in
`npx react-let-it-snow init`. Visitors see an "Excavator" on/off switch in the ❄ menu, like the
other extras. Developers can also send it out on demand with a `dig()` control, which helps when
testing, and on demo pages where nobody waits minutes for snow to pile up.

**Why this priority**: without these switches only React users could turn it on. They follow
patterns that already exist, so they add little risk.

**Independent Test**: turn the excavator on in each of the three ways in a fresh project, and check
the menu switch and `dig()` on a demo page.

**Acceptance Scenarios**:

1. **Given** `<LetItSnow digger />`, **Then** the excavator is on.
2. **Given** a script tag with `data-digger` (or `data-digger="true"`), **Then** the excavator is on. `data-digger="false"` leaves it off.
3. **Given** `npx react-let-it-snow init`, **When** the developer answers yes to the excavator question, **Then** the generated tag turns it on, and the summary at the end says so. `init --yes` leaves it off.
4. **Given** the ❄ menu, **When** a visitor flips the Excavator switch, **Then** it turns on or off for that visitor, whatever the site set.
5. **Given** the excavator is on, **When** `dig()` is called while no trip is running, **Then** a trip starts right away, even if the snow is shallow. During a trip, `dig()` does nothing.
6. **Given** the excavator is off, **When** `dig()` is called, **Then** nothing happens.

---

### Edge Cases

- **Reduced motion**: when a visitor asks for reduced motion, the snow does not run, so the excavator never appears, `dig()` included.
- **Ground snow turned off** (`ground: false`): there is no bottom snow to clear. The excavator never comes, and the menu does not show its switch.
- **Narrow screens**: below 480 px wide (the same limit as the snowman) the excavator does not appear. If the window shrinks below that during a trip, the excavator disappears at once.
- **Paused**: the excavator stops where it is and continues when the snow resumes.
- **Melting**: no new trip starts while the snow melts. A trip already running carries on and finishes.
- **Restart**: the snow restarts empty and any excavator on screen disappears.
- **Turned off mid-trip** (prop or menu switch): the excavator disappears at once. Snow it already dug stays dug.
- **Hidden tab**: when the visitor comes back, the excavator continues where it was and does not jump across the screen.
- **Snowman**: the excavator drives in front of the snowman and digs the snow around him like anywhere else, which can uncover him.
- **Presents**: a present resting on the snow sinks to the new, lower surface when the excavator digs under it. Presents are never scooped up or thrown.
- **Cursor**: brushing piled snow with the cursor still clears it as before. The cursor does not push the excavator.
- **Resizing**: the excavator stays on the bottom edge and keeps going in the same direction.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The package MUST offer a `digger` option, off by default. Turning it on MUST change nothing else about the snow.
- **FR-002**: When the excavator is on, a trip MUST start when the average depth of the visible bottom snow reaches about 70% of its maximum depth, and only then (never on a timer).
- **FR-003**: After a trip, the next trip MUST wait until as much fresh snow has fallen on the bottom edge as the threshold represents (70% of the maximum depth across the whole width), and the average depth is at the threshold again ("at most once per clearing"). With no snowfall, the excavator MUST NOT come back. Changed during implementation (2026-12-11): the first wording, "fallen below the threshold and reached it again", brought the excavator straight back after the first trip, and never back once the snow had settled near its maximum.
- **FR-004**: On a trip, the excavator MUST enter from the left or right edge, chosen at random, drive along the bottom edge, and leave by the opposite edge.
- **FR-005**: On each trip, the excavator MUST stop to dig at the deepest spots of the bottom snow, chosen when the trip starts and spread out along the way: 3–4 stops on a 1440 px wide window, fewer on narrower windows, at least 2. At each stop it MUST lower its bucket, scoop and lift. Each scoop MUST lower the snow over a patch a few bucket-widths wide, to about 20% of the maximum depth, with sloped edges. The bucket MUST show a heap that grows with each scoop.
- **FR-006**: One trip MUST take no more than about 20 seconds on a 1440 px wide window and move at a calm, even speed.
- **FR-007**: The excavator MUST be small: about 48 px tall, clearly taller than the deepest bottom snow but never covering more than the bottom strip of the page.
- **FR-008**: The excavator MUST be easy to see on both light and dark pages, whatever snow colour or theme is used.
- **FR-009**: Clicking the drawn shape of the excavator MUST make it pause for about one second and wave its bucket. Repeated clicks MUST restart the wave, not lengthen it.
- **FR-010**: Only the drawn shape of the excavator MAY take clicks, and only while it is on screen. Clicks anywhere else, including inside its bounding box but outside the shape, MUST reach the page. The excavator MUST stay hidden from screen readers and MUST NOT take keyboard focus.
- **FR-011**: The excavator MUST NOT appear under reduced motion, without ground snow, or on windows narrower than 480 px.
- **FR-012**: The excavator MUST follow the snow's own state: it stops while paused, starts no new trip while melting, and disappears on restart or when turned off.
- **FR-013**: The script tag MUST accept `data-digger` (present or `"true"` turns it on, `"false"` leaves it off).
- **FR-014**: The ❄ menu MUST show an "Excavator" on/off switch next to the other extras, which a visitor can flip whatever the site set. It MUST NOT show when ground snow is off.
- **FR-015**: `npx react-let-it-snow init` MUST ask whether to add the excavator (default no), add it to the generated tag when the answer is yes, and list it in the summary. `init --yes` MUST leave it off.
- **FR-016**: The public controls MUST gain `dig()`: it starts a trip at once when the excavator is on and no trip is running, and does nothing otherwise.
- **FR-017**: The README MUST document the option, the script-tag attribute, the menu switch and `dig()` in the same change.
- **FR-018**: The package MUST stay within its size budgets (minified and gzipped) and keep zero runtime dependencies. The script-tag build was already within about 450 bytes of its 25 kB budget in 0.7.0, and the excavator turned out to add about 3.2 kB to each build. So the budgets are raised in the same change, with the reason recorded: React build 20 → 23 kB, script-tag build 25 → 30 kB (owner's decisions, 2026-12-11).

### Key Entities

- **Excavator trip**: one pass of the machine across the page. It has a direction (left-to-right or right-to-left), a position along the bottom edge, a stage (driving in, digging, carrying, driving out, waving) and how much snow the bucket holds.
- **Bottom snow**: the snow piled along the bottom edge, already part of the package. It has a depth at each point and a maximum depth. The excavator reads its average depth to decide when to come, and lowers it where it digs.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A site owner turns the excavator on with one option or one attribute, without other setup.
- **SC-002**: After every trip, each spot where the excavator dug is visibly lower than the snow beside it. After the first trip on a page, the average depth is also below the threshold.
- **SC-003**: On a page left open with the excavator on, at most one trip runs at a time. With default snow, the gap between trips is about as long as the snow first took to reach the threshold (about 1.5 min at 800 px, 4 min at 1440 px, 6.5 min at 1920 px wide).
- **SC-004**: With the option off, nothing that visitors see changes compared with 0.7.0, apart from the new Excavator switch in the ❄ menu (FR-014).
- **SC-005**: The excavator is clearly visible on a light page and on a dark page (checked by eye in a real browser).
- **SC-006**: The snow stays as smooth during a trip as without one on a mid-range laptop and phone (no visible stutter).
- **SC-007**: Both builds stay within their raised size budgets: 23 kB for the React build and 30 kB for the script-tag build.
- **SC-008**: Every new behaviour (trigger, re-arming, digging, clicking, menu switch, script attribute, CLI question, `dig()`) has an automated test.

## Assumptions

- The excavator has a classic look: a yellow body, dark tracks, an arm with a bucket. It is an original drawing, not copied from any brand of machine.
- The threshold is "about 70%" of the bottom snow's maximum depth (22 px by default, so about 15 px), measured over the visible bottom edge. The exact figure can be tuned during planning.
- Snow the excavator carries off simply leaves with it. It is not dumped anywhere on the page.
- `digger` is an on/off option for now. Settings such as size or direction can come later as a MINOR change.
- The menu switch follows the same rules as the other extras' switches (spec 006): a visitor's choice applies only on that visit.
- The excavator is drawn on the same canvas as the snow and the snowman, so it needs no new elements per frame. The one exception is the small click target that follows its shape, which the plan decides.
- The owner's "only Santa may take clicks" rule is widened, for this opt-in extra only, to "only Santa's and the excavator's drawn shapes may take clicks".
- How long the snow takes to reach the threshold with default settings has not been measured yet. The plan checks it, so the excavator does not come too often or almost never.
