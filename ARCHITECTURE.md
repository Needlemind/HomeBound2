# How HOMEBOUND 2 is built

A handover note for whoever works on the code next. HOMEBOUND 2 (working title: *The Call of the Ocean*)
is the sequel to HOMEBOUND. It runs on HOMEBOUND's engine, copied here when the two games were split
into separate repositories. This note covers where the code came from, how it's laid out, how a frame
runs and where the game plugs in, the brief for the sequel and where each part of it stands, and how
changes are tested.

**The game's design is in `DESIGN.md`**, and it wins where the two disagree: the brief below is the
engine's view, written before the design was settled.

## Where it came from

- The engine (`engine/`) and the synthesiser and sounds (`game/audio.js`) were copied from **HOMEBOUND
  v1.0.6** (repository `needlemind/homebound`, commit `183eb24`). HOMEBOUND's engine had just been
  separated from its content, so the copy carries nothing of HOMEBOUND's story.
- **The two games no longer share code.** HOMEBOUND is finished and kept stable in its own repository;
  this engine is free to change in any way the sequel needs, with no duty to keep HOMEBOUND playing.
  That was a deliberate choice: keeping one engine for both would have meant every change to movement,
  water or levels had to leave HOMEBOUND identical, or hide behind a switch.
- The cost: a bug found in code both games copied has to be fixed in both. HOMEBOUND changes little now,
  and the sequel will rewrite much of the copied code, so this should be rare.
- HOMEBOUND's own repository is still the best reference for worked examples: the jelly parachute as an
  ability (`game/parachute.js`), swimming and the air meter (`game/level4.js`), levers (`level5.js`),
  prisms and light beams (`level7h.js`), the turning mirror (`levelq.js`), bridge scenes, the intro,
  and the anonymous play log (`game/telemetry.js`). Borrow pieces from there; don't copy its `game/` folder whole.

## The shape of it

- **No build step and no libraries.** `index.html` loads plain `<script>` files in a fixed order: the
  engine (`engine/`) first, then the game (`game/`). They share globals, so order matters. The game runs
  on one canvas.
- **No asset files.** Every sprite, background, piece of music and sound effect is generated in code.
  Backgrounds and terrain are painted once into offscreen canvases per area (`build()` in the `LEVELS`
  table), then blitted.
- **Low resolution.** Amiga resolution, 320×200, scaled up with crisp pixels. Text uses a built-in pixel
  font (`px`, `pxc`, `pxs`, `textW` in `engine/core.js`).
- **60 frames a second, one global loop.** `loop()` → `update()` → `draw()`. Game time is counted in
  frames (`frame`), not seconds.

## Files

### The engine: `engine/`
| File | What it does |
|---|---|
| `paint.js` | Painting helpers: ordered dithering (`BAYER`, `ramp`), seeded randomness (`rng`, `hash2`, `noise2`), the `Pix` pixel buffer |
| `level.js` | `newLevel()` and the builders `solid`/`plat`/`wall`/`orbRow`; `WW`/`WH`/`LEVEL`; `TL()`, the safe hook into the play log |
| `hero.js` | The spaceman's sprite sheet (26×31 frames) and animation; constants `HW HH BODY_X BODY_Y SOLE` |
| `core.js` | Screen and pixel font, `plot`/`line`, the state (`P`, `frame`, `camX`…), `LEVELS`/`GAME`/`MODES` (what the game fills in), `loadLevel`, `reset`, `beginLevel`, `startAt`, `advance`, toasts, particles, rain, **`update()` and `draw()`**, the main loop |
| `abilities.js` | The ability plug-in system: `defineAbility()`, and the list of hooks an ability can have |
| `save.js` | `SAVE` (localStorage under the game's id), the furthest level reached (not raised during test play: `testRun`), and `PROGRESS`: powers held and per-area state |
| `player.js` | Collisions (`step`), walking, jumping, falling, wading and surface swimming (`movePlayer`), `drawPlayer` |
| `input.js` | Keys (`K`) and the touch pads. `lockPage` makes the page a game on phones whatever the game's own page says: no selecting or highlighting, no long-press menu, no pinch or double-tap zoom (viewport, styles, and iOS's gesture events). Keys are let go on blur, when no finger is left on the screen (a lost lift), and when a level begins (`beginLevel`, core.js), so nothing is carried over |
| `water.js` | Drawing a level's water: the dark below the surface, the surface line (only in `LEVEL.surfX`'s spans if set: a cave's open water), reflections, bubbles. A level's `waterLook.back` and `waterLook.front` (if set) paint its own depths behind everything and the light over it |
| `depth.js` | Depth: one number, `z`, places a layer between the camera and the far distance (0 his plane; above 0 further; below 0 nearer). `depthK(z)` its pace with the camera, `depthX`/`depthY` where a point of it lands on screen, `depthLayer(z, fn, {keep})` draws what `fn` draws softened and hazed for its depth (drawn straight onto a small canvas and scaled back up smooth: no canvas filters). What's in focus is the level's (`LEVEL.depth = {focus, range, near: {blur, cap, haze, max, col}, far: {...}}`); `depthFocus(z, frames)` pulls focus (run off `frame`, reset each level), and a vista spot's `focus` pulls it while he looks (its `boost`: everything off the focus that many times softer, `depthBoost()`). Without `LEVEL.depth` nothing changes and nothing costs anything. **Baked:** `depthLayer(z, fn, {baked: true})` with its pictures drawn by `depthDraw(cv, x, y, o)`: while the focus is still (`depthStill()`) each picture is softened and hazed once and kept (`depthBaked`; a gaussian blur, the browser's `filter` where it works (`depthNative()`), else a script one, `depthGauss`; at 2x where the blur is wide), and no pass is drawn; while it moves, drawn live, each picture bringing its haze. `o`: `wrapX` (tiles), `fillBelow`, `mist {foot, pow}` (haze thickening to the foot), `haze`, `keep`. `depthWarm(key, list)` bakes a level's pictures on its first frame. `rect` limits a live pass to part of the screen. `DEPTH.passes`/`DEPTH.bakes` count them (tests) |

