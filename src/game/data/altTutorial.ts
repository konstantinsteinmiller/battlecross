/**
 * ─── The stretched first level (`/#/alt-tutorial`) ────────────────────────────
 *
 * The first level every fresh save plays (`flow.ts`). Room after room with a short way between each two, so a new player has time
 * to take in what each room holds (owner, 2026-12-12: the 0.14 levels opened on a rush of eight goblins and a chest thief and lost
 * more players in the first three minutes, not fewer; the rooms of 0.12 are back, with more on the way).
 *
 * Since 2026-12-13 the road is no longer one line north (owner: "the players are a bit bored of going north all the time … the
 * player only sees the current room"): the rooms are laid by hand (`ALT_ROOMS`) on a road that runs west along a river, north over
 * its bridge, north-east, north, then south-east and north-east into the camp; and water, which is seen over, lies between rooms
 * that are still to come, so they are in sight before they are reached (`ALT_PONDS`, `ALT_VISTAS`):
 *
 *   0. the landing            on the river's south bank: a dead caravan guard, the training dummy, the first chest right beside the
 *                             road, then the dying guard ("Raiders… north…"); a stray dog comes down the road and stays with the hero;
 *                             north of the dummy a small bridge over the river to three gnomes at their ore under a goblin (#294)
 *   1. two goblins            west along the bank; on the way on north, a guard on his back with a sword in him (`fallen.ts`)
 *      (the river, #279)      the bridge under two archers on a ledge: the dodge roll's first use, then Nettle Quickhand and her
 *                             Shadowstep up onto the ledge (`sim/gorge.ts`)
 *   2. the goblin shaman      hidden in tall grass; thorn bushes shut both ways until it is beaten (`sim/shaman.ts`)
 *   3. the ambush (#218)      three bandit raiders in broken-down wagons, sprung by a trapdoor: the dodge roll's lesson (a hero who
 *                             rolled off in time sees the first of them go down with the hatch, round 5 C)
 *      (the long road)        the cart across it, an archer behind; over a pond to the east, the four with the key at their gate
 *   4. the den                wolves and pups; the drake burns three of them; a golden chest; the plate puzzle and the first ore
 *                             rock (out of the first fight's room, #Event-Analysis round 5 F); over a pond, the camp's caravan
 *   5. the four with the key  the palisade gate
 *   6. the Bandit Chief, then the cage and the teachers.
 */

/** The map's size, cells. */
export const ALT_W = 50
export const ALT_H = 87
/**
 * The rooms, by hand: each one's middle (cells; north is up, row 0 the top) and its radius. The ways between them are straight
 * (`zoneGen.ts`), but for the one over the bridge. The trapdoor's room is entered from the south and left to the north (its wall of
 * wagons runs east to west), so is the shaman's (its hedges are rows); the den stands straight north of the trapdoor, `ALT_GAP`
 * cells up the long road; the Chief's room is the top of the map (its way out is a lane north out of the picture).
 */
export const ALT_ROOMS: ReadonlyArray<{ i: number; j: number; r: number }> = [
  { i: 38, j: 79, r: 4.2 },
  { i: 12, j: 79, r: 5.2 },
  { i: 11, j: 51, r: 5.6 },
  { i: 19, j: 36, r: 5 },
  { i: 19, j: 12, r: 6.6 },
  { i: 27, j: 24, r: 5.3 },
  { i: 38, j: 8, r: 7.4 }
]
/**
 * The river between the two goblins and the shaman (#279): its middle row (it is three rows wide and runs from edge to edge), the
 * first of the bridge's two columns, and the riverside it opens onto: from the landing to the goblins' room the bank is open ground
 * (`bank`: the rows, the first and last column), so the water, the bridge and the ledge over it are in sight from the first step.
 */
export const ALT_RIVER = { j: 71, half: 1, bridge: 11, bank: { j0: 73, j1: 77, i0: 8, i1: 42 } } as const
/**
 * The river's banks, column by column (owner, 2026-12-15: it was a ruled band "insanely perfectly laid out"): `south` +1 is a bay
 * (a row more of water into the bank), -1 a spit (the bank's ground runs out over the river's south row), 0 the plain edge; `north`
 * 1 is a row more of water into the rock. A fixed wander of two waves (a hand-laid level: the same river every time). Straight from
 * the column west of the bridge to the ledge's cliff (the bridge, the way under the ledge), and the north edge only west of that; the
 * spits only along the open bank (`ALT_RIVER.bank`), where there is ground for them to run out from.
 */
