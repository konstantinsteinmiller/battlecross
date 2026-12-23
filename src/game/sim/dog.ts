import { face, setGoal, stop, walk } from './actors'
import { armCageCall, heroInTrouble, trapdoorBehind } from './camp'
import { moveSpeedOf } from './combat'
import { fallenSpeaking } from './fallen'
import { CELL, findPath, isSolidAt, nearestOpen } from './grid'
import { mulberry32 } from './rng'
import { plainStats } from './stats'
import type { Unit } from './types'
import type { Sim } from './world'

/**
 * ─── The stray dog of the first level (owner, 2026-12-12) ────────────────────────────────────────────────────────
 *
 * Company on the road, and a pointer at its end. The moment the dying caravan guard has said his "Raiders… north…", a brown dog
 * trots in from the top edge of the picture and comes up to the hero, who asks it "Where do you come from?" (a bark like any other:
 * it waits its turn behind the guard's words, never over a fight). From then on it keeps at his heel through every room: it never
 * fights, nothing fights it, nothing pushes it and the hero walks through it.
 *
 * Two things hang on it:
 *   • the cut to the cage: once the hero has met it and has walked on up the road from the dying guard (north in the level as it
 *     was; west along the river since the road was laid out anew, 2026-12-14: `DogState.on` is the line across it), the cries for
 *     help begin two seconds later (`armCageCall`: his "Is there somebody screaming for help?", the first cry, the view's cut),
 *     or sooner where two seconds' walk would bring him onto the two goblins of the next room. So that the cut comes before that
 *     fight and not after it, the goblins do not look up from the moment the dog is met until the cut is over (`DogState.hold`):
 *     a hero who never stopped for the guard meets the dog after the fight instead, and the cut follows it;
 *   • the way to the teachers: as the hero steps through the palisade it leaves his heel, runs to the cage and waits beside it,
 *     turned to him, so the cage is where the eye goes after the Chief;
 *   • the camp: the cage open, it runs to the fire with the teachers, takes a place of its own by it and sits there on its
 *     haunches until the hero leaves the place (owner, 2026-12-12: the dog stays in the first level).
 *
 * Dice-free but for its birth (a stream of its own); its state is plain and saved with the visit (`snapshot.ts`).
 */

/** Its unit kind (a minion's entry gives the look: `data/enemies.ts`, a brown wolf's body). */
export const DOG_KIND = 'strayDog'
/** The hero's line as it reaches him (a bubble and his voice, both sexes). */
export const DOG_LINE = 'dlg.bark.hero.dog.1'
/** It comes in this far up the screen from the hero (m), where the ground is open that far; at least `DOG_ENTRY_MIN`. */
export const DOG_ENTRY = 10.5
export const DOG_ENTRY_MIN = 4
/** The hero speaks to it when it is this near (m). */
export const DOG_MEET_M = 2.6
/** At heel: it sets off after him when he is further than this (m) and stops this near. */
export const DOG_HEEL_M = 2.6
export const DOG_STOP_M = 1.5
/** Its pace (m/s): quicker than the hero, so it catches up. */
export const DOG_SPEED = 6.4
/** Left this far behind (m), or held up this long (s), it is simply back at his heel. */
export const DOG_LOST_M = 15
export const DOG_STUCK_S = 2.6
/** While the next room's goblins are held, the cries begin at the latest with the hero this near one of them (m): the scene's own
 *  "about to be seen" margin, and the run of the 0.8 s between his line and the first cry. */
