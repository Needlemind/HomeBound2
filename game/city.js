// ═══ The Lost City (area 5): the shapes and the play; how it looks: game/city-art.js ═══
// DESIGN.md, The Lost City (the owner's, agreed 2026-12-14): one level in five chapters, up through the makers' city
// out of the sea, wet to dry and dark to light, while she goes the other way. Her powers fail in play, one a chapter,
// in the reverse of the order she gave them (the swing, breath, the sting, the chute, her tentacle's reach); each loss
// a scene the player plays, never a trap, answered by one of his own skills. She darkens from the Wreck's grey to a
// shiny black (JELLY.dark, game/jelly.js), slumping, her light shrinking. No ladders: no new moves.
// Built so far, chapter 1:
//   THE SEA GATE  their gate shut behind them (the Wreck's end), in the dark. The opening, safe: the passage's runes
//                 wake as her light passes; a door she opens (her keys); the lamp-crab in the hall; their lift (the city
//                 climbs for him now); out onto the sea wall's quay and THE VIEW up the great shaft, the garden's light
//                 far above (the goal), a line of his, the old voice: THE END IS NEAR. Then the first gap, a ring over
//                 it: whether he jumps for it or falls, she takes it on her own (as she first did over the causeway's
//                 break) and her grip gives: he drops into the dry dock below (no harm), a checkpoint; she is a step
//                 darker. HIS ANSWER, pushing: two of their blocks stacked under the gap is the way out. On: under a
//                 fallen piece of their city on hands and knees (the crawl, remembered); a block
//                 barring their low duct, pushed out of it; a glide (her chute still works) down to the lower pier;
//                 their lock, opened by her: the end of the chapter (THE DROWNED STREETS next)
// Failure costs ground, never life. No air yet (dry). Chute, sting, keys; the swing taken in the first gap.

const LC_W = 14400, LC_H = 4480;
const LC = newLevel(LC_W, LC_H, {x: 0, y: 0});
LEVEL = LC;
LC.noExit = true;                                                // it ends its own way (through their door, for now)
LC.seed = 83;
LC.sting = true; LC.stingRest = 0.5;                             // (her sting still works here: nothing strikes yet)
LC.pace = {walk: 1.0};
LC.sags = true; LC.darkens = true;                               // she sags, and darkens with each loss (game/jelly.js)
LC.anchors = [];                                                 // no sling: the ring over the first gap is a scene
LC.dust = '#6a6670';

// ── the shapes, west to east (the sea gate's undercroft, at the city's foot) ──
const LC_GATE = {x1: 36};                                        // their gate, shut behind them
const LC_PASS = {x0: 36, x1: 520, floor: 4200, roof: 4140};      // the passage in from it
const LC_HALL = {x0: 520, x1: 640, floor: 4200, roof: 3990};     // the lift's hall
const LC_VENT = {x: 612, w: 24, top: 4076, sock: 570, stone: 488};   // their vent up to the quay (the Shallows' spout, dry), its socket, its stone
const LC_QUAY = {x0: 640, x1: 1380, y: 4100};                    // the sea wall's quay, open to the great shaft
const LC_VIEW = {x: 940};                                        // where the view comes
// the view's spot (engine/vistas.js: its pool of light, motes and the eye that opens; stood still on, the view begins,
// the level's own, LC_VW, not the engine's drift: `lc` marks it)
const LC_VISTA = {x: LC_VIEW.x + 16, y: LC_QUAY.y, face: 1, look: [0, 0], lines: [], lc: 1};
const LC_VISTAS = [LC_VISTA];
const LC_RING = {x: 1442, y: 4042};                              // the ring over the first gap
const LC_DOCK = {x0: 1380, x1: 1920, floor: 4200};               // the dry dock under it (the pit)
const LC_SLAB = {x0: 1500, x1: 1920, y: 4100, h: 12};            // the far quay's deck, over the dock
const LC_SHELF = {x0: 1500, x1: 1700, y: 4180};                  // a shelf in the dock, under the deck
const LC_CRAWL = {x0: 2030, x1: 2150, roof: 4080, top: 3960};  // a fallen piece of their city on the far quay: a crawl under it
const LC_DUCT = {x0: 2200, x1: 2440, y: 4100, roof: 4070};       // their low duct (too low to jump in)
const LC_SLOT = {x0: 2460, x1: 2482, y: 4108};                  // their slot at the terrace's foot: the duct's block drops in
const LC_TERR = {x0: 2482, y: 4024};                              // the terrace (too high to jump to; the block in the slot: a step)
const LC_EDGE = 2600;                                            // the terrace's end: the sea wall's pillar
// the climb (the owner's: "not a lot of verticality for such a tall city"): a switchback up the sea wall's tiers
const LC_PILLAR = {x0: 2600, x1: 2640};                          // closes the terrace's east end; holds up the high ledge
const LC_T2 = {x0: 2150, x1: 2520, y: 3960, h: 30};              // the second tier, back west over the duct (a jump up from the terrace)
const LC_JET = {x: 2526, w: 12, top: 3946};                      // a thin jet of her light on the terrace: lifts a stone (never him) up onto it
const LC_V2 = {x: 2150, w: 24, top: 3816, sock: 2246, stone: 2580};   // the second tier's vent, its socket; its stone lies on the terrace
const LC_T3 = {x0: 2174, x1: 2470, y: 3840, h: 28};              // the third tier, east again (the vent up to it)
const LC_T3W = {x0: 2050, x1: 2150};                             // its west end, a buttress down to the second tier: the vent rises against it (as the first against the quay)
const LC_HIGH = {x0: 2522, x1: 2700, y: 3840, h: 40};            // the high ledge: across a gap only a running jump clears
const LC_ARCH = {x0: 2556, x1: 2652, y: 3760, h: 30};            // an arch over it (the second creature hangs under it)
const LC_BELLS = () => [LC_BELL, LC_BELL2];
const LC_BELL = {x: 2752, w: 30, y0: 3700, top: 3846, y1: 3884}; // their hanging bell in the glide's way, on its chain: sink under it
const LC_BELL2 = {x: 2822, w: 30, y0: 3700, top: 3962, y1: 4000}; // a second, hung low on a long chain: glide over it
const LC_SUMP = {x0: 2640, x1: 2880, y: 4140};                   // under the glide: fallen short, steps back up
const LC_LOW = {x0: 2880, x1: 3040, y: 4000};                    // the lower pier, the lock at its east end
const LC_LOCK = {x: 3000, roof: 3940};                            // their lock: its door
const LC_WATER = {x0: 3040, y: 4030, end: 4040};
// ── chapter 2, THE DROWNED STREETS (DESIGN.md, decided 2026-12-14): east through the lock, one waterline (the sea's,
// inside the city, 4030) with the makers' rooms of air above it. Under the water he walks at half pace, water-jumps
// about 70px (45 carrying) and sinks slowly. West to east: the stair on down; the sunken avenue (fallen columns); the
// court (a long slow sink; an eel); the crossing (breath fails here, the first room of air in sight); ROOM 1; the race
// (the short line along a shelf past two eels; the long line along the street's floor; the egg under room 1); ROOM 2
// (the vent's stone); the sealed hall (too long for one breath; the dome over its vent, half way); ROOM 3; dry stairs
// up; the light-well (a glide); their door; the way on (THE WARREN, to come)
const LS_AVE = {x0: 3490, x1: 3980, floor: 4260};                 // the sunken avenue (its roof: the flood to the ceiling)
const LS_COLS = [[3600, 4205, 30], [3760, 4200, 36]];             // fallen columns across it: water-jumps
const LS_COURT = {x0: 3980, x1: 4200, floor: 4400};              // the sunken court
const LS_CROSS = {x0: 4280, x1: 4440, floor: 4250, fail: 4330};  // the flooded crossing (breath fails past `fail`)
const LS_R1 = {x0: 4560, x1: 4700, floor: 4010, roof: 3940};     // room of air 1 (a checkpoint, after the loss)
const LS_LOW = {x0: 4560, x1: 4950, floor: 4340};                // the street's floor: the long line; the egg at its west end, under room 1
const LS_SHELF = {x0: 4800, x1: 4970, y: 4160};                  // the shelf along it: the short line, past the eels (its west end a slab, LS_LEDGES)
const LS_EGG = {x: 4596, y: 4340};
const LS_EEL = {x0: 4940, x1: 5000, y: 4128};
const LS_LEDGES = [[4690, 4280], [4730, 4220], [4770, LS_SHELF.y], [4744, 4100], [4704, 4050]];   // the egg's room: slabs of the pale stone, one-way (jumped up through)                   // the eels' conduit over the shelf's east end (they hang at its mouth)
const LS_R2 = {x0: 5120, x1: 5260, floor: 3990, roof: 3920};     // room of air 2 (a checkpoint): the vent's stone on its floor
const LS_HALL = {x0: 5300, x1: 5990, floor: 4260, roof: 4120};   // the sealed hall: no air under its roof
const LS_DOME = {x0: 5520, x1: 5600, top: 4040, rim: 4120, mound: 4115, full: 4118};   // the dome over its vent (air you plant), on its mound; its air's surface, full
const LS_R3 = {x0: 6110, x1: 6260, floor: 3990, roof: 3860};     // room of air 3, the last
const LS_LIP = {x0: 6380, x1: 6440, y: 3800};                    // the light-well's near lip, up dry stairs
const LS_FAR = {x0: 6680, x1: 6892, y: 3930};                    // its far ledge (a glide only), their door, the way on
const LS_DOOR = {x: 6790};
const LS_END = 6850;
// ── chapter 3, THE WARREN (DESIGN.md, decided 2026-12-14): on east from their door, dry, one floor (3930) under low
// roofs. The swarm hall: scuttlers out of their heaps as her light passes, one, then two and three from both sides,
// each met by her sting (no rest here: this is her at her strongest), each fleeing. The gallery: the loss (THE STING
// FAILS, at LW_LOSS): a dud lash; she darkens; he turns his back and runs. The run (the chase: they're slower than his
// run, faster than his walk; low rubble hopped at a run, a pit cleared at a run). Their crawl duct (20 high: too small
// for them). Its mouth, over the inner void, and the longest glide of all across it, the city's warm air rising in
// three columns to carry him; the Terraces' first tiers on the far side (THE TERRACES, to come)
const LW_X0 = LS_FAR.x1;                                          // where the warren starts: the far ledge's end
const LW_FLOOR = 3930;                                            // its floor, all the way to the void (the far ledge's)
const LW_PASS = {x0: LW_X0, x1: 7060, roof: 3870};                // the threshold (a checkpoint)
const LW_HALL = {x0: 7060, x1: 8200, roof: 3770};                 // the swarm hall: their heaps along it
const LW_GAL = {x0: 8200, x1: 8760, roof: 3800};                  // the gallery: the loss
const LW_LOSS = 8440;                                             // where her sting fails (and the chase starts: a checkpoint)
const LW_RUN = {x0: 8760, x1: 9720, roof: 3830};                  // the run, flat out to the void's edge (their duct gone: the owner's, 2026-12-15)
const LW_RUBBLE = [[7420, 12, 26], [7760, 10, 30], [8060, 12, 24], [8640, 12, 22], [8880, 14, 26], [9200, 12, 22], [9390, 10, 20]];   // (x, h, w): hopped
const LW_PIT = {x0: 9040, x1: 9082, y: 3964};                     // a gap in the run's floor: cleared at a run (fallen in: a jump out, and they gain)
const LW_MOUTH = {x0: 9720, x1: 9790};                            // its mouth, over the void
const LW_VOID = {x0: 9790, x1: 11480, dark: 4440};                // the inner void (below `dark`: lost in it, back to the mouth)
const LW_THERM = [{x: 10060, w: 160}, {x: 10560, w: 160}, {x: 11040, w: 160}];   // the city's warm air, rising: the glide's lift
const LW_TERR = [[11480, 4400], [11560, 4350], [11640, 4300]];    // the Terraces' first tiers (x0, top), stepping up east: a short glide's caught
// chapter 4, THE TERRACES (game/city-terraces.js; DESIGN.md: decided 2026-12-15): her chute and keys spent on landing;
// on east, under the tiers above (dark) and up to the crown's threshold (light). Obvious glides she can't give; dead
// doors; the long ways round, and hidden ones
const LT_TOP = {x0: LW_TERR[2][0], x1: 11900, y: LW_TERR[2][1]};  // the landing's top tier, to the first edge
const LT_OVER = {x0: 11720, x1: 12040, y: 4226};                  // the tiers above, roofing it (dark under them)
const LT_PIT = {x0: 11900, x1: 12040, floor: 4448};               // under the first edge (the obvious glide, over it to the far quay)
const LT_CAVE = {x0: 11870, x1: 11900, roof: 4428};               // a low hole in its west wall (crawled)...
const LT_HOLLOW = {x0: 11834, x1: 11870, roof: 4416};             // ...to a hollow under the tier: the egg
const LT_EGG = {x: 11850, y: LT_PIT.floor};
const LT_F1 = {x0: 12040, x1: 12320, y: 4368};                    // the far quay (too high from the pit: 80; the block makes a step)
const LT_DOOR = {x: 12320, y: 4308};                              // their door, dead: her keys gone
const LT_WALL = {x0: 12320, x1: 12392, top: 4196};                // the door's wall (its top: the long way over)
const LT_LEDGES = [12190, 12216, 12242, 12268, 12294].map((x, i) => [x, 4334 - i * 30]);   // up its face: thin, jumped up through
const LT_GRATE = {x0: 12268, x1: 12294};                          // a broken grate in the quay, before the door: Down drops through
const LT_DUCT = {x0: 12294, x1: 12420, roof: 4382, floor: 4402};  // ...a crawl under the door...
const LT_EXIT = {x0: 12420, x1: 12446};                           // ...and up through a hole beyond it
// THE UNDERCROFT, beyond the door: two storeys, a loop between them, and their way on shut at both by a wall of two
// more dead doors (LT_DWALL); the way through is under it, by a second grate and the cellar, to the shaft's floor
const LT_B1 = {x0: LT_EXIT.x1, x1: 12760, y: 4368, under: 4400};   // the lower storey (its floor a slab: the cellar under it)
const LT_U1 = {x0: LT_WALL.x1, x1: 12760, y: LT_WALL.top, h: 30};  // the upper (the ledges' way, over the first door's wall)
const LT_U1GAP = {x0: 12560, x1: 12592};                          // a break in it: down to the lower; up again by ledges under it
const LT_LOOP = [[12618, 4322, 22], [12568, 4284, 24], [12560, 4244, 32]];   // (the ledges: x, y, w; the top one in the break's throat)
const LT_DWALL = {x0: 12760, x1: 12832};                          // the wall: a dead door on each storey (LT_D2D, LT_D3D)
const LT_GRATE2 = {x0: 12680, x1: 12706};                         // the second grate, in the lower floor before its door: the cellar
const LT_CELLAR = {x0: 12660, x1: 13100, floor: 4448};            // under the wall, out onto the shaft's floor
const LT_RIM = {x0: LT_DWALL.x1, x1: 13100, y: 4368};             // the shaft's west rim, past the wall (from the columns: a hop back)
const LT_RIMUP = [[13060, 4316, 28], [13026, 4266, 26], [13008, 4212, 26]];   // ledges up its wall to the balcony
const LT_HB = {x0: 13040, x1: 13124, y: 4156, h: 30};             // the balcony over the shaft (the obvious glide, across to the far terrace)
const LT_SHAFT = {x0: 13100, x1: 13332, floor: 4448};             // the shaft's floor
const LT_COLS = [13140, 13204, 13268];                            // broken columns across it: running jumps (40 gaps)
const LT_COL_W = 24;
const LT_GIRDER = {y: 4226, spans: [[13130, 13230], [13258, 13330], [13358, 13440]]};   // an old bridge's girder under the balcony's lip: the view, across
const LT_F2 = {x0: 13332, x1: 13420, y: 4368};                    // the far side's foot
const LT_FT = {x0: 13446, x1: 13660, y: 4316};                    // the far terrace
// THE HANGING TERRACES: the climb to the crown. Below, a sunken court to the crown's foot and its door (dead); over
// it, decks zigzagging up (LT_DECKS): the overlook a dead end over the light, the way on a leap down and up again
const LT_COURT = {x0: LT_FT.x1, x1: 14160, floor: 4400};
const LT_DECKS = [[13470, 13560, 4260], [13560, 13680, 4204], [13680, 13800, 4148], [13800, 13860, 4092],   // up; the overlook
                  [13850, 13930, 4204], [13950, 14040, 4148], [14040, 14140, 4092]];                        // down a leap; up to the crown
