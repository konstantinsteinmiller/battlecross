/**
 * ─── The Smugglers' Undercroft (roadmap #EXT-1) ─────────────────────────────
 *
 * After the first level's cage opens, the ground answers: a second, bigger trapdoor (the Bandit Chief's wagon floor) drops the
 * hero and the freed teachers into the smugglers' tunnels under the road. Four beats, about three minutes:
 *
 *   corridor   a dark way where only a lit radius shows; wall braziers light as the hero passes
 *   cart run   a rail lane: the hero rides at speed, rolls over rolling barrels and rail gaps
 *   stash      three chests, one of them trapped behind a pressure plate
 *   warden     the Tunnel Warden, a drill-armed brute; lure his charge into the rotten pillars
 *
 * The reward is the smugglers' purse, an epic piece, and the tunnel out: it comes up under Sunford's smithy (the map is skipped).
 */

import { TEACHERS_SOLD } from './quests'

export const UNDER_FLAG = 'undercroftDone'
/** Offered once: a hero who skipped or finished it is never dropped again. Nor one who sold the teachers it is the way out for (#286). */
export const underDue = (has: (flag: string) => boolean): boolean => !has(UNDER_FLAG) && !has(TEACHERS_SOLD)

/** The cart: top speed (m/s), how fast it gets there, what a barrel and a rail gap cost (share of max health), and the slow after one. */
export const CART_SPEED = 10.5
export const CART_ACCEL = 5
export const BARREL_HIT = 0.08
export const GAP_HIT = 0.1
export const CART_STUMBLE = 0.4
/** Seconds the hero is untouchable after a hit. */
export const CART_GRACE = 0.9
/**
 * The track: a cart cannot steer, it rides rails. Three rail lanes lie side by side; every `SEG_LEN` metres a crossover (`XOVER_LEN` long)
 * lets the cart move over to the next lane, and the player's lean picks which way the points are thrown. A barrel or a gap blocks one
 * lane in each stretch between two crossovers, so every one is dodged by choosing a lane, or hopped over.
 */
export const LANE_OFFS = [-1.9, 0, 1.9] as const
export const SEG_LEN = 18
export const XOVER_LEN = 6
/** How many stretches (crossover + clear run + obstacles) the ride has, and the run-up before the first crossover (m). */
export const SEGMENTS = 6
export const RUN_UP = 16
/**
 * Where the obstacles of a stretch stand: metres past the crossover's end. Close behind it (it was 6): the barrel a crossover leads
 * to is in the picture while the lane is still to be chosen, so choosing well is what clears it (owner, 2026-12-14).
 */
export const OBSTACLE_AT = 3
/**
 * "Barrel ahead!" (owner, 2026-12-14): the knight calls it when a barrel stands in the lane the train is about to take, while the
 * crossover before it is this far off or nearer (m), so there is time to lean the other way; once a stretch.
 */
export const BARREL_WARN_M = 15
/** The rail gap's length (m). */
export const GAP_LEN = 2.6
/** The cars: the length from one to the next (m), and how many ride behind the hero's. */
export const CAR_PITCH = 2.9
export const CARS_BEHIND = 2
/** The metres before the track's end where the brakes bite. */
export const BRAKE_LEN = 15
/** Getting in (s), the hop over the hazards (airborne s, then when the next may start), and getting out (s). */
export const BOARD_S = 1.15
export const HOP_S = 0.85
export const HOP_GAP = 1.1
/** #playtest-weakspots #6: the first barrels the train runs into cost nothing (it still stumbles), and the hop lesson stops the
 *  world this far (m, rim to rim) short of the first barrel in the hero's lane. */
export const FREE_HITS = 2
export const HOP_LESSON_AHEAD = 1.4
export const ALIGHT_S = 0.8
/** The hero may climb in when this near the front cart (m). */
export const RIDE_R = 4.2
/** What stands in each stretch: the lane and what it is (a free middle lane is left when two are blocked). Barrels only: a black gap in the rails read as a hole in the ground, and the line it drew ("watch the barrels") did not fit it. */
export const STRETCHES: ReadonlyArray<ReadonlyArray<{ lane: 0 | 1 | 2; kind: 'barrel' | 'gap' }>> = [
  [{ lane: 1, kind: 'barrel' }],
  [{ lane: 0, kind: 'barrel' }],
  [{ lane: 2, kind: 'barrel' }],
  [{ lane: 0, kind: 'barrel' }, { lane: 2, kind: 'barrel' }],
  [{ lane: 1, kind: 'barrel' }],
  [{ lane: 0, kind: 'barrel' }, { lane: 2, kind: 'barrel' }]
]

/** The braziers light when the hero is this near (m). */
export const BRAZIER_R = 6

/** The stash: gold in each chest at level `l`, and the trapped one's share. */
export const stashGold = (level: number, k: number): number => Math.round((70 + level * 16) * (k === 2 ? 2.4 : 1 + k * 0.3))
/** The pressure plate's drop: a share of the hero's health, and the warning (s). */
export const PLATE_HIT = 0.12

/** A loot bay's purse beside the rails (#254), grabbed from the train in the lane beside it: six on a ride. */
export const bayGold = (level: number): number => Math.round(18 + level * 5)

/** The smugglers' purse paid at the end, and the experience (a share of the level's bar). */
export const underPurse = (level: number): number => 220 + level * 55
export const UNDER_XP = 0.45
/** The skill the teachers give the hero for freeing them: the pyromancer's first, a fire he can throw (#EXT-1). */
export const UNDER_GIFT_SKILL = 'fireball'

/**
 * The Bore Mole (#251): the drills of its cone (how many, the cone's half angle in radians, their speed and reach), the dive (seconds under the
 * ground, the last of them with the place shown on the floor; the blow's radius), the ground slam (its radius, the cage of stone's radius in cells
 * and how long it holds) and how long it lies open after coming up.
 */
export const MOLE = {
  cone: { count: 5, count2: 7, half: 0.42, speed: 14, range: 15 },
  // bore: the drill into the floor (the hole opens, the body goes in head first), then the run under the floor, then the place shown (lock), then
  // it comes up (`up` seconds, head first). `hole`: how long each hole stays open (the one it went in by and the one it comes up by).
  dive: { under: 2.6, lock: 0.95, bore: 0.7, up: 0.55, radius: 3.4, sink: -4.2, speed: 9, open: 1.8, hole: 3, holeR: 1.9 },
  // far: a hero this far off (m) is not left alone: the slam finds him there and the dive always follows.
  slam: { radius: 3.2, cage: 2, hold: 3, far: 9, farEvery: 6 }
} as const
