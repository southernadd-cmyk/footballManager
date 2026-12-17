# FM06A.5C2 — Historical comparison

Baseline: PR #40, commit 61e1654f4e0ed34432176e3ec520480a3cc157e9.
CI runs 49933618180 (background and classic), 49933618161 (spatial).
Historical reference: https://footyresults.com/leagues/league-first-division-1990-91/review
Cross-check: https://englishfootballvault.co.uk/season.php?id=9&season_id=147

## First Division, 1990–91
380 matches, 1049 goals, 189 home wins, 103 draws, 88 away wins, 31 goalless games.

| Metric | Historical | Background (15,200 fixtures) |
|---|---:|---:|
| Goals/match | 2.761 | 2.825 |
| Home win | 49.74% | 45.36% |
| Draw | 27.11% | 22.20% |
| Away win | 23.16% | 32.43% |
| 0–0 | 8.16% | 6.33% |

Background goals are close, but away wins are about nine percentage points too frequent. Tune home advantage and draw dependence, not merely overall goal rate. Arsenal and Liverpool won 35 of 40 simulated seasons; historical Arsenal won with 83 points (85 before deductions). Simulated champion averaged 87.125. One historical season does not establish a champion distribution.

## Other divisions: simulation only
| Division | Matches | Goals/match | Home wins | Draws | Away wins | Mean champion points |
|---|---:|---:|---:|---:|---:|---:|
| 2 | 22080 | 2.677 | 44.43% | 24.56% | 31.01% | 98.05 |
| 3 | 22080 | 2.606 | 45.18% | 25.74% | 29.08% | 91.48 |
| 4 | 22080 | 2.665 | 45.78% | 25.28% | 28.94% | 85.68 |

Lower division historical comparison outstanding. Total simulated fixtures: 81,440.

## Managed match engines
| Metric | Classic equal (200) | Spatial equal (6) | Spatial stronger home (6) |
|---|---:|---:|---:|
| Goals/match | 1.295 | 0.667 | 1.000 |
| Shots/match | 8.855 | 11.833 | 19.500 |
| Red cards/match | unavailable | 0.833 | 1.667 |
| Fouls/match | unavailable | 11.167 | 11.833 |
| Yellow cards/match | unavailable | 2.167 | 2.667 |
| Goalless share | unavailable | 50% | 33.3% |

Spatial scoring is substantially below the historical league aggregate; equal-strength samples are not representative league schedules. Spatial conversion is about 5.6% and 5.1% (ratio of goals to shots). Investigate shot quality, goalkeeper saves, and event definitions before changing conversion. Red-card rates warrant investigation, but no historical disciplinary dataset has been verified. Six matches per group are insufficient to certify calibration.

## Next
1. Expand seeded spatial samples and separate shot outcomes, penalty goals, direct reds and second yellows.
2. Calibrate background home advantage and draw rates with held-out seeds, keeping goal totals near historical range.
3. Investigate spatial finishing and dismissal decisions; run paired seeded comparisons, maintain score/event consistency.
4. Compare full season managed and background outcomes and verify lower divisions against historical results.
No gameplay changes in this document.