const LT_OVERLOOK = 3;                                            // (LT_DECKS' index)
const LT_CROWN = {x0: 14160, x1: LC_W - 8, y: 4060};              // the crown's threshold
const LT_CDOOR = {x: LT_COURT.x1 - 12, y: LT_COURT.floor - 60};   // the crown's door, at its foot (dead)
const LT_SLIP = 14196;                                            // where she slips off
const LT_LIFT = {x: 14318, w: 32, h: 46};                         // the makers' glass lift, set into the back wall (Up: in)
// the water (chapter 2's): the engine's (engine/water.js), its surface drawn only where it's open to air
LC.water = LC_WATER.y; LC.waterX = [LC_WATER.x0, LS_FAR.x0];
LC.surfX = [[LC_WATER.x0, 3400], [LS_CROSS.x1, 4780], [5030, LS_R2.x0], [LS_R2.x1, LS_HALL.x0], [LS_HALL.x1, LS_R3.x0], [LS_LIP.x1, LS_FAR.x0]];
LC.waterLook = {deep: '#02070b', tint: 'rgba(4,22,30,0.42)', surf: ['#7adcd0', '#2a7a78', '#123c40'], front: (cx, cy, x0, x1, wy) => lsWaterFront(cx, cy, x0, x1, wy), over: (cx, cy) => { lsDomeOver(cx, cy); if(lsOn(LEVEL)){ ctx.save(); ctx.translate(-cx, -cy); lsCurrentGlow(LEVEL); ctx.restore(); } }};   // (over the water: the current's tell)
                 // in it, their stair down into deep water (the drowned streets); feet past `end`: the chapter's end

const LC_DOOR = newAlienDoor({x: 440, y: LC_PASS.roof, h: LC_PASS.floor - LC_PASS.roof});
const LC_LOCKDOOR = newAlienDoor({x: LC_LOCK.x, y: LC_LOCK.roof, h: LC_LOW.y - LC_LOCK.roof});
const LC_MK = ['#2a2630', '#3a3640', '#4a4652', '#625e6c', '#7e7a88', '#a29eac'];   // their pale cut stone (makers-art.js)
const LC_B2 = newBlock({x: 1404, y: LC_DOCK.floor - 20, pal: LC_MK});              // the dock floor's block
const LC_B1 = newBlock({x: 1600, y: LC_SHELF.y - 20, pal: LC_MK});                 // the shelf's
const LC_B3 = newBlock({x: 2226, y: LC_DUCT.y - 20, pal: LC_MK});                  // the duct's, barring it: heavy (its pace, lcHeave)
const LT_BLK = newBlock({x: LT_PIT.x0 + 34, y: LT_PIT.floor - 20, pal: LC_MK});       // chapter 4: the pit's block (pushed under the far quay: a step)
const LC_BLOCKS = [LC_B2, LC_B1, LC_B3, LT_BLK];
const LC_STACK = LC_SHELF.x0 - 20;                                // where the dock's block stands under the gap, against the shelf

