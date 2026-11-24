import { moveSpeedOf } from './combat'
import { setGoal, stop, turnToward, walk } from './actors'
import { angleTo, type Sim } from './world'
import type { Unit } from './types'

/**
 * ─── A party that walks like people ──────────────────────────────────────────
 *
 * The freed teachers who come along with the hero (the Undercroft) follow him the way a group of people does: each has a place of
 * their own behind and beside him (never one line), that place drifts a little, each one has their own pace and their own reaction
 * time (nobody sets off the instant he does), and each speeds up from a stand and slows down into one, so the legs start and end
 * with the body (the rig's stride runs on the speed they have). At rest they turn to him, easing round, not snapping.
 */

interface Follower {
  /** The speed now (m/s): eased toward what the gap asks for. */
  speed: number
  /** Seconds the hero has been on the move while this one stood waiting (their reaction time counts it up). */
  wait: number
  /** Seconds to the next try at the way. */
  repath: number
  /** Walking, with the hysteresis that keeps a follower from flickering at the edge of its place. */
  going: boolean
}

const followers = new WeakMap<Unit, Follower>()

/** Their places, sideways and behind the hero (m), one per follower; the Undercroft has four. */
const SLOTS: ReadonlyArray<readonly [number, number]> = [[-1.5, 2.3], [1.7, 3.2], [-0.5, 4.4], [1.2, 5.5]]
/** Each one's reaction time (s) and pace (a share of the hero's own speed): no two alike. */
const REACT = [0.28, 0.5, 0.78, 1.05]
const PACE = [1.04, 0.96, 1.08, 0.92]
const ACCEL = 4.2
const DECEL = 5.6
/** The gap (m) that sets one off, and that lets one stop. */
const GO = 1.25
const STOP = 0.55

/** The way the hero is heading: eased, and kept while he stands (they trail where he was going, not where he last looked). */
const headings = new WeakMap<Sim, { yaw: number; t: number }>()
const headingOf = (sim: Sim): number => {
  const h = sim.hero.unit
  let s = headings.get(sim)
  if (!s) { s = { yaw: Math.PI, t: -1 }; headings.set(sim, s) }
  if (s.t !== sim.time) {
    s.t = sim.time
    if (Math.hypot(h.vx, h.vz) > 0.4) s.yaw = turnToward(s.yaw, Math.atan2(h.vx, h.vz), 0.09)
  }
  return s.yaw
}

/** Where follower `k` wants to be (the hero's place of the moment, and their own slot drifting about it). */
export const partySpot = (sim: Sim, k: number): { x: number; z: number } => {
  const h = sim.hero.unit
  const yaw = headingOf(sim)
  const slot = SLOTS[k % SLOTS.length]!
  const side = slot[0] + Math.sin(sim.time * 0.37 + k * 1.7) * 0.35
  const back = slot[1] + Math.sin(sim.time * 0.29 + k * 2.3) * 0.45
  const fx = Math.sin(yaw)
  const fz = Math.cos(yaw)
  // Behind him: against his heading; sideways: across it.
  return { x: h.x - fx * back + fz * side, z: h.z - fz * back - fx * side }
}

/**
 * One step of follower `k` toward `spot` (default: its place round the hero). Returns true while it is on the move.
 * `look`: where they face at rest (default: the hero).
 */
export const followStep = (sim: Sim, t: Unit, k: number, dt: number, spot = partySpot(sim, k), look?: { x: number; z: number }): boolean => {
  let f = followers.get(t)
  if (!f) { f = { speed: 0, wait: 0, repath: 0, going: false }; followers.set(t, f) }
  const h = sim.hero.unit
  const gap = Math.hypot(spot.x - t.x, spot.z - t.z)
  const heroMoving = Math.hypot(h.vx, h.vz) > 0.3
  const top = moveSpeedOf(h) * (PACE[k % PACE.length] ?? 1) * (gap > 6 ? 1.35 : 1)
  // Set off after the reaction time (at once if they have been left far behind); stop only once nearly there.
  if (!f.going) {
    f.wait = gap > GO ? f.wait + dt : 0
    if (gap > GO && (f.wait >= (REACT[k % REACT.length] ?? 0.4) || !heroMoving || gap > 5)) f.going = true
  } else if (gap < STOP) f.going = false
  // How fast the gap asks them to go: slowly when near, up to the hero's own pace (a touch more to catch up).
  const want = f.going ? Math.min(top, 0.9 + (gap - STOP) * 1.25) : 0
  f.speed += Math.max(-DECEL * dt, Math.min(ACCEL * dt, want - f.speed))
  if (f.speed > 0.06) {
    f.repath -= dt
    if (f.repath <= 0 || !t.hasGoal) { f.repath = 0.35; setGoal(sim, t, spot.x, spot.z) }
    walk(sim, t, dt, f.speed / Math.max(0.5, moveSpeedOf(t)))
    t.anim = 'walk'
    return true
  }
  // At rest: the legs have stopped with the body; they turn to him, easing round.
  f.speed = 0
  stop(t)
  t.anim = 'idle'
  const to = look ?? h
  t.facing = turnToward(t.facing, angleTo(t.x, t.z, to.x, to.z), dt * 4.5)
  return false
}

/** Forget a follower's state (the cars took them; the fall began again). */
export const resetFollower = (t: Unit): void => { followers.delete(t) }
