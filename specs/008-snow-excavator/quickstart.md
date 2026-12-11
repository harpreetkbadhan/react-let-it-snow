# Quickstart: Checking the Snow Excavator

How to see the feature working and check it against the spec. What should exist is described in
[contracts/public-api.md](./contracts/public-api.md) and [data-model.md](./data-model.md).

## Prerequisites

- Node 22+, npm 11.
- `npm install` has run. On the owner's machine, `pkg-guard approve` is needed once in this folder first.
- `npx playwright install chromium` for the e2e test.

## 1. Automated checks

```bash
npm run typecheck
npm test                      # includes tests/digger.test.ts and tests/engine-digger.test.ts
npm run coverage              # lines ≥ 80%
npm run build && npm run size # React build ≤ 23 kB, script-tag build ≤ 30 kB (minified + gzipped)
npm run e2e
```

Expected:

- Everything passes.
- `npm run size` prints both builds within budget. Record the before and after sizes in the PR.
- The SC-002 simulation test passes at 800, 1440 and 1920 px.

## 2. See a trip without waiting (playground)

```bash
npm run build
npx serve .                   # then open /examples/playground/
```

1. Tick **Excavator**, then click **Dig now**.
2. **Expected**: within a moment, a yellow excavator drives in from the left or the right along the bottom
   edge. It stops 2–4 times; at each stop the bucket goes down, drags toward the machine and lifts, leaving a
   dug patch. It drives off the other side with a heaped bucket. On a 1440 px window the whole trip takes about
   20 s or less.
3. Switch the playground stage to **dark**, and then **light**, and repeat. The machine must be easy to see on
   both (SC-005).
4. While it drives, click its body. **Expected**: it stops for about one second and waves its bucket. Clicking
   again while it waves restarts the wave but doesn't make it longer.
5. Click just beside the machine, in empty space next to the arm. **Expected**: the page gets the click; for
   example, a link there is followed.

## 3. The real trigger (no Dig now)

In the playground, or in the plain-HTML example with `data-digger` added to the script tag
(`examples/plain-html/index.html`), leave the page open on a window about 1440 px wide.

**Expected**:

- After about 4 minutes, once the bottom snow is deep, the excavator comes by itself.
- After its trip, the dug spots are lower than the snow beside them.
- It doesn't come back until the snow has built up again, about 4 more minutes. It never comes on a timer.

## 4. Edge cases by hand

| Do this | Expected |
|---------|----------|
| Turn on the OS setting "Reduce motion" and reload | no snow and no excavator; **Dig now** does nothing |
| Set `ground` to false (`data-ground="false"`) | no Excavator switch in the ❄ menu; **Dig now** does nothing |
| Narrow the window below 480 px during a trip | the excavator disappears at once |
| ❄ menu → Pause during a trip, then Resume | it freezes in place, then carries on |
| ❄ menu → Melt the snow during a trip | the trip finishes; no new one starts |
| ❄ menu → Restart during a trip | the snow restarts empty and the excavator is gone |
| ❄ menu → turn off Excavator during a trip | it disappears; the dug patches stay |
| Switch to another tab for 30 s during a trip, then come back | it continues from where it was, without jumping |
| Turn on the Snowman, then dig near him | the machine passes in front of him, and digging can uncover him |
| Click Santa so a present lands, then dig under it | the present sinks to the lower snow |

## 5. CLI

```bash
cd examples/next-demo && npx react-let-it-snow init
```

**Expected**:

- A question "Excavator that digs away the snow when it gets deep" comes right after the snowman question,
  default no.
- Answering yes puts `digger` in the generated `<LetItSnow … />` tag, and the summary shows `Excavator: on`.
- `init --yes` leaves the tag as in 0.7.0.

Undo afterwards with `npx react-let-it-snow remove`, or with git.