{ const S = kitSolid;
  S(0, 3880, LC_GATE.x1, LC_H - 3880, 'gate');                                         // their gate
  S(LC_GATE.x1, 3880, LC_PASS.x1 - LC_GATE.x1, LC_PASS.roof - 3880, 'wall');           // the passage's roof
  S(LC_GATE.x1, LC_PASS.floor, LC_QUAY.x0 - LC_GATE.x1, LC_H - LC_PASS.floor, 'floor'); // its floor and the hall's
  S(LC_HALL.x0, 3880, LC_HALL.x1 - LC_HALL.x0, LC_HALL.roof - 3880, 'wall');          // the hall's roof
  S(LC_QUAY.x0, LC_QUAY.y, LC_QUAY.x1 - LC_QUAY.x0, LC_H - LC_QUAY.y, 'quay');        // the quay, the sea wall
  S(LC_DOCK.x0, LC_DOCK.floor, LC_DOCK.x1 - LC_DOCK.x0, LC_H - LC_DOCK.floor, 'floor'); // the dock's floor
  S(LC_SLAB.x0, LC_SLAB.y, LC_SLAB.x1 - LC_SLAB.x0, LC_SLAB.h, 'deck');               // the far quay's deck over it
  S(LC_SLAB.x1 - 20, LC_SLAB.y + LC_SLAB.h, 20, LC_DOCK.floor - LC_SLAB.y - LC_SLAB.h, 'pier');
  S(LC_SHELF.x0, LC_SHELF.y, LC_SHELF.x1 - LC_SHELF.x0, LC_DOCK.floor - LC_SHELF.y, 'shelf');
  S(LC_SLAB.x1, LC_QUAY.y, LC_SLOT.x0 - LC_SLAB.x1, LC_H - LC_QUAY.y, 'quay');         // the far quay, the duct's floor
  S(LC_SLOT.x0, LC_SLOT.y, LC_SLOT.x1 - LC_SLOT.x0, LC_H - LC_SLOT.y, 'quay');          // the slot's floor
  S(LC_TERR.x0, LC_TERR.y, LC_EDGE - LC_TERR.x0, LC_H - LC_TERR.y, 'quay');              // the terrace, out to the edge
  S(LC_CRAWL.x0, LC_CRAWL.top, LC_CRAWL.x1 - LC_CRAWL.x0, LC_CRAWL.roof - LC_CRAWL.top, 'fallen');   // the fallen piece (one of their domes) (a crawl under it)
  S(LC_DUCT.x0, 3960, LC_DUCT.x1 - LC_DUCT.x0, LC_DUCT.roof - 3960, 'wall');           // the duct's roof
  S(LC_PILLAR.x0, LC_HIGH.y + LC_HIGH.h, LC_PILLAR.x1 - LC_PILLAR.x0, LC_H - LC_HIGH.y - LC_HIGH.h, 'wall');   // the sea wall's pillar
  S(LC_T2.x0, LC_T2.y, LC_T2.x1 - LC_T2.x0, LC_T2.h, 'quay');                         // the second tier
  S(LC_T3.x0, LC_T3.y, LC_T3.x1 - LC_T3.x0, LC_T3.h, 'quay');                         // the third
  S(LC_T3W.x0 - 20, 3700, 20, LC_T2.y - 3700, 'wall');                                // the sea wall's buttress behind it (no glide back west)
  S(LC_T3W.x0, LC_T3.y, LC_T3W.x1 - LC_T3W.x0, LC_T2.y - LC_T3.y, 'quay');           // its west end, down to the second tier
  S(LC_HIGH.x0, LC_HIGH.y, LC_HIGH.x1 - LC_HIGH.x0, LC_HIGH.h, 'quay');               // the high ledge
  S(LC_ARCH.x0, LC_ARCH.y, LC_ARCH.x1 - LC_ARCH.x0, LC_ARCH.h, 'wall');               // the arch's lintel over it
  for(const B of [LC_BELL, LC_BELL2]) S(B.x, B.top, B.w, B.y1 - B.top, 'bell');       // their bells, hanging (drawn by hand; their chains are art)
  S(LC_SUMP.x0, LC_SUMP.y, LC_SUMP.x1 - LC_SUMP.x0, LC_H - LC_SUMP.y, 'floor');        // the sump under the glide
  S(LC_SUMP.x1 - 80, 4085, 80, LC_SUMP.y - 4085, 'step'); S(LC_SUMP.x1 - 40, 4042, 40, 4085 - 4042, 'step');   // its steps up to the pier
  S(LC_LOW.x0, LC_LOW.y, LC_LOW.x1 - LC_LOW.x0, LC_H - LC_LOW.y, 'quay');             // the lower pier
  for(const [x, y] of [[3040, LC_LOW.y + 20], [3070, LC_LOW.y + 40], [3100, LC_LOW.y + 60], [3130, LC_LOW.y + 80]]) S(x, y, 30, LC_H - y, 'step');   // the stair down into the water
  S(3160, LC_LOW.y + 100, 3400 - 3160, LC_H - LC_LOW.y - 100, 'floor');                                  // the stair's foot, deep under the lock's water
  S(LC_LOCK.x - 10, 3760, 3400 - LC_LOCK.x + 10, LC_LOCK.roof - 3760, 'wall');          // the lock's roof
  // ── chapter 2 ──
  for(const [x, y] of [[3400, 4140], [3430, 4180], [3460, 4220]]) S(x, y, 30, LC_H - y, 'step');   // the stair on down
  S(3400, 3760, LS_AVE.x1 - 3400, 4044 - 3760, 'wall');                                // the avenue's roof (flooded to it)
  S(LS_AVE.x0, LS_AVE.floor, LS_AVE.x1 - LS_AVE.x0, LC_H - LS_AVE.floor, 'floor');
  for(const [x, y, w] of LS_COLS) S(x, y, w, LS_AVE.floor - y, 'fallen');
  S(LS_COURT.x0, LS_COURT.floor, LS_COURT.x1 - LS_COURT.x0, LC_H - LS_COURT.floor, 'floor');
  S(LS_AVE.x1, 3760, LS_CROSS.x1 - LS_AVE.x1, 4044 - 3760, 'wall');                       // the court's and the crossing's roof
  S(4200, 4350, 40, LC_H - 4350, 'step'); S(4240, 4300, 40, LC_H - 4300, 'step');       // up out of the court
  S(LS_CROSS.x0, LS_CROSS.floor, LS_CROSS.x1 - LS_CROSS.x0, LC_H - LS_CROSS.floor, 'floor');
  for(const [x, y] of [[4440, 4200], [4470, 4150], [4500, 4100], [4530, 4050]]) S(x, y, 30, LC_H - y, 'step');   // up into room 1
  S(LS_CROSS.x1, 3760, 4780 - LS_CROSS.x1, LS_R1.roof - 3760, 'wall');                   // room 1's roof
  S(LS_R1.x0, LS_R1.floor, LS_R1.x1 - LS_R1.x0, 4100 - LS_R1.floor, 'quay');             // its floor (the egg's room under it)
  S(LS_LOW.x0, LS_LOW.floor, LS_LOW.x1 - LS_LOW.x0, LC_H - LS_LOW.floor, 'floor');        // the street's floor
  S(LS_SHELF.x0, LS_SHELF.y, LS_SHELF.x1 - LS_SHELF.x0, 12, 'deck');                     // the shelf along it
  for(const [x, y] of LS_LEDGES) plat(x, y, 30);                                         // ledges (jumped up through) from the floor to the shelf, and from
                                                                                         //  the shelf back up into room 1 (the egg's way back)
  S(LS_EEL.x0, 4044, LS_EEL.x1 - LS_EEL.x0, LS_EEL.y - 4044, 'wall');                    // the eels' conduit, hung from the street's roof
  S(4780, 3760, 5030 - 4780, 4044 - 3760, 'wall');                                       // the street's roof
  for(const [x, y, w] of [[4950, 4285, 25], [4975, 4228, 25], [5000, 4170, 30], [5030, 4110, 30], [5060, 4060, 30], [5090, 4020, 30]]) S(x, y, w, LC_H - y, 'step');   // up to room 2
  S(LS_R2.x0, LS_R2.floor, LS_R2.x1 - LS_R2.x0, LC_H - LS_R2.floor, 'quay');             // room 2's floor
  S(5030, 3760, LS_HALL.x0 - 5030, LS_R2.roof - 3760, 'wall');                           // its roof
  S(LS_R2.x1, LS_HALL.floor, LS_FAR.x0 - LS_R2.x1, LC_H - LS_HALL.floor, 'floor');   // the hall's floor (on under room 3 and the well)
  S(LS_HALL.x0, 3760, LS_DOME.x0 - LS_HALL.x0, LS_HALL.roof - 3760, 'wall');             // the hall's roof, the dome in it
  S(LS_DOME.x0, 3760, LS_DOME.x1 - LS_DOME.x0, LS_DOME.top - 3760, 'wall');
  S(LS_DOME.x1, 3760, LS_HALL.x1 - LS_DOME.x1, LS_HALL.roof - 3760, 'wall');
  for(const [x, y, w] of [[LS_DOME.x0 - 30, 4225, 15], [LS_DOME.x0 - 15, 4190, 15], [LS_DOME.x0, 4152, 12], [LS_DOME.x0 + 12, LS_DOME.mound, LS_DOME.x1 - LS_DOME.x0 - 24], [LS_DOME.x1 - 12, 4152, 12], [LS_DOME.x1, 4190, 15], [LS_DOME.x1 + 15, 4225, 15]])
    S(x, y, w, LS_HALL.floor - y, 'step');                                               // the dome's mound (steps low enough to carry up; its top up in the dome)
  for(const [x, y] of [[5960, 4210], [5990, 4160], [6020, 4110], [6050, 4060], [6080, 4020]]) S(x, y, 30, LS_HALL.floor - y, 'step');   // up into room 3
  S(LS_R3.x0, LS_R3.floor, LS_R3.x1 - LS_R3.x0, 4070 - LS_R3.floor, 'quay');             // room 3's floor (the hall goes on under it)
  S(LS_HALL.x1, 3640, LS_R3.x1 - LS_HALL.x1, LS_R3.roof - 3640, 'wall');                 // its roof
  for(const [x, y] of [[6260, 3950], [6290, 3910], [6320, 3870], [6350, 3830]]) S(x, y, 30, 4070 - y, 'step');   // dry stairs up
  S(LS_LIP.x0, LS_LIP.y, LS_LIP.x1 - LS_LIP.x0, 4070 - LS_LIP.y, 'quay');               // the well's near lip
  S(LS_R3.x1, 3640, LS_LIP.x1 - LS_R3.x1, 3740 - 3640, 'wall');                          // the roof over the stairs
  S(LS_FAR.x0, LS_FAR.y, LS_FAR.x1 - LS_FAR.x0, LC_H - LS_FAR.y, 'quay');               // the far ledge, solid to the bottom (no dry pocket under it: the water stops at its face)
  S(LS_FAR.x0 + 60, 3640, LS_FAR.x1 - LS_FAR.x0 - 60, 3870 - 3640, 'wall');               // over their door and the way on
  // chapter 3, THE WARREN: its floor (the pit in it), its roofs, low rubble, the void, the Terraces' tiers
  S(LW_X0, LW_FLOOR, LW_PIT.x0 - LW_X0, LC_H - LW_FLOOR, 'floor');
  S(LW_PIT.x0, LW_PIT.y, LW_PIT.x1 - LW_PIT.x0, LC_H - LW_PIT.y, 'floor');
  S(LW_PIT.x1, LW_FLOOR, LW_MOUTH.x1 - LW_PIT.x1, LC_H - LW_FLOOR, 'floor');
  for(const R of [LW_PASS, LW_HALL, LW_GAL, LW_RUN]) S(R.x0, 3640, R.x1 - R.x0, R.roof - 3640, 'wall');
  for(const [x, h, w] of LW_RUBBLE) S(x, LW_FLOOR - h, w, h, 'fallen');
  LW_TERR.forEach(([x, y], i) => S(x, y, (i < 2 ? LW_TERR[i + 1][0] : LT_TOP.x1) - x, LC_H - y, 'quay'));   // (each to the next's foot: the top tier's own, cut, below)
  // chapter 4, THE TERRACES
  S(LT_OVER.x0, 3640, LT_OVER.x1 - LT_OVER.x0, LT_OVER.y - 3640, 'wall');                 // the tiers above
  S(LT_PIT.x0, LT_PIT.floor, LT_PIT.x1 - LT_PIT.x0, LC_H - LT_PIT.floor, 'floor');        // the pit
  LC.solids = LC.solids.filter(c => !(c.y === LW_TERR[2][1] && c.x === LW_TERR[2][0]));   // (the top tier: cut for the hollow)
  S(LT_TOP.x0, LT_TOP.y, LT_TOP.x1 - LT_TOP.x0, LT_HOLLOW.roof - LT_TOP.y, 'quay');
  S(LT_TOP.x0, LT_HOLLOW.roof, LT_HOLLOW.x0 - LT_TOP.x0, LC_H - LT_HOLLOW.roof, 'quay');
  S(LT_HOLLOW.x1, LT_HOLLOW.roof, LT_TOP.x1 - LT_HOLLOW.x1, LT_CAVE.roof - LT_HOLLOW.roof, 'quay');
  S(LT_HOLLOW.x0, LT_PIT.floor, LT_TOP.x1 - LT_HOLLOW.x0, LC_H - LT_PIT.floor, 'floor');
  S(LT_F1.x0, LT_F1.y, LT_GRATE.x0 - LT_F1.x0, LC_H - LT_F1.y, 'quay');                  // the far quay, to the grate
  S(LT_GRATE.x0, LT_DUCT.floor, LT_EXIT.x1 - LT_GRATE.x0, LC_H - LT_DUCT.floor, 'floor'); // under the grate and the duct
  S(LT_GRATE.x1, LT_F1.y, LT_EXIT.x0 - LT_GRATE.x1, LT_DUCT.roof - LT_F1.y, 'quay');      // over the duct (the door stands on it)
  S(LT_WALL.x0, LT_WALL.top, LT_WALL.x1 - LT_WALL.x0, LT_DOOR.y - LT_WALL.top, 'wall');   // the door's wall, over the door
  S(LT_WALL.x0 + 12, LT_DOOR.y, LT_WALL.x1 - LT_WALL.x0 - 12, LT_F1.y - LT_DOOR.y, 'wall');
  S(LT_EXIT.x1, LT_B1.y, LT_GRATE2.x0 - LT_EXIT.x1, LT_B1.under - LT_B1.y, 'quay');     // the lower storey's floor, to the second grate
  S(LT_GRATE2.x1, LT_B1.y, LT_B1.x1 - LT_GRATE2.x1, LT_B1.under - LT_B1.y, 'quay');
  S(LT_EXIT.x1, LT_B1.under, LT_CELLAR.x0 - LT_EXIT.x1, LC_H - LT_B1.under, 'quay');       // (solid under it, west of the cellar)
  S(LT_CELLAR.x0, LT_CELLAR.floor, LT_SHAFT.x0 - LT_CELLAR.x0, LC_H - LT_CELLAR.floor, 'floor');
  S(LT_U1.x0, LT_U1.y, LT_U1GAP.x0 - LT_U1.x0, LT_U1.h, 'deck');                         // the upper storey (broken: LT_U1GAP)
  S(LT_U1GAP.x1, LT_U1.y, LT_U1.x1 - LT_U1GAP.x1, LT_U1.h, 'deck');
  S(LT_U1.x0, 3640, LT_DWALL.x0 - LT_U1.x0, 4060 - 3640, 'wall');                        // (the tiers above that)
  S(LT_DWALL.x0 + 12, 3640, LT_DWALL.x1 - LT_DWALL.x0 - 12, LT_B1.under - 3640, 'wall');  // the wall of dead doors (the cellar under it)
  S(LT_DWALL.x0, 3640, 12, LT_U1.y - 60 - 3640, 'wall');
  S(LT_DWALL.x0, LT_U1.y, 12, LT_B1.y - 60 - LT_U1.y, 'wall');
  S(LT_DWALL.x0, LT_B1.y, 12, LT_B1.under - LT_B1.y, 'wall');
  S(LT_RIM.x0, LT_RIM.y, LT_RIM.x1 - LT_RIM.x0, LT_B1.under - LT_RIM.y, 'quay');          // the shaft's rim (the cellar under it)
  S(LT_HB.x0, LT_HB.y, LT_HB.x1 - LT_HB.x0, LT_HB.h, 'deck');                            // the balcony
  S(LT_SHAFT.x0, LT_SHAFT.floor, LT_SHAFT.x1 - LT_SHAFT.x0, LC_H - LT_SHAFT.floor, 'floor');
  for(const x of LT_COLS) S(x, LT_RIM.y, LT_COL_W, LT_SHAFT.floor - LT_RIM.y, 'pier');
  for(const x of [...LT_COLS, LT_F2.x0]) S(x - 14, LT_SHAFT.floor - 40, 14, 40, 'fallen');   // (a miss: a fallen block at each one's foot, the step back up)
  for(const [x0, x1] of LT_GIRDER.spans) S(x0, LT_GIRDER.y, x1 - x0, 6, 'girder');
  S(LT_F2.x0, LT_F2.y, LT_F2.x1 - LT_F2.x0, LC_H - LT_F2.y, 'quay');
  S(LT_F2.x1, LT_F2.y - 26, LT_FT.x0 - LT_F2.x1, LC_H - LT_F2.y + 26, 'quay');
  S(LT_FT.x0, LT_FT.y, LT_FT.x1 - LT_FT.x0, LC_H - LT_FT.y, 'quay');
  S(LT_COURT.x0, LT_COURT.floor, LT_COURT.x1 - LT_COURT.x0, LC_H - LT_COURT.floor, 'floor');   // the sunken court
  S(LT_COURT.x0, LT_COURT.floor - 44, 16, 44, 'fallen');                                 // (its step back up)
  for(const [x0, x1, y] of LT_DECKS) S(x0, y, x1 - x0, 12, 'deck');                       // the hanging terraces
  S(LT_CROWN.x0, LT_CROWN.y, LT_CROWN.x1 - LT_CROWN.x0, LC_H - LT_CROWN.y, 'quay');
  S(LC_W - 8, 3640, 8, LC_H - 3640, 'wall'); }                                          // the level's east end
