# react-let-it-snow ❄️

[![npm](https://img.shields.io/npm/v/react-let-it-snow?color=2563eb)](https://www.npmjs.com/package/react-let-it-snow)
[![bundle size](https://img.shields.io/bundlephobia/minzip/react-let-it-snow?label=gzipped)](https://bundlephobia.com/package/react-let-it-snow)
[![CI](https://github.com/harpreetkbadhan/react-let-it-snow/actions/workflows/ci.yml/badge.svg)](https://github.com/harpreetkbadhan/react-let-it-snow/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/react-let-it-snow)](./LICENSE)

![Snow piling up on a page, a cursor clearing it, and Santa's sleigh flying past](https://raw.githubusercontent.com/harpreetkbadhan/react-let-it-snow/main/docs/preview.gif)

**[Live demo](https://harpreetkbadhan.github.io/react-let-it-snow/)** (the landing page snows with the package itself) · [All ways to install](#easiest-setup-nextjs-one-command)

Snow for your React or Next.js site that **piles up on your UI**, dodges the cursor, blows in the
wind and melts, with Santa's sleigh flying past. One canvas, zero dependencies, about 15 kB gzipped.

- Snow falls over the whole page, or inside one section
- It builds up on any element you mark, and along the bottom edge
- Moving the cursor pushes flakes aside; brushing over piled snow clears it and kicks up a puff
- Pause, Restart, Gust of wind, More snow, Flake style (soft / crystal / sparkle), Melt the snow
- Twinkling Christmas lights
- Never blocks clicks, is hidden from screen readers, and turns off for people who ask for reduced motion
- Works with the Next.js App Router out of the box (the bundle is marked `"use client"`)

## Easiest setup (Next.js): one command

Run this in your Next.js project folder:

```bash
npx react-let-it-snow init
```

It asks a few questions (colour, flake style, amount, wind, Santa, countdown, icicles, snowman, excavator, lights,
snow on hover, piles, cursor effects, controls and their menu items, and when to show it; press Enter to keep
each default). Then it installs the package, adds `<LetItSnow … />` with your choices to `app/layout` (or
`pages/_app`), and ends with a summary of what you picked and the exact code it added.

Run it again later to change the options. Skip the questions with `npx react-let-it-snow init --yes`. To take it out again:

```bash
npx react-let-it-snow remove
```

## Or add one line yourself

```bash
npm install react-let-it-snow
```

```tsx
// app/layout.tsx
import { LetItSnow } from "react-let-it-snow";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LetItSnow />
        {children}
      </body>
    </html>
  );
}
```

`<LetItSnow />` includes the snow, Santa's sleigh flying past now and then, and a small ❄ button in
the bottom-right corner that opens the controls. If your site already has a button or a chat widget there,
the ❄ moves to a free corner, or becomes a slim tab on the right edge when every corner is taken. Snow piles along the bottom of the window, and on any element you mark
with `data-snow-pile`. The snow colour adapts to what's on screen: white on dark sites, icy blue on
light sites.

| Prop | Default | Description |
|------|---------|-------------|
| `season` | `"always"` | `"december"` or `"winter"` (Dec–Feb) to switch it on only then; `"new-year"` = snow as usual, **fireworks on 31 Dec – 1 Jan** |
| `lights` | `false` | `true` to add twinkling lights along the top, or [ChristmasLights props](#christmaslights) |
| `controls` | `"menu"` | `"menu"` = one small ❄ button in a corner; `"bar"` = the full row of buttons; `false` = none |
| `snowman` | `false` | `true` puts a small snowman in the bottom-left corner who gets buried as the ground snow piles up (Melt uncovers him); or `{ corner: "bottom-right", height: 80 }`. Raise `maxGroundHeight` to bury him deeper. Hidden below 480 px wide |
| `digger` | `false` | `true` sends a small excavator along the bottom edge when the ground snow gets deep: it stops at the deepest spots, scoops the snow out and drives off with a full bucket. It comes back once as much fresh snow has fallen again. Click it and it waves its bucket. Needs ground snow (`ground`), hidden below 480 px wide. See [The excavator](#the-excavator) |
| `icicles` | `false` | `true` hangs a row of icicles along the top edge, coloured to match the page; or `{ density, maxLength, color }` |
| `countdown` | `false` | `true` shows a small "🎄 16 days to Christmas" badge (Merry Christmas! on 24–26 Dec); or [Countdown props](#countdown) |
| `santa` | `true` | Santa's sleigh flies across every 20–30 s. `false` to hide, or [SantaSleigh props](#santasleigh) |
| `menu` | – | Menu options, e.g. `{ corner: "bottom-left" }` (`"bottom-right"`, `"bottom-left"`, `"top-right"`, `"top-left"`, or `"right-edge"` / `"left-edge"` for a slim side tab). The ❄ avoids your own buttons and floating widgets: it tries the other corners, then the edge tab |
| …and every [`<Snowfall>` option](#snowfall-options) | | e.g. `<LetItSnow count={250} controls={false} />` |

## Any website (no React): one script line

WordPress, Shopify, Webflow, plain HTML. Paste this before `</body>`:

```html
<script src="https://unpkg.com/react-let-it-snow/dist/snow.global.js" defer></script>
```

Settings go on the same tag as `data-*` attributes (the `<LetItSnow>` props in kebab-case):

```html
<script src="https://unpkg.com/react-let-it-snow/dist/snow.global.js" defer
        data-count="60" data-season="december" data-santa-interval="20,40"></script>
```

| Attribute | Example | |
|-----------|---------|---|
| `data-count`, `data-max-count`, `data-wind`, `data-stickiness` | `"60"` | numbers |
| `data-radius`, `data-speed` | `"1,3"` | ranges |
| `data-color`, `data-theme`, `data-flake-style`, `data-season` | `"candy-cane"` | text |
| `data-ground`, `data-interactive`, `data-lights` | `"false"` | on/off |
| `data-controls` | `"menu"`, `"bar"`, `"false"` | |
| `data-pile-selector`, `data-hover-selector` | `".card"`, `""` | CSS selector; `""` turns it off |
| `data-santa` / `data-santa-interval` / `data-santa-duration` | `"false"` / `"20,40"` / `"6"` | |

From your own JavaScript:

```js
LetItSnow.stop();                  // remove it
LetItSnow.start({ count: 120 });   // start again with options
LetItSnow.controls()?.gust();      // pause, resume, gust, moreSnow, melt…
```

Pin a version with `https://unpkg.com/react-let-it-snow@0.6/dist/snow.global.js`. If the page also renders
`<LetItSnow />`, only one of them runs. The file is about 19 kB gzipped and needs nothing else.

**JTL-Shop 5:** a ready plugin with a settings page is in [`integrations/jtl-shop`](integrations/jtl-shop/README.md).

## Building blocks

The pieces below are what `<LetItSnow />` is made of. Use them directly for more control.

### Just the snow

```tsx
import { Snowfall } from "react-let-it-snow";

export default function App() {
  return (
    <>
      <Snowfall />
      {/* your site */}
    </>
  );
}
```

### Next.js (App Router)

Put it in `app/layout.tsx`. It's safe to import from a Server Component.

```tsx
import { Snowfall, ChristmasLights } from "react-let-it-snow";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ChristmasLights />
        <Snowfall />
        {children}
      </body>
    </html>
  );
}
```

### Next.js (Pages Router)

Add `<Snowfall />` to `pages/_app.tsx`.

## Make snow pile up

Add `data-snow-pile` to any element. Snow builds up along its top edge and stays attached when
the page scrolls.

```tsx
<div className="card" data-snow-pile>…</div>
```

## Snow on hover

Add `data-snow-hover` to a button or link. When the cursor enters it, a little snow puffs off its
top edge and falls back down. The element works exactly as before.

```tsx
<button data-snow-hover>Sign up</button>
```

## Buttons (pause, wind, melt…)

Wrap the page in `<SnowProvider>`. Then use the ready-made bar, or build your own buttons with
`useSnow()`.

```tsx
import { SnowProvider, Snowfall, SnowControls } from "react-let-it-snow";

<SnowProvider>
  <Snowfall />
  <SnowControls />   {/* Pause · Restart · Gust of wind · More snow · Flake style · Melt the snow */}
  {children}
</SnowProvider>
```

```tsx
"use client";
import { useSnow } from "react-let-it-snow";

function WindButton() {
  const snow = useSnow();
  return <button onClick={() => snow.gust()}>Gust of wind</button>;
}
```

`useSnow()` returns:

| Field | Description |
|-------|-------------|
| `paused`, `melting`, `flakeStyle`, `count` | Current state |
| `ready` | `false` until the snow has started |
| `pause()`, `resume()`, `toggle()` | Freeze or continue |
| `restart()` | Clear all snow and start again |
| `gust(strength?)` | A burst of wind. Positive values blow right; with no value it picks a random strong gust |
| `moreSnow(amount?)` | Add flakes (default: half as many again), up to `maxCount` |
| `setFlakeStyle(style)`, `cycleFlakeStyle()` | `"dot"`, `"crystal"` or `"sparkle"` |
| `melt()` | Fade the flakes and melt the piles. `restart()` brings the snow back |
| `dropPresent(x, y)` | Drop a present at a point on the screen (viewport coordinates) |
| `dig()` | Send the excavator out now, however deep the snow is (needs `digger` and ground snow) |

For a compact version, use `<SnowMenu />`: one small ❄ button that opens the same actions. Inside `<LetItSnow />`
the menu also has **Colour** (cycles Auto, Icy, Candy cane, Gold) and on/off switches for **Santa's sleigh,
Countdown, Icicles, Snowman, Excavator, Lights and Snow on buttons** (Excavator only when there is ground snow). Visitors can switch any of them, including ones you left off.
To choose the items: `<LetItSnow menu={{ actions: ["pause", "theme", "countdown"] }} />`.
Props: `corner`, `actions`, `labels`, `zIndex`, `className`, `style`. `corner` is where it would like to sit;
if a clickable or floating element is already there (checked on load, again after 1.5 s and 5 s for widgets that load
late, and on resize) it moves to a free corner, else to a tab on the right or left edge.

`<SnowControls>` props: `actions` (which buttons, in order: `"pause" | "restart" | "gust" | "more" | "style" | "melt"`;
inside `<LetItSnow />` also `"theme" | "santa" | "countdown" | "icicles" | "snowman" | "digger" | "lights" | "hover"`),
`position` (`"bottom"` (default), `"top"` or `"inline"`), `labels`, `className`, `style`, `buttonClassName`, `buttonStyle`.

## Snow inside one section

```tsx
<div style={{ position: "relative" }}>
  <Snowfall fullScreen={false} />
  …
</div>
```

The snow fills the nearest parent, which needs `position: relative`. Ground snow piles on that
section's bottom edge. The parent shouldn't scroll on its own (`overflow: auto`); page scrolling is fine.

## `<Snowfall>` options

| Prop | Default | Description |
|------|---------|-------------|
| `count` | `90` | Number of flakes |
| `color` | `"auto"` | `"auto"` picks white on dark pages and icy blue on light pages; or any CSS colour |
| `theme` | `"auto"` | Colour preset for flakes and piled snow: `"icy"`, `"candy-cane"` (red and pink) or `"gold"`. An explicit `color` wins |
| `flakeStyle` | `"dot"` | `"dot"`, `"crystal"` or `"sparkle"` |
| `radius` | `[0.8, 2.6]` | Flake size range (px) |
| `speed` | `[30, 90]` | Fall speed range (px/s) |
| `wind` | `0` | Steady sideways wind (px/s); negative blows left |
| `interactive` | `true` | Flakes dodge the cursor; moving it over piled snow clears it |
| `pointerRadius` | `110` | How far from the cursor flakes are pushed (px) |
| `sweepRadius` | `28` | Width of the path the cursor clears through piled snow (px) |
| `pileSelector` | `"[data-snow-pile]"` | Elements snow piles up on; `""` turns this off |
| `hoverSelector` | `"[data-snow-hover]"` | Elements that shake off a little snow when the cursor enters; `""` turns this off |
| `ground` | `true` | Pile snow along the bottom edge |
| `maxPileHeight` | `10` | Deepest snow on an element (px) |
| `maxGroundHeight` | `22` | Deepest snow on the ground (px) |
| `stickiness` | `0.35` | Chance (0–1) a flake that hits an element stays there |
| `maxCount` | `1200` | Most flakes "More snow" can reach |
| `fullScreen` | `true` | `false` = fill the nearest parent instead of the window |
| `zIndex` | `9999` | Canvas stacking order |
| `paused` | – | Pause or resume from props |
| `respectReducedMotion` | `true` | Show no snow to people who ask for reduced motion |
| `className`, `style` | – | Applied to the canvas |

You can change any of these props while the snow is running.

## `<ChristmasLights>`

| Prop | Default | Description |
|------|---------|-------------|
| `count` | `24` | Number of bulbs (max 200) |
| `colors` | red, yellow, green, blue, pink | Bulb colours, repeated in order |
| `fixed` | `true` | Pin to the top of the window, or set `false` to keep it in page flow |
| `twinkle` | `true` | Twinkle animation (off under reduced motion) |
| `zIndex`, `className`, `style` | – | |

## `<SantaSleigh>`

Santa's sleigh and two reindeer fly across the top of the window, alternating direction. It flies behind
the snow and doesn't appear for people who ask for reduced motion.

**Click (or tap) the sleigh and Santa drops a present** that falls and lands in the snow, then fades
after a few seconds. Only the drawn sleigh catches the click; the empty space around it, and the
rest of the page, stay clickable as normal. Turn this off with `santa={{ clickable: false }}`.

| Prop | Default | Description |
|------|---------|-------------|
| `firstDelay` | `3` | Seconds before the first flight |
| `interval` | `[20, 30]` | Random pause between flights, in seconds (before 0.7.0: `[5, 10]`) |
| `duration` | `8` | Seconds per crossing |
| `width` | 130–220 px (scales with window) | Sleigh width |
| `altitude` | `[0.06, 0.16]` | Flight height range as a fraction of window height |
| `clickable` | `true` | Clicking the sleigh drops a present |
| `zIndex`, `className`, `style` | `9997` | |

```tsx
<LetItSnow santa={{ interval: [20, 40] }} />   // rarer visits
```

## `<Countdown>`

A small badge counting the days to 25 December in the visitor's own time zone. It shows a greeting on
24–26 December, updates at midnight, and has an ✕ that hides it for that page view.

| Prop | Default | Description |
|------|---------|-------------|
| `texts` | `{ days: "🎄 {n} days to Christmas", greeting: "Merry Christmas!" }` | Your own words or language; `{n}` is the number of days |
| `position` | `"top-right"` | `"top-left"`, `"bottom-left"`, `"bottom-right"` |
| `showOnMobile` | `false` | Hidden below 480 px wide unless `true` |
| `onDismiss` | – | Called when the visitor hides it |

```tsx
<LetItSnow countdown={{ texts: { days: "Noch {n} Tage bis Weihnachten", greeting: "Frohe Weihnachten!" } }} />
```

Script tag: `data-countdown="true"`, `data-icicles="true"`, `data-snowman="true"`, `data-digger="true"`. Helpers `daysUntilChristmas(date)` and `countdownText(date, texts)` are exported too.

## The excavator

```tsx
<LetItSnow digger />
```

When the snow along the bottom edge averages 70% of `maxGroundHeight`, a small excavator drives in from the left
or right. It stops at the 2 to 4 deepest spots (more on wider windows), drags its bucket through the snow there and
drives off the other side with the snow. The dug patches stay until new snow fills them. It comes back once as much
fresh snow has fallen as first called it: with default settings, about every 1.5 minutes on an 800 px window and
every 4 minutes at 1440 px. It never comes on a timer, so paused snow means no excavator.

Clicking the machine makes it stop and wave its bucket for a second. Only the drawn machine takes that click;
anything next to it works as usual. It is decoration like the rest: hidden from screen readers, never focusable,
and never shown to visitors who ask for reduced motion.

`useSnow().dig()` (or `LetItSnow.controls()?.dig()` with the script tag) sends it out straight away, handy for
demos. Script tag: `data-digger="true"`.

## New Year fireworks

```tsx
<LetItSnow season="new-year" countdown />
```

Snow falls as usual. On 31 December and 1 January (visitor's local time) the snow is replaced by
fireworks: rockets burst every couple of seconds, and clicking anywhere launches one there. The
click still reaches your page. With `countdown`, the badge says "🎆 New Year's Eve", then
"🎆 Happy New Year!" from midnight. Nothing runs for people who ask for reduced motion. During
fireworks there is no snow, so Santa, the ❄ menu and `controlsRef`/`LetItSnow.controls()` are off
(the controls come back with the snow on 2 January). An open tab switches over at midnight by itself.

Use `<Fireworks />` on its own any time (props: `interval`, `clickToLaunch`, `colors`, `zIndex`).
Script tag: `data-season="new-year"`. Preview it today: `examples/plain-html/new-year.html`.

## Without React

`SnowEngine` is framework-free:

```ts
import { SnowEngine } from "react-let-it-snow";

const engine = new SnowEngine(canvasElement, { count: 200 });
engine.start();
engine.gust();
engine.destroy();
```

## Demo

`examples/next-demo` is a Next.js app with every feature. To run it:

```bash
npm install
npm run demo        # http://localhost:3000
```

## Development

```bash
npm test            # unit + component tests
npm run coverage    # coverage report
npm run typecheck
npm run build       # dist/ (ESM + CJS + types)
```

Planning docs (GitHub Spec Kit) are in `specs/` (001 = the package, 002 = script tag, presents, countdown, fireworks, icicles, snowman, CI, 008 = the excavator).
Contributors and coding agents: start with [AGENTS.md](./AGENTS.md).

## Publishing (maintainers)

Releases are published by GitHub Actions when a version tag is pushed.

**One-time setup:** create an npm access token (npmjs.com → Access Tokens → Granular, with publish
rights for `react-let-it-snow`) and add it to the repo as the secret `NPM_TOKEN`
(GitHub → Settings → Secrets and variables → Actions).

**Each release:**

```bash
npm version minor          # or patch; updates package.json and creates the tag
git push --follow-tags     # CI checks, publishes to npm with provenance, creates a GitHub release
```

The release stops with a clear message if the tag doesn't match `package.json` or that version is
already on npm. Every push and pull request also runs type check, tests (≥ 80% coverage), build and
the size budget (`npm run size`).

To deploy the demo on Vercel, import the repo and set **Root Directory** to `examples/next-demo`.
Its build script builds the package first.

## License

MIT
