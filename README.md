# Football Manager 1990

**Build a football club in the 1990–91 English Football League, at your own pace.** A free browser-based management game designed around one or two assistive switches, inspired by classic football management games.

[Play Football Manager 1990](https://southernadd-cmyk.github.io/footballManager/) · [Switch Game Hub](https://southernadd-cmyk.github.io/switch/) · [Hub accessibility guide](https://github.com/southernadd-cmyk/switch/blob/main/accessibility.md)

## Getting started

1. Choose New game, then select one of four divisions and your club. Start in Division 4 for the classic promotion challenge.
2. In the club office, pick an eligible eleven, choose a formation and set your tactics for the next opponent.
3. Play the match with graphical pitch pictures and commentary, or use the classic text match. Pause the match to review decisions and make changes.
4. Read the result, check the league table, negotiate transfers, renew contracts and manage your finances.
5. Develop the club and compete for promotion, league titles and cup trophies over successive seasons.

Choose Continue to return to your saved career. The game saves as you play, including an unfinished match. New game and Reset progress guard against accidentally replacing a career.

## Football world

- All 92 clubs from the four divisions in the 1990–91 league scenario.
- New careers draw on 2,023 researched opening-squad players. Skills are gameplay estimates; fictional academy cover is labelled when it is needed.
- Choose from six formations, including 4–4–2, 4–3–3, 5–3–2, 3–5–2, 4–5–1 and 4–2–4. Consider player condition, injuries, suspensions and positional suitability.
- Set tactics, scout the transfer market, negotiate fees and contracts, manage wages and use club finances to build a sustainable squad.
- Watch the pitch alongside commentary by default. Settings → Match pictures can show goals, key moments, most moments or the whole match; the match options also offer words-only presentation. These options change the presentation, not the simulation.

The opening-squad research and estimated data support a playable historical scenario rather than a claim to recreate every real fixture or player statistic. Existing careers retain their own squads.

### Transfer brief

In the club office, open **Transfer market** to see the weekly shortlist and the optional **Transfer brief**. The brief suggests up to three individual signings based on available players for your chosen formation: filling a starting gap, adding reserve cover or improving available starting skill. It accounts for the current asking price or counter-offer, any required release payment, wages, the available cash balance and projected weekly finances. Each option is assessed separately, not as a package of purchases; a suggested deal is not a guarantee that the selling club will accept it. If no suitable signing fits the budget and squad limits, the brief says so. Choose **Read shortlist** to hear the brief and the complete list. You still choose whether to open and negotiate an offer; nothing is signed or spent by reading the brief.

### Tactical presets

From the pre-match **Tactics** screen, choose **Tactical presets** to compare Balanced, Protect the Lead (defensive and tight marking) and Chase the Game (attacking with direct passing). They combine existing tactical settings; they do not change the formation or selected players. The estimates compare each preset against your current settings for the selected eleven and next opponent, using the classic text match model. They are not guaranteed results, and the graphical match may differ. Man-to-man marking reduces chances against but costs energy. Review the proposed settings before applying, or go back without changing anything. All individual tactical controls and the existing balanced reset remain available.

## Accessible play

| Mode | How to play |
| --- | --- |
| One switch | Wait for the highlight, then press your switch to choose. |
| Two switches | Next switch moves the highlight; Select switch chooses. |
| Mouse or touch | Choose visible buttons directly. |

No rapid or precisely timed managerial choices are required. The game's decisions wait for your input; matches have a pause menu with Continue, Settings, I Need Help, Main Menu and Exit Game. Use How to Play to repeat the short instructions. Scanning includes a blank stop between loops to help prevent accidental selection. Settings has optional text-to-speech, voice selection, scan speed (1–5 seconds), high contrast and larger text. Its match-presentation choices include still pictures for reduced motion; all match information remains available in commentary.

For technical setup only, the standard keyboard-emulating switch mappings are Space and Enter. Configure supported alternative mappings through the Hub's accessibility settings. The game exchanges supported scan and speech settings with its same-origin Hub, and the manifest opts in to profile-aware saves; local standalone preferences remain available. Hub display preferences provide starting values for the game's presentation, with game-specific overrides where implemented.

The Hub's individual player profile keeps career and match progress separate from other profile and standalone saves. Each browser stores its own progress; there is no automatic cloud sync. A missing or invalid Hub profile must not overwrite a standalone career. Exit Game returns an embedded player to the catalogue, or offers Back to main menu in standalone play.

The Hub guide records maintainer-reported one- and two-switch checks of the then-current listed games on 23 December 2026. Browser regression checks use keyboard-emulated switches and do not establish physical hardware or speech quality for every later release. The game is in ongoing development, not formally accessibility-certified.

### Optional offline play

When offered in the Switch Game Hub, download this game while connected before trying to play offline. The download includes the complete stamped release and graphical match worker; it does not copy any career, profile or preference. Offline play temporarily uses a known local device voice where available, without changing the selected voice preference. If speech is unavailable, the game's visible text and live region remain available; the Help call cannot summon assistance aloud without a working device voice. Normal online play is unchanged.

## Development

No installation is needed to play the published static website. To work locally, serve the repository over HTTP (for example, `python3 -m http.server 8000`) and open `http://localhost:8000/`.

The browser loads the game from `index.html`, with separate data, era, squad, match engine, commentary, playback and presentation scripts. The original recovered database is preserved in `fm-data.js`; new career squad data is generated in `fm-squads.js`. See [Match highlights](docs/MATCH-HIGHLIGHTS.md) for the timing and presentation contract.

The Pages build runs `node tools/build-spatial-worker.cjs --test`, then `node tools/build-offline.cjs _site` and `node tools/check-offline-manifest.cjs _site`. The offline manifest hashes the *stamped* files, including the built worker, and a game-scoped service worker serves only the verified version selected by the Hub. The offline browser suite (`node tools/check-offline.cjs` with Playwright installed) uses isolated profiles and tests both switch modes with networking disabled.

The Hub manifest declares eight optional achievements, including first win, first signing, promotion and cup victories. These are for personal enjoyment, not assessment.

## Licence and feedback

The project's source code is released under the [MIT licence](LICENSE). Historical football names and facts are used for the simulation; any third-party rights remain with their respective holders.

Report gameplay or access problems through [GitHub Issues](https://github.com/southernadd-cmyk/footballManager/issues). Include the browser/device, switch mode, relevant settings, the affected screen and the expected and actual result, avoiding personal player information.
