# Hub standard shape

Step 4 of [the engine, layout and accessibility audit](AUDIT-2026-12-19-ENGINE-UI-ACCESS.md). The game now follows the "standard shape of a game" and the choice-scan input contract in Benny's hub guide (`bennyshub/ACCESSIBILITY.md` in NARBEHOUSE/Narbehouse.github.io, sections 3, 4, 7, 9 and 10). It also follows the switch hub's integration requirements (`switch/accessibility.md`).

## The standard shape

**Main menu:** New game, Continue (when there's a save), **How to Play**, **Settings**, **Exit Game**.
- Exit Game in the hub sends `focusBackButton`, as before.
- Standalone, Exit Game saves and shows "Game closed. Your progress is saved."
- Contrast, text size and the old "Switch mode" toggle moved into Settings.

**Settings**, in Benny's order. It's reached from the main menu and from the match pause menu.

| Item | Values |
|---|---|
| Text to speech | On / Off |
| Voice | cycles the device's English voices |
| Contrast *(this game's option)* | High / Standard |
| Text size *(this game's option)* | Large / Standard |
| Auto scan | On — One Switch / Off — Two Switches |
| Scan speed | 1 to 5 seconds; the default is now 2 s (was 1.5 s) |
| Reset progress | two steps |
| Back | returns to where Settings was opened |

- **Highlight after a change:** the changed item stays highlighted, and the game speaks what the change means, e.g. "Auto scan on. One switch. The highlight moves by itself; Enter chooses."
- **Inside the hub:** changes to text to speech, voice, Auto Scan and scan speed go back to the hub as `narbe-voice-settings-changed` and `narbe-scan-settings-changed`.
- **Hub-only settings:** parking, loops, the Space brake and Wait for Speech stay in the hub's own settings, as the guide asks.
- **No Sound Effects item:** the game has no sound effects; its only audio is speech.

**Reset progress:** the first choice arms it. Its label becomes "Reset progress: choose again to delete your career", and the game says what will be deleted. Only a second choice deletes the career. Choosing anything else disarms it, and so does reopening Settings.

**How to Play:** two short pages, Controls and The game, each read aloud as it opens, with "Read this page" and Back.

**Pause menu:** in both the text match and the graphical match, Pause opens Continue match, Settings, **I Need Help**, Main menu and Exit Game.
- **I Need Help** says "I need help, please!" twice, even with Text to speech off, and shows the words. Auto Scan stays on it while it plays and moves on one interval after it ends; a voice that never reports its end releases it after 12 s. The menu stays open.
- **No Restart:** a career match can't be restarted or abandoned.
- **Leaving the match:** Main menu and Exit Game save the match where it stands, and Continue on the main menu carries on from there.

**One-way doors:**
- **Newly confirmed:** starting the next season and releasing the suggested players now ask first. The safe choice comes first, and the question is spoken as it opens.
- **Already confirmed:** sell, release, simulate to full time, and a new game over a save already asked first.
- **Not confirmed:** transfer bids and signings, because a signed player can be sold again. The switch hub guide also warns against unnecessary confirmation screens.

## Switch input

- **Acting on release:** choices act when the switch is released. Auto-repeat is ignored, and a press the input filter rejects has its release ignored too. Half-held keys are cleared when the window loses focus or a new screen opens.
- **Two switches:** a Space press steps forward. Holding Space steps backwards, once per scan interval.
- **The blank stop (−1):** it sits between the last choice and the first in both directions. Enter there does nothing, except park the scan in Auto Scan with "park when chosen".
- **Space brake in Auto Scan:** Space freezes the scan the moment it goes down. The paused choice gets a dotted outline and no "Paused" text. A short release stays paused; a second tap, or releasing a long hold (0.8 s), resumes after a full interval. On the blank stop or while parked, Space does nothing.
- **Parking:**
  - Passing the blank stop in Auto Scan with parking on says "Park".
  - Auto parking parks after the chosen number of full loops and says "Parked".
  - While parked the status line says "Parked. Press Enter to start scanning.", and Enter starts at the first choice without choosing it.
- **New menus:** with Auto Scan and parking on, a new screen opens parked, silently. A redraw of the same screen keeps the scan as it was.
- **Back:** a Back choice returns to the item that was chosen on the screen it goes back to, e.g. Back from the league table lands on "League table".

## Display settings from the hub

Inside the hub, the game reads the hub's display settings from the hub page, or from `switch-hub-v1` if it can't. The hub's high contrast, larger text, reduced motion and highlight colour (yellow, cyan, white or pink) are the starting point, and a choice made in the game's Settings wins. They're read again whenever the game window gets focus. Reduced motion also follows the system setting.

On tablets (601–1099 px wide, at least 900 px tall), buttons are at least 64 px tall, as Benny's visual rules ask.

## Checking it

**Browser, with real key events:**
- step, hold to go back, Enter on the blank stop, Enter on release, Back restoring the item
- brake with dotted outline, short release staying paused, second tap resuming
- new menus opening parked, Enter resuming at the first choice, Enter on the blank parking it, auto-parking after one loop
- the pause menu in both match types; Main menu saves the match and Continue resumes it

**In a frame** under a page with high contrast, larger text, reduced motion and a cyan highlight, the game picked all four up.

**Layout and WCAG audits:**
- `layoutAudit({modes: true})` now covers Settings (and with reset armed), both How to Play pages, Game closed, and both new confirmations. No failures in any display mode at the hub's six sizes over 600 px and the seven short sizes.
- `wcagAudit({spacing: true})` found no problems at 1280×720.
- At 768×1024, buttons measure 64 px.

**Tests in `tests/baseline.test.cjs`:** eight new tests covering:
- the main menu and How to Play
- the Settings order and labels, with the highlight kept on a change
- two-step reset
- the pause menu and I Need Help with speech off
- the season confirmation
- release-based input, the blank stop, held-Space reverse and the brake
- parking and Back restore
- hub display settings

`node --test tests/`: 155 pass.

## Shipping checklist (Benny's §10)

| Item | Status |
|---|---|
| Classify every state as CHOICE or MECHANIC | Every screen is a choice. The match clock runs on its own, but it never needs a press: it's watched, and pausing is a choice. |
| Root loops visit a silent −1 both ways; Enter inert there | Done |
| Auto passing, chosen parking and 1/2/3-loop parking; parked Enter resumes without selecting | Done |
| Preserve native long-hold pause while parked; multiplayer switch ownership | Not applicable: no hold-to-pause (Pause is a scannable choice) and no multiplayer |
| Brake freezes on press, keeps label speech, marks the choice, resumes after a full interval | Done. Speaking "Paused" after the label isn't added. |
| Brake Off keeps the former Auto Space behaviour | Done: Space does nothing in Auto Scan with the brake off, as before |
| Speech wait handles end, error, disabled, cancelled and timeout | Unchanged from before: end, error and a length-based timeout settle it, and disabled speech never holds the scan |
| Settings changes and redraws keep stable identity; removed items clear safely | Done: Settings keeps the item by key; redraws keep the label (focus) or clear to −1 |
| Nested Back restores the same item; fresh returns open at −1 | Done for Back choices. The game uses flat lists, so Benny's row-level Back stop doesn't apply. |
| Valid short releases work without another debounce | Done: only the existing input filter |
| No key or timer state leaks across blur, screen changes or gameplay | Done: cleared on blur and on every new screen |
| New global controls stay central-only | Done: parking, brake and Wait for Speech aren't duplicated |
| Existing gameplay, defaults, timing, difficulty and sound intact | Done. One default changed on purpose: scan speed is now 2 s, Benny's default. |
| Destructive actions confirmed; exits return to the hub | Done |
| Status and layout readable at tablet, narrow and short sizes | Done (see the audits) |
| Record the surfaces tested and device limits | This page |
| A person with the intended switch setup tests the complete play path | **Not done yet.** The maintainer chose to list the game in the switch hub (`hubs.switch: true`) before this test. `hubs.benny` stays `false`. |

**Other limits:**
- **Help speaker:** I Need Help speaks in the game's voice. Benny's communication speaker (Speaker Mode) belongs to his hub's own page and isn't reachable from this game.
- **Untested here:** Windows High Contrast and screen readers (see [WCAG-2-2-AA.md](WCAG-2-2-AA.md)).
