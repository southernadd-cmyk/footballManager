# FM06A.2C — engine decision
Evidence: [baseline run](https://github.com/southernadd-cmyk/footballManager/actions/runs/49860408713), [external trials](https://github.com/southernadd-cmyk/footballManager/actions/runs/49860409059), PR #17. Both jobs succeeded.

| Candidate | Equal skill | Stronger home | Timing equal/strong | Bundle bytes |
|---|---|---|---|---|
| FM06A | 0.680–0.615 goals, 8.855 shots | 1.560–0.190 goals, 9.375 shots | 83/69 ms per 200 matches plus deterministic reruns | native JS |
| FootballSim | 0–1, 9 shots | 0–1, 10 shots | 1144.84/1001.75 ms | 158180 |
| Football Simulator | 0–0, 13 shots | 0–0, 15 shots | 2901.55/2733.31 ms | 130024 |

Baseline has 200 seeds per scenario with reruns; external engines use only seed 42, rerun for determinism. FootballSim uses 5400 iterations, not calibrated seconds. Bleckert uses 22220/22460 ticks including stoppage, last snapshot 10055/9719 JSON bytes. FootballSim final state 12864/12323 bytes. These are serialized individual objects, not measured heap. Retaining 22k snapshots at approximately 10KB each suggests potentially ~220MB serialized volume; actual heap and total snapshot volume unknown. Timings from different CI jobs and workloads, not browser measurements. No credible distribution or speed equivalence claim. Browser bundling passes, actual browser execution unverified.

## Decision
Select tbleckert/football-simulator at 35d5f65e02c3c4e6e6a5065a51c772d5da2410c8 as the **conditional spatial integration candidate**, not production adoption. It offers injectable per-match RNG, explicit tactical change API, positional snapshots, full match clock, causal event types and smaller bundle than the other candidate. MIT copyright Tobias Bleckert 2026; retain full notice and review transitive events licence before distribution. FootballSim remains alternative, with clock calibration and MIT/ISC discrepancy unresolved. Existing engine stays production baseline and fallback. Neither external engine has demonstrated statistically realistic outcomes.

## FM06A.3 implementation gates
A: build pinned candidate reproducibly, retain licence and attribution; isolate adapter and normalize coordinates/IDs; browser worker prototype with bounded snapshot retention and incremental ticks. Verify no network during gameplay. No production dependency until approved tests.
B: map actual selected XI and six formations, coarse skill to transparent provisional attributes, fitness, home advantage and existing tactics; keep opposing lineup stable. Verify no hidden automatic manager decisions; use our own accessible untimed halftime boundary and period-specific substitution limits; modern rules must be adapted or disabled. 
C: map structured event/score stream and sampled positions to existing playback, preserve pause/replay/speech and keyboard/switch controls. Do not fabricate outcome events. Compare all modes, no scrolling. Store enough state or replay inputs for deterministic checkpoint reconstruction; FM13 final recovery work remains.
D: compare across many seeds and formations, stronger/weaker squads, tactical contrasts; measure CPU/memory and browser responsiveness on target devices. If candidate cannot meet requirements with bounded complexity, independently extend existing engine instead. FM06A.4 rules and FM06A.5 calibration remain required before graphical stage. No production changes in this PR.
