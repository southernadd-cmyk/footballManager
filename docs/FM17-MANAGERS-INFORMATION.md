# FM17 — Manager's information (audit step 5)

The game used to work out results and other clubs' scores and then throw them away. It now keeps the season's records and shows them where a manager would look for them.

## What the manager sees

- **Club office (hub):**
  - A **Last result** panel: score, competition, venue, scorers, and a W, D or L letter as well as colour.
  - League form for the last five matches.
  - **Read club status** speaks everything on the office in one go: position, record, last result, form, next match, morale, balance, squad size, and any board notices.
- **Fixtures and results:**
  - The season's played matches (league and cup) followed by the league fixtures still to come.
  - Paged for switch users, opening at the current point in the season.
  - From this screen:
    - **Latest scores:** every score from the division's last round, your match highlighted.
    - **Top scorers:** the division's top 10 in league goals, and your club's scorers in all competitions.
- **Pre-match:** an opposition report.
  - Shows their league position and points, form, top scorer, best player and the last meeting this season.
  - It's included in "Read match preview".
  - For a cup opponent from another division it says so instead of showing form.
- **Player detail:** appearances and goals this season.
- **Season review:**
  - Honours (champions, promotion, cups won).
  - How each cup went and who won it.
  - The division's top scorer and your club's top scorer.
  - A club history of every past season with its honours.
  - Buttons for the final league table and the top scorers.

## How it's stored

Saves from before this step load with empty records (`ensureInfo`).

| Field | Holds | Cleared |
|---|---|---|
| `ST.results` | Your club's results: competition (empty for league), round, opponent, venue, score, scorers both sides, penalties | season end |
| `ST.scorers` | League goals by club and player for your division | season end |
| `ST.form` | Last five league results per club in your division | season end |
| `ST.roundScores` | The last league round's scores | replaced each round, cleared at season end |
| `p.apps`, `p.goals` | Each of your players' appearances and goals in all competitions | season end |
| `ST.history[]` | Adds `honours`, `cups` (winners), `topScorer` and `clubTopScorer` | kept |

How the records are filled:

- **Scorers in your matches** come from the match's own goal events, so they're exact. The graphical match now passes its goals, with names taken from the kick-off squads, along with its cards and injuries.
- **Scorers in computer matches** are drawn from each club's selected eleven with `pickScorer`: forwards six times as likely as midfielders' 2.5, defenders 0.7, keepers never, and better players more often. These are provisional figures.
- **Records are written once per fixture**, under the same guard as the result itself (`applyResult`), so a reload or replay can't double-count.

A full season of records adds about 12 KB to the save, and it is cleared at season end.

## Checked

- 112 tests pass. Six new ones cover:
  - records match the table
  - every division goal has a scorer
  - no double-recording
  - the information text
  - season-end history and reset
  - old saves
  - goal capture in the graphical match
- Two simulated Exeter seasons: 46 league results each, your scorers equal your goals, and division scorer totals equal division goals. A season takes about 200 ms.
- Browser check:
  - the hub, fixtures, latest scores, top scorers, pre-match report and season review
  - a graphical match recorded named scorers for both sides
  - the old Burnley save loaded with empty records and was left unchanged
  - no console errors
