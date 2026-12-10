# Feature Specification: Theme Presets

**Feature Branch**: `003-theme-presets`
**Created**: 2026-12-10
**Status**: Draft
**Input**: AGENTS.md backlog: "theme presets (e.g. 'candy cane', 'icy')"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Pick a snow theme by name (Priority: P1)

A site owner wants snow that matches their brand or mood without picking hex colours. They set one
option (a React prop or a `data-theme` attribute on the script tag) to a named preset and the
falling flakes and the piled snow change to that look.

**Why this priority**: It is the whole feature.

**Independent Test**: Render with each preset; flakes are drawn in that preset's colours and piles
in its pile colour, on both a light and a dark page.

**Acceptance Scenarios**:

1. **Given** `theme="candy-cane"`, **When** snow falls, **Then** flakes are a mix of the preset's colours (red and pink) and piles use its pile colour.
2. **Given** no theme, **When** snow falls, **Then** it looks exactly as today (automatic white/icy-blue).
3. **Given** a theme and an explicit `color`, **When** snow falls, **Then** `color` wins.
4. **Given** the snow is running, **When** the theme changes, **Then** the new colours appear without a restart.
5. **Given** the script tag has `data-theme="gold"`, **When** the page loads, **Then** gold snow falls; an unknown name is ignored.

### Edge Cases

- Unknown theme name from the script tag → ignored (default look).
- A flake keeps its colour for its whole life (no flicker as flakes are added or removed).
- Under `prefers-reduced-motion` nothing renders, so themes change nothing there.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Offer the presets `icy`, `candy-cane` and `gold`, plus `auto` (default, today's behaviour).
- **FR-002**: A preset sets the flake colours (one or more, mixed evenly), the pile colour and the pile shadow.
- **FR-003**: Each preset stays visible on both light and dark pages.
- **FR-004**: An explicit `color` overrides the theme.
- **FR-005**: The theme can change while the snow is running.
- **FR-006**: The script tag accepts `data-theme`; invalid values are ignored.
- **FR-007**: The default look is unchanged (no breaking change).

### Key Entities

- **Theme**: name → flake colours, pile colour, pile shadow.

## Success Criteria *(mandatory)*

- **SC-001**: Switching to a preset takes one option and no colour values.
- **SC-002**: Every preset is visibly distinct from the background on a white and a near-black page (manual check).
- **SC-003**: Bundle stays within existing size budgets.

## Assumptions

- Themes affect the snow only (flakes and piles). Icicles, lights and fireworks keep their own colour options. Extend later if asked.
- Three presets are enough to start; more can be added as MINOR releases.
- No theme switcher in the ❄ menu (keeps the menu calm).