export const altRiverBanks = (i: number): { north: number; south: number } => {
  const R = ALT_RIVER
  if (i >= R.bridge - 2 && i <= ALT_LEDGE.cliff.i) return { north: 0, south: 0 }
  // …and at the gnomes' little bridge (#294).
  if (i >= ALT_GNOMES.bridge - 1 && i <= ALT_GNOMES.bridge + 2) return { north: 0, south: 0 }
  const w = Math.sin(i * 0.61 + 0.4) + 0.55 * Math.sin(i * 1.37 + 2.1)
  let south = w > 0.7 ? 1 : w < -0.7 ? -1 : 0
  if (south < 0 && (i < R.bank.i0 || i > R.bank.i1)) south = 0
  const n = Math.sin(i * 0.83 + 1.7)
  if (i < R.bridge - 2) return { north: n > 0.35 ? 1 : 0, south }
  // East of the ledge the north bank wanders too (owner, 2026-12-17: it was ruled straight under the bear's den and the gnomes):
  // a bay a row into the bank (+1), or a spit of the bank out over the river's top row (-1). Under the bear's floor and the gnomes'
  // pocket only spits, so neither loses ground.
  if (i > ALT_LEDGE.cliff.i + 1) {
    const v = Math.sin(i * 0.97 + 0.8) + 0.6 * Math.sin(i * 2.13 + 1.1)
    const kept = (i >= ALT_BEAR.floor.i0 && i <= ALT_BEAR.floor.i1) || (i >= ALT_GNOMES.pocket.i0 - 1 && i <= ALT_GNOMES.pocket.i1)
    return { north: v > 0.75 && !kept ? 1 : v < -0.55 ? -1 : 0, south }
  }
  return { north: 0, south }
}
/**
 * The way north of the bridge, and the ledge beside it. The way is four cells wide (`road`: its columns, its rows); east of it the
 * ground stands `step` m higher (`top`: the ledge's cells), its west face a cliff (`cliff`: column, rows) but for a ramp at its north
 * end (`ramp`: the rows, three cells across the edge), and its south face a cliff over the water (the row below `top`; the river is a
 * row wider under it). Two archers stand on its south-west corner over the bridge (`archers`: the pair's middle, cells), two stacks
 * of crates on the way are cover from them (`crates`), and Nettle
 * waits past them (`nettle`).
 */
export const ALT_LEDGE = {
  road: { i0: 10, i1: 13, j0: 57, j1: 69 },
  top: { i0: 15, i1: 19, j0: 62, j1: 67 },
  cliff: { i: 14, j0: 65, j1: 68 },
  ramp: { j0: 62, j1: 64 },
  step: 1.5,
  archers: [16.9, 65.6] as readonly [number, number],
  // The first stack stands on the archers' line to a hero just off the bridge (owner, 2026-12-17: the first volley hit him as he came
  // off it; now its arrows thud into the crates, and he learns they are cover without having to roll).
  crates: [[12, 68], [11, 64]] as ReadonlyArray<readonly [number, number]>,
  // On the bridge itself, its north half under the archers (owner, 2026-12-17: she stood off the way; now she speaks to the hero
  // as he steps onto the bridge, `MENTOR_GORGE_NEAR`).
  nettle: [12, 70.4] as readonly [number, number]
} as const
/**
 * Ponds between rooms (cells: a box that becomes water, but for what stands or lies in it): one between the long road and the four
 * with the key, one between the den and the Chief's floor. Water is looked over and shot over, so what lies behind it is seen; and
 * nobody walks through it, so no pond is a way round the cart or the palisade.
 */
export const ALT_PONDS: ReadonlyArray<{ i0: number; i1: number; j0: number; j1: number }> = [
  { i0: 21, i1: 22, j0: 20, j1: 30 },
  { i0: 26, i1: 30, j0: 4, j1: 13 }
]
/**
 * Where the view leans toward what is to come (the camera's alone, `zoneMode.ts`): the hero within `r` m of a spot (cells) has the
 * view's middle shifted `dx`, `dz` m (eased in and out) and the camera a little further back (`zoom`: 1 is the usual distance).
 */
