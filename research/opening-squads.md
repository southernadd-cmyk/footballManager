# Opening-day candidate squads (1990–91)

Cutoff: 25 August 1990. Research-only, not connected to gameplay.

Run `node research/build-opening-squads.cjs` to regenerate the candidate roster and audit; use `--check` to verify committed output. The generator validates the original raw JSON SHA-256 and accounts for each raw row. The regression workflow checks deterministic output.

- 2,582 raw rows, 2,058 candidate players, 92 clubs.
- All 102 previously identified name/DOB conflict groups have been reviewed; 74 have research-preferred decisions, 19 have structural quarantine resolutions, nine have unresolved playing club (held out).
- Four missing-club rows are reconstructed without transferring club-specific statistics or contract dates. Darren Boughey's existing undated Stoke row is corroborated. Ken De Mange's redundant undated Cardiff alias and the non-player heading are excluded.
- All nine remaining missing-DOB name clusters reviewed: eight resolved and one held out (Andy Rowland). Of the 30 previously undated unique records, 24 have sourced birth dates, three are excluded as later arrivals or aliases, one is held pending cutoff evidence (Robbie Savage), and two remain undated (Oleksiy Cherednyk and Paul Hughes).
- All 92 clubs now have at least 18 candidates; 12 have fewer than two goalkeepers. These 12 clubs remain flagged. These are diagnostic thresholds, not historical roster-size rules.

Four evidence-backed reserve keepers are added using `goalkeeper-reserve-review.json`: Wilson (Hull), Sheppard (Watford), Banks (West Ham), and Berryman (Exeter). Three were trainees, and Berryman's exact August registration date is unknown. They are opening-day research candidates, not confirmed senior registrations. The other 12 goalkeeper gaps remain unresolved; no future transfers are pulled forward. The original source data remains unchanged.

The follow-up `supplemental-opening-review.json` documents all 12 remaining keeper investigations (no sufficiently substantiated new keeper). It restores six missing outfield players: Draper and Cox (Notts County), Finney (Port Vale), Preece and Senior (Chester), and Austin (Southend). It resolves Earle's undated Port Vale/Wimbledon collision using the July 1991 transfer date, correcting his league appearances to 35, and records the source disagreement on Preece's birth year (1969 chosen based on the club archive and Soccerbase). These seven restored candidates brought all four undersized research squads above or to the 18-player diagnostic threshold. This is not proof of complete senior squads.

The subsequent `identity-dob-review.json` distinguishes the two Steve Morgans and corrects later loan/transfer assignments. Three unique undated records were removed (Staš, Stein and the Chapman typo); Savage and Rowland are held pending reliable cutoff evidence. All 92 squads still meet the 18-player diagnostic threshold. Sourced birth dates do not prove opening-day senior registration: existing confidence is preserved, and Hill and Jones are expressly marked as schoolboy/youth candidates. The three conflicting dates for Cherednyk are recorded instead of guessing.

`opening-squads-1990-91.json` is the compact roster projection. `opening-squad-audit.json` records exclusions, unresolved placements, recovered records, name collisions and per-club position counts. Original row-level sources and decision notes remain in the staging/correction/decision files and in the full generator result. Neither the candidate count nor CI success proves historical completeness. No fake players, ratings or ages are introduced.

Next: compare candidates against live player identifiers and prepare a non-destructive integration preview; retain unresolved placement and goalkeeper gaps explicitly, then validate season simulations before activation.

FM12j: Andy Morris restores a missing Chesterfield opening-day forward. Source-backed primary midfield corrections for John Schofield (Lincoln) and Neil Adams (Oldham) close default formation gaps. The research-only historical-career constructor excludes flagged candidates and preserves backup goalkeeper shortages.

FM12L goalkeeper follow-up: a contemporary Coventry programme confirms Keith Waugh's August 1989 signing and December 1990 loan, clearing his low-confidence flag. Kenny Veysey is added at Torquay on the strength of his 1987 signing and October 1990 permanent transfer to Oxford; an earlier Oxford spell has no established date, so he is withheld from the screened squad until loan availability is verified. A 1991/92 programme explains Jan Stejskal's summer agreement and delayed arrival in October; QPR's eligibility remains unresolved. A dated August Peterborough friendly rules out restoring Paul Bradshaw to West Brom. Ian Bennett was already at Newcastle (20 March 1989; https://www.11v11.com/players/ian-bennett-788/), not QPR. The four existing trainee/uncertain-registration candidates remain screened out.

Updated totals: 2,059 research candidates, 2,017 without review flags, 42 withheld. Eleven clubs lack a second named research keeper and 17 lack a second screened keeper. No live squad changes. FM12K's recorded numbers describe the earlier snapshot.

FM12M: reserve goalkeeper research restores Allen McKnight (West Ham), Kevin Blackwell (Notts County) and Mel Rees (Watford). McKnight is documented under contract until 1991 and in the December 1990 Full Members Cup; Blackwell's November 1989–January 1993 Notts County spell is corroborated by a subsequent squad photo. Watford's archive lists Rees in two August 1990 friendlies, before the September transfer to West Brom. A narrowly validated recovery of a later-club raw row retains that raw exclusion and constructs the earlier-club record independently, with no borrowed transfer or season statistics. Ian Bowling's previous Hartlepool loan ended before cutoff.

New totals: 2,062 research candidates, 2,020 without review flags, 42 withheld; ten clubs lack a second named research keeper and 14 lack a second screened keeper. No live squad or engine changes.
