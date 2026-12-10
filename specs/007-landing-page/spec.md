# Feature Specification: Landing page

**Feature Branch**: `007-landing-page`

**Created**: 2026-12-10

**Status**: Implemented

**Input**: "We need to create a landing page also for this." Decisions from the owner: dark night-sky tone, hosted on GitHub Pages, main action = copy the install command.

## User Scenarios & Testing

### User Story 1 - Understand and install in under a minute (Priority: P1)

A developer arriving from npm, GitHub or a link sees snow falling on the page itself, reads one line, and copies the install command.

**Acceptance Scenarios**:

1. **Given** a visitor on a laptop, **When** the page loads, **Then** the headline, one sentence and the Copy command button are visible without scrolling, and snow falls on the page.
2. **Given** the Copy button, **When** pressed, **Then** the command is on the clipboard and a status line says so (or says how to copy by hand if the browser refuses).
3. **Given** a visitor not on Next.js, **When** they scroll, **Then** they find the React line and the script tag for any website, copyable as text.

### User Story 2 - See it behave before installing (Priority: P2)

1. **Given** the page, **When** snow has fallen for a while, **Then** it settles on the install command and on the ledges in stage 3.
2. **Given** stage 3, **When** the visitor presses Gust of wind, More snow, Melt the snow or Bring it back, **Then** the page's own snow responds.
3. **Given** reduced motion is requested, **When** the page loads, **Then** no snow runs and stage 3 says why.

### Edge Cases

- Phone widths (320–430 px): no sideways scrolling of the page; long code lines scroll inside their panel.
- Scripting off: all content and code still readable.

## Requirements

- **FR-001**: Static page in `site/`, deployed by GitHub Actions to GitHub Pages on pushes to `main`.
- **FR-002**: The page loads the package's own CDN build (`snow.global.js` built from `main`), not a copy of the effect.
- **FR-003**: No invented numbers, quotes or logos; every stated behaviour matches the package defaults.
- **FR-004**: Passes the Hallmark lint (0 FAIL, 0 REFLEX) at 1280, 1440, 1920 and 375 px.

## Success Criteria

- **SC-001**: Copying the command takes one click from first load.
- **SC-002**: No horizontal page scroll from 320 to 1920 px.
