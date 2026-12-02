# Saturday v3: swipe 2, play, feed drops Saturday

Decided 2026-12-01. iOS is parked. No crown, no forfeit, no points.
The only consequence is social: everyone sees who ghosted.

## The loop

| When (squad's local time) | What happens |
|---|---|
| **Sat 8pm** | Week ends. **Feed drops.** Next week's deck of 6 cards is dealt at the same moment. |
| **Sat 8pm → Sun 9pm** | Everyone swipes the deck: right = I'm in, left = nah. Swiping at least once opts you in for the week. |
| **Sun noon** | Late window for last week closes. |
| **Sun 9pm** | Deck locks. The 2 cards with the most right-swipes become the week ("It's a match: 5 of 6 of you"). Ties go to deal order. |
| **Mon → Sat 8pm** | Do the cards and post camera photos. On each card, others' photos stay hidden until you post yours. |

There are no creator buttons in the normal flow. The scheduled jobs drive the whole week. The creator keeps "Lock now" and "End now" as overrides.

## The feed (the squad's home screen)

- **Top:** this week's 2 cards while the week is live (photo-gated as today), or the swipe deck while it's open.
- **Below:** past weeks, newest first. Each week shows:
  - the line "4 of 6 did both · 1 ghosted"
  - for each card: the photo grid, then 👻 tiles naming everyone who opted in and didn't post that card.
- **If you posted the card:** the photos are clear.
- **If you ghosted it:** the tiles are blurred, but you still see who posted. While the late window is open, a **Post late** button is shown. A late post unlocks the card and is tagged "late".
- **After the window closes:** a ghosted card stays blurred for that viewer, permanently.
- Photo URLs are only ever sent to members who posted that card, late posts included. This is enforced on the server, not by a CSS blur.

## Changes against the current code (as of 9b783e2)

1. **Schema**
   - Squads get a `timezone` field (from the creator's browser at creation).
   - Submissions get a `late` flag.
   - Weeks get `lockAt`, `endAt` and `lateUntil`.
   - The forfeits and results tables stay but are no longer written to.
2. **Scheduled jobs (`convex/crons.ts`)**
   - An hourly job checks each squad's local time.
   - Due drafting weeks lock with their top 2 cards.
   - Due live weeks end, and the next week's deck is dealt.
   - Each step is safe to re-run.
3. **Opt-in** = at least one swipe. Someone who misses the deck can still tap "I'm in" during the week; there's no forfeit text anymore.
4. **Swipe deck**
   - A drag-able card stack with pointer events, plus ✕/✓ buttons and arrow keys.
   - Once you've swiped all 6: "4 of 7 swiped · matches reveal Sunday 9pm".
   - A match reveal screen appears after the deck locks.
5. **Week screen** shows 2 cards, the countdown, and no forfeit sheet.
6. **Feed query and page**, as described above. The `/recap` route redirects to the feed. The crown and forfeit UI are deleted.
7. **Metrics query**, an internal function run with `npx convex run`. Weekly, for each squad, it reports:
   - the share of members who swiped
   - the share who posted at least once
   - the share who did both cards
   - the number of ghosts who posted late
   - week-over-week retention

## Hour plan (~10h) [Guessing on estimates]

- 0:00–1:00  Schema, `lockAt`/`endAt`/`lateUntil`, top 2 instead of top 3, opt-in without forfeit.
- 1:00–2:30  `crons.ts` plus a test squad on dev with times compressed to minutes.
- 2:30–5:00  Swipe deck and match reveal.
- 5:00–7:30  Feed query and page, late posting, ghost tiles.
- 7:30–8:30  Week screen cleanup; delete the crown, forfeit and points UI.
- 8:30–9:00  Metrics query.
- 9:00–10:00 Full loop on production with 2 phones.

## How to test it

Run 2–3 real squads for 3 weeks, then read the metrics query.

- **Kill signal:** fewer than 40% of members posting by week 3.
- **If many people ghost and none of them post late:** the blur isn't creating FOMO. Bring back the forfeit before adding anything else.