const LT_DOORD = newAlienDoor({x: LT_DOOR.x, y: LT_DOOR.y, h: LT_F1.y - LT_DOOR.y, near: 26});   // chapter 4's dead doors (her keys gone:
const LT_D2D = newAlienDoor({x: LT_DWALL.x0, y: LT_B1.y - 60, h: 60, near: 26});              //  city-terraces.js, never updateAlienDoor)
const LT_D3D = newAlienDoor({x: LT_DWALL.x0, y: LT_U1.y - 60, h: 60, near: 26});
const LT_CDOORD = newAlienDoor({x: LT_CDOOR.x, y: LT_CDOOR.y, h: 60, near: 26});
const LT_DEAD = [LT_DOORD, LT_D2D, LT_D3D, LT_CDOORD];
LC.solids.push(LC_DOOR, LC_LOCKDOOR, ...LT_DEAD, ...LC_BLOCKS);
for(const [x, y] of LT_LEDGES) plat(x, y, 22);                                               // chapter 4: the ledges up the door's wall
plat(LT_GRATE.x0, LT_F1.y, LT_GRATE.x1 - LT_GRATE.x0);                                        //  and the broken grate (Down: through);
plat(LT_GRATE2.x0, LT_B1.y, LT_GRATE2.x1 - LT_GRATE2.x0);                                    //  the second; the ledges under the break
for(const [x, y, w] of [...LT_LOOP, ...LT_RIMUP]) plat(x, y, w);                             //  and up the rim's wall
// their vent (the kit's, as the Shallows' spouts: a stone carried to its socket, the seam of light lit, and it blows):
// dry here, a column of her light and the air it stirs, up to the quay
const LC_SOCK = newSocket({x: LC_VENT.sock, y: LC_HALL.floor});
const LC_VENT_S = newSpout({x: LC_VENT.x, w: LC_VENT.w, base: LC_HALL.floor, top: LC_VENT.top, out: 1, dry: true, on: () => socketOn(LC_CARRY, LC_SOCK)});
// the climb's vent: its socket up on the second tier, its stone down on the terrace; carrying, he can't jump up, so the
// stone goes up the thin jet beside the tier (the Shallows' rule: it lifts a stone, never him) and he follows
const LC_SOCK2 = newSocket({x: LC_V2.sock, y: LC_T2.y});
const LC_V2_S = newSpout({x: LC_V2.x, w: LC_V2.w, base: LC_T2.y, top: LC_V2.top, out: 1, dry: true, on: () => socketOn(LC_CARRY, LC_SOCK2)});
const LC_JET_S = newSpout({x: LC_JET.x, w: LC_JET.w, base: LC_TERR.y, top: LC_JET.top, out: -1, dry: true, stonesOnly: true, on: () => true});
const LC_CARRY = {stones: [newCarryStone({x: LC_VENT.stone, y: LC_PASS.floor}), newCarryStone({x: LC_V2.stone, y: LC_TERR.y})], sockets: [LC_SOCK, LC_SOCK2],
  spouts: [LC_VENT_S, LC_V2_S, LC_JET_S], lost: s => s === LC_CARRY.stones[1] && s.y + 9 > LC_TERR.y + 12};   // (the climb's off the tiers: back to the terrace)
function lcSeatIn(i, k){ const s = LC_CARRY.stones[i]; k.stone = s; s.socket = k; s.held = false; s.x = k.x - 4; s.y = k.y - 9; if(P.carry === s) P.carry = null; }
function lcSeat(){ lcSeatIn(0, LC_SOCK); }
function lcSeat2(){ lcSeatIn(1, LC_SOCK2); }
LC.colliders = [...LC.solids, ...LC.plats];
LC.spawn = {x: 54, y: LC_PASS.floor - 22};

// the checkpoints (saved, as in the Wreck: quitting mid-level resumes there). Each loss's checkpoint is straight after
// it (DESIGN.md, rule 3: no fall ever makes the player watch her fail twice); what she has lost goes with it
const LC_CP = [
  {x: 54, y: LC_PASS.floor, name: 'the gate', lost: 0},
  {x: 1440, y: LC_DOCK.floor, name: 'the dock', lost: 1},
  {x: 3050, y: LC_LOW.y + 20, name: 'the drowned stair', lost: 1},                     // chapter 2 (game/city-streets.js)
  {x: LS_R1.x0 + 40, y: LS_R1.floor, name: 'the first room', lost: 2},
  {x: LS_R2.x0 + 30, y: LS_R2.floor, name: 'the second room', lost: 2},
  {x: LS_R3.x0 + 30, y: LS_R3.floor, name: 'the last room', lost: 2},
  {x: LW_X0 + 30, y: LW_FLOOR, name: 'the warren', lost: 2},                           // chapter 3 (game/city-warren.js)
  {x: LW_LOSS + 6, y: LW_FLOOR, name: 'the loss', lost: 3},
  {x: LT_TOP.x0 + 60, y: LT_TOP.y, name: 'the terraces', lost: 5},                       // chapter 4 (game/city-terraces.js)
  {x: LT_F1.x0 + 150, y: LT_F1.y, name: 'the dead door', lost: 5},
  {x: LT_FT.x0 + 40, y: LT_FT.y, name: 'the far terrace', lost: 5},
];
const LC_CP_DOCK = 1, LC_CP_STAIR = 2, LC_CP_R1 = 3, LC_CP_R2 = 4, LC_CP_R3 = 5, LC_CP_WARREN = 6, LC_CP_LOSS = 7, LC_CP_TERR = 8, LC_CP_DEAD = 9, LC_CP_FAR = 10;
LC.testStarts = LC_CP.map((c, i) => (i >= LC_CP_TERR ? 'THE TERRACES: ' : i >= LC_CP_WARREN ? 'THE WARREN: ' : i >= LC_CP_STAIR ? 'DROWNED STREETS: ' : 'SEA GATE: ') + c.name.toUpperCase());