export const DOG_CALL_NEAR_M = 8
/** The goblins are let go when he walks right up to them (m), and after this long whatever happens (s). */
export const DOG_HOLD_OFF_M = 2.5
export const DOG_HOLD_MAX_S = 20
/** The cries for help begin this long after the hero, the dog met, is in the corridor north (s). */
export const DOG_CAGE_AFTER_S = 2
/** …and the corridor counts as entered this far up the road from the dying guard (m). */
export const DOG_CORRIDOR_M = 2.5
/** Beside the cage it waits this far from it (m). */
export const DOG_CAGE_M = 1.9
/** By the camp fire it sits this far from it (m), at the place round it farthest from the teachers'. */
export const DOG_FIRE_M = 2.2
/** It sets off for the fire this long after the cage is open (s): behind the teachers, not before them. */
export const DOG_CAMP_AFTER_S = 0.9
/** Down on its haunches, and up again (s). */
export const DOG_SIT_S = 0.35
/**
 * The guide (owner, 2026-12-15; from the first moment since 2026-12-16: "so the player has something to chase"): met, it sits a
 * second in front of the hero (`DOG_GREET_S`), then runs on ahead of him along the way to where the road goes on: to the bridge, to
 * the cart while it is shut (the way is blocked until he is there), then to the palisade, and through it to the cage. It keeps
 * `DOG_LEAD_M` ahead of him along the way the whole time (owner, 2026-12-16: "at least 5 meters ahead", it sat round him: it waited
 * at a spot 4.4 m on and picked the next only once he was 2.4 m from it, so he was always catching it up): its spot moves on with
 * him every `DOG_LEAD_REPICK_M` he walks, and it runs at least `DOG_LEAD_PACE` times his own pace, so it stays ahead of a quick hero
 * too. He stands still, it stands at its spot, and turns to look back at him only once he is more than `DOG_WAIT_M` behind it.
 * The spot stays within the picture round him (`DOG_LEAD_SIDE_M` to either side,
 * `DOG_LEAD_UP_M` up the screen, `DOG_LEAD_DOWN_M` down it). At its goal it waits there; with a fight on or near, or no way to its
 * goal, it is at heel.
 */
export const DOG_LEAD_M = 8.5
export const DOG_LEAD_SIDE_M = 6.2
export const DOG_LEAD_UP_M = 7
export const DOG_LEAD_DOWN_M = 5
export const DOG_LEAD_REPICK_M = 0.5
export const DOG_LEAD_PACE = 1.5
/** Nearer its spot than this (m), with him walking, it matches his pace: 0.9 of it at the spot, 1.2 of it `DOG_LEAD_EASE_M` off,
 *  so it settles about a third of that behind the spot as it moves on, and runs smoothly instead of stopping and starting. */
export const DOG_LEAD_EASE_M = 2
/** At its spot it turns round and waits looking at him only when he is further from it than this (m). */
export const DOG_WAIT_M = 6
/** Further than this from its spot (m) it sprints, this much quicker, to get ahead of him again. */
export const DOG_LEAD_FAR_M = 3.5
export const DOG_LEAD_SPRINT = 1.4
/** The hero this near the bridge (m), or past it, and the bridge is behind them: it leads on to the cart. */
export const DOG_LEAD_BRIDGE_M = 5
/** Met, it sits this long in front of him before it leads (s). */
export const DOG_GREET_S = 1
/** At the cart it waits this far on the hero's side of its middle (m, down the screen: the road comes up from the south). */
export const DOG_CART_WAIT_M = 3
/** Through the open palisade it leads to this far past it (m). */
export const DOG_GATE_PAST_M = 1.8

const SALT = 0x0d06f00d

export interface DogState {
  /** `wait`: not there yet; `come`: on its way to the hero; `heel`: following; `cage`: running to the cage; `sit`: waiting by it;
   *  `camp`: running to the camp fire behind the teachers; `fire`: sitting by it, for the rest of the visit. */
  phase: 'wait' | 'come' | 'heel' | 'cage' | 'sit' | 'camp' | 'fire'
  /** Its place by the fire (m), once chosen, and how long the cage has been open (s). */
  fx?: number
  fz?: number
  open?: number
  unit: number
  /** The hero has said his line to it. */
  said: boolean
  /** Seconds the hero has been in the corridor north since then (-1: the cries are armed, or were never its to arm). */
  call: number
  /** Seconds it has made no way toward where it wants to be. */
  stuck: number
  /** The line across the road past which the hero has walked on from the dying guard: a point on it and the road's direction
   *  there (toward the first pack). */
  on: { x: number; z: number; ux: number; uz: number }
  /** The next room's pack is held asleep until the cut to the cage is over: the sight it had (`GroupState.wakeR`; -1: none set),
   *  and how long it has been held (s). */
  hold?: { r: number; t: number }
  /** Leading the way (see `DOG_LEAD_M`): the spot it runs to and waits at (m; none: it is choosing), and where the hero stood
   *  when it was picked, and the goal it was picked for. */
  lead?: { x?: number; z?: number; hx?: number; hz?: number; gx?: number; gz?: number }
  /** Seconds it still sits in front of the hero after they met (see `DOG_GREET_S`). */
  greet?: number
  /** The hero has come to the bridge: it leads on to the cart. */
  bridged?: boolean
}

