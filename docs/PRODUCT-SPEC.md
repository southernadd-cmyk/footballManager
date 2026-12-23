# Football Manager 1990 — Switch Edition
## Product design and software requirements specification
Version 0.2 — approved roadmap revision, 16 December 2026. Owner: project maintainer. Baseline: merged FM06A (PR #14). This document specifies targets, not a claim that every requirement is implemented or verified.

## 1. Vision and scope
An independent, browser-based football management game inspired by the simplicity of early football management titles and the expanded decisions of Football Manager 2. Start in the 1990–91 English league scenario; build a club over multiple seasons. Simplify interaction, not meaningful football decisions. Use original code and artwork; no commercial ROM, copied sprites or unreviewed third-party code in the distribution. Historical roster accuracy is a separate research task; label fictional reserves.
In scope: club selection, squad management, tactics, match highlights, league and cups, transfers, finances, training, career progress, accessible settings, saves and both hubs. Out of scope for v1: online multiplayer, real-time player control, paid purchases, mandatory accounts, contemporary live football data, exhaustive modern football management complexity.
Success: a player can independently complete a season, understand decisions and match outcomes, save/resume and return to the launcher using either switch mode without needing assistance with ordinary gameplay.

## 2. Proposed personas (hypotheses, not researched participants)
| ID | Persona | Goals | Barriers / needs |
|---|---|---|---|
| P1 | One-switch football fan | Independently choose a club and manage a career | Automatic scanning with Enter, adjustable timing, no rapid responses, reliable parking, short scan labels |
| P2 | Two-switch experienced player | Detailed tactical control and replayable seasons | Space advances, Enter selects; predictable navigation, neutral stops, efficient groups, no pointer-only tasks |
| P3 | Player who benefits from simplified language or spoken information | Understand team decisions and match events | Consistent language, spoken summaries, replay, guided setup, no colour-only indicators |
| P4 | Teacher/carer supporting a player | Configure access and help a player start without taking over decisions | Clear setup, practice, preference inheritance, isolated local saves, explicit return and troubleshooting |
| P5 | Retro football management enthusiast | Enjoy a credible period simulation and graphical highlights | Meaningful tactics, responsive match simulation, historically grounded teams, fast optional playback, keyboard/pointer controls |
Personas may overlap. Do not assume a diagnosis determines preferences or ability. Validate with voluntary feedback from switch users and supporters.

## 3. Experience and information architecture
Launch → inherit host settings (or standalone setup) → new career/continue/help/exit → select division and club → club office → squad/formation → tactical preview → first half → halftime → second half → result → office. From office: league, cups, fixtures, transfers, training, finances, career records, save, settings/help and exit. End season → summary → next season.
Menus use short labels with optional detail screens, paginated lists, scannable Back, explicit selected text, and neutral scan reset. Preserve page/selection context on return where useful. No required scrolling; target desktop viewports 1024×768, 1280×720, 1366×768, 1920×1080; also test tablet and narrow mobile reflow without obscuring essential controls. No clipping as a substitute for fitting. Use a restrained period-inspired graphical style with large readable functional text and distinct focus. Match screen: scoreboard, clock, pitch, latest commentary, persistent pause/replay/speed controls; halftime and fulltime stop automatically. A text-only/reduced motion alternative must convey equivalent information.
Suggested modes: standard and relaxed/guided. Relaxed removes failure pressure where practical, not player agency; difficulty tuning is optional and not a requirement to win.

## 4. User stories and acceptance criteria
Priority M=must for v1, S=should, C=could. Each story has a stable ID and observable acceptance criteria. Status is planning scope, not implementation certification.

| ID | Persona | Story (as a ... I want ... so that ...) | Priority | Acceptance criteria |
|---|---|---|---|---|
| US01 | P1/P2 | Configure or inherit scan preferences so I can play independently | M | Both modes launch; correct mapping, interval, filtering, brake, parking and speech wait applied; changes from host applied without reload |
| US02 | P3 | Hear and repeat important information so I can make informed choices | M | Every actionable label spoken when enabled; details available on demand; score, consequences and errors have visible equivalents; speech off works |
| US03 | P1 | Navigate without scrolling or precise movements | M | All required controls reached using switches; page boundaries and Back work; no hidden focus; supported viewports fit essential controls |
| US04 | P4 | Practise switches and learn controls before starting | M | Help and retryable practice reachable; no mandatory timed exercise; user can leave or skip |
| US05 | P5 | Choose a 1990–91 club and start a career | M | 92 unique clubs in correct starting divisions; clear club and division labels; valid starting squad; fictional data identified |
| US06 | P2 | Select or auto-pick a legal starting XI | M | Exactly 11 fit players and one GK; six supported formations; position limits; auto-pick respects formation; unavailable formations explained |
| US07 | P2 | Set tactics and see their trade-offs | M | Style, passing length/height and marking persist; instructions influence simulated play; clear descriptions before choice |
| US08 | P1 | Watch meaningful football highlights at my own pace | M | Events drive score and animation; pause/resume/replay and adjustable speed; no reaction required; equivalent text |
| US09 | P2 | Change tactics and replace players at halftime | M | Untimed break; two substitutions, same-position fit replacements, no re-entry; second half responds to current lineup/tactics |
| US10 | P5 | Follow league fixtures and standings | M | Home/away round robin; correct points/GD; each match applied once; readable paginated table and spoken summary |
| US11 | P5 | Compete in two domestic cups | M | Separate draws, results, elimination and winner; no league-point contamination; ties resolved with documented rules |
| US12 | P2 | Buy and sell players with a finite budget | M | Offer/accept/reject outcomes explained; no accidental bid; balance and squad constraints enforced; 2–3 keepers maintained |
| US13 | P2 | Develop and rest players | M | Training affects defined attributes; fitness, injuries and recovery update predictably; consequences visible; no mandatory micromanagement |
| US14 | P5 | Manage club finances | M | Explain income, wages, rent, cup receipts and sponsorship; transactions reconcile; show balance and risk; loans/financial pressure rules documented |
| US15 | P1/P5 | Continue a career over seasons | M | Season summary, promotion/relegation, new fixtures/cups, career records; no duplicate clubs or lost progress |
| US16 | P4 | Keep different players' saves separate | M | Host profile namespace validated; standalone and other profile saves unaffected; no personal data required |
| US17 | P1 | Save and resume even during a match | M | Reload restores match phase, score, substitutions, tactics and event progression; committed results not applied twice; failed storage reported |
| US18 | P1/P4 | Leave safely and return to a launcher | M | Scannable exit; correct host message; standalone returns to menu; no mandatory hold; host regains scanning |
| US19 | P3 | Reduce pressure and visual distraction | S | Optional relaxed mode, reduced motion, larger text/contrast preferences where supported; settings explained |
| US20 | P5 | Review managerial achievements and career history | S | Records reflect actual completed milestones; optional hub awards; no competitive pressure or ability claims |
| US21 | P5 | Inspect or customise historical data | C | Validated import/export, original dataset preserved, no duplicate clubs or invalid squads; custom data visibly marked |

## 5. Functional requirements
| ID | Requirement | Verification |
|---|---|---|
| FR01 | 1990–91 initial 92-club structure (20/24/24/24); researched opening squads of at least 20 with 2+ GK and cover for every formation; named players with role, skill, fitness, value and provenance | all-club data audit; temporary academy players explicit |
| FR02 | 4-4-2, 4-3-3, 5-3-2, 3-5-2, 4-5-1, 4-2-4; one GK; no 4-2-3-1 until specialist roles approved | exact role counts; invalid/injured selection blocked |
| FR03 | Tactics: defensive/balanced/attacking, short/mixed/long, ground/mixed/high, zonal/man-to-man | compare deterministic scenarios, trade-offs, fatigue |
| FR04 | Event-driven match simulation. Possessions, passes, interceptions, tackles, crosses, shots, saves, misses and goals are causal events, not fabricated commentary after a preselected score. Generate second half after halftime decisions. | seeded tests, event ordering, player identities, possession and score invariants |
| FR05 | Render original retro football highlights from the same event stream; no independent random outcome in renderer; optional speed and reduced motion | playback tests and visual review |
| FR06 | Halftime and fulltime await user; two same-position substitutions as current simplified rule; track actual participation | substitution and fatigue tests |
| FR07 | League: 38/46 games initially, paired fixtures, home advantage, points 3/1/0, GD then goals scored then deterministic tie-break; legacy short seasons preserved | full-season invariants |
| FR08 | FA Cup and League Cup: current simplified 92-club knockout; explicit byes and penalty tie-break; separate results | 91 ties, one winner per cup; league unchanged |
| FR09 | Transfers: recruit, sell, negotiate, decline, constraints on money, role depth, duplicate identities and squad size; never silently discard a player | transaction tests and UI confirmation |
| FR10 | Finance: ledger of receipts, wages, rent, transfers, sponsorship, loans and cup income; avoid duplicate charges; visible projections | reconciliation and insolvency scenarios |
| FR11 | Fitness, injuries, training, player development, rest and aging/retirement policy; fair recovery paths | season simulation |
| FR12 | Career: promotion/relegation, season summaries, honours, records; historical rule deviations documented | multi-season tests |
| FR13 | Versioned save schema, legacy migrations, match checkpoints, atomic/idempotent result processing and profile namespace | reload, corruption, interrupted match, isolation tests |
| FR14 | Host integration: Narbe scan/voice requests and updates, supported exit action; standalone fallback; enable hub flags only after acceptance | real host launch tests |

### FR04 elaboration — spatial and statistical simulation
The target is a credible, headless simulation with player and ball state, causal possession and restarts, formation-aware positioning, off-ball support and marking, passing/shot choices, goalkeeper reactions, referee decisions and match statistics. Support 22 active players at kickoff and correct reduced lineups after dismissals. A seeded event stream and spatial snapshots must support replay and match recovery without changing outcomes. Second-half decisions must remain untimed. Retain the existing lightweight engine as a comparison baseline until a candidate passes the same integration tests.
FM06A.2 must compare existing engine, independent extension and practical permissively licensed candidates against deterministic operation, browser-only deployment, integration cost, tactical influence, period rules, performance, serialisation, event fidelity and licence/provenance. No dependency adopted until measured. GPL candidates are research-only unless maintainer approves a compatible licensing decision.
FM06A.5 must run repeatable multi-seed fixtures and compare goal, shot, possession, foul and card distributions, home advantage and formation/tactic effects. Define explicit calibration targets with evidence before claiming realism. Test ordinary input responsiveness and bounded simulation workload on target devices. Match presentation must be driven by the same simulation state, never by separately randomised animation. No additional time-critical user actions.

## 6. Non-functional and accessibility requirements
| ID | Requirement / measurable target |
|---|---|
| NFR01 | Core play entirely possible in automatic (Enter selects, Space brake if enabled) and manual (Space next, Enter select) modes. No mandatory rapid, simultaneous or held presses. |
| NFR02 | Neutral start/wrap; Enter at neutral no action; debounce per key; ignore repeat; chosen/auto/off parking; Enter resumes parking; speech wait with bounded timeout; visibility recovery. |
| NFR03 | Concise spoken focus, saved voice name preferred over index, rate/pitch/volume, no overlapping speech; replay details without accidental selection. Critical state and errors visible and spoken on demand. |
| NFR04 | Native labelled controls, visible scan and keyboard focus, meaningful headings, no colour-only state. Aim for WCAG 2.2 AA; minimum 24 CSS px target size (aim 44), contrast 4.5:1 normal text, 3:1 large text and relevant UI boundaries. No certification claim until audited. |
| NFR05 | At specified desktop viewports, every essential action remains visible without scrolling or clipping. Test zoom, larger text, orientation and mobile reflow. Paginate long lists. |
| NFR06 | Match animation never blocks input; pause/replay and speed available; speech wait must not starve scanner; target responsive UI (<100 ms for ordinary local selection on test device, measured separately). |
| NFR07 | Static browser deployment, no mandatory server/accounts/API keys; graceful unavailable speech/storage, no network needed for match simulation after assets load. |
| NFR08 | Save data local; no learner identifiers, telemetry or remote tracking by default. Validate parent window and origin for bridge; no sensitive information in messages. |
| NFR09 | Maintainability: separate simulation, state, UI and access modules; documented schemas and event types; deterministic seeded test hooks; CI required before merge. |
| NFR10 | Original assets or documented compatible licences; record provenance and attribution; historical database verification separated from game-balance estimates. |

## 7. Proposed domain and technical design
Career {schemaVersion, clubId, season, division membership, leagueLegs, leagueMatchDay, fixtures, cup state, finances, roster, formation, tactics, careerHistory, matchCheckpoint}. Player {id, name, role, skill, fitness, injury, value, wage, provenance, selected}. Match {id, competition, homeClub, awayClub, phase, clock, score, lineups, substitutions, tactics, seed, eventCursor, participation}. Event {id, minute, sequence, type, side, actorId, targetId?, outcome, ball/location?, scoreAfter}. Immutable event log; score changes only on goal events; renderer and commentary consume same record. Checkpoint stores enough deterministic state to resume. This is a target schema; current ST state differs.
Modules: data/provenance; league/cups; match simulation; career/finance/transfers; save/migration; scan/speech/bridge; screens; graphics/audio. Existing monolithic index.html progressively refactored under regression coverage.
Match state machine: PREVIEW → FIRST_HALF → HALFTIME → SECOND_HALF → FULLTIME → COMMITTED. Pause is orthogonal playback state. Cup tie resolution before commit; result ID used for idempotency. No second-half generation before halftime choice. Renderer does not determine football outcomes.
Use shared Narbe messages per hub protocol; profile opt-in only after verified implementation. Manifest hub flags currently both false; `profileSaves: 1` is declared. Reference: https://github.com/southernadd-cmyk/switch/blob/main/accessibility.md and docs/PROTOCOL.md in that repo; Benny shared scan/voice manager in https://github.com/NARBEHOUSE/Benny-s-Accessibility-Hub-2.0.

## 8. Roadmap and traceability
Status as of 19 December 2026. "Done" means merged and live; balance figures throughout are provisional.

| Stage | Deliverable | Requirements / stories | Status |
|---|---|---|---|
| FM00–03 | Recovery, scan, bridge, paginated UI | US01–05,18; NFR01–05 | done; live acceptance with switch users outstanding |
| FM04A–D | GK depth, formations, tactics, halftime | FR01–03,06; US06–09 | done; formation and style trade-offs measured (FM16-MATCH-BALANCE.md) |
| FM05A–B | Full league and cups | FR07–08; US10–11 | done; simplified formats |
| FM06A | Event-driven classic match, deterministic event model | FR04; US08–09 | done; rebuilt on expected goals with cards and injuries (FM16-MATCH-BALANCE.md) |
| FM06A.1–.2 | External engine audit, licence review, adapt-versus-extend decision | FR04; NFR06–10 | done |
| FM06A.3 | Spatial match: formation shape, positioning, movement, possession, decisions | FR04, FR03; US07–09 | done: the graphical match is the default (FM13A–FM13F docs) |
| FM06A.4 | Rules, fouls, cards, set pieces, goalkeeper outcomes | FR04; US08–09 | partly: cards, injuries and keepers in both matches (FM13E, FM16); no set-piece routines |
| FM06A.5 | Calibration, tactical sensitivity, performance, replay validation | FR04; NFR06,09 | partly: engine, season and classic benchmarks run in CI; replay validated (FM13) |
| FM06B/C | Graphical highlights and animation | FR05; US08 | done: graphical match renderer and playback |
| FM07A/B | Context-aware commentary and stadium audio | US02,08; NFR03,06 | partly: spoken commentary; no stadium audio |
| FM08A/B | Transfers and finances | FR09–10; US12,14 | done: selling, releasing, prize money and embargo (FM14-SQUAD-MONEY.md); weekly shortlist and negotiation (FM18-TRANSFER-MARKET.md); no sponsors |
| FM09 | Training, fitness, injuries and development | FR11; US13 | partly: fitness that rewards rotation, and morale (FM20-FATIGUE-MORALE.md); injuries, ageing and development (FM15-LIVING-LEAGUE.md); no training |
| FM10 | Difficulty and relaxed mode | US19 | planned |
| FM11 | Career records and promotion/relegation | FR12; US15,20 | done: every division moves (FM15); results, scorers, honours and club history (FM17-MANAGERS-INFORMATION.md) |
| FM12 | Historical squad validation/editor | FR01; US21 | done: 1990/91 squads in new careers (research/FM12Q-SQUAD-IMPORT.md); editor optional |
| FM13 | Versioned saves and match recovery/profile isolation | FR13; US16–17 | done (FM13-MATCH-RECOVERY.md) |
| FM14 | Tutorial and comprehensive speech/access audit | US01–04,18; NFR01–05 | partly: access fixes from the December 2026 audit; no tutorial |
| FM15 | Hub integration, optional achievements | FR14; US20 | partly: hub launch and profile saves; no achievements |
| FM16 | Visual polish and release acceptance | all must requirements | partly: classic early-90s look; release acceptance outstanding |

**December 2026 audit.** `AUDIT-2026-12-18.md` found 4 critical and 16 important issues and set a seven-step plan, now complete. Its write-ups reuse stage-like numbers but are not the stages above:
1. Foundations: CI, line endings, access fixes.
2. Squad and money (`FM14-SQUAD-MONEY.md`).
3. Living league (`FM15-LIVING-LEAGUE.md`).
4. Match balance (`FM16-MATCH-BALANCE.md`).
5. Manager's information (`FM17-MANAGERS-INFORMATION.md`).
6. Transfer market (`FM18-TRANSFER-MARKET.md`).
7. Tidy-up (`FM19-TIDY-UP.md`).

Research logs for the 1990/91 squads are in `docs/research/`.

## 9. Test strategy and definition of done
Unit: deterministic RNG, event invariants, formation, fatigue, fixtures, standings, cup draws, finances, migrations. Integration: complete match with tactical/sub changes, multi-season career, both host preference bridges, profile saves, reload and idempotent results. Browser: all screens and both switch modes, 1024×768 through 1920×1080 plus tablet/mobile and zoom, speech disabled/unavailable, reduced motion, visibility, parking, pointer and conventional keyboard. Physical switches: document device/mapping, browser/OS, release, scenarios, actual result and open issues. Usability: voluntary representative players, observe independent navigation and comprehension, revise personas; no claims of clinical benefit.
Release gate: every Must story accepted or explicitly deferred by maintainer, no known blocker to core independent play, CI green, test evidence linked, licence/provenance audit complete, both hub live tests and physical-switch verification completed before enabling relevant flags. Green unit tests alone are not accessibility certification.
Every PR references requirement IDs, specifies changes, adds regression coverage, lists manual checks/limitations, and is merged only when required CI passes. Maintain this spec as decisions change.

## 10. Risks and open decisions
- Historical database includes provisional names/ratings and reserves; verify against licensed or factual sources.
- Cups and promotion rules are simplified; decide whether historical authenticity or shorter accessible sessions take precedence.
- Balance modifiers and finances need playtesting; avoid dominant tactics and unrecoverable failure.
- Current halftime uses two same-position substitutions; confirm period accuracy versus gameplay preference.
- Speech/browser variance can cause interrupted announcements; test actual audio and fallback.
- Saves recover mid-match and follow the hub profile save contract (FM13); the manifest opts in with `profileSaves: 1`. Isolation is logical separation between trusted same-origin games, not security.
- Decide final title/branding, graphical direction, difficulty defaults, sponsorship model, historical editor scope, supported minimum viewport and whether to allow optional tactical decisions during live play.
- Validate personas with real feedback before claiming user research.
