# FM27: finishing decisions — shoot before reaching the keeper

Step 1 of [the engine, layout and accessibility audit](AUDIT-2026-12-19-ENGINE-UI-ACCESS.md).

## The problem

In the graphical match, players carried the ball almost onto the goalkeeper before shooting:
- the median shot came from 6 m
- 64% of shots came within 4 m of the keeper
- only 5% came from outside the box

**Cause:** a debug count of every shoot-or-carry decision per distance band showed that carriers spent more time within 8 m of goal than between 12 and 18 m. The old per-tick shot chance was also highest close in, so almost every attack ran on until the keeper was right there.

## The change

All of this is in `tools/research/patch-era-engine.cjs`, under "FM27 era finishing".

- **New decision:** `eraShootingIntent` replaces `shootingIntentChance` in the ball carrier's decision. The chance per 0.25 s tick comes from a distance band in `ERA_FINISHING`, weighted towards the edge of the box and range:

  | Distance | Under 8 m | 8–12 m | 12–18 m | 18–24 m | 24 m+ |
  |---|---|---|---|---|---|
  | Chance per tick | 0.001 | 0.003 | 0.007 | 0.008 | 0.004 × long-shot skill |

- **Modifiers:**
  - finishing, composure and decisions
  - the angle to goal
  - a closing goalkeeper, which hurries the shot from close in
  - pressure
  - mentality (attacking × 1.15, defensive × 0.85)
  - a team-mate who is clearly better placed and unmarked, which halves the chance from beyond 12 m
- **Range:** shooting range rises from 21 m to 26 m, and from 25 m to 30 m for midfielders.

## Measured

Same 24 matches: 6 clubs × seeds 31–34.

| | Before | After |
|---|---|---|
| Median shot distance | 6.2 m | 14.1 m |
| Shots from outside the box | 5% | 34% |
| Shots within 4 m of the keeper | 64% | 21% |
| One-on-one saves per match | 4.4 | 2.3 |
| Shots per match | 23.4 | 20.8 |
| Goals per match | 2.13 | 2.08 |
| Saves | 5.5 | 4.0 |
| Blocked shots | 5.8 | 4.2 |
| Corners | 14.0 | 15.0 |
| Fouls | 25.0 | 21.6 |
| Yellow cards | 3.1 | 2.8 |
| Offsides | 5.0 | 4.2 |

## Tests

`tools/research/spatial-adapter.test.ts`, "Era finishing decisions", checks three things:
- a clear chance from 15 m is taken more than twice as readily as one from 5 m
- a goalkeeper coming out hurries the close-range shot
- a better-placed team-mate makes a 20 m effort less likely