// the scenes, in frames
const LC_IN = {fade: 90, boom: 24, card: [60, 260]};
const LC_VW = {up: 480, stay: 330, back: 170, rise: 5250, world: 1050, line: 60, voice: 200};   // the view: up the shaft (rise: five times what the
                                                                                 //  world's camera can; past `world` only the shaft moves) and back; its lines
const LC_LOSS = {shot: 9, pull: 10, draw: 16, hold: 20, hang: 84, slip: 14, stun: 64, look: [26, 58]};
const LC_FIN = {fade: [10, 70], card: [40, 230], end: 250};
const LC_CARD = 200;
const LC_LINES = {view: 'HOW IS THIS EVEN POSSIBLE?', voice: 'THE END IS NEAR'};   // (the owner's)

LC.hints = [];
LC.guideWait = 420;

const lcFeet = () => P.y + P.h;
const LC_TEST_SAVE = {cp: 0};
function lcSaved(){ if(testRun) return LC_TEST_SAVE; const X = loadProgress().extra; return X.city || (X.city = {cp: 0}); }

const PLAY_LC = {
  start(L){
    if(arrivedFresh){ arrivedFresh = false; lcSaved().cp = 0; saveProgress(); }    // (played on into from the Wreck: from the start)
    if(testRun && testStart !== null){ LC_TEST_SAVE.cp = testStart; testStart = null; }
    L.t = 0; L.cp = Math.min(lcSaved().cp || 0, LC_CP.length - 1);
    L.view = null; L.viewed = L.cp > 0; L.loss = null; L.fin = null; L.glow = null; L.noChute = false; L.steps = {d: 6}; L.shake = 0;
    L.wake = L.cp > 0 ? LC_W : 0; carryReset(LC_CARRY); LC_VENT_S.k = 0; LC_V2_S.k = 0; LC_JET_S.k = 1; if(L.cp > 0){ lcSeat(); LC_VENT_S.k = 1; }
    L.card = L.cp === 0 ? {t0: LC_IN.card[0], b: 'THE SEA GATE'} : {t0: 40, b: 'THE SEA GATE'};
    alienDoorReset(LC_DOOR); alienDoorReset(LC_LOCKDOOR); blocksReset(LC_BLOCKS);
    JELLY.grey = false; JELLY.away = false; JELLY.dim = 0; JELLY.sting = 0; JELLY.bleach = 2; JELLY.sag = true;
    JELLY.dark = LC_CP[L.cp].lost;
    SND.lostCity(LC_CP[L.cp].lost, 0.25 + 0.15 * LC_CP[L.cp].lost, L.cp > 0);                // (the city's own theme: from the passage's runes on)
    SND.setSong(L.cp > 0 ? 'city' : 'grey');                                                    // (in the black behind their gate: still the grey theme)
    lcCrabReset(L); lcArtReset(L);
    SPAWN = {x: LC_CP[L.cp].x, y: LC_CP[L.cp].y - STAND_H}; P.x = SPAWN.x; P.y = SPAWN.y;
    lsStart(L);                                                                               // chapter 2's (game/city-streets.js)
    lwStart(L);                                                                               // chapter 3's (game/city-warren.js)
    ltStart(L);                                                                               // chapter 4's (game/city-terraces.js)
    lcLifeReset(L);                                                                           // (after he's placed: the watchers wait where he is)
  },
  hideHUD: () => true,
  hold(){ const L = LEVEL; return !!L.view || (!!L.loss && L.loss.ph !== 'down') || !!L.fin || stingHolds() || lsHolds(L) || lwHolds(L) || ltHolds(L); },
  camY(){ return P.y - VH * 0.58; },
  restart(){ lcToCheckpoint(LEVEL); return true; },
  downTaken: () => carryTakesDown(LC_CARRY),
  speed: () => spoutSlows([LC_VENT_S, LC_V2_S]) * lsSpeed(LEVEL) * lwSpeed(LEVEL),
  wind: () => lsWind(LEVEL),
  camera(){ const L = LEVEL; if(L.shake > 0){ L.shake--; camY += Math.round((Math.random() * 2 - 1) * 2 * L.shake / 16); } },   // (the gate's boom)
  tick(){
    const L = LEVEL; L.t++;
    if(L.t === LC_IN.boom && L.cp === 0) lcBoom(L);
    if(L.view) lcViewTick(L);
    if(L.loss) lcLossTick(L);
    if(L.loss && L.loss.ph === 'stun'){ const want = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.58)); camY += (want - camY) * 0.08; }   // (held, crouched: the view settles on him)
    if(L.fin) lcFinTick(L);
    lsTick(L); lwTick(L); ltTick(L);
    if(L.glow) L.glow.t++;
    lcCrabTick(L); lcLifeTick(L);
    stingBeatTick();
    L.wake = Math.max(L.wake, P.x + 70);                          // the runes waking as her light passes
    if(!SND.state.LCM.city && P.x > 150 && !L.reachOn) SND.lostCity(SND.state.LCM.lost, null, 1);   // and with them the city's theme (at a bar line)
    lcArtTick(L);
  },
  update(){
    const L = LEVEL;
    kitSteps(L.steps, false, {v: 0.85, wet: 0.3, echo: 22, echoV: 0.25});
    if(!L.reachOn){ updateAlienDoor(LC_DOOR); updateAlienDoor(LC_LOCKDOOR); }
    updateCarry(LC_CARRY);
    updateSpout(LC_VENT_S); updateSpout(LC_V2_S); updateSpout(LC_JET_S);
    LC_B3.push = lcHeave(L);
    updateBlocks(LC_BLOCKS, {lost: lcBlockLost, lean: b => b === LC_B3 ? Math.round(40 - (40 - BLOCK_LEAN) * lcGive()) : BLOCK_LEAN, onLand: b => { if(b === LC_B1 && Math.abs(b.y + b.h - LC_DOCK.floor) < 1) b.sink = 1; }});
    if(!L.glow && !L.reachOn && !LC_B3.fall && lcB3Seated()){ LC_B3.y = LC_SLOT.y - LC_B3.h; lcGlowStart(L); }   // in its slot (settled to it: the kit's
                                                                                                                  //  fall can stop half a pixel short)
    // the view: its spot on the quay (the engine's marks); stood still on, the eye opens and the view begins. Its tall
    // picture is painted a little each frame as he comes up onto the quay, and dropped when it's done with
    if(L.reachOn){ lwUpdate(L); return; }                       // (chapter 3's reach rule: lost in the void, back on its mouth)
    if(!L.viewed && VIS.cur && VIS.cur.lc){ VIS.cur = null; VIS.k = 0; L.viewed = true; lcViewStart(L); }
    { const vs = VIS.spots.find(s => s.lc); if(vs) vs.seen = L.viewed; }
    if(!L.viewed && L.cp < LC_CP_DOCK && P.x > LC_QUAY.x0 - 90 && lcFeet() <= LC_QUAY.y + 2) lcTallWork(3);
    if((L.viewed || L.cp >= LC_CP_DOCK) && !L.view && (LC_ART.tall || lcTallJob)) lcTallFree();
    // the first gap: off the quay's end over it, jumping or falling, she takes the ring
    if(!L.loss && L.cp < LC_CP_DOCK && !P.grnd && P.x + 5 > LC_QUAY.x1 - 6 && P.x < LC_SLAB.x0 && lcFeet() < LC_QUAY.y + 30) lcLossStart(L);
    // the gloams, dropping from their roofs (city-life.js)
    lcGloamsUpdate(L);
    // chapter 2: down their stair into the deep water (game/city-streets.js)
    lsUpdate(L);
    // chapter 3: through their door, the warren (game/city-warren.js)
    lwUpdate(L);
  },
  guideNext: () => lcGuide(LEVEL),
  guideProgress: () => lcProgress(LEVEL),
  drawBackground: (cx, cy) => drawLCBack(LEVEL, cx, cy),
  drawTerrain: (cx, cy, vh) => drawLCTerrain(LEVEL, cx, cy, vh),
  drawWorld(){ drawLCWorld(LEVEL); },
  drawWorldFront(){ drawLCFront(LEVEL); },
  drawLight(cx, cy){ drawLCLight(LEVEL, cx, cy); },
  drawGlow(cx, cy){ drawLCGlow(LEVEL, cx, cy); },
  drawCaption(){ drawLCCaption(LEVEL); },
  drawOverlay(){ drawLCOverlay(LEVEL); },
  endDelay: () => 20,
};
LC.play = PLAY_LC;

// back to the last checkpoint (Restart Level; a resumed city)
function lcToCheckpoint(L){
  const C = LC_CP[L.cp]; P.x = C.x; P.y = C.y - STAND_H; P.vx = 0; P.vy = 0; P.grnd = true; P.dir = 1; P.sling = null; P.shot = null;
  P.chute = false; P.fold = 0; P.leaveB = C.y; P.apexY = P.y; if(P.crouch) setCrouch(false);
  L.loss = null; L.noChute = false; L.view = null; L.fin = null;
  { const two = (!!LC_SOCK2.stone && P.carry !== LC_CARRY.stones[1]) || L.cp >= LC_CP_STAIR; carryReset(LC_CARRY); if(L.cp > 0) lcSeat(); if(two) lcSeat2(); }   // (the vents' stones: home, or seated past them)
  lsReset(L); lwReset(L);
  lcLifeReset(L, true);                                                                    // (stung gloams stay gone; the watchers wait where he is)
  camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.58));
}

// the gate's last boom behind them (the deep one, heard once, never seen again)
function lcBoom(L){ SND.sfx('stomp', 0.35, -0.8, 1); SND.sfx('grind', 0.4, -0.8, 0.6, 0.6); L.shake = 16; }

