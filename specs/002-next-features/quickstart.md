# Quickstart Validation: Next Features (0.5 → 1.0)

## Prerequisites

Node 22, npm 11, the repo checked out, `npm install`. Playwright browsers for the e2e smoke
(`npx playwright install chromium`). ffmpeg for the preview GIF.

## Per release

| Release | Run | Expect |
|---------|-----|--------|
| all | `npm run typecheck && npm test && npm run build && node scripts/check-size.mjs` | all pass; sizes under budget ([plan](./plan.md#technical-context)) |
| 0.5.0 (US8) | open a PR with a deliberately failing test | CI red; fix → green |
| 0.5.0 (US8) | `npm version minor && git push --follow-tags` | release workflow publishes; `npm view react-let-it-snow version` shows it; GitHub release created; re-pushing same tag fails clearly |
| 0.5.0 (US2) | `node scripts/record-preview.mjs` | `docs/preview.gif` < 3 MB shows piling, sweep, sleigh; README renders it on GitHub and npm |
| 0.6.0 (US1) | open `examples/plain-html/index.html` (uses the built `snow.global.js`) | snow + Santa + ❄ menu; `data-count="30"` visibly fewer flakes; `window.LetItSnow.stop()` removes all; `npx playwright test e2e/script-tag.spec.ts` passes |
| 0.7.0 (US3) | demo: click the passing sleigh | a present falls and rests on the ground snow, fades after ~8 s; clicks elsewhere still hit page buttons |
| 0.7.0 (US4) | demo with `countdown` and the system date set to 9 Dec / 25 Dec | "🎄 16 days to Christmas" / "Merry Christmas!"; ✕ hides it |
| 0.8.0 (US6) | demo with `season="new-year"`, date 31 Dec | fireworks every few seconds; click launches one; buttons under the click still work; reduced motion → none |
| 0.9.0 (US5) | demo with `icicles` on light and dark pages | icicles contrast with each page; no animation under reduced motion |
| 0.9.0 (US7) | demo with `snowman`, wait 60 s, then Melt | lower half buried, then uncovered |

Contract details: [contracts/public-api.md](./contracts/public-api.md), [contracts/script-tag.md](./contracts/script-tag.md).
Field rules: [data-model.md](./data-model.md).