export const ALT_VISTAS: ReadonlyArray<{ i: number; j: number; r: number; dx: number; dz: number; zoom: number }> = [
  // The road along the south bank: north, to the river beside it (the landing itself is as it was: the dummy's lesson first).
  { i: 25, j: 78, r: 13, dx: -0.8, dz: -2.6, zoom: 1.14 },
  // The goblins' room: north, over the river, to the bridge and the guard with the sword.
  { i: 12, j: 77, r: 6.5, dx: 1.2, dz: -2.6, zoom: 1.1 },
  // The bridge and the way under the ledge: north-east, to the archers who are shooting.
  { i: 12, j: 68, r: 9, dx: 3.4, dz: -3, zoom: 1.2 },
  // The long road beside the pond: east, to the four with the key.
  { i: 19.5, j: 26.5, r: 4.5, dx: 3, dz: -0.4, zoom: 1.14 },
  // The den's east side: east, over the pond, to the camp.
  { i: 24, j: 10, r: 4, dx: 3, dz: 0, zoom: 1.12 },
  // The gnomes' little bridge north of the landing (#294): north, over it, to the three at their ore and the goblin over them.
  { i: 42, j: 74.5, r: 3.5, dx: 0, dz: -5.3, zoom: 1.6 },
  // The water's edge under the bear's den (`ALT_BEAR`): north, over the river, to her asleep with her cub.
  { i: 32, j: 74.5, r: 4.5, dx: 0, dz: -4, zoom: 1.45 }
]
/**
 * The stray rat on the road west from the landing (owner, 2026-12-15): between the dummy and the two goblins, nearer the first
 * chest, so a player who has just opened it sees it (cells).
 */
export const ALT_RAT = { i: 29.3, j: 79.4 } as const
/**
 * The skill book (owner, 2026-12-15): on the ledge east of the two archers over the bridge (cells), the reward of the way up there;
 * it lies like a piece of the treasure map, in the same golden light, and offers the bards' `skill` on Nettle's kind of card.
 */
export const ALT_BOOK = { i: 18.7, j: 65.4, skill: 'sharpNote' } as const
/**
 * The second skill book (owner, 2026-12-16): hidden north-west of the broken-down caravan on the Chief's floor (`at`: cells from the
 * wagon's middle, tried in order), the light-bringers' `skill`. Laid like the first, offered on the same card.
 */
export const ALT_CAMP_BOOK: { at: ReadonlyArray<readonly [number, number]>; skill: string } = {
  at: [[-2, -2], [-2, -3], [-3, -2], [-1, -3], [-3, -3], [-1, -2], [-3, -1], [-2, -1], [-4, -2], [-2, -4]],
  skill: 'mendingLight'
}
/**
 * The boat on the river (owner, 2026-12-15; `sim/riverBoat.ts`): it sets off once the hero is west of `wakeX` (m, past the first
 * chest), `start` m upstream (east) of him; drifts at `speed` m/s, `slow` when it is more than `ahead` m west of him, `fast` when
 * more than `behind` m east of him; `half` is half its length (m). Its supplies wash up at `loot` (cells: the south bank right
 * under where it broke, beside the bridge's railing, #299; the first spot clear of a herb or an ore): `gold` coins and `potions` health
 * potions.
 */
export const ALT_BOAT = {
  wakeX: 49.5, start: 7, speed: 1.7, slow: 0.45, fast: 4.9, ahead: 6, behind: 4, half: 1.15,
  loot: [[13.9, 73.57], [14.3, 73.57], [13.9, 74.3], [14.5, 74.2], [14.9, 73.57]] as ReadonlyArray<readonly [number, number]>, gold: 14, potions: 1
} as const
/**
 * The camp the Beastcaller left the hero in after the drake's blow (owner, 2026-12-15): a tent south of where he wakes and a fire
 * south-east of him, for the warmth (cells from the start: each piece's first cell, tried in order until one stands).
 */
