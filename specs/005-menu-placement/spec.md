# Feature Specification: ❄ Menu Avoids the Page's Own Buttons

**Feature Branch**: `005-menu-placement`
**Created**: 2026-12-10
**Status**: Implemented
**Input**: Owner report (screenshot of their admin app): the ❄ button sits on top of the app's own
floating zoom and chat buttons in the bottom-right. "If they already have a button, show another way."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The ❄ never covers the site's own controls (Priority: P1)

**Acceptance Scenarios**:

1. **Given** nothing in the bottom-right, **Then** the ❄ sits there as today.
2. **Given** a chat bubble or any button/link in the preferred corner, **Then** the ❄ moves to the next free corner (bottom-left, top-right, top-left).
3. **Given** every corner is taken, **Then** the ❄ shows as a slim tab on the middle of the right edge (left edge if the right is taken too) and the menu opens beside it.
4. **Given** a widget that appears a few seconds after load, **Then** the ❄ moves out of its way (re-checked at 0, 1.5 and 5 s and on resize), but never while its menu is open.
5. **Given** `menu={{ corner: "right-edge" }}`, **Then** it starts as the edge tab.

### Edge Cases

- The snow's own decorations never count (they are `pointer-events: none`, so hit-testing skips them).
- Browsers without `elementsFromPoint` (and server rendering) keep the chosen corner.
- Plain content (text, cards) under a corner doesn't count; only clickable or fixed/sticky elements do.

## Requirements *(mandatory)*

- **FR-001**: Before showing, check the spot for floating (fixed/sticky) or clickable elements.
- **FR-002**: Try the chosen corner, the other corners, then the right and left edge tabs.
- **FR-003**: New placements `"right-edge"` and `"left-edge"`.
- **FR-004**: Re-check after load for late widgets and on resize; never move while open.

## Success Criteria *(mandatory)*

- **SC-001**: On a page with buttons in all four corners, the ❄ is visible and covers nothing clickable (manual check).
- **SC-002**: Pages with free corners look exactly as before.

## Assumptions

- Treated as a fix: the menu covering another control was never intended. Only pages where it overlapped change.
