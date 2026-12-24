# HOMEBOUND 2: Design

*Working title: The Call of the Ocean.* This is the game's design: what it is, what it's for, and the rules
it keeps. `ARCHITECTURE.md` says how the code is built; this document says what the code is building.

## How to use this document

- **It is the authority.** When a level, a mechanic or a scene is being designed, it is checked against
  this document. If an idea doesn't fit, either the idea changes or this document changes first, on
  purpose, with a line in the change log. Nothing drifts.
- **Every item has a status**, so nobody mistakes a suggestion for a decision:
  - **Decided**: settled by the owner. Change only deliberately.
  - **Proposed**: suggested in design discussion, not yet agreed. Treat as a strong default, not a rule.
  - **Open**: not yet decided. Don't build anything that depends on it without deciding it first.
- **The pillars (section 2) are the test** for anything new. An idea that breaks a pillar is out, however
  good it is on its own.

---

## 1. The game in brief

**Decided.** The spaceman from HOMEBOUND lands, on purpose this time, on a water world. Jelly, the
sentient jellyfish who became his parachute in the first game, is sick. To heal her he must gather
ingredients from across the ocean, each one guarded by a region he can only cross with a power she gives
him. But every ingredient he gathers comes too slowly: she fades from full colour to white, to grey, to a
shiny black, losing her powers one by one, and goes still. At the end he climbs out of the sea, alone, carrying her, into a building of glass and metal, to
reach the place where they can be combined, and give her to it. It costs him dearly. He succeeds. Just. (Changed, the owner's, 2026-12-15; section 9: after the Garden a long
stairway up to the watchers' heaven, not a building; he puts her in their bath, gets in after her and his air runs
out; they rise together, golden.)

**The heart of it:** in the first game she carried him. In this one, he carries her.

Same spaceman, same Amiga look and sensibilities, a different tone: quieter, more tender, with real
stakes. Levels are longer than HOMEBOUND's and built mostly from logic puzzles, with a few dexterity and
speed challenges. New aliens throughout.

---

## 2. Pillars

These are what keep the game focused. Every decision answers to them. **Status: Decided** (agreed by the owner in full).

1. **The mechanics are the story.** The relationship between him and Jelly is told through what the
   player can and can't do, not through cut-scenes. If a story beat could be played instead of watched,
   it is played.
2. **Power runs backwards.** She gives him powers; she fades; he ends the game with none, carrying her.
   The player feels her decline in their hands. Nothing in the game may undercut this, for example by
   giving him a stronger replacement power late on.
3. **Everything she does is her body.** Every power is something a jellyfish is or does: her bell, her
   stinging cells, her tentacles. No gadgets, no magic from nowhere.
4. **Each area is about one new power.** An area introduces one power and is built around it, using
   only the powers it is allowed (section 6). No level asks for a power the player can't have yet.
5. **One road, told in order.** The areas come in a fixed sequence, each walking him into the next, so the
   story and her decline arrive exactly when they are meant to. Freedom lives inside levels (routes, detours,
   eggs), never between them. No choice can leave the player stuck. (Changed, the owner's, 2026-12-11: it was
   "free choice within a fixed story", with three middle areas in any order. Branching is saved for a future
   game; this one is Barnes and Jelly's story, told straight.)
6. **Loss is a beat, never a trap.** When a power fails, the player should feel bereaved, never
   cheated. Failures happen at safe moments; nobody dies because the game took something away.
7. **The final level rhymes with everything before it.** Every obstacle there answers to a power the
   player has used, so that doing without it says how much she did.

**The three questions** to ask of any new power, area, door or scene:
1. What can he do with it that he couldn't before?
2. What does it open up in the world?
3. What does it say about him and Jelly?

If the answer to the third is "nothing", it needs rethinking.

---

## 3. Characters

### The spaceman
- **Decided:** the hero of HOMEBOUND. His look changes only where the sequel needs it (Jelly wrapped over
  his pack; on hands and knees to crawl), and he moves as before plus crouching and crawling (and running,
  below, if it stays).
- **Decided:** Barnes (replacing the working name Jack).
- **Decided (from player feedback; owner: "perfect"):** he runs. Keeping on one way across open ground he
  builds from a walk to a run (about a second, to 1.5x), and a running jump goes about half as far again.
  Stopping, turning, a wall, crouching or water drops him back to a walk. Jelly's chute takes his run, so
  every glide is the same length. Level design: running needs open ground, so short platforms stay walking
  pace; any gap meant to need the chute must be wider than a running jump (56px), not just a walking one
  (37px).
- **Decided: pace is set per level** (walking speed, how much faster the run is, how soon it builds).
  The Shallows use the defaults: the owner's reference, "perfect". Likely: quicker in the Deep Run; slow
  in the final level, with no run at all while he carries her. Calibration: the test area's trial pace
  (walk 1.15, run 0.8, quick build-up; ~2.3px a frame) felt *really fast*, so it's a ceiling, not a
  target; the Deep Run belongs between it and the Shallows.
- **Decided:** he has no powers of his own. Everything beyond walking, jumping and wading comes from Jelly.

### Jelly
- **Decided:** "she". A sentient jellyfish, his parachute in HOMEBOUND. Sick when this game begins.
- **Decided:** she is with him throughout, and gives him every power.
- **Decided:** her health is shown by her colour, fading to grey as the story goes on (section 7).
- **Decided:** she never speaks in words. She is read through her colour, movement and timing.
- **Decided:** when no power is in use she rides on his back. Each power moves her: over his helmet to
  breathe, a tentacle out to swing. In the crawl she is in his arms instead, and through the whole of the final level
  (she is still; section 7).
- **Decided:** she wraps herself over his backpack and becomes it: her bell over the top, the pack's light
  glowing through her, tentacles hanging below, breathing in two beats. When the chute opens the pack is bare.
  This is the change to his look from HOMEBOUND.
- **Decided:** crawling is on hands and knees (crouched and still, he keeps the crouch). Crawl spaces leave
  room for her on his back: 20px, against 22 standing.
- **Decided:** this water world is her home. For this game she is home-bound; for Barnes it is a stepping
  stone on his own long, Odyssey-like journey home.
- **Decided (lore, never shown):** she speaks to him telepathically. She asked him to gather her eggs
  (section 5, "Jelly's eggs"). The game never shows or tells this; it is context for the ending and after.
- **Proposed:** her colour on his back *is* the health display. No meter or bar: the player reads her
  state from the spaceman himself, every moment of play (Pillar 1).

### The Kestrel
- **Decided (changed, the owner's, 2026-12-11): not a hub.** She is seen twice: on the landing's beach at the
  start, where he set her down, and on the same beach at the very end, when he comes back there (the homecoming,
  section 4). Nothing plays aboard her between areas: story beats are played, in the levels (Pillar 1). (It was
  the game's hub, with story moments between tiers.)
- **Decided: she looks as she did in HOMEBOUND** (its `game/ship.js`): the chrome teardrop runabout with the
  glass bubble cockpit, swept fin and orange pin-stripe. This time she is whole: he set her down on purpose.

---

## 4. Story arc

| Part | What happens | Jelly | Status |
|---|---|---|---|
| **Arrival** | He lands on the water world on purpose, to heal her: the Kestrel on the landing's beach. | Full colour, but sick | Decided |
| **The Shallows** | His training: the chute, crawling, carrying, her keys. The conch. | Full colour, flickering | Decided |
| **The Reef** | Danger arrives; her sting protects him. The coral. | Full colour, weakening | Decided |
| **The Deep Run** | Down: her breath, a fast vertical chase into the deep, a short sharp shock. One level. The kelp. | Her colour drains throughout; she ends it white, for good | Decided (changed, 2026-12-12) |
| **First turn** | Three ingredients found, too slowly. From the kelp on the white theme plays (her tune drained, section 7), to the Wreck and beyond: the turning point (the owner's: it supersedes the title theme here). | White, for good | Decided (changed, 2026-12-12: it was after the Reef) |
| **The Wreck** | The bottom: swinging through its masts and rigging; one big exploration of height and danger. One level. The pearl. | White, turning grey by its end | Decided (changed, 2026-12-12) |
| **The Lost City** | Up: climbing the makers' city out of the sea; every challenge before it put together, the most taxing level. One level. The flower, in a dry place. Her powers fail one by one in play, in the reverse of the order she gave them (the swing, breath, the sting, the chute, her tentacle's reach); each loss answered by one of his own skills. At the mural he places the flower himself. | Grey, darkening to a shiny black by its end; slumping further as each power goes | Decided (changed, the owner's, 2026-12-14: her powers worked fully to its end; bruised purple) |
| **Second turn** | She goes still at the Lost City's lift out (YOU ARE ALONE, as he enters it). **The Garden** (the owner's, 2026-12-15; section 9), a level of its own: out of the Lost City by its lift, beyond the makers, white and gold; he carries her, black, essentially dead, head hung, slow; the flower alone and obvious; he picks it, the mural, he places it, fade to white. | Still | Decided (changed, 2026-12-12: she was grey, her powers flickering; 2026-12-15: she goes still at the lift; the Garden its own level, the fifth found there) |
| **The final level** | A long stairway leading up to heaven, Barnes alone, carrying her lifeless: to the watchers in their final form, vast jellies floating round a white bath with glass sides, teal water and an egg in it. No powers at all. | Still, carried | Decided (changed, the owner's, 2026-12-15: it was up from the sea into a building, built on crawl, carry and push; section 9) |
| **The ending** | He puts her in the bath and waits; the watchers show him to get in too, and he does. His air runs out, flashing; he doesn't black out; he goes still. Nothing happens. Then, on the Gold theme, they rise out of the water together: she full teal with a gold sheen, his helmet gold too, strong. A small jelly rises for each egg gathered, each its own colour. Through a door from nowhere, east. | Restored, better than ever | Decided (the owner's, 2026-12-15; the cost: his life, given and given back; section 9) |
| **The homecoming** | A dissolve to the landing: they step out of its sealed door (the one that only flashed teal), Barnes and all the jellies. No watcher birds: their work is done. The Kestrel. A young jelly, not teal, on his backpack. The end. | Restored, full colour | Decided (changed, the owner's, 2026-12-15: it was the last level, the eggs hatching behind that door; section 9) |

**Decided (the owner's, 2026-12-11): one road.** The areas in a fixed order: the Shallows, the Reef, the Deep Run,
the Wreck, the Lost City, the final level, the homecoming. The game goes *down* (the Shallows, under the Reef,
down the Deep Run), reaches the *bottom* (the Wreck, the deepest and darkest place, the middle of her fading), and
comes back *up* (the Lost City climbs out of the sea into the makers' building). The Deep Run follows the Reef
because the Reef makes the player want breath, so it comes as a release; the Lost City comes last because the
makers built it, the mural and the building alike, and its climb leads straight into the final level's.
(Before: the Shallows then the Reef, then the middle three in any order.)

### Pacing
**Decided (the owner's, 2026-12-12): one level each from here on.** The Deep Run, the Wreck and the Lost City are
one level each, then the final level and the homecoming: eleven levels in all (the Shallows four, the Reef two, then
one each). (Changed, the owner's, 2026-12-15: the Garden and the Stair after the Lost City, the homecoming a scene, not
a level; still eleven. Section 9.) Each is an area's single set piece, with its own character:
- **The Deep Run: the shock.** Short and sharp; the last time she is whole. After it she starts to lose her colour
  for good (the first turn).
- **The Wreck: the exploration.** One big level of height and danger (the owner's: "kind of like a Prince of Persia
  style level"), the longest in the game.
- **The Lost City: the test.** Every challenge before it put together, the most taxing level in the game, and short
  enough to bear ("you wouldn't want much of that").
- **The blow: she goes still at the end of the Lost City,** and the final level is grief as one hit ("what a
  suckerpunch"): he carries her lifeless from its first moment to its end.

The areas shrink as she fades (four levels, two, then one each), so the story quickens without any timer (her decline
is driven by progress, never time).

**Decided (the owner's, 2026-12-12): failure costs ground, never life,** from here to the end. Once breath is given
the air bar is gone until breath fails in the Lost City (changed, the owner's, 2026-12-14); when it comes back, running
out is a blackout, waking in the last air, ground lost, as in the Conch. A fall drops him to a lower deck, ledge or level of the
place, and the climb back is the cost, as the Shallows' fish knock him back: height stays frightening because a fall
loses real progress, and still nothing kills him, nothing is a trap, and nothing is taken that can't be won back.
This answers open question 11. (In the Reef, where there is air, running out of it stays the way to fail.)

**Proposed (2026-12-12):**
- *Count in minutes, not levels.* Six of eleven levels come before the second ingredient, so the later levels are
  chapters, long and built in beats as the Crags is, and the rhythm is in play time. Rough targets: the Deep Run three
  to four minutes; the Wreck the longest; the Lost City medium and dense; the final level medium, nothing wasted.
- *Rotate the kind of tension, don't stack it.* Each area leads with one pressure and lets the last go: air and
  creatures (the Reef), speed (the Deep Run), height and mystery (the Wreck), mastery (the Lost City), grief (the final
  level). Tension rises overall, felt fresh each time.
- *Teach before testing, even in one level.* A new power is learned safely and loved before it is tested: the Wreck
  opens with swing as joy; the Lost City opens with a short, safe stretch that teaches the city (its doors, its lifts)
  before its gauntlet (changed 2026-12-14: climb dropped).
- *Peak difficulty is the Lost City, not the final level.* The final level has none of her powers, only his own
  three skills (crawl, carry, push): its weight is grief, not a test (Pillar 6).
- *Ration "she fails, then recovers".* It has happened six times in seven levels (the stacks' door, the spouts'
  glide, the conch's dark, the Shallows' wall, the Crags' door, the coral level's wake): it risks teaching the player that she always comes back,
  which the final level has to break. From the Deep Run on, her colour drains steadily (section 7), so the drain
  itself is the story: no more failing and coming back, and her cost shown in other ways (slower to reach, resting
  on his shoulder, clinging tighter), the real failures kept for the Lost City, where her powers go one by one and none comes back, and she goes still at its end (changed, 2026-12-14). Alongside, Barnes protecting her more as she weakens.
- *Keep the light notes.* Every remaining area has at least one comic or warm creature (as the grumpy big fish and
  the adoring birds are in the Shallows), the final level included, so that lightness is there to lose.

---

## 5. Structure

### The loop
**Decided (changed, 2026-12-11).** An area is a set of levels on one theme. He works through them, using the
power that area is about, and finds the area's ingredient at the end, at its mural; then the way on walks him
into the next area (as the Shallows' last level walks him into the Reef). All the ingredients together heal
Jelly; he needs every one to finish the game. (Before: he chose an area on the sonar map.)

### Ingredients
- **Decided:** one per area, five in all, each a natural element of this world, each with its own colour:

| Area | Ingredient | Colour on the mural |
|---|---|---|
| The Shallows | A shell, like a conch | Yellow |
| The Reef | Coral: bright, sharp | Orange |
| The Deep Run | Kelp: a long, green, wavy strand | Green |
| The Wreck | A pearl: big and shiny | Violet sheen |
| The Lost City | A flower, found in a dry place within the city (changed, 2026-12-15: in the Garden, beyond the city; section 9) | Pink |

- **Decided (the owner's, 2026-12-10): the mural is central to the game.** Every area ends at one, and it is where
  the player sees what has been found and where to go next, always the same way (`game/mural.js`): what was found
  before is lit (by the area, not the save: the areas before this one, the road being one; the owner's, 2026-12-16); the new ingredient flashes in and stays; then where next flashes in, holds, and drains back to
  stone. One next, always (the order is fixed, section 4): the Shallows' mural, the conch in, the coral flashes
  (the Reef next); the Reef's, the coral in, the kelp flashes; the Deep Run's, the kelp in, the pearl; the Wreck's,
  the pearl in, the flower; the Lost City's, the flower in, and then the cracked sixth (the final level), its hint
  to be worked out. Found ingredients are kept in the save. (Changed, 2026-12-11: the Reef's mural had flashed
  the kelp, the pearl and the flower together, three choices at once.)
- **Decided (the owner's, 2026-12-11): the sonar's ping stays** at every mural, as the Shallows' levels have it
  (the ping rippling out from him as the new ingredient lights). There is no sonar *map* (below); the ping is
  kept because it will matter in the final level (how: Open). *Changed (the owner's approval of the Garden's design,
  2026-12-15):* no ping at the Garden's mural, its silence the point; the ping is kept for once more, on the Stair, at
  the sixth (section 9, point 2).
- *Superseded (2026-12-15, section 9): the device is the watchers' bath on the Stair.* **Decided:** the final level holds no sixth ingredient. It holds the means to combine them: a vat or
  cauldron, or something more science-fiction. He puts the five in, and then Jelly. This is the mural's
  cracked sixth picture: the one thing the carving doesn't show.
- **Open:** what the device is and looks like (who built it is open question 5); and what happens when she
  goes in. Healed in it, remade by it, or both? That moment is the climax, and it belongs with open
  question 8 (what it costs him).

### Jelly's eggs (the collectible)
**Decided** (the owner's). The game's only collectible: Jelly's eggs, scattered across her home world.
- **Ten in the whole game**, a handful per area (each set of thematically linked levels): three in the
  Shallows, the other seven across the Reef, the Deep Run, the Wreck and the Lost City. **None in the final
  level or the homecoming.** Off the main path: a detour, a look back, a dark corner. Never needed to finish the story.
- **The tally:** ten small dark teal eggs at the top of the screen, left of the pause button. Each one he
  gathers lights one of them a little (a soft glow as it lights, then a quiet teal): the player knows how many
  there are, never what they are for. Hidden in scenes and on end screens.
- **Jelly's shiver:** as each egg reaches his pack she gives a little shiver and a flash of bright colour,
  then settles. Never explained.
- **Never explained until the end.** Nothing in the story mentions them. He picks them up (a soft note, the egg
  floating into his pack) and they ride in his backpack, unseen, until the homecoming. Players collect them on trust, as the first game taught them to. At the homecoming they are
  reframed: she asked him to gather them (lore, section 3).
- **Decided (changed, the owner's, 2026-12-11): they hatch at the homecoming,** the very last level, behind the
  landing's sealed door (the nursery; below), as many as he gathered, up to ten: Barnes gains a new family of
  little jellies, and Jelly is their mother. This is where the eggs matter, and it pays off the player's trust.
  The story never needs them (zero eggs still finishes the game), but the ending is richer for each one. (Before:
  they hatched in a bonus area after the story, outside the main plot.)
- **Decided (changed, the owner's, 2026-12-15): they hatch in the watchers' bath** (section 9), not behind the
  nursery door: a small jelly rising out of the water with him and Jelly for each egg gathered, each a different
  colour, and the eggs on the tally disappear. All of them come home with him through the landing's door.
- **Look:** a small translucent egg, her colour curled inside it, pulsing like her bell, glowing faintly so
  a sharp eye spots it. Kept in the save as soon as it is picked up.
- **The Shallows' three:** one in the landing (by the sealed door: the nursery it will hatch in), one in level
  2 (the top of the overhang, seen only by looking back), one in level 3 (the far end of the ledge, in the dark
  under the overhang). None in level 4.
- **The Reef's one** (the owner's, 2026-12-11; maybe more, now it has two levels): in the crags, a crawl space under the view crag's foot, on the big
  fish's side, the egg at its dark back. With the coral level's (in the crawl space off the top shelf) that makes five placed,
  and five left: one in the Deep Run (below), so four for the Wreck and the Lost City (proposed: two each).

### The nursery: the landing's sealed door
**Decided (the owner's, 2026-12-11).** The sealed door in the calm water behind the landing's sea stack stays,
as it is built: carved with a sign for each of her five powers and a clutch of her eggs. In the story it
answers "not yet": she reaches, its signs light one by one, flicker and die. It is a visual clue to what is
to come, and the only door in the game that waits. **At the homecoming it works:** she comes to it restored,
with every power at once, and this time it opens; behind it her eggs hatch (above). (Proposed: the five signs
light as before and hold, then the clutch, and the stone parts.) It is the landing's egg's place too: the
nursery it will hatch in.

**Changed (the owner's, 2026-12-15; section 9):** the door is their way home, not where the eggs hatch. After the
ending they step out of it onto the landing, Barnes and every jelly, the eggs already hatched in the watchers' bath.
Its carving (her five powers and a clutch of eggs) now says where they come back from.

### The order: what's open when

| When | Open to play | Locked |
|---|---|---|
| Start | The landing only | Everything else |
| Each level complete | The next level; each area's last level walks him into the next area | Everything after it |
| The Lost City complete | The Garden (the flower), then the Stair (changed, 2026-12-15) | — |
| Inside the final level | Nothing else: he is sealed in | Everything |
| The ending | The homecoming | — |

- **Decided (changed, the owner's, 2026-12-11):** the rules in the table above: one road (section 4). (Before:
  tiers, the middle three in any order.)
- **Decided (changed):** finished levels can be played again from the level select (and by their passwords), as
  often as the player likes (for missed eggs and puzzles, or just to return), without moving the story on.
  (Before: from the sonar map, with bonus sections closed until after the ending; both gone.)
- **Decided:** Jelly's decline is driven by progress, never by time. Nothing gets worse while the player
  explores, so exploring is never punished.
- **Decided:** the final level is a point of no return, sealed inside the world itself: once he and Jelly
  enter, the way back is physically closed, and nowhere else can be reached until the story is complete.
  **Open:** how it's sealed (for example a landslide of boulders into the water behind them, or a door
  Jelly can't reopen).
- *Retired (the owner's approval of the Garden's design, 2026-12-15):* ~~the player is clearly warned before entering
  that there is no way back~~. No warning: the game is one road, and the Lost City's lift is the seal (nothing behind
  it can be reached again from the Garden; its eggs are the Lost City's to find before the lift).
- **Decided:** the final level's place is the mural's cracked sixth picture, the one thing the carving doesn't
  show.

### No sonar map
**Decided (the owner's, 2026-12-11): no sonar map.** A linear game doesn't need one, and the mural already shows
what has been found and where to go next. Gone with it: the side-on chart of the ocean, its marks (doors waiting
for powers, missed pickups, Jelly, currents), currents as fast travel, and the final area as static. Kept: the
sonar's *ping* at every mural (above). (The landing's end card read "THE MAP IS STILL TO COME"; since 2026-12-16 every level's end card is its name, below.)

---

## 6. Jelly's powers

### Rules
- **Decided:** powers build up. Each area introduces one power and is built around it; later areas use
  earlier powers too.
- **Decided (changed, 2026-12-11):** with one road, an area may use any power from the areas before it, not
  only Tier 1's (the rule that no middle area depends on another is gone). The table below is a staircase.
- **Decided (changed, the owner's, 2026-12-14):** once the Deep Run gives breath, the air bar is gone: every second
  under water after it is her gift, felt (Pillar 1). **The air bar comes back when breath fails, in the Lost City's
  chapter 2,** and stays for the rest of the game (Pillar 7). (Before, proposed: it came back in the final level.)
- **Decided (the owner's, 2026-12-12): no powers at all in the final level.** She goes still at the end of the
  Lost City and starts the final level in his arms: "a burden (a necessary one), not a help". The final level is
  built on his own three skills, crawl, carry and push, each foretold by the old voice ("YOU WILL CRAWL IN THE END",
  "CAN YOU CARRY THE BURDEN?"); every obstacle there is shaped like one her powers once solved, so doing without
  says how much she did (Pillar 7). (Superseded: her powers failing one by one there, and the proposal that they
  fail in the reverse of the order she gave them.)
  **Changed (the owner's, 2026-12-15; section 9):** the final level is a long stairway up to the watchers' heaven,
  not a building of obstacles. No powers at all still holds. Whether his three skills and Pillar 7 still shape it:
  section 9, to settle.
- **Decided:** her tentacles open doors in every area: secret passages, shortcuts, and areas otherwise
  out of reach.

### The powers

| Power | What it does | Her body (Pillar 3) | Introduced in | Status |
|---|---|---|---|---|
| **Chute** | Slows his fall; floats him down | Her bell | Already held at the start (from HOMEBOUND); the Shallows is built around it | Decided |
| **Sting** | Lashes out at threatening creatures, keeping him alive without his having to fight | Stinging cells | The Reef | Decided (called "spikes" in early notes) |
| **Breath** | Lets him breathe underwater | Her body sealed over his helmet | The Deep Run | Decided |
| **Swing** | Swinging across gaps: swashbuckling through the Wreck's masts and rigging | A tentacle thrown and caught | The Wreck | Decided |
| ~~**Climb**~~ | Dropped (the owner's, 2026-12-14): nothing new is given in a level about losing (Pillar 2). The city's own lifts, ladders and stairs do its climbing | | | Dropped |
| **Keys** | Opens alien doors | Tentacle tips | Every area | Decided |

### Which areas need which powers

| Area | Chute | Sting | Breath | Swing | Climb (dropped) |
|---|---|---|---|---|---|
| The Shallows | ● | | | | |
| The Reef | ● | ● new | | | |
| The Deep Run | | ● | ● new | | |
| The Wreck | ● | ● | | ● new | |
| The Lost City | ● (fails 4th) | ● (fails 3rd) | ● (fails 2nd) | ● (fails 1st) | |
| The final level | | | | | (none: she is still) |

**Decided.** This is the core of the level design. A level may only *require* the powers in its row.
(Changed, 2026-12-11: rows may now take any earlier power; the Wreck and the Lost City, for instance, could use
breath. To be settled as each area is designed.) Nothing in a level is shut to wait for a later power: there are
no bonus sections (section 8). The landing's sealed door is the one exception, and it opens at the homecoming.

### What each power costs her
- **Decided:** the cost is in looks only. Each use, strongest for the sting, drains a flicker of her
  colour, which returns. Nothing in play changes: players spare her because they care, not because
  they're made to.

---

## 7. Jelly's decline

| Stage | When | How she looks | Her powers | Status |
|---|---|---|---|---|
| **Sick** | The Shallows and the Reef | Full colour, flickering to grey and back | All work | Decided |
| **Draining** | The Deep Run | Her colour drains throughout the level | All work | Decided (2026-12-12) |
| **White** | The end of the Deep Run (the first turn), into the Wreck | White, for good (proposed: bleached, milky and clouded, as sick coral bleaches, never white-hot) | All work | Decided (2026-12-12) |
| **Grey** | By the end of the Wreck, into the Lost City | Grey | All work fully to the Wreck's end (its last ring costs her: spent) | Decided (2026-12-12) |
| **Black** | Through the Lost City | Grey darkening to a shiny black (wet, glossy, like oil, with highlights: not flat); slumping further with each loss | Failing one by one in play, in reverse order: the swing, breath, the sting, the chute, her tentacle's reach | Decided (changed, the owner's, 2026-12-14: it was Bruised, purple, all working) |
| **Still** | The end of the Lost City (the second turn), and the whole of the final level | Lifeless, in his arms | None | Decided (changed, 2026-12-12: it was the end of the final level) |
| **Restored** | Rising from the watchers' bath, and at the homecoming | Full teal with a gold sheen: better than ever (his helmet gold too) | All, and strong | Decided (changed, the owner's, 2026-12-15: it was full colour, her powers what opened the nursery) |

- **Decided (changed, the owner's, 2026-12-14): in the Lost City her powers fail in play, one per chapter,** in the
  reverse of the order she gave them: the swing first (she throws for a ring over its first gap and her tentacle gives
  way halfway: he drops into a safe pit and pushes blocks to get out), then breath (the air bar returns), the sting,
  the chute, and last her tentacle's reach (the keys): at the mural she can't lift the flower, and he places it
  himself. Each loss is a played scene, never a trap (Pillar 6), and is answered by one of his own skills. After a
  loss nothing behind or ahead needs that power. She goes still after the mural, as decided. The Lost City's design
  works out the rest (its own chat). This replaces the bullet below and the Bruised stage.
- *(Superseded 2026-12-14.)* **Decided (changed, 2026-12-12):** her powers work fully, with no weakening in play, right up to the moment she
  goes still at the end of the Lost City. Her decline is in how she looks, never in what the player can do; then
  all of it at once. (Before: they failed one by one in the final level; a Failing stage and a Warning stage, a
  purple flash before she went grey, are gone: purple is now her last colour, not a warning.)
- **Decided (changed):** while sick she stays in full colour, and flickers: drained to grey for a moment,
  then back. The flickers come more often, and last longer, as the game goes on. Grey, never purple (purple
  is her last colour). Proposed (2026-12-12): the flickers end with the Reef; from the Deep Run the steady drain is the story. The first is at the door that opens the Shallows' level 2; the door always
  opens. (Earlier: she was dull and flickered back to her old colour. Flickering away from her colour keeps
  her colour something to lose.)
- **Decided (the owner's, 2026-12-12): one step of colour per area from the Deep Run,** each reached by the area's
  end: white, grey, shiny black (changed 2026-12-14: bruised purple), still. Pillar 6 holds: she goes still at a safe
  moment (the end of the Lost City, a scene); in the Lost City her powers are taken in play, each a played beat, never a trap.
- **Decided (the Grey stage; the Black stage superseded it, 2026-12-14):** in the Grey stage her powers may *look* unsteady, so the player starts to doubt her, but
  they never fail or weaken in play before she goes still.
- **Decided:** the first time she unfurls again after the ending is made a moment of, not passed over.
- **Decided (the owner's, 2026-12-13, after playing the Gangway's art pass): in the Wreck she feels powered up, not
  weaker, and that's deliberate: a misdirection.** The sling is her biggest act for him yet, the Wreck the game
  stepping up; the player feels her at her most capable just before the decline bites, so the rug is pulled harder.
  The decline must still be foreshadowed, so a replay shows it was there: her white greying with progress and her
  light shrinking and cooling (built). **Proposed, for the Wreck's later chapters (the Tops or the Hull), never the
  Gangway (pure confidence):** one or two small unsteady moments, never a failure. On a late sling the line
  trembles a beat too long before the ping, which then comes as ever. A ring's glint flickers once before she offers
  it, as if she nearly didn't.
- **The white theme (Decided, the owner's, 2026-12-12: "the white theme. Something new. Something that changes the
  music from here on"; it replaced a triumph, which would have played over her loss).** Her tune with the colour
  drained out: the title theme's tune (HOMEBOUND's, turned major) at half its pace, every third bleached to a fourth
  so nothing resolves, over open fifths with no thirds at all: colourless. Slow (72), glass, a low drone, then pads,
  a soft choir and a breathy lead, then brass, strings and a slow heartbeat. First heard in the Deep Run, from the kelp to the Wreck, growing as she
  drains (below). **From here on the game's music carries it** (Proposed: the Wreck's songs built on it, greyer, as
  she greys (Decided for the Wreck's end: the grey theme, it in minor, from the pearl); the Lost City's on it darkening to black; the final level's on what's left of it; the homecoming the only place her
  tune is heard in full colour again). Its song is `white` (`game/audio.js`), not the Deep Run's, so later levels can
  use it.

---

## 8. The areas

Each area follows the same pattern: introduce its power safely, build understanding through puzzles,
combine it with earlier powers, test it, and end at the ingredient, then walk him into the next area.
**Decided (changed, the owner's, 2026-12-11): no bonus sections.** (Before: every area held sections needing
all of a healthy Jelly's powers, closed until after the ending.) The only door that waits is the landing's,
the nursery, and it opens at the homecoming (section 5).

### The Shallows (area 1)
- **Power:** chute. **Requires:** chute only.
- **Role:** the tutorial, and the reunion with Jelly. Fun, not overly challenging. (Its four levels make it the longest area
  by count; the later areas are one level each, longer in play: section 4, pacing.)
- **Setting (Decided):** the nearest water to where the Kestrel sets down. A dusty-yellow sandy beach;
  water that only reaches Barnes's waist; a run of stone pillars rising out of it. A bright day with fluffy,
  friendly clouds. Lots of depth and parallax. The brightest, most colourful place in the game, as Jelly
  is at her most colourful here.
- **Proposed:** each area after the Shallows is a little darker or colder, so the world fades along with
  her.

**Levels (Decided): four.**
1. **The landing** (the tutorial, mandatory). Barnes steps from the Kestrel onto the beach and into the
   water. Brief. Teaches walking, jumping, wading, crawling and hiding. Does not end with an ingredient:
   it ends by setting up the need for them (see below).
   - **Decided: its shape.** About three minutes, in four acts. *Arrival:* the Kestrel, a long dune slope
     where he builds to a run, the creature a speck on a far stack. *Lessons,* each followed by a breath:
     climbing; the headland, where Jelly wakes; the chute; the island (the creature flies over); the fish
     (two weeds, the second needing patience); the crawl, under a tall crag. *The puzzle:* the lagoon, with
     the arch in sight and a relentless shoal. Wading fails; the glide from the steps falls short (gently: a
     ledge leads back up). The way is over the crag he just crawled under, from its top, but the gap up
     through its lip is sealed. *Jelly opens doors:* three standing stones, carved with her shape: stop
     beside one and she reaches out from his back and touches it, and it lights (as at the alien door).
     They stand on the lagoon rock (reached by the short glide), the low step, and the slab under the lip.
     Lit in the right order (far, low, high), the seal slides away; in any other, the lit ones go out. A sea
     stack further out stops every glide but the one from the top, so the puzzle can't be flown round. The vista on the top
     step shows the order: the creature lights them one by one, the seal opens for it, and it closes again
     behind it. The "oh" is standing at the shut gap and realising what it showed him. From the top, the
     glide reaches the weed at the arch's mouth. *The ending:* the door, the mural, the wall, out. No hint
     in the puzzle; the arrow only comes if he's stuck (then it points at the next stone).
   - **Decided: Jelly wakes in front of the player.** On the headland she leaves his back, flutters round his
     head and drifts out over the drop to wait: STEP OFF THE EDGE. The player has just watched the chute
     leave, so stepping off is trust. She swoops in and catches him as he falls (or jumps). If he dithers,
     she drifts back and out again, beckoning.
   - **The creature is seen three times, nearer each time:** a speck on a far stack (it lifts off as he
     wades in), flying over the island, and close on the lagoon rock, where in the vista it lights the
     stones for him. **Decided: it is Jelly-coloured** (and glows), not white: kin to her somehow. It
     lifts off its rock if he comes close and settles again; once he opens the seal it flies off for good.
   - **Decided: no traps in the water.** Anything standing in the water is low enough to climb back onto
     from the sea floor (he jumps 42px there, 68 on land), or is a floating slab he can wade under and
     climb back onto from its low end, as in HOMEBOUND's first level.
   - After it, the rest of the Shallows. (The Reef follows the Shallows: the Shallows' last level walks him into it.)
2. **–4. Three Shallows levels,** escalating to the ingredient, found at the very, very end.
   - **Decided: how they escalate.** Level 2, *trust*: deeper water, the chute used often, the first
     flicker, the seesaw. Level 3, *altitude* (proposed): blowholes that throw him upward while gliding, so
     the chute climbs as well as falls; three gates in a ring; a second, longer flicker, perhaps mid-glide
     (frightening, but she holds). Level 4, *everything at once*: the longest routes, a seesaw flipped
     mid-glide by passing a stone on a ledge, the watchers part of the puzzle, and at the very end the clear
     blue pool and the conch. When he lifts it, she should flare bright for a moment: the ingredients work,
     so there's hope.
   - **Decided: level 2, the stacks.** Chest-deep water (still the Shallows). *The door:* an alien door
     straight away, and a struggle. Jelly reaches (teal) and it lifts, straining, then slams down before he
     can go. She drains to grey, her tentacle hangs limp, and nothing happens; Barnes turns to look at her.
     Her colour comes back, she reaches again, and it opens. The player
     learns she's ill here, before any intro says so. *The climbs:* first, eight stone columns shoulder to
     shoulder, rising and falling in a slow wave, teal light streaking inside them as they move (not a repeat
     of the landing's slabs), up to a tall pillar; then slabs up to a taller one. Each ends in a long glide
     over fish. *The seesaw:* two gates, linked: whenever one opens, the other
     shuts, and every stone flips them both (the gates and stones carry the same sign, a circle half lit).
     The high gate, on the far shore where the last glide lands, stands open; the low gate, the way to the
     tall pillar, is shut. The first stone opens the low and shuts the high, and the camera goes out to show
     the far gate grinding shut: the link, seen. Both gates' signs flash after every flip. Through, up the pillar: the way ahead is shut. The second
     stone, on top, flips them again, and the camera shows the high gate sinking open. Glide. A logic puzzle, the simplest form of the ones to come: a rule to
     work out by watching, not a sequence to remember. *The conch:* on the far shore it lies glowing, the
     thing they came for. Jelly reaches for it; the last watcher drops off its rock and takes it, just ahead of her tentacle.
     *The chase:* it waits at the lip of the shore, the conch at its feet, facing him, hopping and calling
     ("come on"), and the camera leans ahead to keep it in view. When he catches up it moves on, each time to
     the next place he has to reach: over water to a stack (a running jump and glide), up the moving columns
     again (neighbours now half a wave apart, one rising as the next sinks: timing), to a tall stack, then a
     glide down to the last shore. There it goes for good, off stage right, and he runs after it by himself
     (the keys let go) off the edge: the level ends. Level 3 picks up the chase. What the player learns:
     follow the watchers.
   - **Decided: level 4's last moment** (kept for level 4). When Barnes lifts the conch, every bird used so
     far comes down and stands with him, at his feet, watching him. When he moves they follow, but they never
     get in his way or bother him (unlike the fish). Almost adoring. This pays off "trust us, follow".
   - **Decided: level 4, the conch** (the owner's outline; it replaces the older "everything at once" notes
     where they clash). *Shallows by name and by nature:* not a deep-water level.
     *1 THE BOTTOM OF THE WELL:* it begins where level 3 left him, under the water at the foot of the well. The
     bottom is broad, a place to search: the conch is down here somewhere, and he has to find it. Air is tight
     (HOMEBOUND's air mechanic, rebuilt: it isn't in this engine; only its warning sound, `o2`, came across).
     *2 THE CONCH:* he sees it and sinks to it, and pauses (a glint from it). **No flicker here** (the owner's, 2026-12-10: her light is
     his only light down here now, so its going out read as a glitch; her glow stays on the whole time underwater).
     He reaches for it and the **Even Bigger Fish** rises out of the dark beneath him, as on the Jaws poster: a
     camera move, not a fight. The camera tilts down past him, a pale open mouth grows up out of the black until
     her teeth fill the screen; short and silent, level 3's heartbeat back under it. The player gets a beat to
     fear her.
     *3 OUT:* he grabs the conch; she swallows him (the big fish couldn't: she can, the payoff of "too big to
     swallow"), swims up and spits him out through the well. The threat turns out to be rescue: the planet
     helping him without his knowing. He lands on the ground, conch in hand, surrounded by the birds (the last
     moment, above). Jelly floats off his back, takes the conch, flares bright (hope), and puts it in his
     backpack: she carries the ingredients this way to the device at the end, where they are given up.
     **Decided (the owner agreed the beat outline, 2026-12-09):**
     *The idea under it:* down here Jelly can light the way, **and open one door**, and nothing more. Her chute won't
     open under water, and breath is the Deep Run's (Pillar 4), so for the first time since the landing he is mostly on
     his own, and she is the light on his back (it rhymes with the final level). **No swimming:** he walks the bottom and
     jumps, as on level 3's sea floor, so he can't swim back up the well. The Even Bigger Fish is the only way out.
     **No new skill:** the third skill (and the old voice's third line) stays at the Reef. Level 4 is the area's test:
     crawl, carry, her keys and reading the watchers, all under the new pressure of air.
     **Decided (the owner's, 2026-12-09): it runs east, away from level 3.** Only the well's shaft has to match level 3,
     and it is the same drawing (`makersShaftImg` and `drawShaftRings` in game/kit.js, used by both levels). West of the
     shaft is solid rock; east of level 3's last 76px of plateau the land drops in a cliff (its top never seen) to a low
     shore, so the roof over the grotto is thin again: skylights, beams, and birds at the rims.
     *The fall* (the owner's: like the opening of The Two Towers, Gandalf mid-fall: heroism after a fall): it opens
     mid-fall, in the black, down the shaft; her teal glow lights the walls and the rings rushing past; the plunge into
     the pool at the well's foot; he sinks to the sand, lands crouched, and rises. The grotto fades up round him. The
     well's foot is a dome: the first air.
     **His torch dies here** (the owner's, 2026-12-10): HOMEBOUND's head torch is on as he falls, lighting the shaft
     below him; the water gets into it: it stutters at the plunge and comes back, he sweeps it round as he sinks and
     stands. Standing, he takes his time (the owner's: it adds to the drama of the air): he looks round with it,
     right, then left, then right again, panning slowly; then it flickers (he shakes it), fails, glows an ember and dies
     with a fizz of bubbles, and a beat in her light before he has control. **No torch in HOMEBOUND 2:** the
     only light he carries is Jelly's glow (this pays off in the dark of the Deep Run). The first mound stands well
     east of where he lands (its top kept inside the dome), so the beam has open water to sweep before it dies; and her
     light is centred on her, on his back, not on him: a subtle teal, growing as the torch fails. It is a story point
     (hers, not a lamp), not a practical light: the grotto round him is not that dark.
     *The boulders on the sand* (the hops that slow him while the air runs) are drawn in front: rooted in the sand, a
     lip of sand over their foot, lit on top, a shadow either side (they had looked perched at the back of the floor).
     *The shafts of light* fan from the fissure's mouth and fade in from nothing (no hard line where the rock ends).
     *The bottom:* a broad, low, flooded grotto under the low shore. Shallows by nature: where light falls through the
     roof there is air. Under the skylight the floor rises into a dome where his head is out of the water.
     *The air* (HOMEBOUND's, rebuilt; the owner's answers): **an AIR bar** on screen, top left (it is his suit's, not
     Jelly's health, and a timed thing must be readable to be fair); **25 seconds a breath**; it fills where he stands
     with his head out of the water or in a vent's bubbles, and that place is remembered; **blacking out** at nothing
     ("YOU BLACK OUT..."), waking at the last air he breathed, the world as he left it; **the `o2` chirp** under a quarter,
     faster under a tenth. **Changed:** a stone in his hands when he blacks out goes back to where he took it (its vent,
     or the sand), not where he fell: a failed try starts over clean, and the stone can't be crept forward a blackout at a
     time (level 3's "nothing lost" rule, a stone out of reach goes home). The first time air runs low Jelly reaches a
     tentacle for his helmet, and draws back: she can't, not yet (a hint of breath, never needed). One hint: WHERE THE
     LIGHT FALLS THERE IS AIR.
     **Decided (the owner's): the puzzle is air you can plant.** Two domes in the roof are sealed (no skylight): water to
     their tops. A dead vent sits under each (level 3's carved mouth; woken, it drinks: the dome's water drawn down into it, specks in the water spiralling in, the surface dimpling over it; the owner's, 2026-12-10, was bubbles blowing up), with an empty
     socket; there is one stone. Set the stone in a vent and it drinks: standing over it he breathes (as before; see the note), and its
     dome's water goes down, air left above it (five seconds, watched). **Take the stone out and the air stays**, trapped. The second vent is
     too far from the last natural air to carry the stone on one breath; from the first pocket it is in reach. So: fill
     the first dome, take the stone back out, breathe in the pocket, carry it on. The "oh" is that the air stays when the
     stone goes (level 3's "undo what got me here" in a new form). Take it out too soon and half a dome stays, not enough
     to breathe in: the birds turn away. Put it back and the dome goes on filling: never a trap. From the second vent the
     conch is one breath away; without it, it isn't. Order, west to east: the well's foot, the stone, the skylight's dome
     (a bird at its rim), the first sealed dome, a crack with a bird, the second sealed dome, her door, the crawl, the conch.
     *The watchers:* three birds look down through the cracks (what they did quietly in levels 2 and 3: "follow the
     watchers" pays off). They face the next thing to change: the stone, the first vent (and stay on it while its dome
     fills), the stone again, the second vent, the door, the conch. One looks up bright when a dome fills or the second
     vent breathes; they turn away when the stone comes out of the first vent too soon.
     **Decided (the owner's): one alien door in every level** (DESIGN says her keys in every area; every Shallows level has
     had one, so it is now a rule). Here it stands past the second vent, between the last air and the conch: she opens it
     while he stands breathing. No struggle (level 2 had that). Then the low roof to
     crawl under (he never carries through it), and the hole.
     *The conch:* on a tongue of rock in a hole in the floor (the floor there a thin shelf over a vast dark, seen, never
     reached), in one beam of sun from a crack too narrow to breathe at: the "clear blue pool" folded in, bright conch,
     black beneath. He drops onto the tongue and she flickers: her light goes out, and the beam is the only light. The air
     stops from here (the scene never races the clock).
     *Her* (changed, the owner's, 2026-12-10: she arrives shockingly, after the conch): no sign of her before. Control
     comes back after the flicker and **the player takes the conch** (Down, level 3's verb). He holds it up; a moment's
     quiet. **The big fish darts in under him and stops, looking round in a panic** (turning and turning, quicker and
     quicker; the thing the player feared in level 3, frightened), **then zooms away.** A beat of nothing, empty water,
     the player's "huh?". **Then Jelly's light fades** (the owner's, 2026-12-10): not grey, her own teal going dark
     (`JELLY.dim`), the place sinking into black round him: she knows. A breath of black. **Then she slams up through the rock he stands on**, the jaws round him, the screen shaking,
     and shuts. No warning rumble: the daughter is the only warning. No music: the heartbeat. (Before: her mouth rose
     and waited under him before he took it, which spent the shock; then a rumble and cracking rock, which telegraphed it.)
     **The Even Bigger Fish is the big fish's mother:** the same lumpy brow and down-turned salmon lips, huge, pale from
     the deep, barnacled. Never said; the daughter flees just before she comes. The big fish appears only in that flight.
     Level 3's seed ("something she can swallow") is paid off by the mother: she *can* swallow him, and it is rescue.
     *Out* (the owner's: a different shaft, not back up level 3's well): she swallows him: the dark, her glow (level 3's
     ending again), the heartbeat; then she spits him up **a blowhole on the low shore**, too big for it herself: **she is
     the last spout.** Inside her we see only Jelly (the owner's: keep it), drawn as her bell is in the sky, open wide
     round him in the dark, so the chute after is no surprise; then the whoosh: the blowhole's shaft (the makers' panels
     and rings, as the well's) rushing down past her ever faster, streaks and bubbles, daylight pouring down it, as she
     folds tight, tentacles streaming; a flash, and out (on his back, then open in the sky). *Home:* high over the shore, falling, **Jelly opens** (as on the headland); played, he steers down.
     West of the blowhole a sea stack stands sky-high (the owner's): out of the well there is no going back along the
     empty shore, only on to the mural. The birds following him face the way they hop, and face him when he stops. **Birds, not magnets** (the owner's,
     2026-12-10): each its own temperament (`SH4_FOLLOW`: the first close and quick, the second lagging and dawdling,
     the third hanging back and catching up in rushes); walking, they hop in bursts, their places drifting; stood
     still, each potters (pecks, looks round, wanders a step, flutters up), always by him, never out in front.
     Home: as he lands under her bell she folds back onto his pack at once; she is never on his back and the ground both.
     The birds come down round his feet; she floats off his back, takes the conch, flares, and puts it in his pack.
     **Decided (the owner's): the mural** (the term is locked: *the mural* is the makers' carving that ends each area;
     the landing's is the first of them). **The mural itself is always exactly the landing's** (one drawing, the
     kit's `drawMuralPanel`): the six round a jellyfish. What is ancient is where it stands: here a ruin of theirs on
     the shore, the mural set in their door-stone, in a broken frame (one upright whole with her bands of light, the
     other snapped, its top lying in the grass), the lintel slipped down across it, worn steps, lichen, ivy and thrift. **He walks to it himself, and the birds follow him** (behind him,
     hopping, never in his way: "when he moves they follow", played). He stops at it, Jelly reaches out to it as at the
     landing, the upright's bands and her jellyfish light, then the conch's picture flashes and stays lit yellow, the
     first colour back; the sonar pings. **Then the Reef, next** (the owner's, 2026-12-10): as the sonar's rings fade
     (not waiting for them to go: the beat kept moving), the coral flashes into colour on the mural (white-hot, then orange, a lower note than the conch's), holds, and
     drains back to stone: where she needs to go next. (This replaces the end-of-area screen.)
     **Decided (the owner's, 2026-12-10): the way on, into the Reef.** The mural doesn't end the level: past it the shore
     goes on, the sky clouding over (no rain), the sun veiled, the clouds dark-bellied and heavier still out over the reef (ominous at the end); a reef rises out of the sea ahead (no far reef on the horizon: the owner's): crags of coral rock with sharp spikes (angry, but not dense: open water between the crags), dark red to burnt orange, breaking
     the surface; the water darker there, and fish in it, harmless as before but darker in their own colours. The
     birds stop at the edge of their shore. A few steps past the mural, **a wall rises behind him** (a makers' door, level 2's, in
     the foot of a stone wall taller than any jump): he turns; Jelly reaches back to it, strains (it shudders), drains
     grey and gives up; there is no going back. The birds fly up onto the wall and watch him go (they are the
     Shallows'). As it slams, the Shallows' song cuts dead: only wind and sea from there. **Her colour comes back as
     he walks on**, down **the makers' stair** into the sea (cut stone, a step to each 12 of drop, built, not a sandy slope); as he wades in it starts to fade, he walking on into it, and the area
     ends (the end card: THE SHALLOWS). *Kept quick* (2026-12-10): the area's ending must not lose its pace for the
     Reef's sake, so the wall stands close behind the mural, the sky turns over a short walk, and nothing is held
     after the wall (about 12 seconds from the mural to the end card). The Reef is under the water: its first level opens with the
     surface at the top of the screen and goes deeper; its second climbs him back up to its mural.
     **Decided (the owner's art pass, 2026-12-10): how level 4 looks** (`game/shallows4-art.js`).
     *Her:* the big fish's mother, unmistakably: the same grouper (bulging brow, heavy-lidded eye, thick salmon lips
     turned down at the corners, an underbite with two teeth jutting), grown vast, old and pale (her own colouring,
     kept): barnacles thick on her snout and brow, warts, mottling, old scars, a gill cover, a ragged fin, dorsal
     spines. She rises snout up, the jaws a V opening round him, the gums and teeth inside, her throat black.
     *Under the water nothing looks as it does in the air:* below the turf the rock is re-made, no beds, worn into
     pitted lumps, lit at its top edges, in the sea's colour (darker deeper); over the water, the wet black-green of a
     cave. Weed, not grass: wrack, dulse, sea lettuce, pink coralline at the edges, anemones and starfish on the rock,
     seagrass on the sand, sponges and tube worms on the faces, weed hanging from the roof; kelp swaying (a few stalks
     in front of him, dark). The water has life: marine snow, seeps breathing strings of bubbles, a few small fish in
     the skylight's water, the sealed domes' surfaces seen from beneath.
     *The light is the design, not blocking:* the domes are arched vaults and the cracks are fissures wandering down
     through the rock (lit pale where the sun reaches, ferns and moss, roots hanging in at the lip). From each comes a
     shaft of sun, leaning (the sun is high in the east), in streaks that breathe slowly, motes turning in them, a net
     of caustics wandering on the floor where it lands. The dark fades in down through the ground (no hard line).
     *The blowhole* is the makers' work and matches level 3's well (its shaft, paving, lip and two standing stones, one
     broken: one drawing in the kit, `drawMakersWellMouth`). The sea breathes in its throat: it spouts on a beat, and
     stepping into it throws him up (never a trap).
     *Music:* no song at the bottom; level 3's heartbeat goes on as the level's pulse and races when air runs low.
     Proposed for the sound pass: a muffled echo of the Shallows theme in each dome, drifting down through the crack. At
     the reveal, silence and the heartbeat. When she opens in the sky, the Shallows' own song, bright.
     *What follows:* the Reef. No eggs in this level.
   - **Decided: level 3, the spouts** (rebuilt around moving stones, `game/shallows3.js`). Short and tough: three
     beats, each adding one idea to the last, then the well. Built on one limit: **carrying a stone, Jelly can't
     open the chute.** The water carries the stone, she carries him, and she can't carry both (the third
     question: at the end he carries her, and there is no chute at all). Deeper water: over his head.
     *THE VISTA* (on the shore, before the socket): the view drifts out over the deep to the big fish, awake,
     swimming to and fro over a stone on the sea floor beside the blowhole; little bright fish near the surface. Barnes: "I DON'T LIKE THE LOOK OF
     THIS!"; then the old voice, pale and flickering: "CAN YOU CARRY THE BURDEN?" (its second time, for his second
     skill, carry: the stone, Jelly at the end, and what it will cost him). So she is seen before she can strike, and the stone she swims over is shown.
     *1 THE LIFT:* the bird flies over with the conch, going on ahead. On the shore a stone, and a socket at the
     water's edge; set the stone in it and light runs out along the sea bed to the blowhole, which
     blows. Wade in, spout or no spout, and she comes for him, lunges and gulps him; he's too big to swallow, so
     she spits him out, and sinks to the bottom where she is to get over it. He walks the sea floor past her to
     the spout and it carries him up to a shelf. She won't follow him into the spout. *He learns:* stones in
     sockets make spouts; there's no getting past her but one: let her try, and walk past while she recovers.
     *2 UP WITH IT:* the shelf has a socket and a spout up to a ridge, and no stone. The only other stone is the one
     on the sea floor that the vista showed her swimming over. Carry it while she's hunting and she gulps it
     with him, and spits it out after him (ptoo: it washes home); so let her try for him, and while she recovers
     where she spat him out, take it and ride the spout up holding it. If she spat him out beside the stone, she
     recovers lying on it (try to lift it: one eye opens, a grumble, she stays put): wait for her to swim, and lead
     her away. *He learns:* a spout lifts him while he carries a stone; and her rule, she grabs once and then needs
     a moment, used as a tool: the planting for level 4.
     (Changed from play: she used to sulk while the spout blew and stay in her bed, so setting the first stone
     before wading in left the second stone under her for good, with nothing to tell the player why. Then, from
     the owner: she starts awake, swimming; then she doesn't sleep at all: she gulps him, spits him out because he's
     too big to swallow, and needs a moment to recover. Real predator behaviour, and a reason the player can see.)
     *The little fish:* two shoals near the surface, bright, darting out of his way: life and colour, never a threat.
     *3 THE THROAT* (the tough one): a floor with two stones. A socket beside the throat, a crack in the rock too
     narrow for him, whose thin jet lifts a stone (never him) up to a ledge. On the ledge a second socket, which
     works the big spout from the floor up to the plateau. The two sockets share one pipe: both filled, both
     sputter. The only way up to the ledge is a climb and a glide, which he can't make carrying. *The way:* a
     stone in the throat's socket; drop the other into the throat and it rides up alone; climb and glide to the
     ledge; set it in the ledge's socket (both sputter: the watcher turns away); drop down, take the first stone
     *out*, and the big spout blows. Two "oh"s: send the stone without me; undo what got me here. A player who
     thinks ahead takes it out before gliding and never sees the sputter. The throat is planted without words:
     the first time it blows it spits up a pebble that was lying in its mouth, and he sees it land on the ledge.
     *The second flicker* is on the glide up to the ledge, the one moment he has trusted the stone to the water
     and himself to her: she greys mid-glide, the chute sags, and she holds.
     *THE DOOR:* on the plateau, before the well, an alien door in the foot of a rock arch that runs up to the sky.
     She reaches out and it slides up (the landing's door, now a kit part): her keys, in this level too.
     *4 THE WELL:* beyond it the bird waits with the conch by the well, two more birds standing round it. It drops
     the conch in; it falls away into the dark, no sound of it landing. He steps in after it. **The well is dry and
     deep** (changed: it held water), and too narrow for her bell: she stays wrapped on his back, and he falls, arms
     flung up; in the dark of the shaft she glows teal on his back, and he turns to look over his shoulder at her (as at
     level 2's door); then he falls on, arms up, the dark thickening beneath him. Level 4 begins where the fall ends. Still holding a stone when the bird's
     scene starts, he sets it down to watch: he goes into the well empty-handed. As he sinks the whole screen fades to black, her glow the
     last thing seen, and the music falls away to silence and a heartbeat. No fanfare. The level ends down there. The Shallows go deeper.
     *The music* (the owner's): level 2's song is the Landing's theme with more mystery (a borrowed chord, a far-off pulse, echoes); level 3's
     is the same again, darker (D minor, lower, heavier), until the well.
     *The big fish* is "she", and comes back in level 4, so she has to be memorable: lumpy, grumpy, bright blue,
     twice his height, with a real performance (the lunge, the gulp, the spit, the recovery, the grumble). Drawn at true pixel
     size, built like a grouper: a huge blunt head, a bulging brow, one heavy-lidded eye, thick salmon lips turned
     down hard at the corner, an underbite with two stubby teeth, a warty mottled back, a pale belly. Her faces:
     fed up (half-lidded) as she swims; eye narrowed and mouth open as she comes; the lunge, eye wide and jaw dropped
     in a toothy maw; the gulp, eyes squeezed, cheeks bulging, lips shut round the middle of him, his helmet, back
     and Jelly sticking out; the spit, a flash of white and a stretch as he shoots out; recovering, eyes shut, mouth
     working, coughing bubbles; one eye open for the grumble. **Grumpy, not relentless** (from play: she was too
     hard to get past): he's too big to swallow, so she spits him out, and sinks to the bottom where she is to get
     over it, for about six seconds, ignoring him; a head-shake and a snap of her jaw are the warning. Then she
     swims again. A stone in his hands she gulps too, and spits out after him. (Before: she held him down, shoved
     him, and dozed nine seconds; sleep was a game rule with no reason the player could see.) The level 4 seed:
     she can't swallow him, but something she *can* swallow might keep her busy. No stun: stunning is the sting, the Reef's power (Pillar 4). The Reef can pay this off: now he could
     sting her, and chooses not to.
     *Watchers:* one per beat, each facing the next thing to change, turning away from a mistake.
     **Decided:** no restart point between the beats (the level is short).
     (Replaced: the blockout's ring of three lids, the pool under a roof, and the shoals' part in the puzzle.)
   - **Rethinking level 3** (after playing the blockout). Kept: the spouts; stones that work them; the big fish
     as an idea (its art redone at true pixel size, with detail and a grumpy performance: done). Changing: the shoals
     become decoration only (life and colour; the big fish is the one thing in the water that bothers him); the
     water needs depth (underwater parallax: far rock in haze, kelp, light shafts, caustics, colour by depth,
     drifting specks, the surface from below); and it must be a short, *tough* puzzle that makes players think.
     **Decided: he moves the stones.** The landing lit fixed stones, the stacks pressed them; level 3 carries
     them. He learns he can pick things up, which pays off when he carries Jelly at the end. Stones in the right
     places get the right response; in the wrong places a negative one, never a punishment. Tried first on the
     old test area's STONES stations (now a test fixture, `tests/fixtures/testarea.js`): Down lifts and sets down (on a touch screen, a tap each; the toggle
     lets go after); he holds it in both hands at his chest; carrying he walks a tenth slower (whatever the
     level's pace), jumps lower, and
     Jelly can't open the chute (too weak to hold both); spouts lift him carrying, and a stone dropped in a
     spout rides up alone; a stone in a socket works its spout; sockets on one pipe sputter if two are filled
     (the "no": coughing spray, rattling stones, a low note, a watcher turning away); nothing is lost (a stone
     out of reach washes home; one set down over an edge topples off it).
     **Decided: no traps, in this level and the whole game** (stones included).
     **Decided: the well** gets a better look and three birds standing round it (in level 4 they watch from the cracks over the grotto). It
     is dry (changed: it had water): he falls down it, off screen, to end the level. **Decided (changed):** no flicker at the
     well: her next is kept for level 4. (Tried: she opened, greyed and faltered as he dropped in.)
   - **Decided: passwords** (five letters, as HOMEBOUND): the landing BEACH, the stacks WATCH, level 3
     SPOUT, level 4 CONCH. Each hints at its level without giving it away. Progress saves anyway; passwords
     are for charm and sharing. **Test play** (the owner's, 2026-12-10; behind
     a password since 2026-12-16, Decided): the password **TESTP** opens the level select with every level open;
     playing from it unlocks nothing, so the passwords still work as they will. It stays in the finished game, for the
     owner's playtesting after release, but nothing shows it: no T key, no TEST PLAY box on the title, and TESTP is on
     no passwords list. (It was T on the title and a TEST PLAY box, while the game was made.)
   - **Decided: what the creatures are.** The planet was made to support Jelly's kind. Something has gone
     wrong (it is why she is sick), and its creatures are guiding Barnes to the answer. They can't tell him
     (language, species, something stranger), so they show him and lead him: part guide, part trickster. The
     bird in the landing showed him what to do; in level 2 a bird takes the conch and asks him to trust it
     and follow, and he does. Level 4 pays this off. The feeling under every HOMEBOUND game: the universe is
     working with Barnes, helping him, even though he mostly doesn't realise it. Not everything is friendly
     (the crabs in game 1). This support grows as the game goes on (as the giant robot did in game 1); the
     birds are only the first hint.
   - **Decided: the watchers.** In every level from here, something watches him: the planet, looking on.
     In the Shallows, the Jelly-coloured birds (three in level 2), perched on far rock, turning to follow
     him. They never startle him. They don't help directly either: they show and lead (see above), and
     he has to read them. The player should notice them, and in level 4 they become
     part of the puzzle. Other areas have their own watchers.
   - **Decided: what level 4 asks of them.** Whatever the watchers do in level 4 has to be something they
     have been doing quietly in levels 2 and 3, so the player can read it: **they face the next thing to
     change, and turn away from a mistake.** Level 3 plants it (a watcher in each beat).

**What's in it**
- **Decided: the pillars and the water.** He can jump up to the first pillar and along the rest, or
  wade through the water, which is slower and full of fish. The high route is safe, the low route is
  not: the player learns to read a level without being told.
- **Decided: the chute.** The pillars grow taller and further apart as the area goes on. Early gaps can
  be jumped; later ones can only be crossed by gliding from a tall pillar to a far one, over the fish.
  The chute is learned as freedom. Tall pillars still obey the no-traps rule: a fall between them must
  leave a way back up (a low pillar or a floating slab nearby).
- **Decided: the reunion.** The first big drop is the moment Jelly unfurls from his back for the first time
  in this game: hello again, in the language of play.
- **Decided: the shoal.** Small shoals of bright, friendly-looking fish buzz around him and get in the way.
  They do no harm: they only push him back. **Decided:** they only come at him from in front; once he's
  past a shoal it lets him go (annoying, not relentless).
- **Decided: why hide from harmless fish.** A shoal that finds him shoves him back, off a pillar into
  the water or back along the route, so the cost is lost progress, never health. Crouched in weed or
  behind a rock, they pass him by. That gives hiding a reason without making the Shallows threatening.
- **Decided: the fish come for her.** The shoals are drawn to Jelly's glow, which is why they crowd him.
  As she greys over the game, they stop coming. A player who returns to the Shallows late on finds the
  fish ignore him (Pillar 1).
- **Decided: crawling.** Low gaps under rocks that he crawls through. The crawl at the very end of the
  game rhymes with it (Pillar 7).
- **Decided: the ingredient.** A shell, like a conch.
- **Proposed:** it lies in the shallow pool of clear, bright blue water first imagined for the flower,
  at the very end of the area.

**How the landing sets up the ingredients (Decided).** Told in play and pictures, never words (Jelly
doesn't speak; Pillar 1):
- At the end of the landing is the first alien door. Jelly opens it with a tentacle: the player's first
  sight of her keys.
- Inside is a small chamber with an ancient mural: a jellyfish at its centre, surrounded by six natural
  things, the ingredients. One of the six is cracked away and can't be made out.
- Jelly reaches towards the mural, and it lights in her colours. The ingredients flash one by one, each
  in its own colour (no two alike), then all drain to colourless: none has been found yet. Barnes's
  sonar pings (the ping that ends every area's mural).
- The cracked sixth picture is the final area, the one thing the carving doesn't show (section 5).
- It also plants the game's deepest question without a word: who carved this, and why does it know her?
  (The same builders as the Lost City and the final building, perhaps; open question 5.)

### The Reef (area 2)
- **Decided (the owner's, 2026-12-11, later the same day): the Reef is two levels.** Level 1, the crags (built:
  `game/reef1.js`), ends with the current carrying them out east. **Level 2** is where the coral is found, the way
  made up to the surface, and the Reef's mural (the mural has to be in the Reef). Being designed by the owner (the
  levels, below). Then the Deep Run. (Earlier the same day: one level, the crags alone, straight into the Deep Run;
  and before that, four levels: the crags, the thorns, the dark, the coral.)
- **Decided (the owner's, 2026-12-11): the coral in the world is the mural's coral,** "identifiably the same thing,
  otherwise the whole mural concept falls apart": one drawing (`MURAL_CORAL`, `game/mural.js`), carved on the mural
  at its size and drawn in the world at twice it (`drawCoral`), in the mural's orange, its tips lit, inked round.
  The same rule should hold for every ingredient (Proposed: the conch already differs, 11 by 9 in the world).
  (Settled since, 2026-12-11: the Deep Run follows the Reef (one road, section 4); Barnes's Reef skill is pushing,
  not swimming (below); the passwords SWELL and CORAL, proposed.)
- **Decided (the owner's, 2026-12-11): the Reef's egg** is in the big fish's water, to give that stretch a purpose:
  a crawl space under the view crag's foot, on her side, its roof 20px over the bed (on hands and knees, against the
  tide, about four seconds in), dark, the egg glowing faintly at its back. Her water now runs to its mouth.
- **Decided (the owner's, 2026-12-10):** after the Shallows, always (his training escalating); the Shallows' last
  level walks him into it. Two levels (changed, the owner's, 2026-12-11; it was four): the Crags, down into the
  reef from the surface, and a second that climbs him back up to the mural. At its end, the mural: the conch lit, the
  coral flashes in and stays, then the kelp flashes (the Deep Run next), and the way on walks him into it.
  (Changed, 2026-12-11: the next three had flashed together.)
- **Power:** sting (new). **Requires:** chute, sting.
- **Role:** danger arrives. Creatures that threaten him; she protects him.
- **Decided:** the sting costs her colour, in looks only (section 6), so the Reef is where the player first
  learns to spare her.
- **Proposed:** crouching and hiding, first learned in the Shallows, become a way to spare her here: a
  player can slip past a threat instead of letting her sting it. In the final level hiding is the only
  way, and it already means care (Pillar 7).
- **Decided:** the ingredient is coral: bright and sharp.
- **Open:** the creatures. (Proposed, below, one new kind per level, each with a tell.)

**Levels (Decided, the owner's, 2026-12-11): two, down and back up.** (Changed: it was four, going down: the
crags, the thorns, the dark, the coral.) The level design is the owner's, worked out in its own discussion; this
records the shape only.
1. **The crags** (built, almost complete; below). The surface in view at the top of the screen; the tide; Jelly's
   protection begins (the sting, first seen here). It ends with the makers' current carrying him and
   Jelly back east, off the screen, into level 2 (beat 9, below).
2. **The second level** (name: Open). It begins, to the player's surprise, in a dry room, in the dark, where the
   coral is found; then he pushes his way up and out to the mural (the conch lit, the coral in, the kelp flashing:
   the Deep Run next), and the land tips him into it (the owner's design, below).

(An earlier outline for level 2, proposed in another discussion the same day, set them down in the coral's chamber
wholly under the water and flashed the next three together. Superseded: level 2 begins in a dry room, and the mural
flashes one next. The coral's chamber, its vent and the coral, built and taken out of the crags, are there to use.)

**Open (with the two levels):** the proposal that the sting becomes
something he *uses* (a stung creature flees one way, so he chooses where to let it strike), which was level 2's.

**Decided (changed, the owner's, 2026-12-11): Barnes's Reef skill is pushing.** He learns to push things; how
becomes clear with level 2, which the owner is designing now. It is still the opposite of standing still (the
final level asks him to crawl and carry and never stop), and it sits beside the Shallows' crawl and carry as a thing
his own body does, not hers. (Before: swimming, through a tight gap or two, with her waiting ahead, and the proposed
old voice line "YOU WILL HAVE TO RISE WITHOUT HER"; before that, "keeping still", turned down. Swimming is no longer
planned anywhere.) Where: the narrow passage after the stair (the owner's level 2, below), and the old voice's third line
there, as he first pushes: "HAVE YOU GOT THE STRENGTH?"
The Deep Run (the owner's, 2026-12-10) is to be a single, supremely fast, slip-and-slide vertical chase.

**Level 2 (Decided, the owner's, 2026-12-11).** (It replaces the outline proposed earlier the same day: the diving
bell, four locks, a holder; superseded.) The coral comes first, in the dark; then pushing; then one big puzzle room;
then the daylight and the mural; then the fall into the Deep Run.
1. *The dark room.* A single room, almost black: the walls barely made out, dusty, old and run down. A flat puddle
   of water on its left. **No music, the whole time:** only distant dripping water, echoing. Creepy. After three beats
   Barnes and Jelly crawl out of the puddle, with great difficulty (the current brought them; the level opens from
   black, so the Crags' current stays the Crags' own). Jelly is glowing teal. Then she flickers grey for a beat, long
   enough for a player to see something's wrong: the glow the wrong colour, dull. **Then her light goes out.**
2. *The coral.* The black is punctured by an orange light. The circle of colour animates into the shape of the
   coral (the mural's coral: `MURAL_CORAL`, `drawCoral`). An orb of teal light joins the orange as Jelly comes
   round. She stretches for the coral, glows and shivers with success (as with the conch) and puts it in his
   backpack.
3. *The door and the stair.* Then the level truly begins. An ancient door opens; grey daylight shows a makers' stair
   going up, east. The player can run up it.
4. *The first push.* A narrow passage; a little way in, a square of old crag-coloured stone blocks it. Frustrated,
   Barnes leans in and pushes against it; after half a beat it gives way and moves. The player pushes it as far
   right as it goes, and comes out into another big dry room.
5. *The puzzle room* (the true puzzle). A mixture of pushing blocks, finding ways to gain height, and collecting a
   glowing stone and setting it on the right action pad. **The pad looks just like a spout's socket, but it isn't:**
   it opens a door on the upper left. He has to work out how to get up there (the logic: Open, below).
6. *Out, and the mural.* Through the upper door, out into the daylight. Still grey, as it was when he went into the
   reef, but there is hope here: sunlight breaking through the clouds. The mural stands there. They approach; the
   coral lights up for good; the Deep Run's kelp flashes for a moment, then goes dark.
7. *The leap* (the owner's, 2026-12-12, replacing the fall: "more of an intentional leap than a fall. They go in with
   purpose"). Once Barnes is out on the crown, the way back down seals shut behind him. After the mural a flock of
   teal watcher birds swoops in and entices him east; together they head along the reef's back to a cliff top. Jelly
   peels off his backpack and entices him forward, as she did in the Landing; he jumps (the player's, all of it up to
   here), and rather than make a parachute she wraps round his helmet, and they drop a great height, the cliff
   speeding past, and into the dark water like a gannet. (Was: the land tilts, they are tossed down a slope into
   black water, her glow fading teal to black.)

**Decided (the owner's, 2026-12-11: "I agree with everything"):** he walks to the coral in the dark himself (the
orange light the first thing to head for); Jelly opens the ancient door (her keys, one door in every level); no
sting asked in this level (she has only just come round: the rule of one sting a level bends here, on purpose); one
egg, in the puzzle room, off the way; the puzzle room's logic as proposed below; the sonar's ping kept at the mural;
on dry stone, his own walk and run. **The old voice comes at the push** (the owner's words), as he first leans into
the block: **"HAVE YOU GOT THE STRENGTH?"** (its third time, for his third skill). **The ending** (superseded 2026-12-12 by the leap, above): her glow was to be swallowed by the water.
**Built (2026-12-12), the leap:** the seal, a makers' slab rising in the ramp's mouth as he steps out (he turns at the
sound); the mural as before; then seven watchers swoop in from the west over his head and wait on the ridge's rocks, a
hop further east each time he comes near; the ridge runs over the rooms to the cliff top, crags on it as the Crags'
(tiered stacks, each tier a jump: one to climb over, a dip, a tall one, a low one, and the cliff's own, sheer to the sea). There the
birds dive off first, one by one, folded, head first; Jelly peels off his pack and waits over the drop, beckoning (no
chute: she's off him). His jump is his. She swoops in and seals over his helmet, her tentacles streaming back along
him; over the top of the jump he tips head down, arms back (a gannet), and they drop: the cliff (painted on far below
the level's foot) runs past, the horizon held at his eye, the sea rising to meet it; in with a narrow splash, two of
the birds just ahead of them. Under, their line held straight down, the bubbles after them, her light round his
helmet the brightest thing, thrown on ahead, steady teal (not swallowed: this is her breath, the Deep Run's power,
given here); then black, her light last. **This moves breath's first showing to the Reef's end** (section 6 says the
Deep Run; the Deep Run relies on it: changed 2026-12-12, breath is her gift, not a skill to teach, below). **Open:** the level's name; the music (to be heard); whether the dive should
hold a beat longer under the water before the end card.
**Built (2026-12-12), the makers' lift (the owner's choice, replacing the way round):** the first shelf is two blocks
high; a third block waits on the room's floor. At the lip's end, between it and the shelf's foot, a plate of her doors'
stone on rails cut in the back wall: it rests on the room's floor. The first push teaches it: the passage's block tips
off the lip onto the plate, it hums (a block's weight on it, him not leaning on it), and it rises with the block to the
lip, his glyph breathing on it; pushed on, off its far edge the block falls to the shelf's foot, one high, not enough.
The empty lift takes him down and stays. Then the room's block onto the plate (it stops against the first), he steps on
with it, up they go, and off the edge it lands on the first: two high. Up top, with a block on it, the lift waits, goes
down, comes up again (so from the floor he can always get on); empty, it goes down and stays. It waits for anything
under it, and for him if he'd be pinned under the door's ledge. A stop on its west edge: a block on it up top can't be
pushed into the passage (he'd be stuck east of it). The lip's roof (the door's ledge, carried on over the plate) still
stops a jump to the shelf. A block lost against the room's west wall rises on the floor under the lip. The other order
works too (the room's block under the raised lift to the foot first, then the lift brings the passage's down for him
to push along and ride up). *How it looks* (the owner's: it must sell the idea, as an early echo of the lost city): the well's own shaft sunk in the back wall, rings of light in it; two standing stones framing it (the well mouth's pylons, grown into posts); the plate rimmed in the spouts' pale stone, her glyph in it; it rides a braided column of her light from a socket in the floor. As it hums, the rings and the posts' bands light from the floor up; asleep, they glow faintly, so it can be found in the dark. *The blocks* (the owner's: they read as stone or wood) are the makers' too, drawn as theirs (`drawMakersBlock`, shared, for the lost city): her doors' dark stone, a cap and plinth of the spouts' pale stone, a teal inlay, her glyph on a plaque, parted at its waist (the owner's: kin to the stones' and doors', but not the same; `MAKERS_GLYPH_PARTED`), breathing; brighter leant on and riding the lift. *Seeds only* (the owner's): the lift's technology and a puzzle built on it come back after
the Deep Run. *Why not the way round* (the crawl, shaft and grate, built and taken out the same day): pushing the
room's block into the west wall to have it rise on the lip was a lesson never taught, and its rising made no sense.
**Decided (proposed, agreed): the puzzle room.** The pad is set in the floor at the room's right; the glowing stone up on a high ledge
above it, out of a jump's reach. Blocks (crag-coloured, as the first) make the steps up to it, pushed into place
(never pulled, so the order matters; a block pushed where it can't come back sinks into the floor and rises at its
home: nothing lost). Carrying the stone he can't open the chute (the Shallows' rule), so he climbs down with it and
sets it on the pad. No spout: instead the camera goes to the upper left and the door grinds open (the Shallows'
seesaw's camera trip), high over the way he came in, nothing under it. The way there is back up where the stone lay,
and from there, the chute (the room is dry: her bell works in air), gliding left to the door. The "oh": it looks like a
spout's socket and isn't; the way up is the way he came for the stone. (Alternatives, if it's too slight: the block
he pushed in through the passage is the last step, so where he left it matters; or the pad lowers the ledge's blocks
when the stone goes on.)

**Decided (the owner's, 2026-12-10):**
- *Breath:* level 4's helmet air, moved into the kit (`newAir`), each level saying where its air is: the crag tops
  that break the surface in level 1; air trapped in vaults inside the reef, and the vents, after. The Reef makes the
  player want breath, so the Deep Run comes as a release. Her tentacle touches his helmet glass this time (it
  trembled short of it in the Shallows) before she draws back. Each Reef level sets its own pace, so wading's
  halving doesn't make the Reef a slog (level 1: about 0.7 of a walk).
- *The sting:* her reflex, not a button. When a creature commits to a strike her tentacles whip out from his pack,
  white-hot at their tips, sparks and a crackle, and meet it short of him (22px for a lancer: the lash must be
  seen); it jolts and flees. Nothing dies; he never fights; he is never harmed (open question 11, now settled: failure costs ground, never life; here running out of
  air is the only way to fail). One sting asked for in each level (a creature across the only way on); every
  other can be spared. The first sting in a level is a beat: the lash held, and he turns to look back at her.
- *Its cost, in looks:* her greyest yet, the colour coming back from her bell down over about four seconds;
  stings close together stack (grey for longer). No score for sparing her.
- *Music:* no split of `game/audio.js` (it would gain nothing until another game wants the synthesiser).
  HOMEBOUND's unused songs and their sounds deleted; the Reef's songs added in place, one per level.

**Proposed (not yet put to the owner):**
- *The chute:* never under water, anywhere in the game. Required where there is air: crag top to crag top in level
  1; inside the reef's air vaults after (a vent draining a flooded vault leaves space to glide across).
- *Where her glow is the light* (the dark after the pit, in level 2), a sting dims the reef round him for a moment, never hiding
  anything needed.
- *Creatures:* lancers (built, level 1: hang still, curl into an S with a rising tick, dart along their gaze), rays
  overhead (a shadow sweeping the sand), holders (heads in coral holes, mouths working, then a strike). The big
  fish, strayed to the reef's edge in level 1 (built): let her lunge and Jelly stings her; hide in the weed and she
  grumbles past.
- *Passwords:* SWELL (level 1, in) and CORAL (level 2). (THORN and SWIMS went with the four-level plan.)

**Level 1, the crags, rebuilt (2026-12-11; `game/reef1.js`, its look `game/reef1-art.js`).** The owner's notes on
the first build: no danger (bar the fish and Jelly's protection, which stay); the tide should play with him more; no
walking on by himself at the start; a vista that implied a threat it never showed; no puzzles; build on the
Shallows' mechanics, don't repeat them. Rebuilt round two ideas: **the tide as a creature with places** (a race in
the trough, fierce surges in the drifters' run, the nest's water, running west to the vent like the rest) and **the Shallows' stones,
changed by it** (carried, a stone anchors him; set down where the water runs, it rolls with it, and drops into an
empty socket it rolls over). It opens from black, at the foot of the makers' stair, and it is his to walk.
1. *The first crag:* a real climb to a top far above the water, his first breath. (The hint: THE CRAGS REACH THE AIR.)
2. *The trough:* the bed drops, and through the trough the water races west faster than he walks (pale streaks, the
   kelp streaming): he can't get far in. A stone lies at its mouth: carrying it he's anchored (the tide doesn't
   move him; his pace a tenth slower, as ever with a stone) and walks through. In the lee a socket; seated, its
   spout blows up the sheer crag past it, the only way on. A stone set down in the race rolls back to the mouth.
3. *The guard's crag:* the tunnel and its guard, as before: the one sting asked. Her jolt knocks him back a step
   (about 13px, the owner's: "not too far. This is still early in the game").
4. *The tall crag and the big fish's water,* as before: let her lunge and Jelly stings her; crouch in the weed.
5. *The view,* moved to the last tall crag (from the first, the nest is the whole level away): the camera goes out
   to the nest by the door and down to the bed: the three lancers, the socket waiting among them, her door.
   His: "THERE'S SOMETHING IN THE WATER." The ancient voice: "MIND YOU DON'T FALL!" (the owner's words). It shows
   where to go, not how (the stone, up on the arch, is out of the shot). The focus pulled hard (below); the vent's
   mouth, its socket and her door drawn sharp over it (the owner's: the spout's base must read as clearly as the
   socket and the door).
6. *The drifters:* two lancers in a run of fierce surge, facing him, and a low rock to hide behind (it's in their
   line; on it he's above it). Each surge sweeps them west off their places, tumbling and blind; they swim home
   slowly, blind. Leave the rock as the surge comes (the kelp's lean and the roar are the cue) and he follows them
   through to the next crag unseen; leave in the calm and they see him.
7. *The nest, come at from behind (the owner's, playtesting: "How can the tide pull in the opposite direction
   for that final nest? It really shouldn't... perhaps he climbs up and over the nest").* Past the breath crag, the
   nest crag: a stepped climb to the top, and from it an arch of rock runs out east over the nest, high in the air.
   Under the nest crag her door, in its makers' frame, facing east; the socket (the vent) just east of it. The
   nest is empty (its lancers come at the end, beat 8). The water runs west here as everywhere
   (it rolls stones; it barely moves him). He can't reach the nest from the west: he climbs up and over. On the
   arch, dry, at its far end, lies a stone, and nothing up there to put it in ("no obvious place to be used").
   **No way down off the arch** (the owner's, after playtesting: "let's not give Barnes a way down"). A crack runs
   through it east of the nest, wider than the stone, narrower than him: he walks over it on his way to the stone.
   Set down by the crack, the stone slides in and falls through into the water, and the tide rolls it west into
   the vent; its spout bursts up into the arch's
   underside, and the slab over it, cracked (three hairlines, the tell), shudders and breaks out: chunks tumble into
   the water and settle on the bed as rubble. The hole is his way down; he drops through by
   the vent and walks to her door, and she opens it from this side. The spout falls back the moment the slab
   breaks (the owner's: "break the stone platform and then retreat straight away. Dropping down that gap is obvious
   to the player then"): about half a second up into the arch, half a second to die. No hint (the owner's: THE
   WATER RUNS TO THEM made it "too obvious"); the crack is the clue. The view shows the vent and her door, not
   the arch: where, not how. The stone is the only way down. (Before: the nest
   was met from the west, with the water past a sluice running east to it; then from behind, by a gap in the arch
   and ledges, with a hint.)
8. *The shoal (the owner's: "use the lancers as a way to finish off this level, there's no going back from
   here"; then: "Jelly should fail to open the door at first (she goes grey), forcing Barnes to confront the
   shoal. Then, Jelly gets her colour back, as Barnes' air is almost out, she opens the door and whoosh, out they
   go!").* At her door she reaches, and it throws her off: the lock flares red, her tentacle is flung back, and she
   goes grey. It stays shut. A roar, and a shoal of lancers (seven) streams in from the east to places across the
   nest, at every height, and comes for him as lancers do: the coil is the tell, and he dodges (jump the low ones,
   stay down under the high), his hands his own. Grey, she can't sting, so each that gets through shoves him and
   costs air. Her colour is the clock: it seeps back over nine seconds while his air runs down, untouched, to
   about a fifth. Too many hits (about five) and he blacks out before she's back; he wakes at her door, still
   shut, and it begins again. **The air seep** (the owner's, playtesting: "it's too easy to black out"): at the
   pool's far end, by the last wall, a crack in the bed streams bubbles to the surface; standing in them he
   breathes (slower than at the surface: 0.3 to about 0.7 in two seconds). The shoal's last lancer hangs by it, so
   holding it is part of the fight, not a way out of it. The clue by her door, subtle: a hairline seam along the
   bed runs from near the door to the seep, and now and then a single bubble escapes it, rarely by the door, more
   often towards the seep. (The stone's vent by the door is the makers'; the seep is the sea's.) Whole again, she reaches across to the door, it slides up, and the sea rushes in
   through it: he is swept through (his hands off it now), the shoal scattering, down the low passage behind it,
   which steps down west under the nest crag's foot into a tunnel under the bed, and on into the coral's chamber
   (beat 9). (Before: she opened the door and the shoal
   simply drove him through, a scene the player watched; too like the end of the Shallows' level 4, a shock
   played out on him. Now it's a fight, then a rescue. Before that: three lancers guarded the nest and the vent's
   burst scattered them for good: "the lancer threat is totally nullified".)
9. *The current (the owner's, 2026-12-11: "Rather than have the floor collapse entirely, let's have Barnes and Jelly
   get pushed through the door (as they currently do), fall down a fraction, then get pushed by water in the wrong
   direction (eastward) and off screen, into the next Reef level... The water that pushes them has to feel different,
   this isn't the tide at work, this is something actively forcing them along. The world helping them out. Doesn't
   need to have a creature behind it, but it needs to feel purposeful. Different to the grey water of the Crags").*
   Behind the door the passage's floor drops a little (about one and a half of him) into a channel under the bed,
   hidden till the door opens (the bed's own ground is laid over it). The rush lets him go over the drop; he lands;
   a beat, held; then the other water comes from behind them, from the west: clear and blue, not grey, running in
   tight lanes of light, its front sweeping past him, motes riding it, a bright core round him, a higher rush than
   the tide's roar and a hum; Jelly brightens as it takes them. It carries them back east, the wrong way, under the
   nest, under the last wall, and off the edge of the screen, his limbs trailing (not walking), his air off (the owner's: "Is it possible for Barnes to suffocate whilst whooshing through the door and or pipe? I
   don't want him to"): from the moment she is whole and reaches for the door his air is switched off, the bar fading
   out, the heartbeat calm; no blackout, no waking back at the door, from there to the end; the
   dark closing as they go: the next Reef level, about two and a half seconds of the current. **The pipe** (the owner's: "We also need that intentionality on the final push of water. Let's make it an actual
   alien pipe, using imagery (or rather variations of imagery) from the spouts and the doors. Teal colouring threaded
   throughout. The head of the water needs to be a bit foamy, and bubbly"): the channel is the makers' conduit. Its
   walls the dark stone of her doors, in panels; a teal inlay along its roof and floor; collars every 32px of the
   spouts' pale cut stone with a lit band; her glyph (the doors' own, as on her lintel) on a plaque of that pale stone
   on every third panel. It is old (the owner's: "older please, the rest of the technology is beaten up and aged, that's
   intentional"): its stone chipped, stains weeping from its roof, cracks, silt drifted along its floor with dead weed,
   stretches of its inlay dead and one flickering, one collar broken and dark, one plaque split and dead, its mouth chipped,
   cracked and stained. It is there all along, under the bed, choked to its roof with grey silt, only its collars and
   the dead line of its inlay showing (the owner's: it "magically appears on screen once Jelly successfully opens the
   door. That feels a bit glitchy"): when the sea rushes in through her door and down the drop, the water scours it
   out, west to east, the silt slumping and drawn away east in a murk of grains, the whole length clear before the
   current comes. At its west end, where he drops in, a
   spout's carved mouth turned on its side, her glyph either side of the hole. Asleep it is dim; it wakes (the mouth
   lights, bubbles seep from it, a pulse runs east along every band, the way the water goes), and the water bursts
   from the mouth: a churning head of foam, bubbles tumbling behind it and spat out ahead, that engulfs him and then
   runs just ahead of him all the way out; behind it the clear blue body, its lanes of light, and two teal strands of
   her light braided through it, as in a spout's core. (Before, the same
   day: the coral's chamber, the coral taken in calm and the whole floor giving way, the glow alone for two
   heartbeats. Built, then moved on: the chamber, the vent and the coral belong to level 2 now.)
**The music (the owner's: "I like the sombre nature of it, but can it be slightly creepier? Lets say 25% more
atmospheric... The thing that needs to come across is the constricted air part... it's murky, grey. It's the only one
where the water is this way. After here things get inkier, but not muckier").** The same song (B minor, the C over B),
slower (70 from 76) and sparser, heard through grey water: a lowpass over it all that closes as his air runs down, the
world narrowing. His breath in the helmet every two bars, close and muffled; with half his air gone, every bar, quicker
and nearer; the heartbeat still racing when it runs low. The tune on a muted voice, its ghost a shade flat, so it never sits right; now
and then the tritone (F under B) groaning far below; once in a long while a cold three-note figure far off (B, F, B).
The murk is this level's alone: later levels go inkier, not muddier.
**The lancers strike from either side (the owner's, playtesting: "the threat goes up").** Behind one, nearer than
along its gaze (0.6 of its range), it turns about, end-on and round (the turn its tell: a third of a second), then
coils and darts as ever.
**The lancers' look (the owner's: first "too pixelated", then, painted at three times the game's resolution, "a
little too good, the pixels are smaller than anything else around").** Hand-placed at the game's own pixel, the
detail kept where it counts: the body seven pixels deep through its middle, an ink outline, the back catching the
light, a dark scaled back, the rust stripe (burning orange as it coils), a silver flank, a pale belly; a jutting jaw,
a red eye with dark behind it, a gill mark; a raked dorsal fin, a small second, a pelvic fin, a forked tail; greyed
when stung. Drawn in slices a pixel wide, moved by the same animation as before. One that misses swims home nose first (it had glided home backwards: "it simply followed me,
motionless"), then hangs facing where he was, and comes again; with nothing there it turns back to its watch after
two seconds. Passing one is now a matter of getting clear of its line (above it, out of its reach), not just past it.
The tide elsewhere as before (a surge every five seconds, stronger in the first stretch). 25 seconds of air a
breath; five crags break the surface. About 3000px. Every way on is checked by `tests/reach.js` (the sheer crag only
by its spout; the nest crag and the arch only once the trough's socket blows; below the arch and past the door only once the vent has broken the slab out) and played with key presses by `tests/crags.js`.

**Proposed (not yet put to the owner): her sting tires her, in this level.** Real danger needed a cost; the sting
as Decided above has none (she's always ready). Here, after a sting she can't sting again until her colour is half
back (about two and a half seconds; `L.stingRest`), and a lancer that darts at him then gets through: it costs him
0.2 of his air (was 0.3) and shoves him back (the kit's shove, about 50px). He still isn't hurt, and running out of air is still
the only way to fail (open question 11), but this bends "he is never harmed". (The nest could be forced this way; now it can't: see the nest above.) So a nest can be forced (she stings
the first, the second gets through), at the cost of air; the stone is the clean way. To be agreed.

**The view's focus (the owner's: "really, really push the depth of field... the lancers pop out as in focus").**
The vista pulls focus a little in front of the reef (-0.12) and softens everything off it six times more than the
level's own (a vista's `boost`, `engine/depth.js`): the far reef melts, the near crags and the marine snow swell
into blurs, and the reef itself goes a little soft. The far reef has lights in it (anemones, `reefLights` in
`game/reef-art.js`): small and faint in play, under the view they swell into soft discs (bokeh), the thing that
makes a blur read as a lens. Over it all a veil of the water's dark, and the nest drawn again on top, sharp, its
lancers' stripes glowing. It is selective focus, not a true focal plane: the lancers stand in the reef's own
plane, so they're picked out, not optically separated. The vista's eye is now kept on screen when a spot is near
the top of a level (the view's crag top is above the camera).

**Depth (Decided, the owner's, 2026-12-10):** every layer drawn has a depth; what is off the focus is softened and
hazed for it (`engine/depth.js`). Him always sharp. Focus can be pulled for a story beat or a view. Proposed for
its use: the first sting's beat (the world soft behind him and her); the Deep Run (a narrow focus for speed); in the
final level, as she fails, the world narrowing round them.

**Depth, baked (Decided, the owner's, 2026-12-11): as efficient as it can be.** A still backdrop picture (a stack, a
cloud, a strip of crags) is softened and hazed once, when the level starts, and the copy kept; while the focus is the
level's own nothing is softened each frame, so depth costs about what no depth does. Only a moving focus (the Crags'
vista) or something that moves in itself (the kelp under the Shallows' water, in a pass the size of the kelp) is drawn
live. Done once, the blur is a true one, and each row of the backdrop has its own depth, from its pace (what slides
slower looks further off). Stacks and far crags fade into sea mist at their feet.

**The Shallows' depth (Decided, the owner's, 2026-12-11).** All four Shallows levels use the depth mechanic: the
far stacks and clouds soft and paled by the air between (aerial perspective), the near stacks less so, the water's
ridges soft; his plane sharp. *A near layer (grass, rocks, kelp in front of him) was tried and taken out:* pinned to
the world they still read as pasted in, floating; nothing of the scene grew them. If a foreground comes back, it is
made with the level's ground, not placed on it.

**Stones and sockets read on a phone (Decided, the owner's, 2026-12-11).** Her glyph on a stone he carries is always
lit, teal, breathing, with a soft glow; carried, brighter; seated in a socket that blows, brightest. A socket is a
carved cradle with a lit post at each end; while it's empty, the outline of a stone hangs over it in her light with
motes rising (stronger while he carries one): here it goes. In the grotto's dark they show through it.

**The title screen (Decided, the owner's, 2026-12-12): HOMEBOUND's, the Amiga way, made the sequel's.** The
original's chrome logo, copper bars, glint and sine scroller, kept as a family resemblance: HOMEBOUND in chrome, sky
above and (the sequel's own) Jelly's teal sea below, and a big 2 beside it in the original's sunset and earth. The
bars in Jelly's teal, the deep's blue and the sunset. Behind it the Shallows' sea, drifting, darkened. Barnes hangs
from her bell in the middle of the screen, under the subtitle, swaying slowly as she drifts: the two of them the
screen's centrepiece. Under the logo the subtitle THIS TIME, HE CARRIES HER (Decided, the owner's, 2026-12-16; it
was the working title, *The Call of the Ocean*): the game's heart, under the picture of her carrying him. The scroller
tells the premise and the keys; it stays quiet on what's ahead (pillar 1: nothing given away). Its words (Decided,
2026-12-16): BARNES IS BACK. THIS TIME HE CAME DOWN ON PURPOSE, ON A WORLD OF WATER... then the controls, the
touch screen's or the keyboard's (the keyboard's say ESC TO PAUSE, not P: P on the title opens the password screen).

**The menus and the cards (Decided, the owner's, 2026-12-16, from the quality pass).**
- **One heading for every menu:** its name large, in the title's copper bars (SELECT LEVEL, TEST PLAY in warm
  colours, PAUSED, PASSWORD, PASSWORDS, JUKEBOX).
- **The level select is a list on a scroll,** as the jukebox: the keys move the choice and the list follows; on a
  touch screen a finger drags it, a tap chooses a level and a second tap plays it (one tap used to start whatever was
  under the finger), the rows taller for a fingertip. On a computer the mouse wheel or a trackpad's two-finger scroll
  moves it, as it does the jukebox's, and a click works as a tap.
- **The title's two boxes on every screen** (the owner's, 2026-12-16, for consistency): JUKEBOX on the left, PASSWORD
  on the right, clicked or tapped; on a computer they carry their keys (J JUKEBOX, P PASSWORD). It was a line of text there.
- **No test area** (Decided, the owner's, 2026-12-16): the workbench the game was built on is gone from the game; the
  game is its twelve levels, the Homecoming the last. (Its stations live on as a test fixture, for the stone kit's
  test alone.)
- **The pause menu** dims the whole screen, the heading over it. **Esc pauses, and Esc resumes;** P no longer does
  (Decided, the owner's, 2026-12-16: "We shouldn't have one key doing multiple jobs"; P is the title's password key).
- **A level opens on a card** at the foot of the screen: LEVEL n, its name in its area's colour, PASSWORD x; about
  four seconds, fading over the play (which goes on under it); not again on a restart. A level's first hint waits for
  it. The Wreck and the Lost City put their password under their first chapter's card instead, after any tour.
- **A level ends on a card in the same style:** its name and FIRE TO GO ON (no MORE TO COME, no next level named);
  the Lost City's in white, over its white. The area colours: the Shallows gold, the Reef coral, the Deep green,
  the Wreck pale blue, the Lost City pale teal.
- **The credits and the teaser:** below, section 9 (the Homecoming).
- **The music's levels:** the Pool's song, the Garden's and the flower's theme raised to sit about 8 to 12 dB under
  the title (the Pool's was 27 dB under, all but silent); the Deep Run's song starts from its first bar, on an impact,
  as she comes (it woke mid-phrase, and anywhere after a restart).

**The title theme (Decided, the owner's, 2026-12-12).** HOMEBOUND 2's own title music, about a minute, triumph at its
heart; it was to play again when he takes the kelp and finds the Wreck, the game's turning point; the owner chose the white
theme there instead, her tune drained (section 7), since a triumph would play over her loss. It is HOMEBOUND's own tune
turned major (the first game's theme in D minor, here D major), and it travels the game in a minute: dawn on the
Shallows' lift (D, then E over D), the tune called once far off and echoed across the water; the Reef (its B minor
and Phrygian C, its pulse, its tune); the Deep (E Phrygian, the Run's gallop and acid at well under its pace, its
siren turned into a climb out, with a snare roll); then the theme in full, brass and strings in octaves over a driving
half-time beat, a choir in its answer; its answer climbing to the high B and landing home on D; and the Shallows' lift again, their tune quoted, round
to the start. HOMEBOUND's title song (`shore`) is retired.

**The jukebox (Decided, the owner's, 2026-12-12).** From the title (J; a JUKEBOX box on a phone): the title theme,
then each level's own song once, in the order the levels come (a level's other songs after its own: the Deep Run's,
then THE WHITE THEME, played whole, as at the mural; the owner's, 2026-12-12; the Wreck's, whole, then THE GREY THEME), with the music's spectrum underneath in the
copper's colours. Every song is open to everyone from the start (Decided, the owner's, 2026-12-16: "The music isn't a secret, it's to
be enjoyed"; it had opened a level's song only once that level was reached). A song a level
scripts plays in its calm state (the coral room lit; his air full). Each song shows its length (one pass through it, before it loops), and the one playing its place in it. Choosing a song turns the music on if it was off. On a phone the list scrolls with a swipe; a tap plays.

### The Deep Run (area 3)
**Decided (the owner's, 2026-12-12): one level, a flight for his life.** "A single, supremely fast, slip-and-slide
vertical chase", short and sharp: about three and a half to four minutes. It picks up the Reef's plunge (Barnes head
down, her body sealed over his helmet) and he stays head down for the whole chase. **Run on instinct, not logical
thinking:** no puzzles; everything in it must read at a glance. The tension is speed.
- **Power:** breath (her body sealed over his helmet). **Not a skill to learn and nothing to teach** (the owner's):
  it is her power, the one that will be taken away by the end; the level simply relies on it (one unbroken stretch
  under the water that no air could cross). No air bar, from the Reef's dive on. **Requires:** breath only (the table
  allows the sting; this level asks for none). No skill of Barnes's here: he is simply fleeing for his life.
- **The chase: the Even Bigger Fish, Mother,** bearing down from the top of the screen: the shock of it is that the
  player last saw her as his rescue. She positively vibrates with raging power, **her eyes squeezed shut**, charging
  blind (her look to be found in play-testing). **Why:** the player can guess. In the Crags Jelly stung her daughter;
  for a second as she comes out of the black her daughter is seen at her side, grey-blotched, sulking. She's a mother.
  Never said. She is a real threat here, not a rescue in disguise (it would be the third, and wear the trick out).
- **How he moves:** head down throughout (the Reef's gannet pose); the camera falls with him, like an old Amiga
  scroller turned to scroll south. Left and Right steer; **holding Jump dives harder** (faster, away from her, but
  less warning of what comes up). No brake, no Up: the same on keys and a phone's four buttons. Speed is sold by the
  picture, not the pixels a frame: water smearing past, streaks, her bow wave, him and Jelly streaming, the walls
  blurring (depth: a narrow focus, him sharp).
- **Losing ground (how the Deep Run answers "failure costs ground"):** the distance between him and her mouth is the
  ground. Anything he clips checks him (a ledge's top, a boulder) and every check lets her gain. If she reaches him
  she gulps him and spits him out, as she does: he is back at the last checkpoint (one at the start of each stretch,
  so a catch costs 20 to 40 seconds at most), she back at the top of the screen. Never death, never a trap.
- **Reading it at speed:** he sits high on the screen (a little over a third of the way down), her jaws just above
  him, so there's room to see what's coming; obstacles are bold silhouettes lit by her teal thrown ahead; the
  watchers lead into the gaps; the kelp's lights glow up out of the black from far below, always something to steer at.
- **Easy to hard, smoothly (the owner's, after first play: it started too easy, then got far too hard too fast):**
  wide ledges in the drop and open water pull back into the walls as he comes, the first all the way, each later one
  less and a little later, so by the end of open water he is steering past their ends; then ledges that stay, closer
  and closer; then her rage's rock breaking out into his way; the lights a breath before the end.
- **Its shape (Proposed, to tune in play):**

| Stretch | About | What happens |
|---|---|---|
| The drop | 0:20 | The dive goes on in silence, the watchers round him; two wide ledges ahead pull back into the walls; a rumble; she comes out of the black, her daughter at her side for a second; the music hits |
| Open water | 0:30 | Wide ledges from alternate sides, pulling back less and later each time; steering learned at speed; she closes |
| The walls | 0:40 | Ledges from alternate sides: a slalom. The egg in a side nook (taking it costs ground) |
| Her rage | 0:40 | She smashes the walls behind; rock breaks loose ahead and tumbles into his way: she makes the obstacles |
| The lights | 0:30 | The fastest: steering at the kelp's glow; the trench starts to pinch |
| The crash | 0:30 | At the top of the narrowing he slips through the makers' collar; she, eyes shut, too big for it, slams in and wedges (as she was too big for the blowhole), on screen: the camera holds on her and he drifts in the sudden quiet. She snaps at the gap, then wrenches free and is gone up into the black: she has failed. He falls on alone down the narrowing and through the narrows, rights himself and lands. He takes the kelp in peace |
| The hatch | 0:15 | The taking wakes a makers' hatch in the east wall; he crawls in; it seals behind him; the water drains away through their grates; a hatch over him slides open into the air |
| The pocket | 0:50 | Up the shaft into an air pocket: the white theme clear now, drips. The makers' flat floor; the mural; her white; the tunnel; her door; the Wreck's first sight |

- **The kelp (the owner's):** the mural's kelp exactly (one drawing, as the coral is), magic alien kelp, lit by green, teal, yellow and blue lights at the very end of the
  run; he takes it from the centre of the lights. Its green flares through her milky bell as it goes into his pack
  (hope), and goes.
- **Her drain:** her colour drains with depth (progress, never time): teal to a bleached, milky, clouded white, as
  sick coral bleaches, never white-hot. Nearly white by the kelp. **At the mural she lights it with the last of her
  colour, and it doesn't come back: white, for good** (the first turn, in a still moment, Pillar 6). Then she slides
  off his helmet onto his back, slowly: her cost shown where no clock is running ("slower to reach"). No flicker, no
  failing and recovering: the drain is the story.
- **The mural:** in the air pocket, the first stillness of the level (no chase; the white theme playing, whole from the moment she lights the mural). The conch and
  the coral lit, the kelp flashes in and stays, the sonar pings, the pearl flashes (the Wreck next), as the Reef's kelp did and at its timing
  (80 frames after the ping: white-hot, flickering, held, then drained back to stone; the owner's). **The old voice**
  speaks here, its once for the area (the owner's words): **"ARE YOU QUICK ENOUGH?"**
- **Her keys:** a makers' door at the tunnel's end, into the Wreck; she opens it slowly, white, Barnes waiting for her.
  Beyond it the first sight of the Wreck (a new level transition: the Wreck's start seen at the end of this level).
- **The watchers (the owner's, changed after first play: they replace the little fish):** the flock that dove into the
  sea ahead of him at the end of the Reef travels with him all the way down. In the chase three lead, each steering
  into the gap under the next rock (the way, for the eye), four flank him; on the floor they circle the kelp's lights;
  as the hatch opens they dart into the lock ahead of him (the way again) and are sealed in with him. The light note:
  in the pocket they pop up out of the shaft one by one and hop out onto the makers' floor, then follow him, watching, and sit behind him at
  the mural; at the end they fly on ahead of him down the tunnel to the Wreck.
- **The egg:** one, in a side nook in the walls (above). Off the way; never needed.
- **The music (the owner's):** heart-racing electronic, "Daft Punk mixed with the Prodigy": a fast breakbeat, filtered
  synth stabs, an acid line. **Threatening, not jolly** (the owner's, after first play): E Phrygian, E minor leaning on
  F (the half step) and B flat (the tritone), no major chord anywhere; a low galloping bass, the acid line chewing on
  the half step and the tritone, low detuned stabs, a low drone; in the last stretch a siren between E and F. (The
  Shallows' tune is gone from it: it made it jolly.) It hits as she comes, and cuts dead at her crash: silence on the
  floor until the kelp is his. **Then the white theme (the owner's; section 7):** muffled under the water from the kelp
  through the lock (glass alone over a drone: a cold thread, no fanfare); clear as the lock drains and he is in the
  air (the open-fifth pads, a soft choir, the tune on a breathy lead); whole as she lights the mural with the last of
  her colour (the brass under the tune, strings over it, a slow heartbeat); then on through her door and the tunnel
  until the Wreck is in sight
  and the level ends.
- **FAST (the owner's, 2026-12-14):** on a phone the Jump button says FAST for the chase (JUMP again on the floor,
  where it jumps). Held, the speed's signs race: the specks and the near streaks rush by about twice as fast, longer
  and brighter, the bubbles off his boots thicker and quicker, her tentacles streaming back harder.
- **Pace:** the chase is its own (the fall). On the floor and in the pocket, his walk a little quicker than the
  Shallows' (Proposed: 1.08), under the test area's ceiling.
- **Password:** DEPTH (the owner's).

**Built (2026-12-12), the blockout (`game/deeprun.js`, `game/deeprun-art.js`):** playable end to end, every beat
above in place. To judge in play:
- **The chase runs about 1:50 diving hard the whole way** (the test's autopilot, never caught). The table above adds up
  to 2:40. A person steering by eye will be slower, and every catch costs ground, so it may land near the table; if it
  feels short, the trench is longer (`DR_YN`), not slower.
- **The curve, measured** (a rougher bot: it sees only what's on screen, decides every quarter second, aims up to 12px
  off): her nearest about 76px in the drop, 50 in open water, 45 in the walls, 15 to 30 in her rage, 72 in the lights.
  No catches for it; a person will be caught, mostly in her rage.
- **Her pressure:** she keeps pace with a hard dive and gains on a plain fall; held back about 78px her jaws are just on
  screen, and she closes faster the further back she is (so she is always in the picture). A plain fall from the walls
  stretch is caught in about eight seconds.
- **Speed:** specks in the water rush past; nearer the camera, long soft streaks out of the focus (the depth engine,
  `engine/depth.js`), only at speed.
- **Checkpoints** every 2,200px (about 20 seconds), not at the stretches' starts, so a catch costs less than the table
  said.
- **The end, changed (the owner's, 2026-12-13: it was far too hard and didn't make sense; a quick player never saw
  her coming until she smashed down by the lamps):** her lunge on the floor is gone. **She crashes and fails where
  she can be seen:** their collar (`DR_JAM`) at the top of the narrowing, a gap of 64px; once he's through she charges
  blind and slams in; the music cuts dead; the camera holds on her while he drifts (about two seconds: a held beat in
  the quiet); she snaps at the gap, wrenches free and goes back up into the black. **The kelp in peace.** **A hatch
  explains the wet to dry:** the taking wakes their hatch at the crawl's mouth; inside, it seals behind him (held),
  the water drains away through grates in the duct's floor, the hatch over the shaft slides open, and he is in the
  air (the pocket was a pool of air beside open water before; now it is sealed off from it).
- **Her door, slow:** her reach takes twice as long as in the Reef (about 1.3 seconds), Barnes held.
- **Not built yet:** her daughter at her side for a second; the walls blurred (the near streaks are); the
  Wreck's first sight is a placeholder hull and mast; her look in the chase is the Shallows' Mother turned jaws down
  with her eye shut, vibrating.
- **The makers' work (Decided, the owner's, 2026-12-12: the level in their visual language; more of it the deeper he
  goes, the owner's choice of three).** Raw rock at the top, with only their sliding slabs in it (the ledges that pull
  back are their machinery: dark stone, a pale cap and end, her glyph, their thread lit as they slide); then here and
  there a piece of their wall buried in the rock; then their lining showing through the walls in runs, collared in the
  spouts' pale stone every panel (a rhythm at speed), a teal thread down it with pulses running down the way he's
  going; the walls' ledges their beams, broken off; her rage's rock raw (a scrap of their lining torn away with it,
  deep enough down); in the lights stretch, fallen blocks of theirs; far off in the haze, their seams and glints and
  great pillars. The narrows are their throat, a pale collar the trench pinches into. At the bottom their hall:
  panels in courses (some fallen out), two fluted pillars framing the shrine (one broken), a plinth course, her glyph
  great and high over the kelp (it flares as the kelp is taken). **The kelp's lamps (the owner's: they were little
  blocks):** four lamps of their pale stone round a basin the kelp grows in, the outer two taller, each a crystal of its
  colour in a cage on a slender banded post, its light pooled on the floor under it and motes rising off it; one
  cage broken. **The mural's own aging (the owner's: seaweed):** draped in wrack from when the sea filled the pocket,
  brown-olive blades with a lighter rib and bladders hanging down its stone and over its panel's edges (never its
  pictures), dripping; a heap at its foot; a tide line across it and the pocket's wall, barnacles under it. The
  crawl space a low duct of theirs, now their lock: a heavy hatch of their dark stone in a pale frame, her glyph on
  it (lit as it wakes), grates in its floor, a shaft with rungs up to the hatch over it; the tunnel their conduit,
  waking as her door opens.
- **The Wreck's colours, creeping in (the owner's, 2026-12-13): cerise, deep purple and blue, ahead of the Wreck in
  full.** In the pocket they come from the east: a deep purple under its roof, blue low, cerise across the floor;
  on the mural only a hint (a cerise edge on its stone's east side, a purple cast, a little blue); leaking round her
  door's edges while it's shut; filling the tunnel as she opens it; the Wreck's first sight in them (deep purple
  air, blue below, cerise low and inside her hull). Never on Jelly: her white stays pure (the owner's).


### The Wreck (area 4)
**Decided so far (the owner's, 2026-12-12; to be designed in full before anything is built):**
- **One level, the biggest in the game, in chapters with checkpoints,** not separate levels. It picks up from the
  Deep Run's end (the tunnel, her door, the Wreck's first sight: that placeholder is replaced to match).
- **In an air pocket beneath the sea:** Jelly no longer sits on his helmet.
- **Swing (new):** Barnes swings across wide gaps using the white Jelly, through the Wreck's masts and rigging.
- **The light:** the whole place lit with an eerie cerise glow, unlike anything before. **Jelly's white glow trumps
  it:** she is angelic here in appearance, the purest light in the place; her decline (white to grey, section 7)
  reads against the cerise, never tinted by it.
- **The music:** a dark habanera, spacious, Caribbean with a dark twist (it replaced the sci-fi sea shanty and the crew's jig, the owner's, 2026-12-14); from the pearl, the grey theme (below, *The music.*).
- **The story:** we learn more about the Makers (Jelly's ancestors); the Wreck itself is a mystery (open question 5).
- **Enemies return, not fish: pirate octopuses with stretchy tentacles.** "Pull 'im down, lads!", not "kill!": they
  grab and drag him off ledges and rigging to the deck below (failure costs ground, never life).
- **The watchers keep their distance.**

**Decided (the owner's, 2026-12-12: "I agree with all of your recommendations"; to refine in play): the outline.**

*The Wreck itself.* A foreign ship that the makers kept, not their own: it came down out of the sky long ago, and
they raised it, held it up with their clamps and walkways, and built the air pocket round it. Its own look is new
(bone-ochre ribs, plating, torn membrane sails); the makers' dark stone, pale stone and teal are clamped onto it. So
the Wreck stays a mystery (whose?) and we learn about the makers from what they did for it (they took in a stranger).
It rhymes with Barnes, a visitor whose ship the planet is helping.

*The route: high, up, then down.* Her tunnel comes out high in the cavern's west wall, at the bow. Down to the deck;
up the foremast's rigging; across the tops; down through a breach into the hull, deck by deck, to the hold. **The
main mast is the spine:** a mast stands on the keel, so it runs from the sky through every deck, and the pearl is
at its foot.

| # | Chapter | Its job | About |
|---|---|---|---|
| 1 | **The Gangway** | Wonder and scale: the glide down from her tunnel onto the makers' causeway, its broken span, the ship's deck under the masts, the first octopus (seen snatching at a watcher), **the first swing**. Ends at the foremast's foot | 2:30 |
| 2 | **The Shrouds** (foremast) | The swing learned: chains, letting go high for a higher ledge, swing into glide. Octopuses met on ledges | 3:00 |
| 3 | **The Tops** (across the masts) | Height at its worst: moving anchors, crews, the crow's nest view over the whole Wreck. Ends dropping through the breach | 3:30 |
| 4 | **The Hull** | The mystery: the makers' frieze; the swing as a tool; hiding; an egg | 3:30 |
| 5 | **The Hold** | The hoard, the captain, the pearl; **the escape** (the swing's hardest test); the mural | 3:00 |

Twelve to fifteen minutes on a first play. **Checkpoints:** two a chapter, about ninety seconds apart, each **saved**
(quitting mid-Wreck resumes there; the owner's, 2026-12-14: played on into from the Deep Run's end, the Wreck starts
from the beginning again, an old checkpoint cleared, and only a Wreck chosen or come back to resumes at one; test play
can start at any checkpoint, its own save, the real one untouched) and each **a ratchet**: a one-way piece (a ladder kicked down, a hatch that drops
shut) so no fall takes him below it; the ladder is then the shortcut back up. **Size without drag:** the first sight
shows the whole route; the crow's nest looks back at her tunnel and down at the breach; one idea and a change of
space a chapter; quiet stretches between hard ones; no going back over ground except after a fall.

**Replaced (the owner's, after playing it: "the swing... feels as though it belongs to a different game"): THE SLING.**
When he jumps near a ring, she shoots her tentacle at it and it acts like an elastic band: it draws him in under the ring
and back, she builds up the energy, and ping: they are fired forward. The owner's worry, wanting the player to trigger it
when happening naturally is what she does best, answered in three beats, each with its owner: **she offers** (a ring in
her reach glints: her noticing, by herself); **he asks** (Jump near a glinting ring, on the ground or a fresh press in
the air; pressed while she draws back, it asks for the next ring of a chain); **she does** (the shot, the stick, the
stretch, the ping: hers, and the same every time, a fixed generous launch that clears the gap the ring is there for; no
timing to get right). Down before the ping lets go. The one line of help: JUMP BY A RING, as he nears the break. Kept from
the swing: the sticky-web shot (below). Gone: pumping, letting go, the pendulum.
(Superseded) **Changed (the owner's, after playing the Gangway):** her tentacle *shoots out like a sticky web* and sticks to the
ring (a bright blob flying out, two fine strands behind it, a splat of web round the ring as it sticks; a few frames in
flight, he falls on meanwhile); and the line *never gets short* (40px at least: shorter, she pays it out as he takes it),
so every swing is long, slow and easily achieved. A fun mechanic, not a punishment.
*The swing (Jelly: a tentacle thrown and caught).* **She catches; he lets go.** Like every power of hers so far it is
her act, not a button: in the air, below an anchor, in reach and moving towards it, she throws a tentacle and catches
it. **Left/Right** pump; **Jump** leaps off (when to let go is the skill); **Down** drops straight (as Down lets go of
the chute). The same on keys and the phone's four buttons. (Fallback, only if play shows her catching what the player
didn't want: Jump in the air throws.) **What she catches:** one kind of anchor everywhere, the ship's own ring fittings,
one silhouette, glinting white when in reach (the teal "waking at her touch" was to be the Lost City's climb: dropped, 2026-12-14). **The rule for
level design:** the chute goes *down*; the swing goes *across and up*: a swing gap is wider than a running jump (56px),
its far side as high as the take-off or higher. **Taught** in the Gangway: the causeway's broken span, too wide to
jump: he jumps, falls short, and she catches a ring on her own and swings him over (taught by being saved, as she
caught him as the chute in the first game); then two or three swings over hatches where a fall costs one step down,
and one long, joyful chain over the cargo well. **Built:** the Shrouds, chains, letting go at the top for a higher
ledge, letting go into a glide; the Tops, moving anchors (a swinging boom, a ring sliding along a stay) and rings
crews haul away; the Hull, the swing as a tool (his weight on a hanging ring drags it down and lifts a platform; a
swing into a hanging crate knocks it loose); the escape, all of it at once. **With his other moves:** a run-up gives a
bigger arc; a glide can end in a catch (she closes her bell to take the ring: glide, catch, swing, leap, glide); the
chute keeps "every glide is the same length" after a leap, so the swing buys height, not extra glide.

*The octopuses: "Pull 'im down, lads!"* Smaller than Barnes, squat, each a pirate silhouette (an eye shut by an old
scar, a mantle tip bent like a tricorn, a pearl earring); mottled olive-ochre, the opposite of cerise, never purple
(hers). **The tell, about a second:** an eye over a ledge's edge or out of a porthole; **orange stripes flashing**
(as real octopuses flush before they strike); a gurgled "harr" and a tentacle tip tapping the wood. Then the tentacle
stretches to a fixed, readable reach, a rubbery sagging chain. **The grab:** round his ankle, over the edge, stretching
like elastic to the deck below; let go just above it (on his backside); it snaps back; the crew cheer from the
portholes. **The rule: they grab him only on his feet** (ledges, spars, the rigging's footholds); in the air they work
the anchors (hauling, slackening, swinging the rings), so her grip is never contested. **The sting:** the Reef taught
that she stings what strikes at him, so she does, and the sting's rest (`L.stingRest`) does the rest: the first grab
is stung away (a flicker of grey, a foretaste of where she's going); she can't again till her colour is back, and
**the crews know it**: one draws her sting, the next pulls him down. A careful player avoids grabs to spare her. **Past
them:** timing (after a reach they rest, blowing a bubble); swinging over a reach zone instead of landing in it;
hiding behind cargo; plugging their hole (a crate knocked onto the hatch: stuck, grumbling). **The cost:** one tier,
always; the climb back 15 to 30 seconds, never more than 40, never below the last checkpoint. **Character:** crews
haul on the shanty's beat ("heave!"), so the music is the timing cue; a bosun toots a whistle through a stretched
tentacle; the captain is big, lazy and asleep on the hoard; in the escape one stretches so far it ties itself in a
knot. They are the level's light note.

**Changed (the owner's, after the first look: "I hate the cerise, it's too much... I was wrong about the cerise, it's
overkill"):** the basic colour is **an inky blue**, and the cerise glow is **only at its edges** (built: the light map
inky blue by height, darker in the hull; cerise at the screen's edges, as a tint and a faint glow). Jelly reads white,
which is right. The rest of the look below stands except where it says cerise; a full art pass comes once the layout is
settled.
**Changed again (the owner's, 2026-12-12: "The cerise should be an edge on the objects in the scene. Not around the
rim of the camera view"):** the cerise is rim light on things. The makers' field holds the sea up overhead, so it
lights from above: a bright cerise edge along the top of everything, a fainter one down the sides, none underneath.
On his plane it glows (drawn after the light). On the yard behind it is painted in, so it is dimmer and hazed with
the depth. The screen's edges are plain inky blue, and nothing is drawn over Barnes.
**Decided (the owner's, 2026-12-12): the palettes, the lowlight, and whose edge is whose.**
- **The octopuses: cerise (their main colour) and inky blue, with a bruise-purple lowlight.** Built on the ship and
  on them:
  - the hull's armour scales are cerise, patched inky blue where the skin shifts colour
  - their pipes and tubes are bruise-purple and their suckers pale pink
  - their cargo pods are inky blue with bands
  - their glands glow cerise
  - their inks are a deep purple, never black
  - the octopuses are cerise with inky-blue spots, and their warning flash is white bands (the one thing on them
    brighter than they are)
  - the flakes in the air are cerise, sucker-pink and inky blue
- **The makers: teal, white and black, mixed in amongst the cerise.** Their edge is their own: white-teal on top, teal
  down the sides, black underneath. The ship's edge is cerise on top and fainter down the sides, with a bruise-purple
  lowlight underneath (three pixels, fading) so it reads round. So their work bolted onto the ship stands apart from
  it at a glance. The edge light tells them apart by colour: the makers' greys and teal-blacks against the ship's
  saturated cerise, blue and purple. See-through things (sails, webbing) have no edge.
- This settles whose light it is: each thing's edge is its own side's colour. Where the look below calls the cerise
  the makers' field, read it as the octopuses' colour.
**Decided (the owner's art pass, 2026-12-12, after playing the sling; built for the Gangway, `game/wreck-paint.js`
and `game/wreck-art.js`).** Where it disagrees with the look below, this wins (no timber: nothing is wooden).
- **The makers, strongly, from the first frame.** Her tunnel opens through their portal (a stepped frame, her glyph on
  its lintel); the cliff and the wall under it are their panelling, threads running down it; their causeway has lamp
  posts; their arch stands over the break.
- **The makers' work on the ship, bolted on awkwardly: they are pulling it apart to inspect it.** Their clamp bites
  round its bow; their gantry stands over its waist, lamps hung from it on chains, and a plate of its hull peeled off
  and hung on a hook, tagged; probes are driven into its side, trailing conduit; a panel is cut out of it, the cut
  glowing; their cradle is under its keel; their inventory plaques are on the figurehead and the masts. The yard
  that broke the causeway is a severed arm, its cut end glowing.
- **The ship is the octopuses': pirate-coded, sci-fi, octopus-like, never wooden.** Its hull is overlapping scales of
  armour like a mantle's skin (oxblood, rust, cream spots), with sucker-rivets and rows of great suckers. It has
  tentacle pipes along its side and ink cannons in sucker-rimmed ports. Its figurehead is an octopus's head, its arms
  down the stem. The decks are plated with a tread of little suckers, and the hatches have curled lips and ragged
  iris petals. Inside, the tween deck is flesh, with cartilage ribs, hanging tubes and dim orange glands for lamps
  (the octopuses' colour). The cargo is pods banded in tarnished brass. The rails are curled tentacle tips. The
  masts are tentacles reaching up, their yards are arms, and their sails are torn black membranes with the
  octopuses' emblem (a skull over curling arms). The cables are beaded with suckers, and the rings are brass sucker
  rings.
- **Depth: what's going on back there** (the depth engine, `WK.depth`).
  - The makers' breaking yard: the rest of the octopuses' fleet, taken apart.
  - Far off is their terraced wall, with a few windows lit.
  - Nearer is the yard itself. It holds a slice of hull held in one of their scanning rings, a frame of plates and
    an arm hung on chains, and a tentacle mast in a cradle under a cutter whose beam goes on and off, sparking.
    Their pylons stand among them.
  - Nearer still are their gantry towers, with lamps and cables slung between them.
  - A few chains hang out of the dark between him and the camera.
  - It is all softened and hazed into the air by its depth.
- **The particles: flakes of the ship's skin.** The makers' cutting sheds them and their field lifts them, so they
  rise, turning, rust and cream, with a glint as one catches the light. They come off the glowing cuts in its side as
  he passes, and the cutter in the yard sparks as it works. The drips falling are the sea's.
- **The octopuses:** their warning flash is bands of orange across the mantle, above and below the eyes, never on
  them (the owner saw three bars across its eyes). One out of its hole has a dim glow of its own, so it is seen in
  the dark.
*The look.* **The roof of the cavern is the sea's underside, held up by the makers' field, and the field glows
cerise:** a rippling sky of water, the masts' tips touching it, drips falling like slow sparks, shapes drifting past
in the sea above. **The palette:** one colour, cerise to deep wine shadow, with three exceptions: her white (never
tinted); the teal of the makers' lamps and inlay and of the watchers, as light; the octopuses' orange flash. **She
beats the cerise:** drawn after the light, never tinted; her glow is white light on pink-lit things, so it gives them
back their own colours; the makers' carvings show fully only in her light. As she greys her light cools and shrinks a
little and the cerise creeps closer ("may only look unsteady"); the anchors' glints never depend on her light. **Air,
not water:** no caustics or specks; drips, slow motes, creaking timber, swaying ropes, and **open space below him**:
the first level where height truly frightens.

*Performance.* The art baked once in tiles (about 512px), only those on screen drawn, built while the level fades in;
the far cave, far masts and the sea above as layers baked once, its ripple two strips scrolling past each other; per
frame, the tiles, the live things (ropes, tentacles, Jelly, drips from a capped pool) and one low-resolution light pass
(the cerise, her white hole in it), as the Deep Run's dark. Only the current chapter's octopuses and ropes are run. The
target: the Deep Run's 11ms a frame, measured chapter by chapter.

*The makers and the mystery,* shown, never written. **The Gangway:** their clamps and walkways round a hull that isn't
theirs. **The crow's nest:** their field holding up the sea, their great clamps. **The Hull:** a carved frieze along a
gallery, in the mural's style, lit panel by panel by her light as he passes: a light falling from the sky into the
sea; the makers gathering round it; raising it; building the dome; setting a pearl beneath its mast; the last panel
broken away. **The Hold:** the pearl at the mast's foot, like the old sailors' coin under the mast for luck: a natural
pearl the makers placed as a blessing; the octopuses' hoard built round it, the captain asleep on it. **Taking it:**
the hoard is full of round shiny things, alike under the cerise; only in her light does the real one show its violet
sheen (her light finds the ingredient). **Unanswered:** whose ship, where its crew went, what the last panel showed,
and whether the cerise field has anything to do with what is making the world sick (planted, never answered).
**Her grey:** at the end of the escape, after her last and hardest hold: he lands on the mural's ledge, she lets go of
the ring slowly, and she is grey (a still moment; it says holding him up costs her). **The old voice:** once, at the
mural, in the owner's words (to come; a starting point: "CAN YOU HOLD ON?").

*The music.* **Decided (the owner's, 2026-12-14: "I was wrong about the shanty and the jig. Can we please create
something with more spacious atmosphere, keep the basic caribbean vibes but add a dark twist"):** the shanty and the
crew's jig are gone (their history in the change log). The Wreck's song (still `shanty` in the code) is a dark
habanera: D minor at 70, with its Phrygian shadow (E flat over the D) and the harmonic minor's A7 flat 9; lots of air.
A low drone always; a soft steel pan calls her tune's opening (A, D, F) and finds E flat where the E was, its notes
repeating through a long echo in a vast room; in the gaps an answer from far off (a dark bell, a low hummed voice: the
crew); creaking timbers, a ship's horn far off, dissonant string swells into each phrase's end. **By chapter**
(`SND.shanty`): the Gangway, the drone, the far call and its answer, as if the ship sang; from the Shrouds, a soft bass
on the habanera's first beats, a dark pad, the crew humming, a slow drum far down; the whole crew (stage 2), a choir's
shadow. **Across the Tops** (`SND.pirate`, his progress, never time, never back) the Caribbean rhythm section comes in
a layer at a time, sparse and soft: a shaker, the full habanera bass and congas, a marimba's tresillo off the beat,
claves and a deep drum, a low steel pan's counter-line; whole at the breach. **In the Hull** all of it through the
timbers (muffled, softer, the call an octave down), the crew's answer louder the nearer he is to them, and close
(past the timbers) when near. Begun again in the Hull, the rhythm section is whole from the start.
**The grey theme (Decided, the owner's, 2026-12-14: "once the pearl is collected i want you to create the Grey theme -
this is a minor key version of the white theme. It's sad, it's slow. It's Jelly drawing her last breath").** Song
`grey`: the white theme's tune in D minor (its bleached fourths fallen to minor thirds: the first game's own tune at
last) at 52, over the white theme's chords made minor (D minor, B flat, G minor, A); its fragment sighing down a half
step (B flat to A) and sinking to F; the tune again with fewer notes, its last E left hanging, never home to D; then a
long breath and nothing, and round again. A thread of a voice (a breathy sine, slow to speak, each phrase fading as it
goes), a thin pad, cold glass falling, a faint heartbeat thinning section by section. From the pearl to the Wreck's
end: `SND.grey(true)`; the Wreck's song plays nothing new, its echoes ring out, and the grey theme takes over at the
next bar line (at most about 3.4 seconds; my call: a clean switch at a bar, the echoes as the crossfade).

*The watchers.* Always seen, always high: on the mastheads, the makers' clamps, the field's rim. They still face the
next thing (a teal mark on the far masthead says where the way goes), but from afar, and never come into octopus
ground; in the Gangway a tentacle snatches at one perched too low, which shows why. Her old colour, teal on cerise:
what she has lost. They never go down into the hull, so those chapters are lonely; they wait outside the breach at the
end. **Decided (the owner's): they change shape here, one step away from birds towards jellyfish, without giving the
game away** (that is for the final level). **Proposed:** it happens in the first moments, in sight: flying out of her
tunnel ahead of him into the cerise, each in turn flares and changes: the wingbeat becomes a slow pulse, the wings a
soft translucent canopy over the body, three fine streamers trailing from the tail, a glow in the body that breathes;
a few feathers drift down. Still the watchers (head, eye and beak, they perch and turn to follow him), but no longer
quite birds. The field changes them; it doesn't change her.

*Eggs:* two here (of the four left): one out at a yardarm's end that takes a precise leap (the Tops), one in the ship's
crew's cabin (the Hull).

*Risks to watch in play:* the sting against "pull 'im down" (answered by the rest and the crews); ground lost in the
longest level (the ratchets, the one-tier rule and saved checkpoints are essential); cerise everywhere flattening
contrast and tiring the eye (strong value contrast; the cerise's strength varied by chapter, dimmer in the hull);
scope (the Gangway first, as a slice proving the swing, an octopus, the light and the shanty together); finding the
way with the watchers far off (the main mast as landmark, the anchors' glints, the crow's nest view).

**Built (2026-12-12), chapter 1, THE GANGWAY, as the slice (`game/wreck.js`, `game/wreck-art.js`, `game/swing.js`,
`game/octopus.js`):** playable from her tunnel to the foremast's foot, then an end card ("MORE TO COME"). Out of the
tunnel the watchers fly ahead and change in turn as they reach the cerise (as proposed above: the pulse, the canopy, three
streamers, the breathing glow, feathers drifting); they keep high. The glide down to the causeway; its break, with a
running jump falling short and the fallen yard's ring (now the sling; the only words: JUMP BY A RING, as he nears it); the forecastle
(a saved checkpoint) and the snatch at the watcher on the barrel; two hatches, each a sling (a fall costs a step: the
tween deck, a crate back up); the cargo well, a chain of two rings; its grabber on the far lip (stung the first time, a
drag into the well if he stands there again while her sting rests). Her white greys with progress (to 1.15 by the
foremast). The shanty plays from its first stage (drone, far call, stamps, creaks) throughout; its later stages are
for later chapters. *Honest notes:* the level is one painted canvas (2800 by 1100), not the tiles agreed in the
performance plan: simpler for one chapter, and its frames cost the same as the Deep Run's; it goes to tiles when the
level grows. The well's grabber is hard to see in the dark of the well until it flashes. The Deep Run's last view of the
Wreck is still the old dark placeholder. The old voice and the password (WRECK, a stand-in) are the owner's to write.

**Built (2026-12-13), chapter 2, THE SHROUDS (`game/wreck-shrouds.js`; drawn in `wreck-art.js` and `wreck-paint.js`):**
the owner's brief: makers' switches, stones to carry and vents, to vary how he travels; anything the makers added
slightly at odds with the octopuses' design language; no sling while carrying a stone (as with the chute); a switch is
a post Jelly touches, not a lever; let it run long, not rushed. The Gangway no longer ends at the foremast's foot: there
the card THE SHROUDS and a saved checkpoint. **Up the foremast** by three yards, off alternate sides, a sling each (a
plain jump can't skip a tier). **The vent:** the makers' square duct strapped up the mast from the second yard to the
fore top's hole, dead till its stone is set. The stone is held out in a makers' claw on a black jointed arm under the fore top, a teal scan on it, over the third yard (at first a crate: it read as a coral-level box): carried (no sling, no
chute), off the yard's end down onto the second, set in the socket by the duct; the vent wakes and blows him up its
middle (the duct guides him) through the hole. **The tops are sucker cups**, tall fleshy lips each side (the fore top's
east lip cut away for the makers' straight pale strut, a square clamp bitten into the cup): what he lands in he can't
fall out of. **The ratchet:** standing on a top's floor clear of the hole, a makers' plate slides shut under him: a
saved checkpoint, and the hole ground (the chapter's two). **The posts and the boom:** the makers' bracket is clamped
square round the round topmast, above the cup; their boom, folded, hangs its ring over the cup. From the cup floor she
takes it and, facing east, pings him onto the bracket, which runs out to the strut (Down mid-sling lets go onto it too:
the outline's "letting go high for a higher ledge", now a choice, not the only way; the owner's, after first play). At
the bracket's east end, where he lands, their post: he stands still by it, she reaches out and touches it, and the boom swings out over the rim. A
second post on the cup floor swings it back (so a fall back into the cup never strands him). A post glows only when
touching it would do something; dark, she doesn't reach for it. The boom's ring is off while it moves, and she lets go
if it moves under her. **The crossing:** from the bracket, the boom's ring, over the rim, a glide east to the main mast's
shroud: a fan of cables with ratline battens, landing on its top batten, up into the main top (the second hatch, the
second checkpoint). **The main mast:** three yards up to the masthead, each a sling, past its crews: the lone grabber in
the trunk over the first yard; the pair in pods on the long second yard, one at each end. A second stone lies on that
yard: set in the socket by the far pod's porthole, it plugs it and that octopus stays in (optional, but it matters: stung, the
near one swats him into the far one's reach while her sting rests, and that one drags him down to the main top). **The end:** the makers' survey platform clamped on the masthead, a teal lamp; now the Tops' start (the end card
was THE SHROUDS: MORE TO COME). Her white greys with the climb too (to about 1.3 at the masthead). *Rules found in
building it:* she lands him about 85px from a ring the way he faces, so the yard he lands on keeps at least 69px clear
of that ring, or she takes it again from there; a wrong-way sling at the main yards lands on an extended yard (a little
ground lost, never a life). *Honest notes:* the chapter ends on the main mast's head, not the foremast's (the masthead is
the Tops' start). **Wayfinding (the owner's, after first play: the way up was unclear, easy to get stuck):** up the masts the camera
frames him lower, so the next tier and its ring are in view; every ring breathes a faint white glint from afar (bright
once in her reach); nothing that looks like ground and isn't: no yards on the topmast over the cup, the gantry towers
fade out behind the masts, the Gangway's gantry beam stops short of the foremast, the vent's straps are clamps on its
rails (bars across it read as rungs). Also fixed then: the sling froze (the chute reopened while she held a ring, and
its fall came first), stretching its line as he drifted. The posts, the boom and the plug have no line of help: taught by
their glow and by her reach only; to watch in play.

**Built (2026-12-13), chapter 3, THE TOPS (`game/wreck-tops.js`; drawn in `wreck-art.js` and `wreck-paint.js`):** the
owner's brief: the makers' machinery taking over, the ship ensnared, the makers dark, against Jelly's warmth; the
octopuses a real threat; a captured octopus. The masthead is no longer the end: there the card THE TOPS and a saved
checkpoint (a save, not a ratchet: no hatch shuts). **The crane:** the makers' tower aft of the masthead, its jib a
black lattice that slews between two places with a ring on a pendant: over the masthead (west) and over the far side
(east). It dwells, then tells (its lamp blinks, a snap every few frames), then slews; a ring held as it starts to move,
she lets go and he falls back to the masthead (or the crosstrees). West: a sling onto the crane's deck. East: a sling to
the station. A makers' lift (a spout through a gap in the deck) for the way back up. **The station and the car:** a
square tower (solid, so no glide from the main top reaches past it) with a teal lamp; the car, a makers' trolley on a
straight cable down to the mizzen's terminus. Stood on for half a second it goes; empty at the bottom for three, it goes
back up (so the terminus is reached once a ride: the chapter's second checkpoint). **The specimen:** on a makers' arm
beside the car's way, an octopus in a frame, pale jaws on it, its mantle blanched, a bar across; its eyes follow him,
one arm reaches to him as he passes, a teal scan over it. No words. **The mizzen:** the makers have it: their great
clamp round its foot (no way aft on the deck), their jaw, a pale slab bitten into the cup's east lip and the nest's,
and a cutter's arm slicing its tip, slice by slice, the pieces falling into the cup. **The crews:** two hauler-grabbers
(new: the outline's "a ring sliding along a stay" turned against him): while awake, each hauls its ring up out of reach
on a pulley, the line drawn taut; stung, it lets go and the ring drops back. One by the terminus (its drag drops him
into the cup), one on the first yard. Then a ring on the stay from the masthead, which flickers off once the first time
it is in her reach (her glow dips with it: the decline's first trace, as proposed), up to the crow's nest. **The egg:** on
the stump of a yardarm they cut off past the jaw, a running leap off the jaw's edge (a window of about 15px). **The
view:** from the nest (lines drafted by me, for the owner to rewrite: WAY BACK THERE, HER TUNNEL. WE CAME A LONG WAY. /
THEY'RE NOT FIXING THIS SHIP. THEY'RE TAKING IT APART.). **The end:** the poop, the stern castle, and the breach the
makers cut in it: he drops in, the fade, the end card (THE TOPS: MORE TO COME); the Hull starts below. Her white greys a
little more (to about 1.42 at the jaw). *Rules found in building it:* a jump near a ring always asks for it, so a leap
for anything else (the egg) must be out of every ring's reach; a ring on a cable needs its sling's draw-in clear of
ground under it. *Honest notes:* the octopuses' threat is still mostly ground lost; jump-asking beats them (she takes the
ring the moment it is low); the egg was planned for the mizzen's second yard's tip, moved because of the rule above;
the breach could be more dramatic (a glow inside). A skip, let be for the owner to decide: a running jump off the station and her glide carry him to
the mizzen's first yard, past the car (a wall there would cut the car's cable; the car is the plain way, waiting and lit). Also fixed then: the Shrouds' teal glows were drawn in the wrong place
(world positions on the screen).

**Eased (2026-12-13, the owner's, after play: "every sling option in the Tops is too hard... more backup plans (more
vents) or less octopuses, they're driving me mad"):** three changes, all agreed. *Fewer octopuses,* five to two
between the main top and the nest: the Shrouds keep only the pair's far one (the stone still plugs it); the lone
grabber and the pair's near one are gone, their holes sealed with the makers' plates (the makers shutting the crews
in). The Tops keep the first yard's hauler; the terminus's crew is sealed in the same way, and its ring hangs free.
*Backup lifts,* the makers' ducts, always on: from the main top's floor up to the lone grabber's yard, and from the
mizzen top up to its first yard. A miss on those yards' rings costs a few seconds, never a climb (the crane's lift
already did this for the deck). *A kinder sling:* her reach 64 to 80; the crane's jib dwells twice as long (300
frames) with a longer tell (70).

**Decided (the owner's, 2026-12-16): the main mast simplified.** The owner, after play: "This whole section is a
complete hot mess, it's too hard, it's unclear what you really need to do. Can we please simplify it completely", and,
to my plan: "simplify the gameplay, increase the beauty witnessed by the player". From the main top to the masthead is
now a climb and nothing else: the sling east onto the first yard, west onto the long yard, east onto the crosstrees (as
the foremast's yards alternate), and a hop onto the masthead. Gone: the pair's octopus, its plug stone and socket and
the makers' arm that held it, the sealed plates, and the main top's backup lift (a miss drops him a yard, or he glides
down to the ratlines and climbs back up through the hatch: seconds, never a trap). For the eye instead, fading in as he
rises above the main top and out off the mast: shafts of light falling from the sea overhead, swaying slowly, and a
shoal of small fish crossing behind the mast every forty seconds or so, glinting as they turn. *Honest note:* falling
east off the first yard drops him into the Tops' crane lift, which carries him on to the crane's deck past the masthead
(as before: a shortcut, not a trap; the masthead's card and checkpoint are missed that way).

**The way (2026-12-13, the owner's, after play: "too convoluted... I struggle to establish where to go next... if
they have no idea what they're aiming for, why, or where it is, then we've fundamentally missed a trick"; the guide
arrow had never been wired into the Wreck):** *The survey (the owner's: "move the vista to the very start... show the
goal, the threats, and the general path"; then, 2026-12-14: "every stopping point on the survey must show something of
significance. Something obvious... a point where Barnes has to do something"; "the vista needs to invoke the depth of
field setting that we've used with all previous vistas"; the old voice: "You are a wreck!"; the pearl "must be protected
by octopuses. She is their prized possession, the thing the makers value above all else"):* a fresh Wreck opens held on
him, then the camera glides over the ship the way he'll go, the focus pulled off the ship as the earlier views pull it
(`engine/depth.js`: the ship and the yard behind it soft and darkened), and at each stop the one thing that matters is
brought sharp out of it, a soft-edged disc of the ship in focus: the ring over the gap (A RING OVER THE GAP. JUMP, AND
SHE'LL CATCH IT.); the well's grabber in its hole, peeking and flashing (SOMETHING LIVES IN HER. KEEP CLEAR OF ITS
HOLES.); the stone in the makers' claw and the socket at the vent's foot (A STONE FOR THEIR SOCKET. IT'LL WAKE THE
VENT.); the crane's ring (THEIR CRANE. CATCH ITS RING AND IT'LL CARRY ME.); and the pearl deep in the breach, held in
the arms of two octopuses in holes either side, who flash as the camera finds them (THERE, DEEP INSIDE HER. THAT'S
WHAT JELLY WANTS.), then the old voice: YOU ARE A WRECK! About twenty-one seconds; any key cuts it short; back to
him, the focus his again, and the card THE GANGWAY. His lines drafted by me, for the owner. (It costs what the
Reef's view costs: about 20ms a frame headless against the Reef view's 31.) *The pearl (the owner's: "must visually match the graphic (and colour) on the mural... the biggest ingredient"):* one
drawing, the mural's and the world's (`MURAL_PEARL`, `drawPearlIngr` in `mural.js`, as the coral and the kelp): big and
round, violet with its lilac shine up on the left, drawn at three times the mural's size, held deep in the breach by
its two guards and lighting it; its violet at the lip is the beacon across the tops. *Jelly fails here (the owner's: "she starts as the
chute then collapses causing Barnes to fall hard. It doesn't kill him, but it should shock the player. Vibrate the
screen for a fraction"):* off the poop she opens and drifts him down towards it; near, it flares and drinks her light,
its guards flashing; she gutters white to grey and folds; he falls the rest of the shaft, through the main deck they
cut, hard onto the gallery floor: the screen shakes a third of a second, he stays down a beat (held, crouched), and
the guards drag the pearl down into the dark of the hold. Then the card THE HULL. *Her sag (the owner's, 2026-12-14:
"a very dull, flat grey after failing the chute... move slightly less in his back too... as though she's sagging"):*
her white doesn't come back. From the landing on she is one flat dull grey with no shine, slumped two rows down his
pack, her bell spread at the base and her tentacles crumpled, stirring a quarter as often; her light smaller and grey;
her tentacle and her sling the same grey. Through the Hull to the Hold (`JELLY.sag`). *The pearl after (settled by the
owner, 2026-12-14: "Barnes collects the pearl and ends up in the hold"):* its guards take it down into the hold; its
violet leaks at the hold door's seams; chapter 5 gives it to him there. *The arrow:* the route all the
way to the hold's door (`WK_ROUTE`), puzzle steps skipped once done (the stone, its socket, the post);
"stuck" is no nearer the next place for six seconds (it climbs, so going right meant nothing). *The egg:* its stump
wider, nearer and lower, so any running jump off the jaw makes it. *Not done (mine):* a glide to each chapter's
beacon as it starts (the survey covers it); the nest's view kept as well (removed after play, 2026-12-14: the owner's "it adds no value").

**Proposed (2026-12-14, mine, for the owner): chapter 5, THE HOLD, and the way out.** The owner's brief: Barnes
collects the pearl in the hold, surrounded by octopuses; he is not harmed and never pushed back; Jelly defends him from
every attack, "one of her last, strongest, moments"; then out of the hold through a hole in the ship, past the mural
(updated, as at the end of every area), into the Lost City. *Why a hole, and who makes it:* the makers value the pearl
above all else and have been cutting towards it from two sides: the breach from above (their cutter on the Tops) and
a panel half cut out of the hold's side over their cradle (already in the art: "a panel is cut out of it, the cut
glowing"). *The beats:* (1) through the hold's door: the hoard, round shiny things heaped round the mast's foot, the
pearl on top of it in its guards' arms, the captain asleep under it; its violet the only colour. (2) He walks up the
hoard and takes it (it goes into his pack: no puzzle of finding it, the guards brought it, we saw it). (3) The hold
wakes: octopuses out of every hole, the captain too, closing in from all sides, reaching. (4) Jelly rises: her grey
blazes back to white, brighter than she has been since the Deep Run; she stings every arm that comes (her sting with
no rest and no shove: he stands his ground, never moved), wave after wave, a held scene of about ten seconds with the
player only walking. (5) Her blaze reaches the makers' cut: their cutter outside answers her light (her touch wakes
what they made, as their doors always have) and finishes the cut; the panel falls out of the hull into the yard, the
cerise pouring in. (6) The escape: out of the hole onto the cradle, the octopuses pouring after, and away across the
breaking yard by the makers' chains and gantries (the swing's hardest test, as outlined), towards the terraced wall:
the Lost City's foot. (7) The last ring: she holds him on it longest; he lands on the mural's ledge and she lets go
slowly, grey again (the outline's "her grey": it says holding him up costs her). (8) The mural: the pearl lights in
violet; the old voice (the owner's words, to come); the way up the wall into the Lost City. *Her arc in the Wreck:*
white, failing (the breach), sagging (the Hull), blazing (the Hold), spent (the mural). *Dropped from the outline:* the
real pearl hidden among fakes, found by her light (her light is spent by then, and we have watched where it went).

**Built (2026-12-14), chapter 5, THE HOLD (`game/wreck-hold.js`), to the plan above; where it differs, marked
*(mine)*.** The hold's door dilates; a fade; he is inside (the card THE HOLD, a saved checkpoint; since 2026-12-16 no door: he
walks in off the crew deck, see the Hull's note). The hold is under the
main mast, west of the door: the mast's root comes down through the deckhead into the hoard, four tiers of loot (each a
jump up), the pearl on top in its two guards' arms (the breach's two, the hat and the scar), the captain asleep across
the summit behind it, the crew's eyes in holes round the walls. He climbs up and takes the pearl: it flies into his
pack (a violet glint at his back from then on). The hold wakes, held a beat: every hole's octopus out and flashing, the
captain rearing up behind the hoard. Then she blazes: white again, no longer sagging, her light beating out round him;
every arm that reaches for him (at most four at once, so each sting reads; the captain's two great arms in turn) she
meets with a lash, and it jerks back and comes again. No rest, no shove, no drag: he is never moved. He can walk (and
jump) through it *(mine: the plan said only walking)*. Her blaze wakes the makers' cutter under the keel: its point goes
round a panel in her bottom at the hold's west end (about eight seconds), and the panel falls; the field's cerise pours
up through the hole. Her defence lasts as long as the cut, about ten seconds from her blaze. *The hole is in her
bottom, not her side (mine):* side on, her bottom is what we can see cut. Down through it onto **the makers' gantry
under her keel** (a checkpoint), slung from their cradle *(mine: not the cradle itself, and not across the yard, which
is the far background)*. The crew pour out of the hole after him and crawl along her keel overhead, upside down,
reaching down when they're close; she stings them off (still blazing). They never pass him, and stop at her stern. East
along the gantry over three gaps by rings clamped to her keel (one, a chain of two, one; a checkpoint at the gantry's
middle), past her stern under the makers' tower (it closes the ship off: no gliding off the poop to the end), then over
the void by three rings on the tower's arm. The last holds him longest (drawn in, he hangs a moment, she swings him over
onto the ledge of their wall; Down can't let go of it). She lets go, slowly, and her white drains to grey (spent). A
fall off the gantry into the void: back to its checkpoint, never a life. On the ledge **the mural**: her grey tentacle
carries the pearl into it and it lights violet (found, kept in the save), the sonar, the flower flares next (the Lost
City). Then their gate (*The end*, below: it replaced the door at the ledge's end and the camera's climb up their wall), and the end
card: THE WRECK, ON TO THE LOST CITY. The level is wider and deeper for it (4400 by 1360; the ship ends at `WK_STERN`,
3800). *Open, the owner's:* the old voice's words at this mural (none yet: the slot is ready, `WK_VOICE`).

**After play (2026-12-14, the owner's):** *"a Maker style lit path that pulses and shows the way to go... I don't
want people to be stuck in the hold":* the makers' thread, studs set in what he walks on, pulses running along it to
where he must go (`WK_PATH`): in by the door, along the floor and up the hoard's east steps to the pearl; once she
blazes, down its west steps to their panel, and a chevron beating down into the hole once it's cut. Gone once he's
through. *"More interesting and pearlescent":* the pearl in the world keeps the mural's silhouette, now shaded pixel by
pixel (`drawPearlSheen`, game/mural.js): violet lit from the upper left in steps, milk at the top, a nacre of pink,
aqua and gold drifting round its middle tones, the sea's cool light on its dark rim, the mural's shine; the mural's
own icon unchanged. *A glint with no ring:* the ring up to the mizzen's first yard lost its drawing when its crew was
taken out (2026-12-13); it hangs on its own pendant now, and a test checks every fixed ring is painted. *The views:*
the survey's depth of field taken out (the ship no longer softened, no discs brought sharp; the tour, its lines and
the old voice kept: my reading of "remove it", say if the whole survey should go); the view from the nest removed.

**After play, round 2 (2026-12-14, the owner's ten points).** *1. The makers' look simplified:* their beams and walls
repainted with the detail of the Crags and the Coral (`wkMakersBeam`, `wkMakersWall`, game/wreck-paint.js): girders
with pale lips and a dark panelled core, riveted seams, a dim inlay dead in stretches, teal runes (`WK_RUNES`, glowing
softly, the `rune` kind), and gadgets hung under the longer ones (`wkGadget`: a box with two lights, a valve wheel, a
cable loop, a clamp); walls in bevelled, bolted panels, each with vent slats, a rune column, a clamped pipe, a switch
box or a crack. *2. Pushing:* the hoard's east face is sheer and too tall to jump (76px); their block (`WK_HBLOCK`,
the Coral's kind) lies by the door, and pushed to the face's foot it is the step up. The hold stirs (eyes open, a
gurgle) at the scrape. Lost against the door's wall, it sinks and comes home. *(mine: one block, not a stack; this
room can't hold a stack that rises above its own surfaces. Say if you want a harder puzzle here.)* *3. The pearl:*
half the size (1.6), its shading kept. *4. Her defence seen:* each lash she shivers (`JELLY.thrill`), a small flare
where the lash leaves her, and the lash meets the arm about 32px out from him (`wkMeet`), so it's seen crossing
between them. *5. The dark:* the hold is black in the light map; only her glow shows the way, and her glow fades the
longer he spends there before the pearl (48 to 30 over 45 seconds, `WK_FADE`): she's failing. The pearl's own glow,
the lit path and the block's glyph stay. *6, 7. One octopus:* the bosun, the hangers on the keel and the captain all
drawn with the crew's body now (`drawOctoBody`, game/octopus.js): the bosun with a hat, a scar and his lantern; the
hangers upside down; the captain crew-sized with hat, scar and ring, its eyes shut while it sleeps. *8. The mural:*
drawn behind him (it was drawn in the glow pass, over him). *9. The music:* the shanty and the jig replaced by a
dark habanera (the Wreck's *The music.* note above). *10. The grey theme:* from the pearl taken to the end: the white theme in
D minor, slow (52), the tune thinning and ending on an E that never comes home.

**The end (2026-12-14, the owner's):** *"animate Barnes and Jelly entering the Lost City through a big sci-fi equivalent
of a portcullis... the Maker architecture and perhaps some Octopus ship structures collapse behind them... a big octopus
creature could pull the structures down... Then we fade to black and let the Grey Theme play for a beat or two."* It
replaces the camera's climb up their wall (`game/wreck-end.js`). After the mural their gate at the ledge's east end
wakes: its runes light up both pillars, and its portcullis (heavy pale bars, two crossbars, teeth) heaves up in three
lifts. He walks in and the dark of the passage takes him, her dull light going in with him. The camera stays out and
goes west over the void. **The deep one** (*mine:* the crew's own kind, ship-sized, in the ship's own plates and
cerise, not a sea monster of another design) puts four arms up out of the void, coils them round their tower, the
tower's arm with the last rings, her stern's end and the last span of the gantry, lifts its head with its glands lit,
and opens two amber eyes with the crew's barred pupils. Then it pulls. The tower topples across its face, the arm and
its rings go, the stern tears away, the span drops, and it sinks with them. The camera goes back to the gate. One last
arm lunges at it and the portcullis slams shut on it. Fade to black, four seconds of the grey theme alone, then the
end card. About 21 seconds in all. The pieces that fall are cut out of the painted level and put back on a replay.
The ledge is 80px longer for the gate (to 4330). *Open, the owner's:* its name (if it has one), and whether we see it
again; whether the end card should change now that the scene says "into the Lost City" itself.

**Built (2026-12-13), chapter 4, THE HULL (`game/wreck-hull.js`; drawn in `wreck-art.js` and `wreck-paint.js`):** the
breach is no longer the end. Dropping in, the fade, and he is at its foot inside the ship: the card THE HULL and a
saved checkpoint. Inside it is dark (the hull's own darkness, 0.84, over the light map); her light, the ship's glands
and a few lanterns are what he sees by. No chute inside the hull (a drop there would be four seconds of gliding; my
call, for the owner). The music muffled (through the timbers, softer, the call lower), the crew's answer louder near the hold's door.
**The gallery:** the makers' frieze along the upper deck, six panels in pale frames. Her light wakes each as he
passes (the makers, robed figures with round heads; the sea; a ship; the jellies). At the sixth, the makers' cutter
comes down through the deck and erases it as he arrives (my addition, the owner's yes): a hole where it was. **The
cable tier:** a deck down. A heavy ring on a yoke: held, his weight sinks it and the lid over the hatch to the crew
deck rises on its chain; let go, it drops back. Slung off the ring beside it, running east, he knocks a hanging crate
into the yoke's basket, and its weight holds the lid up. **The crew deck:** a checkpoint past the lid. The bosun, an
octopus with a lantern, walks it east and west. Seen in its cone, a tell (it lifts the lantern), then the crew drag
him back to the checkpoint (ground lost, no life). Three nooks between barrel stacks: standing still in one, Jelly
dims herself and the lantern passes (hiding is from the octopuses). **The egg:** in the bosun's cabin, under the deck
(down its hatch; a crate to climb out by); a chart there with a violet mark. **The end:** the hold's iris door, the
fade, the end card (THE HULL: MORE TO COME). *Engine:* a ring can be held (`hold(S)`): no ping, the level moves him.
`reach.js` takes per-state `traps` (the Tops' last state now ends in the breach, a one-way door). *Honest notes:* the
makers on the frieze and the chart's mark are my guesses at what they show; a jump can't reach the crate (only a
sling knocks it in); the heavy ring and yoke up in the tier's rafters are dim, readable but not inviting.

**Decided (the owner's, 2026-12-16): the cable tier and the hold's door simplified.** The heavy ring, the yoke, the lid
and the crate are gone ("Let's get rid of it, and just have the hole in the floor instead"): the tier's hatch is open,
and he drops through it to the crew deck. The hold's door is gone too ("Please remove. Barnes can simply walk from one
bit to the next"): no fade. The crew deck's west end opens into the hold; he walks off it and drops 50 pixels to the
hold's floor, and a fleshy iris closes behind him in the bulkhead (one way: the card THE HOLD, a saved checkpoint).

### The Lost City (area 5)
**Decided (the owner's, 2026-12-14; recorded in sections 4, 6 and 7):** one level in chapters, as the Wreck. Her powers
fail in play, one per chapter, in the reverse of the order she gave them: the swing, breath, the sting, the chute, her
tentacle's reach (the keys). Each failure is a scene the player plays, never a trap, and each is answered by one of
Barnes's own skills, which he must use to carry on. She goes from grey to a shiny black (wet, glossy, like oil, with
highlights), slumping further and her light shrinking with each loss. At the mural she can't lift the flower: he picks
it and places it himself, then she goes still, and the final level starts with her in his arms. Climb is dropped: the
city's own lifts, ladders and stairs do the climbing. It begins on the far side of the Wreck's gate, in the dark, with
no way back.

**Decided (the owner's, 2026-12-14: "I agree with all of your proposed points (and the solution to the conflicts)").**
My proposal of the same day, agreed, with the owner's six answers worked in (*Answered*, at the end). The conflicts it
flagged are settled and rewritten where they stood (*Conflicts, settled*).

*The idea in one line.* Up through the makers' city out of the sea, wet to dry and dark to light, while she goes the
other way: each chapter takes one of her gifts and hands the work to his body, so by the garden at the top he is doing
everything himself, and the last thing she can't do is the one that matters.

*Four rules for every loss* (they make five losses feel like five different griefs, not one beat repeated):
1. **A last good use first.** Each power is used, and used well, shortly before it goes, so the player feels what is
   taken: the Wreck's rings for the swing; a free swim at the start of chapter 2 for breath; a sting at the start of
   chapter 3; a long glide at the start of chapter 4; her doors all through chapters 1 to 4.
2. **Each failure staged differently**: sudden (the swing), slow (breath), protective (the sting), nothing at all (the
   chute), reaching (the keys). The chute's must not repeat the Wreck's breach (*Conflicts*, 5).
3. **A saved checkpoint straight after each loss,** so no fall, blackout or grab ever makes the player watch her fail
   twice. A loss plays again only if the player quits before it.
4. **Barnes answers her each time, more than the last** (section 4's "Barnes protecting her more as she weakens"): he
   looks back at her; he reaches back and steadies her on his pack; he turns his back to shield her; he stops and waits
   for her; at the mural he takes her into his arms. Small animations, never a cut-scene; the player keeps control
   except at the swing's drop and the mural.

*Chapters.* Five, a card each as in the Wreck (the card names are mine, for the owner to rename). About eleven minutes
on a first play: shorter than the Wreck (the longest level), denser than anything before it (section 4: "short enough
to bear").

| # | Card | Where | Her loss | His answer | About |
|---|---|---|---|---|---|
| 1 | **THE SEA GATE** | The undercroft behind the gate: the city's docks and machinery, dry, dark | The swing | Pushing | 2:30 |
| 2 | **THE DROWNED STREETS** | The lower city, flooded to its ceilings, rooms of air above the waterline | Breath | His own air: run the dry rooms, dash the flooded ones | 2:30 |
| 3 | **THE WARREN** | The city's service ways: ducts, cisterns, its machines' conduits | The sting | Hiding and crawling | 2:00 |
| 4 | **THE TERRACES** | The city's tiers round its great shaft, open, high, dry | The chute | His running jump; descents in steps | 2:00 |
| 5 | **THE GARDEN** | The crown: halls of carried keys, and a dry garden under glass, the sea's light falling through | The keys | Carrying | 2:00 |

**1. THE SEA GATE.** *The opening (about 45 seconds, safe, no creatures that strike):* black; the grey theme carrying
on from the Wreck's end card; the gate's last boom behind them (the deep one, heard, never seen again). Her dull light,
then the city answers it: runes waking down the passage's walls, one after another, teal (the makers' thread from the
Hold, now the city's own way: pulses running along studs to where he must go). It teaches the city in two things,
each once: **a door she opens** (her touch-plate, as ever: the keys still work) and **a lift** (the makers' platform on a
column, his weight starts it: the city climbs for him now). No ladders: no new moves (the owner's). And **a lamp-crab**
(below) in a fallen lamp: the first living thing, and the first light note. Then **the view:** the passage opens on
the city's great shaft, tier on tier of the makers' city rising out of black water into the dark, and far above,
faint, the garden's light. The goal shown, from the very bottom (the owner's lesson from the Wreck: show what they're
aiming for and where it is). The old voice: THE END IS NEAR. And a line of his.
*The swing fails (early, hard):* the first gap, between the shaft's sea wall and the next quay, a makers' ring over it,
too wide to jump. Whether he jumps for the ring or falls short, she shoots and takes it **on her own**, as she caught
him over the causeway's break the first time in the Wreck (a rhyme the player will feel): the web, the stick, the draw
in under the ring, the stretch, and at the stretch her grip gives. The tentacle slides off the ring and whips back
limp; no ping. He drops into the pit under the gap (a dry dock, about two tiers deep): a jolt, crouched a beat, no
harm, and he turns and looks at her. She has gone a step darker and slumps a row. The screen does not shake (that was
the breach's). A saved checkpoint where he lands.
*Pushing (his answer):* the dock's old blocks, the Coral's kind, used as he learned them, now harder: a two-block stair
out of the dock onto the far quay (forward: the loss costs nothing behind). Then **on**: blocks through the rest of the
chapter as the way up the docks (a block pushed off a quay drops into a channel and is the bridge; a block under a
lift's column stops it at a tier). Her other powers still work and are used alongside: a short glide, a door, one
creature she stings. Ends at the drowned streets' first stair down into the water: the card.

**2. THE DROWNED STREETS.** *Breath's last good use:* he wades in and she rises over his helmet as in the Deep Run;
a free stretch under water, no bar, the street's makers' lamps in the murk. *Breath fails (slow):* in a flooded
crossing, in sight of a room of air, she slides down off his glass onto his pack, a string of bubbles; he reaches back
and holds her in place for a moment. **The AIR bar** fades in, full (his suit's own air, the Conch's and the Reef's
bar): she had been breathing for him. A saved checkpoint at the room of air ahead. *His answer:* the race between
rooms. The streets are flooded to their ceilings; above the waterline are the makers' rooms of air (dry floors,
runnable). He runs the dry rooms (his run doesn't work in water: section 3), drops into the flooded doors, walks and
water-jumps the shortest line to the next room, its stair up into air filling the bar. Reading the route is the skill:
the clock is his own breath. **Numbers (Proposed):** a bar of 20 seconds; the longest flooded stretch about 12 by the
best line, about 15 by a first try's; never two long ones without a room between. **Running out** (the Conch's rule,
failure costs ground): he blacks out and wakes in the last room of air he breathed in. Eels in the pipes (below),
stung while she still can, so air and creatures together. Ends on dry stairs climbing out of the flood: the card.

**3. THE WARREN.** *The sting's last good use:* a scuttler (below) comes for him; she lashes, it flees, as ever.
*The sting fails (protective):* in a cistern hall, the next one comes; her tentacles come out short, a dull spark, no
crackle. It flinches, a beat, and that beat is all she gives him; he turns his back to it to shield her and the
nook beside him (built there for this) is his. A saved checkpoint in the nook. *His answer:* hiding (still in a nook,
as in the Hull; she dims herself, what's left of her light) and crawling (the service ducts, 20px, where scuttlers
can't follow). **The scuttlers are drawn to light,** so her shrinking light is the bait: the hiding is shielding her.
Caught: hauled back to the last checkpoint (ground, never life). Her chute and keys still work: a glide out of a duct's
mouth across a hall; doors.

**4. THE TERRACES.** *The chute's last good use:* out of the warren onto the open terraces, a long glide down across the
great shaft to a far tier: the most beautiful glide of the level, and the last. *The chute fails (nothing):* the next
step off an edge, a drop of one tier onto a balcony right under it. She doesn't open. Her bell stirs on his back and
sinks. He just falls, the short way, lands, crouched a beat, and looks over his shoulder. No collapse, no shake, no
spectacle: the horror is that nothing happens. A saved checkpoint on the balcony. *His answer:* the running jump,
measured: gaps between the tiers' quays at 50 to 55px (only a full running jump; section 3: 56px), each with a clear
run-up of 80px or more; and **descents in steps**: drops he takes a ledge at a time, because overshooting a ledge drops
him to the court far below, and the stairs back up are the cost (15 to 30 seconds, never below the checkpoint). Her
keys still open the terraces' doors. Ends at the crown's first hall: the card.

*Changed (the owner's, 2026-12-15; section 9):* **the Garden is no longer part of the Lost City.** It is a level of its
own, the precursor to the final level (the Stair). The keys still fail in the crown's halls (below), and the chapter
ends at the city's lift out: there she goes still (he feels her last stir stop and takes her into his arms) and the
old voice says YOU ARE ALONE as he enters the lift (the owner's words, 2026-12-15: the harsher line, kept; it was YOU ARE ALONE..., at the
mural). The flower, its mural and the walk through the garden move to the Garden level. Below
is as it was agreed, for its halls.

**Decided (the owner's, 2026-12-15, after the merge): there is no chapter 5.** THE TERRACES, as built and reworked, is
the end of the Lost City: her keys already died there (the dead doors), and its end is the slip, the catch and the
glass lift up out of the city, into the white. The Garden level comes next. The crown's halls below are not built.
Nothing in the Terraces changes until the owner's play-through is done. **The old voice's YOU ARE ALONE shows as he steps
into the lift** (the owner's, 2026-12-15, replacing "at the Garden's start"): the doors shut, the car holds still
while the line plays (about four seconds), then the chime and up. **The line is heavenly** (the owner's, 2026-12-15: "It
shouldn't judder. It should be heavenly... It is the key message of the game"): gold letters, each lit in turn with its
own soft glow, breathing, never shaking; it stays on screen up through the white and the end card (now THE LOST CITY on
white, a pale box; THE GARDEN dropped 2026-12-16, every end card its level's name alone) and into the Garden, where it fades as the flower comes into view.

**5. THE GARDEN.** *The keys fail (reaching):* the hall's door; she reaches, slower than ever, the tentacle stopping a
hand short of the plate, and falls. He waits for her a moment; nothing. Then he sees what the makers left beside every
door here: a socket in the floor and, nearby, a key stone, worn smooth by use. A saved checkpoint at the door. *His
answer:* carrying (the kit's stones and sockets): each door's stone found and carried to its socket, through a
chapter that asks for everything he has left at once: pushing, his air in one last flooded cistern, hiding from the
last scuttlers, the running jump, carrying (a tenth slower, as
ever). The hardest stretch of the game, and his alone. *The garden:* the crown's dome, dry, ribbed glass, the
sea's light falling through from above (they are near the surface but not through it: section 1 keeps that for the
final level). Plants grown wild under it; the flower on its stem in the light, pink, the only warm colour in the city,
the mural's own drawing (the rule of the coral, kelp and pearl). *The mural:* beside it. She reaches for the flower and
can't lift it; her tentacle lies on it. He picks it himself (Down, as carrying), walks to the mural and puts it in
himself: the first ingredient she doesn't place. It lights pink; the five lit; the sonar's ping; the cracked sixth.
Then the second turn: she goes still. He feels it (her last stir stops), takes her off his pack into his arms, and
stands. The old voice: YOU ARE ALONE... *The walk (the owner's: "Carrying Jelly through the garden should be beautiful,
in warmth and tenderness. She should have weight and feel lifeless"):* he carries her through the garden to its far
door, played, about twenty seconds: slow, no run, no jump, nothing in the way; her weight in his step (shorter strides,
a lean back), her tentacles hanging and swinging with his walk, never moving of themselves; the garden's light warm on
them both, petals falling. At the door, fade, the end card. The final level begins from that pose. (My reading of the
owner's words; it is short and empty of obstacles so that the final level's first obstacle with her in his arms is
still its own.)

*Her look, step by step.* Six states, one per loss and her start, each held from its loss to the next (`JELLY.dark`, 0
to 5, saved with the checkpoint): **0** the Wreck's flat grey, sagging (as she ends it). **1 to 4** the grey deepening to
slate, then charcoal, then near black; from 2 on it turns **glossy**: a hard white highlight along her bell's top, a
second smaller one moving as she stirs, and a faint oily sheen (violet to green, thin) at her rim, so she reads as wet
and alive, never flat. A row lower each loss, tentacles hanging longer, stirring less. **5** (the keys gone): black, the
highlights the brightest thing on her, barely stirring. Her **light** shrinks a step each loss (30, 26, 22, 17, 12, then
out as she goes still), cooler each time. *Readability:* a black jelly on a dark background is the risk, so the city
pales as it rises (below), she gets a thin cool rim light from the city's runes, and her highlights never go.

*The city's look (pure makers': no ship, no cerise).* **Decided (the owner's, 2026-12-14, after the first build):
"stream lined, beautiful, technically similar to magic (the runes!), not straight lines and metal pipes everywhere. The
vents in the early levels work because they're not like that."** The makers of the early levels (the well, the spouts,
the Coral's lift), not the Wreck's machinery, which was theirs bolted onto a stranger's ship: their dark stone (her
doors'), smooth and seamless, rounded where it turns free; a lip of the spouts' pale cut stone along what he walks on, a
thread of their light set in it, small lenses along it; standing stones with lit bands and her glyph's bell (the well
mouth's; a tall one banded only at its head, never like rungs: there are no ladders); alcoves the shape of her door
holding columns of their runes; oval medallions carrying her glyph; rings of light (the well's) and braided columns of
it (the Coral's lift); a swan's neck of stone holding the ring out on a strand of light. Their light is their
machinery: no panels, rivets, girders, pipes, gadgets. Far off, the city in flowing terraces, domes ringed with light,
slender spires lit at their tips, arched bridges. Old: stained from the lips, chipped, moss, sparingly. Their edge
light (white-teal on top, teal down the sides, black under). **Wet to dry, dark to light:** the sea gate and the drowned
streets blue-black, lit only by runes and her; the warren close and dim, its machines still turning; the terraces open,
pale stone and silver, a cool light from far above; the garden bright under glass. So as she darkens the world lightens
round her: she stays readable and the contrast says what's happening. **What the makers were, shown, never said:**
everything is built for bodies like hers (doorways tall and rounded like a bell, touch plates where a tentacle would
reach, ramps beside stairs), and the key stones by every door, worn smooth, say they built for those of their own who
could no longer reach: for the old and the weak. Statues on the terraces: tall, bell-headed, robed (the frieze's
figures), seen closer than before, still veiled. The full answer stays with the final level, as the watchers' does.

*Creatures.* No octopuses (left behind with the deep one). New, as section 1 asks:
- **Eels** (the drowned streets): long, pale, living in the makers' conduits (round-mouthed, the Crags' kind: not pipes, per the look above); a light in the conduit's mouth and bubbles
  (the tell), then a lunge across the street. While she can, she stings them (the sting's rest, as in the Wreck); one
  drawn, the next gets through: he's knocked back along the street (air and ground lost, never life).
- **Scuttlers** (the warren to the garden): the city's scavengers, armoured, the size of a big dog, many-legged, who
  hoard the makers' shiny fittings in heaps (comic: one runs off with a lamp, one fights another over a bolt). Drawn to
  light. Their tell: their eye-stalks turn and glow; then they come at a scuttle. Caught: hauled back by the ankle to
  their heap, then he walks out (the last checkpoint at worst). Can't crawl, can't climb ladders or ride lifts.
- **The lamp-crab** (the light note, section 4's rule): small, shy, living in a fallen makers' lamp it drags about; it
  follows him in the opening, flees from the first scuttler in the warren, and is in the garden at the end, peering at
  her. Warm, never useful: it lights nothing he needs (Pillar 2: no stand-in for her light).
- **The watchers:** not in the city (the gate shut them out). Seen once, through the garden's glass, high above, in the
  sea's light, waiting.

*The old voice (the owner's words).* Two, as the Wreck has two, each meaning more in retrospect (as its lines always
have): **at the view** in chapter 1, THE END IS NEAR; **at the lift** at the end, as he enters it, YOU ARE ALONE (changed, the owner's, 2026-12-15: it was
**at the mural,** after she goes still, YOU ARE ALONE...). None at
the losses: they are hers and his. Barnes's own lines (drafted by me when built, the owner's to rewrite): at the view, and once in each chapter
after the loss, a few words at most (e.g. "HANG ON, JELLY." / "I'VE GOT YOU."). Password: the owner's.

*The music.* The grey theme carries in from the Wreck's end (D minor, 52; song `grey`). **Each loss takes a voice out of
it,** so the music loses what she loses (Pillar 1): the breathy lead goes with breath; the slow heartbeat thins with the
sting and stops with the chute; the glass and the pads thin, chapter by chapter; by the garden the tune is a single line
of notes. **The city grows into the space she leaves:** its own drone (the makers' machines, a low organ-like hum in
fifths, not her key's) rises chapter by chapter, colder, so the level never goes silent, only lonelier. In water the
music is muffled (as in the Hull), with his breathing over it once the bar is back. **The flower's theme (the owner's: "Delicate, bright, summery, beautiful. A reflection of the Landing track. But very
short. Only whilst collecting the flower itself"):** its own brief song, from the moment he picks the flower until it is
in the mural, about ten seconds: the landing's tune in its colour, high and light, then gone. Then nothing: she goes
still in silence, and the walk through the garden is the city's hum and his steps. (It replaces my proposal that the
grey theme come home to D there.)

*Jelly's eggs, two (the last of the ten).* Both found by his own skills, never by a power she may have lost, so neither
is ever behind a loss. **The drowned streets:** in a flooded side room off the race, just reachable on one bar by the
best line and back to air: a detour that tests his air. **The garden's halls,** hard to find (the owner's): behind a side door that wants a
spare key stone carried from out of the way: the makers' nursery, a room of empty egg cradles, one still holding her egg,
glowing faintly. (It says something about the makers and the eggs without a word; the one risk is that it says too
much before the homecoming. My recommendation is to keep it.)

*Checkpoints (failure costs ground, never life).* Two a chapter, saved, as in the Wreck: one at each chapter's card and
one straight after each loss (rule 3), plus a third where a chapter runs long (the drowned streets' last room). Each a
ratchet where the ground allows (a lift that won't go down again, a stair that seals). A fall, blackout, lunge or grab
costs at most the climb back to the last one (15 to 30 seconds, never more than 40). **Her state is saved with the
checkpoint** (which powers are gone, her colour, her light), so resuming mid-level is exactly where she was; a replay
from the level select starts at the sea gate with her grey and every power but the swing's last ring still to lose.
Test play: Left/Right on the row picks chapter and checkpoint (as the Wreck), its own save.

*Rhyme, not repeat (Pillar 7): how each obstacle here differs from its echo in the final level.* The rule: here every
obstacle is **mastery** (fast, precise, his whole body, her still on his back, the run his); there every one is
**weight** (slow, no run, her in his arms, the burden itself the difficulty). The final level's design is its own;
these are the lines it must not cross back over.

| Here (losing her) | There (carrying her, still) |
|---|---|
| Pushing: puzzles of where (stairs, bridges, stops), several blocks, quick | Pushing with his arms full: he must set her down to push, and go back for her. Few blocks, heavy, slow |
| Air: a race, run in the dry, route-reading, a bar of 20 seconds | If air is used there at all (section 6, Proposed): short, shallow, at a walk; the fear is for her, not the clock |
| Hiding and crawling: creatures that hunt, timing, her dimming herself to hide him | Her light gone: hiding in true dark; crawling with her in his arms, slow, short |
| Jumps: full running jumps at their limit, measured descents | No run: walking jumps only (37px), few, and every drop a careful step down |
| Carrying: key stones to sockets, a puzzle of which and where | Carrying her: the condition of the whole level, not a task in it |

*The reach check's states (`L.reach`, tests/reach.js).* One state per stretch between losses, each with the powers she
still has then, each started at its loss's checkpoint, and traps judged with those powers only:
1. **The opening, everything:** the first gap's near lip reachable; its far quay **not** (no running jump, glide or
   other route crosses it, so the loss always plays: the ring is scripted, `anchors` off for the check).
2. **The pit, no swing:** out of the pit, the chapter's end, every block stair (`everyStateSpots`, as the Coral).
3. **The drowned streets, no swing:** every room of air and the chapter's end; the egg. Air isn't modelled by reach, so
   the level's own test (`tests/lostcity.js`) walks the best line between rooms on an autopilot and checks it against
   the bar with a margin (no stretch over 60 per cent of a bar by the best line).
4. **The warren, no swing or breath:** every nook and duct, the chapter's end (the sting can't change ground).
5. **The terraces, no chute** (`noChute`, as the Deep Run): every quay and the chapter's end; no drop that strands him
   (traps); every fall lands at or above the checkpoint.
6. **The garden, no keys:** sockets empty, its doors shut (the mural **not** reachable); stones set, open (reachable);
   the nursery's egg.
And across all of them, the owner's rule as a check: **after each loss, every later state is run with that power off,**
so nothing ahead can need it; and no state leaves him stuck.

*Conflicts, settled (the owner's, 2026-12-14), each rewritten where it stood.* (1) The air bar comes back in the
Lost City, not the final level; running out is the Conch's blackout, waking in the last air (sections 4 and 6). (2) No
swimming in this game (the owner's): he runs the dry rooms and walks and water-jumps the flooded ones. (3) The opening's
safe stretch teaches the city, not climb (section 4). (4) She fails five times there and never comes back (section 4's
rationing note). (5) The chute is seen working again in chapters 1 and 3, and fails quietly, unlike the breach. (6) Two
old voice lines here. (7) The stale note on climb as her teal touch, marked. (8) No ladders: no new moves (the
owner's); lifts, stairs and blocks. (9) The garden stays under the surface: the final level climbs out of the sea.

*Building it: a chapter at a time, a play test between.* Chapter 1 first, as the slice that proves the
pieces the rest stand on: the level in tiles from the start (the Wreck's plan); the losses as one saved state
(`LC.lost`, what each switches off: anchors, `noChute`, `sting`, the air bar on, doors needing sockets); her darkening
and glossy pack (`JELLY.dark`); the grey theme's layers; the city's painting. Then one chapter per round, each with
`tests/lostcity.js` growing, `reach.js` on the level (number 8), and the Workbench updated.

*Answered (the owner's, 2026-12-14).* 1. No swimming in this game. 2. The old voice: THE END IS NEAR (the view), YOU ARE
ALONE... (the mural). 3. No ladders, no new moves; pushing blocks, yes. 4. The flower gets its own brief theme (above).
5. The nursery's egg, hard to find. 6. The chapter names as proposed; the walk through the garden in his arms (above).

**Built (2026-12-14), chapter 1, THE SEA GATE (`game/city.js`, `game/city-art.js`; her darkening in `game/jelly.js`;
the grey theme's layers in `game/score.js`), for the owner's play test.** West to east, about two minutes: from black
inside their gate (its portcullis down), the boom behind, the card; the passage, its runes waking as her light passes;
her door; the hall, the lamp-crab (out to look at her light, into its lamp when he comes near); their lift (stood on, it
rises) up to the quay; the view past its arch (the camera up the great shaft about 1,050px and back, the dark lifting to
see it: tier on tier of their terraces, bridges, the garden's light falling from the top; his line, then the old voice
THE END IS NEAR; a key cuts it short); the crane's ring over the first gap: off the quay's end, jumping or falling, she
takes it on her own, holds, trembles, slips, whips back limp; no chute; he lands crouched in the dry dock, the camera
settling on him, and looks at her: a step darker, slumped (a saved checkpoint; the grey theme a little thinner, the
city's hum under it). The pit: the dock's block pushed east against the shelf is one high (a block short); the shelf's
pushed west onto it makes two: out onto the far quay. A block pushed wrong sinks and comes home. Then their duct, too
low to jump in, its block pushed on through; the glide off the quay's broken end down to the lower pier (walked off,
he falls short onto the sump's steps and climbs back); their lock (her door), in, the fade, THE DROWNED STREETS, the end
card. Resumed or restarted, at the dock. `tests/lostcity.js` plays it; `reach.js 8` checks it (five states).
*Where it differs from the plan above (mine, for the owner to rule on):* (1) the chapter's later block beats are one
block in a duct, not a block dropped into a channel as a bridge or one stopping a lift; (2) no creature she stings yet
(the lamp-crab is harmless): her sting is unused in this chapter; (3) it ends at their lock, not at the stair down
into the water (that stair can open chapter 2); (4) it is painted as one band, not tiles yet (tiles when the level
climbs); (5) the losses are per checkpoint (`LC_CP[].lost`), not yet one saved `LC.lost`; (6) his line at the view
and the password were stand-ins (now the owner's: HOW IS THIS EVEN POSSIBLE? and VISTA). Also changed: the
Wreck's end card now reads ON TO THE LOST CITY; the test area is level 10. *Repainted the same day* in the early
levels' makers' look (the owner's, above): the Wreck's girders, panels and pipes taken out. *After the owner's first
play (same day):* every roof's underside now shows (a lip of the pale stone with a thread of their light in it, where
it had been black), so he sees what he hits his head on; the passage and the lock are 60px high, under his jump (about
70px), on purpose as low rooms; their lift is now the Coral's exactly (34 by 6, its stones, rings and light, drawn by
the same code, `drawMakersLift`), mirrored only because the quay is east of it; when her grip fails he first hangs
under the ring, arms up, swinging in to rest, unable to move, about a second and a half, the creaks quickening,
before she lets go; and a crawl (the skill remembered): a fallen dome of theirs on the far quay, 20px under it.
*After the owner's second play (same day):* the lift is gone from the hall; in its place the early levels' own way up,
the kit's unchanged: a stone of hers lying in the passage, carried to a socket in the hall floor, wakes a vent (the
kit's spout, dry: her light without water, recoloured for the dark, humming), which carries him up and off onto the
quay; the guide light points to the stone, then the socket. The duct's block was a chore by design (departure (1)
above: pushed through only to clear the way); now it is the chapter's puzzle: heavy (he heaves it in surges, about
two-fifths his walking pace, leaning longer before it moves; the owner's: it gives as it goes, near the other
blocks' pace by the duct's end), and beyond the duct it drops into a slot cut for it at
the foot of a terrace, as the step up (the terrace is out of his jump without it); seated, it lights, and the back of
the city wakes in her healthy teal: a seam of light runs from it up the terrace and across to their lock, the bells,
studs and lenses glow, and the glide to the lower pier now leaves from the terrace. The lock's disc on the back wall
glows: three turning rings of light and a wave of runes round her glyph. The look (the owner's: "pixels for things,
smooth for light"): things stay in the game's pixels; light and air are drawn at the screen's resolution: soft
blooms in place of stepped glows, a halo baked round the pale lips, banks of mist, the garden's rays, drifting dust,
a vignette, the shaft scrolling smoothly. The music: the grey theme in the black behind the gate; as the passage's
runes wake, the Lost City's own theme takes over at a bar line: E, a slow 6/8 lullaby on a detuned music box over a
drone, a wordless ghost of a voice answering, a tritone of glass, a heartbeat; a layer goes with each loss. In the
jukebox. `reach.js 8` now checks six states (the stone where it lies; the vent blowing; in the dock; one high; the
duct's block in the duct; seated, all reachable).
*After the owner's third look (same day):* the view is now a vista's spot (the engine's own marks, as in the
early levels: the pool of light, the motes, the eye that opens as he stands still), on the quay under the arch, so
players know to stop there; walked past, it waits. Stood on, the view goes up the shaft five times as far as before
(the world's camera stops at its old height; past that only the shaft moves): the city goes on up and away, tier on
tier, smaller, hazier and backlit the higher it is, their great towers standing through many tiers, bridges, countless
lights, mist banks passing, to the garden's light at the very top. That tall picture is painted a little each frame
while he comes along the quay and dropped as soon as the view is over (never kept). His line is the owner's: HOW IS
THIS EVEN POSSIBLE?, then the old voice, THE END IS NEAR. The password is VISTA (the owner's; RUINS was mine, and
wrong: the city isn't in ruins). *Mine, for the owner to rule on:* the view is now optional, like every vista, so a
player who walks past never hears THE END IS NEAR.
*After the owner's fourth look (same day): "It's not very tricky, is it? ... quite spaced out ... not a lot of verticality
for such a tall city ... we should really see all of Jelly's powers used within this first section, so that we can feel
them when they're taken away."* **Decided (the owner's answers to my proposal, same day):** climb the second half;
the creature drops from above; the watchers fully formed here; and no breath in this chapter ("we've lost the sling in
chapter 1, let's leave it at that. Breathe should be for chapter 2. So chapter 1 needs to end in deep water").
- **Why it read flat (mine).** The whole chapter sat in a band 310px high in a city 4,400px tall, each beat followed by a
  long empty walk, every puzzle with one answer visible at once.
- **The climb.** The first half as built (passage, door, vent, quay and view, the swing failing, the pit). Then a
  switchback up the sea wall's tiers, about 260px above the far quay (from the dock's floor, 360):
  1. *The crawl* (as built). Crawling, he can't run: the first creature drops from the fallen dome's underside onto
     him, and she stings it.
  2. *The terrace* (the first tier): the heavy block into its slot as the step (as built). A pillar of the sea wall now
     closes its east end (no way round the climb).
  3. *The second tier,* back west over the duct: a jump up from the terrace. On it, a vent and its socket; the vent's
     stone lies on the terrace below. Carrying it he can't jump up, so he sets it in a thin jet of her light on the
     terrace that lifts only stones (the Shallows' rule): it carries the stone up onto the tier. Then he follows,
     seats it, and the vent blows.
  4. *The third tier,* east again: the vent carries him up to it. A gap at its end, too wide for a standing jump: a
     running jump across to the high ledge. Missed, he drops back to the second tier.
  5. *The high ledge:* the second creature hangs under an arch over it and drops as he lands; she stings it.
  6. *The glide* (the chute's good use): off the high ledge's end, east and down past their hanging bells to the lower
     pier. Falling short, the sump's steps lead back up.
  7. *Their lock* (her door: the keys). Inside, the old stairs go down into deep water, black and still, the drowned
     streets under it. He walks down into it: the fade, THE DROWNED STREETS. (Chapter 2 opens wading in: breath's last
     good use.)
- **Her powers in this chapter:** the keys (two doors), the sting (twice), the chute (the long glide, short ones off the
  tiers). The swing is lost; breath waits for chapter 2.
- **The creature (a name to come; "the gloam" for now):** jelly-like, not a Jelly. A soft hanging lump of translucent
  jelly the size of his helmet, no bell, no tentacles, an oily violet with a sick yellow light inside. It clings under
  roofs; when he comes under it, its light brightens and it sags (the tell, as the lancer's coil), then drops, drifting
  toward him. Her sting meets it: it jolts, shrinks and fades to nothing as it falls (the Reef's first stung lancer:
  hurt, gone for good). He is never harmed.
- **The watchers here (changed, the owner's: they had been shut out by the gate):** fully formed jellyfish now: a bell,
  a soft pulse, trailing tentacles, teal and healthy, hovering where they perch and flying ahead to the next place,
  calling in their usual ways (A as one comes into view, B leading him on, C now and then), and watching each creature
  and each step of the climb (startled by a sting, then back). Beside her, darkening, slumped: the contrast is the
  point. This shows their full form here, not in the final level (the owner's). **Decided (the owner's, 2026-12-16):**
  the flock calls A once for all of them, not once each (it had sounded three or four times in a row as each came into
  view): "in this one case the rule should be broken". The rule stands everywhere else.

**Built (2026-12-14), the climb, the gloams and the watchers (`game/city.js`; `game/city-life.js`; drawn in
`game/city-art.js`):** to the plan above; where it differs, marked *(mine)*.
- **The climb** as planned: the terrace's east end closed by the sea wall's pillar; the second tier a jump up from the
  terrace's far end; the jet (dry, thin, stones only) beside it; the second vent at the tier's west end; the third tier;
  the 52px gap (a running jump, with about seven frames of take-off; a walking jump falls short, back onto the second
  tier); the high ledge under its arch; the glide; their lock; the stair down into the water.
- *(mine)* **The third tier's west end is a buttress down to the second tier,** and the vent rises against it, as the
  first vent rises against the quay: he is carried up and over, holding either way. A free-standing vent threw him off
  west over the whole city. A wall behind the buttress stops a glide back over the first gap.
- *(mine)* **The lower pier, the lock and the water sit 170px higher than in the first build.** The glide loses about
  0.4px for every 1px forward, and from the high ledge to the old pier it would have needed 800px. There were 180.
- *(mine)* **Two bells, not a bell and a column.** The column in the sump split it in two (a trap). The first bell is
  hung low enough that the glide sinks under it (he slides down its face, or lets go); the second hangs low on a long
  chain, and the glide passes over it. Either can be stood on.
- *(mine)* **The first gloam hangs under the second tier just past the fallen dome,** not from the dome itself: it wakes
  as he crawls out and drops as he stands.
- **The gloams:** wake (light swells, it sags), drop and drift toward him, stung: a jolt, shrinking and fading, gone, and
  gone for good after a Restart. If her sting is resting, it slaps his helmet (a shove), splats, and pulls itself back up
  to its roof. They never drift into rock.
- **The watchers:** four teal jellyfish, perched over the quay, the dock, the climb, the high ledge and the pier, each
  group by how far he has come. They fly on ahead one after another with the here call; chat now and then; a sting
  startles them.
- **The end:** down their stair into the water: the fade, THE DROWNED STREETS. The water is drawn over him (dark,
  its surface lit, glints).
- **Not done yet:** the gloams' name; their colours read more rose than violet in the dark (to tune after play).

**Decided (the owner's answers, 2026-12-14): chapter 2, THE DROWNED STREETS, in detail.** My proposal, with the owner's
four answers: a bar of 20 seconds; the centrepiece is air you plant; the watchers stay above water; east, through
the lock. The agreed outline
above, with chapter 1's lesson applied from the start (tricky, close-packed, tall, every power she has left used before
it goes).
- **Where:** east through their lock. The level grows east (3,200 to about 5,600 wide) and a little deeper (the
  streets sunk to about 300px under the waterline). One waterline for the chapter, chapter 1's stair water at 4030
  (the engine's `LEVEL.water`, limited to the chapter by `waterX`): the city's buildings rise out of it, and their
  floors above the line are the rooms of air. Under water he walks at half pace, water-jumps about 70px and sinks
  slowly (the Conch's water), so the flooded streets are vertical too: up over fallen columns, down into sunken courts.
- **1. The free swim (breath's last good use, about 30 seconds).** Down the stair, she rises over his helmet (the
  Deep Run), no bar. A deep sunken avenue, the makers' lamps in the murk; the watchers stay above water (the owner's),
  waiting in the dry rooms and on the buildings' tops above the waterline as in chapter 1. Up over fallen columns, a long slow sink into a sunken court; an eel lunges
  from its conduit and she stings it.
- **2. Breath fails (slow).** In a flooded crossing, a room of air in sight up a stair ahead: she slides off his glass
  onto his pack in a string of bubbles; he reaches back and holds her a moment. The AIR bar fades in, full. He walks
  up into the room of air: a saved checkpoint.
- **3. The race, rising.** A tall flooded block with rooms of air stacked up its side at different heights: from each,
  down into the flood, across, and up into the next. Two lines each time: a short one past an eel's conduit (she
  stings the first, but her sting rests, so two close together means one gets through and knocks him back: air and
  ground lost) and a longer, safer one. Her doors under water take her time, and his air.
- **4. The centrepiece: air you plant (the Conch's vent and stone, pushed further).** A sealed hall too long for one
  breath. A vent halfway along it, dead; its stone in a room of air behind him. He carries the stone down through the
  flood (slow, his air going), seats it, and the vent fills a dome over itself: the stepping-stone of air that makes
  the hall crossable. Out too soon and it's half full, and the watchers turn away (the Conch's tell).
- **5. The egg:** in a flooded side room off the race, reachable on one bar by the best line there and back.
- **6. Out of the flood:** dry stairs up out of the water; a glide across a light-well (the chute, still hers); a door
  she opens; the card THE WARREN. Checkpoints: the card, the first room after the loss, the last room.
- **Numbers (to set in play):** a bar of 20 seconds; the longest dash about 12 by the best line, about 15 on a first
  try; never two long dashes without a room between. Running out: blacks out, wakes in the last room he breathed in.

**Built (2026-12-14), chapter 2, THE DROWNED STREETS (`game/city-streets.js`; its shapes in `game/city.js`, its look in
`game/city-art.js`):** to the plan above; where it differs, marked *(mine)*. The level is now 6900 by 4480.
- **The free swim:** down their stair the card and a checkpoint (the stair); as his head goes under she rises off his
  pack over his helmet (the Deep Run's bell) and breathes for him; no bar. The sunken avenue (two fallen columns, water
  jumps), the long slow sink into the court; its eel lunges from its conduit and she stings it from his helmet. About
  40 seconds, not 30.
- *(mine)* **She is over his helmet only while his head is under.** Back up their stair out of the water she settles on
  his pack again (her chute works there), and rises again as he goes back in.
- **Breath fails** in the crossing, room 1's light up the stair ahead: a held scene. A string of bubbles; she slides
  down off his glass onto his pack; a step darker (`JELLY.dark` 2). The AIR bar fades in, full. The checkpoint is room
  1, saved as the scene ends (rule 3: she never fails twice).
- *(mine, for the owner)* **He turns and looks back at her; he doesn't reach back and hold her.** There's no
  reaching-back pose for him yet. Adding one means a change to his sprites (engine/hero.js). Say if you want it.
- **The bar:** 20 seconds under water; any air fills it (a room, the dome, his head out at an open surface). Running
  out he blacks out and wakes where he last breathed standing. **Decided (the owner's, 2026-12-16):** a blackout always
  puts the stone back where it began, on the hall's floor below room 2 ("That makes more sense to me, otherwise a player
  could simply jump off into the water and be stuck without a stone, if they don't pick it up. Especially given they're
  not expecting to see it right next to them"). From 2026-12-15 it had been left beside him where he woke. A seated stone
  stays; past room 3, it's seated.
- **The race:** room 1 to room 2 two ways. The short line drops onto a shelf past the eels' conduit: two eels hang
  at its mouth together, both lunge, she stings the first, her sting resting, and the second gets through (a shove and
  18% of his air). Jumping as they coil dodges both; following one back to its conduit as it swims home slips past. About
  12 seconds. The long line runs along the street's floor under the shelf (no eels): about 17 seconds.
- **The egg,** under room 1, on the street's floor: down a stair of slabs, to it, back up them into room 1, about 15
  seconds there and back.
- *(mine)* **The egg's room has one-way slabs** (he jumps up through them, Down drops through), and the shelf's west
  end is one. Thick ledges in the water had him bumping his head on every jump.
- **The sealed hall (air you plant):** too long for one breath (he blacks out, wakes in room 2). The vent's stone on
  the bottom just below room 2's east edge *(the owner's, after the first play: on room 2's floor it could be lost:
  step off before taking it and room 2 can't be climbed back into from the water)*, so he lands beside it; carried
  along the hall and up the vent's mound (steps low enough to climb carrying) into the dome over it; seated, the vent
  drinks the dome's water down in about 3 seconds and he breathes there. *(The owner's, after the first play: exactly
  level 4's vent and dome but for the colours: the makers' carved mouth beside the socket, the specks spiralling in,
  the dip and ripples, the air clear of the water, its surface and bright skin; its hum and chime.)* A blackout puts an unseated stone, held or dropped, back where it
  began (the bar, above). A stone left in the vent's mouth is drawn in front of it. Each half of the hall then takes about 15 seconds. Room 3: a checkpoint.
- **Out of the flood:** dry stairs up from room 3; the light-well, open to the shaft, a glide (her chute) to the far
  ledge; their door, she opens it; through it, the fade, the card THE WARREN, the end (for now a replay starts at the
  gate). Fallen into the well's water (too deep to breathe, its walls too high) he blacks out and wakes in room 3. The far ledge is rock to the bottom (the water stops at its face), and no arrow
  shows in the well.
- **The arrow** in chapter 2 is chapter 2's own: on east room to room, in room 2 to the stone below, carrying it to
  the dome, then room 3, the lip, their door.
- **The watchers** stay above the water (the owner's): in the lock's air over the stair, then room to room ahead of him.
- **Checkpoints:** the stair, room 1, room 2, room 3 (test play lists them as DROWNED STREETS).
- **Not built, for the owner:** (1) the watchers turning away when the stone comes out of the vent too early (they
  can't see under the water); (2) her doors under the water costing time and air; (3) the race rises only a little
  (room 1 at 4010, rooms 2 and 3 at 3990). The verticality in this chapter is down into the court and the egg's room
  and back up, not rooms stacked up a tall block. Say if you want the rooms stacked higher.
- **Art:** their drowned streets painted (facades of round-topped rune windows, the court's great medallion, standing
  lamps and lamps hung from the roofs still burning, the eels' round conduit mouths, the dome's rim and runes, tide-lines
  in the rooms of air, their door's arch). *Depth (the owner's, 2026-12-16: "make sure there's some parallax to
  separate background from foreground in this whole area"):* behind the streets, the drowned city further off
  (facades, domes and columns in the murk, a lamp here and there) at 0.6 of the camera's pace, seen through the
  streets' walls and the water; in front of him, now and then, a broken column or a chain of their rings, dark,
  passing faster (1.45). Their medallions repainted as carved roundels, her glyph lit in the middle (the old ones
  were a blurred ring). The water is the engine's now, with soft shafts of light down from the open
  surfaces (the well's brightest) and drifting motes. The eels are drawn as eels: long, dark, a pale belly, teal spots
  that burn orange as they coil.

**Decided (the owner's, 2026-12-14, after the second play): chapter 2 made a step up from level 4.** The owner:
the puzzles are very straightforward; it plays as a grander level 4, the same notes, with very little tension. Not to
be too difficult, but a step up. Two causes (mine, agreed): the air bar never bites (the race arrives at room 2 with
half the bar left, the dome's stone is seated with about half), and stone-to-socket is the centrepiece a third time
(level 4, chapter 1 twice). What's decided:

- **The makers' current (the Reef's, re-introduced in the makers' look).** The city's pumps still breathe: a surge
  east, a draw back west, about every five seconds (the Reef's tide, its rhythm). It's readable before it comes: a
  second before each surge, light runs along their conduits. Not water to fight blindly: a rhythm to read.
- **The streets (the free swim):** the current is there, and costs nothing (her bell is over his helmet). Where he
  learns to read it.
- **Room to room (the race):** the current matters. Leave on the surge and he's carried; against it he's held. The
  gaps tightened so a well-timed leave arrives with about a fifth of the bar and a badly timed one doesn't arrive. The
  tension is at the room's edge: watching the runes, choosing the moment.
- **The sealed hall:** a steady current against him. The Reef's rule: a stone in his arms anchors him. Without it he's
  swept back; with it he walks, slow and heavy. The stone is the anchor as well as the key (stone-to-socket made new).
  Seated, the dome is drunk down as now (level 4's).
- **The pipe, the chapter's climax (in place of the dry stairs out of room 3):** the makers' flume. He steps into a
  conduit's mouth and the water takes them both, fast, through the city's insides, the bar running. Grilles along it
  with pockets of air above them: Up as he passes snatches a breath. Miss too many and he blacks out, wakes in room
  3. It throws them out into the light-well (the glide, their door). About 15 seconds. Something he does, not
  something he watches (a ride with no input is dead time on every retry).
- **Not too difficult:** every room still a checkpoint; the current always telegraphed; a blackout costs one leg.
- **Order of building:** first the current and the tighter air (most of the step up, mostly the Reef's code), a play
  test; then the pipe (a new way of moving: the expensive part).

**Built (2026-12-14), step 1: the makers' current and the tighter air** (`game/city-streets.js`, `LS_TIDE`, `LS_ZONES`).
- **The tide:** every 5.5 seconds a surge east (1.3px a frame at its height) and a long draw west as strong, stronger
  than he swims: against it he goes back. Measured: room 1 to room 2 by the short line, left at the best moment, he
  arrives with about a sixth of the bar; left at the wrong one (4 of 11 moments tried) he doesn't arrive. A draw of
  1.25 or less never failed him; 1.3 is where it starts to.
- **The tell:** a second before each surge, light runs east along the threads of their lips under the water (a bright
  head, a long tail), with a low rush (the Reef's surge sound). The motes in the water drift with it, streaked when it
  runs hard.
- **The lee:** the sunken court, below the street, is out of the current (its eel's ground, where she stings from his
  helmet; somewhere to wait). *(Mine: the surge swept him past the eel before it could lunge.)*
- **The hall's race:** its west half runs west always (0.8, more than he swims), dashes of light streaming along its
  floor. Without the stone he never gets past its first stretch; with it he's anchored, at six tenths of his pace,
  and reaches the dome with about a sixth of the bar. A stone set down in it rolls back west to its home.
- **For the owner's play:** the long line, along the street floor under the shelf, is now the safer one: swept back,
  he can breathe at the egg room's open water and go again. That's reading the rhythm, but it makes the short line
  past the eels the brave choice rather than the quick one. Say if the long line should be harder.
- Reach doesn't run the current (it ignores air and carried stones as before).

**Chapter 2 done (the owner's, 2026-12-14: "This is it, this chapter done").** The flume (step 2 above) is not built:
the owner closed the chapter on step 1.

**Decided (the owner's answers, 2026-12-14): chapter 3, THE WARREN.** The owner's four answers:
- **One power: the sting** (as planned; the chute and the keys stay with chapters 4 and 5).
- **The shape (the owner's words):** "this one is all about losing the sting, so she needs to start by stinging plenty
  of enemies; they're swarmed by them but still moving forward; and then, just when it looks as though they're going to
  get through this, she loses that power, the sting goes, she gets darker, and Barnes has to absolutely book it." This
  replaces the plan's single scuttler before the loss and its hiding after it.
- **On east,** beyond the far ledge (the level grows wider again).
- **Merge chapters 1 and 2 to main** once the reach check passes.

My reading in detail (*mine, for the owner to confirm before building*):
- **Where:** through their door on the far ledge, the card THE WARREN: the city's service ways, dry, close and dim, its
  machines still turning (rings of light turning slowly in round housings, braided columns of their light running up
  through the floors), heaps of the makers' shiny fittings in the alcoves. About 2,400px on east, at about the far
  ledge's height, a few steps up and down but no climb (the climbing is the terraces').
- **The swarm (the sting at its best, about a minute):** scuttlers come out of their heaps as her light passes, in ones,
  then twos and threes from both sides, more as he goes. She stings each as it reaches him and it flees (the plan's
  "it flees, as ever"), and he keeps walking east: she wins every fight. Her sting doesn't tire in the swarm (no rest:
  it's her last good use, and a rest would make it a fight she loses before she loses it). The pressure is the
  numbers and the noise, not damage. The lamp-crab bolts from the first.
- **The loss (protective, as planned):** a long gallery, the far end lit, the swarm thinning: through. Then the last
  ones come out of the heaps ahead and behind; her tentacles come out short, a dull spark, no crackle; the nearest
  flinches, one beat. She goes a step darker (3: glossy charcoal, the first highlight) and slumps a row; he turns his
  back to them to shield her. The heartbeat drops out of the music. A saved checkpoint there (rule 3).
- **The run (his answer):** he books it east, the swarm pouring after him: a chase. They run a little slower than his
  full run and faster than his walk, so he has to build his run and keep it: low obstacles to clear with a running
  jump without breaking stride, a gap or two, a door she opens on the move (her keys still work). Caught: dragged back
  to the checkpoint at the loss (ground, never life; the loss itself never plays twice).
- **The way out (crawling, the plan's other answer, kept):** the chase ends at a duct's mouth low in a wall, 20px: he
  dives in on hands and knees, and they can't follow; their legs claw at the mouth behind him, eye-stalks glowing in
  the dark, then go. Quiet. The duct runs on to its end over a hall, and her chute (still hers) carries them out across
  it: the end of the chapter, THE TERRACES (for now, more to come).
- **Hiding:** dropped from this chapter (the owner's shape has no place to stop). The Hull has it; the final level has
  hiding in the true dark.
- **Scuttlers:** as planned (armoured, many-legged, the size of a big dog, hoarding fittings; drawn to light; their
  tell, eye-stalks turning and glowing before they come; one comic beat, one making off with a lamp). Can't crawl.
- **Watchers:** perched over the door at the card and over the hall at the end; never in the swarm or the chase.
- **Checkpoints:** the card; the loss. **Time:** about two minutes. **Reach:** a state for the warren, no swing or
  breath (the sting changes no ground); the chase is checked by the level's own test (he outruns them running; they
  catch him walking).

**Decided (the owner's, 2026-12-14): my reading confirmed, and the chute's last good use moved here.** "The chute to
the Terraces has to be the longest chute ride ever, to see the power at its maximum before it goes in the next chapter.
The ride should be graceful, beautiful even. Taking in the scenery (we need real depth and parallaxing at this point:
something that has been missing throughout the Lost City level so far)." So the chapter ends on **the long glide**:
out of the duct's mouth high in the wall of the city's great inner void, about 25 seconds across it under her (the
longest in the game: about 1,800px across, 700 down at her pace), down to the first terrace: THE TERRACES. Nothing to
dodge: a ride to look at. The void in real depth (`engine/depth.js`, as the Reef and the Wreck): the far city in
layers (terraces, domes ringed with light, spires lit at their tips, arched bridges, at depths 1 to 6, softer and
hazier the further), slow motes and their light falling, and near silhouettes passing between him and the camera. So
the glide can fall that far, the warren climbs as it goes east (a few lifts and stairs in the swarm, none in the chase).
*Mine, flagged:* the earlier chapters have no depth layers either; worth giving chapters 1 and 2 the same treatment
after this chapter (the owner to say). Chapter 4 (THE TERRACES) then opens on the chute's failure, not its last use.


---

## 9. The ending

**Decided (the owner's, 2026-12-15),** from the lift out of the Lost City to the end: two levels, **the Garden** and **the
Stair** (the final level), then the homecoming, a scene. It replaces what sections 1, 4, 5 and 7 said of the final
building, the device and the nursery (each marked there). The Garden and the Stair are built (2026-12-15, below); the
homecoming is not. What is still open is at the end, each with a proposal.

### The Garden (a level of its own)
Not part of the Lost City: its own level, the precursor to the Stair. The Lost City ends at its lift, where she goes
still. After the lift Barnes comes out in the Garden. Bright, white, no real landscape to speak of: we're beyond the
makers now. White and gold everywhere, intricately detailed. He carries Jelly: black, essentially dead. He hangs his
head as he walks; his pace is slow; the scenery is beautiful. The path through the garden is straightforward. And there
is the flower, alone and obvious: the only colour among the white and gold. He picks it, and there is the mural. He
places it, and everything fades to white. The end of the level.

**Decided (the owner's approval, 2026-12-15: "All brilliant. Let's do this. I'll adjust as required after seeing the
level"); built as below (`game/garden.js`, its look `game/garden-art.js`, her in his arms `game/her.js`).** Level 10,
THE GARDEN, about 75 seconds, flat, one road east (1,240 wide).
- **The white clears:** out of the lift's white, her black first, then him, then the garden. The old voice's YOU ARE
  ALONE is still on screen from the lift. Nothing moves until the first press.
- **The voices on the walk (the owner's, 2026-12-15):** "something to observe while walking slowly". After YOU ARE
  ALONE, every other line the old voice has said, in reverse order of their first hearing, each coming as he reaches
  its place on the way to the flower, dissolving from the one before (it rises a little as it fades; the next lights
  after it, letter by letter): THE END IS NEAR, YOU ARE A WRECK!, ARE YOU QUICK ENOUGH?, HAVE YOU GOT THE STRENGTH?,
  MIND YOU DON'T FALL!, CAN YOU CARRY THE BURDEN?, YOU WILL CRAWL IN THE END. About every three or four seconds of
  walking; walked back, the next waits. The last holds until he kneels to the flower, and fades as he does.
- **The walk:** held right, he walks: slow (a little under half his walking pace), heavy, no run, no jump, no crouch.
  Let go, and he finishes the step he's on, feet together, stands; after a breath he bows his head over her. Jump is
  the hitch: he holds her closer, his feet never leave the ground. Left walks him back to the white's edge, no further.
  His breath in the helmet, slower when he stands. Her tentacles swing with his walk (a pendulum on his step), never
  of themselves. She is still: black, glossy, no pulse.
- **The flower:** pink, the only colour. As it comes into view his head lifts. He stops before it. Down: he kneels (holding her in one arm: she is never put down), picks it and lays it on her bell. The flower's
  theme plays (about 10 seconds; her tune, the landing's, bright, unresolved on E over D). The haze over the mural parts.
- **The mural:** ivory and gold here, its carved jelly stone. At it, Down: he lifts the flower from her and sets it
  into the carving, then steps back to see it. The mural plays: four lit, the pink flashes in and stays, the cracked
  sixth flashes, holds and drains. **No ping** (kept for the Stair). Silence.
- **The end:** the white spreads out of the crack, her black last. **No card** (2026-12-15, with the Stair): the white
  holds her alone, where she was on screen, and the Stair begins from it (the owner's "straight after the Star Wars
  fade to white with only Jelly on screen").
- **Look:** white and gold, grown, not built: shapes from her own body (bells, threads, tentacle stems), light shafts,
  drifting motes, a blurred foreground. Barnes washed pale by the light; she is never washed.
  **The art pass (the owner's, 2026-12-15: "too pixelated - we need some honey light in here to set it apart a little.
  This is heaven. It should be a mystery. Add more blurred items in the foreground and some bokeh rich particles
  floating around"):** a lens's depth of field. Only his plane is in the game's pixels (his path, him, her, the flower,
  the mural); the rows behind him are soft, softer the further; the ground's face below his path is soft too. Honey
  light over everything but her: white at the heart, honey toward the edges and the foot, a bloom from above, slow
  shafts. Two rows of things nearer than he is, far out of focus and honey-dark against the light (bells on stems
  from below, gold threads and bells hanging from above), never low where he stands still. Bokeh drifting behind him
  and in front: discs of honey, pale gold and warm white with bright rims. *This is the Garden's own exception to
  "pixels for things, smooth for light" (the owner's rule for the look), by the owner's request: heaven is out of focus.*
  No watchers. The egg tally hidden. The arrow (after a long wait, 20 seconds) points to the flower, then the mural.
- **Password:** ARISE (the owner's, 2026-12-16; PETAL was the stand-in).

### The Pool (the final level; called the Stair below, its name until 2026-12-15)
**Decided (the owner's, 2026-12-15, second brief):** "I'd like to change the stair motif. Stairs are right for Jelly.
This should be a water level. Keep the colouring as is, remove the bath tub entirely. Have Barnes step down
automatically into white gold water, carrying Jelly just like he has been throughout the garden. Have the air bar
kick in after a while, count to zero and not cause a blackout. Two beats of "what does this mean?" And then Barnes
collapses, Jelly in front of him, within reach of an egg (a bigger egg than the others they've collected, but not by
much). Keep the golden crack, I like that. Jelly touches the egg, it glows, then she rapidly flashes through her
colours: from black to grey to white to teal but now with a golden sheen. Barnes's helmet glows with the same golden
sheen - remember pixels for objects, smoothness for light. And this sheen is pure anamorphic lens flare light). Jelly's
alive! She floats in the water. Another Jelly bursts from the egg. Our orange youngling, who warmly leaps onto Barnes's
backpack. More babies appear - one for every egg Barnes has collected through the game. Each one a different colour.
The doorway appears in the water, the one from the Landing level that glowed but wouldn't open. Jelly touches it, and
the three of them go through - appearing back at that same location on the Landing level." And: "I love the
background though. That's the best one in the whole game. Final form jelly-watchers."
*(Retired the same day: the long climb, the slowing and the crawl, the glass bath, the one action at it, and the rising
out of the water. The first brief, for the record: a white stair with gold trim, the Garden's pace slowing from
halfway to a crawl, seven watchers coming as he climbed, the one action of putting her in the bath and following.)*

**Built as below (2026-12-15; `game/stair.js`, its look `game/stair-art.js`).** Level 11, THE POOL (named THE STAIR until 2026-12-15), about 57
seconds. It plays itself: no key does anything.
- **Out of the white:** the Garden's white, her alone on it on the very pixel she was on (Decided, the owner's,
  2026-12-16: she had jumped about 60 pixels across and 30 up); he fades back in holding her; the place comes out of the
  white round them, the camera still; then, as he walks, it drifts to its own framing. No HUD, no tally.
- **The water:** a short white floor, gold on its edge, then eight white steps down, gold on every edge, into still
  water level with the floor, white and gold: a warm tint, slow shafts from the surface, caustics on the bottom (light,
  smooth), its surface a line of white and gold (pixels). The first Stair's colouring and its background kept: the
  white, the pulsing gold light (over the egg now), and the final-form watchers, seven, coming as he goes, faded and
  gold-edged, their lights turned to him. The ones below the surface are seen through the water.
- **The walk:** he walks on by himself at the Garden's pace, carrying her as in the Garden, head up to the light; the
  stair takes him down, step by step; under, he walks on along the bottom, slower, head hung, his bubbles rising. He
  stops a step from the egg.
- **The egg:** on the bottom, a little bigger than the ones he found (9 by 11 to their 7 by 9), its crack in gold,
  something warm curled inside.
- **The air:** four seconds after his helmet goes under, the bar comes and runs down (eleven seconds), flashing red,
  its beeps, LOW ON AIR!; it reaches nothing; no blackout. The music stops.
- **Two beats:** nothing, about two seconds (where the owner's line would go: Open, above).
- **The fall:** to his knees, onto his hands, face down (his own sprite turned a quarter: pixels kept). She slips from
  his arms and settles on the bottom in front of him, a few pixels from the egg.
- **The touch:** her tentacle drifts along the bottom to the egg. It glows, gold. She flashes through her colours:
  black, grey, black, grey, white, grey, white, then teal with a gold rim and a gold sheen. The Gold theme. His helmet
  turns gold (the shell; the glass and his suit his own) and its light is an anamorphic flare, all smooth: a hot core,
  a long thin horizontal streak in gold with a fainter one in her teal, faint ghosts across the frame; it bursts and
  settles, and stays with him. She's alive: she rises off the bottom and floats.
- **He gets up:** face down, onto his hands, his knees, standing.
- **The hatch:** the egg bursts in two; the orange youngling rises out of it and leaps onto his backpack, where Jelly
  rode all game, and settles there.
- **The young:** one more for each egg he found, each its own colour (never teal, never orange), rising one by one out
  of the egg's light and circling where it lay. The tally comes, and its eggs go out one by one as they rise.
- **The door:** the Landing's sealed door (the same door, signs and carving: `SH1_BONUS`), out of nothing in the water
  to the east, dark among the white. She floats to it and touches it: its signs light one by one and stay lit; it
  opens, its halves parting on light. She goes in, the young closing in round her; he walks in after her, the youngling
  on his pack. The white.
- **No card** (2026-12-15, with the homecoming built): out of the white straight into the homecoming, as the Garden goes
  into the Stair.
- **Password:** STILL (the owner's, 2026-12-16; ASCEND, the stand-in, was six letters and could never be typed).

**Settled (2026-12-15):**
- ~~**The name.**~~ *Settled (the owner's, 2026-12-15): THE POOL. (The code keeps "stair": `stair.js`, `ST`, its song.)*
- ~~**The other young.**~~ *Settled (the owner's, 2026-12-15): "they float around Jelly, wherever she goes." Built: once
  risen they circle her, not the egg, and go through the door with her.*

### The old voice, brought back
**Decided (the owner's):** every one of the old voice's lines comes back on screen through the ending, each at its
point, with its action happening on screen as it shows. **Built (the owner's, 2026-12-15): all eight come back in the
Garden,** on the walk to the flower, in reverse order (the Garden, above). The Stair is silent but for one line at its
end (below). **Decided (the owner's, 2026-12-15): from the Lost City's lift
on, every old voice line is heavenly** ("All of the ancient voice from here on in should be heavenly. This is the pay
off"): no judder, no flicker, no dark band; gold letters lit one by one, each with a soft glow, breathing
(`engine/vistas.js`, `heavenSay`). It can stay on screen across a level's end (YOU ARE ALONE does, lift to Garden). **Proposed,** the eight lines in order (where each first spoke; the Wreck's mural line, still to be written, would make nine):

| Line | First heard | In the ending (built: the Garden's walk to the flower) |
|---|---|---|
| YOU ARE ALONE | The Lost City's end, as he enters the lift | Held from the lift through the white into the Garden, until the first of the others |
| THE END IS NEAR | The Lost City's view | The walk, first |
| YOU ARE A WRECK! | The Wreck | Second |
| ARE YOU QUICK ENOUGH? | The Deep Run | Third |
| HAVE YOU GOT THE STRENGTH? | The Coral (the push) | Fourth |
| MIND YOU DON'T FALL! | The Crags' view | Fifth |
| CAN YOU CARRY THE BURDEN? | The Spouts | Sixth |
| YOU WILL CRAWL IN THE END | The landing | Last, as the flower comes into view; it fades as he kneels |

**Decided (the owner's, 2026-12-15): the Stair is silent, apart from one line at the end.** The climb, the crawl and
the bath carry no words: the lines have had their moment in the Garden. *(Before: four lines spaced up the Stair, each a
step further gone, CRAWL as he went onto hands and knees and MIND YOU DON'T FALL! as he let her go into the water;
retired.)* **Open:** which line comes at the end, and exactly where (a new line, the owner's words, or one of the
eight again).

### The eggs
- **Every player ends with a new jelly** (the owner's), whatever its colour, never teal. That is what the egg in the
  water is for: it is there for everyone, and it is obvious, not hidden. **Decided (the owner's, 2026-12-15):** it
  hatches the orange youngling, who rides his backpack.
- **Decided (the owner's, 2026-12-15):** "one for every egg Barnes has collected through the game. Each one a different
  colour": the egg in the water's own (orange) and one per egg found, eleven at most. The eggs on the tally disappear.
- **A player who found none:** only the egg in the water hatches: the orange youngling.

### The homecoming (a scene)
Before (2026-12-15, first plan): a dissolve to the landing, to its sealed door, the one that didn't open but flashed
teal (the nursery, section 5). They step out of it: Barnes and all the jellies. No watcher birds anywhere: their work
is done. Then **a wipe** (the owner's: "a Star Wars style" transition, not a walk back across the landing) to the
Kestrel, where he set her down at the start, and he says goodbye to Jelly. Wordless: she never speaks (section 3).
Barnes has a young jelly on his backpack, not teal. The end.

Now (the owner's, 2026-12-15): the three of them (Barnes, Jelly, the orange youngling) come back through the sealed
door at the Landing, where it stands. "Getting Barnes back on the Kestrel with his new orange baby jellyfish, whilst
our Jelly remains behind. Floating in the air." How to end it from there is the owner's to decide.
**Decided (the owner's, 2026-12-15: "I agree with all of those points. Please build it"). Built:**
1. **The door opens from inside.** The Landing as the player left it, its light; the sealed door glows its teal and,
   for the first time, opens. Jelly floats out first, into the air (gold-sheened, alive: she doesn't need the water
   now), then Barnes, the youngling on his pack. No watcher birds: their work is done.
2. **The wipe** to the Kestrel (kept, the owner's earlier decision), not a walk back.
3. **The goodbye: her touch on his glass.** At the Kestrel's hatch he turns to her. She floats to his helmet and lays
   one tentacle on the glass: the reach that gave him air all game (section 6), the last time. The youngling on his pack
   reaches for her too. Wordless.
4. **The player's last action: Up, to board.** The only thing the player does in the homecoming, and the last thing
   they do in the game: they choose to leave her. (The Garden and the Stair play themselves; this one press puts the
   goodbye in the player's hands.)
5. **The last shot: her, alone.** The Kestrel lifts and goes; the camera stays with her, floating in the air, gold,
   watching it go. The sonar's ping, once (question 14: its one return, her goodbye). Her tune resolves at last, home on
   D (the flower's theme left it hanging on E over D). The title over her. The end.
*Alternative for point 5, not taken: hold on him at the window, her shrinking below.*

**As built (2026-12-15)** (`game/homecoming.js`, `tests/homecoming.js`):
- **Where:** the Landing itself, its ground, water, sky and sealed door, as he left it. In the list it is level 12, THE
  HOMECOMING (the name the owner's, 2026-12-15), after the Stair (so it can be chosen from the level select); in the
  story it is a scene: it plays itself but for the one press. Password JELLY (the owner's). The test area is now level 13.
- **The door:** out of the Stair's white. The door's signs light one by one; it opens on teal light. She floats out,
  up into the air above the water, her gold rim; he fades out of the light, his helmet gold, the youngling on his pack,
  wades to beneath her and looks up. The young he hatched (one per egg found) come out after her one by one and float
  round her from then on, wherever she goes: at the goodbye, and in the last shot under the title (the owner's,
  2026-12-15). With no eggs found there are none; the orange alone rides his pack. The door closes.
- **The wipe:** the door's last frame swept away to the right, a clean edge, the Kestrel behind it. He stands at her
  nose, facing the sea; Jelly floats to him, above and ahead, and her tentacle comes down onto his glass, a soft gold
  light where it touches. The youngling reaches over his shoulder for her.
- **Up:** "UP" breathes over the cockpit (on a touch screen the Jump button says UP). Only Up, W or Space, and only once
  the touch is made; it waits for ever. He turns; the canopy slides back; he jumps up and drops into his seat; it
  closes, his gold helmet and the orange youngling seen through the glass. She lets go and drifts out over the shore.
- **The last shot:** her thruster lights (smooth light), dust off the beach, she lifts, then goes east and up, out of
  the frame. The camera leaves the ship and stays with Jelly. One ping from her: teal and gold rings. Her tune,
  home on D (the song HOME: TT_HOME on bell and choir, then a held D). The title (HOMEBOUND 2, as on the title screen)
  over her. **The credits** (Decided, 2026-12-16): over the last shot, one card at a time, fading in and out at the
  foot of the screen (no HOMEBOUND 2 card: the title is already over her): BARNES / JELLY / AND THE YOUNGLING; MOTHER, THE EVEN BIGGER FISH / THE WATCHERS / THE
  OLD VOICE; DESIGN, STORY AND DIRECTION / SCOTT FISHER; MADE WITH CLAUDE CODE; TITLE TYPE / PRESS START 2P BY
  CODEMAN38; FOR ANYONE WHO HAS CARRIED SOMEONE HOME; THANK YOU FOR PLAYING. HOME plays under them (its four bars and
  its held D: FIRE had cut the tune at 18 seconds). FIRE or a tap skips them, but only once her tune has come home.
  THE END. FIRE goes to **the teaser** (Decided, 2026-12-16): about eight seconds in space, the Kestrel crossing the
  stars, Barnes in gold and the orange youngling in her cockpit; the youngling's ping, orange rings; far off a planet
  answers, white rings, lower; fade. Then the title screen. FIRE or a tap skips it. R does not replay the end.
- **Music:** HOMECOMING for the door and the goodbye (the gold theme's home chords at half pace, a harp, her tune on
  glass, no beat); HOME for the last shot. Both in the jukebox (HOME under the homecoming's entry).

### What it answers
- **The cost** (open question 8): his life. He goes into the water with her and his air runs out, and the game's rule
  (a blackout wakes him at the last air) is broken for the only time: he goes still. Given, and given back.
- **The device** (section 5): the watchers' water, not a machine of the makers'. The mural's cracked sixth is the egg.
- **What blocks him** (question 7): nothing: his air.
- **The homecoming's shape** (question 12): a dissolve and a wipe, not a level. The nursery door is the way home.
- **A player with no eggs** (question 13): the egg in the water, the orange youngling; nobody leaves without one.
- **The watchers** (question 5, in part): birds in the Shallows, jellyfish from the Wreck, vast jellies in their final
  form over the Stair's water; gone from the landing at the end, their work done.

### Still to settle (proposed, for the owner)
1. **Eleven eggs, ten jellies.** *Settled (the owner's, 2026-12-15): one per egg found and the egg in the water's own,
   eleven at most; nothing proposed below is needed.* With every egg found, one of the eleven doesn't rise. Proposed instead: nine eggs on the
   way and the bath's, ten in all, so every egg found hatches, the tally of ten stays true and the most is ten jellies
   and Jelly. (One egg fewer on the way: the Lost City's second or the Wreck's second, whichever is still unbuilt.)
   *Note (2026-12-15):* all ten on the way are now built (the Shallows' three, the Reef's two, the Deep Run's, the
   Wreck's two, the Lost City's two), so "whichever is unbuilt" no longer applies: one would have to be taken out.
2. **Showing the egg is the missing piece.** *Built (the owner's, 2026-12-15: "Keep the golden crack"): the gold crack
   on it, no mural in the Stair.* Proposed: at the top, before the bath, the sixth mural with its
   crack; as he comes level with it the crack lights in the shape of an egg, and the egg in the bath glows in answer.
   He doesn't pick it up: it is already where it belongs, and it hatches with the rest. (The ping, if any: one, here.)
3. **Which jelly rides his pack.** *Settled (the owner's, 2026-12-15): the orange youngling.* Proposed: the bath's egg's, the one every player has (orange when it's the only one;
   with others, its colour still its own, never teal).
4. **Pillar 2's wording** ("he ends the game with none"). After the rising they're strong and golden. Proposed: the
   pillar holds for play, and the rising comes after the last thing the player does; the walk east, the landing and
   the goodbye are scenes, not played.
5. **The Gold theme.** *Built as proposed (2026-12-15), for the owner to hear: in the Stair and the jukebox (THE GOLD
   THEME).* Proposed: her tune in full colour at last, the source of the white theme (HOMEBOUND's title tune
   turned major) at full pace, the thirds back, brass and choir; the overture's home section its parent. The music's
   arc completes: white, grey, black, gold.
6. **The stillness.** *Now the owner's (2026-12-15): two beats, then he collapses; built.* Proposed: no key does anything while he lies still; about four seconds of silence, the bar gone
   from flashing to nothing, before the Gold theme.
7. **The goodbye and the last shot.** *Now the owner's: Jelly stays, floating in the air; he leaves with the orange
   youngling. The rest: the homecoming's proposal, above, Decided and built (2026-12-15).* Proposed: Jelly and her children stay (this world is her home, section 3); he goes
   on with the one on his pack. The last shot: the Kestrel lifting away, or the goodbye itself held: the owner's call.
8. **The sonar's ping** (question 14). *Not built (2026-12-15): the Stair has no ping. Now proposed: once, as the
   game's last sound, her goodbye (the homecoming, point 5). Decided and built (2026-12-15).* Proposed before: once, at the sixth mural (point 2), or retired. *(The Garden has
   none, approved with its design, 2026-12-15.)*

## 12. Open questions

| # | Question | Section |
|---|---|---|
| 1 | ~~The spaceman's name~~ Settled: Barnes | 3 |
| 2 | ~~What the ingredients are~~ Settled: shell, coral, kelp, pearl, flower; the final level holds the device that combines them, and her | 5 |
| 3 | How the final level is sealed behind them | 5 |
| 4 | Each area's setting, creatures and ingredient | 8 |
| 5 | Whose wreck; who built the Lost City (and why its surfaces answer her) and the final building | 8 |
| 6 | ~~Which powers each bonus area needs~~ Settled: no bonus areas; the landing's door opens at the homecoming | 5 |
| 7 | ~~What blocks him in the final building~~ Settled: nothing; a long stairway (the owner's, 2026-12-15) | 9 |
| 8 | ~~What it costs him~~ Settled: his life, given and given back in the watchers' bath (the owner's, 2026-12-15) | 9 |
| 9 | Which HOMEBOUND moment the final level echoes (the old voice's lines brought back may answer it; section 9) | 9 |
| 10 | ~~What on his backpack shows she's there~~ Settled: she wraps over it | 3 |
| 11 | ~~What harm means in later areas~~ Settled: failure costs ground, never life (a fall drops him lower; the climb back is the cost) | 4 |
| 12 | ~~The homecoming's shape~~ Settled: a dissolve; they step out of the landing's sealed door; the Kestrel; a young jelly on his pack (the owner's, 2026-12-15) | 4, 5, 9 |
| 13 | ~~A player with no eggs~~ Settled: the bath's egg hatches for everyone, an orange jelly when it's the only one (the owner's, 2026-12-15) | 5, 9 |
| 14 | How the sonar's ping matters in the final level (proposed: once, at the sixth mural, or retired; section 9) | 5, 9 |

**Built (2026-12-14), chapter 3, THE WARREN (`game/city-warren.js`; its void's look `game/city-void.js`):** the
level grows east to 12,000. Through their door on the far ledge: the card THE WARREN, a checkpoint (the threshold),
dry, no bar. One floor (3930) under low roofs, west to east:
- **The swarm hall (7060 to 8200):** ten waves out of twelve heaps (`LW_WAVES`: one, then twos and threes from both
  sides, four at the last), each scuttler rushing him and met by her sting at 16px; stung, it jolts grey and flees.
  Her sting never rests here (`LC.stingRest` 0). In a scripted walk: 18 stings, none reaching him, about 16 seconds.
  Low rubble across the floor, hopped.
- **The loss (the gallery, at 8440; rebuilt 2026-12-15, the owner's: "make it obvious that it doesn't work. Have Barnes
  be swamped for a beat, then break free, up his pace, and dash for all he's worth into the beautiful glide"):** the
  last wave pours in behind him, three more along the roof. One leaps at his back. Her lash whips out in her own teal,
  as a sting always does, reaches it, and nothing: one dull spark, the tentacles go grey and hang limp (`lwDrawDud`).
  It flinches a beat and comes on. Twice more, each lash shorter (half way; barely out of her), each sound lower, and
  nothing; she gutters with each. He looks back at her. They pile onto him, over each other and dropping from the
  roof, thirteen, until only a boot shows (`LW_PILE`); she darkens to 3, her sting gone (`LC.sting` false). The music
  drops out from her first dud: only their scrabbling and her heart. The pile heaves twice; he bursts out of it,
  throwing them off back and up, tumbling (a shake, the checkpoint THE LOSS: rule 3, it never plays twice), and he's
  away with his run already built; the drums come in at full at once. About 2 seconds of duds, 2 under them.
- **The chase (8440 flat out to the void's edge at 9790; their duct gone, the owner's):** he sprints (`LW_SPRINT`:
  1.25 times his pace in the chase, 2.06px a frame at full run; walking 1.38). The thrown ones right themselves and
  join the swarm's front: gathering over 50 frames, then 1.95px a frame rising to 2.3 at the edge (faster than his
  sprint by the end, closing). Rubble hopped and the pit cleared at a run. Measured with an autopilot: a clean sprint
  leads by about 100px through the middle, 57 at the edge; stalled against rubble a quarter second anywhere, he still
  makes it; half a second, caught at the lip; any full stop (his run lost, rebuilt over a second), caught. Caught:
  under them, black, back to the loss's checkpoint with them 72px behind.
- **Over the edge:** he runs off it into her glide (his sprint easing off over its first 60px, his run in the air
  easing to her glide's pace). They can't stop: six of them pour over after him, one after another, as lemmings go,
  tumbling away into the void, legs going; the front few that stop teeter at the lip, leaning out, rocking. Then the
  swarm goes back into the dark. Lost in the void after that: back on the mouth, the swarm gone.
- **The long glide:** from the run's end across the inner void (9790 to 11480), three columns of the city's warm
  air rising through it (`LW_THERM`: gliding in one, he's carried up, `PLAY_LC.chuteVy`, a new hook in her chute). In
  a scripted glide, holding right: 26 seconds under her, rising in each column, landing on the Terraces' second tier.
  Lost in the void (let go of her, below 4440): black, back on the mouth's ledge.
- **The Terraces' first tiers** (three, 50 apart): on the top one, the end: the fade, THE TERRACES (more to come).
- **Glimpses before the warren (the owner's: "just visual, no interaction... to establish the visuals"):** nine
  scuttlers through chapters 1 and 2, on dry stone only: one on the passage's roof, one at the quay's end, a pair on
  the third tier, one on the high ledge, one on room 1's roof, one in room 3, two at their door on the far ledge.
  They never touch him or her and don't raise the music: idle, they pick about in stop-start shuffles; when he comes
  within about 110px they bolt (in bursts, freezing between) for a crack and are gone into it. Back with each
  checkpoint.
- **The music's tension (the owner's: "up the tension when the scuttlers are on screen"):** under the city theme,
  never replacing it: a low pulse grinding E against F that quickens with them, their legs ticking all round, a high
  cluster trembling, her heart racing; the lullaby pulls back under it. It rises as they come on screen (more of
  them, more of it), drops dead at her dud lash (the held breath), comes back full as he turns to run, with drums for
  the chase, and eases away over three seconds when they're gone (and once he's off the edge).
- **The glide's music (the owner's: "a dissonant plinky-plonk over the top of what is otherwise a good, dark sound"):**
  from the void's edge on, the city theme loses its music box (the box's figure and the tune's box line, out of tune on
  purpose, sourer with each loss) and its cold glass tritone; the rest plays on (`SND.lostCityGlide`). In the swarm about 1.4 times as loud as the theme
  alone; the chase about 2.6 times.
- **The look:** the warren lightening as it goes (the city's rule, dark to light: at their door the far ledge's dim
  teal, the hall dim and cool, paler stone and light through the gallery and the run, near white at the run's end, into
  the void's white; their lamps still lit, two broken), scored walls, heaps of their broken
  things with a burrow in each, the gallery's tall alcoves; the scuttlers dog-sized (about 15px long, 12
  high): a three-plated shell, a blunt head, mandibles working, antennae feeling ahead, six jointed legs in a tripod
  gait. **Scavengers of the makers' city (the owner's):** each carries a shard of their pale stone on its back, as a
  hermit crab does (a piece of a lamp ring, a carved slab with a dead rune that flickers now and then, a spike, a
  piece of a bell's dome; a few go bare), picked from the heaps they nest in: they wear the city's own palette, read
  in the dark by its stone catching her light (warmed to cream where it's near her, cooling to grey away from her; the warm reach shrinks a step with each loss, as her light does), and say without words that they are picking it apart. Amber eyes
  (warm is danger in this level: the gloams are gold), blinking now and then; stung, grey with legs curled. In the chase they pour along
  the floor, ride over each other's backs and hang from the roof. The void (the Lost City's first real depth): four layers baked once and drawn at their own
  depth's pace (`depthK`): the far side of the round hollow, tier on tier of their windows bowing toward the eye at
  the middle, countless lights (warmer lower); great spires hanging from the dark above, bridges strung between,
  a lamp at each tip, a thread of water falling the whole height, five of the watchers' kind drifting up; pillars
  rising from the depths; near, dark chains passing in front of him. The warm air drawn amber (the only warm light in
  the city), motes streaming up in it; a warm glow from the depths.
- **The bake, in strips:** the band is now painted 2048px at a time and cut into tiles as it goes (no canvas the
  level's whole width; empty tiles left out): at 12,000 wide, four full-width canvases would have been about 160MB on
  a phone. The pixels match the old bake bar a few antialiased edge pixels (8 levels at most). It takes about 1.3s here.
- **Not built, for the owner:** a door she opens on the move (the engine's door stops him while she opens it, which
  a chase can't have); the lamp-crab bolting; the heartbeat dropping out of the music (the loss plays the city's theme
  a step down, `SND.lostCity(3)`, and two heartbeats, but the theme's own layers are unchanged).

**Decided (the owner's, 2026-12-15): chapter 4, THE TERRACES.** The owner's brief: "remove the chute power, let's get
Jelly into that horrible shiny black and limp state, this should be a shorter level than the last few - not quite the
awful, slow march Barnes is about to take in the final level (in my mind that's the stairway to heaven) but not far
off. The whole environment needs to blend from dark at the start to light at the end. There have to be some obvious
paths that would work easily if Barnes could chute with Jelly, and some harder to find, but more rewarding for the
player, paths that don't use Chute (or really any of Jelly's remaining energy), doors that can no longer be opened, so
alternative routes are required. No enemies on this level, the scuttlers were the last ones. Jelly stays on Barnes's
back for this level, but she slips off at the end, like a raindrop off a leaf. There's a single jellyfish-watcher this
time, following them at a safe distance, mournful (the call is a sad one, when it happens)." And four answers:
- **THE GARDEN stays its own chapter** after this one (chapter 5). This one ends at the garden's threshold.
- **The slip:** she slides off his pack; he turns, kneels, catches her, and stands with her lifeless in his arms.
  The chapter ends on that pose.
- **Spent on landing:** the long glide was her last. She lands on the terraces black and limp (5: both her chute and
  her keys gone at once, her light out); the player finds out in play: stepping off an edge, she doesn't open; at the
  first door, her tentacle stops short of the plate.
- **The hidden routes reward** with the area's second egg, the best views, and shortcuts round a dead door.

This changes the plan above (section 11's chapter table and chapter 4 and 5 notes): her keys go here, not in the
garden; no scuttlers in chapter 5; she's in his arms from chapter 5's start. **Chapter 5 needs replanning** with the
owner before it's built (how he carries the flower with her in his arms; what the garden's door asks now the keys are
gone).

My reading, as built (for the owner's play):
- **Where:** on east from the Terraces' first tiers (the level grows east to 14,400), climbing from 4300 to the
  crown's threshold at about 4040. About 2,600px, about two minutes at his pace with the long ways; under one with
  the hidden ones.
- **Dark to light:** the landing is in the void's light; at once the tiers above roof the way (the overhang) and
  it's dark (the warren's darkest, but no light of hers now: the city's own lamps light the way). From the dead door
  on it pales, step by step, to the crown's white. The back walls go with it, blue-black to their pale stone.
- **The landing (spent):** down on the tier, she sinks on his pack: a last stir, her colour runs to black, her light
  goes out, her tentacles hang. He looks over his shoulder at her. The card: THE TERRACES. A checkpoint. The theme
  thins to almost nothing (`SND.lostCity(5)`: no box, no tune).
- **The first edge (no chute):** the tier ends over a pit; across it, lower, the far quay: the obvious glide. Stepped
  off, nothing: her bell stirs and sinks; he drops into the pit, lands crouched a beat, looks back at her (once in the
  chapter, the first fall). *His answer:* a block in the pit, pushed under the far quay's face, a step up (pushing).
  *Hidden:* a low hole in the pit's west wall, under the tier: crawled into, a hollow with the egg.
- **The dead door:** the far quay ends at their door. He stops, as always; she reaches, slower than ever, the
  tentacle stopping short of the plate; it falls. Nothing. *The long way (obvious):* up five ledges on the door's wall
  (lit faintly, to be seen), over it onto the terrace above; along it to a break in it, dropped through to the lower
  one. *Hidden (the shortcut):* a broken grate in the quay's floor before the door: Down drops through it; a crawl
  under the door; up through a hole beyond, straight onto the lower terrace.
- **The shaft:** beyond the door the terraces open on the great shaft, lighter. A high balcony looks across it to the
  far terrace, well below: the obvious glide, a long one. *The way (obvious, long):* down off the balcony a ledge at a
  time to the shaft's floor, across the tops of broken columns by running jumps (gaps of about 50; a miss drops him to
  the floor between them: a fallen block at each column's foot, the step back up), up the far side. *Hidden (the best
  view):* the break in the upper terrace jumped instead, on to the balcony; just below its lip an old bridge's girder
  runs out across the shaft: stepped off onto, a walk across the open shaft with the lit city all round him, down onto
  the far terrace. (Built without a view's spot on it, for now: the shaft's backdrop is the view.)
- **The stair into the light:** the far terrace to the crown: a long stair, slow, nothing in the way (a taste of the
  final level's march). At the top, the crown's door (shut: she doesn't stir). There, in the white light: she slides
  off his pack, slowly, then all at once, like a drop off a leaf; he turns, drops to a knee, catches her; stands with
  her in his arms. The fade; the end card. THE GARDEN next.
- **The watcher:** one, never near: it keeps about a hundred pixels behind and above them, drifting after, pausing
  when they pause. Its call is the look call, slowed and falling, at four moments: as she goes black, at the dead door,
  over the shaft, at the slip.
- **Checkpoints:** the landing; the dead door; the shaft's far side. Falling costs a climb back, never life.
- **The egg:** after an egg her bright shiver is suppressed here (she has nothing left to shiver with).
- **No enemies, no gloams.**

**Reworked (the owner's play, 2026-12-15):** "the shiny almost glass like nature at the start ... but it does mean the
level is missing depth. There's no parallaxing ... use the Landing level as inspiration"; "the platforms ... very low
quality graphically"; "the puzzles ... a little too one-dimensional. There's no chance of anyone ... getting lost or
confused (which is the sensation we want here). It's too easy"; "the stairs at the end, please remove them (we'll keep
that concept back for the end of the final level). Instead ... an elevator (built into the back wall ...) so he has to
step into it ... The glass elevator fires off northward at quite a pace ... Screen goes white"; "Beneath this whole
chapter we need the Black Theme, the darkest variation on the White / Grey theme so far ... something that should make
me cry. It plays for a few seconds behind the pure white screen before we move on to The Garden." Kept: no chute, his
heavy landings. As built (supersedes the dead door's long way, the shaft and the stair above):
- **The undercroft (a maze):** past the dead door, two storeys, upper and lower, both ending at one wall with a dead
  door on each. The ledges over the first door's wall reach the upper; walked on, a break in it with a ledge in its
  throat: Down (and down) to the lower. From the lower, ledges under the break climb back to the upper's far side: a
  loop. The grate under the first door comes up on the lower. *The way on (hidden):* a second broken grate in the lower
  storey's floor, just before its dead door: Down into the cellar under the wall, out onto the shaft's floor.
- **The shaft:** from the floor, up a fallen block onto broken columns (gaps of 40: running jumps), to the far foot
  and up to the far terrace. From the first column, a hop back west onto the shaft's rim; from the rim, ledges up its
  wall to the balcony (the obvious glide across, dead); off the balcony's lip, the old girder across the open shaft to
  the far terrace (the view).
- **The hanging terraces:** over a sunken court (down into it, its floor runs to the crown's foot and a dead door; a
  fallen block the way back up), decks on chains zigzag up to an overlook, a dead end over the light; walked off its
  end, down onto the next and up again, two decks, to the crown. The leap past the overlook is out of reach.
- **The arrow:** only after forty seconds lost (`LT_GUIDE_WAIT` 2400 frames; 7 seconds elsewhere in the level).
- **The end:** the slip and the catch as before. Then he carries her (the crown is his now: he can't step back off
  it) to the makers' glass lift in the crown's back wall. Up (or Jump) at it: he steps into it, into the screen,
  smaller and dimmer behind its glass; its doors slide shut; it hums; it shoots up its shaft out of sight. The white,
  pure (no caption over it), about four seconds of it with the Black Theme playing on; then the end card.
- **Depth:** the back wall cut open (windows over the pit and the dead door's quay; arches over and between the
  undercroft's storeys; the shaft and the hanging terraces wide open). Through them the city beyond, three layers at
  their own depths (like the Landing's three): far tiers under a pale sky, towers and spires hanging from the dark
  above, near piers and their bridges; dark in the west to near white by the hanging terraces. In front of him, now
  and then, a chain hanging out of the dark, passing faster than he does.
- **Platforms:** carved slabs of their stone (the Landing's slabs' shape, the city's stone): a lit lip, rounded ends,
  a glassy dark body with a thread of light inlaid, a keel under it tapering to a drop of light; the decks on chains.
- **The Black Theme** (the owner's): the grey theme's D minor at 44. A piano alone over a lament bass falling D, C,
  B flat, A; the first game's tune on it, slower than ever. Then strings; then a choir, and the tune's last E left
  hanging over D major (the white theme's key: the light, once); then the piano alone again and one faint heartbeat.
  It comes as she goes black on landing and stays to the end and on under the white. In the jukebox: THE BLACK THEME.

---

## 13. Change log

| Date | Change |
|---|---|
| 2026-12-24 | Version 1.0.5 (the owner's): the Spouts' guide arrow follows the puzzle (the shore stone, its socket, the stone in her bed, the spout, the shelf's socket) instead of pointing up at the shelf before the first spout could blow; found by the owner after the first stranger stuck there. `HB2_VERSION` 1.0.5, for the owner to tag v1.0.5 on the merge. |
| 2026-12-24 | Version 1.0.4 (the owner's): the play log's puzzle rows filled out from the owner's test run on 1.0.3: a stone put down anywhere but a socket (`drop`), and a gulp while carrying marked (`carrying`: the stone goes too, and washes home). `HB2_VERSION` 1.0.4, for the owner to tag v1.0.4 on the merge. |
| 2026-12-24 | Version 1.0.3 (the owner's): the play log records the puzzles in every level with stones (a stone lifted, set in a socket and whether it works, tried while a fish lies on it; a big fish's gulp), after the first stranger stuck at the Spouts left no trace of what they'd tried; and one hidden row where some browsers reported two. `HB2_VERSION` 1.0.3, for the owner to tag v1.0.3 on the merge. |
| 2026-12-20 | Version 1.0.2 (the owner's): the play log sends his path through the level so far when the page is hidden (a phone locked mid-level lost it: the first stranger's session). `HB2_VERSION` 1.0.2, for the owner to tag v1.0.2 on the merge. |
| 2026-12-16 | Version 1.0.1 (the owner's): from the first play log review. The Wreck's end no longer jumps as the gate wakes (the camera glides onto it); the play log no longer misreads the Garden's and the Pool's hand-offs, the Conch's blowhole, the Homecoming's wipe and its scripted play, or logs the Hull's checkpoint twice. `HB2_VERSION` 1.0.1, for the owner to tag v1.0.1 on the merge. Left as they are for now (the owner's): the Lost City's dead door and the SHROUDS card, both of which a player can pass without seeing. |
| 2026-12-16 | **The release report: bugs before the log.** BUGS.md's "Recovered from history" filled from the 193 commits and the change log before 2026-12-14: 42 bugs (the owner 19, Claude 21, a test 2), kept apart from the 27 logged as they happened. A finder marked "?" is a best reading. README's status now says v1.0.0. |
| 2026-12-16 | Version 1.0.0 (the owner's): the first release. `HB2_VERSION` set to 1.0.0 (it was 1.0-rc1), for the owner to tag v1.0.0 in GitHub on this commit. Each release from here: the version bumped and merged, then tagged (HOMEBOUND's routine). |
| 2026-12-16 | Publishing as HOMEBOUND (the owner's: "I want this to work exactly like Homebound did"): the live game on GitHub Pages from `main` (the repository made public), so the play log can reach the sheet; releases by hand, `HB2_VERSION` bumped first; the Workbench a copy for quick sharing. |
| 2026-12-16 | The play log fitted to the release candidate (the owner's): `game/telemetry.js`, adapted from HOMEBOUND's, posting to the owner's sheet; each level begun and cleared with its time (real and active), restarts, blackouts and falls, checkpoints, pauses, quits, the game finished; anonymous by design, off in tests and with `?nolog`. It can't post from the Workbench (a claude.ai page may not reach other hosts): players to be logged need the game hosted elsewhere. Version 1.0-rc1. |
| 2026-12-16 | The play log begun (the owner's, for user testing and the game's play time): a new Google Sheet, its receiving end `tools/sheet-logger.gs` (HOMEBOUND's); the game's half, `game/telemetry.js`, to come. Anonymous by design: a random player code, the game's own numbers, nothing typed. |
| 2026-12-16 | The owner's: the Wreck's main mast simplified to a climb (three rings and a hop; its octopus, plug stone, sealed plates and lift removed), with light falling from the sea and a passing shoal to look at instead. Section 9 (the Wreck, the Shrouds). |
| 2026-12-16 | The owner's: in the Lost City a blackout always puts the vent's stone back where it began, on the hall's floor (not beside him where he wakes). Section 9 (the drowned streets, the bar). |
| 2026-12-16 | The owner's, from play: the drowned streets given depth (a far city behind, columns and chains in front) and their medallions repainted; the Lost City's flock calls once for all of them; the Wreck's cable tier puzzle removed (the hatch open) and the hold's door removed (he walks into the hold; an iris closes behind). Sections 9 (the Wreck, the Lost City) and the watchers. |
| 2026-12-16 | The owner's game breaker in the Lost City: a blackout with the vent's stone always leaves it beside him where he wakes (the dome's mound included), and past room 3 it's seated. The murals light by the area, not by what the save has ever found (a replay lit all five). Sections 4 and 9 (the drowned streets). |
| 2026-12-16 | The owner's: from the Garden into the Pool she stays on the very pixel she was on (she jumped about 60 pixels across and 30 up; the hand-off had never taken); the camera holds while the Pool fades in round her, then drifts to its framing as he walks. Section 9 (the Pool). |
| 2026-12-16 | The owner's: the title's two boxes, JUKEBOX and PASSWORD, on a computer too (with their keys, J and P), for consistency with the phone; the level select and the jukebox scroll with a mouse wheel or a trackpad. Section 8 (the menus and the cards). |
| 2026-12-16 | The owner's: the jukebox offers every song to everyone from the start ("The music isn't a secret, it's to be enjoyed"); nothing locked by progress. Section 8 (the title theme and the jukebox). |
| 2026-12-16 | The owner's: on a phone the password screen's Down button takes a letter on through the alphabet (A to B) and Jump back (A to Z), as it was before the quality pass swapped them; its hint now DOWN: A TO B TO C / JUMP: BACK, A TO Z. The taps on a letter match: under it (▼) on, as Down; over it (▲) back, as Jump. |
| 2026-12-16 | The owner's: test play behind the password TESTP (it stays in the finished game, for playtesting after release): T on the title and the TEST PLAY box gone, TESTP on no passwords list; the jukebox opens songs by progress alone. The phone title's two boxes, JUKEBOX left and PASSWORD right. Section 8 (the Shallows: passwords; the jukebox). |
| 2026-12-16 | The owner's: the Garden's password ARISE (PETAL was a stand-in); the credits open on BARNES / JELLY / AND THE YOUNGLING (the HOMEBOUND 2 card dropped: the title is on screen already) and carry DESIGN, STORY AND DIRECTION / SCOTT FISHER; the test area removed from the game (twelve levels, the Homecoming the last; its stations kept as a fixture for the stone kit's test); Esc alone pauses and resumes (P did too, and opens the password screen on the title). Sections 8 and 9. |
| 2026-12-16 | The quality pass, the owner's ("they're all good"): the Pool's password STILL (ASCEND, six letters, could never be typed); the title's subtitle THIS TIME, HE CARRIES HER and the scroller's new words; one heading for every menu in the title's bars; the level select a scrolling list (a tap chooses, a second plays); the pause menu dims the whole screen; every level opens on a card (number, name in its area's colour, password; not on a restart; the first hint after it) and ends on one in the same style (its name, FIRE TO GO ON; the Lost City's in white; THE GARDEN line and MORE TO COME gone); the credits over the Homecoming's last shot, HOME heard whole, FIRE skipping them once her tune is home; the teaser after THE END; the Deep Run's song from its first bar on an impact as she comes; the Pool's song, the Garden's and the flower's raised (they were 13 to 27 dB under the title). Section 8 (the title screen, the menus and the cards), section 9 (the Pool, the Homecoming). |
| 2026-12-15 | The quality pass, fixes (no change of design): the Stacks and the Spouts no longer end on the workbench's card (TEST AREA CLEAR, pearls and score): a level with no card of its own shows its name, in the lower band (the Crags' and the Deep Run's place), until the end cards are settled (the pass's proposal). The passwords list closes up to fit every level, its hint on the screen, the names in one column. On a phone, Jump takes a password letter up the alphabet and Down back, as the screen says (they were swapped). The level select gives the test area (the workbench) no row until it's been reached: a LOCKED row play could never open. Found, not fixed (the owner's word): the Pool's password ASCEND has six letters and the password screen takes five, so it can't be entered. `tests/menus.js` new. |
| 2026-12-15 | The owner's: level 11 renamed THE POOL (it was THE STAIR; section 9, "The name" settled). The code keeps the old name (`stair.js`, `ST`, the song `stair`). |
| 2026-12-15 | The owner's: the homecoming's password JELLY and its name kept; the young he hatched float round Jelly wherever she goes (section 9, "The other young" settled): in the Stair they circle her, not the egg, and go through the door with her; in the homecoming they come out after her and stay round her to the last shot. Whether two self-playing levels in a row work is left to play testing. |
| 2026-12-15 | THE HOMECOMING built (level 12; section 9, the owner's: "I agree with all of those points. Please build it"): the homecoming's five points Decided. On the Landing itself: the sealed door opens from inside, Jelly floats out into the air, Barnes after her (gold helmet, the orange youngling), the door closes; a wipe to the Kestrel; her tentacle on his glass, the youngling reaching; the one action, Up, to board; the canopy, his gold helmet in the glass; the Kestrel lifts and goes; the camera stays with her; one ping; her tune home on D (the songs HOMECOMING and HOME); the title over her; THE END; FIRE to the title screen. The Stair now goes straight on with no card. Password KESTREL, a stand-in. The test area is now level 13. |
| 2026-12-15 | The release report (`tools/stats.js`) grows (the owner's): the history (commits, merges, pull requests, conversations), the design (decisions recorded, words written), the game (levels, and the music: each track's length and the total), and who found each bug grouped however a session wrote it. Not run as a report until release. |
| 2026-12-15 | The owner's: the Stair rebuilt as a water level (section 9). No climb, crawl or bath: he steps down into white and gold water by himself, the background kept; his air runs out, no blackout; two beats; he collapses, her in front of him within reach of the egg (a little bigger, its gold crack kept); her touch, the egg's glow, her colours flashing to teal and gold, his helmet gold with an anamorphic flare (smooth light); the Gold theme; the orange youngling onto his pack; one young per egg found (eleven at most: section 9 point 1 settled); the Landing's sealed door in the water, her touch, the three through it, the other young staying. It plays itself. A homecoming proposed (her touch on his glass, Up to board, the last shot on her with one ping). Open: the level's name; whether the other young come through. |
| 2026-12-15 | THE STAIR built (level 11; section 9, the owner's brief): straight from the Garden's white, her alone on it; a white stair with gold trim and a pulsing gold light; the Garden's pace, slower from halfway, to his knees and a crawl near the top; seven watchers, faded and gold-edged, one per seventh of the climb; one action at the bath (she goes in, he follows); the air runs out entirely, no blackout; the stillness; the Gold theme (section 9 point 5, built as proposed), her rising teal and gold-lined, lifting him, his helmet gold; the bath's egg (a gold crack) hatches orange, one small jelly per egg found, the tally's eggs go; the door east; the card THE HOMECOMING: MORE TO COME. The Garden now ends with no card. The line at the end: a place kept, still Open. Password ASCEND, a stand-in. The test area is now level 12. |
| 2026-12-15 | The owner's: the Stair is silent, apart from one line at the end (which line, and where: Open). The old plan of four lines spaced up the Stair retired; section 9's table now shows where each line comes back on the Garden's walk. Walking back on that walk replays nothing (the owner's: keep it as it is). Docs only. |
| 2026-12-15 | The owner's: on the Garden's walk to the flower, after YOU ARE ALONE, the old voice's seven other lines, heavenly, in reverse order of first hearing, each at its place on the way, dissolving between them; the last fades as he kneels (it no longer fades as the flower comes into view). Long lines tracked in a little to keep a margin. Whether the lines come again on the Stair: Open. |
| 2026-12-15 | The Garden's art pass (the owner's: "too pixelated... honey light... a mystery"): depth of field (only his plane in pixels; the rows behind him and the ground's face soft), honey light (a warm grade, a bloom, slow shafts; never on her), two blurred rows in front, bokeh behind and in front. The Garden's own exception to pixels for things. |
| 2026-12-15 | The owner's: the flower's theme in the jukebox, as THE FLOWER THEME after the Garden's song (its own cut, `flowerjb`: the theme and one held phrase, about 23 seconds, looping; in the level it holds on E over D to the mural). |
| 2026-12-15 | THE GARDEN built (level 10; section 9, as approved by the owner: "All brilliant. Let's do this"): out of the white, her black first; the slow walk carrying her (no run, jump or crouch; the hitch; he finishes his step and bows), the flower in view lifts his head, the pick (kneeling, she never put down) and the flower's theme, the mural ivory and gold with no ping, the white from the crack, her last. The old voice heavenly from the Lost City's lift on (the owner's): YOU ARE ALONE held from the lift, over the white and the end card (now THE LOST CITY / THE GARDEN, on white), fading as the flower comes into view. ARE YOU QUICK ENOUGH? no longer the Garden's: its place in the ending Open. No warning before the end (section 5's proposal retired); the ping kept only for the Stair (section 5 changed). Password PETAL, a stand-in. The test area is now level 11. |
| 2026-12-15 | The owner's go-ahead: in chapter 4, lost in the void (walked back off the Terraces) puts him back on the Terraces' top tier, not the duct's mouth, where he was stranded without her chute. |
| 2026-12-15 | The owner's: the duct's block starts as heavy and gets easier the further it's pushed, near the other blocks' pace by the time it drops. The old voice's YOU ARE ALONE shows as he steps into the lift at the Terraces' end (the car holds still, doors shut, while it plays), not at the Garden's start. |
| 2026-12-15 | The Terraces' end, from the owner's play: Down no longer sets Jelly down (she vanished); at the lift's door, and only there, the touch Jump button reads UP, and on a keyboard the word UP shows over the door above the blinking chevron. |
| 2026-12-15 | The owner's: the old voice's YOU ARE ALONE... plays out at the start of the Garden, not in the Lost City (section 9's table and the Lost City's notes updated). |
| 2026-12-15 | The owner's: no chapter 5 in the Lost City. THE TERRACES (its lift into the white) is its end; the Garden is the next level. The crown's halls aren't built; the Terraces unchanged until the owner's play-through. |
| 2026-12-15 | THE TERRACES reworked from the owner's play (see its plan, "Reworked"): the undercroft a maze (two storeys, a loop, a wall of dead doors, a second grate to the cellar); the shaft's rim ledges and columns; a sunken court and hanging terraces with a dead-end overlook; the arrow after 40 seconds; the stair gone, the glass lift in its place (Up, in, up and away, the white); the city beyond in three parallax layers through the cut-open back wall; carved platforms; the Black Theme under the chapter and the white. |
| 2026-12-15 | The Lost City's last old voice line (the owner's): YOU ARE ALONE, as Barnes enters the lift at the end (it was YOU ARE ALONE..., at the mural, before the Garden became its own level; YOU'RE ALL ALONE was tried and dropped for the harsher line, which fits); section 9's table to match. Docs only. |
| 2026-12-15 | The ending's old voice: MIND YOU DON'T FALL! (the Crags' view) added, eighth, as he lowers her into the bath and lets her go (proposed); the Wreck's mural line, when written, makes nine. Docs only. |
| 2026-12-15 | The ending, the owner's answers: the Garden a level of its own, the precursor to the Stair (the final level), not part of the Lost City, which ends at its lift where she goes still (YOU ARE ALONE...); he crawls the last of the Stair; every old voice line back on screen through the ending, each with its action (placing proposed); every player ends with a new jelly, never teal: the bath's egg, the mural's missing piece, shown before the rising, orange when it's the only one; at most ten jellies and Jelly, though eleven eggs can be found; the homecoming a wipe from the landing's door to the Kestrel where he left her, and his goodbye to Jelly. Eight points still to settle, each proposed (section 9). Docs only. |
| 2026-12-15 | The ending (the owner's; section 9, nothing built): the Garden beyond the makers, white and gold, Jelly black in his arms, the flower alone, the mural, fade to white; the final level a long stairway to the watchers' heaven, vast jellies round a glass-sided bath of teal water with an egg in it; he puts her in, gets in after her, his air runs out and he goes still; on the Gold theme they rise together, she full teal with a gold sheen, his helmet gold; a jelly for each egg, the tally emptied, an orange one for the last egg; a door east; they step out of the landing's sealed door, no watcher birds, the Kestrel, a young jelly on his pack. Replaces the building, the device, and the eggs hatching behind the nursery door. Ten points to settle, each with a proposal (section 9). |
| 2026-12-15 | The Lost City's chapter 4, THE TERRACES, built for the owner's play (see its plan, "as built"): spent on landing (black, no chute, no keys); the first edge into the pit, the block, the egg's hollow; the dead door, the ledges and the break, the grate; the shaft's columns and girder; the stair; the slip and the catch, into the white; THE GARDEN next. One watcher, mournful. The level 14,400 wide. |
| 2026-12-15 | The Lost City's chapter 2, the owner's decision: a quick swimmer can skip the dome and reach room 3 on one bar. Leave it: well done them. |
| 2026-12-15 | The Lost City's chapter 2 (the owner's bug): a blackout after taking the vent's stone leaves it at his feet where he wakes, not home on the bottom, out of sight below room 2. |
| 2026-12-15 | The loss rebuilt and the duct gone (the owner's): three dud lashes, each shorter, that plainly fail; swamped under a pile of thirteen; he breaks free, throwing them off, and sprints (1.25 his pace) flat out to the void's edge; six topple over it after him, lemming style, the rest teeter. The chase retuned to his sprint. |
| 2026-12-15 | The glide's music (the owner's): the music box and glass silent over the void; the dark sound alone. |
| 2026-12-15 | The shards' warm reach shrinks with her light, a step a loss (the owner's). Their bodies still catch her light out to the same range, so a swarm still reads. |
| 2026-12-15 | The scuttlers' shards warmed where her light hits them (the owner's). |
| 2026-12-15 | The scuttlers as scavengers (the owner's): each carries a shard of the makers' pale stone; their green light dropped, amber eyes kept. |
| 2026-12-15 | Scuttler glimpses through chapters 1 and 2 (the owner's): visual only, bolting into cracks as he nears. |
| 2026-12-15 | The music's tension with the scuttlers on screen (the owner's): a layer under the city theme, rising with them, dead at her dud lash, full in the chase (`SND.lostCityThreat`). |
| 2026-12-14 | Working rule changed (the owner's): `tests/reach.js` is no longer a merge gate; it's run only when a level adds one-way ground (a drop, a one-way door, a fall that strands him), in the background. Play tests are the real check (tests/README.md). Chapter 3 merged to main without a final reach pass. |
| 2026-12-14 | The warren's light put right (the owner's: "I thought the plan was for this level to get lighter, and whiter as it went on?"): it lightens east from their door to the void, as the city's rule says; its lamps lit; the seam at their door gone. Light and art only. |
| 2026-12-14 | Scuttler art pass (owner: "too basic"): bigger, segmented, legs with a gait, mandibles, antennae; their own green light and amber eyes so a swarm reads in the dark; riders and roof-hangers in the chase. Art only. |
| 2026-12-14 | The Lost City's chapter 3 built: THE WARREN (see its Built note): the swarm (every scuttler stung, her sting never resting), the loss in the gallery (a dud lash; she darkens; he turns his back), the chase (outrun at a run, rising to faster than his run by the duct; caught, back to the loss), their duct, the long glide across the inner void on three columns of warm air (26 seconds), in four layers of depth, to the Terraces' first tiers. The level grows east to 12,000; its terrain bake works in strips. Three things not built, flagged. Chapters 1 and 2 merged to main after the reach check passed. |
| 2026-12-14 | Chapter 3's reading confirmed (the owner's), and the chute's last good use moved to its end: the longest glide in the game (about 25 seconds) across the city's great inner void, in real depth and parallax (the Lost City's first). Docs only. |
| 2026-12-14 | The Lost City's chapter 2 closed (the owner's; the flume not built). Chapter 3, THE WARREN, decided (the owner's answers: the sting only; swarmed, she stings plenty as they push on, then just short of getting through it goes, she darkens, and he runs for it; on east), with my detailed reading for the owner to confirm. Docs only. |
| 2026-12-14 | The Lost City's chapter 2, step 1 built: the makers' current (a surge east, a draw west stronger than he swims, every 5.5s; its tell, light along their lips; the court its lee), the hall's race (the stone his anchor), the air tight: about a sixth of the bar left at best, the short line failing at the wrong moment. |
| 2026-12-14 | The Lost City's chapter 2 to be made a step up from level 4 (the owner's, decided; see its Decided note after the Built note): the makers' current (the Reef's tide, telegraphed by light along the conduits) in the streets, the race and the sealed hall (the stone his anchor); the air tightened to about a fifth left; the makers' flume as the climax, breaths snatched at grilles. Current and air first, then the pipe. Docs only. |
| 2026-12-14 | The Lost City's dome made level 4's (the owner's): the vent drinks the water down (the makers' carved mouth beside the socket, `drawDrinkingVent` now shared in the kit), the planted air clear of the water's tint (the engine's `waterHoles`), level 4's surface and sounds, in the city's colours. |
| 2026-12-14 | The Lost City's chapter 2 after the owner's second play: the far ledge made rock to the bottom (a dry pocket under it let him walk out of the water at land speed); chapter 2's arrow wired in (chapter 1's had been pointing back west all chapter). |
| 2026-12-14 | The Lost City's chapter 2 after the owner's first play (the owner's): the vent's stone moved from room 2's floor to the bottom just below its east edge (stepping off first lost it); a blackout sends it home there, held or dropped. |
| 2026-12-14 | The Lost City's chapter 2 built: THE DROWNED STREETS (see its Built note): her bell over his helmet in the free swim, the court's eel stung, breath failing in the crossing (the AIR bar, 20 seconds), the race past the conduit's two eels or along the floor, the egg under room 1, the sealed hall and the dome's planted air, the light-well's glide, their door, THE WARREN. The level grows east to 6900. Three things flagged as not built, for the owner. |
| 2026-12-14 | The Lost City's chapter 2, THE DROWNED STREETS, planned in detail and agreed (the owner's four answers): east through the lock (the level grows east), one waterline with rooms of air above it, the free swim, breath failing, the race rising past eels, air you plant as the centrepiece, the egg, out by stairs, a glide and a door; a bar of 20 seconds; the watchers stay above water. Docs only. |
| 2026-12-14 | The Lost City's chapter 1 made tall and tricky (the owner's fourth look; see its Built note): a switchback climb up the sea wall (a stone sent up a jet, a second vent, a running jump, a glide past two hanging bells), two gloams dropping from roofs (stung, gone; never a life), the watchers as teal jellyfish flying on ahead, and the chapter's end in deep water down their stair (breath waits for chapter 2). The lower pier and lock raised 170px; the band's pictures drawn in tiles (a frame back to about 1.5ms). |
| 2026-12-14 | The Lost City's view (the owner's): a vista's spot (the pool of light, the motes, the eye) so players know to stop; up the shaft five times as far, the city going on up and away (a tall picture painted as he comes and dropped after); his line HOW IS THIS EVEN POSSIBLE?; the password VISTA (was RUINS). |
| 2026-12-14 | The Lost City after the owner's second play (the owner's): the lift replaced by the kit's stone, socket and vent (dry, recoloured); the duct's block made heavy, dropping into a slot as the step to a terrace, lighting the back of the city teal; the lock's disc glowing; light and air drawn smooth at screen resolution, things kept in pixels; the Lost City's own theme after the black opening, thinning with each loss, in the jukebox. |
| 2026-12-14 | The Lost City after the owner's first play (the owner's): roofs shown (lit undersides); the lift made the Coral's exactly (shared `drawMakersLift`); a dangle before her grip gives (he hangs, unable to move, then drops); a crawl under a fallen dome on the far quay. |
| 2026-12-14 | The Lost City's look (the owner's): the early levels' makers, streamlined, their light as their magic (the runes), not the Wreck's straight lines and pipes; chapter 1 repainted so (smooth rounded stone, pale lips with a thread of light, standing stones, alcoves of runes, medallions, the Coral's lift, a swan-necked bough for the ring; the shaft in flowing terraces, domes and spires). The eels' homes: conduits, not pipes. |
| 2026-12-14 | The Lost City, chapter 1 built (THE SEA GATE, for the play test): the opening, her door, the lamp-crab, their lift, the view up the shaft (THE END IS NEAR), the swing failing at the crane's ring into the dry dock (her first step darker, a checkpoint), the two-block pit, the duct, the glide, their lock. Its departures from the plan listed in its Built note. |
| 2026-12-14 | The Lost City agreed (the owner's: "I agree with all of your proposed points"), with six answers: no swimming in the game; the old voice THE END IS NEAR and YOU ARE ALONE...; no ladders, no new moves; the flower's own brief theme (bright, summery, the landing's reflected) while he collects it; the nursery's egg, hard to find; the names kept, and a played walk through the garden carrying her, lifeless, with weight. The flagged conflicts rewritten (the air bar from the Lost City's chapter 2; the opening's stretch; the rationing note; climb's teal). Docs only. |
| 2026-12-14 | The Lost City proposed (mine, for the owner's approval; nothing built): five chapters (THE SEA GATE, THE DROWNED STREETS, THE WARREN, THE TERRACES, THE GARDEN), one loss and one of his skills each; four rules for every loss; her six looks to a glossy black; the city wet to dry, dark to light; eels, scuttlers, the lamp-crab; the old voice's two slots; the grey theme losing a voice with each loss; two eggs; checkpoints; the final level's rhymes; the reach check's states; nine conflicts flagged, none rewritten. Docs only. |
| 2026-12-14 | Bugs and the release report (the owner's, for this game and every one after): every bug found and fixed gets a row in `BUGS.md`, in the same commit as its fix: the day, who found it (the owner, Claude or a test), engine or game, and what was wrong. A slip counts once it was committed or published; a change of mind isn't a bug. Bugs from before the log are recovered from history before the first release and counted apart. `node tools/stats.js` gives the dev-test summary for the release: development time (from the commit times; near enough), lines of code by engine, game and tests, and the bugs. |
| 2026-12-14 | The Wreck's music replaced (the owner's: "I was wrong about the shanty and the jig... more spacious atmosphere, keep the basic caribbean vibes but add a dark twist"): a dark habanera in D minor at 70 (Phrygian E flat, A7 flat 9), a steel pan's call and a far answer, the Caribbean rhythm section coming in across the Tops (`SND.pirate`, as before), muffled in the Hull (`SND.shanty`, as before). The grey theme (the owner's: "a minor key version of the white theme. It's sad, it's slow. It's Jelly drawing her last breath"): song `grey`, from the pearl to the Wreck's end (`SND.grey`). In the jukebox THE CREW'S JIG is gone (the Wreck's row plays it whole); THE GREY THEME after it. See the Wreck, the music |
| 2026-12-14 | The Lost City's heart (the owner's): her powers fail in play there, one per chapter, in reverse order (the swing, breath, the sting, the chute, her tentacle's reach), each answered by one of his own skills; she darkens from grey to a shiny black, slumping; he places the flower in the mural himself. Climb dropped as her power. Replaces: powers working fully to the end of the Lost City, and bruised purple. |
| 2026-12-14 | The Wreck's end (the owner's): their gate into the Lost City; he walks in; the deep one pulls their tower, the tower's arm, her stern and the last span down into the void; the gate slams; black, the grey theme alone; the end card. The climb up their wall removed. |
| 2026-12-14 | After play, round 2 (the owner's): the makers' detail back (runes, rivets, vents, switches, gadgets); their block in the hold (the hoard's east face sheer); the pearl half the size; her lashes seen (a shiver, met out from him); the hold black, her glow fading; the bosun, the keel crew and the captain drawn as the crew; the mural behind him; the grey theme from the pearl. |
| 2026-12-14 | After play (the owner's): the Hold's way lit (the makers' thread, pulsing: to the pearl, then to their panel, a chevron down the hole); the pearl pearlescent (the mural's silhouette, shaded); the missing ring up to the mizzen's first yard painted (a test for every fixed ring); the survey's depth of field and the nest's view removed. |
| 2026-12-14 | The Wreck's chapter 5, THE HOLD, built (the owner's brief and my plan; see its Built note): the door, the hoard and the pearl, the waking, her blaze and her defence (never moved), the makers' cut in her bottom, the gantry under her keel and the crew chasing along it, the last rings over the void (the last holds him longest, then she is spent), the mural (the pearl found, the flower next), up their wall: the Wreck's end. Checkpoints 9 to 11; the level 4400 by 1360. |
| 2026-12-14 | Where a Wreck starts (the owner's): played on into from the Deep Run, from the beginning (an old checkpoint cleared); chosen from the level select or come back to, its checkpoint. Test play: Left/Right on the Wreck's row picks the chapter and checkpoint to start at, saved apart from the real one. The level select's rows close up so all nine fit (eight had run off the screen, BACK over them). |
| 2026-12-14 | The Wreck's survey remade (the owner's): five stops, each a thing to do or to fear brought sharp out of a softened ship (the earlier views' pull of focus: `LEVEL.look`, engine/depth.js), the pearl held by two octopus guards, the old voice YOU ARE A WRECK!; the guards replace the makers' line in the breach (they drag it down into the hold); Jelly sags after failing (flat dull grey, slumped, barely stirring) until the Hold. Proposed: chapter 5, the Hold and the way out (see its note). |
| 2026-12-13 | Jelly fails in the breach (the owner's): she opens, drifts him towards the pearl, it flares and drinks her light, she greys and folds; he falls hard to the gallery floor (the main deck cut under the breach), the screen shaken, down a beat. The pearl (my recommendation): a lure on the makers' line, reeled down into the hold. |
| 2026-12-13 | The pearl made the mural's own (the owner's): one drawing shared with the mural (`MURAL_PEARL`), violet, in the breach; it sinks away as he drops in; its violet at the hold door's seams. |
| 2026-12-13 | The Wreck's way (the owner's: no idea where to go or why; the arrow never worked there): the opening survey over the whole ship (goal, threats, path), the pearl's light in the breach as a beacon, the guide arrow along the whole route (stuck measured by getting no nearer), the egg's stump easier. See the way note. |
| 2026-12-13 | The Wreck eased (the owner's, after play: the slings in the Tops too hard, the octopuses maddening): five octopuses to two from the main top to the nest (holes sealed with the makers' plates), backup lifts on the main top and the mizzen top, her reach 64 to 80, the crane's jib dwelling twice as long. See the Eased note. |
| 2026-12-13 | The Wreck, chapter 4 built: THE HULL (the owner's yes to the plan: the frieze gallery, the heavy ring and the crate, hiding from the bosun's lantern, the egg in his cabin, the hold's door). See its Built note. The breach is no longer the end. No chute inside the hull (mine, for the owner). |
| 2026-12-13 | The jukebox lists the crew's jig as its own row, after the shanty (the owner asked whether it was in the jukebox: it was, but in place of the eerie shanty). The shanty's row is eerie again (the whole crew, no jig); THE CREW'S JIG plays it as it ends up (game/hb2.js, the Wreck's `also`; game/jukebox.js; tests/title.js). |
| 2026-12-13 | The shanty turns into the crew's jig across the Tops (the owner's: "I want the Wreck's music to morph into [a Caribbean pirate adventure score's spirit] as the level progresses (so from say chapter 3)... I don't want to copy that music... but something that evokes fun and pirates"). Our own: a pirate band's layers fading in with his progress across the Tops (`SND.pirate`, from the masthead to the breach), the eerie fading out, her drained call kept over it; the jukebox plays it as it ends up. See the shanty, above. The Hull's sound left open |
| 2026-12-13 | The watchers' calls given meanings (the owner's: "Can we get them to mean different things A = 'pay attention to me' B = 'over here' C = generic call", and the call "triggered just before watchers appear"). A, their warbling call: just before each watcher comes into view (about a second's walk off screen, from its side, once a visit), as they arrive (the Landing's fly-in, the Spouts' at the start, the Coral's flock from the west, the Conch's birds coming down to him, just before the Deep Run's come up out of the shaft), and when one shows him something (the Landing's vista, each stone it lights; the Stacks' watcher lifting to take the conch; the Spouts' lifting off at the end). B, the two notes: leading him (the Stacks' bird from perch to perch and its "come on", the Coral's flock hopping along the ridge and diving off the cliff ahead of him, the Spouts' bird at the well). C, a new sound (the quick pair of sweeping chirps the ambience made, now a sound of its own): everything else: perched, startled, flying off, the Deep Run's popping up, the Wreck's, and all the far-off calling in the background, a little louder than before so it isn't lost under the score. The background never uses A or B now |
| 2026-12-13 | The sound effects modernised (the owner's: they "definitely stick out" against the new score): no longer 8-bit at 22kHz but made at the device's rate in floating point, so their tails decay clean instead of gritty and the highs are real, not folded back; each filter kept to its old colour at the new rate; the sand steps and the title's surf rolled off above 9kHz so they don't fizz; loudness as before (within the sounds' own randomness, except the blocks' scrape about 1.5 dB softer and the rumble 1.4 dB fuller). Made lazily, so starting the sound does less than before (about 140ms of work at the first tap, from about 365). The sounds themselves (what each is made of) unchanged: a redesign, sound by sound, is the next step if wanted |
| 2026-12-13 | The new score the game's only music (the owner's, having heard it: "soooo much better... It keeps the vibe but improves everything about it. Please wire it in to the levels and remove all reference to the old tracks"). The old songs deleted from `game/audio.js` with the instruments only they used (their 8-bit harp, pad, flute, bass, drums, organ, harpsichord, acid, glass, electric piano, sub, pulse, horn, claps, shakers, his old breath), and HOMEBOUND's `deep`; the tunes and chords moved into `game/score.js`, which registers each song under its own name; `audio.js` keeps the sequencer, the sounds, the ambience and what the levels tell the music (`SND.state`). The jukebox's NEW rows and its LEVELS switch gone with them (the list as before the trial). The workbench, which played HOMEBOUND's `deep`, plays the Crags' song (the same deep ambience). The music's descriptions here brought up to the new score's instruments |
| 2026-12-13 | The score rewritten (the owner's: "each track rewritten. Follow the guidance, the description, but drop the need for that Amiga sound. Sweeping modern electronic soundtrack is the flavour of the day. Bring emotions, drama, and intrigue to the party"), on trial: all ten songs, each to its brief (its key, tempo, tune and sections, and all a level drives: the crags' air, the coral's door, the Deep Run's stretches and crash, the white theme's and the shanty's stages, the well's fall to a heartbeat), in `game/score.js`, as `<song>_new`. Live synth voices at the full sample rate (wide pads, strings, a brass voice, a formant choir, a breathy lead), plucked arpeggios through a tempo-synced ping-pong delay, modern drums, risers, impacts and sidechain pumping, a room per song. New in the writing: the title's triumph on brass and strings in octaves over a half-time beat, with impacts; the Stacks' clock and its bell on the tritone; the Spouts' tune on a low brass; the Conch's drone and the Shallows' tune drifting down from far above (the sound pass's proposal); the Crags' tritone rising as a brass groan, his breath and heart close, past the grey water; the Coral's choir; the Deep Run's hook (the theme's shape, A D F E turned B E F E, in her rage) and a breakdown that slams back in; the white theme's choir and brass; the shanty's formant crew and a ship's horn far off. It carries the fixes (every note its whole length, heard on a phone, one loudness), so the FIXED trial is gone. In the jukebox each song as NEW (test play); its switch (N) has the levels play the new music. |
| 2026-12-13 | (Superseded the same day by the rewrite, above.) The music's review (the owner's: graded for professional quality and atmosphere, to be memorable and cinematic). Three fixes found in every song, on trial as each song's FIXED version in the jukebox (test play only; the levels still play the songs as they were until the owner hears them): held notes last their whole length (a sample played faster for a higher note ran out early: the white theme's last D at 45% of its length, the title's high A at 48%, pad chords losing their top notes mid-bar; the flute and horn now sustain); heard on a phone (the conch's heartbeat was all but silent on a phone's speaker, the Deep Run's bass and kick lost their punch: their harmonics and a knock added, the low end kept); the songs within about 5 dB of each other (they spanned 15: the Deep Run -22 LUFS, the coral -36, the shanty far off -36): full songs -29, the Deep Run -27, the quiet scenes -31 to -32. |
| 2026-12-13 | The Wreck, chapter 3 built: THE TOPS (the owner's: the makers' machinery taking over, the makers dark, the octopuses a threat, a captured octopus). See its Built note: the crane's slewing jib, the station and the car down to the mizzen, the specimen, the clamp, the jaw and the cutter, the hauler-grabbers, the flickering ring, the nest's view, the egg past the jaw, the breach. Vista lines are drafts for the owner. |
| 2026-12-13 | The Wreck, from play (the owner didn't see the octopus): the chapter's end waits for the grabber's first go (landing on the far lip he reached the mast while it was still flashing; now it peeks, flashes, reaches, is stung and sulks, about two seconds, then the end). The snatch plays again on a resumed Wreck (a saved checkpoint had marked it played, so a returning player never saw it), not on Restart; and it can fire anywhere up to the well (a quick player beat the bird). |
| 2026-12-13 | The owner's second play of the Shrouds: up to the top; the sling good now; pirate octopuses working, the makers' sci-fi coming through, Jelly's dulling noticed. Then: (1) the octopuses no threat (only shocked): stung, one now swats back, shoving him about 40px from its hole with a hop (off his ledge near its end: a tier lost), a stone knocked out of his hands (`octoShove`); on the pair's yard the near one's swat throws him into the far one's reach while her sting rests: the plug matters. (2) the first stone read as a coral-level box: the crate replaced by a makers' jointed arm holding each stone out in a black claw, a teal scan on it (open once taken). (3) no music heard: the shanty never moved to its Shrouds stage (call and response), and its Gangway stage was too faint; both fixed. (4) more makers' machinery as the Wreck goes on: the ship ensnared, the makers dark (eventually), against Jelly's warmth: for the Tops on. |
| 2026-12-13 | The Shrouds after first play (the owner's): the sling froze and stretched (fixed: no chute while she holds a ring); the way up unclear. The wayfinding pass: the bracket out to the strut so a sling off the folded boom lands on it (letting go with Down a choice now, not required), its post where he lands; the camera framing him lower up the masts; rings glinting faintly from afar; the look-alike ground removed (the topmast's yards, the towers behind the masts, the gantry beam's end, the duct's rungs). |
| 2026-12-13 | The Wreck, chapter 2 built: THE SHROUDS (the owner's brief: makers' switches, stones and vents; the makers' things at odds with the octopuses' look; no sling carrying; a switch is a post she touches; not rushed). See its Built note: the vent and its stone, the cup tops and their hatches (the two checkpoints), the posts and the boom (the let-go onto the bracket), the glide to the main mast's ratlines, the plug, the end on the masthead. |
| 2026-12-13 | Her decline (the owner's): in the Wreck she feels powered up, a deliberate misdirection before the decline bites. Proposed for the Wreck's later chapters: a sling's line trembling a beat too long before its ping, a ring's glint flickering once; never a failure. |
| 2026-12-12 | The Wreck's palettes (the owner's): the octopuses cerise and inky blue with a bruise-purple lowlight (the ship and the octopuses recoloured; their flash white bands); the makers teal, white and black, their edges white-teal on top, teal at the sides, black under. See-through things have no edge. |
| 2026-12-12 | The Wreck: the cerise moved from the screen's edges to rim light on the things in the scene (the owner's): lit from above, top edges bright, sides fainter; on the yard behind, painted in and hazed. |
| 2026-12-12 | The Wreck's art pass (the owner's): the makers strong from the first frame and bolted awkwardly onto the ship they are taking apart; the ship the octopuses', pirate-coded, sci-fi, suckers and tentacle pipes, never wooden; the breaking yard behind in depth (the depth engine); the particles explained as flakes of the ship's skin, shed by the cutting and lifted by the field; the octopus's flash moved off its eyes. `game/wreck-paint.js`. |
| 2026-12-12 | The Wreck: the swing replaced by THE SLING (the owner's): jump near a ring, her tentacle shoots out like a sticky web, sticks, draws him in and back like an elastic band, and pings him forward; she offers (the glint), he asks (Jump), she does (the same every time). `game/sling.js` replaces `game/swing.js`. |
| 2026-12-12 | The Wreck, the owner's after the first look: the basic colour inky blue, the cerise only as a glow at its edges (the cerise all over was too much; an art pass once the layout is settled); the swing's tentacle shoots out like a sticky web and sticks to the ring, and the line is never short (40px at least, paid out), every swing easy. |
| 2026-12-12 | The Wreck, chapter 1 built as the slice: THE GANGWAY (see the Wreck's Built note): the swing (`game/swing.js`), the pirate octopuses (`game/octopus.js`), the cerise light over a painted level, the watchers changing, the shanty's first stage; saved checkpoints; `tests/wreck.js`; `tests/reach.js` swings. Password WRECK a stand-in. |
| 2026-12-12 | The Wreck's outline agreed (the owner's: all the recommendations, to refine in play): a foreign ship the makers kept; high, up, then down, the main mast as spine; five chapters (the Gangway, the Shrouds, the Tops, the Hull, the Hold), two saved, ratcheting checkpoints each; the swing (she catches, he lets go: Left/Right pump, Jump leaps, Down drops; one anchor kind; across and up); the octopuses (the tell, the grab on his feet only, the sting's rest and the crews, one tier lost); the look (the sea as the roof, held by the makers' cerise field; her white untinted; teal and the octopuses' flash the only other colours); the makers' frieze, the pearl under the mast, what stays unanswered; her grey after the escape's last hold; the shanty by chapter; the watchers high and far. The owner's addition: the watchers change shape here, one step from birds towards jellyfish, without giving the game away (proposed: as they fly out into the cerise). |
| 2026-12-12 | The Wreck, first decisions (the owner's): one level in chapters with checkpoints; an air pocket under the sea (Jelly off his helmet); swing with the white Jelly; an eerie cerise glow, her white glow above it (angelic); a sea shanty on the white theme, eerie not cheery; the Makers and the Wreck's mystery; enemies return as pirate octopuses with stretchy tentacles that pull him down, never kill; the watchers keep their distance. The story table's first turn now says the white theme (it supersedes the title theme at the kelp). |
| 2026-12-12 | The Deep Run (the owner's): her bell follows his walk's bob, seated by the frame he's drawn with (the helmet found in each frame), not a fixed height. Nothing else drawn differently (parity identical). |
| 2026-12-12 | The Deep Run, the owner's note: upright (on the floor, in the pocket, at the mural) her bell sits on his helmet as it does head down: seated by his frames (its crown just over his helmet's, its rim at the helmet's foot, centred, short tentacles at his collar); it was too low and a pixel to the side, over his visor and chest. Her light and her reach come from there. |
| 2026-12-12 | The Deep Run's kelp (the owner's): the kelp he picks up matches its picture on the mural, as the coral does: one drawing (`MURAL_KELP`, `drawKelpStrand`, in game/mural.js), the mural's at 1, the world's at 2, standing in its basin and carried the same through her taking it (was three swaying fronds). |
| 2026-12-12 | The Deep Run's mural (the owner's): the pearl flickers in and fades back to stone at the Reef's kelp's timing (80 frames after the sonar ping, was 90), its glow the same; the kelp glows a moment as it locks in, as the coral did; the conch and coral stay lit throughout. |
| 2026-12-14 | The Deep Run (the owner's): the touch Jump button says FAST in the chase; held, the streaks and the other signs of speed race. |
| 2026-12-13 | The Deep Run's end (the owner's: far too hard, and the wet-to-dry made no sense): Mother crashes and fails at their collar at the top of the narrowing, on screen (the camera holds on her; he drifts in the quiet), then is gone; her lunge removed, the kelp taken in peace; a makers' hatch and lock (sealed, drained, the hatch over him open) make the wet dry; the Wreck's colours (cerise, deep purple, blue) creep in at the mural, round her door, down the tunnel and in the Wreck's first sight. |
| 2026-12-12 | The Deep Run's art pass (the owner's): the level in the makers' visual language, more of it the deeper he goes (the owner's choice: raw rock at the top with their sliding slabs; buried pieces; their lining in runs with collars and a pulsing thread; beams; fallen blocks; far pillars; the narrows their throat; their hall at the bottom). The kelp's four lights made lamps (crystals in cages on posts, pools of light, motes; a basin for the kelp; her glyph great over the shrine, flaring as it's taken). The mural aged with wrack (seaweed blades, dripping, a heap at its foot, a tide line, barnacles). The crawl space a duct, the tunnel their conduit, her door in their frame. Drawing kept as cheap as before (the rock one textured shape a side, the bottom's back drawn once). |
| 2026-12-12 | The jukebox (the owner's): THE WHITE THEME added, after the Deep Run's song, played whole (horn and heartbeat, as at the mural). A level can list other songs (`also`). |
| 2026-12-12 | The white theme (the owner's), in place of the triumph from the kelp to the Wreck, which would have played over her lunge and her loss: her tune with the colour drained out (the title theme's tune at half pace, every third bleached to a fourth, open fifths, no thirds), growing as she drains: muffled glass under the water, clear in the air pocket, whole as she lights the mural. A game-wide motif: the music carries it from here on (section 7). Its song `white`; `deeprunwin` gone. |
| 2026-12-12 | (Superseded the same day by the white theme, above.) The Deep Run (the owner's): once the kelp is his, the music turns to a variation on the HOMEBOUND 2 title theme's triumph (its tri and tri2), at the Run's pace on the chase's breakbeat, muffled under the water and clear in the air pocket, until the Wreck is in sight. Its own song, `deeprunwin`; the pocket no longer silent. |
| 2026-12-12 | Testing (the owner's): high quality but efficient, run when what changed could break what a test checks, not "just because". Every suite after any code change (about a minute); the reach checker only on levels whose ground could have moved (a level's own files: that level; movement, abilities, the kit, her glide: every level); parity when a change shouldn't alter play. Each report says what was run and skipped, and why. The rule is in tests/README.md. |
| 2026-12-12 | The title theme (the owner's): HOMEBOUND 2's own, replacing HOMEBOUND's `shore`. HOMEBOUND's tune turned major, about a minute (1:05), through the Shallows, the Reef and the Deep to a triumph and home; a soft horn added for it. It plays again as he takes the kelp and finds the Wreck. In the jukebox: HOMEBOUND 2, THE THEME. |
| 2026-12-12 | The Deep Run, the owner's notes after first play. Easy to hard smoothly: wide ledges in the drop and open water pull back into the walls as he comes (less and later each time), the walls' ledges start further apart and tighten, her rage's too; he sits higher on the screen to see more coming, her jaws just above. Long soft streaks near the camera at speed (the depth engine). The watchers replace the little fish: the Reef's flock with him all the way down, leading into the gaps, round the kelp's lights, into the crawl space, up out of the puddle into the pocket, watching at the mural, flying on down the tunnel. The music threatening, not jolly: E Phrygian, a galloping bass, a siren in the last stretch; the Shallows' tune taken out of it. |
| 2026-12-12 | The Deep Run built as a blockout, playable end to end: the drop, the five stretches (the egg's nook in the walls, loose rock in her rage, the trench pinching to the narrows), her crash, the kelp in its four lights, the lunge and the crawl space, the pocket, the mural with the old voice, her white for good and her slide to his back, her slow door, the tunnel, a placeholder Wreck. The chase is about 1:55 at a full dive (the table says 2:40). Its song (`deeprun`), her bleach (`JELLY.bleach`). Not built: her daughter, the narrow focus, the Wreck's real look. |
| 2026-12-12 | The Deep Run designed (the owner's): one level, a flight for his life, run on instinct. Mother (the Even Bigger Fish) bears down from the top of the screen, eyes squeezed shut, raging (her daughter, stung in the Crags, seen at her side for a second); Barnes head down throughout, steering, Jump to dive harder; losing ground is her gaining, and a catch is a gulp and a spit back to the last checkpoint. Breath is relied on, not taught (her gift, not his skill; no skill for him here); no sting asked. The stretches: the drop, open water, the walls, her rage, the lights; she crashes into the narrows (too big, eyes shut); the kelp in the centre of its four lights; the crawl space as she lunges; the air pocket, the mural (the old voice: "ARE YOU QUICK ENOUGH?"), her white for good as she lights it, the tunnel, her door, the Wreck's first sight. Her colour drains with depth to a milky white. A little fleeing fish for the light note. No watchers. One egg (five placed, five left: the stale "six" fixed). Electronic music, Daft Punk meets the Prodigy, cut dead at the crash. Password DEPTH. |
| 2026-12-12 | The jukebox (the owner's): each song's length, one pass through it before it loops (the conch's heartbeat 0:15, the rest 1:20 to 1:35), and the playing one's place in it, read from the music itself. |
| 2026-12-12 | The jukebox, after the owner's playtest (songs didn't always start; the list couldn't be scrolled on a phone). Found: with the music off (M, or the phone's note button) it played nothing and didn't say why; on a phone its rows were too small for a fingertip. Now choosing a song turns the music on (and the jukebox says when it's off); on a phone the list scrolls with a swipe (with momentum, and a bar showing where you are), the rows are taller, BACK sits in the top corner. The coral's song is left as it is: its first bars are nearly silent, as in its level. |
| 2026-12-12 | The title (the owner's): Barnes under Jelly's bell moved from the top left, half behind the logo, to the middle of the screen under the subtitle, the centrepiece; hanging on and swaying slowly as she drifts, no longer falling past. The start prompt and options moved down to make room. |
| 2026-12-12 | The title screen and the jukebox (the owner's request). The title is HOMEBOUND's Amiga title made the sequel's: chrome HOMEBOUND with Jelly's teal sea in its lower half and a big 2 in the original's sunset and earth, copper bars, a glint, a sine scroller telling the premise and keys, Barnes under her canopy, the Shallows' sea behind. The jukebox (J on the title): the title's song and each level's own, unlocked as levels are reached (all open in test play), with a spectrum. The title's song is still HOMEBOUND's `shore`: HOMEBOUND 2 has no title theme yet. |
| 2026-12-12 | Her decline (the owner's): her colour drains through the Deep Run and she ends it white, for good; grey by the end of the Wreck; a bruised purple by the end of the Lost City, where she goes still. She is lifeless in his arms through the whole final level, until the very end: no powers at all there ("a burden (a necessary one), not a help"), only his own crawl, carry and push. Gone: the Failing and Warning stages, her powers failing one by one, the purple warning flash, the reverse-order proposal. Proposed: her white bleached, never white-hot; the flickers end with the Reef. |
| 2026-12-12 | Pacing (the owner's): one level each from here: the Deep Run a short sharp shock, after which she loses her colour for good (the first turn moved there from the Reef's end); the Wreck one big exploration of height and danger; the Lost City every challenge put together, the most taxing; the final level grief, one hit. Eleven levels in all. Failure costs ground, never life, from here to the end (open question 11 settled). Proposed: count in minutes, rotate the kind of tension, teach before testing, peak difficulty in the Lost City, ration "she fails, then recovers", a light note in every area. |
| 2026-12-12 | The coral level, the owner's: the lamps along the glide's way (door's ledge to top shelf) taken out, and the camera's trip with them: the first shelf is an easy hop to the door's ledge, so they marked one way of two. The trip is now the channel's light to the door, it opens, a beat, back to him. The lift: a block only sends it up if it doesn't overhang the lip's side (one did, caught under the lip, and the lift stuck half way with the block held: a trap); anything stopping it on the way up sends it back down, and it never stops between. |
| 2026-12-12 | The coral level: the makers' lift (the owner's choice of three). The way round (crawl, shaft, grate) and the block rising on the lip taken out: the owner found pushing a block into the wall to have it reappear above counterintuitive and untaught. A plate at the lip's end, resting on the floor; a block on it and it hums and rises to the lip (the first push teaches it: the passage's block rides it up, then off its edge to the shelf's foot); empty, it goes down and stays; loaded up top it goes down and up again. It waits for anything under it and won't pin him under the door's ledge; its stop keeps a block from being pushed west off it into the passage. The first shelf starts 20 further east (the plate's room), the second and top shelves with it (the reach checker: closer, the shelf's block let him skip a step). The kit: a level's `canPush(b, dir)` may refuse a push. Seeds only: the lift comes back after the Deep Run. |
| 2026-12-12 | The coral level: stacking. The first shelf two blocks high; a third block on the room's floor; the passage's lands at the shelf's foot off the lip, and the other must be dropped onto it from the lip: a block lost against the room's west wall rises on the lip, and a way round (a crawl, a shaft with a ledge, a makers' grate into the passage) gets him back up behind it. The lip's roof (the door's ledge carried over it) keeps the shelf out of a jump from it. The shelf's block pushed off its west edge wedges under that ledge: it counts as lost and comes back home (the owner found it a trap: wedged, it couldn't be pushed back). The kit: a block tipping toward a wall stays wedged at the edge; one lost waits to rise while its home is taken by another block. |
| 2026-12-12 | The coral level, the owner's notes before stacking: consistency. The camera's glance at the pad on the first lift taken out (the stones are known by now). The pad's pipe drawn as every other socket's (the kit's dotted crack under the ground, lit as the light runs; no groove, no extra light round the pad). The walk to the cliff given the Crags' verticality: crags stand on the ridge, tier on tier, painted with the Crags' own painter (one to climb over, a dip, a tall stack of three, a low one, the cliff's own stack); the cliff face in the dive painted the same; the level 60px taller for the sky over them; the watchers perch on their tops. |
| 2026-12-12 | The Reef's level 2's ending rebuilt to the owner's design: the leap, not the fall. The way back seals behind him on the crown (a makers' slab rises in the ramp's mouth); after the mural a flock of seven teal watchers swoops in and leads him east along a new ridge over the rooms to a cliff top, hopping ahead; there they dive off first; Jelly peels off his pack and beckons over the drop (the Landing's); his jump; she wraps round his helmet (no chute) and he tips head down; a long painted drop down the cliff face; a gannet's entry into the dark sea; under, straight down, bubbles, her light steady teal round his helmet and thrown ahead; black, her light last. The tilt, the pit and the teal-to-black fade are gone. The level is taller (sky over the crown) and wider (the ridge and cliff); a dive pose for him (legs together, arms back). Sounds: the drop's wind and the gannet's plunge. The reach checker no longer counts a spot where he'd stand inside rock (a crawlspace's roof), which gave a false way up through the reef's back; levels 1-5 read as before. |
| 2026-12-11 | The blocks' scrape made smooth (the owner's: too staccato): one continuous grating scrape, looped, while a block moves, easing in as it starts and out in a tenth of a second as it stops (and when it sinks home); the crunch as it gives and lands kept. |
| 2026-12-11 | The blocks' sound, the owner's (it went on too long, even after a block stopped; it should match what they're made of): they are crag rock, the reef's old coral stone, porous and brittle. They had the stone doors' long grind (2.6 seconds, a new one every third of a second, overlapping); now their own short sounds: a gritty grating drag, crumbs crackling off, a sixth of a second each, so it stops when the block does; a dull crunch as it first gives and as it lands; grinding down and up when it sinks home. In the room's reverb. |
| 2026-12-11 | The coral level, the owner's notes: the scenery behind the mural now has the Crags' depth (the sky's clouds and far crags out of focus, as at the Crags' start). Her glow and the coral's now match the Shallows' level 4 exactly: one look, the kit's (`drawJellyLight`: a smooth teal glow forty pixels across, pulsing gently, lifting the dark by the same amount), the coral's in its orange; dimmer while she's grey. Level 4 draws hers with it too, pixel for pixel as before. Lower, to show her frailty, stays an option for later levels. |
| 2026-12-11 | The coral level, the owner's (the real gap at last): from the first shelf he couldn't see the door's ledge at all, in the dark. Now the dark lifts round the ledge and its door, its lip catches the light and a band of her light runs along its face, breathing, brighter once the door opens. (The lamps below stay, dead till the door opens.) |
| 2026-12-11 | The coral level, the owner's (correcting the entry below: the gap was the glide, not the blocks): he didn't know he could get from the top shelf all the way to the door's ledge on the left. Now a line of the makers' small lamps is set in the back wall along the glide's way, from the ledge up to the top shelf's edge: dead till the door opens, then lit one by one from the door, the camera following them up to the shelf before it comes back to him; they stay lit. The blocks' outlines below are taken out again (not what was meant; too much said). |
| 2026-12-11 | The coral level, the owner's: seeing that the jump up from the second block is possible is the guidance needed. At the foot of each shelf's wall, where a block makes a step, a block's outline in her light with her small glyph in it (as an empty socket shows its stone's), breathing, brighter while he pushes, gone once a block stands there. |
| 2026-12-11 | The coral level's opening halved (the owner's: too slow): about 7 seconds from black to his first step, was 14; every beat kept (the fade up, the puddle, the crawl out, her grey, the dark, the orange becoming the coral). |
| 2026-12-11 | The coral level, the owner's first play: his steps were too loud and not his usual (only the engine's scuff): now his usual stone tap with it, soft, with reverb and an echo off the far walls in the two big rooms (a big empty space), closer in the stair and passages, dry outside. After the stone, what next wasn't clear: now the first time he lifts it the camera glances down at the pad, calling (rings rising, a pulse up a channel), and back; a channel is cut from the pad up the west wall to the upper door, and seating the stone sends the light up it to the door, the camera following, and it opens. |
| 2026-12-11 | The Reef's mural shows the conch lit (the owner's: it's already been collected), whatever the save says: on one road every area before a mural is done, test play and a fresh save included. |
| 2026-12-11 | The Reef's level 2 built, as decided: THE CORAL for now (password CORAL; its name still open). The wake (no music, the drips; they crawl out of the puddle, her glow grey for a beat, then out; the orange in the black becomes the coral); he walks to it himself; she comes round and takes it; her door opens and the music starts; the stair up in grey daylight through cracks; the passage's block (he leans in, the old voice as he first leans, "HAVE YOU GOT THE STRENGTH?", then it gives); the puzzle room (the passage's block off the lip, two blocks as steps to the high east shelf, the glowing stone down to the pad, the camera to the upper door as it opens, her chute from the top shelf to the door's ledge; the egg in a crawl space off the top shelf); the crown in breaking sun, the mural (the coral lit, the Deep Run's hint flashing), the tilt into black water, her glow the last colour. Pushing is the kit's (`newBlock`, `updateBlocks`, `drawBlock`): lean, give, slower than walking; no pulling, not with the stone; pushed off a ledge a block falls; a block pushed where it would strand the puzzle sinks and comes back. Built with the makers' parts, the kit's alien door and carrying, the mural's, and the old voice's drawing (shared with the vistas'). Not built: the watchers; the music is a first go, to be heard. |
| 2026-12-11 | The Reef's level 2, the owner's design (replacing the proposed outline of the same day): the dark room, no music, dripping water; they crawl out of a puddle, she flickers grey and her light goes out; the coral's orange in the black, she comes round and takes it; the ancient door, the makers' stair up in grey daylight; the first push, a crag-coloured block in a narrow passage; the puzzle room (blocks, height, a glowing stone on a pad that looks like a spout's socket but opens a door on the upper left); out to the mural in breaking sun; the land tilts and they slide into black water, her glow fading to black. Proposed: the puzzle room's logic (the chute in the dry room to the door), and answers for what it leaves open. |
| 2026-12-11 | The Reef's level 2 outlined, proposed, for the owner to react to (nothing built): THE LOCKS. The owner's choices: pushing is blocks that move water; the dry room a sealed makers' room. Proposed: a diving bell the current delivers them into (dry because its air is trapped), pushing learned there in safety, the window's vista with the old voice's third line ("WILL YOU PUSH ON WITHOUT HER?"), a glide in the bell, the coral's chamber (a holder, the sting asked), her door, four locks up to the sky (a float rides each vault's water; a block on a drain fills it; the level's egg on the wrong way up), the mural on the reef's crown, and a drop-off into the Deep Run. Blocks and vaults to go into the kit. |
| 2026-12-11 | The Crags' reusable parts given their homes (the owner's), so level 2 builds with them rather than copying: the makers' visual language (her glyph, plaques, the conduit, its mouth, the door frame) into `game/makers-art.js`; switching his air off for a scene into the kit's air (`airOff`, `airLevel`, the bar fading); a view's sharp things into the engine's vistas (`sharp`). Nothing seen or played changes (every reference picture identical, pixel for pixel; parity identical). |
| 2026-12-11 | The pipe no longer appears from nowhere as her door opens (the owner's: "a bit glitchy"): it is there all along under the bed, choked with silt, and the sea rushing in scours it out, west to east, before the current comes. The LOW ON AIR warning is cleared with his air as she reaches for the door. |
| 2026-12-11 | The Crags' music, the owner's notes (creepier, a quarter more atmospheric; the constricted air first; murky and grey): slower and sparser, heard through a lowpass that closes as his air runs down; his breath in the helmet, quicker and closer as it goes; the flute's ghost a shade flat; a tritone groaning far below; a cold far-off figure, rarely. The murk is the Crags' alone. |
| 2026-12-11 | Two discussions of the same day brought together: the crags' work (the coral drawn as the mural's, the Reef's egg, the makers' current at the end, the Reef two levels) and one road. The crags now end in the current into level 2, not the pit; the earlier outline for level 2 (under the water, three flashing together) marked superseded by the owner's dry room; the open questions it raised (the Deep Run's tier, swimming, the passwords) settled. |
| 2026-12-11 | Barnes's Reef skill is pushing (the owner's; it was swimming through tight gaps), to become clear with level 2, now being designed. Swimming is no longer planned; its proposed old voice line goes with it. Docs only. |
| 2026-12-11 | The Reef is two levels (the owner's; it was four): the Crags, almost complete, and a second in which he collects the coral and climbs back up to the mural, beginning in a surprisingly dry room. Its level design to be worked out in its own discussion. The thorns, the dark and the coral as separate levels gone, with the passwords THORN and SWIMS; where the swimming skill and the old voice's third line fall is now open. Docs only. |
| 2026-12-11 | One road (the owner's: Barnes and Jelly deserve a dedicated story; branching saved for a future game). The areas in a fixed order: the Shallows, the Reef, the Deep Run, the Wreck, the Lost City, the final level, then the homecoming: down, the bottom, back up. Pillar 5 rewritten ("one road, told in order"); the tiers gone; each mural flashes one next (the Reef's no longer three at once); an area may use any earlier power. The sonar map removed (the sonar's ping kept at every mural: it will matter in the final level). The Kestrel no longer a hub: seen on the landing's beach at the start and again at the end. Bonus sections removed from every area; the landing's sealed door stays as a clue, and at the homecoming, the very last level, it opens and her eggs hatch: Barnes's new family, up to ten little jellies. Proposed: the air bar gone for good once breath is given, back when it fails; her powers failing in reverse order, the chute last; a step of her decline at each mural. Docs only: nothing built. |
| 2026-12-11 | The Crags' view, the owner's notes: its words now his "THERE'S SOMETHING IN THE WATER." and the ancient voice's "MIND YOU DON'T FALL!"; the vent's mouth drawn sharp with its socket and her door, so where the stone goes reads clearly. |
| 2026-12-11 | The owner's notes on the pipe and the air. His air is off from the moment she is whole and reaches for her door: before, it could run out in the rush and wake him back at the door mid-scene. The bar fades out, the heartbeat calms. The pipe aged like the rest of the makers' work (chips, stains, cracks, silt and dead weed, dead and flickering inlay, a broken collar), and her glyph made findable: the doors' glyph on plaques of the spouts' pale stone, one split and dead. |
| 2026-12-11 | The crags' art pass, the owner's notes: the landscape changed this session made consistent (the nest crag's west foot no longer runs down through the sea bed: the bed under it, as everywhere; the egg hollow's roof lumps of the crag's rock, inked, its lip rounded, a coral spike at it; the hidden channel's edge no longer peeking under the bed). The current's channel made the makers' pipe (her doors' stone, the spouts' collars and carved mouth, teal threaded through, glyphs; asleep, then woken, a pulse running east), its water's head a churning wall of foam and bubbles that bursts from the mouth and leads them out. |
| 2026-12-11 | The owner's: the Reef is two levels after all: level 2 holds the coral, the way up to the surface and the Reef's mural. The crags' end reworked: through her door, a short drop into a hidden channel, and a current not the tide's (clear blue, lanes of light, purposeful, the world helping) carries them back east and off the screen. The coral's chamber taken out of the crags (for level 2). The coral in the world is the mural's coral, one drawing (`MURAL_CORAL`, `drawCoral`). Level 2 outlined, proposed. |
| 2026-12-11 | The coral (the owner's): the pit behind her door replaced by a chamber pushed sideways: the passage steps down west under the nest crag and the bed into the coral's chamber, wholly under the water. The rush carries him across it to the vent at the far end (his air held); the door shuts behind; calm, the vent fills him, no tide. The coral glows on a rock mid-floor; she takes it (the mural's coral found); a moment's calm; the whole floor gives way, no warning; down, the dark closing till only her glow is left for two heartbeats; won. The level is deeper (520). Still open: the Reef's mural. |
| 2026-12-11 | The Reef is one level, the crags, and goes straight into the Deep Run (the owner's); the four-level plan superseded. Open because of it: the coral and the Reef's mural, the Deep Run's tier, where his swimming is learned, the passwords. The Reef's egg (the owner's: in the big fish's section, to give it a purpose): a crawl space under the view crag's foot on her side, dark, the egg at its back; her water runs to its mouth. Six eggs left for the Deep Run, the Wreck and the Lost City. |
| 2026-12-11 | The Crags, the owner's playtest: too easy to black out in the shoal. An air seep at the pool's far end (bubbles from a crack in the bed: standing in them he breathes, slower than at the surface, in the fight too; a blackout still wakes him at the door), and the clue by the door: a hairline seam along the bed leading to it, the odd bubble escaping. |
| 2026-12-11 | The Crags' ending, the owner's: Jelly fails to open her door (thrown off, grey); the shoal (seven lancers) comes and he faces it, his hands his own, dodging by the coil; grey, she can't sting, and each that gets through costs air; her colour comes back over nine seconds as his air runs to about a fifth; whole, she opens the door and the sea sweeps him through into the pit. Too many hits and he blacks out, waking at the door to face it again. (It had been watched, not played: too like the Shallows' level 4 ending.) The guide arrow says nothing during it. |
| 2026-12-11 | The Crags, the owner's playtest: the nest's spout went on too long; now it breaks the slab and falls back at once (no breath to ride at the hole), so the hole reads as the way down. The vista's door looked transparent (softened by the view's depth, its dark the water's); it is drawn again sharp over the veil, with the vent. |
| 2026-12-11 | The Crags' ending, the owner's: the nest empty; as she opens her door a shoal of lancers (fourteen) streams in from the east; she stings two and goes grey; the rest drive him back through the doorway, down the passage and into the pit, his hands off it. No going back. (The vent's burst had scattered the nest's three lancers for good, so nothing was left by the time he was down.) |
| 2026-12-11 | The Crags, the owner's playtest of the nest from above: the hint (THE WATER RUNS TO THEM) dropped, "too obvious". No way down off the arch: the gap closed to a crack too narrow for him (wide enough for the stone), the ledges gone. The stone moved to the arch's far end. The vent's spout now bursts up into the arch and breaks out a cracked slab over it (its tell, three hairlines; it shudders, then falls in chunks to the bed): the hole is his only way down, to her door. A stone set down by the crack slides into it. The nest can no longer be forced. |
| 2026-12-11 | The Crags, the owner's playtest: "How can the tide pull in the opposite direction for that final nest?" The nest now met from behind: he climbs the nest crag and out along an arch over it; the stone lies on the dry arch with nowhere to go up there; dropped through the arch's gap into the water behind the nest, the tide (west, as everywhere) rolls it under the lancers into the vent by her door. Ledges climb back up from behind. Her door faces east now, and opens from that side; past it a low passage west to a pit and the dark. The view shows the vent and the lancers, not the stone. Fixed on the way: standing on rock above a door no longer wakes it; where two of the tide's places meet the stronger rules (a seam had stalled the stone); the nest's spout lowered so its crest clears the arch, and bobbing on a spout's crest counts as a breath. |
| 2026-12-11 | The lancers back on the game's pixel (the owner's: the finer painting stood out, "the pixels are smaller than anything else around"): redrawn by hand at the game's resolution with the new detail kept (deeper body, scaled back, stripe, silver flank, eye, gill, raked fins, forked tail); the animation unchanged. |
| 2026-12-11 | The Crags, the owner's playtest: the nest "too tricky" (forcing it left him a tenth of his air; carrying the stone in blacked him out). Eased: the sluice's run no longer pulls him (stones only), the nest's lancers closer on the socket and shorter-sighted (room at the mouth), a lancer that gets through costs 0.2 of his air (was 0.3), a hint (THE WATER RUNS TO THEM). The lancers repainted at three times the game's resolution for detail ("too pixelated"), the animation kept. |
| 2026-12-11 | The Crags, the owner's playtest: the nest's spout lifted him into the air but his air didn't fill (now a breath: his head out of the water held up in a spout counts, and the nest's spout keeps blowing while he rides it). The lancers ignored him once he was behind them, and one that missed glided home backwards, "following" him: now they turn about to strike from behind (a short turn, the tell), and swim home nose first, then face where he was. |
| 2026-12-11 | The Crags rebuilt (the owner's notes: no danger, the tide should play with him, no walking on by himself, a vista that never showed its threat, no puzzles, build on the Shallows). The tide given places (a race in the trough, the drifters' fierce run, the sluice's run east); the Shallows' stones changed by it (carried, he's anchored; set down where it runs, it rolls, and drops into a socket it rolls over). Three puzzles: the trough (carry the stone through, seat it, ride its spout), the drifters (go as the surge sweeps them), the nest (let the water take the stone under them). The sting's jolt knocks him back a step (13px). Proposed: her sting tires her here, and a lancer that gets through then costs air (to be agreed). The view moved to the last tall crag and pointed at the nest; its focus pulled hard (`boost`), with bokeh lights in the far reef and swelling snow; its eye kept on screen. A bug from the first build fixed: the kelp and weed leaned the wrong way to the tide. |
| 2026-12-11 | Depth baked (the owner's: "as efficient as possible"; "can it be better?"). Still backdrop pictures are softened once at level start and kept (`depthDraw`, `depthWarm`, `{baked: true}` in `engine/depth.js`): the Shallows and the Crags now cost about the same with depth as without (headless: SH1 1.4ms against 1.4ms a frame; was 6.5 against 3.6). A true blur (the browser's own where it works, else a script one at 2x), each backdrop row at its own depth from its pace, sea mist at the stacks' and far crags' feet; the vista's focus pull still works (drawn live, each picture bringing its own haze, so nothing jumps). The first frame of a level pays: about 0.1s for the Crags (0.25s without the browser's blur), under the opening black; 8.4MB of copies for all five levels. Play unchanged (parity). |
| 2026-12-11 | The owner's notes on the Shallows: the near layer is out (the pieces read as pasted in, floating); the depth in the backdrops is kept and pushed further (softer, and paled by the air between). The stones he carries always show her glyph lit, brighter in use; the sockets are carved cradles with lit posts and, while empty, a stone's outline in her light over them, so the drop-off points read on a phone. Play unchanged (parity: every state field identical). |
| 2026-12-10 | The Shallows get depth and a near layer (the owner's: "pretty rather than intrusive to gameplay"). The four levels' backdrops are softened by depth (`SH_Z`, `SH_DEPTH` in `game/shallows-art.js`); a few out-of-focus grass tufts, rocks and kelp sit in front of him at the frame's foot (`shNear`, `drawShallowsNear`), rooted below his ground so they never cover him. Play unchanged (parity: every state field identical, only the picture differs). |
| 2026-12-10 | Depth (the owner's): an engine mechanic for depth of field, built (`engine/depth.js`). One number per layer gives its pace, its blur and its haze; a level says what's in focus and how strongly the rest softens; focus can be pulled (a vista's own, or a level's for a beat), the world going soft and him staying sharp. The crags first: the near crags soft and in shadow, the clouds and far crags softened, the haze crags further back; at the first crag's vista the focus pulls to the far reef. Next, the Shallows, to be agreed level by level. |
| 2026-12-10 | Level 1 of the Reef, the owner's note: the near crags in front of him rose with him as he climbed (pinned to the camera's height). Now pinned to the world, rooted below the sea bed, and moving faster than the world both ways (nearer than he is), so as he climbs they sink away below; set low enough that on the bed they frame the bottom of the screen and never hide him. (Depth of field then proposed: built in the next row.) |
| 2026-12-10 | Level 1 of the Reef, the owner's notes: the tide stronger in the first stretch of water only (`R1_TIDE_FIRST`: 2.2 times, eased off before the first crag), to set the idea; a surge there stops him a moment. Its danger saved for a later level. |
| 2026-12-10 | The Reef, level 1, built: THE CRAGS (password SWELL), on the owner's yes to breath (level 4's air moved into the kit, `newAir`, its tentacle now touching his glass) and to the sting as her reflex (`game/sting.js`: she meets a strike short of him, the first sting a beat, her colour back from her bell down over four seconds, stacking; he is never harmed). New in the kit: lancers; the big fish can be stung, and fooled by weed. The tide (a surge every five seconds, the weed leaning first). The Reef's shared look (`game/reef-art.js`: the crags, its sky, its water), taken out of level 4. Music: no split; HOMEBOUND's unused songs deleted from `game/audio.js`, the crags' song added (B minor, slow, no drums, a heartbeat racing when air is low). |
| 2026-12-10 | The Reef's four levels (the owner's): the crags (the surface in view, the tide buffeting him, her protection begins); the surface vanishing in level 2 (no new skill; the sting takes on a new depth); no surface in level 3, where Barnes learns his skill; level 4 the test and the mural. His skill is the opposite of standing still (the final level asks him to keep moving): swimming, through a tight gap or two ("keeping still" turned down). The Deep Run to be a single, very fast, vertical chase. Breath, the chute, the sting, its cost, the creatures, passwords and music proposed, awaiting answers. |
| 2026-12-09 | Level 4 rebuilt on the owner's answers: it runs east (only level 3's shaft must match, now one drawing in the kit); it opens mid-fall in the black (the Two Towers' opening), the plunge, he lands crouched and rises. The puzzle is air you can plant: two sealed domes, one stone, the air stays when the stone comes out; the second vent too far without the first pocket. One alien door in every level (a rule now), here before the conch. No new skill (the third stays at the Reef). Spat up a blowhole on the low shore; the makers' board, one per area: he walks to it with the birds following, she lights the conch on it, the sonar pings (replaces the end screen). A stone carried into a blackout goes back where he took it. |
| 2026-12-10 | Level 4's art pass, on the owner's notes: her mother redrawn as the big fish's mother (the same grouper, vast and pale, barnacled); the rock under the ground and the water re-made (no beds: worn lumps, the sea's colour), weed instead of grass, kelp, snow, seeps; the domes made vaults and the cracks wandering fissures, each with a breathing, leaning shaft of sun, motes and caustics; the blowhole made a real hole that matches level 3's well and breathes; *the mural* locked as the term for the makers' carving at each area's end (was "the board"), standing in an ancient ruin on the shore (the mural itself kept exactly the landing's, one drawing: the owner's correction). New file `game/shallows4-art.js`; level 3's well mouth moved into the kit. |
| 2026-12-10 | Level 4, the owner's notes: her mother no longer shows herself before he takes the conch. After it the big fish darts in under him, looks round in a panic and zooms away; a beat; then the mother slams up through the rock round him (no rumble or cracks first: they telegraphed her). A sea stack west of the blowhole stops him wandering back along the empty shore. The birds following him faced backwards as they hopped (the flying and sitting pictures are mirrored opposite ways); fixed. The blowhole's spout no longer catches him as he is spat out of it. |
| 2026-12-10 | Jelly stayed stuck bright after putting the conch in his pack (her shiver only faded on levels with eggs). Her shiver now fades in one place, Jelly's own code, every frame in any level; she returns to her teal. |
| 2026-12-10 | Level 4, the owner's notes: his torch (HOMEBOUND's) is on as he falls and dies in the water as he stands: no torch in this game, only Jelly's glow (for the Deep Run). The boulders drawn rooted in the sand in front, not perched at its back edge. The shafts of light fade in from the fissure's mouth (no hard line), and its glow is a soft spill, not rings. |
| 2026-12-10 | Level 4: the first mound moved east of his landing, so the dying torch sweeps open water ahead of him (the loss must be felt for the rest of the game). Jelly's glow round him is now teal, strongest once the torch has gone: her light. |
| 2026-12-10 | Level 4: her light centred on Jelly on his back, not on him, and subtler (a story point, not a practical light). Before the torch dies he looks round with it, right, left, right, slowly (`SH4_LOOK`); about 2.5 seconds more before he has control. |
| 2026-12-10 | Level 4, the owner's notes: no flicker at the conch (her light stays on underwater: it read as a glitch); he pauses, a glint. At home her bell no longer stays on the ground (its fold didn't run while held). The birds get their own temperaments and business (`SH4_FOLLOW`), still sticking with him. |
| 2026-12-10 | Level 4: moments before the mother's slam, after the big fish's panic and a beat, Jelly's light fades out (her teal darkening, not grey; `JELLY.dim`, new in `jelly.js`) and the place sinks into black; then the snap. |
| 2026-12-10 | Level 4, the owner's: inside the mother Jelly was a small bell, then the full chute a moment later (jarring). Now she is the chute's own size inside, open round him; then the whoosh up the blowhole's shaft (`drawSh4Inside`, from `SH4_GRAB.whoosh`), the walls rushing down as she folds tight; a flash, out. |
| 2026-12-10 | Level 4's end: after the sonar, the coral (the Reef's ingredient) flashes into colour on the mural and drains back to stone, a hint that the Reef is next (`sh4CoralCol`, `SH4_END.coral`). The way out of the Shallows to the Reef: open, options put to the owner. |
| 2026-12-10 | The order (the owner's): the Shallows, then the Reef (no longer either order); after the Reef the three middle areas open at once. The mural made central: its own file, `game/mural.js` (the drawing, found ingredients kept in the save, and the end-of-area choreography `muralEndCol`: the new one in, where next flashing; the Reef's end will flash three at once). Level 4's way on: past the mural the sky clouds over and a reef rises out of the sea; a wall rises behind him, Jelly tries it, greys, gives up; the birds watch from the wall; her colour back as he walks into the sea; under, the area ends. |
| 2026-12-10 | Level 4's ending kept quick (it had added about 13 seconds after the mural): the coral flashes as the sonar's rings fade, not after (the mural's beat 5 seconds, was 7); the wall closer behind the mural (2626, was 2690) and the sky turning over a shorter walk; the fade begins as he wades in, he walking on into it (it waited for his head to go under); the Shallows' song cut at the wall's slam (`SND.duck`; a new song un-ducks). From landing to the end card about 23.5 seconds, was 27. |
| 2026-12-10 | Level 4's way on, the owner's notes: the clouds made ominous (dark-bellied banks, darkening further out over the reef, `sh4Storm`); the sand steps replaced by the makers' stair (cut stone, riser 12, tread 24, `SH4_STAIR`); the coral thinned (fewer crags, fewer spikes, kept sharp). Two faults: wading in halved his pace as the auto-walk took over (it read as a stall: now eased, `SH4_SEA.ease`); and the fade to black sprang back to colour at the end card (drawn in the level's HUD, which stops at gameover: now in its overlay). |
| 2026-12-10 | Level 4's reef, the owner's: the far reef on the horizon removed. Every crag rooted on the sea bed past the stair, sunk into it (cut off at the floor, silt drifted round its foot); none on the steps. The crags painted with room round them so no spike is cut off. The crags meant to stand in front of him had never been drawn (drawn in screen space without the camera): fixed, and cut to one. |
| 2026-12-10 | Level 4's vents reversed (the owner's): they drink the water down rather than blow air in: specks spiralling in and down into the mouth, faster as they near it; the mouth dark; the surface above dimpling, ripples running in. Play unchanged: standing over a working vent still fills his air, which the bubbles used to explain; open for the owner. |
| 2026-12-10 | Test play (the owner's): T on the title opens the level select with every level open, for playing through without passwords; it unlocks nothing (passwords kept for the finished game). `GAME.testPlay`, off at release. |
| 2026-12-09 | Level 4, the conch, blocked out (`game/shallows4.js`): the outline settled with the owner. Jelly can only light the way down here; no swimming, so the Even Bigger Fish is the only way out. A low flooded grotto with air under the skylights; HOMEBOUND's air rebuilt (a bar, 25 seconds, the chirp, blacking out to the last air, nothing lost); the birds at the skylights' rims face the next thing; a dead vent woken by a stone carried from the west; the conch on a tongue of rock over the dark, in a beam; her flicker; the big fish flees; her mother rises (the Even Bigger Fish is the big fish's mother) and waits; the player takes the conch; swallowed, spat up the well (the last spout); Jelly opens in the sky; the birds; the conch into his pack; the mural's ring with the conch lit. The heartbeat as the level's music, racing on low air. |
| 2026-12-09 | Level 3's well is dry (the owner's): the conch and Barnes fall through air into the dark, the heartbeat and the fade as before. Level 4 begins with the end of that fall, a splash into the grotto far below. |
| 2026-12-09 | Level 4 outlined (the owner's): it begins at the bottom of the well, broad, to search for the conch with air tight (HOMEBOUND's air, to rebuild); Jelly's flicker as he sinks to it; the Even Bigger Fish rises from the dark like the Jaws poster, swallows him and spits him up out of the well; he lands among the birds and Jelly puts the conch in his backpack (how she carries the ingredients to the device). Not a deep-water level. |
| 2026-12-09 | Fixed (found by the owner on a phone): the page could be selected, highlighted and pinch-zoomed (HOMEBOUND's old bug, now fixed in the engine so later games keep the fix); Barnes ran on by himself after the landing (a held key carried into the next level: a long press's lift lost to the phone, and level 2's run off stage). |
| 2026-12-09 | Jelly's eggs (the owner's): ten in the game, three in the Shallows (level 2's under the second climb taken out; none in level 4), none in the final level. A tally of ten dark teal eggs left of the pause button, each lit softly as he finds one; Jelly shivers and flashes bright as each goes into his pack. |
| 2026-12-09 | Jelly's eggs (the owner's): the game's collectible, a handful per area, never explained until the ending; they ride unseen in his pack and hatch in the landing's bonus area (the nursery), as many as he gathered, with Jelly their mother. Lore: this is her home world (she is home-bound; for Barnes a stepping stone home), and she asked him for them, telepathically, never shown. Four placed in the Shallows' first three levels; the landing's bonus door carries a carved clutch of eggs. |
| 2026-12-09 | Art pass, level 3's rock (the shore, the shelf, the throat's rock): rock that touches painted as one mass, no seams; a sea cliff's zones (turf, thrift and trefoil; orange lichen; rain stains; a black band over the water; mussels, barnacles and wrack at the waterline); the deep's far wall going blue under the water, its edge broken up, weed and anemones, its foot curving under the sand (the hard edge gone); the throat darkened and veined by her old water; the overhang ragged, with roots and drips; scree at the walls' feet. The depth stays level 3's own: each level goes deeper. |
| 2026-12-09 | Music and the end of level 3 (the owner's): level 2's own song, the Landing's theme with more mystery; level 3's, the same again, darker; down the well the screen fades to black, her glow last, and the music falls away to a heartbeat. No win fanfare. |
| 2026-12-09 | Level 3 (the owner's): the big fish starts awake, swimming over the second stone, and only sleeps after she has struck (then swims again); two shoals of little fish near the surface, decoration only (calm shoals, a kit option). |
| 2026-12-09 | Level 3's big fish (the owner's): no sleep. She lunges and gulps him, spits him out (too big to swallow), and recovers on the bottom where she is, coughing, about six seconds, with a head-shake and a jaw-snap as the warning; a carried stone she gulps and spits out after him. New faces: the gape, the full cheeks, the spit, the cough. |
| 2026-12-09 | Art pass, the spouts (slightly mythic) and the well (sci-fi, but ancient). Spouts: a carved stone mouth with her glyph, breathing while it waits, bubbles rising; on, spray with a braided core of her light, her glyph rising in motes, a plume at the crown; coughing, the glyph red. The throat drawn the same, tight. The well: a shaft lined with the dark stone of her doors, cracked and stained, rings of light with a pulse running down them (faster once the conch falls), worn paving, two standing stones with lit bands, one broken off; light rising from the water. |
| 2026-12-09 | Level 3's big fish, from play (the second stone could be stuck under her for good): the spout no longer scares her. Wade in and she always wakes, strikes once, and sleeps where she struck, leaving her bed and the stone in it free; she won't follow him into the spout. |
| 2026-12-09 | Art pass, under the water (level 3 first; shared, for the other Shallows levels): colour by depth in smooth bands (no dither), two far ridges in the haze with kelp, slower than the world; shafts of light slanting from the sun; the surface's underside catching the light; caustics on the sand and stone; drifting specks; weed swaying on the floor, kept clear round the stone. |
| 2026-12-09 | Art pass, the big fish: redrawn at true pixel size (a grouper's build, a scowl, an underbite) with a face for each mood; in the hold she is drawn over him. |
| 2026-12-09 | The old voice's rule (the owner's): it speaks when Barnes learns a skill, not Jelly: crawl, carry, a third at the Reef; then once per area for the other three, and it closes the final level. |
| 2026-12-09 | Level 3's vista lines (the owner's): "I DON'T LIKE THE LOOK OF THIS!", then the old voice: "CAN YOU CARRY THE BURDEN?" |
| 2026-12-09 | Level 3: a vista on the shore shows the big fish asleep in her bed on a stone, before anything can put her to sleep. Beat 2 rebuilt: the second stone is in her bed, under her (she grumbles and won't move); let her catch him near the shore, where she sleeps, put the first stone back, and take the stone from the empty bed. She now dozes where she struck, then goes home. |
| 2026-12-09 | Level 3's well: no flicker after all (kept for level 4). The well is too narrow for her bell, so she stays on his back; he drops into the water and sinks with her glowing teal. Section 7's exception removed: her powers again never fail before the final level. |
| 2026-12-09 | Level 3's well, from play: he sets down a stone he's still carrying when the bird's scene starts (one could ride the big spout up and freeze in his hands in the well); the well's water dithers to black; sinking, he floats down with his arms drifting up, and turns to look at her when her colour comes back. |
| 2026-12-09 | Level 3: an alien door before the well (the landing's door, moved into the kit as `newAlienDoor`). The well has water and two more birds round it; he steps in, she opens, greys and falters, and he drops into the water and sinks with her teal on his back. Section 7 gains its one exception: that falter, a scene at the level's end, out of the player's hands. |
| 2026-12-09 | Level 3's big fish is grumpy, not relentless (from play: too hard to get past): after a shove she goes home and dozes about nine seconds, stirring before she wakes. No stun (the sting is the Reef's). |
| 2026-12-09 | Level 3 rebuilt around moving stones: the lift, up with it, the throat (a jet that lifts a stone and never him; two sockets on one pipe), the well. Carrying, Jelly can't open the chute: the water carries the stone, she carries him. The second flicker on the glide to the throat's ledge. The big fish is "she", knocks a carried stone loose, and returns in level 4. The ring and the pool are gone. Watchers face the next thing to change and turn away from a mistake (Decided). No restart point in level 3. |
| 2026-12-09 | Carrying: held in both hands (carrying poses); a tenth slower; Down on touch screens a tap each. Carrying stones, tried in the workbench (THE STONES: four stations; password BENCH). Level 3 to be rebuilt around moving stones; shoals decorative; the water to get depth; the well to get water and three birds. No traps, game-wide. |
| 2026-12-09 | Level 3, the spouts, blocked out: spouts (a kit part); the big fish (holds him down, shoves him away, sulks while a spout blows under it); the ring of three lids; the second flicker on the glide into the basin; the pool; the well (the bird drops the conch in, he jumps in after it). Password SPOUT. |
| 2026-12-09 | The conch drawn larger (11 by 9). Level 4's last moment decided: the birds gather at his feet and follow him, never in the way. Level 3 proposed: spouts, the ring of three gates, the big fish and its pool, the second flicker mid-glide. |
| 2026-12-09 | What the creatures are: the planet's, guiding Barnes without words, part guide and part trickster; the universe working with him. Level 2's chase: the bird with the conch waits ahead and moves on as he catches up (a glide, the columns with timing, a tall stack, a glide); on the last shore it goes, and he runs after it by himself, off stage right. |
| 2026-12-09 | Level 2's ending: the conch on the far shore; Jelly reaches, the last watcher swoops, takes it and flies off stage right; he walks off after it (no exit post). |
| 2026-12-09 | Level 2 tightened: the first door is a struggle (lifts, slams, she greys and fails, then succeeds); moving columns lit from within replace the opening slabs; the gates flash after each flip, and the camera shows the high gate open as well as shut, waiting for it to arrive before the gate moves. |
| 2026-12-09 | Passwords for the Shallows: BEACH, WATCH, SPOUT, CONCH (the last two for levels 3 and 4, when they exist). |
| 2026-12-09 | The Shallows' level 2, the stacks, blocked out: chest-deep water; an alien door where Jelly flickers grey for the first time and Barnes turns to look at her; two climbs, each ending in a long glide over fish; the seesaw (two gates, linked, every stone flips both), with the camera showing the far gate shut on the first flip. Three watchers. How levels 2-4 escalate. Jelly's sickness: she flickers to grey and back (was: dull, flickering to her old colour). |
| 2026-12-08 | The landing's bonus door: sealed, in the calm water behind the sea stack, at the foot of a split rock lit from within; five power signs light and die when he stops beside it ("not yet"). Bonus areas: one will hold baby Jellies to gather; Barnes gets something of his own (open; a star chart proposed). Sand now banks up against rock where the sea floor meets the shore cliff, instead of stopping at a hard edge. |
| 2026-12-08 | A level kit (`game/kit.js`, `game/creature.js`): the landing's ground, shoals, weed, sounds, seal puzzle and creature as parts the next levels reuse. A reach checker (`tests/reach.js`) maps what he can get to in a level, with each puzzle shut and open. Its first run found a way round the landing's puzzle: a glide from the slabs dropped him by the sea stack and he waded under it, past the shoal. The stack is now solid to the sea floor; the shoal ends at it, and the water beyond is calm. |
| 2026-12-08 | The creature's call: clear and close when it's on screen; off screen a little quieter and echoing, as if from across the water. (And the far speck flies away again: a slip had frozen it.) |
| 2026-12-08 | The landing's sound: its own song (the Shallows: slow, bright, a little wistful, no drums) in place of HOMEBOUND's race; footsteps by ground (sand, stone, wading); the lagoon's wash, and water lapping at stone that swells and pans near rock in the water; the creature's call (alien intervals, a warble, a ringing overtone), from where it is, and its kind calling far off; a stone grind for the seal and the sinking wall, a rising hum for the alien door; the mural's ingredients glinting like diamonds (each its own pitch, a shower, then falling) with twinkles on the carving; a proper sonar ping. |
| 2026-12-08 | Landing stones: standing still anywhere on a stone's ledge lights it (the high stone's zone had left out the slab's ends, where you land climbing up from the top step), and Jelly reaches sooner. |
| 2026-12-08 | The Kestrel on the landing's beach is HOMEBOUND's ship (chrome hull, bubble cockpit, fin), drawn whole, replacing the placeholder. |
| 2026-12-08 | Landing puzzle fixes: a stone lights when he stops beside it and Jelly reaches out and touches it (the drop-past rule left the high stone unlightable by just standing there). A sea stack in the lagoon (undercut, like the arch) stops the glide from the slabs under the lip, which had reached the arch and skipped the puzzle; only the glide from the top clears it. |
| 2026-12-08 | The landing's puzzle now needs an action, not just a place: Jelly opens doors. The gap up through the crag's lip is sealed; three stones light when she is open beside them, and lit in order (far, low, high) they open it. The vista moves to the top step and shows the order: the creature, now Jelly-coloured, lights them and flies up through the seal. A wrong order puts them out and lets the vista be watched again. |
| 2026-12-08 | The landing re-laid in four acts (about three minutes): a long dune run; Jelly wakes on the headland and catches him as he steps off; breaths after each lesson; shorter fish section; the lagoon puzzle, whose answer is the crag he crawled under; the creature seen three times. |
| 2026-12-08 | The landing's ending: once the mural has greyed and the sonar pings, the chamber's back wall rumbles and sinks into the floor, shaking. Barnes walks out through the gap into the daylight, and the level ends. |
| 2026-12-08 | Vista lines can be a second voice: not Barnes but a voice from the ancient past, pale and flickering. The landing's "YOU WILL CRAWL IN THE END" is the first time it speaks. |
| 2026-12-08 | The landing's vista: "THEY ARE WATCHING" / "YOU WILL CRAWL IN THE END". A white bird-like creature (two pairs of wings) watches from the island rock and flies off halfway through; if he never stops to look, it flies when he comes near. |
| 2026-12-08 | On phones, Down is a tap: he stays crouched and crawls with Left/Right until Down is tapped again or Jump is pressed. The crawl hint says TAP on phones. |
| 2026-12-08 | All the landing's sand is slopes now (the island, the sandbar, the rise out of the water by the shore). Where rock stands in sand, the sand drifts over its foot in a wavy line. |
| 2026-12-08 | Slopes: the landing's beach is rolling dunes with marram grass, running down into the water. Rock beds made rougher and less even. |
| 2026-12-08 | The Shallows' look redone: smooth gradient sky, backdrops in three clear depth layers, bedded cliff rock, rippled sea floor, a damp strip only where the shore meets the sea. Shared by all four Shallows levels (`game/shallows-art.js`). |
| 2026-12-08 | Vistas marked far more clearly than in HOMEBOUND (glow, motes, an eye that opens as he waits). The landing's top step gets one, showing the lagoon's island. |
| 2026-12-08 | Hints kept as they are. Hints and HOMEBOUND's guide arrow move to one shared system for every level; the arrow only appears when the player is stuck. |
| 2026-12-08 | Art and sound stay made in code, as in HOMEBOUND. Level design rules gain: no traps; gaps measured against the level's pace. |
| 2026-12-08 | The ingredients: Shallows a conch shell, Reef coral, Deep Run kelp, Wreck a pearl, Lost City a flower (in a dry place). The final level holds the device that combines them, and Jelly goes in last: the mural's cracked sixth picture. |
| 2026-12-08 | Shoals only come at him from in front; once he's past, they let him go. |
| 2026-12-08 | Owner happy with the run. Pace becomes a per-level setting (quicker in the Deep Run, slow at the end). |
| 2026-12-08 | Trying a run, from player feedback: built up by keeping on, lost to the chute's catch. |
| 2026-12-08 | The hero is Barnes. The landing re-laid: each lesson alone in turn (climb, chute, fish, crawl), then together, puzzle-like. No traps in the water: low tops, or floating slabs. No caption when Jelly first opens. Mural ingredients each have their own colour, flash, then go colourless. |
| 2026-12-08 | Jelly wraps over his backpack, becoming it (replacing the small bell on top). Crawling is on hands and knees; crouched and still he keeps the crouch; crawl spaces are 20px high to fit her. |
| 2026-12-08 | Agreed: the mural that sets up the ingredients, the reason to hide (lost progress), and fish drawn to Jelly's glow. |
| 2026-12-08 | The Shallows: setting, four levels (a mandatory tutorial, then three), the pillars and the chute, crawling and hiding, harmless shoals, the flower ingredient. Working name Jack. Ingredients are all natural elements. |
| 2026-12-08 | Finished areas stay open, marked completed; decline is driven by progress, never time; her powers never weaken in play before the final level; the final level seals them in, physically, until the story is complete. |
| 2026-12-08 | Round 2: power costs are looks only; she rides on his back, with a visible change to his backpack; currents in, buoys out; the warning colour is deep purple; in the crawl he carries her in his arms and can only move, crouch and hide. |
| 2026-12-08 | Owner agreed the pillars and all proposals, with changes: a red or deep purple warning flash before she goes grey; swing confirmed (the Wreck, swashbuckling); climbing is surfaces that shine teal at her touch; bonus areas in every area, all closed until after the ending (replacing the idea of sibling-power sections during the story). |
| 2026-12-08 | First version, from the owner's design: the loop, tiers and map rules, the powers per area, Jelly's decline, the final level losing her powers in turn, bonus areas after the ending. |
