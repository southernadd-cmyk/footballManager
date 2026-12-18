# FM13A — Off-ball shape and possession tempo

The production graphical career match and research preview share the pinned spatial worker. This changes the engine patch used by both builds, not the renderer or the classic text-match engine.

## Changes

- A single designated player presses the opposing ball carrier; nearest eligible challenger changes only when another is more than two metres closer, or the old challenger becomes ineligible. Pressing range still depends on the existing tactics and role.
- Only one eligible player per side chases loose and second balls. The intended pass receiver retains its existing movement, while teammates offer shape rather than all chasing the ball.
- Defenders track within their own formation neighbourhood rather than all running to the same point. Midfielders cover nearby passing lanes, with reduced lateral pull toward the ball. The goalkeeper's off-ball recovery anchor stays near their own goal.
- Restrict overlap runs to the ball-side wide defender, and midfield box/underlap runs to one player at a time. Forward runs stay in their lane and take account of the ball and offside line. Use gentle teammate separation steering away from non-contesting movement; no teleportation or cosmetic repositioning.
- Give clean and heavy receptions time to settle, lower immediate pass probability, and increase preference for progressive passes when not pressured. Shooting, scoring, restart and tackle logic are unchanged.

## Reproducible comparison

Six seeded, equal-skill 20-minute trials, 42–47, on the exact upstream revision used by production. Each metric samples open play with possession at every engine tick; set pieces are deliberately excluded. Both versions resume half-time with balanced tactics. Data is engine geometry, not a visual judgement.

| Metric | Previous patch | FM13A |
|---|---:|---:|
| Sampled possession frames | 17,623 | 21,599 |
| Other players within 8 m of ball (mean) | 5.07 | 1.67 |
| Frames with 5+ other players within 8 m | 56.13% | 0.07% |
| Players within 2 m of a teammate (mean/frame) | 4.73 | 0.03 |
| Wide players (y within 12 m of a touchline, mean/frame) | 0.93 | 3.10 |
| Pass attempts (six trials) | 2,970 | 1,517 |
| Shots (six trials) | 12 | 43 |
| Goals (six trials) | 2 | 6 |

The new spatial shape regression tests both halves/directions, pass receivers, press assignment, goalkeeper anchoring, recovery and the six-sample guardrails. Full adapter, playback and graphical presentation tests passed locally against the pinned source. The presentation test ran four full matches (both sides, all four speeds) and checked the entire event stream and score.

The existing spatial performance suite also ran locally: 12 equal-skill full matches averaged 2.67 goals and 24.67 shots; 12 matches with stronger home skill averaged 3.00 goals and 33.25 shots. All finished and retained/pruned streams remained identical. These are small synthetic trials, not a 1990/91 statistical calibration or proof of realism. Full-match challenge and pass volumes still need calibration; team shape is deliberately the priority here. Browser visual inspection on the deployed game and physical switch testing remain outstanding.

The previously hardcoded Liverpool 4-2-4 test fixture no longer had four attackers after historical roster changes. Use Arsenal for that formation only; other tests still use Liverpool. This restores genuine six-formation coverage without fabricating players.

## Next

Watch full matches at standard speed, especially defensive transitions and wide attacks. Review repeated challenges, remaining pass pace, through-ball and cross quality, then calibrate by division and club using larger samples. Do not alter historical roster activation or career save formats in this change.
