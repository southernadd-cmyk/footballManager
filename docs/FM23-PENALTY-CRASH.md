# FM23 — Scored penalties no longer stop the graphical match

Step 1 of the match audit (`MATCH-AUDIT-2026-12-19.md`).

## The bug

- **What the engine sends:** when a penalty is scored, the graphical engine sends a `penalty` event (outcome `goal`) already carrying the new score, then the `goal` event with the same score, then the kick-off.
- **What went wrong:** the playback bridge (`fm-spatial-playback.js`) checks that only goals change the score. It treated the penalty event as a score change without a goal and threw "Score changed without goal".
- **The result:** the graphical match stopped, and a career could only restart it as a text match.
- **How often:** 8 of 30 matches played from real career fixtures in Node (27%).

## The fix

- **Where:** a non-goal event may carry a score one goal ahead in two cases: when it is a scored penalty, or when a goal later in the same frame brings exactly that score.
  - Such an event is shown at the score before the goal, and the goal counts it as usual.
  - Every other score change without a goal is still refused, so the bridge's protection against a broken event stream stays.
- The engine and worker are unchanged, so no rebuild is needed.

## Checked

- **Regression test** (`tests/match-view.test.cjs`), using the exact sequence from a match that failed:
  - the penalty is shown at 1–1 and the goal makes it 2–1, counted once
  - the same works when it's the opponent's penalty
  - a missed penalty leaves the score alone
  - a shot that changes the score is still refused

  The test fails without the fix.
- **The same 30 matches** now all finish (32 penalty events between them).
- All 125 tests and every graphical engine test (`tools/build-spatial-worker.cjs --test`) pass.
