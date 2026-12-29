# Match highlights

The graphical match ("Play match") is told in text commentary alongside pitch pictures for the whole match by default. You can choose pictures only for highlights. **Match pictures** sets which moments count as highlights. It's a game option in Settings, after Text size, and it's also in the match's own Match options as **Pictures**.

| Level | The pitch appears for |
|---|---|
| **Goals** | goals, including scored penalties |
| **Key moments** | goals, plus saves (shots on target), penalties (the award and the kick) and red cards |
| **Most moments** | key moments, plus every shot (missed and blocked as well), corner deliveries, and fouls and free kicks within about 30 yards of goal |
| **All** *(the default)* | the whole match: the full engine view, as before |

**Not highlights at any level below All:** passes, possession, winning a corner (the delivery is shown), fouls and free kicks further out, offsides, yellow cards, injuries and substitutions. They're still in the commentary.

## How it plays

- **Build-up:** the engine runs ahead of the screen, so the game can see a highlight coming. The pitch appears about 8 seconds of match time before the moment and stays for about 4 seconds after it. A goal stays on screen through its celebration.
- **Pace:** a highlight plays at live speed, one match second per real second, from its first picture to its last. It is never sped up, whatever the match speed. The commentary between highlights plays at the chosen match speed. All keeps its old pace: the match speed, slowing near chances.
- **No flicker:** once shown, the pitch stays at least one second, and it stays while another highlight is due within 20 seconds of match time. A shot followed by a corner is one stretch of pictures, not two.
- **Replay last chance** shows the pitch for the replay at every level, then goes back to words.
- **Changes apply at once:** from Settings, which is reachable from the pause menu, or from Match options.
- **View** still sets how the pictures look: Whole pitch, Follow the ball or Still pictures. **Words only** turns the pitch off at every level.

The rankings are `highlightRank` in `fm-match-timeline.js`. The presentation (`fm-match-presentation.js`) asks the timeline whether a highlight is within the window, and tells the page to show or hide the pitch (`onPictures`).

## Saving

The level is saved with speed and view in the `fm-match-view` record (`STORE_RECORDS`), as `highlights: 'goals' | 'key' | 'most' | 'all'`. A saved view without a level, or with an unknown one, gets All. A match saved where it stands resumes with the current level.

## Access

- **Switch scanning:** Match pictures is one choice that cycles Goals → Key moments → Most moments → All. The changed choice stays highlighted, and the game says what the new level shows.
- **Reduced motion:** the pitch appears and disappears without animation, and with reduced motion on, the default view is Still pictures.
- **Layout:** the screen swaps between the two match layouts that the no-scroll audit already covers (words-only and pitch), so neither scrolls.
- **Commentary:** all match information is in words at every level. The pictures add to the commentary; they never replace it.

## Not changed

- **Classic text match:** still there on the match preview. It has no engine positions, so it shows no pictures.
- **The match itself:** every level plays the same match, with the same events, score and results; only what's shown differs.
