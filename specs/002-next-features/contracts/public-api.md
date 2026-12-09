# Contract: Public API additions (all additive, MINOR releases)

## `<LetItSnow />` new props

| Prop | Type | Default | Story |
|------|------|---------|-------|
| `countdown` | `boolean \| CountdownProps` | `false` | US4 |
| `icicles` | `boolean \| IciclesProps` | `false` | US5 |
| `snowman` | `boolean \| { corner?: "bottom-left" \| "bottom-right"; height?: number }` | `false` | US7 |
| `season` | adds `"new-year"` | `"always"` | US6 |
| `santa` | adds `{ clickable?: boolean }` (default `true`) | `true` | US3 |

## New components

- `<Countdown texts? position? onDismiss? />` — `position`: `"top-left" | "top-right" | "bottom-left" | "bottom-right"`, default `"top-right"`.
- `<Icicles density? maxLength? color? />` — `color` defaults to the auto palette.
- `<Fireworks interval? clickToLaunch? colors? />` — standalone; also used by `season="new-year"`.

## Engine / hook additions

- `SnowEngine.dropPresent(x: number, y: number): void` and `useSnow().dropPresent(x, y)`.
- `SnowEngine.groundSurfaceAt(x: number): number` (y of the ground snow surface).
- `SnowOptions.snowman?: false | { corner, height }`.
- `FireworksEngine` (canvas, `{ interval, colors }`): `start()`, `launch(x?, y?)`, `destroy()`.

## Pure helpers (exported for testing and custom UIs)

- `daysUntilChristmas(date: Date): number`
- `countdownText(date: Date, texts?): { mode: "countdown" | "greeting"; text: string }`
- `inSeason(season, date)` — now accepts `"new-year"`.
- `paletteAtPoints(points, fallback)` — snow colour for what's on screen.

## Guarantees

- No existing prop, default or export changes behaviour.
- Every new visual: `aria-hidden`, `pointer-events: none` (except sleigh shapes when `clickable`), nothing rendered on the server, nothing animated under reduced motion.

## As built (2026-12-09) — differences from the draft above

- `<LetItSnow>` also takes `controlsRef?: { current: SnowControlsApi | null }` (used by the script tag; handy for custom code).
- `snowman` is `boolean | { corner?: "bottom-left" | "bottom-right"; height?: number }` on `<LetItSnow>`; on the engine/`<Snowfall>` it is `false | SnowmanOptions` (`SnowmanOptions` exported).
- `season="new-year"` keeps snow outside 31 Dec – 1 Jan (it is not "off"); `inSeason("new-year", date)` still reports only the window.
- `<Countdown>` adds `textFor?: (date) => string` (used for "🎆 New Year's Eve" → "🎆 Happy New Year!"); `CountdownTexts` is `{ days, greeting }` (no singular form; 1 day left is 24 Dec, already greeting). Helpers live in `christmasDate.ts` (macOS case-insensitive file names clash with `Countdown.tsx`).
- `<Icicles>` props: `density`, `maxLength`, `color`, `zIndex`, `className`, `style`.
- `<SantaSleigh clickable>`: only the drawn `<g>` catches clicks; the outer `<svg>` stays `pointer-events: none` (its box would otherwise block clicks around the sleigh).
- Engine: `dropPresent(x, y)` takes viewport coordinates; `inspect()` also returns `presents`.
- Script tag booleans added: `data-countdown`, `data-icicles`, `data-snowman`.
- Size budget is measured minified + gzipped (what sites ship), not raw gzip.
