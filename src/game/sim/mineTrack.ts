import { CAR_PITCH, LANE_OFFS, OBSTACLE_AT, RUN_UP, SEGMENTS, SEG_LEN, XOVER_LEN, BRAKE_LEN } from '../data/undercroft'
import { CART_END_Z, CART_START_Z, LANE_X } from './undercroftMap'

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
