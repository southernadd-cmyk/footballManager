# FM26 — Graphical engine realism: discipline and offside

Step 4 of the match audit (`MATCH-AUDIT-2026-12-19.md`).

All changes are in the era patch (`tools/research/patch-era-engine.cjs`), applied to the pinned engine at build time. The tuning lives in two constants in the patched source, `ERA_DISCIPLINE` and `ERA_OFFSIDE`.

## What was wrong

- **Red cards** were about ten times too common: 1.1 a match. Most were second yellows. A booked player fouled as often as before and was booked again just as readily.
- **Offside** almost never happened: 0.2 a match. Runners always aimed to stay a metre onside, and passers chose an offside team-mate only 0.6% of the time.
- **Fouls** were low (15 a match), and so were saves (4.3).

## The changes

- **Discipline** (`ERA_DISCIPLINE`):
  - Fouls ×1.55.
  - A booked player fouls ×0.6 as often.
  - Cautions per foul ×0.5, and a second caution for the same player ×0.3.
  - Serious foul play ×0.35.
  - In-box fouls ×0.6, which keeps penalties at about one every four matches.
  - A foul that denies a clear goalscoring chance is now a referee's judgement: a sending-off 25% of the time, not always.
- **Offside** (`ERA_OFFSIDE`):
  - **Mistimed runs.** A forward's run now has short, clock-driven spells (45% of each 40-second cycle, offset per player) when he drifts 2 m beyond the line rather than staying 1 m onside. The spell depends only on the match clock and the player, so a seed replays exactly.
  - **Misjudged passes.** A passer plays to an offside team-mate 40% of the time, plus up to 30% more with poor decisions and vision.
- **Commentary:** offside lines now have three wordings, one naming the side that gets the free kick.

## Measured

The same 48 matches from real career fixtures (6 clubs × 8 seeds), per match:

| | Before | After | 1990s English league (approx.) |
|---|---|---|---|
| Goals | 2.17 | 2.27 | 2.6 |
| Shots | 21.2 | 22.9 | 22–25 |
| Saves | 4.3 | 5.2 | 6–7 |
| Fouls | 15.4 | 23.8 | 22–25 |
| Yellow cards | 3.1 | 2.8 | 2–3 |
| **Red cards** | **1.10** | **0.17** | about 0.1–0.2 |
| Of which second yellows | 0.71 | 0.02 | |
| **Offsides** | **0.19** | **4.81** | 5–8 |
| Penalties | 0.40 | 0.25 | about 0.25 |
| Corners | 12.6 | 13.8 | 10–11 |

Saves rose without any change to shooting or goalkeeping, because there are more fouls and set pieces and fewer counter-chances. Goals barely moved.

## Checked

- **Engine tests:** every one passes with `node tools/build-spatial-worker.cjs --test`. The discipline test now scripts the referee's denial judgement as an extra roll, and has a new case where the defender is spared.
- **Site tests:** all 136 pass, including the new offside wording.
- **Crash check:** 30 graphical matches from real fixtures all finish.
- **Browser:** the rebuilt worker plays a match to full time with the summary and no console errors.
