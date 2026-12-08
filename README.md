# HomeBound2

HOMEBOUND 2 (working title: *The Call of the Ocean*): the sequel that follows the spaceman's continuing
adventures. Same spaceman, same Amiga look; this time he lands on a water world on purpose, to save the
jellyfish.

**Status: early work.** One test area (not part of the story), placeholder title, HUD and music.

## Playing it

Open `index.html` in a browser. No build step, no installs. Arrows or A/D to move, Up/W/Space to jump,
Down to drop through ledges, P or Escape to pause, M for music. On a phone, the on-screen pads.

## Files

- `index.html`: the page; loads the engine, then the game
- `engine/`: the reusable engine, taken from HOMEBOUND v1.0.6 (see `ARCHITECTURE.md`)
- `game/`: this game: `hb2.js` (wiring), `testarea.js` (the test area), `audio.js` (synth and placeholder songs)
- `tests/`: Playwright scripts that drive the game (`tests/README.md`)
- `DESIGN.md`: **the game's design**: story, structure, Jelly's powers and decline, the final level. The authority for what gets built.
- `ARCHITECTURE.md`: how it's built, the brief for the sequel, and where each part stands. Start here.
