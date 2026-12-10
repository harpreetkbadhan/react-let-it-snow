---
name: react-let-it-snow
description: Pull the cracker, and December spills out across the page.
colors:
  cloth: "oklch(31% 0.065 165)"
  cloth-deep: "oklch(25% 0.055 165)"
  cloth-band: "oklch(33.5% 0.068 165)"
  red: "oklch(52% 0.21 25)"
  red-deep: "oklch(40% 0.17 22)"
  red-lit: "oklch(46% 0.19 24)"
  gold: "oklch(78% 0.12 85)"
  gold-deep: "oklch(60% 0.11 80)"
  gold-lit: "oklch(90% 0.08 92)"
  tissue: "oklch(88% 0.15 100)"
  paper: "oklch(97% 0.008 95)"
  ink: "oklch(22% 0.02 165)"
  ink-soft: "oklch(42% 0.03 165)"
  on-cloth: "oklch(96% 0.01 95)"
  on-cloth-soft: "oklch(91% 0.045 140)"
  rule: "oklch(96% 0.01 95 / 0.18)"
  focus: "oklch(90% 0.15 100)"
typography:
  display:
    fontFamily: "Abril Fatface, Didot, Georgia, serif"
    fontSize: "clamp(3.25rem, 6.2vw, 6rem)"
    fontWeight: 400
    lineHeight: 0.92
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Abril Fatface, Didot, Georgia, serif"
    fontSize: "clamp(2.6rem, 5.4vw, 4.75rem)"
    fontWeight: 400
    lineHeight: 0.98
  title:
    fontFamily: "Abril Fatface, Didot, Georgia, serif"
    fontSize: "clamp(2rem, 3.2vw, 2.9rem)"
    fontWeight: 400
    lineHeight: 1.02
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 700
    lineHeight: 1.3
  code:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  slip: "4px"
  photo: "10px"
  key: "12px"
  toy: "18px"
  tray: "22px"
  pill: "999px"
spacing:
  s1: "4px"
  s2: "8px"
  s3: "12px"
  s4: "16px"
  s5: "24px"
  s6: "40px"
  s7: "64px"
  s8: "96px"
  s9: "144px"
components:
  button-copy:
    backgroundColor: "{colors.red}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-copy-hover:
    backgroundColor: "{colors.red-lit}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    height: "48px"
  button-ink-hover:
    backgroundColor: "{colors.ink-soft}"
  button-pull:
    textColor: "{colors.gold}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "52px"
  button-pull-hover:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
  key:
    backgroundColor: "oklch(28% 0.05 165)"
    textColor: "{colors.on-cloth-soft}"
    rounded: "{rounded.key}"
    padding: "0 16px"
    height: "52px"
  key-lit:
    backgroundColor: "{colors.tissue}"
    textColor: "{colors.ink}"
  key-act:
    backgroundColor: "{colors.red-deep}"
    textColor: "{colors.paper}"
  slip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.slip}"
    padding: "24px"
  toy:
    backgroundColor: "{colors.red}"
    textColor: "{colors.paper}"
    rounded: "{rounded.toy}"
    padding: "40px"
---

# Design System: react-let-it-snow

## Overview

**Creative North Star: "The Christmas Cracker"**

The page is a party cracker laid across a crepe tablecloth. The ground is evergreen cloth with soft vertical crepe bands and a faint crinkle; across the first viewport lies a red crepe cracker with pleated foil-gold ends, a printed gold band carrying the product's facts, and a tissue-yellow paper crown tilted beside the headline. Pulling it (drag either end, or the Pull button) snaps it apart: shreds burst, the halves fall away, the crown lifts and the real snow thickens. Everything below is what fell out.

Every surface is a party material, not a UI surface. Copy-and-paste text lives on white joke slips set slightly askew; options are lit tissue keys in one dark tray; real captures sit in gold frames with paper-slip captions; the closing band is the cracker's red. The world refuses the dark developer-tool hero, the code box on a void, and the feature-card grid.

