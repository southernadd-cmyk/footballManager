# FM12 — Historical roster verification (priority raised)

Target: all 92 clubs, 1990–91. Current archive names are unverified. Run node tools/roster-audit.cjs to expose missing templates, duplicates and fictional starting players.

## Historical definition
Use opening-day registered senior squads where evidence exists; use season appearance lists as candidate evidence, not proof of opening-day registration. Record mid-season arrivals/departures separately, so transferred players do not start at two clubs. Include genuine reserves where registration is evidenced. Do not fabricate historical players or force equal roster sizes.

## Evidence sources
- https://www.11v11.com/teams/liverpool/tab/players/season/1991/ — example season player statistics; check club coverage and reuse terms before systematic extraction.
- https://www.historical-lineups.com/ — historical lineups and player guides; check lower-division completeness and reuse terms.
- Club archives and contemporary Rothmans Football Yearbook 1991–92 for appearance/registration cross-checks.
- Barry Hugman career records for dates and positions, not opening-day membership by themselves.

No bulk dataset licence has been confirmed. Obtain permission or use appropriately licensed sources and independently corroborated facts before distributing a compiled database.

## Acceptance criteria
Every club has a documented roster, every starting historical player has evidence of club/season and role, duplicate player identities resolved, transfer dates reconciled, no fictional starting players, no arbitrary 20-player truncation or goalkeeper cap. Ratings, wages and values are separately identified as gameplay estimates unless evidence supports them. Check all formations, squad pagination, transfer limits, finances, save compatibility, and rerun match balancing. Career-generated emergency cover may remain explicitly fictional after the start.
