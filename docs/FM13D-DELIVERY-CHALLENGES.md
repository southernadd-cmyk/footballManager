# FM13D — Delivery, aerial contests and defensive decisions

The pinned production engine now uses crossing skill, technique, decisions, distance and pressure for wide deliveries; cutbacks combine passing and crossing skills. Crosses have a smaller miss radius than speculative through balls. The 2D simulation estimates flight height from the actual path of lofted crosses, corners and long goal kicks; ground interceptions are prevented at the apex, with an opportunity per defender per lofted delivery. Ordinary ground-pass interception rules are retained.

In the descending phase, nearby attackers and defenders can contest a header using heading, jumping reach and strength. The original kick's offside candidates are checked before awarding an aerial win. A winning attacker records a successful delivery; defender wins and loose second balls are distinct outcomes. A keeper gets one claim/punch opportunity on a reachable cross/corner rather than repeated rolls from a distance; ground cutbacks do not trigger aerial claims.

Challenges have a longer cooldown following failure, with tackling/positioning, dribbling and approach angle affecting results and foul risk. Goalkeepers cannot challenge in midfield. More viable delivery opportunities made the first prototype too high-scoring, so shooting is more selective and unnecessary immediate return passes are further discouraged. No existing spacing/build-up test thresholds were relaxed.

## Matched six 20-minute trials (seeds 42–47)

| Metric | FM13C | FM13D |
|---|---:|---:|
| Pass attempts | 1466 | 1620 |
| Receive events | 942 | 1172 |
| Cross attempts | 90 | 69 |
| Inaccurate cross attempts | 26 | 20 |
| Aerial duels (all routes) | 0 | 24 |
| Cross claims | 17 | 1 |
| Interception events | 146 | 119 |
| Challenge events | 963 | 1043 |
| Successful tackles | 49 | 122 |
| Fouls | 3 | 15 |
| Shots | 44 | 46 |
| Goals | 4 | 5 |
| Immediate return passes | 253 | 415 |
| Mean nearby players | 1.36 | 1.47 |
| Crowded possession frames | 0.009% | 0% |

Cross accuracy by the engine's inaccuracy flag is approximately unchanged (71% in both); this is not a cross-completion rate. The larger tackle count, lower keeper claims and higher immediate return count remain calibration watchpoints. The short trials are deterministic event diagnostics, not observed football statistics; no deployed visual or physical-switch review has been performed.

Targeted tests cover both directions and halves, crossing attributes, height gating, aerial outcomes and offside, goalkeeper claims, and challenge cooldown. Existing adapter, spacing, build-up, wing, playback and presentation regressions passed locally.

The 27-run full-match equivalence/performance suite passed, including retained/pruned stream equivalence and a historical Liverpool–Everton fixture. Equal-skill full matches (12 seeds) averaged 2.83 goals, 33.50 shots and 14.75 fouls; stronger-home matches averaged 4.00 goals and 41.17 shots, with home scoring 2.83 and away 1.17. Shot volumes still warrant further calibration.
