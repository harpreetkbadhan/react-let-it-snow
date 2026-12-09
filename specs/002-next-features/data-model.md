# Data Model: Next Features (0.5 → 1.0)

All in memory, in the browser. Nothing is stored (constitution).

## Present (US3)

| Field | Type | Constraint |
|-------|------|------------|
| x, y | number (px) | starts at the click point on the sleigh |
| vy | number (px/s) | starts 0; gravity 900 px/s²; terminal 700 px/s |
| vx | number (px/s) | inherits ±60 from sleigh direction; drag to 0 |
| size | number (px) | 14–20 |
| color | string | one of 4 wrapping colours, ribbon in gold |
| landed | boolean | true once bottom ≥ `groundSurfaceAt(x)` (or window bottom if no ground) |
| fadeIn | number (s) | after landing, visible 8 s then fades over 1 s |

Rules: max 10 alive (oldest removed first); none created while melting; restart clears all.

## Snowman (US7)

| Field | Type | Constraint |
|-------|------|------------|
| corner | "bottom-left" \| "bottom-right" | default "bottom-left" |
| height | number (px) | default 64; hidden below 480 px viewport width |
| x | number (px) | 24 px from the chosen edge |

Burial: drawn before the ground pile each frame; ground snow up to `maxGroundHeight` covers him.
Owners wanting deeper burial raise `maxGroundHeight`.

## Firework (US6)

| Field | Type | Constraint |
|-------|------|------------|
| rocket.x, rocket.y, rocket.vy | number | launches from bottom, bursts at 15–45% window height |
| particles[] | {x, y, vx, vy, life, color} | 40–70 per burst; life 0.9–1.6 s; gravity 120 px/s²; drag 0.98/frame |
| palette | string[] | 5 festive colours; configurable |

Pool: ≤ 400 particles; excess bursts are skipped, not queued.

## Countdown (US4)

| Field | Type | Constraint |
|-------|------|------------|
| today | local calendar date | from `new Date()` at render, refreshed at local midnight |
| daysLeft | integer ≥ 0 | whole calendar days to 25 Dec (this year, or next year from 26 Dec) |
| mode | "countdown" \| "greeting" | greeting on 24–26 Dec |
| texts | { days, greeting } | `{n}` replaced with daysLeft (no singular form needed: 1 day left is 24 Dec, which shows the greeting) |
| dismissed | boolean | in memory only |

## Season (extended)

| Value | Active window (local time) |
|-------|----------------------------|
| always | always |
| december | 1–31 Dec |
| winter | 1 Dec – end Feb |
| **new-year** (new) | 31 Dec 00:00 – 1 Jan 23:59 → fireworks replace snowfall |

## Script-tag settings (US1)

`data-*` attributes map 1:1 onto `<LetItSnow>` props (kebab-case → camelCase); booleans accept
`"true"`/`"false"`, numbers parsed, ranges as `"5,10"`. Unknown attributes ignored with one console
warning in development builds only.
