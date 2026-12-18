# FM14 — Squad and money

This is step 2 of the plan in `docs/AUDIT-2026-12-18.md`. It fixes three audit findings:
- **C1:** big clubs went bankrupt and the player could do nothing about it.
- **C2:** squads started over the 24-player and 3-keeper limits.
- **I6:** a forced release could pick the wrong player.

The rules live in `fm-era.js` and the screens in `index.html`. All figures are provisional game-balance estimates, not historical accounts.

## Rules

| Rule | Value |
|---|---|
| Registered squad | at most 24 players (`MAX_SQUAD`) and 3 goalkeepers (`MAX_KEEPERS`) |
| Smallest squad after a sale or release | 16 players, at least 2 keepers, and enough players to fill a formation (`leaveBlock`) |
| Sale fee | 85% of the player's value (`saleValue`) |
| Release cost | 10 weeks' wages (`releaseCost`); temporary academy players leave free |
| Prize money | champions get `PRIZE_TOP` (D1 £500k, D2 £200k, D3 £80k, D4 £30k), falling evenly to nothing for last place (`prizeMoney`) |
| Promotion bonus | half the new division's top prize (`promotionBonus`) |
| Division 1 match-week income | £100k, raised from £85k |
| Overdrawn | transfer embargo: no bids while the balance is below £0, plus a board notice on the club screen |

## How the player meets them

- **Squad and Contracts** is on the club screen. It lists every player with their wage. Choosing a player shows:
  - skill, energy, status and wage
  - sale fee and release cost
  - **Sell** and **Release** buttons
- **Confirmation:** selling and releasing each need a second, explicit "Yes" choice, because neither can be undone.
- **Registration:** when the squad is over the limits (at the start of a new career, or after a season change), the club screen:
  - shows "From the board"
  - turns the play button into **Register squad: release N players**
  - offers **Suggested releases**, which lists each player who would leave and the total cost before anything happens.

  The squad is never trimmed without the player choosing.
- **Suggested order:** spare keepers first, then temporary academy players, then the least skilled.
- **Signing into a full squad:** the player released is an unselected temporary academy player if there is one, otherwise the least skilled unselected player. It is never the new arrival. The release cost is shown and charged with the fee.
- **Emergency academy cover:** players added because of injuries or bans go back to the academy once the regular squad can fill a formation again, so their wages stop.
- **Season end:** shows and says the prize money and any promotion bonus. Both are paid once, when the next season starts. A double press can't pay twice.

## Why Division 1 income changed

Even trimmed to 24 players, every Division 1 squad lost £4k–£18k a week at £85k income. Divisions 2–4 broke even or better once trimmed, so only Division 1 changed.

Simulated with automatic squad picks for three seasons, after the registration trim:

| Club | Start | After 3 seasons | Before FM14 |
|---|---|---|---|
| Man Utd | £2.00m | £4.06m (3rd, 1st, 1st) | −£2.83m after 4 seasons |
| Liverpool | £2.00m | £3.99m | negative in season 3 |
| Hull (D2) | £800k | £1.26m | — |
| Exeter (D3) | £300k | £781k | — |
| Aldershot (D4) | £100k | £280k | — |

## Still open

These are later steps in the audit plan:
- Computer clubs don't keep the players you buy from them or sell to them (step 3).
- There's no ageing or development between seasons (step 3).
- The transfer market can be rerolled, and selling clubs never negotiate (step 6).
