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
| 2026-12-16 | owner | game | The Wreck's end: as the gate woke, the whole screen jumped left and up (the camera cut in one frame from following him to the gate's shot, 78 pixels across, 22 down); it now glides there before the first heave |
| 2026-12-16 | Claude | game | The play log: the Garden and the Pool were never logged cleared (they hand straight on, with no end card), so their times were lost and the Pool and the Homecoming were logged as chosen, not played on into |
| 2026-12-16 | Claude | game | The play log: the Conch's blowhole and the Homecoming's wipe to the beach were logged as resets ("other"), as if he'd been put back |
| 2026-12-16 | Claude | game | The play log: the Homecoming's active time was always 0 (a level that plays itself read as idling) |
| 2026-12-16 | Claude | game | The play log: the Wreck's Hull checkpoint was logged twice as he landed from the drop |
| 2026-12-20 | Claude | game | The play log: a page hidden mid-level (a phone locked or put away) sent everything but his path through the level so far, so where a player stopped was lost (the first stranger's session: 90 seconds in the Stacks, no path) |
| 2026-12-23 | Claude | game | The play log: a page hidden as the tab closed could log two hidden rows (some browsers report it twice); now one |
| 2026-12-24 | owner | game | The Spouts: stuck at the first beat, the guide arrow pointed up at the shelf and the ridge before the first spout could blow, never at the shore stone or its socket (it went by how far right he'd been, and wading out to the spout counted the stone as passed). It now follows the puzzle: the stone, its socket, the deep's stone, the spout, the shelf's socket |
| 2026-12-15 | Claude | engine | The level select showed a LEVEL 13 LOCKED row (the test area) that play could never open: it read as a level still to come |

## Recovered from history

Bugs from before this log began (2026-12-14), rebuilt from the change log and commit messages before
the first release. Counted separately in the report because they're a reconstruction, not a record.
Rebuilt 2026-12-16 from all 193 commits and the change log before that date, by the rules above.
A "?" after the finder is a best reading: the history doesn't say. The commit is in brackets. Left out as
changes of mind, tuning or polish: the jukebox with the music off, the first music review, the flicker at the
conch, the near crags rising with him, and about a dozen more.

| Date | Found by | Part | What was wrong |
|---|---|---|---|
| 2026-12-08 | Claude? | engine | Crawling slowly, he flicked a pixel back and forth and looked blurred (he and the camera were rounded separately) (6f1daf2) |
| 2026-12-08 | Claude? | game | The guide arrow switched off as soon as he stepped towards it (a4f3602) |
| 2026-12-08 | Claude? | game | The landing's high stone couldn't be lit by standing beside it, only by stepping down onto it from the slab above (020f34e) |
| 2026-12-08 | Claude? | game | A glide off the slabs under the lip reached the arch and skipped the landing puzzle (020f34e) |
| 2026-12-08 | Claude? | game | The high stone only lit within 14px, so not from the slab's right end, where he lands coming up from the top step (07857f1) |
| 2026-12-08 | a test (reach) | game | Another way round the landing puzzle: a glide dropped him by the sea stack and he waded under it (86d11ad) |
| 2026-12-08 | Claude? | game | The creature's far speck stayed frozen in place (a comment had swallowed its flight code) (a20ecd9) |
| 2026-12-08 | Claude? | game | A hard-edged notch of water showed where a dune dipped below a rock's foot (fdc9e64) |
| 2026-12-09 | Claude? | engine | An empty level hint drew an empty box (1ac5c5a) |
| 2026-12-09 | the owner | engine | On phones the page could be selected, long-pressed and pinch or double-tap zoomed (528dddc) |
| 2026-12-09 | the owner | engine | He ran on by himself after the landing (a held key carried into the next level) (528dddc) |
| 2026-12-09 | the owner? | game | In level 3, setting the first stone before wading in left the second stone stuck under the big fish for good (6f0b391) |
| 2026-12-09 | the owner? | game | He could ride the big spout carrying a stone into the well, where it froze in his hands (3085224) |
| 2026-12-09 | the owner? | game | In level 3's well, Jelly's folding chute froze part way down and never showed grey (20026b3) |
| 2026-12-10 | Claude? | game | Jelly stayed stuck bright after the conch went into his pack (her shiver only faded on levels with eggs) (7bf687b) |
| 2026-12-10 | the owner | game | In level 4 the following birds faced backwards while hopping (bed57cd) |
| 2026-12-10 | the owner | game | The blowhole's spout caught him again as he was spat out of it (bed57cd) |
| 2026-12-10 | the owner | game | At home Jelly's bell stayed on the ground (its fold didn't run while held) (1a16fb2) |
| 2026-12-10 | the owner | game | At the end of level 4, wading in halved his pace as the auto-walk took over, which looked like a stall (8bf2205) |
| 2026-12-10 | the owner | game | The fade to black sprang back into colour under the end card (8bf2205) |
| 2026-12-10 | Claude? | game | Level 4's crags meant to stand in front of him were never drawn (b62130c) |
| 2026-12-11 | Claude? | game | In the Crags the kelp and weed leaned the wrong way to the tide (3517830) |
| 2026-12-11 | the owner | game | A lancer that missed glided home backwards, as if following him (3ed22e3) |
| 2026-12-11 | Claude | game | A door woke for him while he stood on rock above it (92a10c0) |
| 2026-12-11 | Claude | game | Where two tide zones met, the wrong one could rule (92a10c0) |
| 2026-12-11 | Claude | game | Bobbing on a spout's crest didn't count as a breath (92a10c0) |
| 2026-12-11 | Claude? | game | In the Crags' view, her door looked see-through (f2614de) |
| 2026-12-11 | the owner | game | His air could run out in the rush through her door, waking him back at the door mid-scene (420946f) |
| 2026-12-11 | Claude? | game | LOW ON AIR stayed up after his air was switched off (ab58ce2) |
| 2026-12-11 | the owner | game | The Reef's mural showed the conch as stone in test play and on a fresh save (1aad7b3) |
| 2026-12-12 | Claude? | tests | The reach checker counted standing spots inside rock (6aa15f6) |
| 2026-12-12 | the owner | game | In the coral level, a block pushed off the shelf's edge wedged and couldn't be pushed back (a trap) (9f21182) |
| 2026-12-12 | Claude? | game | The guide arrow didn't see the block once it landed at the shelf's foot (it lands a pixel short) (0100170) |
| 2026-12-12 | the owner? | game | The coral level's lift stuck half way, holding a block caught under the lip (a trap) (6ddaeb0) |
| 2026-12-13 | the owner | game | The octopuses' snatch didn't play again on a resumed Wreck (the checkpoint marked it played) (fea39fa) |
| 2026-12-13 | the owner | game | The sling froze and its line stretched when used mid-glide or off an edge (665d5f3) |
| 2026-12-13 | Claude? | game | In the Shrouds, a jump off the bracket or a sling off the folded boom skipped the post (bc80194) |
| 2026-12-13 | the owner | game | No music in the Shrouds: the shanty never moved to its Shrouds stage, and its Gangway stage was too faint (fd9c87c) |
| 2026-12-13 | Claude? | game | The Shrouds' teal glows were drawn in the wrong place (world positions used on screen) (07702ea) |
| 2026-12-13 | a test (reach) | game | In the Hull, Down dropped him through the hatch's lid (22bf94f) |
| 2026-12-13 | the owner | game | The guide arrow was never wired into the Wreck (faf7af9) |
| 2026-12-13 | Claude? | game | In the Wreck, the sails and shroud webbing sprouted pink dashes from the cerise rim light (a5eff6d) |
