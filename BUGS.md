# Bugs

Every bug found and fixed, one row each, kept as we go. It feeds the release report
(`node tools/stats.js`, see below). The practice is meant to carry to every game after this one:
copy this file's header and `tools/stats.js`, and start the table empty.

## What counts

- **A bug** is the game doing something other than what was meant: what `DESIGN.md` says, what a
  test expects, or what plainly should happen (a crash, a trap, a song that won't start).
- **Not a bug**: a change of mind ("I was wrong about the shanty"), tuning that was always going to
  come from playtesting, or new work. Those go in the change log, not here.
- **Only once it got out**: a slip counts once it was committed or published to the Workbench. One
  caught while writing, before anyone else could see it, doesn't.
- **One bug, one row**, even when several are fixed in one commit. Several symptoms of one cause are
  one bug.

## How to log one

The row goes in **the same commit as the fix**, so `git blame` on the row finds the fix.

| Column | What goes in it |
|---|---|
| Date | The day it was fixed |
| Found by | `owner` (playtesting), `Claude` (spotted it), or `test: <script>` (a test failed) |
| Part | `engine`, `game` or `tests` (where the fix went; more than one: the main one) |
| What was wrong | One line, as a player would see it where possible |

A bug found and not yet fixed: put `open` in Date, and the day when it's fixed.

## The log

| Date | Found by | Part | What was wrong |
|---|---|---|---|
| 2026-12-14 | owner | game | The Lost City: roofs couldn't be seen (their undersides painted black), so his jump seemed short when he hit his head on them |
| 2026-12-14 | owner | game | The Lost City: its lift was called the Coral's but wasn't (bigger, no standing stones, its light different) |
| 2026-12-14 | owner | game | The Lost City, chapter 2: the vent's stone could be lost: step off room 2 into the water before taking it and there was no way back up to it (and a stone dropped in the hall stayed there after a blackout) |
| 2026-12-14 | owner | game | The Lost City, chapter 2: a dry pocket under the far ledge, below the waterline: walking east along the light-well's bottom took him out of the water (land speed, the water's tint gone) |
| 2026-12-14 | owner | game | The Lost City, chapter 2: the guide arrow pointed back west all chapter (chapter 1's guide; chapter 2's was written but never wired in) |
| 2026-12-14 | owner | game | The Lost City, chapter 3: a hard black line in the background at the warren's door (the woken city's teal light cut off there, and the warren's dark light started at the same x) |
| 2026-12-14 | owner | game | The Lost City, chapter 3: the warren was lit darker than the streets, against DESIGN.md's rule for the city (wet to dry, dark to light: the world lightens round her as she darkens) |
| 2026-12-14 | reach | test | The Lost City, chapter 3: the reach checker never sent him back from the void (its rule in the warren's update was skipped in reach mode), so he glided on below it, fell out of the level and reset to its start: a false route from the Terraces back to chapter 1's quay |
| 2026-12-15 | owner | game | The Lost City, chapter 2: after blacking out while carrying the vent's stone he woke in room 2 and the stone had gone home to the hall's bottom, out of sight below room 2: nothing showed where it was, so he was stuck |
| 2026-12-15 | Claude | test | tests/lostcity.js: the chapter 2 stone-blackout check still expected the stone to go home after the fix that leaves it at his feet; it failed, unseen (only the output's tail was read), and went to main so. The check now asserts the new rule |
| 2026-12-15 | Claude | game | The Lost City's void: its near layer (chains) was drawn every frame from the void's mouth to the level's east end, about 14ms a frame for nothing on screen past the void (chapter 3's last stretch, and all of chapter 4 once the level grew); now only over the void, and not once its last chain is by |
| 2026-12-15 | the owner | game | The Terraces' end: with Jelly in his arms, Down set her down like a stone and she vanished (the kit's carry put down whatever he held). A carried thing marked `keep` is never set down |
| 2026-12-15 | Claude (reach) | game | The Lost City, chapter 4: walked back west off the Terraces into the void, he was put back on the duct's mouth (chapter 3's rule), across the void with her chute spent: stranded, only Restart out. Now, with no chute, he's put back on the Terraces' top tier |
| 2026-12-15 | Claude | game | The Stacks and the Spouts ended on the workbench's card, TEST AREA CLEAR with PEARLS 0/0 and SCORE 0 (no card of their own, so the test area's showed) |
| 2026-12-15 | Claude | engine | The passwords list ran off the foot of the screen once twelve levels were reached: the last rows at the edge and its hint, ANY KEY TO GO BACK, not shown |
| 2026-12-15 | Claude | engine | On a phone the password screen's Jump button took the letter back through the alphabet (B to A) and Down took it forward, the opposite of its hint and the arrows over the letters |
| 2026-12-16 | owner | engine | On a phone the password screen's Jump and Down buttons went the wrong way: Down should take a letter on (A to B) and Jump back (A to Z). The row above's "fix" had swapped them to match the old hint's UP THE ALPHABET; the hint is now DOWN: A TO B TO C / JUMP: BACK, A TO Z |
| 2026-12-16 | owner | engine | On a computer the level select's list (and the jukebox's) couldn't be scrolled with a trackpad or a mouse wheel, only the arrow keys: the scrolling list was made for touch |
| 2026-12-16 | owner | game | From the Garden into the Pool, Jelly jumped about 60 pixels across and 30 up as the white began: the hand-off of her place on screen never took (the engine's reset put him back at the spawn and re-framed the camera after the level had placed him) |
| 2026-12-16 | Claude | game | The Pool's password, ASCEND, had six letters and the password screen takes five: it could never be entered (now STILL, the owner's) |
| 2026-12-16 | owner | game | The Lost City, chapter 2: a game breaker. Having last breathed standing at the west edge of the dome's mound, a blackout with the vent's stone sent it home to the hall's bottom, out of sight (the 2026-12-15 fix needed floor a step behind where he woke, and there was none): he woke by an empty socket with no stone to find. Now it's always beside him where he wakes; past room 3 it's seated |
| 2026-12-16 | owner | game | The Lost City, chapter 2: the game breaker's real cause (the row above misread it: the owner saw the hall's floor empty). Waking on most of the dome's mound, the blackout left the stone a step behind him, in the vent's carved mouth, and the vent was drawn over it: it looked like part of the vent. A blackout now puts the stone back where it began (the owner's), and a stone left in the vent's mouth is drawn in front of it |
| 2026-12-16 | Claude | game | The Lost City, chapter 2: one of the new near columns (the streets' depth) stood in front of the vent's stone where it begins, hiding it (published to the Workbench for one version; moved) |
| 2026-12-16 | owner | game | The murals lit every ingredient the save had ever found: after one run to the Garden, a replay showed all five at the end of the Shallows. They now light by the area alone (the areas before, and the one just found) |
| 2026-12-16 | Claude | game | The Deep Run: her song came in mid-phrase as she arrived (bar 3 on a first play; anywhere after a restart, as the silent song had run on) |
| 2026-12-16 | Claude | game | The Homecoming: FIRE TO GO ON came up at 18 seconds into HOME, and FIRE cut its tune off before it had come home |
| 2026-12-15 | Claude | engine | The level select showed a LEVEL 13 LOCKED row (the test area) that play could never open: it read as a level still to come |

## Recovered from history

Bugs from before this log began (2026-12-14), rebuilt from the change log and commit messages before
the first release. Counted separately in the report because they're a reconstruction, not a record.

| Date | Found by | Part | What was wrong |
|---|---|---|---|
