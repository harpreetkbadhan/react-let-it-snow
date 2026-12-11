# Contract: Public Surface Changes for the Snow Excavator

Everything here is **additive** (semver MINOR). No existing name, type or default changes, except that the ❄
menu shows one more switch, as spec 006 did. Where a surface already exists, follow its current conventions.

## 1. React: `<LetItSnow />` and `<Snowfall />`

```tsx
<LetItSnow digger />            // on
<LetItSnow digger={false} />    // off (default)
<Snowfall digger />             // the bare canvas component accepts it too (via Partial<SnowOptions>)
```

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `digger` | `boolean` | `false` | An excavator clears the ground snow when it gets deep. Has no effect when `ground` is `false`, on windows narrower than 480 px, or under reduced motion. |

`SnowOptions` (an exported type) gains `digger: boolean`. `DEFAULT_OPTIONS.digger` is `false`.

## 2. Controls: `useSnow()` / `SnowControlsApi` / `controlsRef`

```ts
const snow = useSnow();
snow.dig(); // send the excavator out now
```

| Member | Signature | Behaviour |
|--------|-----------|-----------|
| `dig` | `() => void` | Starts a trip at once when the excavator is on, there is ground snow, the window is ≥ 480 px wide, the snow isn't melting and no trip is running. Otherwise does nothing. Never throws. Works while paused, but the trip only moves once the snow resumes. |

## 3. Script tag

```html
<script src="https://unpkg.com/react-let-it-snow/dist/snow.global.js" defer data-digger></script>
```

| Attribute | Values | Effect |
|-----------|--------|--------|
| `data-digger` | present / `"true"` → on; `"false"` → off; anything else is ignored | same as the `digger` prop |

`window.LetItSnow.controls()?.dig()` sends it out on demand. `window.LetItSnow.start({ digger: true })` works
as for any other prop.

## 4. ❄ menu

| Item | Action key | Default label | Kind | Shown when |
|------|-----------|---------------|------|------------|
| Excavator | `"digger"` | `"Excavator"` | on/off switch (`menuitemcheckbox`), in the decorations group after "Snowman" | inside `<LetItSnow />` and `ground !== false` |

- `SnowAction` / `ExtraName` gain `"digger"`. `ActionLabels` gains `digger`, which can be relabelled through
  `labels`.
- `ALL_ACTIONS` and `EXTRA_ACTIONS` include it, so a menu with default `actions` shows it. A custom `actions`
  list without it doesn't.
- The `"bar"` controls (`SNOW_ACTIONS`) don't change.
- A visitor's switch overrides the site's setting for that visit, like the other extras.

## 5. CLI: `npx react-let-it-snow init`

- **New question**, asked right after the snowman question: `Excavator that digs away the snow when it gets deep`
  (yes/no, default **no**).
- **Tag output**: a yes adds ` digger` to the generated tag, for example `<LetItSnow snowman digger />`. A no
  adds nothing.
- **Summary line**: `Excavator: on` or `Excavator: off`, right after the `Snowman:` line.
- **`init --yes`**: off; the tag is unchanged from 0.7.0.
- **Menu-items question**: its default list (all items) now includes "Excavator".

## 6. Not public, but reviewers should know

- **Size budgets**: `scripts/check-size.mjs` raises `dist/snow.global.js` from 25 kB to **30 kB** and
  `dist/index.js` from 20 kB to **23 kB** (owner's decisions, research R8).
- **Click rule**: AGENTS.md's "only Santa's drawn `<g>` may take clicks" becomes "only Santa's `<g>` and the
  excavator's drawn shape may take clicks".
