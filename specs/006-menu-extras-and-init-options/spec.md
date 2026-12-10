# Feature Specification: More ❄ Menu Controls and Choosing Options at Install

**Feature Branch**: `007-menu-extras-and-init-options`
**Created**: 2026-12-10
**Status**: Implemented
**Input**: Owner: "add these options to the button so they can control more; when they install they choose the options they want, and it shows them at the end."

Owner decisions: visitors can switch any extra on or off (not only ones the site enabled);
`init` asks about everything.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Visitors control colour and decorations from the ❄ menu (P1)

1. **Given** `<LetItSnow />`, **When** the menu opens, **Then** it lists the snow actions, a "Colour: Auto" item, a separator, and on/off switches: Santa's sleigh, Countdown, Icicles, Snowman, Lights, Snow on buttons.
2. **Given** an extra the site left off, **When** a visitor switches it on, **Then** it appears; switching off hides it again.
3. **Given** an extra the site turned on, **When** a visitor switches it off, **Then** it disappears.
4. **Given** "Colour", **When** clicked, **Then** it cycles Auto → Icy → Candy cane → Gold → Auto.
5. **Given** the site set a fixed `color`, **Then** there is no Colour item.
6. **Given** `menu={{ actions: [...] }}`, **Then** only those items show.
7. **Given** a bare `<SnowMenu />` outside `<LetItSnow />`, **Then** only the snow actions show (as before).

### User Story 2 - Choose options when installing (P1)

1. **Given** `npx react-let-it-snow init` in a terminal, **Then** it asks: colour, flake style, amount, wind, Santa, countdown, icicles, snowman, lights, snow on hover, piles, ground snow, cursor effects, controls, menu items (only for the ❄ menu), season. Enter keeps each default; bad answers are asked again (3 tries, then the default).
2. **Then** it installs, adds `<LetItSnow … />` with only the changed options, and prints last: the choices in words and the exact tag.
3. **Given** the layout already has the snow, **Then** it offers to change the options and replaces the tag.
4. **Given** `--yes` or no terminal (CI), **Then** no questions; defaults.

## Requirements *(mandatory)*

- **FR-001**: New menu actions `theme`, `santa`, `countdown`, `icicles`, `snowman`, `lights`, `hover`; switches are `menuitemcheckbox` with `aria-checked`.
- **FR-002**: The ❄ menu shows all items by default; the button bar keeps its six snow actions by default.
- **FR-003**: Visitor changes live in `<LetItSnow />` state (not saved across reloads).
- **FR-004**: `init` uses only Node's built-in readline (no new dependencies).
- **FR-005**: `remove` also removes a tag that carries options.

## Success Criteria *(mandatory)*

- **SC-001**: Defaults everywhere produce exactly `<LetItSnow />`.
- **SC-002**: Size budgets still pass.

## Assumptions

- Visitor choices reset on reload; saving them is a later addition if asked.
