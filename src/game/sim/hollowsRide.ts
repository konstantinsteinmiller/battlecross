import { stop } from './actors'
import { CELL, SOLID_LOW, setCellBit, type Grid } from './grid'
import type { Unit } from './types'
import type { Sim } from './world'

/**
 * ─── The Hollows' cart run to the King ───────────────────────────────────────
 *
 * Past the last goblin camp, a single track runs up a straight tunnel toward the Goblin King's hall (`zoneGen.ts` cuts it). A mine
 * cart waits at its foot: the hero climbs in (the Ride button, or the interact key), it rolls up the tunnel with nothing on the rails,
 * brakes at the far end, and he climbs out a few steps short of the hall. There is no lean and no hop here: the ride is the breather
 * before the boss, not a lesson (the Undercroft's three lanes are that, `undercroft.ts`).
 *
 * The freed gnomes do not climb in. They run after the cart, fall behind, and come back in from the bottom of the picture as the hero
 * climbs out: put on the rails `CATCH_UP_BACK` metres behind the stop, out of sight, they run up to him like followers who sprinted
 * after the cart.
 *
 * The tunnel stays walkable: a hero who walks past the cart still reaches the hall (no level hangs on the ride).
 */

/** What the plan lays (metres): the rails from the waiting cart (its middle) to where it stops, x, z pairs; where the hero steps out. */
export interface RidePlan {
  path: number[]
  out: { x: number; z: number }
}

export type RideStage = 'wait' | 'board' | 'ride' | 'alight' | 'done'

export interface RideState {
  path: number[]
  /** The rails' length (m). */
  len: number
  /** Metres the cart has run from its station, and how fast it runs (m/s). */
  s: number
  speed: number
  stage: RideStage
  /** Seconds in the stage. */
  t: number
  /** The hero stands by the waiting cart with no fight about him: the Ride button shows. */
  ready: boolean
  /** Where he climbed in from, and where he climbs out to. */
  from: { x: number; z: number }
  out: { x: number; z: number }
  /** The followers who ran after the cart (unit ids): they come back in from below at the stop. */
  left: number[]
}

/** Metres from the cart's middle within which the hero may climb in. */
export const RIDE_R = 2.6
/** No ride while an awake foe stands this close (the last camp's stragglers). */
export const RIDE_CALM = 10
/** The cart's top speed (m/s), how fast it gets there (a share of the gap per second), and the metres of braking at the end. */
export const RIDE_SPEED = 8.5
const RIDE_ACCEL = 1.4
const BRAKE_LEN = 6
/** Seconds to climb in and to climb out. */
export const BOARD_S = 0.8
export const ALIGHT_S = 0.7
/** Metres behind the stop, along the rails, where the gnomes left behind come back in (below the bottom of the picture). */
export const CATCH_UP_BACK = 11
/** The rider's seat over the ground (m): he stands in the car. */
const SEAT_LIFT = 0.5

const smooth = (k: number): number => k * k * (3 - 2 * k)
const clamp01 = (k: number): number => (k < 0 ? 0 : k > 1 ? 1 : k)

export const pathLength = (path: readonly number[]): number => {
  let len = 0
  for (let q = 2; q < path.length; q += 2) len += Math.hypot(path[q]! - path[q - 2]!, path[q + 1]! - path[q - 1]!)
  return len
}

/** Where the rails are `s` metres from the station (clamped to the run), and which way they head there (yaw, as `unit.facing`). */
export const railPoint = (path: readonly number[], s: number, out: { x: number; z: number; yaw: number }): { x: number; z: number; yaw: number } => {
  let left = Math.max(0, s)
  for (let q = 2; q < path.length; q += 2) {
    const ax = path[q - 2]!
    const az = path[q - 1]!
    const dx = path[q]! - ax
    const dz = path[q + 1]! - az
    const l = Math.hypot(dx, dz)
    if (left <= l || q === path.length - 2) {
      const k = l > 0 ? Math.min(1, left / l) : 0
      out.x = ax + dx * k
      out.z = az + dz * k
      out.yaw = Math.atan2(dx, dz)
      return out
    }
    left -= l
  }
  out.x = path[0] ?? 0
  out.z = path[1] ?? 0
  out.yaw = Math.PI
  return out
}

