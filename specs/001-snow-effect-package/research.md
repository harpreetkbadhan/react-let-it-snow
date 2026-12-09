# Research: Christmas Snow Effect Package

## R1. Rendering: one canvas vs DOM/CSS flakes

- **Decision**: One `<canvas>` with flakes drawn from pre-rendered sprites.
- **Rationale**: Hundreds of DOM nodes animated with CSS cost layout/compositing per node and
  cannot model piling. A canvas costs one layer; `drawImage` of a cached sprite is far cheaper
  than building paths each frame.
- **Alternatives**: CSS keyframe flakes (no piling, heavy at high counts); WebGL (overkill, larger
  bundle, context limits).

## R2. Snow piling on page elements

- **Decision**: Elements opt in with `data-snow-pile` (selector configurable). Each gets a height
  map (one column per 4 px). A flake that crosses the snow surface lands with probability
  `stickiness` (0.35); depth spreads to neighbouring columns, capped by `maxPileHeight` with a
  smoothstep fall-off over 14 px at each end. The bottom edge is a pile that always catches.
- **Rationale**: Matches the screenshot's soft ridges; cheap (few piles × few columns); sticky
  probability lets snow keep falling past cards instead of all stopping on the first one.
- **Alternatives**: Physics per settled flake (unbounded memory); drawing piles with CSS
  pseudo-elements (can't grow from real flakes).

## R3. Keeping piles on elements during scroll/resize

- **Decision**: Re-read `getBoundingClientRect()` on scroll (capture, passive), on resize /
  ResizeObserver, and every 30 frames to catch layout changes; resample heights when width changes.
- **Rationale**: Reading a handful of rects is cheap; per-frame reads for all elements are
  unnecessary.

## R4. Next.js App Router compatibility

- **Decision**: Add a `"use client"` banner to the built bundle; create the engine only inside
  `useEffect`.
- **Rationale**: Lets users import from a Server Component layout without wrapping; no `window`
  access during SSR.

## R5. Controls API shape

- **Decision**: `<SnowProvider>` + `useSnow()` returning state and actions; `<Snowfall>` registers
  its engine with the nearest provider. `<Snowfall>` works without a provider.
- **Rationale**: Buttons can live anywhere in the tree (header, footer) without prop drilling or
  refs; simple case stays one component.
- **Alternatives**: `ref` with imperative handle (awkward across distant components).

## R6. Build & publish

- **Decision**: tsup → ESM + CJS + `.d.ts`; `exports` map; `files: [dist]`; `prepublishOnly`
  runs type check, tests, build. TypeScript pinned to 5.9 (tsup's d.ts build uses the TS
  compiler API, which TS 7's native compiler does not yet expose the same way).
- **Rationale**: Works for every bundler and both module systems.

## R7. Demo hosting

- **Decision**: Next.js app in `examples/next-demo` as an npm workspace; deploy on Vercel with
  root directory `examples/next-demo`. Its build script builds the package first.
- **Rationale**: Free, one-click hosting for Next.js; workspace avoids duplicate React.
