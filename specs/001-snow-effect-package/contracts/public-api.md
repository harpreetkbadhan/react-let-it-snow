# Contract: Public API of `react-let-it-snow`

Everything below is exported from the package root. Anything not listed is private.

## Components

### `<Snowfall {...SnowOptions} />`

Extra props: `fullScreen` (default `true`; `false` = fill the nearest parent, which needs
`position: relative`), `zIndex` (9999), `paused`, `respectReducedMotion` (true), `className`,
`style`. Renders a click-through, `aria-hidden` canvas; renders `null` under reduced motion.
Option props can change at any time.

### `<SnowProvider>{children}</SnowProvider>`

Makes `useSnow()` work for descendants. Holds at most one active `<Snowfall>`.

### `<SnowControls />`

Props: `actions` (subset/order of `pause | restart | gust | more | style | melt`),
`position` (`bottom` | `top` | `inline`), `labels`, `className`, `style`, `buttonClassName`,
`buttonStyle`. Buttons are disabled until the snow is ready. Requires `<SnowProvider>`.

### `<ChristmasLights />`

Props: `count` (24, max 200), `colors`, `fixed` (true), `twinkle` (true), `zIndex`, `className`,
`style`.

## Hook

### `useSnow(): SnowControlsApi`

Returns `{ paused, melting, flakeStyle, count, ready, pause(), resume(), toggle(), restart(),
gust(strength?), moreSnow(amount?), setFlakeStyle(style), cycleFlakeStyle(), melt() }`.
Throws a descriptive error outside `<SnowProvider>`. Actions are no-ops until `ready`.

## Engine (advanced, framework-free)

`new SnowEngine(canvas, options?, { container?, rng? })` with `start()`, `destroy()`,
`subscribe(fn)`, `getState()`, the same actions as `useSnow`, `setOptions(partial)`,
`step(dt)` and `inspect()`.

## Constants & types

`DEFAULT_OPTIONS`, `FLAKE_STYLES`, types `FlakeStyle`, `SnowOptions`, `SnowState`,
`SnowfallProps`, `SnowControlsProps`, `SnowAction`, `ChristmasLightsProps`, `EngineConfig`.

## Cursor

With `interactive` (default true) the engine listens to `pointermove` on `window` (passive) and
never calls `preventDefault`, so scrolling and clicks are unaffected.

## Markup contract

Any element with `data-snow-pile` (or matching `pileSelector`) collects snow on its top edge.
