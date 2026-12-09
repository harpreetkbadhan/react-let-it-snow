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
