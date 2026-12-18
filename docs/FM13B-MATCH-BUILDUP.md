# FM13B — Purposeful passing and possession transitions

Production graphical career matches use the same pinned spatial engine patch. No rendering or save-data changes.

## Behaviour

- A pass in flight is still attacking possession. Teammates continue supporting the anticipated receiver rather than abandoning their attacking shape for every airborne ball.
- Team shape shifts progressively; recovery after losing possession is faster than the forward shift after gaining it. Legal restart placements are still immediate.
- Pass selection considers opponents intercepting the interior of a lane in addition to recipient space. A blocked ground pass is penalised more than a lofted route. Forced-injured/dismissed/off-pitch players cannot be targeted.
- Penalise repeated unforced immediate return passes, but keep safe resets when pressured. Discourage unnecessary backward passes and goalkeeper recycling farther upfield, without banning them.
- Allow an eligible onside attacker to receive a through ball from midfield and lead them into space at the instant of the kick. Existing offside snapshot rules remain intact. A slightly backward wide delivery into the box may count as a cross, rather than an indiscriminate reset; byline cutbacks still take priority.
- A trial of avoidance-steered dribbling cut shooting opportunities too much, so this proposal retains the previous dribble behaviour.

## Matched-seed comparison

Six equal-skill 20-minute trials (42–47), balanced second half in both versions.

| Metric | FM13A | FM13B |
|---|---:|---:|
| Pass attempts | 1,517 | 1,494 |
| Receive events | 1,037 | 1,088 |
| Interception events | 166 | 87 |
| Backward reset attempts | 798 | 683 |
| Progressive, line-breaking or through attempts | 111 | 119 |
| Through-ball attempts | 0 | 10 |
| Immediate return within 5 seconds of a receive event | 425 | 374 |
| Shots | 43 | 42 |
| Goals | 6 | 5 |
| Possession frames with five or more nearby opponents/teammates | 0.07% | 0.08% |
| Mean wide players | 3.10 | 3.64 |

Counts are event diagnostics, not a formal possession or completion statistic. The spacing measurement samples open play with possession; it excludes set pieces. The short trials still yielded no cross attempts, even though the targeted test verifies correct cross/cutback classification. Wide attacking chances and defensive challenge frequency remain follow-up work. Small seeded samples do not establish real-world calibration.

## Verification

The new regression exercises blocked/open passing lanes, pressure-aware recycling, onside lead passes, pass-in-flight possession, gradual transitions and cross/cutback classification in both directions. It also checks the six sampled matches complete and preserve progression and shooting. Existing spacing, adapter, substitution, playback and graphical presentation tests ran locally against the exact pinned source using Node's TypeScript transform. Visual review on the deployed site and physical switches are not yet performed.

The 27-run full-match performance suite passed, including retained/pruned event stream equivalence. In the 12 equal-skill samples, average goals were 2.17 and shots 25.00; in the 12 stronger-home samples, average goals were 2.42 and shots 32.00. The previous equal-skill mean was 2.67 goals; the scoring change is a reason to keep monitoring calibration.
