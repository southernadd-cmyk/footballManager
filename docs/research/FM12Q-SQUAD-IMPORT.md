# FM12Q — 1990/91 squads in new careers

New careers, and every computer club, now start with the researched 1990/91 opening squads. The maintainer cleared the release gate in FM12K, including source reuse permission, on 18 December 2026.

## What new careers use
- **Real players:** every reviewed player in `research/opening-squads-1990-91.json` is included: 2,023 players at all 92 clubs.
  - Players come in unchanged, in source order, with their stable research IDs (`h:` plus the first 12 hex characters).
  - The 42 candidates with review flags (low confidence, unknown birth date, under 16, senior registration questions) stay in the research and are not used.
  - Complete squads are not trimmed. Some clubs start with up to 30 players, and Man Utd have five keepers.
- **Generated file:** `tools/build-squads.cjs` writes the data to `fm-squads.js`. CI runs `--check`, so the game data cannot drift from the research.
- **Ratings are gameplay estimates, not history.**
  - 438 players the game had already rated (same name, club and role in the recovered archive) keep that rating: David Seaman 19, Tony Adams 19.
  - Everyone else gets the archive's median for their division (13, 10, 7 and 6 for divisions 1 to 4). Age moves this: 18 and under −2, 19–20 −1, 24–30 +1, 33 and over −1. A fixed variation of at most one point is added.
  - Each player records which applies (`ratingSource`). Values follow the existing value scale.
- **Older squads:** the earlier squads (`legacySquad`, `SQUAD_TEMPLATES`, `HISTORICAL_STARTERS`) stay for the research comparison tools and as a fallback. New careers no longer use them.

## Temporary academy players
Academy players are added only where a club needs them:
- two goalkeepers
- enough players in each role for every formation, including 4-2-4, plus one spare for an injury or ban: GK 2, D 6, M 6, A 5
- at least 20 players in all

That adds 111 academy players across the league. Hull, West Brom, Cambridge, Chester, Southend, Carlisle, Darlington, Hartlepool, Northampton and Rochdale each get an academy keeper.

- **Clearly fictional:**
  - Every academy player has `source: 'academy'` and `temporary: true`.
  - The squad screen shows "(academy)", and the screen reader says "academy player".
  - They are never offered in the transfer market.
- **Names and ratings:**
  - Names are realistic but made up. A name is never reused from any researched player in the league, or from anyone else in the squad.
  - Ages are 16 to 19 at the 25 August 1990 cut-off.
  - Ratings are modest for the division: about 10, 8, 5 and 4 for divisions 1 to 4, ±1.
  - Generation is deterministic, so the same club always gets the same academy.
- **Emergency cover:** the cover added when bans and injuries leave no legal XI uses the same labelled academy players.
- **Future imports:** academy players are worked out from the data whenever a squad is built. When the research adds a real player, the academy player covering that gap disappears from new careers automatically; a test checks this with an extra keeper at Hull.
- **Existing saves:** they keep the squads they were saved with, and nothing is rebuilt on load.

## Validation
- **Full seasons:** `node research/validate-historical-seasons.cjs` now validates the squads the game actually uses. All 92 clubs complete a full season through the real career controller with both seeds, covering:
  - 4,072 league and 331 cup matches
  - 4,403 halftime substitutions and 440 save/reload checks
  - deliberate keeper injuries and red cards
  - formation rotation

  No club needed emergency cover (18 did with the research squads alone).
- **Opening checks:** at the start, every club must have:
  - all its reviewed players, unchanged
  - two keepers, every formation with a spare in each role, and at least 20 players
  - correctly labelled academy players with no duplicate names
- **Baseline tests:** they cover the import, academy rules, deterministic generation, automatic removal when real players are added, unchanged saves, the transfer market and the labels.
- **Benchmarks:** the engine and season benchmarks now load the new squads.

## Still open
- The 42 withheld candidates need research before they can be added; adding one is a research change followed by `node tools/build-squads.cjs`.
- Squads above 24 can't sign without releasing someone (the existing limit). Wages for the larger first-division squads are higher than before.
