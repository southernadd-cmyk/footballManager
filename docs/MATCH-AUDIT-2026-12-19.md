# Match engine and commentary audit — 19 December 2026

Both match engines were played in Node from real career fixtures:
- **The graphical match:** the shipped `spatial-worker.mjs` driven through the same bridge as the page (`fm-spatial-playback.js`, `fm-match-timeline.js`, `fm-match-presentation.js`).
- **The text match:** `simMatch` in `fm-match.js`.

## Critical

- **A scored penalty crashes the graphical match.** The engine's `penalty` event (outcome `goal`) already carries the new score, before the `goal` event that follows it. The bridge rejects any score change on a non-goal event, throws "Score changed without goal", and the career can only restart the match as a text match. This happened in **8 of 30 matches** (27%).

## Graphical match commentary

What a player sees and hears is the key events only (shots, saves, cards, corners, fouls), one per moment, with priority lines spoken. In one Mansfield v Exeter match:

- **Every free kick and corner is announced twice**, because the award and the kick are separate events with the same text.
- **Raw engine words leak through:**
  - "Mark Kearney: injury."
  - "Mansfield: George Foster: blocked shot." The team named is the blocker's, so it reads as if Mansfield shot.
- **Grammar:** "1 minutes."
- **Every chance is two flat lines** ("Gordon Hobson shoots. Gordon Hobson misses."). There's no build-up, no assist, and no distance, angle or header. A save never says how good it was.
- **No context:** nothing says who's leading, what a goal means (equaliser, winner, consolation), when it's late, or how the match is going.
- **No half-time or full-time summary** (shots, on target, corners, possession).
- **Overall:** about 4,800 commentary lines a match from only 28–43 templates. The text log under the pitch is almost all passes, "receives the ball" and "challenge".

## Text match commentary

- **Fixed templates every time:**
  - "X controls the ball for Mansfield."
  - "X passes to Y."
  - "Y shoots for Mansfield!"
  - "GOAL! Y scores for Mansfield!"
- **Every move is the same shape:** one or two passes, then a shot. There are no corners, free kicks, headers, long shots, penalties or one-on-ones, and no assists named.
- **No context**, the same as the graphical match: no score situation, no time pressure, no summaries.

## Graphical engine statistics

10 matches with four different home clubs, per match, both sides together:

| | Graphical match | 1990s English league (approx.) |
|---|---|---|
| Goals | 2.3 | 2.6 |
| Shots | 20.5 | 22–25 |
| Saves | 4.4 | 6–7 |
| Corners | 12.4 (24.8 events, each counted twice) | 10–11 |
| Fouls | 15.2 | 22–25 |
| Yellow cards | 4.1 | 2–3 |
| **Red cards** | **1.0** | **about 0.1** |
| **Offsides** | **0.2** | **5–8 (offside traps were common)** |
| Penalties | 0.4 | about 0.25 |

- **Red cards** are about ten times too common.
- **Offside** almost never happens.
- **Saves** are low for the number of shots.
- **Fouls** are a bit low.

## Plan

1. **Fix the scored-penalty crash.** Done in the playback bridge, so no engine rebuild is needed; regression test from the real event sequence.
2. **Graphical match commentary.** One commentary writer for the key events:
   - one line per set piece
   - plain words for engine events, with the right team named
   - chances described from the build-up, the assist, where the shot came from and whether it was headed
   - saves graded
   - goals in their score context
   - varied phrasing
   - half-time and full-time summaries with match statistics
   - a cleaner text log under the pitch
3. **Text match commentary and chances.**
   - The same writer and style.
   - Chances get types: open play, corner, free kick, header, long shot, penalty, one-on-one, each with matching build-up. Expected goals stay as measured in FM16.
4. **Graphical engine realism.** Bring red cards, offside, saves and fouls into the era's range:
   - Change the patched engine (`tools/research/patch-era-engine.cjs` and the adapter).
   - Rebuild the worker.
   - Measure with the Node harness and the spatial tests.
