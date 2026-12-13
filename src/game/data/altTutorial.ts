/**
 * ─── The stretched first level (`/#/alt-tutorial`) ────────────────────────────
 *
 * The first level every fresh save plays (`flow.ts`). One road north, room after room with a short corridor between each two, so a
 * new player has time to take in what each room holds (owner, 2026-12-12: the 0.14 levels opened on a rush of eight goblins and a
 * chest thief and lost more players in the first three minutes, not fewer; the rooms of 0.12 are back, with more on the way):
 *
 *   0. the landing            a dead caravan guard, the training dummy, and up and to the left of it the first chest; just north, the
 *                             dying guard ("Raiders… north…"); in the corridor a stray dog comes down the road and stays with the hero
 *   1. two goblins            round the carved stone, the plate puzzle to its right, the first ore rock
 *      (the corridor)         Nettle Quickhand waits there, and walks up once the goblins are down or the hero comes her way
 *   2. the goblin shaman      hidden in tall grass; thorn bushes shut both ways until it is beaten (`sim/shaman.ts`)
 *   3. the ambush (#218)      three bandit raiders in broken-down wagons, sprung by a trapdoor: the dodge roll's lesson
 *      (the long road)        the cart across it, an archer behind
 *   4. the den                wolves and pups; the drake burns three of them; a golden chest
 *   5. the four with the key  the palisade gate
 *   6. the Bandit Chief, then the cage and the teachers.
 */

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

