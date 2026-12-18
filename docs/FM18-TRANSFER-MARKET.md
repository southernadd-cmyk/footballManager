# FM18 — Transfer market (audit step 6)

The old market offered one random player per visit. Leaving and coming back gave you a new one, every bid was accepted, and the offer showed no wages. The market is now a weekly shortlist of real players from real clubs, and those clubs negotiate.

## How it works

- **A fixed shortlist each match week:**
  - Six players: one goalkeeper, defender, midfielder and attacker, then two more near your level.
  - They come from your division and the divisions either side.
  - The list is seeded by club, season and match day, so leaving and coming back never changes it. It renews after your next league match.
  - Players are chosen within about two skill points below to four above your eleven's average, widening when a position is thin.
  - Temporary academy players are never offered, and neither are players their club can't spare (`leaveBlock`).
  - A player who has left his club, or already joined yours, drops off the list.
- **Each line shows** the player, position, skill, current club (with its division if it isn't yours) and asking price, plus where talks stand.
- **The offer screen shows:**
  - club, division, and whether he's a first-team player or a reserve
  - age, skill and asking price
  - **the wage he'd earn with you**, and **your weekly balance now and after signing**, in exact pounds
  - club balance
  - who would be released if the squad is full
  - the three-goalkeeper limit
- **Asking price** is the player's value at his club's division level, plus 25% if he's in their first team (`askingPrice`).
- **Bids:** the asking price, 85% of it, or 70% of it. The club's answer (`sellerResponse`):
  - **Asking price:** always accepted.
  - **Below 70%:** refused.
  - **Between:** accepted, countered or refused. Higher offers do better, and clubs hold out more for first-team players.
    - At 85%: reserves are accepted 31% of the time, countered 47% and refused 22%. First-team players are accepted 13% of the time, countered 50% and refused 37%.
    - A counter meets halfway; you can accept it or walk away.
  - **A refusal or walking away** ends talks with that club for the week.
  - Answers are seeded by week, player and offer, so asking again gives the same answer.
- **Buttons stay reachable for switch users:** an unaffordable bid stays in the scan and explains why ("Not enough money: this deal costs …").
- **Signing:**
  - pays the fee and any release cost
  - takes the player from his old club's saved squad, which tops itself up from its academy if it needs to
  - adds him to your squad, outside the starting eleven
  - takes him off the list
- **The transfer embargo** below £0 is unchanged.

## Notes

- A player's value and wage follow your division once he joins, as for every player. So a player bought from a higher division is worth less with you, and selling him on loses money. This is the same rule as before, now visible on the offer screen.
- `ST.market` (`{key, list, talks}`) is rebuilt whenever the match week changes. Saves without it build one on first visit.

## Checked

- 116 tests pass. Four new ones cover:
  - the list is fixed within a week and renewed the next
  - positions, divisions and prices
  - seller answers
  - signing and a refused bid
  - the offer screen's wage, weekly balance and club, plus the reachable-button rule

  Three older tests that matched the old screen's text now check the new code. The academy check is behavioural.
- Shortlists checked for Liverpool, Sunderland, Hull, Exeter and Aldershot: players near each club's level at prices that fit their balances. Building a list takes 5–12 ms.
- Browser check:
  - shortlist, offer, refusal, counter, accepting the counter and signing
  - leaving and returning keeps the list
  - the embargo screen
  - the old Burnley save builds a market without being changed
  - no console errors
