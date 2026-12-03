import { CAR_PITCH, LANE_OFFS, OBSTACLE_AT, RUN_UP, SEGMENTS, SEG_LEN, XOVER_LEN, BRAKE_LEN } from '../data/undercroft'
import { CART_END_Z, CART_START_Z, LANE_X, ROOMS } from './undercroftMap'
import { CELL } from './grid'

/**
 * ─── The mine track (roadmap #EXT-1) ────────────────────────────────────────
 *
 * Three rail lanes side by side and, every `SEG_LEN` metres, a crossover where the cart can be thrown over to the next lane. The
 * cart cannot leave the rails: where it is, how it points and how it leans are pure functions of how far it has run (`z`) and the
 * lanes chosen so far (`route`), for the lead car, the cars coupled behind it and the drawing of the rails alike.
 */

/** Where the waiting train's front car stands. */
export const TRAIN_Z = CART_START_Z - 9
/** Where a crossover starts and ends (z, running north: smaller), and where the stretch's obstacles stand. */
export const xoverStart = (k: number): number => TRAIN_Z - RUN_UP - k * SEG_LEN
export const xoverEnd = (k: number): number => xoverStart(k) - XOVER_LEN
export const stretchZ = (k: number): number => xoverEnd(k) - OBSTACLE_AT
/**
 * The robbed caravans' loot, stacked beside the rails (#254): a bay in the wall's margin of each stretch between the crossovers,
 * level with the stretch's obstacles, west and east in turn; its contents (`kind`) are the caravan it was taken from, the last
 * (the nearest the stash) the one robbed on the road above. `x` is the bay's middle, `side` -1 west, +1 east; it runs 4.4 m
 * along the wall. The lanes' outer rails stay a metre clear.
 */
export const LOOT_KINDS = ['spice', 'cheese', 'coal', 'wheel', 'grain', 'guards'] as const
export type LootKind = typeof LOOT_KINDS[number]
export const BAY_LEN = 4.4
export const LOOT_BAYS: ReadonlyArray<{ x: number; z: number; side: number; kind: LootKind }> = LOOT_KINDS.map((kind, k) => {
  const side = k % 2 ? 1 : -1
  return { x: side < 0 ? ROOMS.cart.i0 * CELL + 0.85 : (ROOMS.cart.i1 + 1) * CELL - 0.85, z: stretchZ(k), side, kind }
})
/** A bay's spot `w` metres out from the wall's foot and `l` along the rails (the renderer lays its loot by it). */
export const bayAt = (b: { x: number; z: number; side: number }, w: number, l: number): { x: number; z: number } => ({ x: b.x + b.side * (0.55 - w), z: b.z + l })
/** Each bay's purse (#254, lootable): at its front corner toward the rails, its south end (the end the train meets first). */
export const BAY_PURSE_W = 1.75
export const BAY_PURSE_L = 1.6
export const bayPurse = (b: { x: number; z: number; side: number }): { x: number; z: number } => bayAt(b, BAY_PURSE_W, BAY_PURSE_L)

/** Where the cart stops, and where the brakes begin. */
export const STOP_Z = CART_END_Z + 2.5
export const BRAKE_Z = CART_END_Z + BRAKE_LEN

export interface RailPoint {
  /** Sideways from the middle lane (m). */
  off: number
  /** d(off)/dz: how the rail runs across the track here, for the cart's heading. */
  slope: number
  /** Which way the body leans in the curve (-1..1, + = toward +x); the drawing scales it by speed. */
  lean: number
  /** The lane he is on (the nearer one inside a crossover). */
  lane: number
}

/** The lane a crossover leaves from: the one chosen by the one before it (the middle one at the start). */
const fromLane = (route: readonly number[], k: number): number => (k === 0 ? 1 : route[k - 1]! >= 0 ? route[k - 1]! : 1)

export const railAt = (route: readonly number[], z: number): RailPoint => {
  let lane = 1
  for (let k = 0; k < SEGMENTS; k++) {
    const s = xoverStart(k)
    const e = xoverEnd(k)
    const from = fromLane(route, k)
    const to = route[k]! >= 0 ? route[k]! : from
    if (z > s) return { off: LANE_OFFS[from]!, slope: 0, lean: 0, lane: from }
    if (z >= e) {
      const t = (s - z) / XOVER_LEN
      const a = LANE_OFFS[from]!
      const d = LANE_OFFS[to]! - a
      return {
        off: a + d * t * t * (3 - 2 * t),
        slope: (-d * 6 * t * (1 - t)) / XOVER_LEN,
        lean: d === 0 ? 0 : -Math.sign(d) * (1 - 2 * t),
        lane: t < 0.5 ? from : to
      }
    }
    lane = to
  }
  return { off: LANE_OFFS[lane]!, slope: 0, lean: 0, lane }
}

export interface CarPose { x: number; z: number; yaw: number; lean: number; lane: number }

/** The most a car rolls in a crossover (rad), at full speed. */
export const MAX_ROLL = 0.2

/** Car `j` of the train (0: the hero's) when the lead has run to `z` on `route` at `speed` (a share of the top speed's worth in m/s). */
export const carPose = (route: readonly number[], z: number, j: number, speedShare: number): CarPose => {
  const zj = z + j * CAR_PITCH
  const r = railAt(route, zj)
  return { x: LANE_X + r.off, z: zj, yaw: Math.atan(r.slope), lean: r.lean * MAX_ROLL * Math.min(1, speedShare), lane: r.lane }
}
