# Implementation Plan: Theme Presets

**Branch**: `003-theme-presets` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

## Summary

Add a `theme` option (`"auto" | "icy" | "candy-cane" | "gold"`, default `"auto"`) to `SnowOptions`.
The engine resolves its look as: explicit `color` → fixed colour; else a named theme → that preset;
else today's automatic palette. Flakes get a stable random `tint` so multi-colour themes assign each
flake one colour for life. `drawFlakes` takes a list of colours and draws each colour group with its
own cached sprite. The script tag reads `data-theme`.

## Technical Context

TypeScript 5.9, React ≥ 18 peer, Vitest + jsdom. No new dependencies. Touches `src/engine/` (new
`themes.ts`, `types.ts`, `defaults.ts`, `flakes.ts`, `draw.ts`, `engine.ts`), `src/script/options.ts`,
`src/index.ts`, README.

## Constitution Check

| Principle | Assessment | Status |
|-----------|-----------|--------|
| I. Never Get In The Way | Colours only; no new DOM, events or motion | PASS |
| II. Drop-In Simple | One option / one `data-theme` attribute | PASS |
| III. Smooth On Ordinary Devices | One cached sprite per colour (≤ 2 per theme); one extra loop per colour | PASS |
| IV. Test-First Engine | Tests for theme resolution, colour assignment, drawing, script parsing first | PASS |
| V. Small Public Surface, Semver | Additive option, default unchanged → MINOR | PASS |

## Project Structure

```text
src/engine/themes.ts     SNOW_THEMES presets + SnowThemeName type
src/engine/types.ts      SnowOptions.theme, Flake.tint
src/engine/flakes.ts     createFlake sets tint
src/engine/draw.ts       drawFlakes(colors: readonly string[])
src/engine/engine.ts     updatePalette resolves color → theme → auto
src/script/options.ts    data-theme
tests/themes.test.ts     new
```
