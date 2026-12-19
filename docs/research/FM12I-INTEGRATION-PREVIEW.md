# FM12i — Opening-squad migration dry run

No game code, saves, or active teams changed. The historical dataset remains research-only; this is a comparison against actual `makeSquad` output, not a release or a new game mode.

Run from repository root:

- `node research/preview-roster-integration.cjs --check`: verify committed summary.
- `node research/preview-roster-integration.cjs --json`: complete row-level preview, including legacy rating candidates and unmatched slots.
- `node research/preview-roster-integration.cjs --write-summary`: explicitly regenerate the summary after a reviewed roster change.
- `node --test tests/roster-integration.test.cjs`: regression checks.

## Findings (FM12i baseline before the FM12j corrections)

| Measure | Count |
|---|---:|
| Current starting slots | 1,904 |
| Explicit fictional reserves | 276 |
| Research candidates | 2,057 |
| Dated research IDs | 2,055 |
| Unique name + same club + role | 481 |
| No matching name in live roster | 1,203 |
| Ambiguous name (multiple live or research records) | 208 |
| Different club (unique name only) | 69 |
| Same club, different role (unique name only) | 96 |
| Candidates with a DOB, confidence or registration review flag | 42 |
| Potential legacy rating matches without those flags | 479 |

The legacy engine has no verified DOB identifier. Even the 481 strongest matches are **not verified identities**. The 479 rating candidates are suggestions for manual review only; the old ratings, wages and values are gameplay estimates. No cross-club or ambiguous name match is automatically treated as a transfer or copied. Normalisation covers punctuation, accents and case, not nicknames or aliases. Dated IDs are derived from normalised name and DOB (independent of club); future name or DOB corrections need explicit aliases. Undated candidates have no historical ID.

## Coverage and release gates (FM12i baseline)

- All 92 clubs have at least 18 research candidates. Twelve still lack a second sourced goalkeeper.
- Chesterfield and Lincoln cannot field the target 4-4-2 with raw candidate positions. After conservatively excluding flagged rows, Oldham also lacks a default XI and 18 clubs lack a second goalkeeper. This diagnostic is not a declaration that the other squads are historically complete.
- Schoolboy/youth, trainee/apprentice, low confidence and undated cases are explicitly flagged. The absence of a flag is not proof of senior registration. Resolve position conflicts, source discrepancies and licensing before distribution.
- Next: resolve formation/keeper gaps and review the rating correspondence (especially same-name players). Implement an isolated, opt-in new-career squad builder with explicitly estimated ratings, not an in-place migration of existing saves. Validate finance, lineup, pagination, transfers, saves and full-season simulations across all clubs before activation. No fictional historical names should be silently added.

FM12j supersedes these baseline counts; see [FM12j](FM12J-HISTORICAL-CAREER-BUILDER.md) and the regenerated integration summary.
