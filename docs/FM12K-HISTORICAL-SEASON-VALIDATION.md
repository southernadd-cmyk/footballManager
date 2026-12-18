# FM12K — historical season validation and release readiness

> Superseded by [FM12Q](FM12Q-SQUAD-IMPORT.md): the maintainer cleared the release gate and new careers now use these squads. The validator now checks the live squads.

## Scope

The opening 1990/91 research builder remains offline-only. This change exercises
the actual career controller with the candidate roster constructor substituted
in an isolated Node VM. The browser scripts, live roster, match engine, existing
saves and source dataset are unchanged. It does not invoke graphical/spatial
match playback or certify the historical accuracy of names or gameplay ratings.

Run `node research/validate-historical-seasons.cjs --json` for a per-club
report, or `node --test tests/historical-season-validation.test.cjs` for two
deterministic seed runs. The validation workflow runs independently of the
existing baseline workflow.

The managed career is tested separately for each of the 92 clubs in its actual
division. Every league fixture, both complete cup brackets, opposition
selection, halftime substitutions, formation rotation, fatigue, deliberate
keeper injuries and suspensions, finances and repeated in-memory save/reload
checks are exercised. Background fixtures use the game's light simulation,
with unchanged opening profiles cached for speed. Career emergency cover is
permitted only after the opening roster has been checked and must be explicitly
labelled fictional; this is not evidence of backup goalkeeper coverage.

## Results at FM12K (seed 199091)

- 92 completed seasons, with 2,016 screened opening candidates.
- 4,072 managed league matches and 359 managed cup matches.
- 4,431 successful halftime substitutions and 442 save/reload checks.
- 184 deliberate injury/suspension events; 18 clubs required emergency cover.
- All 184 cup brackets completed, with 91 ties each.
- No fixture lock, illegal selected XI at kickoff, or lost opening player ID.

## Release readiness (not permission to activate)

All 92 candidate squads have a legal opening 4-4-2. Only 74 have at
least two screened goalkeepers. The remaining 18 are Coventry, QPR, Hull,
Notts County, Watford, West Brom, West Ham, Cambridge, Chester, Exeter,
Southend, Carlisle, Darlington, Doncaster, Hartlepool, Northampton, Rochdale
and Torquay. There are also 42 withheld candidates. These figures refer to the
research data, not the current playable database.

The command refuses `--release`. Before any new-career activation:

1. Resolve the flagged rows, identify opening-date registration evidence for
   missing players and backup keepers, and explicitly document uncertain cases.
2. Establish source reuse permission for the records intended for distribution.
3. Re-run roster and career validation against the cleared dataset.
4. Implement an explicit new-career-only data version, keeping existing saves
   and their stable player IDs intact. Keep gameplay estimates labelled as such.
5. Smoke-test the graphical match path separately once the spatial engine work
   lands. The validation here concerns the career data and classic half
   simulation; it is not an assessment of match presentation or realism.

Do not fill gaps with invented historical identities or silently replace the
playable database. No activation is introduced by this change.
