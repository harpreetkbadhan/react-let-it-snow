# Implementation Plan: Snow on Hover

**Branch**: `004-snow-on-hover` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

## Summary

Pure `hoverBurst(rect, n, opts, rng)` in `src/engine/hover.ts` makes kicked-up (`puff`) flakes
along a rect's top edge. The engine listens for `pointerover` on window (passive), finds
`target.closest(hoverSelector)`, and bursts only when that element differs from the last one
hovered. New option `hoverSelector` (default `"[data-snow-hover]"`), script attribute
`data-hover-selector`.

## Constitution Check

| Principle | Assessment | Status |
|-----------|-----------|--------|
| I. Never Get In The Way | Passive listener, never prevents default; canvas stays `pointer-events: none`; opt-in per element | PASS |
| II. Drop-In Simple | One attribute | PASS |
| III. Smooth On Ordinary Devices | ≤ 14 flakes per burst, shared puff cap; one `closest()` per pointerover | PASS |
| IV. Test-First Engine | Tests for burst shape, enter/leave logic, gating, script parsing first | PASS |
| V. Small Public Surface, Semver | Additive option; default has no visible effect without the attribute → MINOR | PASS |
