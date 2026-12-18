# FM13 — Versioned saves, match recovery and profile saves

Requirements: FR13, US16, US17. Fixes code-review finding 5 (16 December 2026): reloading during a match threw the match away, so a defeat could be avoided.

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

**No abandoning: simulate to full time instead.** A career match always ends in a result. The graphical match no longer offers "Abandon match (no result)". It offers "Simulate to full time" during play and at half time, after a confirmation that no more changes can be made.
- **How it plays out:** the engine plays the rest of the match at full speed with the current mentality. Half time and injury stoppages resume as their buttons would: seriously injured players are withdrawn, and half-time tactics and fatigue are recorded.
- **Nothing lost or counted twice:** `matchPresentation().finish()` first hands back any events already fetched from the engine but not yet shown. Every event, watched or simulated, passes through the same `noteEvent`, so the score, cards and injuries reach the career exactly as if the match had been watched.
- **Recovery:** the checkpoint is saved once per simulated minute, so a reload during simulation resumes the match there.
- **Getting out:** the full-time screen then records the result as usual. Only the research preview can still be left without a result. If the graphical match fails, a career match can only restart as a classic text match.

## Separate saves for each hub player (US16)
The game follows the Switch hub's profile save contract v1 (`docs/PROTOCOL.md` in the switch repo), and `hub.config.json` opts in with `profileSaves: 1`.
- **Profile launch:** the hub adds `hubProfile` (32 lowercase hexadecimal characters) to the launch address. The game accepts it only when it is running in a frame whose parent has the same origin and a `/switch/` path.
- **Keys:** every gameplay record is then kept under `switch-hub-save-v1:<hubProfile>:football-manager:<record>`. The records are `career` (the save above, including any match in progress), `scan-prefs` and `match-view`.
- **No fallback:** in profile mode the game never reads the shared save or shared preferences, so one player cannot continue another's career.
- **Standalone and other hosts:** with no `hubProfile`, the original keys are used, so existing saves are unaffected.
- **Malformed launch:** a `hubProfile` that fails these checks turns saving off entirely. The start screen says progress will not be saved and asks the player to reopen the game from the hub. No key is read or written, so neither the shared save nor any player's save can be overwritten.
- **Shared settings:** the hub's own scan and voice settings (`narbe-*`) stay shared, as the contract says.
- **No personal data:** the identity is the hub's random slot ID. This is logical separation between trusted games on one origin, not a security boundary.

## Tests
- **Engine:** `spatial-recovery.test.ts` plays a full match with a half-time substitution, a mentality change, an injury stoppage and a requested stoppage. It rebuilds the match at six points (kick-off, mid-half, the half-time gate, after half time, just before a pending request, and full time). Every later frame matches the original exactly, and every rebuilt match reaches the same full time. Malformed and out-of-order logs are refused.
- **Game:** baseline tests cover the save schema, legacy loading, refusing newer saves, the checkpoint travelling with the career and clearing with the result, single application, dropping stale checkpoints, and new careers not inheriting a match.
- **Simulate to full time:** a match-view test stops playback after 0, 1 and 6 seconds, including while an engine step is still in flight, and checks every event arrives exactly once and the score stays right. A baseline test checks there is no abandon option and that simulated events share the watched path.
- **Browser (simulate):** a restored graphical match at 3:04 was simulated to full time. Half time resumed by itself, Burnley's two yellow cards and red card were recorded, the 0–1 result was applied once, and the checkpoint cleared.
- **Playback:** the match-view test checks that playback resumes from a mid-match frame without recounting its events.
- **Profiles:** baseline tests check launch validation (malformed, upper-case, not framed, other origin, other hub, unreadable parent). They check that two players and the standalone game keep separate careers and preferences under the exact contract keys, that a profile launch never falls back to the shared save, and that a malformed launch writes nothing.
- **Browser (profiles):** a local page framed the game under a `/switch/` path. Player A started a Cardiff career under their own key while the standalone Burnley save stayed unchanged. Player B saw no saved career. Player A got Continue back with Cardiff. A malformed launch showed the warning and no Continue, and the standalone game still loaded Burnley.
- **Browser:** a graphical match was reloaded at 3:00 (tick 720) and restored there, then played on and kept saving. A classic match was reloaded at event 10 (24 minutes) and restored there, then played on. Abandoning cleared the checkpoint. A schema 1 save loaded and was rewritten as schema 2.

## Not covered
- Profile saves were checked with a stand-in hub page, not the real Switch hub, because the manifest's `hubs.switch` flag is still false and the game is not in that catalogue.
- Clearing a hub slot is the hub's job (it removes keys under the profile prefix); the game adds nothing for that.
- **Caching after an update:** the deploy now tags every script and the worker with a hash of its contents (`tools/stamp-assets.cjs`, run by `pages.yml`). A changed file therefore gets a new address and is fetched at once, while unchanged files stay cached. `index.html` itself is not tagged: GitHub Pages lets browsers keep it for up to 10 minutes. Until then the player gets the previous release as a consistent set, including its save handling.
- The classic text match has no simulate option; it is already quick to play through.
