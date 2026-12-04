import { stop } from './actors'
import { CELL, SOLID_LOW, hasLineOfSight, setCellBit, type Grid } from './grid'
import type { Unit } from './types'
import { outOfReach, type Sim } from './world'

/**
 * ─── The Hollows' cart run to the King ───────────────────────────────────────
 *
 * Past the last goblin camp, a single track runs up a long straight tunnel toward the Goblin King's hall (`zoneGen.ts` cuts it). A mine
 * cart waits at its foot: the hero climbs in (the Ride button, or the interact key), it rolls up the tunnel, brakes at the far end, and he
 * climbs out a few steps short of the hall. The cart then waits up there: climbed into again, it takes him back down, and so on, both
 * ways, as often as he likes.
 *
 * On every run two flights of bats burst out behind him and sweep past (the Undercroft's, drawn by `rideProps.ts`). On the first run up
 * a small crate of dynamite stands on the rails three quarters of the way: a warning a moment before it comes into sight, then the world
 * runs at half speed while it is in sight (about 2.5 to 3 real seconds to it), and the jump (the interact key, the dodge key or the Jump
 * button) carries the cart over it as it gets there; the crate is knocked off the rails behind. Not jumped, the cart hits it: the crate
 * goes up, the cart burns where it stands, and the hero is thrown clear beside the rails (a tenth of his health) and walks the last
 * quarter. A burnt cart takes no one anywhere again.
 *
 * The freed gnomes do not climb in. On a run up they run after the cart, fall behind, and come back in from the bottom of the picture as
 * the hero climbs out: put on the rails `CATCH_UP_BACK` metres behind the stop, out of sight, they run up to him like followers who
 * sprinted after the cart. On a run down they walk down after him.
 *
 * The tunnel stays walkable: a hero who walks past the cart still reaches the hall (no level hangs on the ride).
 */

/** What the plan lays (metres): the rails from the waiting cart (its middle) to where it stops, x, z pairs; where the hero steps out. */
export interface RidePlan {
  path: number[]
  out: { x: number; z: number }
}

/** `wreck`: thrown clear of the burning cart; `done`: the cart is burnt and stays where it is. */
export type RideStage = 'wait' | 'board' | 'ride' | 'alight' | 'wreck' | 'done'

/** The dynamite crate of the first run up: on the rails; jumped as the cart gets there (`braced`: the jump is pressed); knocked off the
 *  rails behind (`cleared`); gone up with the cart (`blown`). */
export type CrateState = 'set' | 'braced' | 'cleared' | 'blown'

export interface RideState {
  path: number[]
  /** The rails' length (m). */
  len: number
  /** Metres the cart stands from the station (its foot), and how fast it runs (m/s, always forward along its run). */
  s: number
  speed: number
  stage: RideStage
  /** Seconds in the stage. */
  t: number
  /** The hero stands by the waiting cart with no fight about him: the Ride button shows. */
  ready: boolean
  /** Where he climbed in from (or the cart he was thrown out of), and where he climbs out at the top. */
  from: { x: number; z: number }
  out: { x: number; z: number }
  /** Where he climbs out at the foot (beside the station). */
  foot: { x: number; z: number }
  /** The end the cart waits at (0: the foot, 1: the top), and the way of the run under way or last made (1: up, -1: down). */
  end: 0 | 1
  dir: 1 | -1
  /** Runs begun. */
  runs: number
  /** The followers who ran after the cart (unit ids): on a run up they come back in from below at the stop. */
  left: number[]
  /** The dynamite crate (null: never laid, a save from before it): metres from the station, and how it fared. */
  crate: { s: number; state: CrateState } | null
  /** The crate's warning (the HUD's line): '' none, 'ahead' it is just ahead, 'jump' it is in sight (the world at half speed). */
  warn: '' | 'ahead' | 'jump'
  /** The world runs at half speed: the crate is in sight (the scene reads it). */
  slow: boolean
  /** Seconds left in the air (the jump over the crate). */
  air: number
  /** The bat flights of this run already sent. */
  bats: number
  /** Where he lands, thrown clear of the wreck. */
  land: { x: number; z: number }
}

/** Metres from the cart's middle within which the hero may climb in. */
export const RIDE_R = 3.2
/**
 * No ride while an awake foe he can see stands this close (the last camp's stragglers). One behind the rock, or one he cannot reach,
 * no longer keeps the cart shut (#playtest-weakspots round 2 #7: a goblin out of sight held the Ride prompt back at 1 m).
 */