const at = { x: 0, z: 0, yaw: 0 }

/**
 * The standing cart is a thing to walk round: the cells whose middle lies under it are low solid while it stands (at its station,
 * then where it stopped), so the hero, the gnomes and their paths go round it. Only the cells under the car itself are taken.
 */
const parkCart = (g: Grid, r: Pick<RideState, 'path'>, s: number, on: boolean): void => {
  const p = railPoint(r.path, s, at)
  const fx = Math.sin(p.yaw)
  const fz = Math.cos(p.yaw)
  for (let i = Math.floor((p.x - 1.6) / CELL); i <= Math.floor((p.x + 1.6) / CELL); i++) {
    for (let j = Math.floor((p.z - 1.6) / CELL); j <= Math.floor((p.z + 1.6) / CELL); j++) {
      const dx = (i + 0.5) * CELL - p.x
      const dz = (j + 0.5) * CELL - p.z
      // Along the car and across it.
      const along = dx * fx + dz * fz
      const across = dx * fz - dz * fx
      if (Math.abs(along) <= 1.25 && Math.abs(across) <= 0.95) setCellBit(g, i, j, SOLID_LOW, on)
    }
  }
}

/** The ride's state from the plan (null: no ride here), the cart parked at its station. */
export const armRide = (plan: RidePlan | undefined, g: Grid): RideState | null => {
  if (!plan || plan.path.length < 4) return null
  const r: RideState = {
    path: plan.path.slice(), len: pathLength(plan.path), s: 0, speed: 0, stage: 'wait', t: 0, ready: false,
    from: { x: 0, z: 0 }, out: { ...plan.out }, left: []
  }
  parkCart(g, r, 0, true)
  return r
}

/** The cart is rolling with the hero in it (climbing in and out included): he neither fights nor walks. */
export const riding = (sim: Sim): boolean => {
  const st = sim.ride?.stage
  return st === 'board' || st === 'ride' || st === 'alight'
}

/** The hero stands by the waiting cart and may climb in now. */
export const canRide = (sim: Sim): boolean => !!sim.ride?.ready

const calm = (sim: Sim, u: Unit): boolean => !sim.units.some(e => e.alive && e.team === 1 && e.awake && Math.hypot(e.x - u.x, e.z - u.z) < RIDE_CALM)

/** Who rides with him: nobody. The followers (the freed gnomes, any minion) run after the cart and are left behind. */
const followersOf = (sim: Sim): number[] => sim.units
  .filter(u => u.alive && u.team === 0 && u !== sim.hero.unit && u.rank !== 'npc' && u.rank !== 'turret')
  .map(u => u.id)

/** Climb into the cart (the Ride button, the interact key). */
export const boardRide = (sim: Sim): boolean => {
  const r = sim.ride
  if (!r || !canRide(sim)) return false
  const h = sim.hero.unit
  parkCart(sim.grid, r, 0, false)
  r.stage = 'board'
  r.t = 0
  r.ready = false
  r.from = { x: h.x, z: h.z }
  r.left = followersOf(sim)
  h.hasGoal = false
  stop(h)
  sim.hero.order = { kind: 'none', targetId: 0, x: h.x, z: h.z }
  return true
}

/** The followers left at the station come back in from below the stop, along the rails, a step apart, and run up to him. */
const catchUp = (sim: Sim, r: RideState): void => {
  let k = 0
  for (const id of r.left) {
    const u = sim.get(id)
    if (!u || !u.alive) continue
    // One already close (a fast runner) is left where it is.
    if (Math.hypot(u.x - r.out.x, u.z - r.out.z) < CATCH_UP_BACK - 2) continue
    const p = railPoint(r.path, r.len - CATCH_UP_BACK - Math.floor(k / 2) * 1.1, at)
    const side = (k % 2 ? 1 : -1) * 0.85
    u.x = u.px = p.x + Math.cos(p.yaw) * side
    u.z = u.pz = p.z - Math.sin(p.yaw) * side
    u.facing = p.yaw
    u.vx = u.vz = 0
    u.hasGoal = false
    u.repathT = 0
    k++
  }
  r.left = []
}

