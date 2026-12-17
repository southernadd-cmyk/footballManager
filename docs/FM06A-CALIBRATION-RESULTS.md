# FM06A.5C5 — Post-calibration validation

Measured CI results: runs 50007304264 and 50007304218 (PR #43), background calibration independently confirmed in run 49941830556.

## Background
Two seeds, 320 simulated division-seasons, 162,880 fixtures in total. First Division: 30,400 fixtures. Historical targets from the existing FM06A-STATISTICAL-COMPARISON document, not independently reverified here.

| Metric | Original | Revised (two-seed mean) | Historical target |
|---|---:|---:|---:|
| Goals/game | 2.825 | 2.721 | 2.761 |
| Home win | 45.36% | 53.28% | 49.74% |
| Draw | 22.20% | 25.16% | 27.11% |
| Away win | 32.43% | 21.56% | 23.16% |
| Goalless | 6.33% | 8.78% | 8.16% |
| Champion points | 87.125 | 81.575 | 83 (Arsenal) |

Improved overall distribution; home advantage overshot. Lower divisions have not been historically calibrated.

## Spatial
Original 6 seeds per skill group; revised 12 seeds per group. Not a paired experiment.

| Metric | Equal before | Equal after | Stronger home before | Stronger home after |
|---|---:|---:|---:|---:|
| Goals/game | .667 | 1.75 | 1 | 2.083 |
| Shots/game | 11.833 | 13 | 19.5 | 16.917 |
| Goalless | 50% | 16.7% | 33.3% | 16.7% |
| Red cards/game | .833 | .417 | 1.667 | .25 |
| Yellow cards/game | 2.167 | 2.333 | 2.667 | 2.583 |

Equal team conversion improved from ~5.6% to ~13.5%. Spatial equal-team scoring is still below the league target; historical league aggregates are not exact equal-team targets. Liverpool/Everton mapped fixture seed 42 finished 0–0 with 11 shots. One mapped fixture is insufficient for career validation. Classic benchmark unchanged (1.295 goals/game equal teams).

## Decision
Do not certify historical realism yet. Retain improved parameters while widening the mapped-fixture sample. Compare both home orientations and clubs from each division. Track actual match outcomes, goals, injuries, dismissals, completion and runtime. Full managed career seasons, actual historical card rates and physical-device performance remain unverified. This PR records evidence only; no gameplay changes.