export const RIDE_CALM = 7
/** The cart's top speed (m/s), how fast it gets there (a share of the gap per second), and the metres of braking at either end. */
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
/** The bat flights of a run: at these shares of the way. */
export const BAT_AT = [0.3, 0.55] as const
/** The crate: at this share of the rails (from the foot). */
export const CRATE_AT = 0.75
/** The crate comes into sight this many metres ahead: the world runs at half speed from here (half speed: about 2.8 real seconds to it). */
export const CRATE_SIGHT = 13
/** The warning comes this many metres earlier (about a second before it is in sight). */
export const CRATE_WARN = 22
/** The world's speed while the crate is in sight. */
export const CRATE_SLOW = 0.5
/** The cart's front meets the crate when its middle is this far short of it (m). */
const CRATE_HIT = 1.1
/** A braced jump leaves the rails this far short of the crate (m) and stays up this long (s): over it, and down past it. */
const LEAP_AT = 2.4
export const LEAP_S = 0.62
const LEAP_LIFT = 0.95
/** Thrown clear of the wreck: seconds in the air, how far ahead of the crate and to the side he lands (m), the share of his health it costs. */
export const THROWN_S = 0.95
const THROWN_AHEAD = 2.6
const THROWN_SIDE = 1.5
export const WRECK_HURT = 0.1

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
 * The standing cart is a thing to walk round: the cells whose middle lies under it are low solid while it stands (at either end, or
 * burnt where it hit the crate), so the hero, the gnomes and their paths go round it. Only the cells under the car itself are taken.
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

/** The crate on the rails is a thing to walk round too (one cell, low), until it is knocked off them or goes up. */
const parkCrate = (g: Grid, r: Pick<RideState, 'path' | 'crate'>, on: boolean): void => {
  if (!r.crate) return
  const p = railPoint(r.path, r.crate.s, at)
  setCellBit(g, Math.floor(p.x / CELL), Math.floor(p.z / CELL), SOLID_LOW, on)
}

/** Beside the station, on the side the hero climbs out at the top (the plan's `out` is to the right of the rails' end). */
const footOf = (path: readonly number[]): { x: number; z: number } => {
  const p = railPoint(path, 0, at)
  return { x: p.x + Math.cos(p.yaw) * 1.6, z: p.z - Math.sin(p.yaw) * 1.6 }
}

/** The ride's state from the plan (null: no ride here), the cart parked at its station. */
export const armRide = (plan: RidePlan | undefined, g: Grid): RideState | null => {
  if (!plan || plan.path.length < 4) return null
  const len = pathLength(plan.path)
  const r: RideState = {
    path: plan.path.slice(), len, s: 0, speed: 0, stage: 'wait', t: 0, ready: false,
    from: { x: 0, z: 0 }, out: { ...plan.out }, foot: footOf(plan.path), end: 0, dir: 1, runs: 0, left: [],
    crate: { s: len * CRATE_AT, state: 'set' }, warn: '', slow: false, air: 0, bats: 0, land: { x: 0, z: 0 }
  }
  parkCart(g, r, 0, true)
  parkCrate(g, r, true)
  return r
}

/** The cart is rolling with the hero in it (climbing in and out, and being thrown clear, included): he neither fights nor walks. */
export const riding = (sim: Sim): boolean => {
  const st = sim.ride?.stage
  return st === 'board' || st === 'ride' || st === 'alight' || st === 'wreck'
}

/** The hero stands by the waiting cart and may climb in now. */
export const canRide = (sim: Sim): boolean => !!sim.ride?.ready

/** The world's speed the ride asks for (1: none of its business). */
export const rideTimeScale = (sim: Sim): number => (sim.ride?.slow ? CRATE_SLOW : 1)

/** The crate is ahead and the jump may be pressed. */
export const canJump = (sim: Sim): boolean => {
  const r = sim.ride
  return !!r && r.stage === 'ride' && r.warn !== '' && r.crate?.state === 'set'
}

const calm = (sim: Sim, u: Unit): boolean => !sim.units.some(e => e.alive && e.team === 1 && e.awake && !outOfReach(e) &&
  Math.hypot(e.x - u.x, e.z - u.z) < RIDE_CALM && hasLineOfSight(sim.grid, u.x, u.z, e.x, e.z))

