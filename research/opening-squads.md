# Opening-day candidate squads (1990–91)

Cutoff: 25 August 1990. Research-only, not connected to gameplay.

Run `node research/build-opening-squads.cjs` to regenerate the candidate roster and audit; use `--check` to verify committed output. The generator validates the original raw JSON SHA-256 and accounts for each raw row. The regression workflow checks deterministic output.

- 2,582 raw rows, 2,055 candidate players, 92 clubs.
- All 102 previously identified name/DOB conflict groups have been reviewed; 74 have research-preferred decisions, 19 have structural quarantine resolutions, nine have unresolved playing club (held out).
- Four missing-club rows are reconstructed without transferring club-specific statistics or contract dates. Darren Boughey's existing undated Stoke row is corroborated. Ken De Mange's redundant undated Cardiff alias and the non-player heading are excluded.
- Ten additional missing-DOB name clusters require review. Undated ambiguous rows are held out; remaining dated candidates in those clusters are explicitly flagged for review. Thirty unique undated players remain flagged.
- Four clubs have fewer than 18 candidates; 12 have fewer than two goalkeepers; 13 distinct clubs meet one or both review triggers. These are diagnostic thresholds, not historical roster-size rules.

Four evidence-backed reserve keepers are added using `goalkeeper-reserve-review.json`: Wilson (Hull), Sheppard (Watford), Banks (West Ham), and Berryman (Exeter). Three were trainees, and Berryman's exact August registration date is unknown. They are opening-day research candidates, not confirmed senior registrations. The other 12 goalkeeper gaps remain unresolved; no future transfers are pulled forward. The original source data remains unchanged.

`opening-squads-1990-91.json` is the compact roster projection. `opening-squad-audit.json` records exclusions, unresolved placements, recovered records, name collisions and per-club position counts. Original row-level sources and decision notes remain in the staging/correction/decision files and in the full generator result. Neither the candidate count nor CI success proves historical completeness. No fake players, ratings or ages are introduced.

Next: resolve roster/goalkeeper gaps, remaining ambiguous identities and dates; compare against live player identifiers and validate season simulations before activation.
