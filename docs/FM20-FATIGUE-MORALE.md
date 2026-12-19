# FM20 — Fatigue and morale

From the December 2026 audit's "nice to have" list: fatigue barely mattered, and morale got stuck at the extremes. (The third part, emergency academy cover never leaving, was already fixed in FM14.) All figures are provisional game-balance choices.

## The problem, measured

One season each for six clubs, under the old rules:

- **Fatigue didn't matter.** A match cost 4 energy and a week gave 4 back. The starting eleven averaged about 19 of 20, whether you rotated or kept the same players all season.
- **Morale locked at both ends.**
  - Strong sides climbed to 20 and stayed there (Arsenal: 25 of 45 matches at 20).
  - Weak sides sank and stayed down (Sunderland and Exeter: about 40 matches at 6 or below).
  - Because morale feeds into chances, each end fed itself.

## Fitness

- **Cost:** each half played is a workload of 1 (1.25 with man-to-man marking), and energy drops by 2.5 per unit. A full match costs 5 energy, or about 6 marking man-to-man.
- **Recovery:** a league week then gives back 2 plus a quarter of what's missing. A congested cup week gives back 1 plus a tenth. A player who didn't play gets 2 more.
- **What that means:**
  - A player who starts every league match settles at 15 of 20, lower around cup ties, and 11 marking man-to-man.
  - A week out of the team brings him back to 19 or 20.
  - Energy scales a player's contribution in both match engines (skill × (0.5 + energy/40)), so an ever-present is worth about 12% less than a fresh player.
- **Tired** means energy 13 or less. Tired players show in red on the squad list, are called "tired" in the card speech and on the player screen, and are counted on the squad status line, the pre-match screen and the club status read-out.
- **Auto pick** now ranks players by what they bring to a match today, using the same skill-and-energy formula as the match engines. The old ranking (skill × energy) overrated fresh reserves. For example, it picked a skill-15 player at full energy over a skill-18 player at energy 14, who is worth more. With fatigue in play, that ranking made 5–7 changes a match and cost a top side about 10 places.
- **Opponents** field the energy of a sensibly rotated squad (15). Computer clubs' squads are never tired, so without this the managed club played every match at a disadvantage.

## Morale

- **The odds:** each match is billed as favourites, evenly matched or underdogs, comparing the two elevens' skill and energy. A 10% gap either way counts.
- **Result swings:**

| | Favourites | Even | Underdogs |
|---|---|---|---|
| Win | +2 | +3 | +4 |
| Draw | −1 | 0 | +1 |
| Defeat | −3 | −2 | −1 |

- **Damping:** rises shrink within 8 of 20, and falls within 8 of 1. After every match, morale also drifts 15% of the way back to 10.
  - An unbeaten run as favourites levels off near 16.
  - A losing run against equals levels off near 5, or 7 losing as underdogs.
  - One upset win lifts a side on 4 to 9.
- **Levels:** High (14 or more), Steady (7–13), Low (6 or less). The hub and pre-match screens now share these thresholds and colours; they used to differ. The pre-match screen also shows the odds, with a line on what a win or a defeat will do to morale.
- The season-end reset (morale halfway back to 10) is unchanged.

## Measured

`fatigue2.cjs` (a scratch harness, not committed) ran six seeds of one season, picking the team two ways: auto pick every week, or keeping the same eleven until it can't be fielded.

| Club (strength rank) | Old: finish, morale | New, auto pick: finish, energy, morale | New, same eleven: finish |
|---|---|---|---|
| Liverpool (1st of 20) | 1.0, 18.8 | 2.2, 16.3, 12.3 | 3.7 |
| Arsenal (2nd of 20) | 2.5, 16.7 | 3.2, 16.4, 11.1 | 6.7 |
| Sunderland (20th of 20) | 19.3, 7.3 | 17.8, 17.5, 10.4 | 19.5 |
| Burnley (11th of 24) | 13.3, 11.1 | 15.2, 15.0, 10.5 | 19.0 |
| Exeter (14th of 24) | 6.0, 14.8 | 11.0, 16.2, 11.5 | 16.0 |
| Aldershot (5th of 24) | 14.0, 12.0 | 16.0, 15.3, 10.6 | 20.3 |

(The old-rules runs used four seeds.)

- **Finishes:** they now track squad strength more closely.
  - Exeter's old 6th came largely from morale running away upwards.
  - Sunderland's slump no longer feeds itself.
- **Rotation:** keeping the same eleven costs 1.5–5 places.
- **Morale:** no side is pinned high or low. Every club is in the Low range less than 12% of the time.

## Limits

- Computer clubs' own fitness isn't simulated. They're assumed to rotate, so every opponent is at 15.
- The graphical match reads energy as stamina, so both sides now start it a little less fresh than before (about 16 v 15, against 19 v 18). Its goal and event rates weren't re-measured for this change.
- No training or fitness staff: rest is the only way to recover.