// ── THE VIEW: out on the quay, the camera goes up the great shaft, tier on tier of their city rising into the dark,
// to the garden's light far above (where they're going), and back. A line of his; the old voice. A key cuts it short ──
function lcViewStart(L){ lcTallWork(1e9); L.view = {t: 0, y0: camY, vy: camY, out: -1}; P.vx = 0; P.runT = 0; SND.sfx('hum', 0.5, 0, 0.35); }
function lcViewEnd(L){ camY = L.view.y0; L.view = null; lcTallFree(); }
function lcViewTick(L){
  const V = L.view, t = ++V.t, T = LC_VW, top = V.y0 - T.rise, wtop = Math.max(0, V.y0 - T.world);
  const at = vy => { V.vy = vy; camY = Math.max(wtop, vy); };                           // (vy: where the view's camera is; the world's stops at wtop)
  if(t > 40 && V.out < 0 && visMoveKey()) V.out = t;                                     // (a key: cut it short)
  if(V.out >= 0 && t < V.out + 50){ at(V.cut + (V.y0 - V.cut) * ease((t - V.out) / 50)); if(t === V.out + 49) lcViewEnd(L); return; }
  if(t <= T.up) at(V.y0 + (top - V.y0) * ease(t / T.up));
  else if(t <= T.up + T.stay) at(top);
  else if(t <= T.up + T.stay + T.back) at(top + (V.y0 - top) * ease((t - T.up - T.stay) / T.back));
  else { lcViewEnd(L); return; }
  V.cut = V.vy;
  if(t === T.up + T.voice - 20) SND.sfx('hum', 0.4, 0, 0.4);
}
const lcViewLine = L => { const V = L.view; if(!V || V.out >= 0) return null; const t = V.t - LC_VW.up, T = LC_VW;
  if(t >= T.line && t < T.voice - 10) return {text: LC_LINES.view, a: Math.min(1, (t - T.line) / 20, (T.voice - 10 - t) / 20)};
  if(t >= T.voice && t < T.stay) return {text: LC_LINES.voice, old: true, a: Math.min(1, (t - T.voice) / 30, (T.stay - t) / 30)};
  return null; };

// ── THE SWING FAILS: the first gap. She takes the ring on her own, as she first did over the causeway's break in the
// Wreck: the shot, the stick, the draw in under the ring and back, the stretch held a beat too long, trembling; then
// her grip gives, the tentacle slides off the ring and whips back limp, no ping. He drops into the dock (no chute: she
// has nothing left to open with), lands crouched, a beat, and turns to look at her: a step darker, slumped. A checkpoint ──
function lcLossStart(L){ L.loss = {ph: 'shot', k: 0, t: 0, x0: P.x, y0: P.y, vx: P.vx, vy: P.vy}; P.runT = 0; P.chute = false; P.fold = 0;
  SND.sfx('flick', 1.2, kitPan(LC_RING.x), 0.7); }
const lcPt = () => ({x: P.x + 5, y: P.y + 6});
function lcLossTick(L){
  const Q = L.loss, T = LC_LOSS, R = LC_RING; Q.t++; Q.k++;
  const under = {x: R.x - 5, y: R.y + 28 - 6}, back = {x: under.x - 10, y: under.y + 8};
  if(Q.ph === 'shot'){ P.x += Q.vx * 0.5; P.y += Math.min(1, Q.vy) * 0.5;                   // a few frames in flight; he drifts on
    if(Q.k >= T.shot){ Q.ph = 'pull'; Q.k = 0; Q.from = {x: P.x, y: P.y}; SND.sfx('snap', 1.1, kitPan(R.x), 0.6); } }
  else if(Q.ph === 'pull'){ const u = ease(Q.k / T.pull); P.x = Q.from.x + (under.x - Q.from.x) * u; P.y = Q.from.y + (under.y - Q.from.y) * u;
    if(Q.k >= T.pull){ Q.ph = 'draw'; Q.k = 0; SND.sfx('creak', 1.6, kitPan(R.x), 0.5); } }
  else if(Q.ph === 'draw'){ const u = ease(Q.k / T.draw); P.x = under.x + (back.x - under.x) * u; P.y = under.y + (back.y - under.y) * u;
    if(Q.k >= T.draw){ Q.ph = 'hold'; Q.k = 0; } }
  else if(Q.ph === 'hold'){ P.x = back.x + ((Q.k >> 1) & 1) * 0.5; P.y = back.y;                // the stretch held, trembling: a beat too long
    if(Q.k % 6 === 0) SND.sfx('creak', 1.9 - Q.k * 0.01, kitPan(R.x), 0.3);
    if(Q.k >= T.hold){ Q.ph = 'hang'; Q.k = 0; } }
  else if(Q.ph === 'hang'){ const k = Q.k, sw = Math.cos(k * 0.11) * Math.exp(-k / 34);           // he swings back in under it and hangs
    P.x = under.x + (back.x - under.x) * sw + Math.sin(k * 0.07) * 0.6; P.y = under.y + (back.y - under.y) * sw * sw + (k > T.hang - 24 ? ((k >> 1) & 1) * 0.5 : 0);   // there, swaying,
    P.vx = 0; P.vy = 0; P.dir = 1;                                                              //  nothing he can do; her grip going
    if(k % Math.max(4, 14 - (k >> 3)) === 0) SND.sfx('creak', 2.1 - k * 0.006, kitPan(R.x), 0.25 + k * 0.002);
    if(k >= T.hang){ Q.ph = 'slip'; Q.k = 0; SND.sfx('snap', 0.6, kitPan(R.x), 0.8); SND.sfx('drop'); } }
  else if(Q.ph === 'slip'){ if(Q.k === 1){ P.vx = 0.35; P.vy = 0.5; L.noChute = true; P.apexY = P.y; }   // her grip gives
    JELLY.dark = (Q.k >> 1) & 1 ? 1 : 0;
    if(Q.k >= T.slip){ Q.ph = 'down'; Q.k = 0; JELLY.dark = 1; } }
  else if(Q.ph === 'down'){ if(P.grnd){ Q.ph = 'stun'; Q.k = 0; P.vx = 0;
      L.cp = LC_CP_DOCK; lcSaved().cp = L.cp; saveProgress(); TL('ev', 'checkpoint', {i: L.cp});
      SND.sfx('stomp', 0.6, kitPan(P.x), 0.9); SND.sfx('land', 0.6, kitPan(P.x), 0.8); SND.lostCity(1, 0.4);
      if(!P.crouch) setCrouch(true); for(let k = 0; k < 8; k++) burst(P.x + 5, lcFeet(), LC.dust, 1); } }
  else if(Q.ph === 'stun'){
    P.dir = Q.k >= T.look[0] && Q.k < T.look[1] ? -1 : 1;                                     // he turns to look at her
    if(Q.k === T.look[0]) SND.sfx('gurgle', 0.45, kitPan(P.x), 0.2);
    if(Q.k >= T.stun){ L.loss = null; L.noChute = false; if(P.crouch && canStand()) setCrouch(false); P.dir = 1; } }
}
// he hangs from her in it, arms up (the sling's pose), from the pull to her grip giving
defineAbility({id: 'lcpose', pose: () => LEVEL === LC && LEVEL.loss && ['pull', 'draw', 'hold', 'hang'].includes(LEVEL.loss.ph) ? 'hang' : null});
// her tentacle in the scene: out to the ring and held; slipping off it and whipping back limp
function lcLossTentacle(L){
  const Q = L.loss; if(!Q || Q.ph === 'down' || Q.ph === 'stun') return null;
  const h = lcPt(), R = LC_RING, d = Math.hypot(R.x - h.x, R.y - h.y);
  if(Q.ph === 'shot') return {x: h.x + (R.x - h.x) * Math.min(1, Q.k * 11 / d), y: h.y + (R.y - h.y) * Math.min(1, Q.k * 11 / d), taut: 0.6};
  if(Q.ph === 'slip'){ const u = Q.k / LC_LOSS.slip; return {x: R.x + (h.x - R.x) * u, y: R.y + 6 + (h.y + 14 - R.y) * u * u, taut: 0, limp: true}; }
  return {x: R.x, y: R.y + 3, taut: Q.ph === 'hold' || Q.ph === 'hang' ? 1 : 0.8, tremble: Q.ph === 'hold' || Q.ph === 'hang' ? (Q.ph === 'hang' ? 1 + Q.k / LC_LOSS.hang : 1) : 0};
}

// ── the blocks: nothing is lost (DESIGN.md: no loss may leave the player stuck). The dock's block against the near
// wall (he can't get behind it), or the shelf's on the dock's floor (it can't go back up), sinks and comes home; the
// duct's, fallen off the far quay, home in the duct (he's past it by then) ──
// THE DUCT'S BLOCK: heavy. He works at it, in heaves (it goes, slows, goes), slower than any before. Through the duct
// and out, it drops into their slot at the terrace's foot and stands in it a step high: and the back of the city wakes,
// her light (teal, as she was) running out along it to their lock
const lcB3Seated = () => LC_B3.x >= LC_SLOT.x0 - 0.5 && LC_B3.x + LC_B3.w <= LC_SLOT.x1 + 0.5 && Math.abs(LC_B3.y + LC_B3.h - LC_SLOT.y) < 1;
// It starts that heavy and gives as he works it (the owner's): the further he's pushed it, the easier, until it drops
const lcGive = () => Math.max(0, Math.min(1, (LC_B3.x - LC_B3.start.x) / (LC_SLOT.x0 - LC_B3.start.x)));
function lcHeave(L){ const k = lcGive(); return 0.12 + 0.33 * k + (0.3 - 0.2 * k) * Math.max(0, Math.sin(L.t * 0.09)); }   // (about 0.22 on average at first, near the others' 0.55 by the end)
function lcGlowStart(L){ if(L.glow) return; L.glow = {t: 0}; L.wake = LC_W;
  SND.sfx('chime', 0.9, kitPan(LC_SLOT.x0), 0.8); SND.sfx('hum', 0.6, kitPan(LC_SLOT.x0), 0.7); SND.sfx('stomp', 0.5, kitPan(LC_SLOT.x0), 0.6); }
const lcGlowK = L => L.glow ? Math.min(1, L.glow.t / 150) : 0;
function lcBlockLost(b){
  if(b === LC_B2) return b.x <= LC_DOCK.x0 + 0.5;
  if(b === LC_B1) return Math.abs(b.y + b.h - LC_DOCK.floor) < 1;
  if(b === LC_B3) return b.y + b.h > LC_DUCT.y + 1 && !lcB3Seated();
  return false;
}

// ── the chapter's end: into their lock; the fade; the next chapter's name; the end card ──
function lcFinStart(L){ L.fin = {t: 0}; P.vx = 0; P.dir = 1; SND.sfx('hum', 0.6, 0.6, 0.5); }   // (through their door, on)
function lcFinTick(L){
  const Q = L.fin, t = ++Q.t;
  if(Q.still) P.vx = 0;                                                                         // (chapter 4's end: he stands, holding her)
  else { P.vx = 0.45; P.dir = 1; if(P.x < LC_W - 20) P.x += 0.45; P.anim = (t >> 3) & 7; }   // (walking on, into the dark)
  if(t === 1){ lcSaved().cp = 0; saveProgress(); }                                           // (a replay starts at the gate, for now)
  if(t === 30 && !Q.still) SND.sfx('grind', 0.8, 0.6, 0.6);
  if(t >= LC_FIN.end && !gameover){ gameover = true; win = true; overAt = frame; }
}

