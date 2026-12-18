# Code review, 16 December 2026

Scope: career, squad, cup, finance, transfer, save, scan and screen code. Evidence: simulated seasons for all 92 clubs with each marking choice (184 seasons), timing loops in Node, and 15 screens at six viewport sizes.

## Fixed in this change
| Problem | Effect | Fix |
|---|---|---|
| Players recover only by missing a match (US13, FR11) | 123 of 184 seasons reached a point where no formation could be filled, with no way to continue | When no formation is possible the squad rests until one is. The player is told. Locked saves are repaired on load. After: 0 of 184 |
| New Game replaced the only save without asking (US15) | Career lost by one wrong selection | Confirmation, with keeping the save first |
| Save always said "Game saved" (US17) | Storage failure hidden | Failure is shown and spoken |
| A damaged save could leave a partial career in memory, and Continue did nothing | Later save could write it back | Refused, cleared and explained |
| Signing into a full squad removed a player silently (FR09) | Unexplained loss | Player named before the bid and after signing |
| Transfer, finance and pre-match details were visual only (US02) | Decisions could not be made by ear | Read buttons |
| Tab then Enter activated the scan highlight, not the focused button, and focus was invisible (NFR04) | Conventional keyboard unusable | Highlight follows keyboard focus |
| Table ignored goals scored (FR07) | Wrong places, including promotion | Shared ordering for table and season end |
| `injured` stayed set after the summer break | Spatial engine rejects the eleven | Cleared |
| Club list, squad and pre-match overflowed at 375x667 (NFR05) | Scrolling | Smaller pages, tighter layout |

## Left for the simulation and management work
These change game balance or rules, so they are not altered here.
1. **Fatigue balance (FM09).** Each match costs 2 energy, or 3 with man-to-man marking, and regulars never recover. The rest rule prevents the lock but is a safety net, not a fitness model.
2. **Other clubs' results are random.** League and cup scores between other clubs ignore squad strength (`applyResult`, `advanceCup`), so the table does not reflect quality. They are also unseeded.
3. **Promotion.** Two up and two down in every division, only the managed club moves, and it swaps with whichever club is last in the other list.
4. **Transfers.** Every affordable bid succeeds, reopening the market offers a new player without limit, there is no selling, and a signed player still appears for the old club.
5. **Mid-match reload (FM13).** Reloading before Continue at full time discards a defeat. Halftime tactics may already have been saved. *Fixed by FM13: matches resume after a reload and each result is applied once.*
6. **Opponents** always field a fresh 4-4-2 with starting energy. *FM13F: opponents now choose a formation and tactics; they still start fresh.*

## Performance
No optimisation was justified: fixtures, opponent creation, a half and a save each take under 0.1 ms in Node, and a new save is about 8 KB.
