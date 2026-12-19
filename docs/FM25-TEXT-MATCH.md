# FM25 — Text match chances and commentary

Step 3 of the match audit (`MATCH-AUDIT-2026-12-19.md`).

## Chance types

Every goal and chance in the text match (`matchHalf` in `fm-match.js`) now has a type, each with its own build-up:

| Type | Build-up | The shot |
|---|---|---|
| Open play | possession and one or two passes | edge of the box, a turn, a low shot, or clean through on goal |
| Through ball | a long ball over the top | one on one with the keeper |
| Cross | a wide player gets down a flank and crosses | a header |
| Corner | the best passer takes it | a header, sometimes from a defender |
| Free kick | a foul about 25 yards out | the best player strikes it over the wall |
| Long shot | — | a midfielder from thirty yards |
| Penalty | a foul in the box | the best attacker from the spot |

- **Weights:** open play 34, cross 16, corner 13, long shot 12, through ball 9, free kick 6. Penalties are 8 for a goal and 2 for a chance, which gives about one penalty every four matches, as in the era.
- **Tactics shape the mix:**
  - high balls: crosses ×1.8, corners ×1.2
  - ground passing: open play ×1.3, crosses ×.6
  - long passing: through balls ×2, long shots ×1.2
  - short passing: open play ×1.3, through balls ×.7

**The balance is unchanged.** The type of chance and all of its words come from a separate random stream. The match's own draws (players, moves, cards, outcomes) happen in the same order as before. So every seed keeps its goals and cards, and the FM16 calibration is untouched. Across 300 matches each for Exeter, Liverpool and Burnley, goals and shots per match are identical to before. Only the shooter used for the save-or-miss chance can now be the header taker or the free-kick taker.

## Commentary

- **Goals in context:**
  - the scoring team
  - how it went in, by chance type
  - who made it
  - what it means: lead, equaliser, late winner from the 85th minute, extending a lead, a goal back
  - second goals and hat-tricks
  - the score

  For example: "GOAL! Academy attacker 1 scores for Burnley! A powerful header, and it's in! Made by Academy defender 3. That's the equaliser. Burnley 1, Walsall 1."
- **Saves and misses** match the chance type. A tipped header, a penalty save and a one-on-one block each sound different.
- **Varied wording.** Each line has two or three wordings: possession, passes, tackles, interceptions and bookings. Every booking, injury and sending-off names the team, and a sending-off says how many men are left.
- **Grammar:** "1 minute", not "1 minutes" (`minuteText`).
- **Summaries.** Half time and full time give shots and shots on target (`classicSummary`):

  > Half time. Burnley 1 – 1 Walsall. Shots: Burnley 5 (2 on target), Walsall 2 (1 on target).

  Corners and possession are left out, because the text match only draws its highlights.

## Checked

- `tests/text-match.test.cjs` (5 tests, 400 matches):
  - every chance type happens with its proper build-up (penalty after a penalty award, free kick after a foul, header after a cross or corner)
  - penalties at about one every four matches
  - high balls bring more headers and long balls more one-on-ones
  - every goal says its team, context and score
  - an opening goal is never an equaliser
  - no broken words
  - the same seed tells the same match
  - goals per match stay in range
  - minute and summary wording
- All 136 tests pass.
- In the browser, a full text match spoke the new lines and both summaries, with no console errors. The test save was unchanged.
