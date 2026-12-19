# FM21 — Copy and tactics help

From the December 2026 audit's "nice to have" list: copy fixes and the tactics screen.

## Copy

| Audit item | Now |
|---|---|
| "Play Arsenal (home)" opened squad selection, not the match | The hub button says what it does: "Pick team for Arsenal (home)", or "Pick team for FA Cup v Arsenal (home)". |
| Mixed capitalisation on Finances | Already sentence case since FM14. The two labels that broke the pattern now match the rest: "Ground rent per match week" and "Income per match week". |
| "Pass" is unclear | Already gone: FM18's transfer market replaced the screen that had it. |
| Morale thresholds differ between hub and pre-match | Already fixed in FM20 (one set of levels: High, Steady, Low). |
| Pre-match colours judged per side | The strength comparison is now coloured from your side. Green on both numbers means you have the edge; red means they do; plain means level. Each row also says "your edge", "their edge" or "level", and its label for screen readers gives both numbers and the edge. The rows are labelled "Your attack v their defence", "Midfield" and "Your defence v their attack". |

## Tactics help

- **The main tactics list** opens with what tactics do ("change how many chances you make and allow"). Each setting carries a one-line description. When a setting isn't on its neutral choice, it also shows that choice's effect on the next match.
- **Each setting's screen** repeats the description and says the figures are estimates for the next match, against the named opponent, with your current eleven. Each choice then shows:
  - what it does, in plain words (for example, "Builds through midfield: helps if your midfield is stronger than theirs, hurts if weaker")
  - its effect against that opponent: "chances made +3%", "chances allowed −8%, more tiredness", or "no change"
- **Where the figures come from:** `tacticEffect` runs the text match's own model (`classicShape` in `fm-match.js`) on your selected eleven against the opponent's expected line-up and tactics. Your other settings stay as they are, and the choice is compared with that setting's neutral option. So the advice changes with the opponent and with your team selection.
  - Short passing shows a gain against a weaker midfield and a loss against a stronger one.
  - Man-to-man marking always shows 8% fewer chances allowed, plus the extra tiredness from FM20.
- The graphical match plays the same choices in its own engine, so its figures aren't identical. The direction of each effect is the same, because the engine's tactics follow the same design (FM13F).

## Tests

- New behaviour tests drive the screens through the fake DOM:
  - the tactics list and setting screens
  - effects that follow the midfield balance
  - the marking and style figures
  - the hub button opening squad selection
  - the Finances labels
  - the pre-match colours and labels
- **Removed a duplicate.** When the FM20 tests were added, my edit script pasted a second copy of 23 tests back into `baseline.test.cjs`. That copy is removed, so no coverage is lost and the file runs in about 32 seconds instead of 63.