export const ALT_CAMP: ReadonlyArray<{ kind: 'campTent' | 'fire'; a: number; at: ReadonlyArray<readonly [number, number]> }> = [
  { kind: 'campTent', a: 0, at: [[-1, 3], [0, 3], [-2, 3]] },
  { kind: 'fire', a: 0, at: [[3, 2], [3, 3], [4, 2]] }
]
/**
 * The optional bear (owner, 2026-12-16; `sim/bear.ts`). A corridor runs south out of the four-with-the-key's room (`way`: its points,
 * cells; `half` its half-width), past a dead goblin or two and a dead wolf at its mouth (`corpses`), down to a den on the river's
 * north bank (`den`: a disc, and `floor`: the ground that runs on down to the water), across the river from the road along the south
 * bank: a player who walks to the water's edge there sees the she-bear asleep with her cub (`bear`, `cub`), and the view leans over
 * to her (`ALT_VISTAS`' last). She looks up only for a hero who can walk to her within `walkWake` m (never for one across the water), and while
 * she sleeps nothing reaches her from afar. Her golden chest stands behind her (`chest`: cells from the den's middle, tried in
 * order). The cub falls to one blow; killing it while she lives sends her into a rage (`rageS` s, `rage` more damage and speed).
 *
 * The way down (owner, 2026-12-17): a trail of the dead the whole length of it, sparse (`corpses` past the mouth's three), three
 * rats gnawing at them (`rats`: each beside the one it bites, `on` its index, a side pack of one that wakes as any does), a flower
 * (`herb`), an ore rock in a niche of its own on the east wall (`ore`; `nook` the cells carved for it, `gi`/`gj` where the hero
 * stands to swing), and a signpost with a skull where the corridor leaves the room (`sign`: a cell; `a` the way it points).
 */
export const ALT_BEAR = {
  way: [[27, 27], [29, 31], [29.5, 41], [30.5, 50], [31.5, 58]] as ReadonlyArray<readonly [number, number]>,
  half: 1.25,
  den: { i: 32, j: 63, r: 4.5 },
  floor: { i0: 28, i1: 36, j0: 64, j1: 68 },
  bear: { i: 32.4, j: 67.5 },
  cub: { i: 30.4, j: 67.7 },
  // At the den floor's south edge, on the river bank beside her (owner, 2026-12-17: at the den's north end it was taken without
  // waking her); seen from the road across the river by a hero who looks about.
  chest: [[4, 5], [4, 4], [-4, 5], [-4, 4], [3, 5], [-3, 5]] as ReadonlyArray<readonly [number, number]>,
  corpses: [
    { kind: 'goblin', i: 28.3, j: 30.3, a: 0.7 },
    { kind: 'wolf', i: 29.3, j: 31.6, a: 2.4 },
    { kind: 'goblin', i: 28.8, j: 33.0, a: -1.2 },
    { kind: 'wolf', i: 30.0, j: 37.2, a: 1.9 },
    { kind: 'goblin', i: 30.2, j: 44.0, a: -0.4 },
    { kind: 'wolf', i: 31.0, j: 50.2, a: 2.8 },
    { kind: 'goblin', i: 31.4, j: 54.6, a: 0.9 }
  ] as ReadonlyArray<{ kind: string; i: number; j: number; a: number }>,
  rats: [
    { i: 30.45, j: 37.6, on: 3 },
    { i: 30.7, j: 44.3, on: 4 },
    { i: 31.85, j: 54.2, on: 6 }
  ] as ReadonlyArray<{ i: number; j: number; on: number }>,
  herb: { i: 30, j: 40, kind: 'sunpetal' },
  ore: { i: 32, j: 47, kind: 'iron', gi: 31, gj: 47 },
  nook: { i0: 32, j0: 46, i1: 32, j1: 48 },
  sign: { i: 25, j: 29, a: 0.33 },
  walkWake: 16,
  level: 1,
  rageS: 12,
  rage: 0.5
} as const

