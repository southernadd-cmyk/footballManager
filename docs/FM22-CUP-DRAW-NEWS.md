# FM22 — Cup draw and match news

The last two items on the December 2026 audit's list of information a manager expects: the cup draw, and news after each match.

## Cup draw

- **Where:** Cup competitions now has a button for each cup's draw ("FA Cup draw: Round of 64"), or its results once the cup is over.
- **The draw screen** opens with a summary: the round, the number of ties and byes, and your tie with venue and match week. It says if you have a bye or are out.
- **The ties:** every tie in the round is listed with yours first and highlighted, then the rest in draw order, paged. Byes are listed underneath.
- **Last round's results** shows every score, with penalty winners. Your result is highlighted, and if you had a bye the screen says so.
- **Read draw / Read results** speaks the summary and the ties on the current page.
- The next round is drawn as soon as the previous one is complete, as before. The screen just shows it.

## News after each match

- **When:** every result produces a short bulletin, in `applyResult`, the single place every result goes through (text match, graphical match or simulated to full time).
- **What it holds:**
  - **The result:** "Exeter beat Mansfield 2–0 at home. Scorers: …", including penalty shoot-outs.
  - **League matches:**
    - your new position and the change ("Up to 5th in Division 3, from 9th"), and who's top
    - the biggest score around the division, when someone won by 3 or more
  - **Cup ties:** through, with the next draw ("Through to the FA Cup Round of 32. The draw: Portsmouth v Liverpool, match week 16"), a bye, out, or winners.
  - **Squad:** new injuries with their length, new suspensions, and how many of the eleven are now tired (FM20).
- **Where it shows:**
  - The hub has a News panel for the latest bulletin. The result is left out there, because the Last result panel above already shows it.
  - A **News** button on the hub opens this season's bulletins, newest first, one match per page, with Read news.
- **Storage:** news is kept for the current season (`ST.news`) and clears at the season end with the other season records. Older saves load with an empty list.

## Tests

- **Cup draw:** the button label, your tie first with its match week, every tie appearing exactly once across the pages, the spoken draw, last round's results after a tie, and the bye wording.
- **News:**
  - a league result with goals, an injury and a red card: the headline, the table line, and the injury and ban lines
  - the hub panel not repeating the headline
  - the News screen, its paging and the spoken news
  - a cup win reporting the next draw
  - an old save loading with no news, and news clearing at season end
- The first-round draw is random and sometimes gives the test club a bye. The tests make sure it has a tie, and a run of 30 repetitions passed.
