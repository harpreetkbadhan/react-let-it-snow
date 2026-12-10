# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally:
- React and Next.js developers who want a seasonal effect on their site and will run `npx react-let-it-snow init` or add `<LetItSnow />`.
- Site owners on WordPress, Shopify, Webflow or plain HTML who paste one `<script>` line and never touch code beyond that.

Both arrive in December, usually from npm, GitHub or a shared link, deciding in seconds whether this is worth adding.

## Product Purpose

`react-let-it-snow` is a free, MIT-licensed snow effect for websites. Success: a visitor installs it on their own site the same day.

## Positioning

The snow is physical, not wallpaper: it piles up on elements marked `data-snow-pile` and along the bottom edge, the cursor pushes flakes and sweeps piled snow away, Santa's sleigh flies past and drops a present when clicked, and it melts away after the season. The first thing a visitor should believe is that it is magical.

## Operating Context

- Installed three ways: `npx react-let-it-snow init` (edits a Next.js layout), `<LetItSnow />` (React), or `<script src="https://unpkg.com/react-let-it-snow/dist/snow.global.js" defer>` (any site, options as `data-*`).
- Live API on any page that loads it: `window.LetItSnow.start(options)`, `.stop()`, `.controls()` (pause, gust, moreSnow, melt, restart, dropPresent).
- Options include colour themes (auto, icy, candy-cane, gold), flake styles (dot, crystal, sparkle), snowman, icicles, countdown, lights, snow on hover, seasons (december, winter, new-year fireworks).

## Capabilities and Constraints

- Santa's sleigh flies past every 20–30 s by default (`SantaSleigh` `interval = [20, 30]`), first after 3 s.
- About 15 kB gzipped (script build about 25 kB), zero runtime dependencies, never blocks clicks, hidden from screen readers, off under `prefers-reduced-motion`.
- The landing page (`site/`) is static HTML/CSS/JS on GitHub Pages and must load the package's own `snow.global.js` so the effect on the page is the real product.

## Brand Commitments

- Name: react-let-it-snow. Calm by default in the product itself (the owner removed crowded defaults); the landing page may be as bold as it likes.

## Evidence on Hand

- Real captures in `site/`: `settled.jpg`, `candy.jpg`, `fireworks.jpg`; the live effect itself.
- No download numbers, testimonials, logos or press: never invent them.

## Product Principles

1. Show the real effect, never a mock of it.
2. One line to install, whatever the site is built with.
3. Delight first, then reassurance (light, safe, seasonal).

## Accessibility & Inclusion

Respect `prefers-reduced-motion` (no snow, page still complete); decorations never take focus or block clicks.
