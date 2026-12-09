# Contract: Script tag (US1)

## Include

```html
<script src="https://unpkg.com/react-let-it-snow@0.6/dist/snow.global.js" defer
        data-count="90" data-season="december" data-santa="true" data-countdown="false"></script>
```

- Works on any HTML page; no React, no build step.
- `data-*` attributes = `<LetItSnow>` props in kebab-case (`data-max-count`, `data-santa-interval="20,40"`).
- Placing it twice, or alongside `<LetItSnow />`, runs only one instance.

## Global API

```ts
window.LetItSnow.start(options?: LetItSnowProps): void   // (re)mount with options
window.LetItSnow.stop(): void                            // remove everything, release listeners
window.LetItSnow.controls(): SnowControlsApi | null      // same as useSnow(): pause, gust, melt…
window.LetItSnow.version: string
```

## Size

`snow.global.js` ≤ 25 kB gzipped (Preact included). CI fails above budget.
