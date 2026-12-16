# HomeBound2

HOMEBOUND 2 (working title: *The Call of the Ocean*): the sequel that follows the spaceman's continuing
adventures. Same spaceman, same Amiga look; this time he lands on a water world on purpose, to save the
jellyfish.

**Status: v1.0.0, the first release, for playtesting.** Twelve levels, from the Shallows to Homecoming; nineteen
songs; the eggs and the ending.

## Playing it

Play it at **https://needlemind.github.io/HomeBound2/** (GitHub Pages, from `main`), or open `index.html` in a browser. No build step, no installs. Arrows or A/D to move, Up/W/Space to jump,
Down to crouch and crawl (or drop through a ledge), P or Escape to pause, M for music. On a phone, the on-screen pads.

## Files

- `index.html`: the page; loads the engine, then the game
- `engine/`: the reusable engine, taken from HOMEBOUND v1.0.6 (see `ARCHITECTURE.md`)
- `game/`: this game: `hb2.js` (wiring and the list of levels), `jelly.js` (Jelly and the chute), a file or more per level
  (`landing.js` to `homecoming.js`, with their `-art.js`), `audio.js` (sounds, ambience and the music's sequencer), `score.js` (the music),
  `telemetry.js` (the play log)
- `tests/`: Playwright scripts that drive the game (`tests/README.md`)
- `BUGS.md`: every bug found and fixed, one row each, logged with its fix
- `tools/stats.js`: the dev-test summary for a release: development time, history (commits, merges, conversations), the design (decisions, words), levels and music, lines of code (engine, game, tests), bugs
- `DESIGN.md`: **the game's design**: story, structure, Jelly's powers and decline, the final level. The authority for what gets built.
- `ARCHITECTURE.md`: how it's built, the brief for the sequel, and where each part stands. Start here.
