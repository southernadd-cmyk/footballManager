# WCAG 2.2 AA

Step 3 of [the engine, layout and accessibility audit](AUDIT-2026-12-19-ENGINE-UI-ACCESS.md). The audit found the gaps listed below. This page records what fixes each one and how it was checked. Squad selection also changed in this step, so that each position fits on one page (see the end).

## What changed

All in `index.html`.

| Gap | Fix | WCAG |
|---|---|---|
| No landmark or page heading | `#app` is the `main` landmark, with one visually hidden `<h1>`. Every screen has an `<h2>`; the main menu and club office headings are visually hidden. | 1.3.1, 2.4.6 |
| Screen changes didn't move focus or title | A new screen sets the page title to its heading ("League Table — Football Manager 1990") and moves focus to that heading. Redrawing the same screen (a new page of a list, a changed setting) puts focus back on the button with the same label, so keyboard and screen-reader users don't lose their place. | 2.4.2, 2.4.3 |
| Selected and unavailable states only shown visually | Player picks carry `aria-pressed`. Buttons drawn as unavailable carry `aria-disabled`. | 4.1.2 |
| Game messages only spoken by the game's own voice | When the game's speech is off, messages such as "Squad full" go to a polite live region and the status line, so screen readers announce them. | 4.1.3 |
| No reduced-motion CSS | `prefers-reduced-motion` turns off CSS animation and transitions. The match view already followed it. | 2.3.3 |
| No forced-colours support | Under Windows High Contrast, every control and panel keeps a system-colour border. The scan highlight uses `Highlight`, picks get a double border, and unavailable choices use `GrayText`. | 1.4.11 |
| No high-contrast or larger-text mode | Two new main-menu choices, both saved with the career's settings (`fm-display`, a contract record like the scan settings). | 1.4.3, 1.4.4 |
| Status line could wrap and push the page | The status line stays on one line. | 1.4.10 |

**High contrast** uses black, white and yellow, with a white border on every control and a yellow scan highlight with black text. It follows the system's "more contrast" setting until the player chooses.

**Larger text** is 20 px instead of 17 px, and pre-match and the season review split into two pages, as on small screens.
- **Windows under 650 px tall:** large text keeps the standard sizes. Those windows already use the tightest layout, and larger text wouldn't fit.
- **Phones:** large text stays on and screens may scroll. The switch hub allows scrolling below 600 px wide.

Visible focus already had a 3 px dashed outline, and target sizes and text contrast already passed.

## Checking it

**Layout audit:** `tools/layout-audit.js` now takes `layoutAudit({modes: true})`. That checks every screen in standard, high contrast, large text and both together, then puts the display back.
- **Large-text results:** no failures in any of the four modes at the hub's six sizes over 600 px wide and the seven short sizes (see [NO-SCROLL-LAYOUT.md](NO-SCROLL-LAYOUT.md)).
- **Phone (390×844):** standard and high contrast fit; large text scrolls, as allowed.

**WCAG audit:** `tools/wcag-audit.js` is new. Load `tools/layout-audit.js` first, then run `wcagAudit()`, or `wcagAudit({spacing: true})` for text spacing. In standard and high contrast, on every screen the layout audit opens, it reports:
- text under 4.5:1 contrast, or under 3:1 for large text, measured against the colour actually behind it
- control borders under 3:1, unless the control's fill gives that contrast
- buttons smaller than 24 × 24 px
- sideways overflow
- with `spacing`: text cut off under the 1.4.12 text-spacing values

I planted a low-contrast heading and undersized buttons and it caught them, so its clean results can be trusted.

| Check | Size | Result |
|---|---|---|
| Contrast, borders, target size | 1280×720, 1024×420 | no problems |
| Reflow (1.4.10), 400% zoom equivalent | 320×640 | no sideways overflow, no problems |
| Text spacing (1.4.12) | 1280×720 and 320×640 | no text cut off |

**Focus checks in the browser:**
- A new screen focuses its `<h2>` and sets the title.
- After "Next players" or "Next table page", focus stays on that button.
- Back to the club office focuses its heading.

**Focus not obscured (2.4.11):** no screen scrolls and nothing is sticky, so the focused control is always fully in view.

**Tests in `tests/baseline.test.cjs`:**
- the landmark, `<h1>` and a heading for every screen
- contrast and text-size choices: applied, saved, and large text pages pre-match
- `aria-pressed` on player picks and `aria-disabled` on unavailable buttons
- the live region for messages when speech is off

**Not checked:**
- **Windows High Contrast:** the forced-colours CSS was reviewed but not rendered, because the browser pane can't emulate it.
- **Screen readers:** a pass with a real screen reader (NVDA or Narrator on Windows, VoiceOver on iPad) is still to do. The browser's accessibility tree shows the main landmark, both headings, the status region and named buttons.

## Squad selection by position

The squad screen now shows one position per page: goalkeepers, defenders, midfielders, forwards. It used to show five players a page, or three on small screens.

- **The page label:** for example "Defenders — 3 of 4 picked · page 2 of 4", so each page says what the formation needs.
- **Opening page:** the first position the formation is short of, otherwise the goalkeepers.
- **Next and Previous:** they name the position they go to ("Next: Midfielders") and wrap round, so any position is at most two presses away.
- **Layout:** players sit in as many columns as the width allows.
- **Big positions:** if a position doesn't fit the window, for example after signing lots of defenders, the page measures itself after drawing and splits that position into parts ("More defenders", "Earlier defenders"). That way no window or text size scrolls.

The layout audit has two new states with 12 defenders (the first part and the last), and both fit at every size above.