/** Hold the hero in the car where it is now, standing up in it. */
const seat = (sim: Sim, r: RideState): void => {
  const hu = sim.hero.unit
  const p = railPoint(r.path, r.s, at)
  hu.x = p.x
  hu.z = p.z
  hu.vx = hu.vz = 0
  hu.facing = p.yaw
  hu.stunt = { lift: SEAT_LIFT, flip: 0, lean: 0 }
}

export const stepRide = (sim: Sim, dt: number): void => {
  const r = sim.ride
  if (!r || !sim.hero) return
  const h = sim.hero
  const hu = h.unit
  if (r.stage === 'wait') {
    const p = railPoint(r.path, 0, at)
    r.ready = hu.alive && !sim.ended && Math.hypot(hu.x - p.x, hu.z - p.z) < RIDE_R && calm(sim, hu)
    return
  }
  if (r.stage === 'done') return
  r.t += dt
  hu.noFight = true
  h.order = { kind: 'none', targetId: 0, x: hu.x, z: hu.z }
  if (r.stage === 'board') {
    // Over the side and in, in an arc; then the cart rolls.
    const k = clamp01(r.t / (BOARD_S * 0.75))
    const p = railPoint(r.path, 0, at)
    hu.x = r.from.x + (p.x - r.from.x) * smooth(k)
    hu.z = r.from.z + (p.z - r.from.z) * smooth(k)
    hu.facing = p.yaw
    hu.stunt = { lift: SEAT_LIFT * smooth(k) + Math.sin(Math.PI * k) * 1.1, flip: 0, lean: 0 }
    hu.anim = k > 0 && k < 1 ? 'cast' : 'idle'
    if (r.t >= BOARD_S) { r.stage = 'ride'; r.t = 0; r.speed = 0.8 }
    return
  }
  if (r.stage === 'ride') {
    const left = r.len - r.s
    const target = left < BRAKE_LEN ? Math.max(1.4, RIDE_SPEED * (left / BRAKE_LEN)) : RIDE_SPEED
    r.speed += (target - r.speed) * Math.min(1, dt * (left < BRAKE_LEN ? 5 : RIDE_ACCEL))
    r.s = Math.min(r.len, r.s + r.speed * dt)
    seat(sim, r)
    hu.anim = 'idle'
    if (r.s >= r.len - 0.05) { r.stage = 'alight'; r.t = 0; r.speed = 0; r.s = r.len }
    return
  }
  // Out over the side, onto the floor beside the stop.
  const k = clamp01((r.t - 0.05) / (ALIGHT_S * 0.75))
  const p = railPoint(r.path, r.len, at)
  hu.x = p.x + (r.out.x - p.x) * smooth(k)
  hu.z = p.z + (r.out.z - p.z) * smooth(k)
  hu.stunt = k >= 1 ? undefined : { lift: SEAT_LIFT * (1 - k) + Math.sin(Math.PI * k) * 1.0, flip: 0, lean: 0 }
  hu.anim = k > 0 && k < 1 ? 'cast' : 'idle'
  if (r.t >= ALIGHT_S) {
    r.stage = 'done'
    r.t = 0
    hu.noFight = false
    hu.stunt = undefined
    hu.hasGoal = false
    parkCart(sim.grid, r, r.len, true)
    catchUp(sim, r)
  }
}

/** Where the chevrons lead while the cart waits: the cart's side, where one climbs in. */
export const rideStation = (sim: Sim): { x: number; z: number } | null => {
  const r = sim.ride
  if (!r || r.stage !== 'wait') return null
  const p = railPoint(r.path, 0, at)
  return { x: p.x, z: p.z }
}

/**
 * A visit put back from its save (`snapshot.ts`): the grid was built afresh with the cart at its station. A cart that had left it stands
 * at the stop; a ride the save caught half-way is over (the hero stands where he climbs out, the gnomes come in behind him).
 */
export const settleRide = (sim: Sim): void => {
  const r = sim.ride
  if (!r || r.stage === 'wait') return
  parkCart(sim.grid, r, 0, false)
  if (r.stage !== 'done') {
    const hu = sim.hero.unit
    r.stage = 'done'
    r.t = 0
    r.s = r.len
    r.speed = 0
    hu.x = hu.px = r.out.x
    hu.z = hu.pz = r.out.z
    hu.noFight = false
    hu.stunt = undefined
    catchUp(sim, r)
  }
  parkCart(sim.grid, r, r.len, true)
}
