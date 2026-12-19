# Season-rollover test

From the 18 December audit's list: "There's no season-rollover test." It's now in `tests/baseline.test.cjs` as `season rollover`.

## What it does

For each of three clubs, the test plays a whole season match by match: league and cup ties, with the real result recording. Then it goes through the real screens:
- the hub hands over to the season review, which shows "Season 1 Complete"
- **Start season 2** is pressed

| Club | Finish |
|---|---|
| Exeter (Division 3) | The season as it was played. |
| Burnley (Division 4) | Put top of the table after playing, so promoted. |
| Liverpool (Division 1) | Put bottom of the table after playing, so relegated. |

Promotion and relegation are therefore rolled over on every run, not just when the random results happen to produce them.

## What it checks

**At season end**
- Every league fixture was played.
- No cup tie is left for the club.
- The review is on screen.

**After rolling over**
- **The new season:** the hub, season 2, match day 0.
- **The right division:** the club is in the division the review promised (one up when promoted, one down when relegated).
- **The leagues:** still 20/24/24/24 with 92 different clubs.
- **The table:** new and empty, holding exactly the clubs in the new division.
- **The cups:** redrawn, with no winners or history.
- **The records:** results, scorers, form, news and latest scores start again.
- **The players:** everyone is fit, with no appearances, goals, bans, cards or injuries.
- **The squad:** the one the review announced.
- **The prize money:** paid exactly once.
- **The club history:** it records season 1 with the right position and division.
- **The team:** the starting eleven fits the formation.

**After a save and reload**
- The season's state comes back unchanged: season, divisions, table, players, cups, history, balance, morale, results and clubs.
- The first opponent is the same.

**Season 2**
- It plays to its end: every league opponent is in the club's current division, and the club plays a full season.
- Every club in the new division plays a full season.
- The review shows "Season 2 Complete", with season 1 in the club history and a **Start season 3** button.

## Result

The test found no bugs.
- It passed in 17 repeated runs: 12 with three random seasons each, then 5 with the promotion and relegation cases fixed.
- The three cases take about 3 seconds.
- All 139 tests pass.
