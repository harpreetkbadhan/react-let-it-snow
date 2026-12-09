# Feature Specification: Christmas Snow Effect Package

**Feature Branch**: `001-snow-effect-package`

**Created**: 2026-12-09

**Status**: Draft

**Input**: User description: "Create this snow type and Christmas theme for Next.js / React.js. Make an npm package, make it public, so I can make it live and other people can also use it." Reference screenshot: snow falling over a dark site, snow piled on top of cards and along the bottom edge, Pause and Restart buttons, and a bar with Gust of wind, More snow, Flake style and Melt the snow.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Add falling snow to a site (Priority: P1)

A site owner installs the package, adds one snow component to their page or root layout, and
visitors see soft snow falling over the whole page. The site still works exactly as before:
every link, button and form can be clicked, and scrolling is unchanged.

**Why this priority**: This is the product. Without it nothing else matters.

**Independent Test**: In a fresh React or Next.js app, install the package, add the component,
load the page: snow falls, and every control on the page still responds to clicks.

**Acceptance Scenarios**:

1. **Given** a site with the package installed, **When** the owner adds the snow component with no settings, **Then** visitors see snow falling across the whole window.
2. **Given** snow is falling, **When** a visitor clicks a button under the snow, **Then** the button responds as if the snow were not there.
3. **Given** a visitor's device asks for reduced motion, **When** they open the page, **Then** no snow animates.
4. **Given** the site renders pages on the server, **When** a page is rendered, **Then** rendering succeeds and snow starts once the page is in the browser.

---

### User Story 2 - Snow piles up on the page (Priority: P2)

The site owner marks some elements (cards, headers, the footer) and snow gradually builds up on
their top edges, with rounded ends, plus along the bottom of the window — as in the screenshot.
When the page scrolls, the piled snow stays on its element.

**Why this priority**: This is what makes the effect feel special rather than generic.

**Independent Test**: Mark two cards, wait 20 seconds: a visible ridge of snow sits on top of each
card and along the bottom edge; scrolling moves the card's snow with the card.

**Acceptance Scenarios**:

1. **Given** an element is marked for snow, **When** snow has fallen for 20 seconds, **Then** a visible layer of snow sits on its top edge, thinner at the ends.
2. **Given** snow has piled up, **When** the page scrolls, **Then** each pile stays attached to its element.
3. **Given** a pile has reached its maximum depth, **When** more snow lands, **Then** it does not grow further.
4. **Given** ground snow is turned off, **When** snow falls, **Then** nothing piles along the bottom edge.

---

### User Story 3 - Visitors play with the snow (Priority: P3)

