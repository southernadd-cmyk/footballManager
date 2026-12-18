# FM13E — Goalkeeper positioning and finishing

Production spatial engine changes:
- Keepers move across the goal towards the ball's angle, close down an uncovered central runner and retreat when the attacker is very close. During a shot they track its projected path inside the goal mouth rather than chase the ball as a loose ball.
- Save probability uses reflexes, positioning, agility, one-on-ones, shot quality, reach and the actual keeper location; handling affects spills. A keeper who is no longer on the pitch cannot make a save.
- Better finishers have smaller shot spread, and composure can exploit keeper displacement; narrow shooting angles reduce quality. Central dribbles stop five metres from the goal line, wide dribbles two metres away, and zero-depth shots are disallowed.
- Goal classification uses the trajectory's crossing point at the goal line rather than the overshot end of a discrete tick. Blocks consider the actual segment travelled, once per defender per shot; actual contact moves the ball back onto the deflection point. Off-target shots no longer invent a random deflection behind.
- Correcting goal-line geometry initially led to excessive scoring; the final version increased aiming spread and recalibrated saves. Added broad scoring/shot-volume regression guardrails to avoid recurrence.

## Matched trial comparison

| 6 x 20-minute trials | FM13D | FM13E |
|---|---:|---:|
| Passes | 1620 | 1655 |
| Crosses | 69 | 76 |
| Shots | 46 | 55 |
| Goals | 5 | 6 |
| Interceptions | 119 | 116 |
| Average nearby players | 1.47 | 1.54 |
| Crowded possession frames | 0% | 0.284% |

| Full length (12 seeds per strength pairing) | FM13D | FM13E |
|---|---:|---:|
| Equal-skill goals per match | 2.83 | 2.42 |
| Equal-skill shots per match | 33.50 | 30.50 |
| Stronger-home goals per match | 4.00 | 4.50 |
| Stronger-home shots per match | 41.17 | 34.58 |

Targeted checks verify both attacking directions, near-post positioning, central close-down, no goal-line shots, finishing/keeping attributes, movement, continuous shot blocks and exact goal-line classification. The adapter, shape, build-up, wing, delivery, playback and presentation suites and 27-run retained/pruned performance suite passed against the production patch. New calibration bounds were checked against the completed benchmark.

These are engine-event diagnostics, not verified historical football statistics. Crowding remains substantially below pre-FM13 levels but rose modestly since FM13D. Stronger-side blowouts and emergency keeper assignment after dismissal/withdrawal still need attention; no arbitrary outfielder is treated as a keeper by the save calculation. The model is 2D, not physical 3D ball-flight simulation; deployed visual/physical-switch testing remains outstanding.
