# Data Model: Snow Excavator

There is no stored data. These are the in-memory shapes the engine keeps for one page view. All coordinates are
px inside the snow area: the viewport, or the container when `fullScreen` is false. Origin is top-left, y points
down. See [research.md](./research.md) for where the numbers come from.

## Trip

One pass of the excavator across the snow area. Created by the trigger or `dig()`, advanced by
`stepTrip(trip, dt, ctx)`, and dropped when it has driven off screen. Immutable: each step returns a new trip.

| Field | Type | Meaning / rule |
|-------|------|----------------|
| `dir` | `1 \| -1` | `1` drives left → right (enters at the left edge). Picked at random at creation. |
| `x` | number | Centre of the tracks. Starts fully off screen: `-HALF_LENGTH` for `dir = 1`, or `width + HALF_LENGTH`. |
| `stops` | number[] | Patch centres still to dig, in driving order (from `planStops`). Each one is removed when its scoop ends. |
| `stage` | `"drive" \| "dig"` | `drive`: moving at `SPEED` toward the next stop, or the exit. `dig`: standing still and scooping. |
| `t` | number | Seconds into the current stage. Scoop sub-phases come from `t` (R2). |
| `load` | number 0–1 | How full the bucket looks. It grows with the snow removed and is capped at 1. Drawing only. |
| `tipX` | number | Where the bucket tip was on the last step during a drag, so the next step clears exactly from there to the new tip. |
| `waveLeft` | number ≥ 0 | Seconds of wave left. While > 0, `t` and `x` stand still and no snow is cleared. A click sets it to `WAVE_SECONDS` (1.0), never more. |

**Validation rules**

- `stops` has 2–4 entries, each in `[PATCH/2, width − PATCH/2]` and at least one patch width apart (FR-005).
- `load` stays in [0, 1], and `waveLeft` in [0, `WAVE_SECONDS`].
- A trip is **done** when `stops` is empty and the whole machine, arm included, is past the far edge. The
  engine then drops it.

**Stage transitions**

```text
          trigger / dig()
               │
               ▼
   ┌──────► drive ──(reached next stop: patch centre under the drag span)──► dig ─┐
   │           │                                                                  │
   │           └──(no stops left and fully off screen)──► done (trip = null)      │
   └────────────────────────(scoop finished after 1.8 s: stop removed)────────────┘

   any stage ──click on shape──► waveLeft = 1.0 (stage and t frozen until it runs out)
```

Scoop sub-phases inside `dig` (t in seconds): `0–0.4` lower the tip from the carry pose to the far dig point,
`0.4–1.2` drag the tip along the dig line from far to near (this is the only time snow is cleared), `1.2–1.7`
lift into the carry pose with the heap, `1.7–1.8` settle.

## Pose (derived, not stored)

`diggerPose(trip, groundY, maxDepth)` → `{ x, dir, tip: {x, y}, bucketAngle, boom, stick, load }`.
`boom` and `stick` are angles from the two-link inverse kinematics on the tip target. The pose feeds both
`drawDigger(ctx, pose, look)` and `hitDigger(pose, px, py)`, so what is drawn and what can be clicked are always
the same shape.

## Ground pile (existing `Pile`, changed only by the new helper)

`digPile(pile, fromX, toX, floor)` returns `{ pile, removed }`. Every column between `fromX` and `toX` (in
either order) becomes `min(h, floor)`, and columns within `SLOPE` (12 px) on either side are blended toward
`floor` with a smoothstep. It returns a new pile and never changes the input. `removed` is px² of snow taken,
which feeds `load`. `floor` = `0.2 × maxGroundHeight`.

## Engine fields (new, in `SnowEngine`)

| Field | Type | Rule |
|-------|------|------|
| `trip` | `Trip \| null` | At most one at a time. Set to `null` on restart, when the option is turned off, when the window is < 480 px wide, when there is no ground, or when the trip is done. |
| `fallen` | number (px²) | Snow landed on the ground since the last trip ended, counted with `depositArea` for every ground `deposit`. Starts at 0, and goes back to 0 when a trip ends or on `restart()`. The trigger needs `fallen ≥ 0.7 × maxGroundHeight × width`; `dig()` doesn't. Replaces the planned `armed` flag (research R1). |
| `claimed` | number | Timestamp of a `pointerdown` the excavator took, or 0. The matching `pointerup`/`click` are stopped while it is set, and it clears after the `click` or 600 ms. |

**When a trip may start** (trigger): `options.digger && options.ground && ground !== null && width ≥ 480 &&
!melting && trip === null && average(ground) ≥ 0.7 × maxGroundHeight && fallen ≥ 0.7 × maxGroundHeight × width`.
`dig()` needs everything except the last two.
