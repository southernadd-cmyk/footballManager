# FM24 — Graphical match commentary

Step 2 of the match audit (`MATCH-AUDIT-2026-12-19.md`).

The graphical match's lines now come from one commentary writer, `fm-commentary.js`, used by the playback bridge (`fm-spatial-playback.js`).

## What changed for the listener

- **Set pieces are said once.**
  - "Corner to Exeter." is said, but the kick itself is not.
  - Fouls name both players and the side getting the free kick: "Foul by Gordon Hobson on Malcolm Murray. Free kick to Mansfield, in a dangerous position."
  - "Dangerous" means within 30 yards of the goal that the fouled side attacks, found from the goalkeepers' ends, which swap at half time.
- **Plain words for engine events.**
  - "Mark Kearney takes a knock but carries on." or "… is hurt and cannot carry on."
  - Blocked shots name the shooter and the blocker: "Richard Young's shot is blocked by George Foster." The old line named the blocker's team as if it had shot.
  - Engine words such as dribble, second ball, recovery and challenge stay off the commentary.
- **Chances are described.** Each one gets:
  - the build-up: cutback, loose ball, late run, one-two, cross, set piece
  - the passer, when the last pass to the shooter is known
  - headers from a won aerial duel
  - the distance in yards to the goal being attacked (none past 40 yards)

  For example: "Bryan Robson meets Mark Hughes's cutback and shoots from close range."
- **Shot and outcome together.** When a shot and its outcome happen in the same moment, they're said together. A block is then said in a short form that doesn't repeat the shooter.
- **Saves are graded:** one-on-one blocks, parries that leave the ball loose, and routine saves.
- **Goals in context.**
  - opener, equaliser, taking the lead, late winner (85th minute on), extending a lead, a goal back
  - second goals and hat-tricks
  - the score said in full

  For example: "GOAL! Danny Bailey pounces on the loose ball from 9 yards. That's the equaliser. Mansfield 1, Exeter 1."
- **Bookings and sending-offs.** Bookings give the reason. A red card gives the reason and how many players are left.
- **Varied but repeatable wording.** Each kind of line has two or three wordings. The choice comes from the event itself, so the same match always reads the same, including after a restore.
- **Grammar:** "1 minute", not "1 minutes".
- **Summaries.** The half-time and full-time messages now give shots, shots on target, corners and possession:

  > Full time. Burnley 2 – 1 Walsall. Shots: Burnley 11 (2 on target), Walsall 12 (3 on target). Corners: 4–7. Possession: 49%–51%.

  A match restored from a save has not seen its earlier events, so it gives no statistics rather than wrong ones.

## How it fits

- **Calling the writer:** `commentaryWriter(teams)` returns `describe(event, nameOf, sideOf)`, which gives `{text, priority, short?}`.
  - Priority 0 is context only and is never shown.
  - Priority 3 and above is spoken.
  - Goals (priority 6) interrupt.
- **Writer state:** the writer remembers the last pass, aerial duel, set piece and shot, so outcome lines can refer back to them. `observe(frame)` keeps possession and the goalkeepers' ends.
- **The bridge:** `spatialPlayback(ownSide, initial, resumed, teams)` passes each event's text and priority. It also has `summary()`.
- **The presentation:** it uses the writer's priority to pick the line shown in each moment, falling back to `KEY_EVENTS` for lines without one.
- **Loading:** `fm-commentary.js` loads before `fm-spatial-playback.js` in the page, the site build and the tests.

## Checked

- `tests/commentary.test.cjs` (6 tests):
  - set pieces said once and engine words hidden
  - the dangerous free kick judged by attacking direction
  - build-up, passer, distance and headers
  - blocks naming the right players
  - graded saves
  - every goal context, including hat-tricks
  - penalties counting as shots
  - summary figures and possession
  - no statistics after a restore
  - whole-minute labels
  - the same words for the same events
- Existing presentation tests updated to the new goal line.
- All 131 tests and every graphical engine test pass.
- 30 graphical matches from real fixtures all finish. No line in 908 sampled ones contains a missing name, placeholder or doubled punctuation.
- In the browser:
  - live lines are spoken ("1 minute. … reacts first to the loose ball and shoots from 13 yards.")
  - the full-time message carries the summary
  - no console errors
