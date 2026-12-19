# FM19 — Tidy-up (audit step 7)

Housekeeping from the December 2026 audit (I16 and the code items). The game itself plays the same.

## What changed

- **Old squad data out of the game (about 313 KB).**
  - The squads from before the 1990/91 research import now live in `research/legacy-squads.js`: `SQUAD_TEMPLATES`, the candidate lists, opening-day evidence and the legacy builders.
  - The game doesn't load that file. `fm-data.js` went from 198 KB to 2 KB, and `fm-era.js` from 150 KB to 34 KB.
  - All 92 clubs have researched squads. If one were ever missing, `makeSquad` would build an academy squad, unless the research file is loaded.
  - These load the archive: `tools/build-squads.cjs`, `tools/roster-audit.cjs`, `research/preview-roster-integration.cjs`, and the archive tests (`game(true)`).
- **Only the game is published.**
  - `tools/build-site.cjs` copies the page, its scripts and worker (read from `index.html`, so a new script can't be missed), the icon, the hub listing and cover, and the worker's licence into `_site/`.
  - The deploy stamps and publishes that folder. Research data, tools, tests and docs are no longer on the site: 14 files, about 526 KB.
- **Names are escaped.** Every club and player name written into a screen as HTML now goes through `esc()`. That covers the status bar, squad list, pre-match, scoreboard, table, hub fixture, finances and season card. A test plants markup in a player's name and checks that eleven screens show it as text.
- **Behaviour tests instead of source matching.**
  - `tests/fake-dom.cjs` is a small stand-in DOM built from `index.html`'s structure, so screens render in Node and tests press their buttons (`game({dom:true})`, `g.press(label)`).
  - 20 source-text checks became behaviour tests, among them:
    - the status bar and hub office
    - table zones and the ★
    - screen titles
    - the academy label
    - the season prize being paid once
    - the embargo and registration
    - selling to a new club
    - a sending-off carried through the classic match screen into a ban
    - the opponent's line-up and tactics
    - the information screens
    - the transfer offer
  - 23 source checks remain. They cover what Node can't run: the graphical match's worker and recovery, the CSS, the page's script order and the hub-launch warning.
- **CI merged.**
  - The historical-season workflow is folded into FM regression, which now runs every test file.
  - The 17-second historical replay runs one seed on pull requests and both seeds on main (`FM_HISTORICAL_SEEDS`).
  - The engine-trials workflow no longer repeats the spatial tests that FM regression already runs; it keeps its performance log and worker bundle.
  - The classic match benchmark (`tools/classic-benchmark.cjs --check`) is now in CI.
- **Docs.**
  - PRODUCT-SPEC §8 shows each stage's real status and explains how the audit write-ups are numbered.
  - The fifteen FM12 squad-research logs moved to `docs/research/`.
  - The audit plan is marked complete.

## Checked

- 117 tests pass, including the new site test and the names test.
- `tools/build-squads.cjs --check` reports the squads up to date, and the roster audit and roster preview both run.
- A locally built, stamped `_site` ran in the browser: scripts loaded at their hashed addresses, the graphical match worker played, the old archive wasn't loaded, and there were no console errors.