/**
 * The gnomes' pocket (owner, 2026-12-16, #294; `sim/gnomeMine.ts`). Players who walk from the landing to the river's edge north of
 * the dummy find a small bridge over it (`bridge`: the first of its two columns; it spans the river's rows) into a pocket on the north
 * bank (`pocket`: its cells), east of the bear's den and walled off from it. Three gnomes swing their picks at three ore rocks there
 * (`rocks`: the rock's cell, its ore, and the cell beside it the gnome stands toward, at the rock's edge), a goblin overseer over
 * them at the head of their bridge (`overseer`: cells; he falls to `blows` blows). He down, they cheer, come a step toward the
 * hero, the lead's thanks, and they run off south over the bridge and out of the picture (`exit`: cells); what they leave lies by
 * the bridge's head: `ore` heaps of `n` nuggets each (cells) and the plains' piece of the treasure map, while it lies there
 * (`piece`). The work is in the pocket's lower rows, so the bank at the bridge's foot sees it.
 */
export const ALT_GNOMES = {
  bridge: 41,
  pocket: { i0: 40, i1: 46, j0: 63, j1: 68 },
  rocks: [
    { i: 40, j: 65, kind: 'iron', gi: 41, gj: 66 },
    { i: 43, j: 65, kind: 'silver', gi: 44, gj: 66 },
    { i: 46, j: 65, kind: 'iron', gi: 45, gj: 66 }
  ] as ReadonlyArray<{ i: number; j: number; kind: 'iron' | 'silver'; gi: number; gj: number }>,
  // At the head of their bridge, between them and the only way out.
  overseer: { i: 42.4, j: 67.7 },
  blows: 5,
  walkWake: 11,
  ore: [{ kind: 'iron', i: 40.9, j: 67.4, n: 3 }, { kind: 'silver', i: 45.4, j: 67.4, n: 3 }] as ReadonlyArray<{ kind: 'iron' | 'silver'; i: number; j: number; n: number }>,
  piece: { i: 43.3, j: 66.3 },
  exit: { i: 41.5, j: 82.5 }
} as const

/**
 * The four with the key stand in sight of the long road, across a pond. They look up for a hero they see only where he can WALK
 * to them within this far (m): never for one on the far bank, who would have them standing at the water or coming round through
 * the den the moment the cart is aside.
 */
export const ALT_KEY_WALK_M = 15

/** Sections of the stretched road (the classic first level has 3). */
export const ALT_SECTIONS = 6

/** The shaman's section, and the trapdoor's. */
export const ALT_SHAMAN_SECTION = 2
export const ALT_AMBUSH_SECTION = 3
/** The wolves' section. */
export const ALT_DEN_SECTION = 4

/** The kinds of the packs along the stretched road, section by section (the finale and the four with the key are the first level's own). */
export const ALT_PACKS: Readonly<Record<number, readonly string[]>> = {
  1: ['goblin', 'goblin'],
  [ALT_DEN_SECTION]: ['wolf', 'wolfSire', 'wolfPup', 'wolfPup', 'wolf', 'wolf', 'wolf']
}
/**
 * The wolf pack is bigger than its fight (owner's batch of 2026-12-05): the last three of it are the drake's. As the pack wakes and is
 * about to fall on the hero, the drake strafes it and three of the grown wolves burn (`SkyDrake.strafe`); the fight is the four that
 * were always there (two grown wolves, two pups).
 */
export const ALT_DOOMED: Readonly<Record<number, number>> = { [ALT_DEN_SECTION]: 3 }

/**
 * The pack lies this many cells north of the den's middle (owner, 2026-12-16: the drake's strafe came while the hero was still on the
 * cart's archer, and the wolves fell on him in the middle of that fight). One metre further south since 2026-12-17 (owner: so a hero
 * coming up from the south sees them earlier); the silver chest that stood east of them is gone (the golden one is the den's).
 */
export const ALT_DEN_PACK_UP = 4 - 1 / 1.5

/** The ambush's section and its raiders (#218). */
export const ALT_AMBUSH_KINDS: readonly string[] = ['banditRaider', 'banditRaider', 'banditRaider']
/**
 * The wolves after the raiders (owner, 2026-12-07: "a small scare moment"; 2026-12-12: a little north of the trapdoor): the raiders
 * are down and the hero has walked on past the hatch (`WOLF_POUNCE.north`) when a grown wolf and a young one that lay in the trees to
 * the left and the right snarl, and pounce at him straight through trees and boulders. `side` -1 is the left; `at` the seconds after
 * he crossed that line that it leaps.
 */
