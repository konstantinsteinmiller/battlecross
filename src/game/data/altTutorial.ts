/**
 * ─── The alternative tutorial level (`/#/alt-tutorial`) ───────────────────────
 *
 * A playtester found the first level short and quiet. The stretched version keeps its length (about three and a half
 * minutes) and adds small fights, in this order along the one road:
 *
 *   1. two goblins            (the dummy's graduates: move, target, strike on live foes)
 *   2. the ambush (#218)      three bandit raiders in broken-down wagons, sprung by a trapdoor: the lane charge teaches the dodge
 *                             roll, the cone the shield bash
 *   3. the den                (past the cart on the long road: two wolves, the sire a shade darker, and two pups; the wolves pounce, the pups do not)
 *   4. the four with the key  (as in the first level, the palisade gate)
 *   5. the Bandit Chief, then the cage and the teachers.
 *
 * It is the first level every fresh save plays (`flow.ts`).
 */

/** Sections of the stretched road (the first level has 3). */
export const ALT_SECTIONS = 5

/** The kinds of the packs along the stretched road, section by section (the finale and the four with the key are the first level's own). */
export const ALT_PACKS: Readonly<Record<number, readonly string[]>> = {
  1: ['goblin', 'goblin'],
  3: ['wolf', 'wolfSire', 'wolfPup', 'wolfPup', 'wolf', 'wolf', 'wolf']
}
/**
 * The wolf pack is bigger than its fight (owner's batch of 2026-12-05): the last three of it are the drake's. As the pack wakes and is
 * about to fall on the hero, the drake strafes it and three of the grown wolves burn (`SkyDrake.strafe`); the fight is the four that
 * were always there (two grown wolves, two pups).
 */
export const ALT_DOOMED: Readonly<Record<number, number>> = { 3: 3 }

/** The ambush's section and its raiders (#218). */
export const ALT_AMBUSH_SECTION = 2
export const ALT_AMBUSH_KINDS: readonly string[] = ['banditRaider', 'banditRaider', 'banditRaider']
/**
 * The road after the ambush is long (the raiders must not be pulled into the three goblins' clearing): this many cells between the
 * two clearings' middles (the road's other steps are 11). On it: broken wheels, a purse, and a cart across the road near the goblins.
 */
export const ALT_GAP = 24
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

