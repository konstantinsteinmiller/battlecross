import { setGoal, stop, walk } from './actors'
import { moveSpeedOf } from './combat'
import { isSolidAt, nearestOpen } from './grid'
import { openChest } from './interact'
import { spawnEnemy } from './spawn'
import type { ChestState, Sim, ThiefRun } from './world'
import type { ZonePlan } from './zoneGen'

/**
 * ─── The chest thief (#Event-Analysis round 3, C: "the 40 seconds after the slam") ───
 *
 * In the 0.14.0 fit test a fifth of the players who beat the goblin rush left in the next 40 seconds: no foe in them, the first chest
 * off the screen up the road, a straw dummy and an ore rock after eight goblins had just blown apart. Now the one goblin who did not
 * charge crouches behind that chest, and as the rush is beaten (the Shield Slam, or the last one felled) he grabs it, holds it over
 * his head and runs up the road toward the trapdoor. The goal reads "Catch the thief!" and the chevrons follow him. He is slower
 * than the hero, stops short of the trapdoor (cornered, darting away from the hero twice at most), and one blow fells him: the chest
 * drops at his feet and bursts open with its blade, which goes on at once.
 *
 * Plain bookkeeping on the sim: his run is kept on the chest (`ChestState.thief`), so a saved visit keeps it; `tests/game/thief.test.ts`
 * pins the rules.
 */

/** His pace, against the hero's own: the hero catches him. */
export const THIEF_PACE = 0.8
/** He stops this far short of the trapdoor's middle (m): never on the hatch, and the raiders are still to come. */
export const THIEF_STOP_M = 7
/** From the rush beaten to the chest in his hands, and from that to his first step (s). */
export const THIEF_GRAB_S = 0.45
export const THIEF_OFF_S = 0.35
/** Cornered, he darts away when the hero comes this near (m), this far (m), at most this many times. */
export const THIEF_DART_NEAR = 3.2
export const THIEF_DART_M = 3.5
export const THIEF_DARTS = 2
/** A dart is given up after this long (s). */
const THIEF_DART_MAX_S = 1.4
/** Where he crouches: this far behind the chest (m), on the side away from where the hero opens it. */
const HIDE_BACK = 0.95

const out: [number, number] = [0, 0]

/** The chest he takes: the first level's first chest, while nobody has opened it. */
const firstChest = (sim: Sim): ChestState | undefined => sim.chests.find(c => c.role === 'tutorial')

/** His run, if this visit has one. */
export const thiefRun = (sim: Sim): ThiefRun | undefined => firstChest(sim)?.thief

/** He is off with the chest (running or cornered): the goal is to catch him. Where he is. */
export const thiefFleeing = (sim: Sim): { x: number; z: number } | null => {
  const r = thiefRun(sim)
  if (!r || (r.phase !== 'grab' && r.phase !== 'run' && r.phase !== 'cornered')) return null
  const u = sim.live(r.id)
  return u ? { x: u.x, z: u.z } : null
}

/**
 * The stretched first level with its rush round the landing: the thief crouches behind the first chest. Called last when the zone
 * is populated (his spawn rolls the sim's dice, so nothing laid after it changes). False when there is no such chest or rush.
 */
export const armThief = (sim: Sim, plan: ZonePlan): boolean => {
  const c = firstChest(sim)
  const p0 = plan.packs[0]
  const trap = plan.packs.find(p => !!p.ambush)
  if (!c || c.state !== 'closed' || !p0?.rush?.length || !trap || c.thief) return false
  const bx = c.x - c.sx
  const bz = c.z - c.sz
  const bl = Math.hypot(bx, bz) || 1
  let x = c.x + (bx / bl) * HIDE_BACK
  let z = c.z + (bz / bl) * HIDE_BACK
  if (isSolidAt(sim.grid, x, z) && nearestOpen(sim.grid, x, z, out, 3)) { x = out[0]; z = out[1] }
  const u = spawnEnemy(sim, 'goblin', x, z, -1)
  if (!u) return false
  u.x = u.px = x
  u.z = u.pz = z
  u.thief = true
  u.scripted = true
  u.carried = true
  u.truce = true
  u.awake = false
  u.hp = u.s.maxHp = 1
  u.facing = Math.atan2(c.x - x, c.z - z)
  u.anim = 'idle'
  // He stops short of the trapdoor, on the side he comes from.
  const tx = trap.x
  const tz = trap.z
  const dx = c.x - tx
  const dz = c.z - tz
  const dl = Math.hypot(dx, dz) || 1
  let x1 = tx + (dx / dl) * THIEF_STOP_M
  let z1 = tz + (dz / dl) * THIEF_STOP_M
  if (isSolidAt(sim.grid, x1, z1) && nearestOpen(sim.grid, x1, z1, out, 6)) { x1 = out[0]; z1 = out[1] }
  c.thief = { id: u.id, phase: 'hide', t: 0, x1, z1, darts: 0, lx: x, lz: z }
  return true
}