The site shows buttons (ready-made, or the owner's own) that let visitors pause and resume,
restart, send a gust of wind, add more snow, change the flake style, and melt the snow away.

**Why this priority**: Matches the screenshot and makes the effect memorable, but snow without
controls is already useful.

**Independent Test**: Render the ready-made control bar; each button visibly changes the snow.

**Acceptance Scenarios**:

1. **Given** snow is falling, **When** the visitor presses Pause, **Then** all snow freezes and the button reads Resume; pressing it again continues.
2. **Given** snow is falling, **When** the visitor presses Gust of wind, **Then** flakes sweep sideways for a moment and then settle back.
3. **Given** snow is falling, **When** the visitor presses More snow, **Then** visibly more flakes fall, up to a ceiling.
4. **Given** snow is falling, **When** the visitor presses Flake style, **Then** flakes change shape (soft dot → crystal → sparkle → back).
5. **Given** snow has piled up, **When** the visitor presses Melt the snow, **Then** flakes fade out and the piles shrink to nothing within a few seconds.
6. **Given** snow has melted, **When** the visitor presses Restart, **Then** fresh snow falls with no piles.
7. **Given** an owner builds their own buttons, **When** they call the same actions from their code, **Then** the snow behaves the same.

---

### User Story 4 - Snow inside one section and Christmas lights (Priority: P4)

The owner can confine snow to a single section (for example a hero banner or a preview window,
as in the screenshot) instead of the whole window, and can add a string of twinkling Christmas
lights along the top of the page.

**Why this priority**: Nice extras for the Christmas theme; not needed for the core effect.

**Independent Test**: Place the snow inside one box: flakes and ground snow stay within that box.
Add the lights: a row of coloured bulbs twinkles along the top and does not block clicks.

**Acceptance Scenarios**:

1. **Given** snow is confined to a section, **When** it falls, **Then** no flakes appear outside that section and ground snow sits on the section's bottom edge.
2. **Given** the lights are added, **When** the page loads, **Then** coloured bulbs twinkle along the top and clicks pass through them.

---

### User Story 5 - Publish and share (Priority: P5)

The owner publishes the package publicly so anyone can install it by name, and deploys a live
demo page that shows every feature, linked from the package's documentation.

**Why this priority**: Required to "make it live" and let others use it, but only once the
features exist.

**Independent Test**: From a clean machine, install the package by name into a new app and follow
the README; it works on the first try. The demo URL loads and every button works.

**Acceptance Scenarios**:

1. **Given** the package is published, **When** someone installs it by name, **Then** it installs with no extra dependencies besides React.
2. **Given** the README, **When** a developer follows the quick start, **Then** snow appears with no other steps.

### User Story 6 - Play with the snow using the cursor (Priority: P3)

*Added 2026-12-09 at the owner's request: "when I move the cursor the snow moves; when there's a lot of snow I can clear it."*

Visitors moving their mouse (or finger) through the snow see flakes swirl away from the cursor
and get carried along with its movement. Brushing the cursor across piled-up snow clears a path
through it and throws a small puff of snow into the air.

**Why this priority**: Turns the effect into something people play with; matches the other
visitor interactions.

**Independent Test**: Let snow pile on a card, then sweep the cursor along its top edge: the snow
under the path disappears and a puff rises. Hold the cursor still in falling snow: flakes avoid it.

**Acceptance Scenarios**:

1. **Given** snow is falling, **When** the visitor holds the cursor still, **Then** nearby flakes drift around it, leaving a clear space.
2. **Given** snow is falling, **When** the visitor moves the cursor quickly, **Then** nearby flakes are flung in that direction and then settle back to normal.
3. **Given** snow has piled on an element or the ground, **When** the visitor moves the cursor across it, **Then** the snow under the path is cleared and some of it puffs up into the air.
4. **Given** the cursor rests on piled snow without moving, **When** time passes, **Then** the snow is not cleared.
5. **Given** the developer turns interaction off, **When** the visitor moves the cursor, **Then** the snow ignores it.
6. **Given** the visitor sweeps a lot of snow, **When** puffs fly up, **Then** normal snowfall continues everywhere else at the same density.

---

### User Story 7 - One-step setup (Priority: P2)

*Added 2026-12-09: "is there no easy setup? can we make it more easy"*

A site owner adds the whole Christmas theme with a single command, or a single line, and no
other decisions. The snow is visible on light and dark sites alike.

**Independent Test**: In a fresh Next.js app, run the one setup command, start the site: snow,
lights and controls appear, visible on the default white page. The remove command restores the
original file exactly.

**Acceptance Scenarios**:

1. **Given** a Next.js app (either router), **When** the owner runs the setup command in its folder, **Then** the package is installed with the app's own package manager and the theme is added to the root layout.
2. **Given** the theme is already added, **When** the command runs again, **Then** nothing is duplicated.
3. **Given** the layout can't be edited automatically, **When** the command runs, **Then** nothing is changed and manual instructions are shown.
4. **Given** the remove command, **When** it runs, **Then** the layout is restored to exactly what it was.
5. **Given** a white page, **When** snow falls, **Then** it is clearly visible (coloured to contrast with the background).
6. **Given** `season="december"`, **When** the site is visited in July, **Then** nothing is shown.

---

### Edge Cases

- The window or section is resized: snow fills the new size; piled snow stretches to the new element width.
- A marked element appears later, is hidden, or is scrolled off-screen: it gains a pile when visible; hidden/off-screen elements get no snow.
- The browser tab is hidden and shown again: the snow resumes smoothly, with no burst or jump.
- More snow is pressed many times: the flake count stops at a ceiling to protect performance.
- Melt is pressed while paused: melting starts.
- Controls are used before the snow has started: they do nothing and do not crash.
- Two snow components on one page: each runs independently.
- The component is removed from the page: the animation stops and nothing keeps running.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Developers MUST be able to add falling snow by placing a single component, with no other setup.
- **FR-002**: The snow MUST NOT intercept pointer input, focus, or text selection, and MUST be hidden from assistive technology.
- **FR-003**: The snow MUST NOT animate when the visitor's device requests reduced motion, unless the developer explicitly opts out.
- **FR-004**: Pages that render on the server MUST render without errors; the snow starts in the browser.
- **FR-005**: Developers MUST be able to set flake count, colour, size range, speed range, steady wind and flake style.
- **FR-006**: Developers MUST be able to mark elements on which snow accumulates; snow MUST also accumulate along the bottom edge unless turned off.
- **FR-007**: Accumulated snow MUST have a maximum depth, be thinner at the ends of an element, and stay attached to its element when the page scrolls or resizes.
- **FR-008**: The system MUST provide actions: pause, resume, toggle, restart, gust of wind, more snow, set flake style, next flake style, and melt.
- **FR-009**: The system MUST provide a ready-made control bar with the six buttons from the screenshot, whose labels and buttons can be customised.
- **FR-010**: Any component on the page MUST be able to read the current snow state (paused, melting, flake style, flake count) and trigger the actions.
- **FR-011**: Developers MUST be able to confine snow to a single section instead of the whole window.
- **FR-012**: The system MUST provide optional twinkling Christmas lights that do not block input and respect reduced motion.
- **FR-013**: The animation MUST stop consuming resources when paused, when the snow has fully melted, and when removed from the page.
- **FR-014**: The package MUST be publicly installable by name and documented with a quick start, every option, and the demo link.
- **FR-016**: Flakes MUST be pushed away from the cursor and carried along with its movement, within a configurable distance.
- **FR-017**: Moving the cursor across piled snow MUST clear the snow under its path (configurable width) and throw some of it into the air; a resting cursor MUST NOT clear snow.
- **FR-018**: Cursor interaction MUST be on by default, MUST be possible to turn off, and MUST NOT reduce the normal snowfall density.
- **FR-015**: A live demo page MUST reproduce the screenshot: a mock site with cards that collect snow, Pause/Restart, and the four-button bar.

### Key Entities

- **Flake**: one falling particle: position, size, fall speed, sway, opacity, rotation.
- **Pile**: accumulated snow on one element's top edge (or the bottom edge): position, width, depth along its length, maximum depth.
- **Snow settings**: the developer's chosen options (count, colour, sizes, speeds, wind, style, pile options).
- **Snow state**: what visitors can observe and change: paused, melting, flake style, flake count.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A developer new to the package gets snow on their site in under 2 minutes using only the README.
- **SC-002**: With default settings the page stays visibly smooth (no stutter) on a mid-range laptop and a mid-range phone.
- **SC-003**: 100% of clickable elements under the snow remain clickable.
- **SC-004**: Each of the six control buttons produces a visible change within half a second.
- **SC-005**: After Melt, all snow is gone within 5 seconds and no work continues in the background.
- **SC-006**: Automated tests cover at least 80% of the package's code, including every control action.
- **SC-007**: The installed package adds no dependencies beyond React and stays under 15 kB gzipped.

## Assumptions

- Audience: developers with React 17+ sites, including Next.js App Router and Pages Router.
- "Make it public" means a free, MIT-licensed package on the public npm registry; the owner publishes it from their own npm account.
- "Make it live" means a demo site deployed by the owner (for example on Vercel) from the included demo app.
- The Christmas theme is the snow itself plus optional lights; no music, santa graphics or third-party artwork.
- Older browsers without canvas support are out of scope.
- Package name `react-let-it-snow` (free on npm as of 2026-12-09).
