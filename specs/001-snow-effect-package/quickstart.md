# Quickstart Validation: Christmas Snow Effect Package

## Prerequisites

Node 20+, npm 10+.

## 1. Package checks

```bash
npm install
npm run typecheck   # expect: no errors
npm test            # expect: all tests pass
npm run coverage    # expect: ≥ 80% lines
npm run build       # expect: dist/index.js, index.cjs, index.d.ts with "use client" banner
```

## 2. Demo (US1–US4)

```bash
npm run demo        # builds the package, starts examples/next-demo on http://localhost:3000
```

Expected:

- Snow falls inside the mock browser window; links and buttons under it still click (US1).
- After ~20 s snow ridges sit on both cards and along the bottom edge (US2).
- Pause ↔ Resume, Restart, Gust of wind, More snow, Flake style, Melt the snow each visibly work (US3).
- Lights twinkle along the top of the page (US4).
- With the OS "reduce motion" setting on, no snow animates (FR-003).

## 3. Install as a stranger would (US5)

```bash
npm pack                                  # makes react-let-it-snow-0.1.0.tgz
cd /tmp && npx create-next-app@latest snow-check --yes
cd snow-check && npm install /path/to/react-let-it-snow-0.1.0.tgz
```

Add `<Snowfall />` to `app/layout.tsx`, run `npm run dev`: snow appears with no other change.

See [contracts/public-api.md](./contracts/public-api.md) for the full API.