### The game: `game/`
| File | What it is |
|---|---|
| `hb2.js` | **The game's wiring.** The `LEVELS` list (the Shallows' four levels, the Reef's two, the Deep Run, then the test area) and `GAME`: pickups (Jelly's eggs, for any level with `L.eggs`: picked up in `goal`, drawn in `drawPickups`, restored from the save in `onReset`), HUD, end screen and title, the rest placeholders. Starts the engine |
| `audio.js` (sound) | HOMEBOUND's MOD-style synthesiser, with only the songs this game uses: HOMEBOUND's `deep` (the test area) and `shore` (the title) kept; HOMEBOUND 2's own `shallows`, `stacks`, `spouts`, `conch` (level 3's heartbeat alone, racing when `SND.conchAir(air)` says his air is low; fading to a heartbeat on `SND.wellMood(true)`, which also fades the Shallows ambience) `coral` (the Reef's level 2: E minor, slow; silent until `SND.coralMusic(1)`, her door opening, so the dark room has only the drips, `B.drip`; `SND.coralOn`) `deeprun` (the Deep Run: E minor, 138 bpm, a breakbeat, filtered chords, an acid line and the Shallows' tune in the lead; `SND.deepRunMusic(on, lvl)`, silent until she comes; `lvl` 1 to 4 adds layers stretch by stretch; `on` 0 cuts it dead at her crash; `SND.deepRunOn`) and `crags` (the Reef's level 1: B minor, slow, no drums, the same heartbeat when air is low; heard through `murk`, a lowpass on its own way into the music bus that closes as `CNS.air` falls, and `B.breath`, his breath in the helmet, quicker as the air goes). `AREA` maps a level's song to its ambience. Sounds: `sand`, `stone`, `wade` steps; the `sea` wash; `SND.lap(v, pan)` for water lapping at stone; the creature's `call`/`call2`; `grind`, `hum`, `glint`, `chime`, `ping`; the Reef's `sting` (her crackle) and `surge` (the tide's roar); the blocks', crag rock dragged over stone, `drag` (one smooth grating scrape, looped: `SND.drag(v, pan, wet)` each frame from the kit's `updateBlocks`, easing out within a tenth of a second when it stops or isn't told, e.g. paused) and `give` (the crunch as it breaks free or lands). `SND.duck(k)` cuts the music while the ambience plays on; `setSong` un-ducks on a new song. `SND.sfx(name, rate, pan, vol, wet)`: pan, volume and wet (more reverb: further off) are optional |
| `jelly.js` | Jelly: the chute (her bell; adapted from HOMEBOUND's parachute), the small shape of her on his back, and her tentacle reaching out (`drawTentacle`, used for doors and the landing's stones; `arc` sets how high it curves). `JELLY.grey`: a level sets it for the frames she flickers, and her pack and tentacle draw grey. `JELLY.dim` (0 to 1): her light going out, her own teal darker in two steps (`HERO_JELLY_DIM`; level 4 before the slam); reset with the chute each level. `JELLY.sting` (0 to 2.2): how grey a sting has left her; `HERO_JELLY_STUNG`, her colour coming back from her bell down, and her canopy greyed to match (`CANOPY_COL`). `JELLY.bleach` (0 to 1): her colour drained to a milky white (`JELLY_MILK`, `jellyBleachCols`, `HERO_JELLY_BLEACH` in five steps; her tentacle with it), the Deep Run's, by depth; reset each level in `GAME.onReset`. `JELLY` will hold her health Her shiver (`JELLY.thrill`, set when something goes into his pack) fades in one place, `jellyTick`, run every frame by `GAME.tick` |
| `guide.js` | Hints and the guide arrow, the same rules in every level: a level lists `L.hints=[{x,text}]` (each shown once as he passes) and `L.guides=[{x,y}]` (places to head for). HOMEBOUND's yellow arrow points at the next one, only after 10 seconds without new ground, and stays until he reaches it. A level's `play.guideNext()` can steer it (a puzzle's next step). The engine draws both |
| `shallows-art.js` | How the Shallows look, shared by their four levels. `buildShallowsTerrain(L)` paints the level once (bedded rock, stone, sand, slabs, back rock); a level's `L.art` can ask for its rock as one mass (`mass`) and add its own touches (`dress(T, N, O)`, with `shPixOps`); `drawShallowsBackground(cx, cy)` draws the gradient sky, sun, clouds and three depth layers of stacks each frame. `shDeepWater(L, opts)` gives a level's water depth and life (a copper gradient by depth, two hazy ridges with kelp, slower than the world; the surface from below, shafts of light, caustics on the tops, drifting specks, darker with depth) through `waterLook.back`/`front`, and returns a drawer for the swaying weed on the sea floor, for the level's `drawWorld`. Depth: `SH_Z` (each from its pace: the clouds' two bands, the three rows of stacks, the two ridges under the water), `SH_MIST` (sea mist at each row's foot), `SH_DEPTH` (the four levels' `LEVEL.depth`: his plane sharp; the far soft and paled by the air); all baked (`shWarmBackground`, the surf as strips per phase, `shSurf`); the kelp, which sways, in a live pass the size of the kelp. Load it before the Shallows' level files |
| `kestrel.js` | The Kestrel: HOMEBOUND's ship (`game/ship.js` there), its hull shape, parts and chrome body brought across, put together whole as one picture, `KESTREL` (`SHIP_W`×`SHIP_H`, struts' feet on the bottom rows) |
| `mural.js` | **The mural**, central to the game: the makers' carving that ends every area (and the landing's). `drawMuralPanel` the panel itself, the same in every area, `drawMuralIcon` the ingredients as carved (`MURAL_INGR` their colours, `MURAL_SPOTS` their places); the coral one drawing for the mural and the world (`MURAL_CORAL`; `drawCoral(x, y, s)` the world's, at twice its size, inked); `muralFound`/`muralFind`, found ingredients kept in the save (`PROGRESS.extra.found`); `muralLit(i, before)` what the panel lights: found, or an earlier area's (one road: by this mural every area before it is done, whatever the save says; an end's `S.before`); the end of an area, one choreography for all: `muralEndCol(t, S)` (found before: lit; `S.light` flashes in and stays; `S.hint` flashes in, holds, drains to stone: always one, the next area's; it can take several, unused since the order became fixed), `muralHintGlow`, `muralEndSound`; `drawMuralPing(t)` the sonar's ping off him (rings from where he stands); `mixHex`. `MURAL_AREAS`: which area each picture belongs to. What stands round it is each level's own |
| `kit.js` | **The level kit**: parts any level makes at load, resets in `play.start` and runs from its play hooks. Ground (`kitSolid`, `kitPillar`); water (`newShoal`/`updateShoal`/`drawShoal`, fish that shove him back, or with `calm` only swim and scatter; `drawWeed` to hide in); sound by place (`kitPan`, `kitNear`, `kitSteps` footsteps by ground (with `{v, wet, echo, echoV}` softer or louder, in the room's reverb, with an echo off far walls), `kitLap` water at stone); and the seal puzzle, `newSeal(L, {stones, seal, onSolved, onWrong})`: standing stones Jelly touches when he stops beside them, lit in order, slide a seal open (`updateStones`, `updateSeal`, `drawStones`, `drawSeal`, `drawReach`); the seesaw, `newSeesaw(L, {gates, stones, open})`: two gates linked, every stone flips both (`updateSeesaw`, `seesawGates`, `drawSeesaw`), or with `states: 3` a ring, turned one step on by each stone (gates in a `group` open together); spouts, `newSpout({x, base, top, on, stonesOnly})`, columns of spray that carry him up (`stonesOnly`: a thin jet that lifts only stones), drawn as the makers' work: a carved mouth with her glyph, a braided core of her light (`updateSpout`, `drawSpout`, `drawSpoutMouth`, `spoutSlows` for a level's `speed()`); the big fish, `newBigFish({x0, x1, x, recover, shy, once})`, which swims to and fro, comes for him, gulps him and spits him out (too big to swallow; `F.spat` marks the moment), then recovers on the bottom where it is, lying on whatever is there (`bigFishPins`, `bigFishGrumble`, `bigFishMouth`), and won't come for him while `shy()`; with `sting` Jelly stings her before the gulp and she flees for good, with `hides` she can't see him crouched in the level's weed (`L.hides`) and grumbles past (`bigFishReset`, `updateBigFish`, `drawBigFish`; painted in code at true pixel size, a canvas per face, cached: `bigFishArt(pose)`, chosen by `bigFishPose(F)`); carrying, `{stones: [newCarryStone], sockets: [newSocket], spouts, lost, onSeat}`: Down lifts and sets down a stone (a stone `C.pinned` can't be lifted, `C.onPinned` answers the try; `carryPutDown` sets it down for a level's scene too; the `carry` ability: slower, a lower jump, and the chute won't open), a socket works its spout while a stone sits in it, sockets on one `pipe` sputter if two are filled, stones ride spouts up, topple off edges, and wash home if lost; with `C.current(x)` the level's water rolls loose stones along the bottom (past `CARRY_GRIP`), and a stone rolling over an empty socket drops into it (a level whose tide pushes him leaves him be while `P.carry`: anchored) (`carryReset`, `updateCarry`, `drawCarry`, `drawCarryStone`, `carryTakesDown` for a level's `downTaken`, `socketOn`, `socketSputters`; made to read on a phone: her glyph on a stone always lit and breathing, brighter carried, brightest seated; a socket a carved cradle with lit posts, and while empty a stone's outline in her light over it, motes rising, stronger while he carries one (`drawSocket`); a dark level calls `drawCarryLit(C, cx, cy)` in its `drawGlow` so those lights come through its darkness); the helmet air (moved from level 4 for the Reef), `newAir({check, secs, fill(L), headOut(L), onOut(L), touch})`: seconds a breath, filling where the level says, remembering the place, the chirp, Jelly's reach (`touch`: her tentacle reaches his glass), blacking out to the last air (`updateAir`, `airTick` in a level's `tick`, `drawAirReach`, `drawAirHUD`); switched off for a scene where he mustn't run out, `airOff(L)` (no drain, its warning and her reach gone, the bar fading out over half a second; `airOff(L, false)` back on), `airLevel(L)` what the heartbeat hears (full while off); lancers, `newLancer({x, y, dir, range, band})`, thin fish that hang still, see along their gaze (in the water, not hidden, nothing in the way, within `band` of his height), coil and dart; behind one (`LANCER_BACK` of its range) it turns about first (`turn`, `LANCER_TURN` frames, `lancerTurn`), and with nothing there turns back to its watch; one that missed swims home nose first and then faces where he was; her sting meets a dart `LANCER_MEET` px short of him and its jolt knocks him back a step (`LANCER_KNOCK`), else it shoves him (and the level's `play.lancerHit(F)` says what else it costs); with `cfg.drift(x)` the level's tide sweeps it off its place, tumbling and blind, past `LANCER_SWEPT`, and it swims home slowly, blind (`LANCER_HOME`); `lancerScatter(F)` drives it off (`lancerReset`, `lancerSees`, `updateLancer`, `drawLancer`; hand-placed at the game's pixel (`LANCER_COLS`, the body's profile), painted once per look, `lancerArt(kind)`, calm, flaring or stung, and drawn in slices a pixel wide that the animation bends); the alien door, `newAlienDoor({x, y, near, from})`, a solid that Jelly opens when he stops near it, on its floor (not on rock above it), from the west or with `from: 1` the east (`alienDoorReset`, `updateAlienDoor`, `drawAlienDoor`, `drawAlienDoorReach`; the landing's and level 3's); the sealed door, `newBonusDoor({x, y, needs, mark})` (only the landing's, the nursery: it opens at the homecoming, the game's last level, and nowhere else has one), a sign for each power, answering "not yet" (`mark: 'eggs'`: a carved clutch over it, lit last; `updateBonusDoor`, `drawBonusDoor`, `drawBonusReach`); and Jelly's eggs, `L.eggs = newEggs(id, [{x, y}])`, the collectible, kept in the save's `PROGRESS.extra.eggs` as soon as picked up (`eggsReset`, `updateEggs`, `drawEggs`, `eggsTaken()` for the count, `drawEggTally` the ten by the pause button, from `GAME.drawBanners`; `JELLY.thrill` her shiver, drawn by `game/jelly.js`'s bright sprites; run for every level by `game/hb2.js`); her light round him in the dark, one look for every dark level (`JELLY_LIGHT`, `jellyLightAt`, `jellyLightPulse`, `drawJellyLight(gx, gy, p, m, cols)`: the Shallows' level 4's, and the coral level's, the coral's in orange); the makers' well (`makersShaftImg`, `drawShaftRings`, `drawMakersWellMouth`: level 3's shaft and well mouth, level 4's fall and blowhole, one drawing); blocks (the Reef's level 2: pushing), `newBlock({x, y, w, h, pal})`, solids he leans into (`BLOCK_LEAN` frames, or the level's `lean(b)`), then pushes, slower than he walks (`BLOCK_PUSH`); no pulling, not carrying, not with anything on it (`blockLoaded`); pushed off an edge it tips and falls (`onLand`), landing on whatever is under it, another block too (a stack: the one under it, loaded, won't move); tipping toward a wall it stays wedged at the edge; a level's `lost(b)` sinks it into the floor and brings it up at `b.home` (`BLOCK_SINK`; it waits while the player or another block is there) a level's `canPush(b, dir)` can refuse a push (`blocksReset`, `updateBlocks(Ks, {lost, lean, onLean, onPush, onLand, canPush})`, `drawBlock`; the `push` ability, his arms forward, `P.pushing`, `P.pushMove`) |
| `makers-art.js` | **The makers' work, as drawn**: the visual language of everything the makers left, in every area (old and worn on purpose: the dark stone of her doors, the spouts' pale cut stone, teal light, her glyph). `MAKERS_PALE`, `MAKERS_DARK`, `MAKERS_TEAL`, `MAKERS_GLYPH`; `drawMakersBlock`/`drawMakersBlockLit` (a kit block as theirs: dark stone, pale cap and plinth, inlay, her glyph on a plaque; the lost city's blocks to come); `drawMakersFrame(D, pal, ground)` (posts and lintel round an alien door), `drawMakersGlyph`, `drawMakersGlyphSmall`, `drawMakersPlaque(x, y, a, split)`, `makersPulse(x, wake)` (a band's light, pulses running east when woken), `drawMakersConduit({x0, x1, floorX0, top, bot, wall, ribs, wake, cracks, broken, split, plaqueEvery})` (a conduit, aged: chips, stains, cracks, silt and weed, dead and flickering inlay), `drawMakersMouth(x, top, bot, g, wake)`. Pieces bound to their mechanics stay in `kit.js` (the alien door, a spout's mouth, sockets, the well). Loaded after `kit.js` |
| `creature.js` | The Jelly-coloured creature, as a kit part: `newCreature({perch, seal, vista, show})` sits on a rock, startles when he's near, flies off once the seal opens, and in a vista acts out the puzzle (`show`: its path and when it lights, opens, closes). `creatureCall` is its voice: clear on screen, quieter and echoing off it. Watchers (`newWatcher`, `drawWatcher`): quieter kin that sit on far rock and turn to follow him, from level 2 on; `look()` makes one face the next thing to change instead, and `watcherReact` makes it brighten or turn away |
| `landing.js` | The Shallows, level 1: the landing (the tutorial), in four acts: arrival, the lessons (slabs; Jelly waking on the headland and catching him, `updateJellyWake`; the chute; fish; the crawl under the crag), the lagoon puzzle (a kit seal, `SH1_PZ`: three stones open the crag's lip; the creature, `SH1_BIRD`, shows the order in the vista; a sea stack, solid to the floor, keeps the lower glides from skipping it; behind it the sealed door to the nursery, `SH1_BONUS`, in a split rock, which opens at the homecoming), and the ending (door, mural, sinking wall). Its far speck and flyover, the mural's glints, and the Kestrel on the beach. `SH1.reach` describes it for the reach checker. Floating slabs are one-way platforms, painted as stone |
| `shallows2.js` | The Shallows, level 2: the stacks (a blockout). The opening door, a struggle in frames (`SH2_D`: lift, slam, grey, back, open), where Jelly flickers grey (`JELLY.grey`) and he turns to look; moving columns (`SH2_COLS`, drawn live, carrying him: `updateColumns`), then slabs, each to a glide over shoals; the seesaw (`SH2_PZ`), with a camera trip the first time the high gate shuts and opens (the gates wait for it: `Z.wait`) (`L.pan`, run from `play.tick` because a held moment skips `update` and the camera) and a look ahead from the tall pillar; three watchers. `SH2.reach` checks the seesaw a state at a time |
| `shallows3.js` | The Shallows, level 3: the spouts, rebuilt around moving stones (a blockout). Three beats on one limit (carrying, no chute): the vista (`SH3_VISTAS`: her, swimming over the stone); two calm shoals (`L.shoals`); the lift (the shore socket, `SH3_K[0]`, works the spout in the deep; the big fish, `SH3_FISH`, awake from the start, gulps him and spits him out, recovers where she spat him, won't follow him into the spout, and gulps a carried stone too, spitting it out after him: `s.gulp`, `s.spatT`), up with it (the second stone on the sea floor at `SH3_DEN`: let her try for him, then carry it while she recovers and ride the first spout holding it), the throat (`SH3_CRACK`: a `stonesOnly` jet that lifts a stone, never him, to the ledge; the throat's and the ledge's sockets share one pipe; the climb is floating slabs so the floor runs under them; the pebble it spits up, `updatePebble`; the second flicker on the glide to the ledge, `updateFlicker`), the door (`SH3_DOOR`, in the arch `SH3_ARCH`); the well scene (`SH3_E`, held, run from `play.tick`; the rock's look: `SH3.art` (one mass, then `dress`: turf, lichen, stains, the waterline, the deep's far wall, the throat, the overhang, scree); the well's look: `shaftImg`, painted once, its rings pulsing, and `drawWellStones`) and the fall down the dry well, no room for the chute (`updateDive`, then the held fall, `sinkTick`, `drawWellWater`; `SH3_DIVE` times it: the music hushes, then `drawFG` fades the screen to black, her glow last). Watchers face the next thing to change (`look`). Heights go through `Y()` (60px lower than the first blockout). `SH3.reach` checks it socket by socket, carrying and not |
| `shallows4.js` | The Shallows, level 4: the conch (its play; how it looks is `shallows4-art.js`). It runs east from the foot of level 3's well (the shaft is the kit's `makersShaftImg`/`drawShaftRings`, shared with level 3). A flooded grotto under the low shore (`SH4_W` the waterline, `SH4_R` the roof, `SH4_F` the floor), open in its domes (`SH4_DOMES`: the well's foot, the skylight's, two sealed) and fissures (`SH4_CRACKS`); no swimming. The fall (`openTick`, `sh4Veil`, `SH4_LOOK`/`sh4LookDir` for his look round with the torch: mid-fall in the black, her glow on the walls, the plunge, he lands crouched); the air, HOMEBOUND's rebuilt (`newAir`, `updateAir`, `airTick`, `headInAir`: 25 seconds, filling where he stands with his head above a dome's water or in a vent's bubbles and remembering the place, the `o2` chirp, Jelly's reach once, blacking out to the last air, a carried stone sent back where he took it: `sh4StoneBack`; `drawAirHUD`); air you can plant (`SH4_VENTS`, kit sockets and one stone in `SH4_CARRY`; `updatePockets` fills `L.pk`, a sealed dome's air, which stays when the stone comes out; `sh4SurfY`; their water drawn by `waterLook.front` in the art file); watchers at the cracks (`sh4Next`, `sh4Lifted` for the mistake); her door (`SH4_DOOR`, the kit's); the pit (`pitTick`: he pauses, a glint, her light on, held until `SH4_PIT.rel`, then his choice; no sign of the mother), the grab (`grabTick`, timed by `SH4_GRAB`: he holds the conch, the big fish darting in, looking round in a panic and zooming off (`sh4FishAt`, drawn by `drawFleeing`), a beat, her light fades (`sh4HerLight`, `SH4_GRAB.fade`, `JELLY.dim`), she slams up through the rock (the screen shaking: `preDraw`), swallowed, spat up the blowhole `SH4_BLOW`); the mounds of rock to climb for air (`SH4_MOUNDS`, the first set east of his landing), the sea stack west of the blowhole (`SH4_WALL`), the flight (`flyUpdate`), home (`homeTick`: the birds, the conch to his pack), the birds following (`followTick`, each its own temperament in `SH4_FOLLOW`: hopping in bursts, pottering when he stops) and the mural (`SH4_MURAL`, `endTick`: she lights the conch, found; the coral flashes and fades, the Reef next: `SH4_MURAL_END` for `muralEndCol`; the sonar ping in `drawOverlay`). The domes are vaults (`sh4Vault`), the cracks wandering fissures (`SH4_CRACKS`, `sh4CrackAt`); the blowhole a real hole with a breathing spout (`SH4_SPOUT`). `drawConchEnd`, the small end card. `SH4.reach` checks the shapes, door shut and open (air is timed in `tests/conch.js`) | The way on, past the mural (`SH4_REEF`): the makers' stair down into the sea (`SH4_STAIR`, `SH4_BEACH`, `sh4BeachTop`), the birds stopping at the edge of their shore; the wall that rises behind him (`SH4_GATE`, a solid 0 high until it rises; `gateTick`, timed by `SH4_GATE_T`; her tentacle `sh4GateTent`; she greys, and her colour returns once he walks on), the birds up on it watching him (in `followTick`); the song cut at the slam (`SND.duck(1)`; `start` un-ducks); wading into the sea (`seaTick`, `L.sea`, `SH4_SEA`): he walks on as it fades (his wading pace eased in by `speed`; the fade drawn in `drawOverlay`, which goes on at gameover), and the area ends.
| `shallows4-art.js` | How level 4 looks. `SH4.art.dress`: the terrain painted once (below the turf the rock re-made without beds, the sea's colour under the water and a cave's over it; weed, anemones, seagrass, sponges, the fissures' walls, the shore's turf). The light: `drawGrottoDark` (the dark, fading in through the ground, with the shafts, pools and the old holes cut through it) and `drawGrottoLight` (her teal glow, centred on her on his back by `sh4JellyLight`, then the shafts themselves, `sh4Shaft`/`sh4Streaks`, motes, caustics on `sh4Top`, sun on the skylight's water). His torch at the start (`sh4Torch` in `shallows4.js` says how bright; `sh4TorchCone`, raycast on `sh4Mask`; `sh4TorchCut` into the dark, `sh4TorchTint`). The boulders (`SH4_BOULDERS`) painted rooted in the sand. `drawWaterLife` (snow, seeps, kelp behind and in front, a calm shoal; `sh4LifeReset`, `sh4LifeTick`). Her: `motherArt(gape)`, painted at true pixel size, cached by gape, one new picture a frame at most; `drawMother`. `drawFleeing`, `drawSh4Inside` (inside her: Jelly at her chute's size; the whoosh up the blowhole's shaft), `drawShaft`, `drawVent` (a woken vent drinking the water down), `drawBlowhole`/`drawBlowholeMouth` (the kit's well), `drawSh4Mural` (the ruin round the mural, `game/mural.js`), the water's `waterLook.back`/`front` | The way on: `drawSh4Weather` (the sky clouding over as the view goes east, `sh4Mood`, darker over the reef, `sh4Storm`; cloud banks `sh4Banks`), the reef (`sh4CragImg`: crags of coral rock bristling with spikes, painted once; `SH4_REEF_CORAL`, `drawSh4Reef` behind him and in front, each rooted in the sea bed: sunk `SH4_REEF.sunk`, clipped to the floor, silt at its foot), its dark fish (`SH4_REEF_SHOALS`, `sh4ReefReset`, `sh4ReefTick`), its darker water (in `waterLook.front`), the beach under the sea (dress step 1b), the makers' stair painted as cut stone (dress step 1c), and the wall (`drawSh4Gate`).
| `sting.js` | Her sting, the Reef's power: her reflex, never a button. A creature calls `stingAt(x, y)` as its strike would land, if `stingReady()` (the level sets `L.sting`; not while she's away; with `L.stingRest`, not until her colour is back past that much grey). The lash (`drawStingLash`, three tentacles), the cost (`JELLY.sting`, back over `STING_BACK` frames, stacking), and the first sting's beat (`stingBeatTick` in a level's `tick`, `stingHolds()` in its `hold`: the lash held, he looks back at her). The `sting` ability resets it each level |
| `reef-art.js` | The Reef's shared look (its depths in `REEF_Z`: each row of banks, far crags and haze crags from its pace, the near crags, and `haze`, where the vista looks; `REEF_MIST` at the far crags' feet; all baked, for `engine/depth.js`) (level 4 of the Shallows uses its crags and clouds too): `reefCragImg` (crags of coral rock bristling with spikes, painted once, `REEF_CRAG_PAD` round them), `reefBanks` (storm cloud banks), `buildReefTerrain(L)` (the terrain painted from the solids: silt, the makers' stone, crag rock with worn corners and notched faces, darker at its core, its layers and cracks, lit tops, an ink edge, staghorn spikes); `drawReefSky` (the storm over the surface); `reefWater(L, {drift, lights})` sets the level's `waterLook.back`/`front` (depth, the dull surface from below, veiled shafts, marine snow drifting with `drift()`, the near flakes swelling into blurs under a vista's `boost`; `lights`: anemone lights on the far haze crags, `reefLights`, swelling into bokeh discs as their row softens) |
| `reef1.js` | The Reef, level 1: THE CRAGS (its look is `reef1-art.js`). The bed (`R1_BED`, `r1Bed`), the crags as tiers (`R1_CRAGS`, `r1Top`), the guard's crag and its tunnel (`R1_TUN`), the hollow under the view crag's foot, a crawl space with the level's egg at its back (`R1_HOLLOW`, `R1.eggs`; the view crag's tiers over it stop at its roof), the drifters' rock (`R1_ROCK`), the nest crag over her door (`R1_NC`), the passage behind it and its drop into the current's channel back east under the bed and out of the level (`R1_CHAN`; no tide down there, `r1Under`), the arch over the nest, its crack (wider than a stone, narrower than him) and the slab over the vent that its spout breaks out (`R1_ARCH`, `R1_SLAB`, `r1Break`, `L.broke`; a stone set down by the crack slides in), the level's end wall (`R1_LAST`), her door, facing east (`R1_DOOR`, `from: 1`). The tide (`R1_TIDE`, `r1Tide`) and its places (`R1_ZONES`: the first stretch, the trough's race west, the drifters' fierce run, the nest's water, running west; where two meet the stronger rules; `r1Current(x)` the water, `r1Push(x)` what pushes him (less the part of a run, `pushK`, that carries only stones), through the `wind` hook, 0 while he carries a stone; `r1Roll(x)` what rolls a stone, the kit's `C.current`; `r1Drift(x)` what sweeps a lancer; `r1TideLean` for the kelp and weed; `L.calm` stills the tide, not the races). Two stones, two sockets, two spouts (`R1_CARRY`, `R1_K`, `R1_SPOUTS`; the nest's spout a burst, `R1_BURST`, `L.burst`, that falls back `R1_SPENT` frames after it breaks the slab). Three lancers (`R1_GUARD`, `R1_DRIFTERS` with `cfg.drift`), and the shoal at the end (`R1_SHOAL`, kit lancers; `r1SwarmStart` as she touches her door, `r1SwarmTick` through `L.swarm.phase` 'fail' (thrown off, `JELLY.sting` 1, grey), 'fight' (her colour back over `R1_FIGHT` as his air runs to `R1_FIGHT_END`, less `R1_SHOAL_HIT` a hit, through `lancerHit`; `R1.sting` off), 'open' (his air off from the moment she is whole, `L.air.off`, its bar fading out in `drawHUD`, the heartbeat calm; she opens the door, the sea sweeps him through; the `move` hook takes his hands off it), 'drop' (the passage's floor drops into the channel), 'carried' (the current, `R1_CURRENT`: it gathers, then carries him east off the level, `W.v` its pace, the `r1pose` ability trailing his limbs; `L.end` and the fade as he goes); a blackout ends it (`r1SwarmEnd`) and he wakes at the door; the air seep at the far end breathes for him (`R1_SEEP`, `r1InSeep`, in `r1Air`'s fill and the fight's `gain`); `guideNext` quiet; none in the reach checker, `L.reachMode`), the big fish and its weed, two calm shoals. Her sting tires her (`R1.stingRest`); a lancer that gets through costs air (`lancerHit`, `R1_HIT_AIR`). The air (`r1Air`: a crag's top with his head out, or held up in a spout past the surface, or bobbing on its crest, `r1Riding`). The view (`R1_VISTAS`: from the last tall crag to the nest, `focus` and `boost`; `camY` adds `VIS.cy`). The way in (`R1_OPEN`: from black, his to walk) and out (`R1_END`, the `r1pose` ability). `R1.reach` checks the shapes in three states (nothing seated; the trough's socket, which opens the climb onto the arch; both, the slab broken, the door open) |
| `reef1-art.js` | How level 1 looks: kelp that leans with the water (`r1Kelp`), the red weed he hides in (`drawReefWeed`), pale streaks where the water runs fierce (`r1Streaks`, carried by `R1_LIFE.flow`), the makers' frame round her door (`drawR1Door`, the makers' `drawMakersFrame`), the passage past her door, the drop and the channel (`drawR1Dark(L)`), the silt choking the pipe till her door opens and its scouring, west to east (`drawR1Silt`, `R1_SILT`, `r1SiltK`, `r1SiltMurk`; its clock `r1Scour`, the swarm's `W.sc`, frames since the sea rushed in), the makers' pipe the current runs through (`drawR1Pipe`: where it runs, `R1_PIPE`, its cracks `R1_PIPE_CRACKS`, its broken collar and split plaque, `r1PipeWake`; drawn by `game/makers-art.js`), the current (`drawR1Current`, `R1_CUR_COL`: clear blue lanes of light, two teal strands braided through it, motes; its head `r1CurrentHead`, a churning wall of foam and bubbles bursting from the mouth and leading him out), the air seep's bubbles and its seam (`drawR1Seep`), the hollow's dark and the rubble at its mouth (`drawR1Hollow`), the arch's slab, cut out of the painted rock to be drawn and broken (`r1Terrain`, `drawR1Slab`, its chunks `r1Chunks`), near crags in front (`drawR1FG`, baked at the Reef's near depth), and under the view a veil with the nest drawn again on it sharp, the vent's mouth (its spout), its socket and her door, not the arch's stone (`r1ViewSharp`, the vista's `sharp`, drawn by the engine); the shoal (`drawR1Swarm`, the kit's `drawLancer`); `drawR1World` (with the kit's stones and sockets), `drawR1Front` (the spouts, the stone in his hands); the water from `reefWater` (with its lights) |
| `reef2.js` | The Reef, level 2: THE CORAL (its look is `reef2-art.js`). Dry, dark makers' rooms inside the reef, cut out of rock by `r2Open(x, y)` (the spaces: `R2_A` the dark room and its puddle `R2_POOL`, the coral on its rock `R2_CORAL`, the stair `R2_STAIR`/`r2StairY`, the passage `R2_C` and its lip, the puzzle room `R2_D` with its shelves `R2_L1`, `R2_L2`, `R2_E` and the door's ledge `R2_DL`, the egg's crawl space `R2_NOOK`, the upper passage and ramp `R2_UP`/`R2_RAMP`, the crown `R2_TOP`, the ridge east over the rooms (its bed `R2_RIDGE`/`r2BedY`, the crags standing on it as the Crags' tiers `R2_CRAGS`, his ground `r2RidgeY`), the cliff `R2_CLIFF` and its face `r2CliffX`/`r2CliffRock`, all set `R2_OY` down for sky); the rock as solids, column by column, all `slope`. Her door (`R2_DOOR`, opened once the coral is his; the coral's song starts with it, `SND.coralMusic(1)`), the makers' upper door (`R2_UPDOOR`, opened by the pad). Three blocks (`R2_K0` in the passage, `R2_K2` on the room's floor, `R2_K1` on the first shelf; the first shelf two blocks high, so the passage's and the room's must stack at its foot (`r2Stacked`), each carried up to the lip by the makers' lift and pushed off its far edge. The lift (`R2_LIFT`, a solid plate; `L.lift` its going, `m` low/up/high/down; `R2_LIFT_T` its waits; `r2LiftTick` before the blocks: a block on it, its middle over it (`r2OnLift`, `r2Over`), and him not leaning on it, and it hums and rises to the lip; up top loaded it goes down and up again, empty it goes down and stays; what rides it, `r2LiftRiders`, blocks and him carried with it; it waits for anything under it or for a rider that would hit rock; drawn by `r2DrawLift`); the kit's `updateBlocks` with the level's lean, `canPush` (not on the lift while it moves; up top, not west: its stop), `onLean` starting the old voice `R2_VOICE` as he first leans in, drawn by `drawCaption` with the engine's `drawOldVoice`; lost: a block on the room's floor against its west wall rises on the floor under the lip (`R2_RISE`), the shelf's off its shelf comes back). The stone and the pad (`R2_CARRY`, `R2_PAD`, hidden from the carry while a block covers it; seating it starts `L.trip`, `R2_TRIP`: the light runs up the channel (`R2_CHAN`, `r2ChanAt`, `L.chan`) from the pad to the upper door, the camera with it, and it opens; a beat on it, then back to him). His steps (`r2StepSound`: the kit's stone tap, soft, in the big rooms' reverb with an echo; the engine's scuff softened, `L.stepVol`, `L.stepWet`, read by `engine/player.js`). The scenes, each held: the wake (`R2_WAKE`, `r2WakeTick`, the crawl path `r2CrawlAt`; `JELLY.grey`, `JELLY.dim`), the take (`R2_TAKE`, `r2TakeTick`, `r2CoralAt`), the mural (`R2_MURAL`, `R2_END`, `R2_MURAL_END`, `r2MuralTick`: the coral lit, the ping, the Deep Run's hint), the seal (`R2_SEAL`, a solid rising in the ramp's mouth, `R2_SEAL_T`, `r2SealTick`); the watchers (`L.flock`, `r2FlockStart`, `r2FlockTick`, `r2BirdGo`, perches `R2_PERCH`/`r2PerchAt`, `r2BirdDive` off the cliff); the leap (`L.leap`, `R2_LEAP`, `R2_HOVER`, `r2LeapStart`, `r2LeapTick`: stage 1 she peels off his pack, held; 2 she beckons, his; 3 his jump, she wraps his helmet, he tips; 4 the drop, `R2_DIVE`, the strip run past, the horizon held at his eye; 5 under, `r2Spray`, the bubbles, the end), `hidePlayer` from his jump on; the `r2pose` ability (the wake's crawl); `drawReefEnd`. `R2.reach` checks the puzzle in five states, the lift still and down, its spots found in each (`everyStateSpots`: the blocks moved are new ground) |
| `reef2-art.js` | How level 2 looks: `r2Terrain()` paints it once (the rooms' back walls in the makers' dark stone, panelled, pitted, stained, the puzzle room's broken through to crag rock; cut stone in courses where rock meets room, dust on every floor; crag rock beyond; outside, the crown's rock lit on top and spiked with coral), the cliff painted once as a strip from `R2_STRIP.x0` down past the level's foot (`r2StripPaint`: crag rock, ledges with coral, the birds' white), copied into the level and run past him in the dive. The dark (`drawR2Dark`): a map of each space's darkness, a pixel every 4, three of them for the dark room (as it is at first, in the black, after; `r2DarkMap`, `R2_DARK_K`), softened by drawing it scaled, with her light, the coral's, daylight at her door and the stair's cracks (`R2_CRACKS`), the stone, the pad and the egg cut out of it (`r2Hole`). What glows through (`drawR2Glow`: her glow, `r2HerLight`, grey or out in the wake; the coral, a circle of colour becoming the coral pixel by pixel, `drawCoralPart`; the cracks' daylight; the kit's `drawCarryLit`). The sky (`drawR2Sky`: the Crags' sky, the sun breaking through it in shafts). `drawR2World` (the puddle, the coral's rock, plaques, her door's makers' frame, the doors, the blocks, the stone and pad, the mural in its worn door-stone, the seal `r2DrawSeal`, the flock `r2DrawFlock` with its diving picture `R2_BIRD_DIVE`), `drawR2Front` (the puddle over him, the stone in his hands, her reaches, her flare, hanging dust, her off his pack, the diver), `drawR2Overlay` (up from black, the ping, the dive `drawR2Dive`: the wind, the sea coming up, the splash, under, black with her light last). The diver (`r2DrawDiver`, turned in eighths, her bell over his helmet `R2_HELM`; `r2HelmAt`). The sky has the sea under its horizon (off the cliff). The blocks drawn as the makers' (`drawMakersBlock`, `drawMakersBlockLit` through the dark; `r2BlockLit`: breathing, brighter leant on or riding). The lift, in the well's own language (`r2DrawLift`: the kit's `makersShaftImg` sunk in the back wall, its rings; two standing stones framing it, `r2LiftPost`, the well mouth's pylons as posts; the plate, her doors' stone rimmed with the spouts' pale stone, her glyph in it; under it when up, a braided column of her light from a socket in the floor; how awake it is, `r2LiftCharge`, and how lit a thing at a height is, `r2LiftUp`: rings and bands lighting from the floor up as it hums; `r2LiftLit` its halos, and a hole for it in the dark). The channel, the pad's pipe drawn as every socket's (the kit's crack of dots under the ground: `r2ChanDots`, `r2DrawChannel` dead under the dark, `r2ChannelLit` lit as the light runs, through it). The ridge's crags and the cliff in the Crags' own look (`r2CragPaint`: the rock handed to `buildReefTerrain`, kept at its skin). The door's ledge never lost in the dark (a hole round it in `drawR2Dark`; `r2LedgeLit` its lip and her light along its face). The drips (`r2ArtTick`) |
| `deeprun.js` | The Deep Run (area 3, one level). A tall trench (`DR_W` by `DR_YN`, then the chamber `DR_CH` under the narrows `DR_NARROW`, the funnel `DR_FUNNEL` pinching to them): its walls are functions (`drWL`/`drWR`, each stretch's width blended over 300px, the egg's nook `DR_NOOK`), its rocks a list (`DR_ROCKS`, made once: boulders, ledges from alternate sides, loose rock in her rage that slides out of the wall as he comes, `drLooseTick`), sorted top to bottom. The stretches `DR_ST` (each with its music layer and her extra speed), checkpoints `DR_CP`. The chase replaces the engine's move (`L.play.move` → `drChase` while `L.mode` is `chase`/`flip`): head down, Left/Right steer, Jump dives (`DR_FALL`); walls scrape, rock tops stop him and he slips off their open end; her colour drains with the deepest he's been. Mother (`L.her`, `drHerTick`, `DR_HER`): from `DR_IN.her`, gaining on a plain fall, closing faster past `far`; wedged at the narrows (`drCrash`, the music cut); a gulp (`drGulpStart`/`drGulpTick`, `DR_GULP`) sends him back to `L.cp`. The camera locks across and holds him `L.camK` below the screen's top. On the floor (the engine's walking again, pace 1.08): the kelp (`DR_KELP`, its lights `DR_LIGHTS`, `L.take`, `DR_TAKE`, `drKelpAt`), the lunge (`L.lunge`, `DR_LUNGE`, `drLungeTick`: caught short of the crawl space `DR_CRAWL`, a floor gulp back by the kelp), the shaft and pocket (`DR_SHAFT`, `DR_PK`), the mural (`DR_MURAL`, `DR_END`, `DR_MURAL_END`, `drMuralTick`: the old voice `DR_VOICE`, white for good), her slide to his back (`DR_SLIDE`), her door slow (`DR_DOOR`, ticked in `L.play.tick` because her reach holds the level; half her reach a frame), the tunnel `DR_TUN` to the lip `DR_LIP`, the Wreck's first sight (`DR_VIEW`, `drEndTick` sets the camera itself: a hold skips the engine's). The little fish (`L.fish`, `drFishTick`). `DR.reach`: the floor's goals, her door shut then open |
| `deeprun-art.js` | How the Deep Run looks. `drTerrain` (a 1px terrain: everything is drawn live). `drawDRBack` (the depth's gradient, far walls in parallax, the kelp's lights glowing up from below, the chamber's and the pocket's makers' walls, the placeholder Wreck, wedged Mother behind the slab), `drawDRTerrain` (the trench walls row by row with a lit rim; the floor's solids, makers' stone or rock; the narrows broken after the lunge), `drawDRWorld` (rocks, the lights, the crawl's lintel, the mural in its frame, her door, the egg's glow, the fish), `drawDRFront` (the kelp in front of him, `drawKelpBed`, three fronds, or `drawKelp`, the mural's drawing, while she takes it; the diver `drDrawDiver` turned head down, her bell `drHelmBell`; Mother `drDrawMother`: the Shallows' `motherArt` turned jaws down, vibrating, eye shut, a bow wave), `drawDRDark` (holes for her light thrown ahead, the lights, the crawl's mouth, the egg, the door, the mural), `drawDRGlow` (her light in her bleached colour `drLightRGB`, the lights, the kelp's flare, the water smearing past), `drawDROverlay` (from black, a gulp's dark with her light and the heartbeat, the flash, the ping, the fade). `drArtTick`: specks, bubbles, her pictures warmed a frame at a time |
| `testarea.js` | The test area: rocks, a pool to swim down into, a reef to climb out on. Not part of the story; a workbench for trying engine pieces before a real area uses them |
| `audio.js` | The Web Audio synthesiser and the songs and sounds this game uses, in one file (see "Still tangled": split only if another game ever wants the synthesiser) |

