import {
  DESCENT_FALL_AT, DESCENT_FALL_S, DESCENT_FORMATION, DESCENT_OPEN_AT, DESCENT_QUAKE_AT, DESCENT_S, DESCENT_SPEED, DESCENT_STOP_AT
} from '../data/descent'
import { face } from './actors'
import { DESCENT_START, roadX } from './descentMap'
import { plainStats } from './stats'
import type { Sim } from './world'

/**
 * ─── The descent, as the sim plays it (roadmap #248) ─────────────────────────
 *
 * A film: the hero and the four freed teachers walk up a meadow road; the ground trembles and they slow and stop, looking about; cracks
 * run; the earth opens under them and they fall, one after another, into the dark. Every position is a pure function of the clock
 * (the walk's distance is the one thing kept, step by step), so a test steps it and reads it.
 */

export interface DescentState {
  t: number
  phase: 'play' | 'done'
  outcome: '' | 'watched' | 'skipped'
  /** The teachers' units, in the formation's order after the hero. */
  teachers: number[]
  /** How far the leader has walked up the road (m). */
  walked: number
  /** The pit's middle, fixed by the script (`plannedStop`). */
  pit: { x: number; z: number }
  /** Seconds each person began to fall at (-1: standing), hero first. */
  fell: number[]
  /** The beats that have been announced (`descent` events). */
  said: Record<string, boolean>
}

/** The four teachers, as the Undercroft's fall-in brings them down (`sim/undercroft.ts`). */
const TEACHERS = ['trainerAegis', 'trainerPyro', 'sbMasterBeastcaller', 'sbMasterIronmonk'] as const

const ease = (k: number): number => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))

/** Where person `k` of the formation walks when the leader stands at (`walked`) up the road. */
const placeOf = (walked: number, k: number, t: number): { x: number; z: number } => {
  const f = DESCENT_FORMATION[k]!
  const zl = DESCENT_START.z - walked
  const z = zl + f[1]
  // A little sway: nobody walks in a ruler's line.
  const sway = Math.sin(t * 1.6 + k * 2.1) * 0.07
  return { x: roadX(z) + f[0] + sway, z }
}

/** How far up the road the leader has walked when they stand, and where the pit's middle is then: fixed by the script, so the view can lay the cracks from the start. */
export const plannedStop = (): { walked: number; pit: { x: number; z: number } } => {
  let walked = 0
  const step = 1 / 240
  for (let t = 0; t < DESCENT_STOP_AT; t += step) walked += walkSpeed(t) * step
  const n = DESCENT_FORMATION.length
  const z = DESCENT_START.z - walked + DESCENT_FORMATION.reduce((a, f) => a + f[1], 0) / n
  return { walked, pit: { x: roadX(z) + DESCENT_FORMATION.reduce((a, f) => a + f[0], 0) / n, z } }
}

export const armDescent = (sim: Sim): void => {
  const hero = sim.hero.unit
  const teachers = TEACHERS.map((look, k) => {
    const p = placeOf(0, k + 1, 0)
    const t = sim.addUnit({ kind: look, team: 0, rank: 'npc', level: 1, x: p.x, z: p.z, r: 0.3, h: 1.45, s: plainStats({ hp: 1000, dmg: 0, speed: 3 }), facing: Math.PI })
    t.crowd = true
    t.x = t.px = p.x
    t.z = t.pz = p.z
    return t.id
  })
  const p0 = placeOf(0, 0, 0)
  hero.x = hero.px = p0.x
  hero.z = hero.pz = p0.z
  hero.facing = Math.PI
  sim.descent = { t: 0, phase: 'play', outcome: '', teachers, walked: 0, pit: plannedStop().pit, fell: DESCENT_FORMATION.map(() => -1), said: {} }
}

export const skipDescent = (sim: Sim): void => {
  const d = sim.descent
  if (!d || d.phase === 'done') return
  d.phase = 'done'
  d.outcome = 'skipped'
}

