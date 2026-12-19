# No-scroll layout

Step 2 of [the engine, layout and accessibility audit](AUDIT-2026-12-19-ENGINE-UI-ACCESS.md).

**The requirement:** the switch hub's routine screens must not scroll in a fixed viewport over 600 px wide and at least 420 px tall. The game now meets that on every screen. It also fits on the phone size the hub checks (390×844), which the hub would allow to scroll.

## How each screen fits

All of this is CSS in `index.html`. Layouts:
- **Wide screens, 900 px and over:** pre-match, cup draw, season review and transfer-offer screens use the spare width, up to 1,180 px instead of 800 px.
  - Pre-match: the comparison, team news and opposition report sit side by side, with the buttons below.
  - Cup draw: the ties are listed in two columns.
  - Season review: panels in two columns, with the four buttons in one row.
  - Player and offer screens: the details are in two columns.
- **Portrait tablet, 601–899 px:** pre-match uses two columns.
- **Wide but short, 700 px+ wide and under 650 px tall:** every screen's buttons move into a column beside the content instead of below it. Between 700 and 999 px wide this would squeeze the transfer, finance, pre-match and season screens, so their buttons stay below as a compact grid.
- **Very short, under 540 px tall:** tighter spacing and two-column details. Below 1,100 px wide, text also drops from 18 px to 15 px. Buttons stay at least 34 px tall, above the WCAG 2.2 minimum of 24 px.
- **Phones:** the career bar stays on one row and the hub's rows are tighter.

## Paged screens

Two screens split into two pages behind one button rather than scroll:

| Screen | When | Button | Second page |
|---|---|---|---|
| Pre-match | compact: a phone or under 650 px tall | **Opposition report** / **Match overview** | the opposition report |
| Season review | compact, or under 900 px wide | **Around the league** / **Your season** | the league round-up and club history |

- **Scanning:** the page button is a normal choice in the scan, placed before Back. Pressing it reads the new page aloud, and the highlight stays on it.
- **How it works:** the page shown is a class on the container (`paged`, `show-b`), so CSS hides the other page.

## Squad selection

Squad selection has one page per position, and a position that doesn't fit the window splits into parts. See [WCAG-2-2-AA.md](WCAG-2-2-AA.md#squad-selection-by-position).

## Club history

The season review's history panel shows the latest 8 seasons, or 6 on windows under 540 px tall. It then says how many there are in total. **Read season review** still reads every season.

## Checking it

**Repeatable browser audit:** `tools/layout-audit.js`. Load a career in the browser, paste the file into the console (or `eval` it), resize the window and run `layoutAudit()`.
- It opens 26 screen states, including both pages of each paged screen and a career with a 20-season history.
- For each one it reports page overflow, sideways overflow and any visible button below the fold.
- It switches saving off first.

**Tests:** `tests/baseline.test.cjs` has three "no-scroll" tests:
- compact pre-match and season review page with one button, and wide screens show everything
- the history panel shows the latest seasons, and the spoken review reads all of them
- the audit covers every `show…` screen the game has. The match screens are left out because they fill the viewport by design.

**Results on 19 December 2026:** no failures in any of the 26 states at these 14 sizes:

| Kind | Sizes |
|---|---|
| The hub's seven | 1920×1080, 1753×772, 1366×768, 1280×720, 1024×768, 768×1024, 390×844 |
| Short windows | 1024×600, 1280×480, 800×480, 1280×420, 1024×420, 800×420, 700×420 |

The text match, graphical match and match options also fit at 700×420, 1280×420 and 390×844.

## Not covered yet

- **Larger text and browser zoom:** done in step 3 ([WCAG-2-2-AA.md](WCAG-2-2-AA.md)). `layoutAudit({modes: true})` checks high contrast and large text too.