## How a frame runs, and where a game plugs in

The engine never checks which level it is in. Each level's data carries a **behaviour**, `L.play`: an
object of hooks, all optional, that the frame calls at fixed points. Game-wide hooks live on `GAME`.
`levelPlay()` returns the current level's behaviour (an empty one if it has none). A level can swap in another level
mid-play (HOMEBOUND's Level 7 did, for its stages); the frame simply follows whatever `LEVEL` is.

`update()` (in `engine/core.js`), in order:
1. The play log ticks; the rain is set (`MODES[mode].rain` in a scene, else the level's `rain`).
2. Full-screen modes: anything in `MODES` (the intro, the bridges), then title, password and level select.
   They update and return early.
3. Particles and toasts, then **`tick()`**: runs even after the level is over, so endings play out here.
4. If the level is over, stop. **`hold()`** returning true also stops the frame (scenes, respawns, the
   pause between rounds).
5. The player moves: the level's **`move()`** if it has its own (HOMEBOUND's Deep had its own swimming), otherwise the
   engine's `movePlayer()`, which asks the level for **`speed`**, **`onIce`**, **`wind`**, **`downTaken`**
   (Down is in use, for a lever or a beam) and **`beforeStep`**, and asks every ability in turn (see
   below). Water is handled here for any level with `L.water`.
6. The camera follows him (the level can set the target with **`camX()`**/**`camY()`**; vistas pull it
   out to a view), then **`camera()`** has the last word (turning columns, flip-screen rooms, shake).
7. **`update()`**: the level's own world. Returning true stops the frame here.
8. **`GAME.goal()`**: picking things up, reaching the way on, winning (`game/hb2.js`).

`draw()`, in order: **`preDraw`** (screen shake) → **`drawBackground`** → water (back) → terrain (or
**`drawTerrain`**) → in world space: **`GAME.drawPickups`**, particles, **`drawWorld`**, the abilities'
`drawBack`, the player, their `drawFront` (all skipped if **`hidePlayer()`**), vista marks,
**`drawWorldFront`** → in screen space: **`drawFG`** (things nearer than he is), **`drawLight`**
(darkness, tints), **`drawGlow`**, water (front), **`drawWeather`**, **`GAME.drawBanners`**, the guide arrow
at **`GAME.guide()`**, **`GAME.drawHUD`** (unless **`hideHUD()`**), the level's **`drawHUD`**, the toast
(unless **`hideToast()`**), **`drawCaption`**, the vista overlay, the pause button (unless
**`hidePauseBtn()`**), **`drawOverlay`**, the pause menu, **`drawTop`**, and after the level ends and its
**`endDelay()`** has passed (50 frames if not set), **`GAME.drawEnd(t)`**.

Other behaviour hooks: **`start(L)`** (make the level's state when it begins or restarts), **`key(e)`**
(a key pressed in play), **`restart()`** (Restart Level from the pause menu; return true if it went
somewhere special, like a checkpoint), **`final`** (true for the game's last scene: no replaying it).

Game hooks on `GAME`: `id` (the save prefix), `titleSong`, `plannedLevels`, `testPlay` (true while it is being made: T on the title, or the TEST PLAY box, opens the level select with every level, `openSelect(true)`; `testRun` stops it unlocking anything), `opening()` (a scene before
level 1), `newRun(n)`, `onBeginLevel(n)`, `onReset()` (clear the last level's state), `onPlayerReset()`,
`tick()` (the game's own every-frame state, run after the level's `tick`, held moments too), `goal()`, `drawPickups()`, `drawHUD()`, `drawBanners()`, `guide()`, `drawEnd(t)`, `drawTitle(t)`,
`menuBackdrop(t)`, `password(word)` (extra passwords; return true if handled), `morePasswords(i,rows)`,
`vistaHint`.

A level's `LEVELS` entry: `L` (its data), `num`, `name`, `hint`, `password`, `song`, `bridge` (the scene
after it), `vistas`, `build()` (paints its background and terrain the first time), plus anything the game
wants.

Key globals: `P` (the player), `K` (keys held, also written by the touch pads), `LEVEL` (current
level data), `CUR` (its `LEVELS` entry), `lv` (its index), `mode`, `paused`, `gameover`, `win`,
`frame`, `camX`/`camY`, `orbs`, `score`.

### Added to the engine since HOMEBOUND
- **Depth** (`engine/depth.js`): see the files table. `ctx` in `engine/core.js` is now `let`, so a depth layer can
  point drawing at its own canvas; `draw()` draws the world (terrain, `drawWorld`) and what's in front of him
  (`drawWorldFront`) as depth layers at z 0, him sharp between them whatever the focus. In focus (always, unless a
  level sets `LEVEL.depth`), drawn exactly as before: parity identical.
- **Crouching and hiding** (`engine/player.js`): Down on solid ground crouches him (`P.crouch`, height
  `CROUCH_H`), slow, no jumping, through low gaps; he stands when Down is let go and there's room
  (`canStand`). A level's `L.hides=[{x,y,w,h}]` are hiding places: crouched wholly inside one,
  `isHidden()` is true. Sprites in `engine/hero.js`: `crouch0` (crouched and still), `crawl0`-`crawl3` (on hands
  and knees: moving, or stopped where he can't stand). `L.noCrouch` turns it off.
- **Running** (`engine/core.js` RUN_*, `engine/player.js` `runAmount()`): `P.runT` counts frames of
  keeping on one way on the ground; speed eases up to `1+RUN_MAX`. Reset by stopping, turning, walls,
  crouching, water, pushes; kept through jumps. A level's `L.dust` colours the dust he kicks up. A level's
  `L.pace={walk,run,delay,ramp}` (all optional) sets its own pace; `run:0` means he never runs. The chute
  zeroes it (`game/jelly.js`).
- **Vistas that follow something** (`engine/vistas.js`): a spot's `look` can be a function of the vista's
  frame returning `[dx,dy]`, so the camera follows something moving (the landing's creature). `visGlow`
  takes an optional colour.
- **The old voice** (`engine/vistas.js`): a vista line given as `{text, voice:'old'}` is drawn pale and cold,
  now and then dimming or slipping a pixel with a faint echo: a voice from the ancient past, not his thought.
  Drawn by `drawOldVoice(text, y, al)`, so a level can speak in it outside a view (the Reef's level 2, as he first pushes).
- **Sharp in the view** (`engine/vistas.js`, `drawVistaSharp`, called after a level's `drawFG`): a spot's `sharp` draws, in world space, what must stay sharp while its focus is pulled away (where to go), under a veil of the water's dark (`veil`, `veilRGB`), fading in with the view. First the Crags'.
- **Vista marks** (`engine/vistas.js`, `drawVistaMarks`): HOMEBOUND's faint motes replaced by a pulsing
  pool of light, rising motes and a glowing eye that opens over the second he waits (kept on screen when a spot is near
  the top of a level).
- **Down on a phone** (`engine/input.js`, `touchCrouch`): the touch Down button is a tap, not a hold, since
  one thumb can't hold Down and Left/Right together. A tap crouches him until Down is tapped again, Jump is
  pressed, or he leaves the ground; the button stays lit (`.held`). Keys still hold.
- **Slopes** (`engine/player.js`, `step()`): ground marked `slope` (dunes built by `shDune` in
  `game/shallows-art.js` as columns 1px apart) keeps him on his feet walking down it; going up already worked
  (a 1px rise is stepped onto). Other ground behaves exactly as before.
- **Steady camera** (`engine/core.js`, `camPixels()`): the camera is rounded to whole pixels relative to
  him, so slow movement (crawling, wading) never makes him flick a pixel back and forth on screen.
- **Dressing him** (`engine/hero.js`, `engine/player.js`): `buildHeroSprites(pack)` takes rows laid over
  the backpack (`{r0, rows}`), and `GAME.heroSprites()` picks the set to draw. `game/jelly.js` uses it to
  wrap Jelly over his pack.
- **Sinking** (`engine/hero.js`): poses `sink0`/`sink1`, floating down through water, arms drifting up (level 3's well shows them through an ability's `pose()`).
- **Water colours** (`engine/water.js`): `L.waterLook={deep, tint, surf:[…]}`; dark night water if not set.

### Abilities

A power is one object passed to `defineAbility()`; `movePlayer()` and `draw()` ask every ability in
turn: `walk(spd)`, `onEnterWater()`, `onInput(down)`, `onGravity(inWater)` (return true if it set the
vertical speed itself), `onLand()`, `onAir(inWater)`, `onTick()`, `pose()` (a hero frame to show
instead), `drawBack()`/`drawFront()`; plus `id`, `fields` (its state, added to `P`), `reset()` and
`has()`. The full list is at the top of `engine/abilities.js`. A new power is a new file in `game/`, loaded before `hb2.js`. The chute is in `game/jelly.js`: unlike
HOMEBOUND's, it opens when he drops `CHUTE_FALL` (16px) below where he left the ground, so hops between
ledges never open it, and it drifts further across (`CHUTE_DRIFT`) and more slowly down (`CHUTE_VY`). For a power the player keeps,
`has()` is `hasPower('gills')`, and the story calls `gainPower('gills')` when he earns it. HOMEBOUND's
`game/parachute.js` is the worked example.

## The brief: what the engine must grow into

The owner's brief for the sequel, as far as it affects the engine (the story is still being written):

> The same spaceman and the same Amiga look. The story is about his relationship with the jellyfish.
> He lands on purpose on a water world, because the jelly is sick, and sets out to save it. Along the
> way he gains new powers, among them glowing tendrils on his arms, breathing underwater, opening
> alien doors, perhaps wings, and more not yet decided. Levels are longer and built mostly from logic
> puzzles, with a few dexterity and speed challenges. New aliens, a different tone, the same
> sensibilities.

What that asks of the engine, as written in HOMEBOUND's handover before its engine was separated (so some
of it describes HOMEBOUND's code as it was; the table after it says where each part stands now):

1. **Abilities as plug-ins.** The parachute is the only ability today, and it's wired straight into
   `step()`, the jump handling, `drawPlayer`/`drawChute` and the jelly code. Give abilities one shape,
   for example `{ id, has(), onInput, onStep (may change velocity, gravity, collisions), draw, drawHUD,
   save }`, and have the player code ask each ability in turn. Rebuild the parachute on that shape as
   the proof. A new power (tendrils, underwater breathing, door-opening, wings) should then be a new
   file, not an edit to the core.
2. **Abilities gained over time and saved.** The save currently holds the furthest level and the
   Level 7 checkpoints. The sequel needs the set of powers held, and probably per-level puzzle state.
3. **Water as a first-class part of the engine.** Today water is a special case: the flooded streets
   of Level 2, the swimming and air meter of Level 4 (`level4.js`), the tide of Level 5. On a water
   world, swimming, currents, depth, air and the surface line belong in the core physics, set per area
   rather than per level. Underwater breathing then becomes an ability that switches the air meter off.
4. **Reusable puzzle pieces.** HOMEBOUND already has the parts, each built by hand for one place:
   levers (Level 5), the turning mirror (court), prisms and light beams (heart), doors that open
   (foot), switches. A small common kit (things that can be used, things that change state, things
   that react to state, beams that can be redirected) will make puzzle-heavy levels much cheaper.
   Alien doors that only some powers open fit the same kit.
5. **The jellyfish as a character.** Today the jelly exists in pieces (`J1` in Level 1, the parachute
   flags on `P`). In the sequel it's the heart of the story: it needs its own state, moods, animation
   and colour (the brief has it changing colour rapidly when sick), and the means to follow, react and
   be cared for.
6. **Longer levels.** Terrain is painted into one offscreen canvas per level. Much longer levels can
   go over the size and memory limits of phone browsers, so terrain may need painting in chunks as
   the camera moves. Longer levels also need checkpoints within a level, not only between levels.
7. **A connected world, not a list of levels.** The sequel is one water world the player moves through
   with some freedom: **areas linked by doorways**, some locked until he has the power they need.
   HOMEBOUND's `LEVELS` table and its fixed order (`advance()`, `BRIDGES`, the level-select screen)
   become a world graph: areas, the doorways between them, and what each doorway needs.
   The intended structure is **choice within an order**: several areas open at once, each region
   gated by a power, and the big story moments played back at the Kestrel (the hub) between regions,
   so the story still arrives in sequence.
8. **Saving the state of the world.** Per area: doors opened, puzzles solved, pickups taken, sonar
   buoys dropped, places charted. Plus the powers held (point 2) and where the jelly is and how it is.
9. **A map drawn from the level data.** The map is the Kestrel's sonar: a **side-on cross-section**
   of the ocean (surface at the top, trenches at the bottom), dithered green or amber with scanlines,
   unexplored water as dark static, charted places resolving into outlines, a ping as it opens. It
   should be **generated from each area's geometry** (`solids`, `plats`) at low resolution, not drawn
   by hand, so it stays right as levels change. It needs to mark: doors not yet openable (with the
   symbol of the power each needs), unsolved puzzles and missed pickups, the jelly, and currents.
   Possible mechanics still being designed: sonar buoys the player drops to chart an area, and ocean
   currents as fast travel between places already found. The jelly's condition may show on the map
   as a colour or pulse, but must never hide information.

### Where each of these stands after the separation

### Where each of these stands

| | Status |
|---|---|
| 1. Abilities as plug-ins | **Done.** The chute is the first sequel power (`game/jelly.js`) |
| 2. Abilities gained and saved | **Ready to use.** `gainPower(id)`, `hasPower(id)` in `engine/save.js`, kept under `homebound2-progress` |
| 3. Water first-class | **Started.** Wading, the surface, splashes and water drawing work for any area with `L.water`. Real swimming isn't in the engine yet: in water he sinks and can only jump off the bottom, which is why the test area's pool has steps. Swimming, air and currents are next: lift them from HOMEBOUND's `game/level4.js` into `engine/player.js`, set per area |
| 4. Puzzle kit | **Started.** `game/kit.js` and `game/creature.js`: ground, shoals, weed, sound by place, the seal puzzle and the creature, taken out of the landing so the next Shallows levels build from them. It moves into the engine once a second area uses it |
| 5. The jelly as a character | **Not started.** It will be its own object, updated and drawn from the area behaviours |
| 6. Longer levels | **Not started; needed for the Wreck** (DESIGN.md, pacing: one long exploration level, the longest in the game). Terrain is one canvas per area; `drawTerrain` is where painting in chunks would go. Checkpoints within a level are needed too. Solve both before the Wreck is laid out |
| 7. A connected world | **Dropped** (the owner's, 2026-12-11): the game is one road, told in order (DESIGN.md Pillar 5). `LEVELS` stays a list and `advance()` goes to the next; each area's last level walks him into the next area. No world graph, no hub |
| 8. Saving the world's state | **Ready to use.** `areaState(id)` gives each area `doors`, `solved`, `taken`, `charted`, `marks`; `saveProgress()` writes it |
| 9. The sonar map | **Dropped** (the owner's, 2026-12-11): no map; the mural shows what is found and where next. The sonar's *ping* stays at every mural (the game's, drawn by each level's `drawOverlay`) |

### The order of the game

The brief above (points 7 and 9) was written for a branching world with a hub and a sonar map. The owner
chose one road instead (2026-12-11): the Shallows, the Reef, the Deep Run, the Wreck, the Lost City, the final
level, then the homecoming, back on the landing's beach, where the sealed door (`SH1_BONUS`, the kit's
`newBonusDoor`) finally opens and Jelly's eggs hatch. So the order is simply the `LEVELS` list, the save's
furthest level is the whole of progress, and the Kestrel is scenery at the start and the end, not a hub.
There are no bonus sections in any area. The engine/game test still holds for anything new: if a different
game would do it differently, it belongs in `game/`.

### Suggested order of work

1. Done: the start page and the test area, running on the engine; the Shallows' four levels; the Reef's first.
2. Pushing (the Reef's level 2: Barnes's third skill, the owner's).
3. The areas in order, each walking into the next.
4. The homecoming: the landing again, the sealed door opening, the eggs hatching.

(Dropped, 2026-12-11: the world graph, the Kestrel as hub, the sonar map.)

Chunked terrain and the puzzle kit wait until an area needs them. A piece of a mechanic starts inside the
area that needs it, and moves into the engine once a second place needs it too.

## Still tangled
- **`game/audio.js`** is the synthesiser (engine) and the game's songs, sounds and ambiences in one closure.
  Decided (the owner's, 2026-12-10) not to split it: a split gains nothing until a second game wants the
  synthesiser, and costs a proof that every song sounds the same. HOMEBOUND's songs the sequel doesn't use are
  deleted; new songs go in place, beside the others. If another game ever needs the synth: give the songs a shared
  object to reach it through (`play`, `panner`, the sample bank, the buses) instead of closure variables, move the
  synth to `engine/`, and render every song offline before and after.
- **Pickups and score**: the engine still keeps `orbs`, `score`, `unlocked` and `nagAt`. What pickups
  are for is the game's (`GAME.goal`).
- **Level 4's vents** (`SH4_VENTS`, `updatePockets`, breathing over one, `drawVent`'s drinking water down) are
  level 4's own, though their mouth, socket and stone are already the kit's. The owner will use vents again:
  move them into `game/kit.js` when the second level that needs one is built (the Reef's level 2) (not before: that use will show
  what is shared). The vent, its waking and its drawing go as they are; what it drains (here a dome's water,
  via `sh4Pocket`, `sh4Vault`, `sh4SurfY`) becomes the level's to say.

## Saving

Keys are `GAME.id` + a name (`engine/save.js`): `homebound2-best` (the furthest area reached) and
`homebound2-progress` (powers and world state). Because the id differs, the two games never share a
save, even on the same site.

## The play log

Not copied. HOMEBOUND's `game/telemetry.js` posts anonymous play data to a Google Sheet, and copying it
as is would mix the sequel's data into HOMEBOUND's. When playtesting starts, borrow it with a new
sheet and a new `LOG_URL`, and keep it anonymous by design: no names, no contact details, nothing typed.
`TL()` (in `engine/level.js`) does nothing until a log exists, so the game can report events now.

## Testing

`tests/` holds Playwright scripts that drive the real game in a headless browser; see `tests/README.md`.
- `smoke.js`: plays every area with random and steady input and reports any errors. Run it after any change.
- `landing.js`: checks each section of the landing still works (and that the glides need the chute).
- `stacks.js`: plays the Shallows' level 2 with real key presses: the door and the flicker, the climbs, the
  seesaw solved the intended way (and a glide into the shut gate, and back), the end.
- `conch.js`: plays the Shallows' level 4: the fall in, the air, the watchers, the stone and the vent, the long dark, the conch, her, the grab, the flight, home.
- `crags.js`: plays the Reef's level 1: the way in (his to walk), the tide, the air, the trough and its stone, her sting (the first a beat, a small knock back, it tires her), the drifters, the big fish and the weed, the view of the nest, the nest and its stone, the door, the dark.
- `reach.js`: the reach checker. From a level's own `L.reach` (goals, and states such as a seal shut then
  open), it tries every move from every spot, maps what reaches what, and says which goals each state
  reaches, where the traps are, and the way past a puzzle if there is one. Run it on every new layout
  before it gets art: `node tests/reach.js <level>`.
- `parity.js`: for a change that should alter nothing (a tidy-up of the engine), record before and
  after and compare; identical traces mean the game plays and looks the same, frame for frame. Add
  scenarios as areas and mechanics arrive.

## Publishing

- The repository is **private**. GitHub Pages can't publish from a private repository on a free
  account, so there is no public address yet.
- For playtesters, publish a claude.ai artifact and share its link with the people you choose.
- Make the repository public (Settings → General → Danger Zone) when you're happy for anyone to read
  the code and the brief; Pages can then serve it from `main`.
- Work happens on a branch and is merged when the owner asks.