const out: [number, number] = [0, 0]

/** The stretched first level, its dying guard on the road and its cage at the end: the dog is part of it. */
export const armDog = (sim: Sim): boolean => {
  const f = sim.fallen
  const dying = f ? sim.get(f.dying) : undefined
  if (!f || !dying || !sim.camp || sim.dog) return false
  // Up the road: toward the first pack (straight up the map where there is none).
  const g0 = sim.groups[0]
  const l = g0 ? Math.hypot(g0.x - dying.x, g0.z - dying.z) : 0
  const ux = l > 0.5 ? (g0!.x - dying.x) / l : 0
  const uz = l > 0.5 ? (g0!.z - dying.z) / l : -1
  sim.dog = { phase: 'wait', unit: 0, said: false, call: 0, stuck: 0, on: { x: dying.x + ux * DOG_CORRIDOR_M, z: dying.z + uz * DOG_CORRIDOR_M, ux, uz } }
  return true
}

/** Has the hero (or any point) walked on up the road from the dying guard? */
export const dogWalkedOn = (d: DogState, x: number, z: number): boolean => (x - d.on.x) * d.on.ux + (z - d.on.z) * d.on.uz > 0

/** The dog, once it is in the scene. */
export const dogUnit = (sim: Sim): Unit | null => {
  const d = sim.dog
  return d && d.unit ? sim.live(d.unit) ?? null : null
}

/** It is on its way to the hero or at his heel (the scene: a soft whine now and then, nothing more). */
export const dogWith = (sim: Sim): boolean => sim.dog?.phase === 'heel'

const born = (sim: Sim, x: number, z: number): Unit => {
  let u!: Unit
  sim.withStream(mulberry32((sim.seed ^ SALT) >>> 0), () => {
    u = sim.addUnit({ kind: DOG_KIND, team: 0, rank: 'npc', level: 1, x, z, r: 0.36, h: 0.8, s: plainStats({ hp: 1000, dmg: 0, speed: DOG_SPEED }), facing: 0 })
  })
  u.x = u.px = x
  u.z = u.pz = z
  u.passable = true
  return u
}

const way: number[] = []

/** Up the road from the hero, `DOG_ENTRY` metres along the way to the next pack (so it comes round the bend of a corridor too, off
 *  the top of the picture); where no way is found, straight up the screen as far as the ground is open. */
const entry = (sim: Sim): { x: number; z: number } => {
  const h = sim.hero.unit
  const next = sim.groups.find(g => !g.cleared && Math.hypot(g.x - h.x, g.z - h.z) > 2)
  if (next && findPath(sim.grid, h.x, h.z, next.x, next.z, way) > 0) {
    let px = h.x
    let pz = h.z
    let left = DOG_ENTRY
    for (let k = 0; k + 1 < way.length; k += 2) {
      const d = Math.hypot(way[k]! - px, way[k + 1]! - pz)
      if (d >= left) return { x: px + ((way[k]! - px) / d) * left, z: pz + ((way[k + 1]! - pz) / d) * left }
      left -= d
      px = way[k]!
      pz = way[k + 1]!
    }
    if (DOG_ENTRY - left >= DOG_ENTRY_MIN) return { x: px, z: pz }
  }
  let best = { x: h.x, z: h.z - DOG_ENTRY_MIN }
  let bestD = 0
  for (const tilt of [0, 0.25, -0.25, 0.5, -0.5]) {
    const dx = Math.sin(tilt)
    const dz = -Math.cos(tilt)
    let reach = 0
    for (let d = CELL * 0.5; d <= DOG_ENTRY; d += CELL * 0.5) {
      if (isSolidAt(sim.grid, h.x + dx * d, h.z + dz * d)) break
      reach = d
    }
    if (reach > bestD + 0.01) { bestD = reach; best = { x: h.x + dx * reach, z: h.z + dz * reach } }
    if (bestD >= DOG_ENTRY - CELL) break
  }
  if (isSolidAt(sim.grid, best.x, best.z) && nearestOpen(sim.grid, best.x, best.z, out, 6)) best = { x: out[0], z: out[1] }
  return best
}

