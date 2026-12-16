# FM06B/C — graphical match presentation

FR05, FR04 (presentation clause), US08, US19, NFR01, NFR05, NFR06, NFR09, NFR10. The whole match is drawn from the spatial engine's own frames. Nothing here simulates football, uses randomness or decides an outcome. Available where the spatial engine is: the opt-in research preview (`index.html?spatial=research`). The career match still uses `fm-match.js`, which has no continuous positions to draw.

## Try it locally
1. `node tools/build-spatial-worker.cjs` (needs git, npm and network; builds the revision pinned in `engine-trials.yml` into the git-ignored `spatial-worker.mjs`).
2. Serve the folder over HTTP, for example `python -m http.server`.
3. Open `/?spatial=research`, choose a club and squad, then select Experimental match preview.

## Modules
| File | Responsibility |
|---|---|
| `fm-match-timeline.js` | Buffers frames, runs the game clock, interpolates between frames, stops on every event frame, keeps the last chance for replay. No DOM. |
| `fm-match-renderer.js` | Draws one sampled state on a canvas: original procedural pitch, stand and pixel-art players. No files imported, so no new licences. |
| `fm-match-presentation.js` | Pacing, views, replay, commentary timing, requesting worker batches. |
| `index.html` `showSpatialPreview` | Menus, score, speech and scan wiring only. |

Input contract: the existing `init`/`step`/`resume` worker messages, adapter frames, and `spatialPlayback().consume(frame)` for validated score and text. None of those files changed.

## Behaviour
- Standard speed is 8 times real time, about 12 minutes; the others are about 23, 6 and 3 minutes. Play slows around shots and holds on goals.
- Views: whole pitch, follow the ball, still pictures (one a second, no animation; the default when the system asks for reduced motion), words only. Speed and view are remembered on the device under `fm-match-view`.
- Opening options pauses the match. Half time and full time wait indefinitely, and the second half is not requested until the manager starts it.
- Teams differ by pattern and brightness as well as colour: own team plain, opponents hooped. These are not historical club kits.
- Key moments are spoken. Goals interrupt; other lines wait for current speech and are dropped when stale. With one switch, scanning must move between non-goal lines, so commentary cannot starve it.
- The pitch takes the height left by text and controls, so the screen does not scroll.
- When a restart repositions players faster than anyone can run, the picture cuts instead of sliding them. A goal or miss uses the event's own ball position; a goal is held at the net because the engine's tick overshoots it.

## Engine data requests
Optional additions to the adapter's `frame()`/`event()`. The renderer works without them.
| Need | Why | Source |
|---|---|---|
| `ball.z`, or pass/shot height class | Lofted passes, crosses, headers and shots over the bar are drawn along the ground | Not in engine state; event `outcome`/route may be enough for a class |
| `player.number` | Shirt numbers | `playerNumber` is in the upstream snapshot but not passed through. Manual substitutes currently get 90+, so agree period numbering first |
| `player.yellowCards`, injury state | On-pitch booking and injury markers | Upstream snapshot |
| Event `targetId` for dismissals and substitutions, with outgoing position | Show a player leaving | FM06A.4 |
| Referee and linesmen positions | Period presentation | Not in engine; low priority |
| Half-time flag separate from the second-half kick-off positions | At half time the only frame already shows the second-half line-up | Adapter |

## Engine behaviour seen while drawing (for FM06A.4/5)
Seed 42, Liverpool 4-3-3 against Everton 4-4-2:
- **Kick-off shape:** both teams line up in full formation across the whole pitch, forwards beside the opposing defence. Players should be in their own half.
- **Corner at the wrong end:** at 1945.5 s the away side misses at x=0, and a corner is then given to the home side at x=1. A goal kick at x=0 is expected.
- **Second-half clock:** it continues from first-half stoppage (2780 s, 46:20) instead of restarting at 45:00.

The presentation shows these as the engine reports them.

## Verification and limits
Automated: `tests/match-view.test.cjs` (synthetic frames, all views, pause, replay, commentary timing, projection) and `tools/research/spatial-presentation.test.ts`, which plays a complete real match at each speed, managing each side, and checks every engine event is presented once and in order.
Browser: one Chromium build, viewports 1024x768, 1280x720, 1366x768, 1920x1080, 768x1024, 375x667 and 844x390; simulated Space/Enter, one-switch automatic scanning.
Not done: physical switches, listening to real speech output, other browsers, target-device performance, screen-reader review, browser zoom. No match sound (FM07B). Half-time replay is not offered; full time is.
