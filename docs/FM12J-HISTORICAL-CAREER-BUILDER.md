# FM12j — Isolated historical-career squad builder

## Source-backed coverage corrections

- Chesterfield: Andy Morris was omitted from the season-source staging. The Grecian Archive and 11v11 corroborate his birth date, forward position and January 1988 signing; the Hartlepool match archive names him in the 25 August 1990 starting XI. Added separately from Andy Morrison.
- Lincoln: John Schofield's career account describes his 1990/91 starts in the number seven shirt. Midfield is primary, defence secondary.
- Oldham: Neil Adams was an attacking midfielder/right winger, with defensive cover retained. The 18 August 1990 friendly lineup supports the role.

Exact sources are in the correction and supplemental evidence JSON. Original staging remains unchanged.

## Constructor

Run `node research/build-historical-careers.cjs` for summary or add `--json` for all generated player records. This constructs an offline new-career squad for each club using the reviewed research roster, stable IDs, and existing role/value scales. It does not read saves, change the browser game, or generate fictional reserve players.

All 92 clubs now have a legal 4-4-2 among the 2,016 candidates without the integration review flags. 42 other candidates are held out of this preview (2,058 candidates total). The raw dataset still has 12 clubs with fewer than two recognised keepers; the stricter preview has 18. No automatic historical release is allowed. Those remaining gaps and registration questions, plus the licensing gate documented in FM12, must be addressed before distribution. Membership confidence remains research confidence, not a complete historical registration census.

Ability is a deliberately provisional division-based estimate with deterministic variation of plus or minus two points. No legacy ratings were automatically reused or presented as historical ratings. Market values then follow the existing estimated value scale. No historical wage or market value is claimed.

## Validation

The isolated tests exercise all 92 constructed squads against the unchanged engine's formation validation, alternative formation selection, value calculation and finance functions. The tests check reproducibility, source membership, age/registration holds and no fictional padding. This is not yet a full-season simulation of the new squads or a browser career option. Next: test full seasons with isolated squads, investigate remaining keeper coverage, and build new-career-only activation behind explicit release criteria.
