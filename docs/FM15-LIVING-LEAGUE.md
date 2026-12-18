# FM15 — A living league

This is step 3 of the plan in `docs/AUDIT-2026-12-18.md`. It fixes two audit findings:
- **C3 signed players stayed at their old club:** every opponent was rebuilt from the opening data.
- **C4 seasons didn't progress:** there was no ageing or development, and only the managed club changed division.

The rules live in `fm-era.js`, and the career wiring in `index.html`. All figures are provisional game-balance estimates.

## The club register

- `ST.clubs` holds every computer club's squad (91 clubs) as compact rows: `[id, name, role, dateOfBirth, skill, flags, secondaryRoles]`. Flags are `a` for a temporary academy player and `y` for a youth graduate.
- **Who reads it:** opponents, pre-match strengths, both match engines, background results (`computerProfile` via `clubSquadFor`) and the transfer market. Research tools and tests with no career fall back to the opening squads.
- **Signing:** a player you sign is removed from his club (`registerTake`). The club re-pads its academy cover, so it can still field a team. The market only offers players their club can spare (`leaveBlock`).
- **Selling:** a player you sell joins the club in your division that has room and the fewest players in his position (`registerBuyer`). A released player leaves the league.
- **Old saves:** saves from before FM15 gain a register when they load. Players already signed are removed from their old clubs.
- **Size:** a new career's save is about 135 KB. After five seasons it's about 146 KB.

## The summer

Season end runs `planSeasonEnd()` before anything changes, so the season-end screen shows exactly what will happen. **Start season** then applies that plan (`applySeasonEnd`), once.

1. **All four divisions finish.** Your division uses its real table. The other three are played out with seeded results (`simulateDivision`), so the preview and the applied season agree.
2. **Two up and two down between every pair of divisions** (`promoteRelegate`), matching the table zones. Division sizes stay 20/24/24/24.
3. **Every squad ages a year**, measured on the 25 August cut-off. Development is deterministic per player and season (`developedSkill`):

   | Age | Change |
   |---|---|
   | up to 20 | +1 (40%), +2 (15%) |
   | 21–23 | +1 (35%), −1 (8%) |
   | 24–29 | +1 (10%), −1 (15%) |
   | 30–32 | −1 (55%), −2 (5%) |
   | 33 and over | −1 or −2 |

4. **Retirement:** chances are 15/30/50/70% at ages 33/34/35/36, and every player retires at 37. Temporary academy players never retire.
5. **Youth intake:** two youth graduates join every club, aged 16 or 17, in the positions where it is shortest. They're permanent members of the squad, unlike the temporary academy players.
6. **Computer clubs** re-pad their academy cover, then trim themselves to 24 players and 3 keepers. Your club is asked to register its squad instead (FM14).
7. **Fresh start for your squad:** bans, yellow and red card totals and injuries clear, everyone is fully fit, and morale settles halfway back towards 10.
8. **History:** `ST.history` records each season's division, position, points and the four champions.

## Measured over five seasons

This run was an Exeter career, all checked by script:
- All 92 clubs stayed in the league, with division sizes 20/24/24/24 throughout, and no computer squad was ever illegal.
- The average age held at about 24.0–24.3.
- The average skill moved from 9.06 to 9.19.
- The champions were different clubs each season.
- Planning a season end takes about 20 ms, and applying it about 60 ms.

## Still open

These are later steps in the audit plan:
- There is no fixtures or results screen, and other scores aren't shown each round (step 5).
- The history isn't yet shown anywhere apart from the season-end review (step 5).
- The transfer market can be rerolled, and clubs never negotiate (step 6).
