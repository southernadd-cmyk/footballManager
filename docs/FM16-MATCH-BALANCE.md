# FM16 — Match balance (audit step 4)

The classic (text) match was rebuilt so results follow from the two squads and the choices made, not mostly from chance.

## What changed

- **Real opponent.** `simulateHalf` now uses `opponentSetup(opp)`, the same line-up, formation and tactics the pre-match screen shows. The opponent's tactics now affect the match.
- **Expected goals, then events.** `classicExpectedGoals` gives each side a goal rate. The match then draws goals, other chances, cards and injuries from those rates and tells them as highlights. The rate depends on:
  - **Quality:** attack quality against the other side's defence quality. It is compared as a ratio, so a gap counts the same in every division. Attack is 65% forwards and 35% midfield; defence is 65% defenders and 35% keeper. Each line is an average, so extra players don't make a line stronger.
  - **Shape:** each forward away from two adds ±8% to your attack. Each defender away from four takes ±8% off what you concede. Each midfielder away from four moves both by ±4%.
  - **The midfield battle:** more and better midfielders win more of the ball, with diminishing returns.
  - **Tactics:**
    - Attacking style: ×1.15 to your attack, ×1.12 to what you concede.
    - Defensive style: ×0.85 to your attack, ×0.87 to what you concede.
    - Short passing and the ball on the ground pay off with a stronger midfield.
    - Long passing and high balls pay off with stronger forwards against their defence.
    - Man-marking concedes 8% less, but gives away 20% more bookings.
  - **Venue:** ×1.16 at home, ×0.86 away.
  - **Morale:** ±1.2% per point away from 10.
  - **Down to ten men:** a side creates 20% less and the other side scores 15% more.
  - **Cap:** at most 3 expected goals for a side in one match, so mismatches end as heavy defeats rather than cricket scores.
- **Cards and injuries.** About 2.2 yellows, 0.06 reds and 0.2 injuries per match.
  - A second yellow is a sending-off; a serious foul is a straight red. The events match what `settleDiscipline` and `settleInjuries` already read.
  - Players sent off or forced off in the first half don't play the second half.
  - At half time the screen names who was sent off or injured, and a sent-off player can't be substituted.
  - Cards and injuries from both halves reach the squad after the match.
- **Saves.** Saved matches keep the first-half events (`prior`), so a match restored mid-game still remembers its sendings-off.

## Measured (`node tools/classic-benchmark.cjs 8 --check`)

| Measure | Before | After |
|---|---|---|
| Goals per match | 1.22 | 2.56–2.61 |
| Home / away points per game | 1.39 / 1.31 | 1.64 / 1.14 |
| Draw rate | 41% | 23–24% |
| Strongest v weakest squad, points per game (D1–D4) | 2.15 / 2.07 / 1.77 / 1.52 | 2.34 / 1.99 / 2.08 / 1.91 |
| Formation spread (best to worst, points per game) | 4-2-4 worst everywhere by 0.4–0.5; 3-5-2 best everywhere | 0.1–0.3, and no formation is best in every division |

Managed clubs earn about the same points as when the same club is simulated in the background (`simulateDivision`). For the bigger clubs the gap was within ±0.1 points per game. Small clubs vary by up to ±0.45, because one fixture list played three times is a small sample.

The benchmark's `--check` flag fails if:

- goals per match fall outside 2.3–2.9
- home points per game exceed away by less than 0.25
- one formation is clearly best in every division, or one is far worst in every division
- the strongest squad in a division earns under 1.7 points per game against the weakest
- yellow cards per match fall outside 0.8–3

## Not changed

- The graphical match (`spatial-worker.mjs`) has its own engine and benchmarks.
- Background results (`simulateDivision` and the computer v computer cup games) keep their own model, which already scored about 2.5 goals per game.