export const AMBUSH_WOLVES: ReadonlyArray<{ kind: string; side: -1 | 1; at: number }> = [
  { kind: 'wolf', side: -1, at: 0.8 },
  { kind: 'wolfPup', side: 1, at: 1.15 }
]
/**
 * Their pounce: the snarl (s after the raider fell); where they lie (`side` m out to each side: the view sees about 7, so they are
 * just off the picture; `up` m up the screen); the leap (`fly` s in the air, `lift` m high at its top), landing `land` m short of
 * the hero; a hero within `bite` m of a body where it lands is struck by it and knocked back.
 */
export const WOLF_POUNCE = { snarl: 0.3, side: 8.5, up: 1.2, fly: 0.7, lift: 1.7, land: 1.3, bite: 0.6, north: 3.4 } as const
/** The raiders jump out of their wagons on the side the hero came from: this far down the screen from the hatch's middle (m). */
export const RAIDER_OUT_M = 2.9
/**
 * The archer behind the cart across the long road (owner, 2026-12-12: he shoots from afar the moment the cart comes into sight,
 * so the cart is cover to get past, not one more foe behind it): this far past it (m, up the screen), a little to one side; he
 * looses over the cart once the hero is within `sight` m of it, as far as `range` m.
 */
export const CART_ARCHER = { kind: 'banditArcher', up: 3.6, side: 0.7, sight: 8, range: 12.5 } as const
/**
 * The road after the ambush is long (the raiders must not be pulled into the three goblins' clearing): this many cells between the
 * two clearings' middles (the road's other steps are 11). On it: broken wheels, a purse, and a cart across the road near the goblins.
 */
export const ALT_GAP = 24
/**
 * The rooms up to the trapdoor stand this many cells apart (the road's other steps are 11, where the clearings all but touch): a
 * corridor of four or five cells between each two, so each room is entered, seen and left (owner, 2026-12-12). 0.14.1 had them 6
 * apart, to hurry the hero to the trapdoor; the players it hurried left sooner.
 */
export const ALT_ROOM_STEP = 15
/** The shaman's room is this wide (cells, its radius): the grass, the fight and both thorn hedges fit in it. */
export const ALT_SHAMAN_R = 5.6
/** The coins in the leather purse that lies on that road. */
export const PURSE_GOLD = 50
/**
 * The cart waits until the hero walks up to it and leans on it: he is within `CART_TOUCH` metres of its body (a box of
 * `CART_HALF_X` by `CART_HALF_Z` round its middle: three cells by two), once the raiders are down. Then it slides aside to the
 * left, into the open niche, in `CART_SLIDE_S` seconds.
 */
export const CART_HALF_X = 2.25
export const CART_HALF_Z = 1.5
export const CART_TOUCH = 0.75
export const CART_SLIDE_S = 1.8
/** The niche cut beside the cart for it to slide into: as many cells as the road is wide (the cart lies across it). */
export const CART_NOOK_CELLS = 3
/** The coins lying on the trapdoor as bait: they vanish when it cracks. */
export const TRAP_BAIT = 3
/** The hero this close to the trapdoor's middle (on the hatch) makes it open, metres. */
export const TRAP_RADIUS = 1.6
/** The way round the hatch is judged with this much room (m) kept clear of its middle: the trigger's radius and a body's. */
export const TRAP_AVOID_R = 2.1
/** The pit once open: nobody walks into it, metres from the middle. */
export const TRAP_HOLE_R = 2.5
/** From the first crack to the hatch giving way, seconds (the dodge roll gets the hero out in this time). */
export const TRAP_CRACK_S = 1.0
/** How far open the hatch is when the dodge lesson stops the world (0..1), and the seconds it takes to get there. */
export const TRAP_HOLD_OPEN = 0.35
export const TRAP_HOLD_S = 0.2
/** The trapdoor's side, metres (a "huge" one: two leaves, each half of it). */
export const TRAP_SIZE = 3.0


/** The two goblins stand this many cells north of their room's middle, across the way to the bridge (owner, 2026-12-17). */
export const ALT_GOBLINS_UP = 3