// ── the lamp-crab (the light note, DESIGN.md): small, shy, living in a fallen lamp of theirs it drags about the hall.
// It comes out to look at her light; when he comes close it pulls itself into its lamp, and peeks out once he's by ──
function lcCrabReset(L){ L.crab = {x: 556, dir: 1, st: 'out', t: 0, peek: 1, leg: 0}; }
function lcCrabTick(L){
  const C = L.crab, d = Math.abs(P.x + 5 - C.x), near = d < 46 && Math.abs(lcFeet() - LC_HALL.floor) < 30;
  C.t++;
  if(C.st === 'out'){ C.peek = Math.min(1, C.peek + 0.08);
    if(near){ C.st = 'in'; C.t = 0; SND.sfx('snap', 2.2, kitPan(C.x), 0.25); }
    else if(C.t % 160 < 60){ C.x += C.dir * 0.25; C.leg++; if(C.x > 590 || C.x < 530) C.dir = -C.dir; } }
  else { C.peek = Math.max(0, C.peek - 0.2); if(!near && C.t > 90){ C.st = 'out'; C.t = 0; C.dir = P.x + 5 > C.x ? 1 : -1; } }
}

// ── the way: the places to head for; in the dock, the puzzle's next step; on the climb, its next step ──
const LC_WAY = [{x: 446, y: LC_PASS.floor - 30}, {x: LC_VENT.x + 12, y: LC_VENT.top - 10}, {x: LC_VIEW.x + 10, y: LC_QUAY.y - 24},
  {x: LC_QUAY.x1 - 20, y: LC_QUAY.y - 24}, {x: LC_CRAWL.x0 - 12, y: LC_QUAY.y - 12}, {x: 2180, y: LC_QUAY.y - 24}, {x: LC_SLOT.x0 + 11, y: LC_SLOT.y - 34}];
const LC_STEP = [{x: LC_B2.x - 6, y: LC_DOCK.floor - 24}, {x: LC_B1.x + 26, y: LC_SHELF.y - 24}, {x: LC_STACK + 6, y: LC_SHELF.y - 44}];
// the climb's places: the jet, up onto the second tier, its socket, its vent, the gap's far side, the glide's edge, the lock
const LC_CLIMB = {jet: {x: LC_JET.x + 6, y: LC_TERR.y - 22}, up: {x: LC_T2.x1 - 10, y: LC_T2.y - 24}, sock: {x: LC_SOCK2.x, y: LC_T2.y - 20},
  vent: {x: LC_V2.x + 12, y: LC_V2.top - 10}, gap: {x: LC_HIGH.x0 + 12, y: LC_HIGH.y - 24}, edge: {x: LC_HIGH.x1 - 6, y: LC_HIGH.y - 24},
  lock: {x: LC_LOCK.x - 10, y: LC_LOW.y - 24}, water: {x: 3110, y: LC_WATER.y + 6}, stone: {x: 0, y: 0}};
const lcInDock = () => lcFeet() > LC_QUAY.y + 20 && P.x + 5 > LC_DOCK.x0 && P.x < LC_DOCK.x1;
function lcPitStep(){ return Math.abs(LC_B2.x - LC_STACK) > 1 ? 0 : Math.abs(LC_B1.x - LC_B2.x) >= 10 || Math.abs(LC_B1.y + 20 - LC_B2.y) > 1 ? 1 : 2; }   // (the shelf's on it: anywhere it won't tip)
// where he is on the climb: 0 not on it; 1 the terrace; 2 the second tier; 3 the third; 4 the high ledge; 5 past it (the glide, the pier, the lock)
function lcTier(){ const f = lcFeet(), x = P.x + 5, on = (y) => Math.abs(f - y) < 3;
  if(x > LC_PILLAR.x1 && f > LC_HIGH.y + 8) return 5;
  if(x >= LC_HIGH.x0 - 2 && f <= LC_HIGH.y + 2) return 4;
  if(f <= LC_T3.y + 2 && x > LC_T3W.x0 - 4 && x < LC_T3.x1 + 8) return 3;
  if(f <= LC_T2.y + 30 && f < LC_TERR.y - 20 && x > LC_V2.x - 20 && x < LC_JET.x + 14) return 2;
  if(on(LC_TERR.y) && x >= LC_TERR.x0) return 1;
  return 0; }
function lcGuide(L){
  if(lwOn(L)) return lwGuide(L);                                                                // chapter 3's (game/city-warren.js)
  if(lsOn(L)) return lsGuide(L);                                                                // chapter 2's own (game/city-streets.js)
  if(L.cp === 0 && !LC_SOCK.stone && P.y > LC_QUAY.y){ const st = LC_CARRY.stones[0];          // the vent: its stone, then its socket
    return P.carry ? {x: LC_SOCK.x, y: LC_SOCK.y - 20} : {x: st.x + 4, y: st.y - 12}; }
  if(L.cp >= LC_CP_DOCK && lcInDock()){ const s = lcPitStep(); return s === 0 ? {x: LC_B2.x - 4, y: LC_DOCK.floor - 24} : LC_STEP[s]; }
  const T = lcTier(), C = LC_CLIMB, st = LC_CARRY.stones[1], up = !st.held && !st.wash && st.y + 9 <= LC_T2.y + 1;   // (up: the stone's on the second tier)
  const stone = () => { C.stone.x = Math.round(st.x + 4); C.stone.y = Math.round(st.y - 12); return C.stone; };
  if(T === 1) return LC_SOCK2.stone || up ? C.up : P.carry ? C.jet : stone();
  if(T === 2) return LC_SOCK2.stone ? C.vent : P.carry ? C.sock : stone();
  if(T === 3) return C.gap;
  if(T === 4) return C.edge;
  if(T === 5) return LC_LOCKDOOR.h > 0 || P.x + 5 < LC_LOCK.x ? C.lock : C.water;
  return LC_WAY.find(g => lcProgress(L) < g.x - 12) || null;
}
// how far along: the way east, then each tier of the climb (it doubles back) as new ground of its own
const lcProgress = L => { if(lwOn(L)) return lwProgress(L); if(lsOn(L)) return 10000 + lsProgress(L);
  if(L.cp >= LC_CP_DOCK && lcInDock()) return 1380 + lcPitStep() * 40 + (P.y < LC_SHELF.y - 30 ? 20 : 0);
  const T = lcTier(); if(!T) return P.x + 5;
  return 3000 + T * 400 + (T === 1 ? (LC_SOCK2.stone ? 60 : P.carry ? 20 : 0) : T === 2 ? (LC_SOCK2.stone ? 60 : P.carry ? 30 : 0) : T === 3 ? (P.x - LC_T3.x0) / 2 : T === 4 ? (P.x - LC_HIGH.x0) / 2 : P.x / 4); };

// what the reach checker (tests/reach.js) should find: the shapes, the scenes out of it, the doors open; the vent's
// stone seated (it blows) but where it says otherwise. The ring is a scene, not a sling: the first gap is crossed only by the dock's two blocks stacked
// under it (one is a block short); the duct's block (too high to jump over in there) is pushed on through it into
// its slot, the step up to the terrace
const lcSet = (b2, b1, b3, lock, vent = true, v2 = false) => L => { blocksReset(LC_BLOCKS);
  carryReset(LC_CARRY); if(vent){ lcSeat(); LC_VENT_S.k = 1; } else LC_VENT_S.k = 0;
  if(v2){ lcSeat2(); LC_V2_S.k = 1; } else LC_V2_S.k = 0; LC_JET_S.k = 1;
  if(b2){ LC_B2.x = LC_STACK; }
  if(b1){ LC_B1.x = LC_STACK; LC_B1.y = LC_B2.y - 20; }
  if(b3){ LC_B3.x = LC_SLOT.x0 + 1; LC_B3.y = LC_SLOT.y - 20; }
  LT_BLK.x = LT_F1.x0 - 20;                                       // (chapter 4's pit block: always pushed to the quay's face, its step;
                                                                  //  tests/lostcity.js plays the push, and the pit without it)
  LC_LOCKDOOR.h = lock ? 0 : LC_LOCKDOOR.h0; LS_DOORW.h = lock ? 0 : LS_DOORW.h0; };   // (chapter 2's door with the lock's: the whole level open)