/**
 * The rush is beaten: the Shield Slam among them, or the last of them felled. (Not by its group: the fallen leave `sim.units` once
 * their bodies fade, and with them the only way to find the group.) False on a level with no rush.
 */
export const rushBeaten = (sim: Sim): boolean => {
  if (sim.rushSlammed) return true
  let any = false
  for (const u of sim.units) {
    if (!u.rush) continue
    if (u.alive) return false
    any = true
  }
  return any || !!sim.chests.find(c => c.role === 'tutorial')?.thief && thiefRun(sim)!.phase !== 'hide'
}

/** Off at his pace (a share of the hero's). */
const paceOf = (sim: Sim, u: NonNullable<ReturnType<Sim['live']>>): number => {
  const own = moveSpeedOf(u)
  return own > 0 ? (THIEF_PACE * moveSpeedOf(sim.hero.unit)) / own : 1
}

/** Every step. */
export const stepThief = (sim: Sim, dt: number): void => {
  const c = firstChest(sim)
  const r = c?.thief
  if (!c || !r || r.phase === 'caught') return
  const u = sim.get(r.id)
  // Felled: the chest drops where he stood and bursts open (its blade goes on at once, `zoneMode`).
  if (!u || !u.alive) {
    r.phase = 'caught'
    const h = sim.hero.unit
    c.x = r.lx
    c.z = r.lz
    const dx = h.x - c.x
    const dz = h.z - c.z
    const dl = Math.hypot(dx, dz) || 1
    c.sx = c.x + (dx / dl) * 1.1
    c.sz = c.z + (dz / dl) * 1.1
    c.state = 'closed'
    openChest(sim, c)
    return
  }
  r.lx = u.x
  r.lz = u.z
  r.t += dt
  if (sim.ended || !sim.hero.unit.alive) { stop(u); return }
  if (r.phase === 'hide') {
    if (!rushBeaten(sim)) return
    // Up with the chest: it is his now (nobody opens it), and he is fair game.
    r.phase = 'grab'
    r.t = 0
    c.state = 'hidden'
    u.truce = false
    u.awake = true
    u.facing = Math.atan2(r.x1 - u.x, r.z1 - u.z)
    sim.emit({ t: 'thief', id: 'grab', unit: u.id, x: u.x, z: u.z })
    return
  }
  if (r.phase === 'grab') {
    if (r.t < THIEF_GRAB_S + THIEF_OFF_S) return
    r.phase = 'run'
    r.t = 0
    setGoal(sim, u, r.x1, r.z1)
    return
  }
  const h = sim.hero.unit
  const near = Math.hypot(h.x - u.x, h.z - u.z)
  if (r.phase === 'run') {
    u.anim = 'walk'
    if (walk(sim, u, dt, paceOf(sim, u)) && Math.hypot(r.x1 - u.x, r.z1 - u.z) > 0.5) return
    r.phase = 'cornered'
    r.t = 0
    stop(u)
    u.anim = 'idle'
    return
  }
  // Cornered: he faces the hero, and darts away from him (sideways and back) while he still has breath.
  if (u.hasGoal) {
    u.anim = 'walk'
    // A dart that is blocked (a body, a rock) ends where it got to.
    if (r.t < THIEF_DART_MAX_S && walk(sim, u, dt, paceOf(sim, u))) return
    stop(u)
    u.anim = 'idle'
  }
  u.facing = Math.atan2(h.x - u.x, h.z - u.z)
  if (near > THIEF_DART_NEAR || r.darts >= THIEF_DARTS) return
  const away = Math.atan2(u.x - h.x, u.z - h.z)
  const side = r.darts % 2 ? -1 : 1
  for (const turn of [side * 0.9, -side * 0.9, side * 0.45, -side * 0.45]) {
    const a = away + turn
    const x = u.x + Math.sin(a) * THIEF_DART_M
    const z = u.z + Math.cos(a) * THIEF_DART_M
    if (isSolidAt(sim.grid, x, z) || Math.hypot(x - r.x1, z - r.z1) > THIEF_DART_M * 1.6) continue
    r.darts++
    r.t = 0
    setGoal(sim, u, x, z)
    sim.emit({ t: 'thief', id: 'dart', unit: u.id, x: u.x, z: u.z })
    return
  }
  // Nowhere to go: he has no breath left either.
  r.darts = THIEF_DARTS
}