/** Step it toward (x, z); the rig is given the stride it took (it moves after the sim's own step, like the road teacher). */
const trot = (sim: Sim, u: Unit, x: number, z: number, dt: number, pace = 1): boolean => {
  if (!u.hasGoal || Math.hypot(u.goalX - x, u.goalZ - z) > 0.8) setGoal(sim, u, x, z)
  const x0 = u.x
  const z0 = u.z
  const going = walk(sim, u, dt, pace)
  u.anim = 'walk'
  if (dt > 0) {
    u.px = x0
    u.pz = z0
    u.vx = (u.x - x0) / dt
    u.vz = (u.z - z0) / dt
  }
  return going && Math.hypot(u.x - x0, u.z - z0) > 0.2 * dt
}

const rest = (u: Unit, x: number, z: number): void => {
  stop(u)
  u.anim = 'idle'
  u.vx = u.vz = 0
  face(u, x, z)
}

/** Put it at the hero's heel (it was left behind a shut hedge, a closed pit, a cart): the nearest open ground behind him. */
const toHeel = (sim: Sim, u: Unit): void => {
  const h = sim.hero.unit
  let x = h.x - Math.sin(h.facing) * DOG_STOP_M
  let z = h.z - Math.cos(h.facing) * DOG_STOP_M
  if (isSolidAt(sim.grid, x, z)) {
    if (!nearestOpen(sim.grid, h.x, h.z, out, 3)) return
    x = out[0]
    z = out[1]
  }
  stop(u)
  u.x = u.px = x
  u.z = u.pz = z
}

/** Its place by the fire: on the ring round it, on open ground it can walk to, as far as can be from where the teachers, Nettle
 *  and the cage's door are. */
const firePlace = (sim: Sim, u: Unit): { x: number; z: number } => {
  const f = sim.camp!.fire
  const taken: Array<{ x: number; z: number }> = sim.captives.map(c => ({ x: c.hx, z: c.hz }))
  taken.push({ x: sim.camp!.nx, z: sim.camp!.nz })
  const cage = sim.chests.find(c => c.role === 'cage')
  if (cage) taken.push({ x: cage.sx, z: cage.sz })
  let best: { x: number; z: number } | null = null
  let bestD = -1
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2
    const x = f.x + Math.sin(a) * DOG_FIRE_M
    const z = f.z + Math.cos(a) * DOG_FIRE_M
    if (isSolidAt(sim.grid, x, z) || findPath(sim.grid, u.x, u.z, x, z, way) <= 0) continue
    let d = Infinity
    for (const t of taken) d = Math.min(d, Math.hypot(t.x - x, t.z - z))
    if (d > bestD) { bestD = d; best = { x, z } }
  }
  if (best) return best
  return nearestOpen(sim.grid, f.x, f.z + DOG_FIRE_M, out, 4) ? { x: out[0], z: out[1] } : { x: u.x, z: u.z }
}

/** Is the hero through the palisade (a metre past it, on the side away from where it is opened)? */
export const dogThrough = (sim: Sim): boolean => {
  const g = sim.gate
  const h = sim.hero.unit
  if (!g) return false
  const gl = Math.hypot(g.x - g.fx, g.z - g.fz) || 1
  return ((h.x - g.x) * (g.x - g.fx) + (h.z - g.z) * (g.z - g.fz)) / gl > 1
}

/** Where it leads to now: the cart's near side while the cart is shut; then the palisade's front, and once it stands open (its packs
 *  down) a step through it, until the hero is through; null when it has nowhere to lead (the run to the cage takes over). */