/** Who rides with him: nobody. The followers (the freed gnomes, any minion) run after the cart and are left behind. */
const followersOf = (sim: Sim): number[] => sim.units
  .filter(u => u.alive && u.team === 0 && u !== sim.hero.unit && u.rank !== 'npc' && u.rank !== 'turret')
  .map(u => u.id)

/** The metres the cart stands at, at an end. */
const endS = (r: RideState, end: 0 | 1): number => (end === 1 ? r.len : 0)

/** Climb into the cart (the Ride button, the interact key): up from the foot, down from the top. */
export const boardRide = (sim: Sim): boolean => {
  const r = sim.ride
  if (!r || !canRide(sim)) return false
  const h = sim.hero.unit
  parkCart(sim.grid, r, endS(r, r.end), false)
  r.stage = 'board'
  r.t = 0
  r.ready = false
  r.dir = r.end === 0 ? 1 : -1
  r.runs++
  r.bats = 0
  r.from = { x: h.x, z: h.z }
  r.left = r.dir === 1 ? followersOf(sim) : []
  h.hasGoal = false
  stop(h)
  sim.hero.order = { kind: 'none', targetId: 0, x: h.x, z: h.z }
  return true
}

/** The jump (the interact key, the dodge key, the Jump button) while the crate is ahead: the cart leaps it as it gets there. */
export const jumpRide = (sim: Sim): boolean => {
  const r = sim.ride
  if (!r || !canJump(sim)) return false
  r.crate!.state = 'braced'
  sim.emit({ t: 'ride', id: 'brace', n: 0, x: sim.hero.unit.x, z: sim.hero.unit.z })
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

/** Hold the hero in the car where it is now, standing up in it, facing the way it runs (and lifted with it over the crate). */
const seat = (sim: Sim, r: RideState): void => {
  const hu = sim.hero.unit
  const p = railPoint(r.path, r.s, at)
  hu.x = p.x
  hu.z = p.z
  hu.vx = hu.vz = 0
  hu.facing = r.dir === 1 ? p.yaw : p.yaw + Math.PI
  hu.stunt = { lift: SEAT_LIFT + rideLift(r), flip: 0, lean: 0 }
}

/** How high the cart is off the rails now (m): the jump's arc. */
export const rideLift = (r: Pick<RideState, 'air'>): number => (r.air > 0 ? Math.sin(Math.PI * (1 - r.air / LEAP_S)) * LEAP_LIFT : 0)

/** The cart hits the crate: it goes up, the cart burns where it stands, and he is thrown clear ahead and to the side. */
const blow = (sim: Sim, r: RideState): void => {
  const c = r.crate!
  c.state = 'blown'
  parkCrate(sim.grid, r, false)
  const hu = sim.hero.unit
  const p = railPoint(r.path, c.s, at)
  sim.emit({ t: 'ride', id: 'blow', n: 0, x: p.x, z: p.z })
  r.stage = 'wreck'
  r.t = 0
  r.speed = 0
  r.air = 0
  r.slow = false
  r.warn = ''
  r.s = c.s - CRATE_HIT
  r.from = { x: hu.x, z: hu.z }
  const q = railPoint(r.path, Math.min(r.len - 1, c.s + THROWN_AHEAD), at)
  r.land = { x: q.x + Math.cos(q.yaw) * THROWN_SIDE, z: q.z - Math.sin(q.yaw) * THROWN_SIDE }
  // Exactly a tenth of his health (no armour, no ward: the blast is the price of the missed jump), never the last of it.
  const hurt = Math.min(hu.s.maxHp * WRECK_HURT, hu.hp - 1)
  if (hurt > 0) {
    hu.hp -= hurt
    sim.emit({ t: 'hit', src: 0, tgt: hu.id, x: hu.x, z: hu.z, h: hu.h, skill: '', amount: Math.max(1, Math.round(hurt)), crit: false, type: 'true', heavy: true, toHero: true, killed: false, dot: false })
  }
}

/** The crate in the cart's way, this step (a run up only): the warning, the half speed, the jump, the hit. */
const stepCrate = (sim: Sim, r: RideState): void => {
  const c = r.crate
  if (!c || r.dir !== 1 || (c.state !== 'set' && c.state !== 'braced')) return
  const ahead = c.s - r.s
  if (ahead <= CRATE_WARN && r.warn === '') { r.warn = 'ahead'; sim.emit({ t: 'ride', id: 'warn', n: 0, x: sim.hero.unit.x, z: sim.hero.unit.z }) }
  if (ahead <= CRATE_SIGHT && !r.slow) { r.warn = 'jump'; r.slow = true; sim.emit({ t: 'ride', id: 'sight', n: 0, x: sim.hero.unit.x, z: sim.hero.unit.z }) }
  if (c.state === 'braced' && r.air <= 0 && ahead <= LEAP_AT) {
    r.air = LEAP_S
    sim.emit({ t: 'ride', id: 'leap', n: 0, x: sim.hero.unit.x, z: sim.hero.unit.z })
  }
  // Over it: knocked off the rails by the back wheels, and the world back to speed.
  if (r.air > 0 && r.s > c.s + 0.6) {
    c.state = 'cleared'
    parkCrate(sim.grid, r, false)
    r.slow = false
    r.warn = ''
    const p = railPoint(r.path, c.s, at)
    sim.emit({ t: 'ride', id: 'clear', n: 0, x: p.x, z: p.z })
    return
  }
  if (r.air <= 0 && ahead <= CRATE_HIT) blow(sim, r)
}

export const stepRide = (sim: Sim, dt: number): void => {
  const r = sim.ride
  if (!r || !sim.hero) return
  const h = sim.hero
  const hu = h.unit
  if (r.stage === 'wait') {
    const p = railPoint(r.path, endS(r, r.end), at)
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
    const p = railPoint(r.path, r.s, at)
    hu.x = r.from.x + (p.x - r.from.x) * smooth(k)
    hu.z = r.from.z + (p.z - r.from.z) * smooth(k)
    hu.facing = r.dir === 1 ? p.yaw : p.yaw + Math.PI
    hu.stunt = { lift: SEAT_LIFT * smooth(k) + Math.sin(Math.PI * k) * 1.1, flip: 0, lean: 0 }
    hu.anim = k > 0 && k < 1 ? 'cast' : 'idle'
    if (r.t >= BOARD_S) { r.stage = 'ride'; r.t = 0; r.speed = 0.8 }
    return
  }
  if (r.stage === 'ride') {
    const goal = endS(r, r.dir === 1 ? 1 : 0)
    const left = Math.abs(goal - r.s)
    const target = left < BRAKE_LEN ? Math.max(1.4, RIDE_SPEED * (left / BRAKE_LEN)) : RIDE_SPEED
    r.speed += (target - r.speed) * Math.min(1, dt * (left < BRAKE_LEN ? 5 : RIDE_ACCEL))
    r.s = Math.max(0, Math.min(r.len, r.s + r.dir * r.speed * dt))
    if (r.air > 0) {
      r.air = Math.max(0, r.air - dt)
      if (r.air === 0) sim.emit({ t: 'ride', id: 'land', n: 0, x: hu.x, z: hu.z })
    }
    // Two flights of bats on the way, out of the dark behind him.
    const done = r.dir === 1 ? r.s / r.len : 1 - r.s / r.len
    if (r.bats < BAT_AT.length && done >= BAT_AT[r.bats]!) {
      sim.emit({ t: 'ride', id: 'bats', n: r.bats + (r.dir === 1 ? 0 : 2), x: hu.x, z: hu.z })
      r.bats++
    }
    stepCrate(sim, r)
    if (r.stage !== 'ride') return
    seat(sim, r)
    hu.anim = 'idle'
    if (Math.abs(goal - r.s) <= 0.05) { r.stage = 'alight'; r.t = 0; r.speed = 0; r.s = goal; r.air = 0 }
    return
  }
  if (r.stage === 'wreck') {
    // Thrown clear in a tumbling arc, over the side and down ahead of the burning cart.
    const k = clamp01(r.t / THROWN_S)
    hu.x = r.from.x + (r.land.x - r.from.x) * smooth(k)
    hu.z = r.from.z + (r.land.z - r.from.z) * smooth(k)
    hu.stunt = k >= 1 ? undefined : { lift: SEAT_LIFT * (1 - k) + Math.sin(Math.PI * k) * 1.8, flip: -Math.PI * 2 * smooth(k), lean: 0 }
    hu.anim = 'idle'
    if (r.t >= THROWN_S) {
      r.stage = 'done'
      r.t = 0
      hu.x = hu.px = r.land.x
      hu.z = hu.pz = r.land.z
      hu.noFight = false
      hu.stunt = undefined
      hu.hasGoal = false
      parkCart(sim.grid, r, r.s, true)
      r.left = []
      sim.emit({ t: 'ride', id: 'thrown', n: 0, x: hu.x, z: hu.z })
    }
    return
  }
  // Out over the side, onto the floor beside the stop (the top) or the station (the foot).
  const up = r.dir === 1
  const out = up ? r.out : r.foot
  const k = clamp01((r.t - 0.05) / (ALIGHT_S * 0.75))
  const p = railPoint(r.path, r.s, at)
  hu.x = p.x + (out.x - p.x) * smooth(k)
  hu.z = p.z + (out.z - p.z) * smooth(k)
  hu.stunt = k >= 1 ? undefined : { lift: SEAT_LIFT * (1 - k) + Math.sin(Math.PI * k) * 1.0, flip: 0, lean: 0 }
  hu.anim = k > 0 && k < 1 ? 'cast' : 'idle'
  if (r.t >= ALIGHT_S) {
    r.stage = 'wait'
    r.t = 0
    r.end = up ? 1 : 0
    hu.noFight = false
    hu.stunt = undefined
    hu.hasGoal = false
    parkCart(sim.grid, r, r.s, true)
    if (up) catchUp(sim, r)
    r.left = []
  }
}

/** Where the chevrons lead while the cart waits at its foot and has never run: the cart's side, where one climbs in. */
export const rideStation = (sim: Sim): { x: number; z: number } | null => {
  const r = sim.ride
  if (!r || r.stage !== 'wait' || r.end !== 0 || r.runs > 0) return null
  const p = railPoint(r.path, 0, at)
  return { x: p.x, z: p.z }
}

/** The run up has been made (ridden to the top, or ended in the wreck): the way to the King no longer goes by the cart. */
export const rodeUp = (sim: Sim): boolean => {
  const r = sim.ride
  return !!r && r.runs > 0
}

/**
 * A visit put back from its save (`snapshot.ts`) or from the boss's door: the grid was built afresh with the cart at its station. A run
 * the save caught half-way is over (up: the hero stands where he climbs out at the top and the gnomes come in behind him; down: beside
 * the station; thrown clear: where he lands); the cart stands where it ended, a crate still on the rails is gone (its run was made).
 * A save from before the crate and the way back (no `end`) reads as a cart at the top after its one run.
 */
export const settleRide = (sim: Sim): void => {
  const r = sim.ride
  if (!r) return
  parkCart(sim.grid, r, 0, false)
  // Older saves: one run up and the stop.
  if ((r as Partial<RideState>).end === undefined) {
    const old = r.stage as string
    r.foot = footOf(r.path)
    r.end = old === 'wait' ? 0 : 1
    r.dir = 1
    r.runs = old === 'wait' ? 0 : 1
    r.crate = old === 'wait' ? { s: r.len * CRATE_AT, state: 'set' } : null
    r.warn = ''
    r.slow = false
    r.air = 0
    r.bats = 0
    r.land = { x: 0, z: 0 }
    if (old === 'done') { r.stage = 'wait'; r.s = r.len }
  }
  const hu = sim.hero.unit
  if (r.stage === 'board' || r.stage === 'ride' || r.stage === 'alight') {
    const up = r.dir === 1
    r.stage = 'wait'
    r.t = 0
    r.end = up ? 1 : 0
    r.s = endS(r, r.end)
    r.speed = 0
    r.air = 0
    r.slow = false
    r.warn = ''
    if (r.crate && (r.crate.state === 'set' || r.crate.state === 'braced') && up) r.crate.state = 'cleared'
    const out = up ? r.out : r.foot
    hu.x = hu.px = out.x
    hu.z = hu.pz = out.z
    hu.noFight = false
    hu.stunt = undefined
    if (up) catchUp(sim, r)
    r.left = []
  } else if (r.stage === 'wreck') {
    r.stage = 'done'
    r.t = 0
    hu.x = hu.px = r.land.x
    hu.z = hu.pz = r.land.z
    hu.noFight = false
    hu.stunt = undefined
    r.left = []
  }
  parkCart(sim.grid, r, r.stage === 'done' ? r.s : endS(r, r.end), true)
  parkCrate(sim.grid, r, !!r.crate && (r.crate.state === 'set' || r.crate.state === 'braced'))
}