/** The walking speed at clock `t`: eased in from rest, eased out by the tremor. */
export const walkSpeed = (t: number): number => DESCENT_SPEED * ease(t / 1.1) * (1 - ease((t - DESCENT_QUAKE_AT) / (DESCENT_STOP_AT - DESCENT_QUAKE_AT)))

/** How hard the ground shakes at clock `t` (0..1): from the first tremor to the fall. */
export const quakeLevel = (t: number): number => ease((t - DESCENT_QUAKE_AT) / 3.2) * (1 - ease((t - (DESCENT_FALL_AT + 1.2)) / 1.4) * 0.6)

const announce = (sim: Sim, d: DescentState, id: 'quake' | 'crack' | 'open' | 'fall', at: number, x: number, z: number, n = 0): void => {
  const key = id + n
  if (d.said[key] || d.t < at) return
  d.said[key] = true
  sim.emit({ t: 'descent', id, n, x, z })
}

export const stepDescent = (sim: Sim, dt: number): void => {
  const d = sim.descent
  if (!d || d.phase === 'done') return
  d.t += dt
  const ids = [sim.hero.unit.id, ...d.teachers]
  const v = walkSpeed(d.t)
  d.walked += v * dt
  const standing = d.t >= DESCENT_STOP_AT
  // Where they stand is where the script said (the steps' sum differs from the integral by a hair).
  if (standing) d.walked = plannedStop().walked
  const at = d.pit!
  announce(sim, d, 'quake', DESCENT_QUAKE_AT, at.x, at.z)
  announce(sim, d, 'crack', 5.1, at.x, at.z)
  announce(sim, d, 'open', DESCENT_OPEN_AT, at.x, at.z)
  const q = quakeLevel(d.t)
  // The order they fall in: the nearest to the middle first, a beat between each.
  const order = ids.map((_, k) => k).sort((a, b) => {
    const pa = placeOf(d.walked, a, d.t)
    const pb = placeOf(d.walked, b, d.t)
    return Math.hypot(pa.x - at.x, pa.z - at.z) - Math.hypot(pb.x - at.x, pb.z - at.z)
  })
  ids.forEach((id, k) => {
    const u = sim.get(id)
    if (!u) return
    const p = placeOf(d.walked, k, d.t)
    // The stride they actually took stays in `px`: the step measures the body's speed from it, and the rig's legs run on that speed (a
    // figure placed with `px = x` has none and glides, its feet still).
    u.px = u.x
    u.pz = u.z
    u.x = p.x
    u.z = p.z
    const rank = order.indexOf(k)
    const start = DESCENT_FALL_AT + rank * 0.22
    if (d.t >= start) {
      // Into the dark: the legs go first, the body sinks, and it is gone.
      if (d.fell[k]! < 0) { d.fell[k] = d.t; announce(sim, d, 'fall', start, p.x, p.z, k + 1) }
      const f = Math.min(1, (d.t - start) / DESCENT_FALL_S)
      u.stunt = { lift: -3.6 * f * f - 0.15 * f, flip: 0 }
      u.px = u.x
      u.pz = u.z
      u.anim = 'stun'
      return
    }
    // Walking, then slowing, then standing and looking about; the ground shakes them a little.
    const moving = v > 0.35
    u.anim = moving ? 'walk' : 'idle'
    if (!moving) { u.px = u.x; u.pz = u.z }
    u.stunt = q > 0.02 ? { lift: Math.abs(Math.sin(d.t * 41 + k * 1.9)) * 0.05 * q, flip: 0 } : undefined
    if (standing) {
      // The hero and most look at the ground ahead of them; the last of the teachers looks back, the way they came.
      if (k === ids.length - 1) face(u, p.x, p.z + 6)
      else if (k % 2) face(u, at.x - 2.2 + (k % 3), at.z - 1.8)
      else face(u, at.x, at.z - 1)
    } else u.facing = Math.PI + Math.sin(d.t * 0.9 + k) * 0.05
  })
  if (d.t >= DESCENT_S) { d.phase = 'done'; d.outcome = 'watched' }
}
