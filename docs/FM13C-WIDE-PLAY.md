# FM13C — Width, overlaps, crosses and marking

Changes to the production pinned spatial engine; no UI or save-format changes.

- Wide midfielders and wingers seek forward outlets on their assigned flank, remaining onside. Wide carries stay wide rather than immediately steering every player towards the middle. An advanced runner can cut inside when an outside fullback is available.
- Only the ball-side fullback overlaps, with an onside target and room to continue ahead of the carrier. Wide midfielders are excluded from central late-run selection.
- Central forwards have narrower formation anchors, and make separate near/far-post runs when a wide carrier advances. Wide outlets receive a modest pass-selection bonus when open. Far-post box deliveries are no longer labelled switches of play.
- Defenders assign distinct nearby runners, positioning goal-side within their own shape rather than converging on the ball. The designated presser is excluded from marking assignments.

## Six seeded 20-minute equal-skill matches

| Metric | FM13B | FM13C |
|---|---:|---:|
| Pass attempts | 1494 | 1466 |
| Forward/line-breaking/through attempts | 119 | 196 |
| Backward resets | 683 | 504 |
| Through-ball attempts | 10 | 16 |
| Cross attempts | 0 | 90 |
| Immediate return passes | 374 | 253 |
| Interception events | 87 | 146 |
| Shots | 42 | 44 |
| Goals | 5 | 4 |
| Mean nearby players | 1.60 | 1.36 |
| Crowded possession frames | 0.08% | 0.009% |
| Mean wide players | 3.64 | 4.65 |

These are deterministic engine event diagnostics, not real-world calibration: crosses include attempted deliveries, not successful arrivals; interceptions increased, so delivery effectiveness and frequency need further tuning. Spacing is sampled in open play with possession. New targeted regression covers both sides, halves and flanks, and the build-up suite now requires actual cross attempts in simulated matches. No deployed visual or physical-switch review yet.
