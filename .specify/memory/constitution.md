<!--
Sync Impact Report
- Version change: template → 1.0.0 (first ratification)
- Principles added: I. Never Get In The Way; II. Drop-In Simple; III. Smooth On Ordinary Devices;
  IV. Test-First Engine; V. Small Public Surface, Semantic Versioning
- Sections added: Package & Platform Constraints; Development Workflow & Quality Gates; Governance
- Removed sections: none
- Deferred TODOs: none
-->

# react-let-it-snow Constitution

## Core Principles

### I. Never Get In The Way

The snow is decoration. It MUST NOT block clicks, taps, text selection, scrolling or focus, and
MUST be hidden from screen readers. People who ask their device for reduced motion MUST see no
animation by default. Nothing may run or touch the browser during server rendering.
Rationale: a seasonal effect that breaks a site or makes someone ill is worse than no effect.

### II. Drop-In Simple

A developer MUST get falling snow by adding one component, with no setup, CSS import or config.
Every option MUST have a sensible default. Extra features (piled snow on elements, controls,
lights) are opt-in and work without reading the source.
Rationale: the audience is anyone with a React or Next.js site in December.

### III. Smooth On Ordinary Devices

The default effect MUST hold a steady frame rate on a mid-range laptop and phone. The animation
MUST stop when paused or finished, and MUST NOT allocate DOM nodes per flake. The package MUST
have zero runtime dependencies besides React.
Rationale: jank on a landing page costs the site owner more than the snow is worth.

### IV. Test-First Engine (NON-NEGOTIABLE)

The simulation (flakes, wind, piling, melting) MUST live in framework-free code with tests
written before or alongside it. Line coverage MUST stay at or above 80%. Every public control
(pause, resume, restart, gust, more snow, flake style, melt) MUST have a test.
Rationale: animation bugs are hard to see by eye; the engine must be provable without a browser.

### V. Small Public Surface, Semantic Versioning

Only what is exported from the package entry point is public. Removing or renaming an export,
prop or default behaviour is a MAJOR change. New options are MINOR. Fixes are PATCH.
Rationale: other people's sites depend on this; upgrades must be safe.

## Package & Platform Constraints

- Ships ES module and CommonJS builds with TypeScript types, marked as a client module for the
  Next.js App Router.
- Supports React 17 and later, current Next.js (App and Pages Router), and evergreen browsers.
- Licensed MIT; published publicly to npm.
- No telemetry, network calls, cookies or storage.

## Development Workflow & Quality Gates

- Before publishing: type check, full test suite and build MUST pass (enforced by
  `prepublishOnly`).
- Every change to behaviour updates the README usage section in the same change.
- The demo app MUST build against the local package before a release.
- Commits use conventional commit types (feat, fix, refactor, docs, test, chore, perf, ci).

## Governance

This constitution overrides other project practices. Amendments are made by editing this file
with a Sync Impact Report, bumping the version (MAJOR: principle removed or redefined; MINOR:
principle or section added; PATCH: wording) and updating dependent specs and plans. Every plan
MUST include a Constitution Check against Principles I–V, and any violation MUST be justified in
the plan's Complexity Tracking table.

**Version**: 1.0.0 | **Ratified**: 2026-12-09 | **Last Amended**: 2026-12-09
