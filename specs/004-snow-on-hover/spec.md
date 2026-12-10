# Feature Specification: Snow on Hover

**Feature Branch**: `004-snow-on-hover`
**Created**: 2026-12-10
**Status**: Implemented
**Input**: AGENTS.md backlog: "a snow-on-hover mode for buttons"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Buttons shake off snow when hovered (Priority: P1)

A site owner marks a few buttons (e.g. "Buy", "Sign up") with `data-snow-hover`. When a visitor's
cursor enters one, a small burst of snow puffs up from its top edge and falls back down with the
rest of the snow. The button itself works exactly as before.

**Independent Test**: Hover a marked button; about a dozen extra flakes appear just above it and fall.

**Acceptance Scenarios**:

1. **Given** a button with `data-snow-hover`, **When** the cursor enters it, **Then** a small burst of flakes rises from its top edge and falls.
2. **Given** the cursor moves between the button's children, **When** it stays inside the button, **Then** no new burst.
3. **Given** the cursor leaves and re-enters, **When** it re-enters, **Then** another burst.
4. **Given** no element has the attribute, **Then** nothing changes (default is calm).
5. **Given** snow is paused, melting, or `interactive` is false, **Then** no burst.
6. **Given** `hoverSelector=".cta"` (or `data-hover-selector` on the script tag), **Then** elements matching it burst instead; `""` turns the feature off.

### Edge Cases

- Rapid in/out hovering never exceeds the existing cap on kicked-up flakes.
- Clicks, focus and keyboard use of the element are untouched (snow canvas keeps `pointer-events: none`).
- Under `prefers-reduced-motion` the snow doesn't run, so nothing bursts.

## Requirements *(mandatory)*

- **FR-001**: New option `hoverSelector`, default `"[data-snow-hover]"`; `""` disables.
- **FR-002**: Entering a matching element (from outside it) adds a burst of kicked-up flakes along its top edge.
- **FR-003**: Bursts count toward the existing kicked-up-flake cap.
- **FR-004**: No burst while paused, melting, or with `interactive: false`.
- **FR-005**: Script tag accepts `data-hover-selector`.
- **FR-006**: No change to any default visible behaviour.

## Success Criteria *(mandatory)*

- **SC-001**: Turning it on for a button takes one attribute.
- **SC-002**: The burst is visible on a light and a dark page (manual check).
- **SC-003**: Bundle stays within existing size budgets.

## Assumptions

- Burst size is fixed (14 flakes); no per-element tuning until asked.
- Bursts use the current theme/colour, like all flakes.
