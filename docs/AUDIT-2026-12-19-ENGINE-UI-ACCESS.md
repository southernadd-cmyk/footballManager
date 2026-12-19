# Audit: match engine finishing, no-scroll layout and accessibility — 19 December 2026

The request has three parts: players run at the goalkeeper; there should be no scrolling; and the game should comply fully with WCAG and Benny's hub.

**Sources for the hub rules:**
- Switch Game Hub, `accessibility.md`.
- Benny's Accessibility Hub, `bennyshub/ACCESSIBILITY.md` in the NARBEHOUSE site repo.

Both are linked from `docs/PRODUCT-SPEC.md`.

## 1. Players run at the goalkeeper

12 graphical matches, about 300 shots, using the live engine:

| | Graphical match | 1990s English league (approx.) |
|---|---|---|
| Median shot distance | 6–7 m | 15–17 m |
| 90% of shots inside | 12 m | — |
| Shots from outside the box | 3% | 35–40% |
| Shots taken within 4 m of the keeper | 62% | rare |

Attackers carry the ball almost onto the goalkeeper before shooting. That's why so many chances end as one-on-one blocks, and why long shots and edge-of-box finishes are missing.

**Likely cause:** shot decisions are driven by chance quality, which keeps rising as the shooter gets closer. Nothing in the decision weighs the keeper or defenders closing in, or a good chance at range, against carrying on.

## 2. Scrolling

Every screen was measured in the browser at the switch hub's audit sizes. The table shows pixels of overflow and buttons pushed off screen. Screens not listed fit at every size.

| Screen | 1366×768 | 1280×720 | 1024×768 | 768×1024 | 390×844 |
|---|---|---|---|---|---|
| Pre-match | 276 px, all 6 buttons off screen | 324 px, all 6 off | 276 px, all 6 off | 20 px | 142 px, 2 of 6 off |
| Cup draw | 65 px, all 3 off | 113 px, all 3 off | 65 px, all 3 off | fits | fits |
| Season end | 82 px, 1 of 4 off | 130 px, 2 of 4 off | 82 px, 1 of 4 off | fits | 156 px, 3 of 4 off |
| Hub | fits | fits | fits | fits | 27 px |

- **What fits:** the hub, squad, team pick, table, fixtures, transfers, finances, cups, news, contracts, top scorers, player, tactics, start screen, club picker, and both match screens at 1280×720.
- **What breaks:** on pre-match, every control is below the fold at common laptop sizes. A switch user hears the buttons but can't see them.
- **Not yet built:** there's no larger-text mode, which would need its own no-scroll pass.

## 3. WCAG 2.2 AA

**Passes in an automated pass over 14 screens at 1280×720:**
- text contrast (no failures)
- target size (every control at least 44×44 px)
- accessible names (none missing)
- the page has `lang`, a title, a focus style and a live status region

**Missing:**
- **Landmarks and headings:** no `<main>` landmark and no `<h1>`. Screen headings start at `<h2>`, and screen changes don't move focus to the new screen's heading (2.4.6, 1.3.1).
- **Reduced motion:** no `prefers-reduced-motion` CSS. Only the match view reads it (2.3.3, and hub requirement §5).
- **Forced colours and contrast:** no `forced-colors` or `prefers-contrast` support (1.4.11 in Windows High Contrast).
- **Display modes:** no high-contrast or larger-text mode, though both hubs offer them and expect games to follow.
- **Reflow and zoom:** not yet verified at 320 px width, 200% text, 400% zoom and with text spacing (1.4.4, 1.4.10, 1.4.12).
- **Focus not obscured (2.4.11):** not verified when the scan highlight and keyboard focus differ.

Automated checks don't prove conformance. A manual screen-reader and keyboard pass is part of the work.

## 4. Hub compliance

**Already in place:**
- neutral scan stop (−1)
- automatic and manual modes, with manual the default
- brake, parking (off, chosen, auto), loops before parking, and wait-for-speech
- inherited Narbe scan and voice settings with origin checks
- `focusBackButton` exit
- profile saves

**Missing against Benny's "standard shape of a game" (§7) and the switch hub's integration requirements:**
- **Settings screen:** none, reachable from either the main menu or a pause menu. The standard order is:
  - Text to Speech
  - Voice
  - game options
  - Auto Scan labelled "One Switch" / "Two Switches"
  - Scan Speed 1–5 s
  - Sound
  - Reset Progress, two-step
  - Back

  Today the start screen has only a "Switch mode" toggle.
- **How to Play:** none on the main menu.
- **Help:** no **I Need Help** item in the match pause menu, saying "I need help, please!" even with speech off.
- **Exit Game:** no item on the standalone main menu. The hub version says "Return to hub".
- **Scanning details to check and fix:**
  - held Space scans backwards
  - the brake freezes on keydown
  - with parking on, new menus open parked
  - the paused choice gets a dotted outline
  - Back in nested lists returns to the same item
- **Display settings:** high contrast, larger text, reduced motion and highlight colour aren't inherited from the hub.
- **Confirmations:** every one-way action (sell, release, simulate to full time, start new season, new game over a save) needs checking for a confirmation.
- **Manifest flags:** the hub flags in `hub.config.json` stay `false`. Both specs need a live test with physical switches before they're turned on, which only a person can do.

## Plan

| Step | Work | Measure of done |
|---|---|---|
| 1 ✅ | **Finishing decisions** ([FM27-FINISHING.md](FM27-FINISHING.md)) in the era patch: shoot earlier when the keeper or defenders close in, take on good chances from the edge and from range, and pass or recycle rather than run into the keeper. | Median shot distance 13–17 m, 30–40% from outside the box, under 20% of shots within 4 m of the keeper. Goals, saves and offsides stay in range. All engine tests pass. |
| 2 ✅ | **No-scroll layout** ([NO-SCROLL-LAYOUT.md](NO-SCROLL-LAYOUT.md)): fixed-viewport screens like the hub's for widths over 600 px and heights of at least 420 px. Pre-match, cup draw and season end move to panels or pages, with buttons always on screen. | No overflow or off-screen buttons on any screen at the hub's 7 audit sizes, including larger text, with a repeatable browser audit script. |
| 3 ✅ | **WCAG 2.2 AA** ([WCAG-2-2-AA.md](WCAG-2-2-AA.md)): landmarks and an `<h1>` per screen, focus moved to the new screen, reduced-motion and forced-colours CSS, high-contrast and larger-text modes, and reflow, zoom and text-spacing checks. | Automated checks in the test suite where possible, plus a recorded manual keyboard and screen-reader pass. |
| 4 ✅ | **Hub standard shape** ([HUB-STANDARD-SHAPE.md](HUB-STANDARD-SHAPE.md)): a Settings screen in the standard order, reached from the main menu and the match pause; How to Play; I Need Help; Exit Game; two-step Reset Progress; the scanning details above; inherited display settings. | Tests for each, and the Benny shipping checklist recorded item by item. The physical-switch test is left to the maintainer. |
