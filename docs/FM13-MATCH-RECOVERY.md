# FM13 — Versioned saves and match recovery

Requirements: FR13, US17. Fixes code-review finding 5 (16 December 2026): reloading during a match threw the match away, so a defeat could be avoided.

## Versioned save
- The save is now one record: `{schema: 2, career, match}`. The career and any match in progress are written in one `localStorage` write, so they can never disagree.
- Schema 1 saves (the bare career object) still load.
- A save from a newer schema is refused with the existing "cannot be read" message rather than misread.
- Starting a new career clears any match left from the previous one.

## Results applied once
- Each fixture gets a key (season, competition, match day or round, opponent) when it is drawn.
- `applyResult` records the key with the result and clears the match checkpoint in the same save. Applying the same fixture again changes nothing.
- On load, a checkpoint for a fixture whose result is already recorded is dropped.

## Continue returns to the match
If a career match was in progress, Continue goes straight back into it, paused, with "Resume match". The club screens are not reachable until the match is finished, so a reload cannot be used to avoid a result.

**Classic text match.** Both halves are simulated in advance, so the checkpoint holds:
- the current half's events and position
- the score, phase (play, half time or full time) and substitutions used
- the players who have been taken off
- the fatigue ledger

Substitutions and half-time tactics already live in the career, so they are saved with it. A checkpoint is taken after every event, at half time, after each half-time change, at the second-half kick-off and at full time.

**Graphical match.** The engine produces the same match for a seed however its steps are batched; the test checked all 18 five-minute points of a full match at batch sizes of 128, 37 and 1. So the checkpoint holds the seed, the kick-off squads and tactics of both sides, and a log of the manager's decisions:
- substitution requests
- substitutions
- half-time and stoppage resumes

Each decision is stored with the engine tick at which it was made. The checkpoint also holds the career-side state: the squad, fatigue ledger, cards and injuries seen, substitutions used and score.

On reload, the worker's new `replay` command rebuilds the match up to the saved tick and returns the frame there. Playback starts from that frame without recounting its events, so a card is never applied twice. A checkpoint is taken every 30 seconds of match time, at every stoppage, after each decision and at full time.

A substitution requested ahead of the point on screen is kept and re-applied when play reaches it. Any other decision logged ahead of the saved point is refused, so a different match is never produced.

**Abandon.** "Abandon match (no result)" remains an explicit way out of the graphical match, and it clears the checkpoint. Falling back to the classic match after a graphical failure also starts afresh.

## Tests
- **Engine:** `spatial-recovery.test.ts` plays a full match with a half-time substitution, a mentality change, an injury stoppage and a requested stoppage. It rebuilds the match at six points (kick-off, mid-half, the half-time gate, after half time, just before a pending request, and full time). Every later frame matches the original exactly, and every rebuilt match reaches the same full time. Malformed and out-of-order logs are refused.
- **Game:** baseline tests cover the save schema, legacy loading, refusing newer saves, the checkpoint travelling with the career and clearing with the result, single application, dropping stale checkpoints, and new careers not inheriting a match.
- **Playback:** the match-view test checks that playback resumes from a mid-match frame without recounting its events.
- **Browser:** a graphical match was reloaded at 3:00 (tick 720) and restored there, then played on and kept saving. A classic match was reloaded at event 10 (24 minutes) and restored there, then played on. Abandoning cleared the checkpoint. A schema 1 save loaded and was rewritten as schema 2.

## Not covered
- Profile isolation (US16, the rest of FR13) is not done. The save key is still shared by every player using the same browser and host.
- The browser cached `spatial-worker.mjs` during local testing and served an older engine until it was forced to refetch. Released versions may need a cache-busting query on the worker and scripts, so players get the new engine after an update.
- Abandoning a graphical career match still records no result. Whether that escape should stay is a decision for the maintainer.
