# Tests

Playwright scripts that load the real game (`../index.html`) in headless Chromium and drive it. They call
the game's own functions (`beginLevel`, `update`, `draw`…), so they run far faster than real time.
Screenshots and traces go to `tests/out/`, which git ignores.

Run them from anywhere with `node tests/<name>.js`. They need Playwright with Chromium
(`npm i playwright`, then `npx playwright install chromium`, unless your environment already has it).

| Script | What it checks | Passing looks like |
|---|---|---|
| `smoke.js` | The title draws; test play (T) opens every level and unlocks nothing (a `testPlay` line, `PASS`); every area plays for 40 seconds with random input and with steady running | One line per area and input with `"errors":0` and `"drawError":""`; last line `[]`. Screenshots `smoke_*.png` |
| `landing.js` | Each section of the landing: the beach, the pillars, the crawl, hiding, the fish, the climb, the three glides (and that the first can't be crossed without the chute), the door, the mural, the end | Every line `PASS`; last line `[]`. Screenshots `landing_*.png` |
| `stacks.js` | The Shallows' level 2: the door and Jelly's flicker, the two climbs and glides, the seesaw solved as meant (and a glide into the shut gate, climbing back), the conch, the chase, and the run off stage right | Every line `PASS`; last line `[]`. Screenshots `stacks_*.png` |
| `spouts.js` | The Shallows' level 3: the vista (her swimming over the stone, in view); never resting before she strikes; the calm shoals; the big fish's gulp, spit and recovery; the first stone and the spout out of the deep (she comes for him all the same, gulps him, spits him out, and recovers away from the stone); the second stone while she recovers; she won't follow him into the spout; spat out by the stone, she recovers on it (a grumble); a carried stone gulped and spat out; the second stone carried up a spout; carrying, no climb; the throat (lifts a stone, never him; the pebble); the stone sent up alone; the glide and the flicker; the sputter (the watcher turns away); the first stone taken out and the big spout; the door; the well (dry: the conch falls away into the dark without a splash, no room for the chute, his fall, her glow, the fade to black and the music falling to a heartbeat) | Every line `PASS`; last line `[]`. Screenshots `spouts_*.png` |
| `conch.js` | The Shallows' level 4: the fall (mid-fall in the black down the shaft, the plunge, he lands crouched and rises); his torch (on as he falls, failing in the water; he looks round with it, right, left, right; dead before he has control, a beat in her light); the air (25 seconds a breath, filling in a dome, remembered; the chirp; Jelly's reach for his helmet, once; blacking out and waking at the last air); air you can plant (a sealed dome is water to its top; the first vent fills it in five seconds, the birds watching; the air stays when the stone comes out; out too soon, half a dome and the birds turn away); the second vent too far carrying from the skylight (a blackout sends the stone back), in reach from the planted pocket; the conch too far without the second vent; her door (held, she opens it); the crawl; the conch (he pauses, her light stays on); no sign of her until he takes it; then the big fish darts in under him, looks round in a panic and zooms away, a beat, Jelly's light fades (darker teal, never grey), and she slams up through the rock round him; swallowed (only Jelly, at her chute's size; folding tight up the shaft) and spat up the blowhole; she opens in the sky (the Shallows song back); the birds; the conch into his pack; the sea stack that stops him going back west, the birds facing the way they hop; the birds pottering when he stops (pecking, looking round, wandering, fluttering), never out in front, not in lockstep; he walks to the mural, the birds following behind; she lights the conch on it (found, kept), the ping, the coral flashing and fading (the Reef next); the way on: the birds stopping at the edge of their shore, the wall rising behind him, Jelly trying it, greying, giving up, the birds up on it watching, no way back, her colour back as he walks on under a clouding sky, down the makers' stair into the sea, and as he wades in (no stall) it fades to black and stays black under the end card; the level's name and password | Every line `PASS`; last line `[]`. Screenshots `conch_*.png` |
| `eggs.js` | Jelly's eggs: in each Shallows level he walks into each egg and it goes into his pack, one more each time; Jelly's shiver; the tally of ten (in play, not on end screens); kept in the save at once, remembered when a level is begun again; a cleared save starts with none; the landing's bonus door carries the clutch, lit after the power signs. (Each egg's reachability: `reach.js`, the levels' egg goals) | Every line `PASS`; last line `[]` |
| `phone.js` | The page on an emulated iPhone: nothing selectable, no long-press menu, no pinch or double-tap zoom (set by the engine); a pad press whose lift was lost is let go once no finger is on the screen; no key carried into the next level (after the landing's walk out, and level 2's run off stage) | Every line `PASS`; last line `[]` |
| `stones.js` | The workbench's STONES stations: carrying (Down to lift and set down, on keys and as a touch-screen tap; a tenth slower; no chute), sockets working spouts, a stone carried or dropped up a spout, one pipe (two stones: both sputter, the watcher turns away), nothing is lost (a stone down the crack washes home) | Every line `PASS`; last line `[]`. Screenshots `stones_*.png` |
| `reach.js` | What he can get to in a level (`node tests/reach.js <level>`), from the level's `L.reach`: for each state (the seal shut, then open; a state can start elsewhere, e.g. past a puzzle's first step), which goals can be reached; traps, judged with everything open. Every move from every spot: walk, jump, running jump, crawl, drop, glides and letting go of them part way, wading against the real shoals. A goal reached that shouldn't be prints the way | Each state's goals as the level expects, no `TRAPS`, no `FAIL`; exit code 0. Picture `reach_<n>.png`: green reachable from the start, blue only once open, grey never, red a trap |
| `parity.js` | A change that should alter nothing really didn't (see below) | `ALL SCENARIOS IDENTICAL` |

## Proving a tidy-up changed nothing

`parity.js` plays a set of scenarios (each area with random and steady input, its win and end screen, a
fall, the water, the title, menus, a replay) with the randomness seeded and no real-time loop, and records
the state and a hash of the screen every few frames.

```
node tests/parity.js tests/out/before.json      # on the old code (e.g. a git worktree of the last commit)
node tests/parity.js tests/out/after.json       # on the new code
node tests/parity.js --compare tests/out/before.json tests/out/after.json
```

Two runs of the same code always match, so any difference is a real change; the first differing sample is
printed. It only proves sameness: after a deliberate change, the traces are meant to differ. Add scenarios
as areas and mechanics arrive (`AREAS` and the list at the top), and keep the old ones.
