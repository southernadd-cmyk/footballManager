# Commentary graph

"Play match" is told in words, so the words between chances matter. Before this change, the listener heard only chances, set pieces and cards. Between them the screen just said who was on the ball. The commentary graph adds how the play is going, the time and score, and callbacks to earlier moments. It's modelled on The Office's narration graph (`wrestler/assets/js/graph-narration.js`).

## How it works

The graph lives in `fm-commentary.js`, inside `commentaryWriter`.

- **Nodes are phases of play:** restart, contest (the ball is won or loose), build-up, attack (the side on the ball is in the last third), chance and stoppage.
- **Only engine events move the graph.** A pass, receive, dribble, tackle, interception, recovery, shot, foul or kick-off moves it on. An inaccurate pass moves nothing.
- **Lines are said on edges only** (`PHASE_LINES`), so each one describes something the engine really did:

| Edge | When | For example |
|---|---|---|
| contest → build-up | a forward pass: through ball, switch of play, line-breaking or progressive pass | "Hansen switches the play." |
| build-up or contest → attack | the side on the ball reaches the last third (35 metres from goal) | "Danger here for Everton." |
| quick break | won back in the side's own half, and in the last third within 8 seconds | "Everton on the break!" |
| attack → cleared | the defending side wins the ball in its own third | "Good tackle by Ratcliffe." |
| attack → cross | a cross from the last third | "In comes the cross from Barnes." |
| restart after a goal | the kick-off, with what the goal means for the side kicking off | "Everton restart, a goal down." |

- **Momentum** is measured over the last ten minutes, from possession, shots and corners won:
  - one side on top: "It's all Liverpool at the moment."
  - the other side coming back: "Everton have found a foothold now."
  - no shot or corner for fifteen minutes: "Chances are few and far between."
- **Time beats** are said once each, at 15, 30 and 43 minutes, the hour, 75 and 85 minutes, and stoppage time, with the score: "Five minutes left. Walsall hang on." Each beat is in its own half. A beat that can't be said within five minutes of its time is dropped, so it's never said late.
- **Callbacks** count what really happened and are added to the event's own line:
  - a player's third and fifth shot
  - a keeper's third, fifth and seventh save
  - a side's fifth and tenth corner
  - a player's second foul, his third and fifth ("He's living dangerously."), and a foul by a player already booked
  - a goal against the run of play: the other side had four or more attempts in the last fifteen minutes, the scorers one at most

## Variety

- Each family of lines rotates through its wordings with its own counter. A line is never said again within six graph lines.
- The same events always give the same words.
- A line that needs a player's name is skipped when the name isn't known.
- **Pacing:**
  - at least 60 match seconds between graph lines
  - 3 minutes before the same family (breaks, attacks, build-up, clearances, crosses) is used again
  - 10 minutes between momentum lines for a side

  That comes to about one line a minute.
- **The 1990–91 voice:** "pressing forward", "on the break", "living dangerously". No modern terms such as pressing triggers or expected goals.

## Speech

Switch users rely on text to speech, so graph lines are quiet lines:

- **Short:** at most 10 words, not counting the length of team names (`ASIDE_WORDS`; a test checks every line).
- **Shown with no minute:** time beats say the time themselves.
- **Only in quiet events:** a graph line is never attached to a chance, card or set piece.
- **Spoken only in a quiet spell** (`commentaryVoice`):
  - nothing else is waiting or being said
  - at least 8 seconds since the last spoken line
  - no chance within the next 6 seconds of match time
  - the line can start within 1.5 seconds, or it's dropped
  - any event line replaces a waiting quiet line
  - the one-switch scan rule still applies

## Accuracy and saves

- Graph lines are words, not events. They come as their own items (`kind: 'aside'`, `quiet: true`). They are not passed to `onScore`, and they're left out of the commentary that `finish()` hands back. Scores, cards and results don't change.
- The engine, its random draws and the highlight levels are untouched. Highlights still play at live speed.
- **A restored match** carries on with its saved score. It makes no callbacks and says nothing about a quiet spell, because it hasn't seen the earlier events. Time beats already passed are not said.
- **Also fixed:** goals from direct free kicks and long shots now have their own words ("curls the free kick in", "scores with a long shot"), and a corner to a side whose name starts with a vowel reads "an Exeter corner".

## Checked

- `tests/commentary-graph.test.cjs` (10 tests):
  - every edge
  - no graph line with a chance, card or set piece
  - line length
  - time beats once each, in their half, never late
  - restarts after goals
  - callbacks and the run of play
  - restore
  - a whole simulated match: deterministic, no line repeated within six, about one line a minute
  - the quiet voice rules
  - graph lines kept out of the match events
- Two real engine matches (seeds 7 and 31) read through the bridge: 83 and 71 graph lines, with no missing names.
- In the browser, a restored career match showed and spoke the graph lines, with no console errors. The test save was put back unchanged.