const LC_DOCKSTART = {x: 1440, y: LC_DOCK.floor};
LC.reach = {
  start: {x: 54, y: LC_PASS.floor},
  simFrames: 2000,                                                // (the void's glide: 1,600 frames)
  everyStateSpots: true,                                          // (the blocks, moved, are new ground)
  prepare(L){ L.reachOn = true; L.view = null; L.viewed = true; L.loss = null; L.fin = null; L.cp = 0; L.noChute = false;
    LC_DOOR.h = 0; LC_DOOR.reach = 1; carryReset(LC_CARRY); lcSeat(); LC_VENT_S.k = 1; lcGloamsReset(L); for(const G of L.gloams) G.mode = 'gone';
    L.air = null; L.breath = null; L.helmK = 0; JELLY.helm = false; for(const F of LS_EELS) F.mode = 'gone'; },   // (chapter 2: no air to run out, no eels)
  goals: [{name: 'the hall', x0: LC_HALL.x0, x1: LC_QUAY.x0, y: LC_HALL.floor},
          {name: 'the quay', x0: LC_QUAY.x0, x1: LC_QUAY.x1, y: LC_QUAY.y},
          {name: 'the dock', x0: LC_DOCK.x0, x1: LC_SHELF.x0, y: LC_DOCK.floor},
          {name: 'the shelf', x0: LC_SHELF.x0, x1: LC_SHELF.x1, y: LC_SHELF.y},
          {name: 'the far quay', x0: LC_SLAB.x0, x1: LC_CRAWL.x0, y: LC_QUAY.y},
          {name: 'past the crawl', x0: LC_CRAWL.x1, x1: LC_DUCT.x0, y: LC_QUAY.y},
          {name: 'past the duct', x0: LC_DUCT.x1, x1: LC_SLOT.x0, y: LC_QUAY.y},
          {name: 'the terrace', x0: LC_TERR.x0, x1: LC_EDGE, y: LC_TERR.y},
          {name: 'the second tier', x0: LC_V2.x + LC_V2.w, x1: LC_T2.x1, y: LC_T2.y},
          {name: 'the third tier', x0: LC_T3W.x0, x1: LC_T3.x1, y: LC_T3.y},
          {name: 'the high ledge', x0: LC_HIGH.x0, x1: LC_HIGH.x1, y: LC_HIGH.y},
          {name: 'the sump', x0: LC_SUMP.x0, x1: LC_SUMP.x1 - 80, y: LC_SUMP.y},
          {name: 'the lower pier', x0: LC_LOW.x0, x1: LC_LOCK.x, y: LC_LOW.y},
          {name: 'the water', x0: 3100, x1: 3130, y: LC_LOW.y + 60},
          // chapter 2 (air isn't checked here: tests/lostcity.js times the dashes)
          {name: "the stair's foot", x0: 3160, x1: 3400, y: 4100},
          {name: 'the avenue', x0: LS_AVE.x0, x1: LS_COLS[0][0], y: LS_AVE.floor},
          {name: 'past the columns', x0: LS_COLS[1][0] + LS_COLS[1][2], x1: LS_AVE.x1, y: LS_AVE.floor},
          {name: 'the court', x0: LS_COURT.x0, x1: LS_COURT.x1, y: LS_COURT.floor},
          {name: 'the crossing', x0: LS_CROSS.x0, x1: LS_CROSS.x1, y: LS_CROSS.floor},
          {name: 'room 1', x0: LS_R1.x0, x1: LS_R1.x1, y: LS_R1.floor},
          {name: "the egg's floor", x0: LS_LOW.x0, x1: 4700, y: LS_LOW.floor},
          {name: "the eels' shelf", x0: LS_SHELF.x0, x1: LS_EEL.x0, y: LS_SHELF.y},
          {name: 'room 2', x0: LS_R2.x0, x1: LS_R2.x1, y: LS_R2.floor},
          {name: 'the drowned hall', x0: LS_HALL.x0, x1: LS_DOME.x0 - 45, y: LS_HALL.floor},
          {name: "the dome's top", x0: LS_DOME.x0 + 12, x1: LS_DOME.x1 - 12, y: LS_DOME.mound},
          {name: 'room 3', x0: LS_R3.x0, x1: LS_R3.x1, y: LS_R3.floor},
          {name: "the well's lip", x0: LS_LIP.x0, x1: LS_LIP.x1, y: LS_LIP.y},
          {name: 'the far ledge', x0: LS_FAR.x0, x1: LS_DOOR.x - 10, y: LS_FAR.y},
          {name: 'the way on', x0: LS_DOOR.x + 14, x1: LS_FAR.x1, y: LS_FAR.y},
          // chapter 3 (the scuttlers aren't here: tests/lostcity.js runs the chase; the void's warm air is)
          {name: 'the warren', x0: LW_X0, x1: LW_PASS.x1, y: LW_FLOOR},
          {name: 'the swarm hall', x0: LW_HALL.x0, x1: LW_HALL.x1, y: LW_FLOOR},
          {name: 'the gallery', x0: LW_GAL.x0, x1: LW_GAL.x1, y: LW_FLOOR},
          {name: 'the run', x0: LW_RUN.x0, x1: LW_PIT.x0, y: LW_FLOOR},
          {name: 'the pit', x0: LW_PIT.x0, x1: LW_PIT.x1, y: LW_PIT.y},
          {name: "their duct's mouth", x0: LW_MOUTH.x0, x1: LW_MOUTH.x1, y: LW_FLOOR},
          {name: "the Terraces' first tier", x0: LW_TERR[0][0], x1: LW_TERR[1][0], y: LW_TERR[0][1]},
          {name: "the Terraces' top tier", x0: LW_TERR[2][0], x1: LT_TOP.x1 - 4, y: LW_TERR[2][1]},
          // chapter 4 (no chute from its landing: its own state below)
          {name: "the Terraces' pit", x0: LT_PIT.x0 + 4, x1: LT_PIT.x0 + 30, y: LT_PIT.floor},
          {name: "the egg's hollow", x0: LT_HOLLOW.x0 + 2, x1: LT_HOLLOW.x1 - 12, y: LT_PIT.floor},
          {name: "the dead door's quay", x0: LT_F1.x0 + 2, x1: LT_GRATE.x0 - 12, y: LT_F1.y},
          {name: "over the door's wall", x0: LT_U1.x0 + 10, x1: LT_U1GAP.x0 - 12, y: LT_U1.y},
          {name: 'the lower terrace', x0: LT_EXIT.x1 + 2, x1: LT_GRATE2.x0 - 12, y: LT_B1.y},
          {name: 'the upper terrace, past its break', x0: LT_U1GAP.x1 + 2, x1: LT_DWALL.x0 - 12, y: LT_U1.y},
          {name: 'the lower terrace, past the grate', x0: LT_GRATE2.x1 + 2, x1: LT_DWALL.x0 - 12, y: LT_B1.y},
          {name: 'the cellar', x0: LT_CELLAR.x0 + 2, x1: LT_SHAFT.x0 - 12, y: LT_CELLAR.floor},
          {name: "the shaft's floor", x0: LT_COLS[0] + LT_COL_W + 2, x1: LT_COLS[1] - 26, y: LT_SHAFT.floor},
          {name: "the shaft's rim", x0: LT_RIM.x0 + 2, x1: LT_RIMUP[0][0] - 12, y: LT_RIM.y},
          {name: 'the balcony', x0: LT_HB.x0 + 2, x1: LT_HB.x1 - 12, y: LT_HB.y},
          {name: 'the girder', x0: LT_GIRDER.spans[0][0] + 10, x1: LT_GIRDER.spans[0][1] - 12, y: LT_GIRDER.y},
          {name: 'the far foot', x0: LT_F2.x0 + 2, x1: LT_F2.x1 - 12, y: LT_F2.y},
          {name: 'the far terrace', x0: LT_FT.x0 + 2, x1: LT_FT.x1 - 12, y: LT_FT.y},
          {name: 'the sunken court', x0: LT_COURT.x0 + 20, x1: LT_CDOOR.x - 14, y: LT_COURT.floor},
          {name: 'the overlook', x0: LT_DECKS[LT_OVERLOOK][0] + 2, x1: LT_DECKS[LT_OVERLOOK][1] - 12, y: LT_DECKS[LT_OVERLOOK][2]},
          {name: 'the crown', x0: LT_CROWN.x0 + 10, x1: LT_SLIP - 12, y: LT_CROWN.y}],   // (last: the way on, for the trap check)
  // blacked out in the light-well's water (it's too deep to breathe in, and its walls too high): he wakes in room 3,
  // the last air (the kit's air: chapter 2's rule, failure costs ground)
  rides: [{name: 'blacked out in the well', from: {x0: LS_R3.x0, x1: LS_FAR.x0, y: LS_HALL.floor}, to: {x: LS_R3.x0 + 30, y: LS_R3.floor}}],
  states: [
    {name: "the opening, the vent's stone where it lies: the quay out of reach", set: lcSet(false, false, false, false, false),
     expect: {'the hall': true, 'the quay': false}},
    {name: 'the opening (the door open, the vent blowing): the first gap not crossed', set: lcSet(false, false, false, false),
     expect: {'the hall': true, 'the quay': true, 'the dock': true, 'the far quay': false, 'past the duct': false, 'the lower pier': false}},
    {name: 'in the dock, the blocks where they lie', set: lcSet(false, false, false, false), start: LC_DOCKSTART,
     expect: {'the dock': true, 'the shelf': true, 'the quay': false, 'the far quay': false}},
    {name: "the dock's block under the gap (one high: a block short)", set: lcSet(true, false, false, false), start: LC_DOCKSTART,
     expect: {'the shelf': true, 'the far quay': false}},
    {name: "and the shelf's on it (two high): out, under the fallen dome; the duct's block in the duct (the terrace out of reach)", set: lcSet(true, true, false, false), start: LC_DOCKSTART,
     expect: {'the far quay': true, 'past the crawl': true, 'the terrace': false, 'the second tier': false, 'the lower pier': false, 'the water': false}},
    {name: "the duct's block in its slot (a step up to the terrace): up onto the second tier, its vent asleep (no further)", set: lcSet(true, true, true, true), start: LC_DOCKSTART,
     expect: {'past the duct': true, 'the terrace': true, 'the second tier': true, 'the third tier': false, 'the high ledge': false, 'the sump': false, 'the lower pier': false, 'the water': false}},
    {name: "the second tier's vent blowing, the lock open (everything: the third tier, the running jump to the high ledge, the glide)", set: lcSet(true, true, true, true, true, true), start: LC_DOCKSTART,
     expect: {'the far quay': true, 'the terrace': true, 'the second tier': true, 'the third tier': true, 'the high ledge': true, 'the sump': true, 'the lower pier': true, 'the water': true, 'the quay': false},
     rides: true, traps: 'the crown'},
    {name: "chapter 2, from their stair (their door on the far ledge shut): every street, room and line; the way on shut", set: L => { lcSet(true, true, true, true, true, true)(L); LS_DOORW.h = LS_DOORW.h0; },
     start: {x: 3050, y: LC_LOW.y + 20}, rides: true,
     expect: {"the stair's foot": true, 'the avenue': true, 'past the columns': true, 'the court': true, 'the crossing': true, 'room 1': true, "the egg's floor": true,
       "the eels' shelf": true, 'room 2': true, 'the drowned hall': true, "the dome's top": true, 'room 3': true, "the well's lip": true, 'the far ledge': true, 'the way on': false}},
    {name: 'chapter 2, their door open: the way on', set: lcSet(true, true, true, true, true, true), start: {x: 3050, y: LC_LOW.y + 20}, rides: true,
     expect: {'room 1': true, 'room 3': true, 'the far ledge': true, 'the way on': true}},
    {name: "chapter 3, from the warren: the swarm hall, the gallery, the run (its pit), their duct, the glide across the void on its warm air, the Terraces",
     set: lcSet(true, true, true, true, true, true), start: {x: LW_X0 + 30, y: LW_FLOOR}, rides: true, traps: 'the crown',
     expect: {'the warren': true, 'the swarm hall': true, 'the gallery': true, 'the run': true, 'the pit': true, "their duct's mouth": true,
       "the Terraces' first tier": true, "the Terraces' top tier": true, 'the way on': true}},
    {name: 'chapter 4, from its landing, no chute: the pit (its block at the quay), the hollow, the dead door, the undercroft above and below, the cellar, the shaft, the girder, the court, the decks, the crown',
     set: L => { lcSet(true, true, true, true, true, true)(L); L.noChute = true; }, start: {x: LC_CP[LC_CP_TERR].x, y: LC_CP[LC_CP_TERR].y}, rides: true, traps: 'the crown',
     expect: {"the Terraces' top tier": true, "the Terraces' pit": true, "the egg's hollow": true, "the dead door's quay": true, "over the door's wall": true, 'the lower terrace': true,
       'the upper terrace, past its break': true, 'the lower terrace, past the grate': true, 'the cellar': true, "the shaft's floor": true, "the shaft's rim": true,
       'the balcony': true, 'the girder': true, 'the far foot': true, 'the far terrace': true, 'the sunken court': true, 'the overlook': true, 'the crown': true}},
  ],
};

function drawLostCityEnd(t){
  if(LEVEL.fin && LEVEL.fin.white){                                                            // (the end in the white: the card on it, softly, under the voice)
    ctx.fillStyle = 'rgb(250,250,252)'; ctx.fillRect(0, 0, VW, VH);
    pxc('THE LOST CITY', 150, '#8a9ca0'); pxc('THE GARDEN', 162, '#6a767c');
    if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 178, '#b4bcc0');
    drawHeaven(); return; }
  ctx.fillStyle = 'rgba(2,6,14,0.85)'; ctx.fillRect(50, 140, VW - 100, 46);
  pxc('THE LOST CITY', 146, '#b4e8e0');
  pxc('THE GARDEN', 158, '#e8e4ec');
  if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 172, '#7a9a98');
}