export const dogGoal = (sim: Sim): { x: number; z: number } | null => {
  // First the bridge, until the hero has come to it.
  const b = sim.gorge?.plan.bridge
  if (b && sim.dog && !sim.dog.bridged) return { x: b.x, z: b.z }
  const c = sim.cart
  if (c && !c.open && !c.moving) return { x: c.x, z: c.z + DOG_CART_WAIT_M }
  const g = sim.gate
  if (!g) return null
  if (!g.opened) return { x: g.fx, z: g.fz }
  if (dogThrough(sim)) return null
  const gl = Math.hypot(g.x - g.fx, g.z - g.fz) || 1
  return { x: g.x + ((g.x - g.fx) / gl) * DOG_GATE_PAST_M, z: g.z + ((g.z - g.fz) / gl) * DOG_GATE_PAST_M }
}

/** Its next spot ahead of the hero on the way to `goal`, kept inside the picture round him; null where there is no way. */
const leadSpot = (sim: Sim, goal: { x: number; z: number }): { x: number; z: number } | null => {
  const h = sim.hero.unit
  if (findPath(sim.grid, h.x, h.z, goal.x, goal.z, way) <= 0) return null
  let px = h.x
  let pz = h.z
  let left = DOG_LEAD_M
  let at: { x: number; z: number } | null = null
  for (let k = 0; k + 1 < way.length; k += 2) {
    const d = Math.hypot(way[k]! - px, way[k + 1]! - pz)
    if (d >= left) { at = { x: px + ((way[k]! - px) / d) * left, z: pz + ((way[k + 1]! - pz) / d) * left }; break }
    left -= d
    px = way[k]!
    pz = way[k + 1]!
  }
  if (!at) at = { x: goal.x, z: goal.z }
  // In the picture: shrink the step from him until it is within the frame's reach on every side.
  const dx = at.x - h.x
  const dz = at.z - h.z
  let k = 1
  if (Math.abs(dx) > DOG_LEAD_SIDE_M) k = Math.min(k, DOG_LEAD_SIDE_M / Math.abs(dx))
  if (dz < -DOG_LEAD_UP_M) k = Math.min(k, DOG_LEAD_UP_M / -dz)
  if (dz > DOG_LEAD_DOWN_M) k = Math.min(k, DOG_LEAD_DOWN_M / dz)
  const x = h.x + dx * k
  const z = h.z + dz * k
  if (isSolidAt(sim.grid, x, z)) return nearestOpen(sim.grid, x, z, out, 3) ? { x: out[0], z: out[1] } : null
  return { x, z }
}

/** How far (m, along the way) from a spot to the goal; Infinity where there is no way. */
const wayLeft = (sim: Sim, x: number, z: number, goal: { x: number; z: number }): number => {
  if (findPath(sim.grid, x, z, goal.x, goal.z, way) <= 0) return Infinity
  let n = 0
  let px = x
  let pz = z
  for (let k = 0; k + 1 < way.length; k += 2) { n += Math.hypot(way[k]! - px, way[k + 1]! - pz); px = way[k]!; pz = way[k + 1]! }
  return n
}

/** Is the spot still in the picture round the hero (the same reach as `leadSpot`, and a little slack)? */
const inView = (sim: Sim, x: number, z: number): boolean => {
  const h = sim.hero.unit
  const dx = x - h.x
  const dz = z - h.z
  return Math.abs(dx) <= DOG_LEAD_SIDE_M + 0.6 && dz >= -DOG_LEAD_UP_M - 0.6 && dz <= DOG_LEAD_DOWN_M + 0.6
}