**Key Characteristics:**
- Evergreen crepe cloth ground, red crepe and foil gold as the object colours, tissue yellow as the lit state.
- Abril Fatface display in foil gold; Figtree for everything spoken; JetBrains Mono only for real code.
- Paper slips rotated between -2deg and 1deg, never square to the grid.
- Drawn materials (SVG foil ends, turbulence-noise crepe) rather than photographs of props.
- Soft, warm, downward shadows from an overhead light; no hard offsets.

## Colors

A table-setting palette: deep evergreen cloth, cracker red, foil gold, tissue yellow and white paper, all in OKLCH with green-tinted neutrals.

### Primary
- **Cracker Red** (`red`): the cracker tube, the Copy button (the page's one primary action), the toy panel. `red-lit` is its hover; `red-deep` is the closing band, the weather keys and slip captions.

### Secondary
- **Foil Gold** (`gold`): all display headings, the wordmark, the printed cracker band, photo frames, the outlined Pull button, the gold section rules. `gold-deep` draws the 6px borders around the inside section and the scrollbar; `gold-lit` appears only in shreds.

### Tertiary
- **Tissue Yellow** (`tissue`): the paper crown, the pressed state of a key, the "Snap!" burst, the closing headline and its Pull button, text selection. It means "lit" or "pulled".

### Neutral
- **Evergreen Cloth** (`cloth`, `cloth-band`): the body ground, banded 96px/92px in a repeating gradient. **Deep Cloth** (`cloth-deep`): the "inside" section and the dark key tray family.
- **Slip Paper** (`paper`) with **Ink** (`ink`, `ink-soft`): every slip, caption tag and the skip link.
- **On-cloth** (`on-cloth`, `on-cloth-soft`): body copy and nav on the green; `rule` is the hairline over the seasons list.

### Named Rules
**The Lit Tissue Rule.** Tissue yellow marks only something that is on, pulled or celebrating: a pressed key, the crown, the snap, display type on red. It is never a background for running text.

**The Red Is Pull Rule.** Filled cracker red carries the single copy action; secondary actions are ink pills or gold outlines.

## Typography

**Display Font:** Abril Fatface (Didot, Georgia fallback), set at weight 400 in foil gold with tight leading. It is the printed type on a cracker box.
**Body Font:** Figtree (system-ui fallback) at 400, 500 and 700.
**Code Font:** JetBrains Mono, for install commands and option values only.

### Hierarchy
- **Display** (400, clamp(3.25rem, 6.2vw, 6rem), 0.92, -0.01em, max 9.5ch): the hero headline only, with a soft dark text shadow. The closing "Pull another." uses the same face at up to 8.5rem in tissue.
- **Headline** (400, clamp(2.6rem, 5.4vw, 4.75rem), 0.98, max 16ch): section h2s, gold, balanced.
- **Title** (400, clamp(2rem, 3.2vw, 2.9rem), 1.02): the toy panel statement; the season values use the same face at clamp(1.3rem, 2vw, 1.75rem).
- **Body** (400, 17px, 1.6): running copy; ledes at 18 to 21px, max 40 to 52ch.
- **Label** (700, 15px, 1.3): slip captions in red-deep; buttons at 700 16px; band facts at 700 clamp(10px, 1.02vw, 15px).
- **Code** (400, 15 to 22px): commands on slips, never decorative.

### Named Rules
**The Mono Means Paste Rule.** JetBrains Mono appears only on text a visitor would type or paste (commands, `season="..."` values, `data-snow-pile`).

## Layout

Content wraps at 1320px with a fluid gutter of clamp(20px, 4vw, 64px). Spacing runs on the s1 to s9 scale (4, 8, 12, 16, 24, 40, 64, 96, 144px); sections breathe at s9 top and s8 to s9 bottom. The hero fills the viewport: headline and crown on a two-column top row, the full-bleed cracker across the middle, Pull button and hero slip centred beneath. The inside section splits 7fr/5fr (code slip, toy). Captures use a 12-column grid with a 7-column lead spanning two 300px rows. Install slips sit in three columns, the middle one dropped by s5. One breakpoint at 60rem collapses every grid to one column, stacks the band facts, shrinks the cracker to 104px and pins the crown top right.

## Elevation & Depth

Depth comes from an overhead room light: soft, dark-green, downward shadows under paper and props, plus drop-shadow filters on the SVG crown and foil ends. The cracker tube and band are lit by vertical gradients (highlight across the top, shadow beneath) rather than shadows alone.

**Shadow Vocabulary:**
- Slip: `0 18px 30px -14px oklch(10% 0.04 165 / 0.75)`.
- Copy button: `0 6px 14px -6px oklch(12% 0.03 165 / 0.7)`.
- Tube: `0 26px 30px -16px oklch(10% 0.04 165 / 0.8)`.
- Photo frame: `0 0 0 6px var(--gold), 0 26px 40px -20px oklch(10% 0.04 165 / 0.9)`.
- Key: `0 3px 6px -2px oklch(10% 0.03 165 / 0.7)`, lit `0 6px 14px -4px oklch(10% 0.03 165 / 0.8)`, pressed `0 1px 2px -1px`.
- Foil end / crown: `drop-shadow(0 14-18px 18px oklch(12-15% 0.04 165 / 0.55))`.

**The Overhead Light Rule.** Every shadow falls straight down with a negative spread and a green-black tint; none offsets sideways.

## Shapes

Paper is nearly square (4px slips, 3px caption tags) and always slightly rotated. Controls are full pills (999px). Keys are 12px, sitting in a 22px tray. Photo frames are 10px with a 6px gold ring; the toy panel is 18px with an 8px inset gold border. The cracker's foil ends are authored SVG polygons (alternating `foil-a`/`foil-b` gradients with pale crimp lines and a gathered red neck); the crown is a single zigzag path with a fold line. Section edges are 6px gold or gold-deep borders, like ribbon.

## Components

**Cracker (signature).** Two halves meet in the middle; each is an SVG foil end plus a crepe tube (turbulence noise over a red vertical gradient). A gold foil band runs edge to edge carrying five facts in 700 Figtree. Drag either end or press Pull: halves translate out and down by 7vw/9vh, rotate about 9deg and scale to 0.86 over 0.9s on the shared ease; ten paper shreds fly; "Snap!" pops in tissue display type.

**Joke slip.** White paper, ink text, 24px padding (40px for the code slip), 4px radius, slip shadow, rotation between -2deg and 1deg. Caption in red-deep 700 Figtree, command in mono, Copy button inline. A live `copy-status` line follows. The hero slip straightens and lifts on snap.

**Copy button.** Cracker-red pill, 48px tall, 700 16px paper text, presses down 1px and to 0.98. The ink pill variant serves secondary copy actions on paper.

**Pull button.** 52px gold-outlined pill on cloth that fills gold on hover; on the red closing band it becomes tissue.

**Tissue keys.** One unbroken, horizontally scrolling row inside a dark 22px tray, grouped in sets 4px apart. Unlit keys are dark cloth; pressed keys light up tissue (icy, candy and gold keys light in their own snow colour). Weather keys are red-deep and stay disabled until the snow is running. Hover brightens, active sinks 2px.

**Toy panel.** Cracker red with an inset 8px gold border, a tissue display statement and paper body text.

**Gold-framed capture.** A real screenshot in a 10px frame with a 6px gold ring and a paper caption tag rotated -1.5deg bottom left.

**Focus.** All interactive elements take a 3px tissue-yellow outline offset 3px.

## Do's and Don'ts

### Do:
- **Do** set headings in Abril Fatface 400 in `gold` on cloth, `tissue` on red.
- **Do** put anything copyable on a `paper` slip with a slight rotation and the slip shadow.
- **Do** keep the one filled `red` pill for the copy action.
- **Do** draw materials (foil, crepe, tissue) in SVG and gradients, and show the product only through real captures.
- **Do** stop all transitions and the snap animation under reduced motion; the page stays complete.

### Don't:
- **Don't** use tissue yellow as a text background or for anything that is not lit, pulled or celebrating.
- **Don't** use JetBrains Mono for labels, kickers or decoration; it is for pasteable text only.
- **Don't** add small uppercase eyebrows above headings, hard offset shadows, glyph icons, or feature-card grids.
- **Don't** set a dark code box on a void as a hero; code lives on paper.
- **Don't** invent counts, testimonials or logos to fill the cracker band.
