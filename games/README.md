# Daily Games Leaderboard

Lives at `https://kenchen10.github.io/games/`. Friends tap **Share** in a game, open the page and tap **Submit from clipboard**. Results go into a Google Sheet, and the page computes per-game and overall leaderboards from it.

The page works right away in **demo mode**, where results are saved only in your own browser. Do the one-time setup below to make it shared.

## One-time setup (about 10 minutes)

1. **Create the sheet.** Make a new Google Sheet (e.g. "Daily Games Leaderboard").
2. **Add the script.** In the sheet, open *Extensions → Apps Script*. Delete what's there, paste the contents of [`backend/Code.gs`](backend/Code.gs) and save.
3. **Deploy it.** Click *Deploy → New deployment*. Pick type *Web app* and set:
   - Execute as: **Me**
   - Who has access: **Anyone**

   Click *Deploy*, authorize when asked (on the "unverified app" screen choose *Advanced → Go to … (unsafe)*; it's your own script), then copy the **Web app URL** (ends in `/exec`).
4. **Connect the site.** Paste that URL into `apiUrl` in [`config.js`](config.js), then commit and push.
5. **Send links to friends.** Give each friend a personal link so they never have to type their name:
   - `https://kenchen10.github.io/games/?me=Alex`
   - `https://kenchen10.github.io/games/?me=Sam`

   Tell them to open it on their phone and choose **Add to Home Screen** (Safari: Share button → Add to Home Screen; Chrome: ⋮ menu → Add to Home screen).

If you later change `Code.gs`, use *Deploy → Manage deployments → Edit → New version*. This keeps the same URL.

## How scoring works

- **Duplicates:** only the first submission per player, game and puzzle counts, so re-pasting does nothing.
- **Per-game boards:** average result (Wordle guesses with X = 7, Krillion points, Poople steps), best result, wins (outright or tied 1st with 2+ players) and games played.
- **Overall, Points mode** (default): on every puzzle at least 3 friends played, 1st–5th get 10/7/5/2/1 points (`placementPoints` and `minPlayersForPoints` in `config.js`). This rewards both playing and doing well.
- **Time ranges:** this season (the default), today, last 7 days, last 30 days, all time or any past season. Dates come from the puzzle number (Wordle, Krillion), otherwise from the submission date.

## Seasons

Each calendar month is a season, and the boards start over on the 1st. Nothing is stored or deleted: a season is worked out from the same raw results, so every past season, and all time, stays available. Settings are in `seasons` in `config.js`; remove that block to turn seasons off.

- **Which season a result counts in:** the month of the puzzle's own date, which is the same for everyone. Friends in different time zones always meet on a puzzle in the same season, even when one of them plays December 1's puzzle on the evening of November 30.
- **Season points:** like Points mode, but with each season's own rules from `seasons.rules` (Season 1: 3/2/1 on puzzles 2+ friends played; from December 2026: 10/7/5/2/1 on puzzles 3+ friends played). Ties on points go to the player with more wins, then the place is shared. Today, 7 days, 30 days, all time, Daily and Weekly use the top-level points.
- **Late results** for a month's puzzles count for `graceDays` (2) days of the next month, by the player's own clock. The season becomes final at 12:00 UTC on the 3rd, when the 2nd is over everywhere on Earth. Anything later counts for all time only.
- **Resets:** points, wins, win %, each game's board, the charts, and the season rating (everyone starts again at 1000). **Doesn't reset:** all-time rating, streaks, hot streaks, records, badges, form, luck and rivalries.
- **👑 Seasons tab:** podium, standings, season badges, game champions and the hall of fame. The champion wears a 👑 until the next season is final, and profiles show medals from finished seasons.
- **Season badges:** 17 of them, in three groups. Honours: champion, best performer, best win %, highest rating, most improved, most game titles, longest win run, giant slayer and most days played. Wooden spoons: worst performer, most last places, longest drought, most fails and biggest slide. Luck and quirks: always the runner-up, luckiest and unluckiest starts. Best and worst performer go by the share of friends beaten on each puzzle (ties count half), so playing a lot or a little doesn't decide them. Until a season is final they show who holds them so far; after that they stay on the winners' profiles. A badge is shared on a tie, and skipped without enough data or when everyone is level. The rules are in `SEASON_BADGES` in `app.js`, and changing one changes past seasons too.
- **Keeping finished seasons unchanged:** to change the placement points, add an entry to `seasons.rules` starting that month instead of editing an old one. When adding a game, set `since` (see below). Changing how an existing game is read or ranked, or deleting rows in the sheet, does change past seasons.

## Adding a game

Add an entry to `GAMES` in [`games.js`](games.js). It needs a `header` regex that finds the game's share text and a `parse` function that pulls out the puzzle number and score. It also needs `better` (`'higher'`/`'lower'`), a `normalize` function to 0–1, and `since: 'YYYY-MM'` (the current month), so older pasted results can't change finished seasons. Old submissions are re-parsed automatically, so if someone pasted a game before you added it, their results show up once the parser exists.

## Removing a bad entry

Delete the row in the Google Sheet.

## Form, luck marks and hot streaks

- **vs usual:** each result is compared with that player's own earlier results in the same game (scaled 0–100 like Average mode, last 30 results). A game needs `minForUsual` earlier results (default 4) before a new one can be compared. A result at least one "typical swing" (their own standard deviation, never less than 10 points) above or below usual gets a 🍀 or ☁️ on the Daily and Recent tabs, and the hover shows the exact gap.
- **Form:** on a profile, the average of their last 10 results' gaps, shown as −100…+100.
- **Hot streak ⚡:** `hotStreakWins` (default 3) wins in a row in one game, among the puzzles that player played, with the latest result in the past 7 days. A win means 1st place (outright or tied) with at least 2 players on that puzzle.

## First-guess luck, weekly recap, badges and rivalries

- **First-guess luck (✨ / 🌧️):** for games whose share grid shows the first guess (Wordle, Tradle, Spotle, Globle, Poople), the opening guess is scored 0–1 and ranked against every opening ever shared for that game (needs `minForStartRank` openings, default 8). An opening in the top 15% gets ✨ on the Daily and Recent tabs, the bottom 15% gets 🌧️, and the hover says "better than N% of openings". A profile's **Luck** gauge averages their last 10 openings. To add a game, give its entry a `firstGuess(detail)` that returns 0–1 (see `games.js`).
- **Weekly recap (📰):** the last 7 days (‹ › to go back), as cards: champion, most wins, biggest climber, best form, luckiest starts, best single result, longest win run, most days played and cold spell. A card only appears when there's enough data. **Copy this recap** puts the cards in your clipboard as text.
- **Badges:** 14 badges on each profile (earned ones are lit, the rest are locked with a tooltip explaining how). They are computed from the results, so there is nothing to store.
- **Rivalries:** each profile shows the closest rival, nemesis and favourite opponent, from head-to-head records over at least `minForRival` shared puzzles (default 5). Tap a name to open the comparison.

## Time zones: which day a result counts for

A puzzle belongs to the same day for everyone, but some games switch puzzles at midnight UTC (7pm US East, 4pm US West), so a US friend can get "tomorrow's" puzzle in their evening. To keep streaks, the "Today" pills and the Daily and Recent tabs honest, every new submission records the sender's own local date and time exactly as their device shows it (a `local` column in the sheet, e.g. `2026-11-17T15:04:12-08:00`, stored as text and never converted), plus their time zone (`tz`). A result counts for the **earlier** of the puzzle's day and the day on the sender's own clock. Ranking is still by puzzle number, and late backfills still count for the puzzle's day. Hover a result that was moved to see why.

- **Turn it on:** after updating `backend/Code.gs`, use *Deploy → Manage deployments → Edit → New version*. Until then everything still works, but results don't carry the sender's local time, so they're dated by the viewer's clock (a US evening result can land on the next day for viewers in Europe).
- **Older results** have no recorded zone. Give a friend's zone in `playerTimezones` in `config.js` (player in lower case, an IANA name such as `America/Los_Angeles`) and their older results are treated the same way. Any US zone gives the same answer for results submitted in the evening there.