/** Every step (the scene's, after the sim's own). Returns the phase when it changes this step, else null. */
export const stepDog = (sim: Sim, dt: number): DogState['phase'] | null => {
  const d = sim.dog
  if (!d || sim.ended === 'defeat') return null
  const h = sim.hero.unit
  if (d.phase === 'wait') {
    if (!h.alive || !sim.fallen || sim.fallen.phase === 'wait') return null
    const at = entry(sim)
    const u = born(sim, at.x, at.z)
    d.unit = u.id
    face(u, h.x, h.z)
    d.phase = 'come'
    sim.emit({ t: 'dog', id: 'come', unit: u.id, x: u.x, z: u.z })
    return d.phase
  }
  const u = sim.live(d.unit)
  if (!u) return null
  u.passable = true
  // On its haunches while it waits by the cage and by the fire; up at once for anything else.
  const sits = d.phase === 'sit' || d.phase === 'fire' || (d.greet ?? 0) > 0
  u.sit = Math.max(0, Math.min(1, (u.sit ?? 0) + (sits ? dt : -dt * 2) / DOG_SIT_S))
  if (!u.sit) delete u.sit

  // The cage open: after a moment it runs to the camp fire behind the teachers, wherever it is by then.
  const cageOpen = !!sim.camp && sim.chests.some(c => c.role === 'cage' && c.state === 'open')
  if (cageOpen && d.phase !== 'camp' && d.phase !== 'fire') {
    d.open = (d.open ?? 0) + dt
    if (d.open >= DOG_CAMP_AFTER_S) {
      const at = firePlace(sim, u)
      d.fx = at.x
      d.fz = at.z
      d.phase = 'camp'
      d.stuck = 0
      sim.emit({ t: 'dog', id: 'camp', unit: u.id, x: u.x, z: u.z })
      return d.phase
    }
  }

  // The cries for help: the dog met, the trapdoor's raiders down (`trapdoorBehind`, owner 2026-12-15: the cut to the cage after the
  // first room lost players), then two quiet seconds.
  const g0 = sim.groups[0]
  if (d.said && d.call >= 0) {
    if (sim.camp?.help?.armed) d.call = -1
    else if (h.alive && dogWalkedOn(d, h.x, h.z) && trapdoorBehind(sim) && !heroInTrouble(sim) && !fallenSpeaking(sim)) {
      d.call += dt
      if (d.call >= DOG_CAGE_AFTER_S) { armCageCall(sim); d.call = -1 }
    }
  }
  // The held goblins: let go once the first cry is made and the view is back, when one is hit or walked right up to, or in time.
  if (d.hold && g0) {
    d.hold.t += dt
    const cried = !!sim.camp?.help?.armed && (sim.camp.help.n ?? 0) >= 1 && !sim.cutAway
    const close = g0.members.some(id => { const m = sim.get(id); return !!m?.alive && Math.hypot(m.x - h.x, m.z - h.z) < DOG_HOLD_OFF_M })
    if (g0.awake || g0.cleared || cried || close || d.hold.t > DOG_HOLD_MAX_S) {
      if (d.hold.r < 0) delete g0.wakeR
      else g0.wakeR = d.hold.r
      delete d.hold
    } else g0.wakeR = 0
  }

  if (d.phase === 'sit') {
    rest(u, h.x, h.z)
    return null
  }
  if (d.phase === 'fire') {
    // By the fire: it looks at the hero while he is near, else into the flames.
    const f = sim.camp?.fire
    const near = h.alive && Math.hypot(h.x - u.x, h.z - u.z) < 7
    if (near || !f) rest(u, h.x, h.z)
    else rest(u, f.x, f.z)
    return null
  }
  if (d.phase === 'camp') {
    const tx = d.fx ?? u.x
    const tz = d.fz ?? u.z
    const near = Math.hypot(tx - u.x, tz - u.z) < 0.5
    const going = !near && trot(sim, u, tx, tz, dt)
    d.stuck = going || near ? 0 : d.stuck + dt
    if (near || d.stuck > DOG_STUCK_S) {
      if (!near) { u.x = u.px = tx; u.z = u.pz = tz }
      rest(u, sim.camp?.fire.x ?? h.x, sim.camp?.fire.z ?? h.z)
      d.phase = 'fire'
      d.stuck = 0
      sim.emit({ t: 'dog', id: 'sit', unit: u.id, x: u.x, z: u.z })
      return d.phase
    }
    return null
  }
  if (d.phase === 'cage') {
    const cage = sim.chests.find(c => c.role === 'cage')
    if (!cage) { d.phase = 'sit'; return d.phase }
    // Beside the cage, on the side the hero opens it from, a step to its left.
    const fx = cage.sx - cage.x
    const fz = cage.sz - cage.z
    const fl = Math.hypot(fx, fz) || 1
    let tx = cage.x + (fx / fl) * DOG_CAGE_M - (fz / fl) * 1.1
    let tz = cage.z + (fz / fl) * DOG_CAGE_M + (fx / fl) * 1.1
    if (isSolidAt(sim.grid, tx, tz) && nearestOpen(sim.grid, tx, tz, out, 4)) { tx = out[0]; tz = out[1] }
    const near = Math.hypot(tx - u.x, tz - u.z) < 0.6
    const going = !near && trot(sim, u, tx, tz, dt)
    d.stuck = going || near ? 0 : d.stuck + dt
    if (near || d.stuck > DOG_STUCK_S) {
      if (!near) { u.x = u.px = tx; u.z = u.pz = tz }
      rest(u, h.x, h.z)
      d.phase = 'sit'
      d.stuck = 0
      sim.emit({ t: 'dog', id: 'sit', unit: u.id, x: u.x, z: u.z })
      return d.phase
    }
    return null
  }

  // Through the palisade: it leaves his heel for the cage.
  const g = sim.gate
  const through = dogThrough(sim)
  if (d.phase === 'heel' && g && g.opened && h.alive && through && sim.chests.some(c => c.role === 'cage' && c.state !== 'open')) {
    d.phase = 'cage'
    d.stuck = 0
    sim.emit({ t: 'dog', id: 'lead', unit: u.id, x: u.x, z: u.z })
    return d.phase
  }

  // Met: it sits in front of him a moment, looking up at him, before it leads.
  if (d.greet !== undefined) {
    d.greet -= dt
    if (d.greet > 0 && h.alive) { rest(u, h.x, h.z); return null }
    delete d.greet
  }
  // The bridge reached (or crossed: the hero north of it), it leads on to the cart.
  const br = sim.gorge?.plan.bridge
  if (d.lead && !d.bridged && br && h.alive && (Math.hypot(br.x - h.x, br.z - h.z) < DOG_LEAD_BRIDGE_M || h.z < br.z)) { d.bridged = true; d.lead = {} }
  const goal = d.phase === 'heel' && d.lead && h.alive && !heroInTrouble(sim) && !sim.cutAway && !fallenSpeaking(sim) ? dogGoal(sim) : null
  if (goal && d.lead) {
    const L = d.lead
    // Left far behind by a cut or a step through the shadows (he is far AHEAD of it on the way): at his heel first, and on from
    // there. (Him running back far does not fetch it: it waits where it was.)
    const there0 = L.x !== undefined && L.z !== undefined
    if (Math.hypot(h.x - u.x, h.z - u.z) > DOG_LOST_M && (!there0 || wayLeft(sim, h.x, h.z, goal) < wayLeft(sim, L.x!, L.z!, goal))) {
      toHeel(sim, u); delete L.x; delete L.z; delete L.hx
    }
    // A new spot when it has none, when the goal is a new one (the cart aside, the palisade open), or when he has walked since it
    // was picked: but only ever on toward the goal (owner, 2026-12-17: "the dog should not run in sync with the player but wait at
    // its latest claimed position"). He walks back or off to the side: it keeps its spot and waits there, looking back at him once
    // he is more than `DOG_WAIT_M` off. He gets nearer the goal than its spot (round it, or past it): it catches up and leads on.
    const there = L.x !== undefined && L.z !== undefined
    const walked = L.hx === undefined || L.hz === undefined || Math.hypot(L.hx - h.x, L.hz - h.z) > DOG_LEAD_REPICK_M
    const moved = L.gx === undefined || L.gz === undefined || Math.hypot(L.gx - goal.x, L.gz - goal.z) > 0.8
    if (!there || walked || moved) {
      const at = leadSpot(sim, goal)
      if (!at) { delete L.x; delete L.z; delete L.hx; delete L.hz }
      else {
        const mine = there && !moved ? wayLeft(sim, L.x!, L.z!, goal) : Infinity
        const ahead = wayLeft(sim, h.x, h.z, goal) < mine - 0.5
        const far = there && !moved && Math.hypot(h.x - L.x!, h.z - L.z!) > DOG_WAIT_M
        const onward = wayLeft(sim, at.x, at.z, goal) < mine - 0.3
        if (ahead || (onward && !far)) { L.x = at.x; L.z = at.z; L.gx = goal.x; L.gz = goal.z }
        L.hx = h.x
        L.hz = h.z
      }
    }
    if (L.x !== undefined && L.z !== undefined) {
      const ds = Math.hypot(L.x - u.x, L.z - u.z)
      const near = ds < 0.6
      // Quicker than he is, however quick he is; a sprint while it is far from its spot (it was at heel, or he ran past it); and
      // close to its spot, with him walking, at his own pace and a touch more, so it keeps going ahead of him instead of running
      // up to the spot, stopping and setting off again each time it moves on.
      const own = Math.max(0.1, moveSpeedOf(u))
      const hv = Math.hypot(h.vx, h.vz)
      const pace = ds > DOG_LEAD_FAR_M ? Math.max(1, (moveSpeedOf(h) * DOG_LEAD_PACE) / own) * DOG_LEAD_SPRINT
        : ds < DOG_LEAD_EASE_M && hv > 0.3 ? Math.max(0.3, (hv * (0.9 + (0.3 * ds) / DOG_LEAD_EASE_M)) / own)
        : Math.max(1, (moveSpeedOf(h) * DOG_LEAD_PACE) / own)
      const going = !near && trot(sim, u, L.x, L.z, dt, pace)
      d.stuck = going || near ? 0 : d.stuck + dt
      if (near) {
        // Waiting: it turns and looks back at him only when he has fallen more than `DOG_WAIT_M` behind (owner, 2026-12-16: not
        // round to him every time it stops); nearer, it stands looking on along the way it was going.
        if (Math.hypot(h.x - u.x, h.z - u.z) > DOG_WAIT_M) rest(u, h.x, h.z)
        else { stop(u); u.anim = 'idle'; u.vx = u.vz = 0 }
      } else if (d.stuck > DOG_STUCK_S) { u.x = u.px = L.x; u.z = u.pz = L.z; d.stuck = 0 }
      return null
    }
  }

  // On its way to him, or at his heel: a point just behind him.
  const l = Math.hypot(h.x - u.x, h.z - u.z)
  const moving = u.hasGoal
  if (l > (moving ? DOG_STOP_M : DOG_HEEL_M)) {
    const going = trot(sim, u, h.x - Math.sin(h.facing) * 0.9, h.z - Math.cos(h.facing) * 0.9, dt)
    d.stuck = going ? 0 : d.stuck + dt
    if (d.phase === 'heel' && (l > DOG_LOST_M || d.stuck > DOG_STUCK_S)) { toHeel(sim, u); d.stuck = 0 }
    else if (d.phase === 'come' && d.stuck > DOG_STUCK_S * 2) { toHeel(sim, u); d.stuck = 0 }
  } else {
    rest(u, h.x, h.z)
    d.stuck = 0
  }
  // Met: the hero's line, once the guard's last words are said and no fight is on him.
  if (d.phase === 'come' && l <= DOG_MEET_M && h.alive && !fallenSpeaking(sim) && !heroInTrouble(sim) && !sim.cutAway) {
    d.phase = 'heel'
    d.said = true
    // The next room's goblins keep their heads down until the cut to the cage has been (see the head of the file).
    const first = sim.groups[0]
    if (first && !first.awake && !first.cleared && !first.finale && !sim.camp?.help?.armed) {
      d.hold = { r: first.wakeR ?? -1, t: 0 }
      first.wakeR = 0
    }
    sim.emit({ t: 'bark', unit: h.id, key: DOG_LINE })
    sim.emit({ t: 'dog', id: 'met', unit: u.id, x: u.x, z: u.z })
    // It sits a second in front of him, then leads from here on (owner, 2026-12-16).
    d.greet = DOG_GREET_S
    d.lead = {}
    rest(u, h.x, h.z)
    sim.emit({ t: 'dog', id: 'guide', unit: u.id, x: u.x, z: u.z })
    return d.phase
  }
  return null
}
