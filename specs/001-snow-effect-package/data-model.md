# Data Model: Christmas Snow Effect Package

All values live in memory in the browser; nothing is stored.

## Flake

| Field | Type | Constraint |
|-------|------|------------|
| x, y | number (px) | x wraps within [−2r, width + 2r]; y starts above 0 for new flakes |
| r | number (px) | within `SnowOptions.radius` |
| vy | number (px/s) | within `SnowOptions.speed`; larger flakes fall faster |
| phase, swaySpeed, swayAmp | number | sway amplitude 8–24 px, speed 0.6–1.6 rad/s |
| opacity | number | 0.55–1 |
| rotation, spin | number (rad, rad/s) | spin −1…1 |
| vx, vyKick | number (px/s) | push from cursor/puff; each within ±700; fades by e^(−2.5·t) |
| puff | boolean | true = kicked up by the cursor; never replaced; at most 90 alive |

Lifecycle: created → falls → lands on a pile or leaves the bottom → replaced by a new flake at
the top (or removed while melting).

## Pile

| Field | Type | Constraint |
|-------|------|------------|
| el | Element or null | null = bottom edge (ground) |
| left, top, width | number (px) | relative to the snow area; re-read on scroll/resize |
| heights | Float32Array | one per 4 px column; each ≤ edge-tapered `maxHeight`; ≥ 0 |
| maxHeight | number (px) | `maxPileHeight` (elements) or `maxGroundHeight` (ground) |
| visible | boolean | false when element has zero width or its top is outside the area |

## SnowOptions (developer settings)

| Field | Default | Validation |
|-------|---------|------------|
| count | 160 | rounded, clamped 0…maxCount |
| color | `#ffffff` | any CSS colour |
| flakeStyle | `dot` | one of `dot`, `crystal`, `sparkle` |
| radius | [1, 3.5] | swapped if min > max |
| speed | [30, 90] | swapped if min > max |
| wind | 0 | px/s, negative = left |
| pileSelector | `[data-snow-pile]` | `""` disables element piles |
| ground | true | |
| maxPileHeight | 10 | px |
| maxGroundHeight | 22 | px |
| stickiness | 0.35 | clamped 0…1 |
| maxCount | 1200 | ceiling for More snow |
| interactive | true | cursor pushes flakes and sweeps piles |
| pointerRadius | 110 | px; 0 disables pushing |
| sweepRadius | 28 | px; 0 disables sweeping; sweeping needs cursor speed ≥ 60 px/s |

## SnowState (observable)

| Field | Type |
|-------|------|
| paused | boolean |
| melting | boolean |
| flakeStyle | FlakeStyle |
| count | number |

State transitions:

```text
running ──pause──▶ paused ──resume──▶ running
running/paused ──melt──▶ melting ──(all gone)──▶ finished (loop stopped)
any ──restart──▶ running (no piles, fresh flakes)
```
