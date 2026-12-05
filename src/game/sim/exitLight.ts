import { findPath, hasLineOfSight, isSolidAt, nearestOpen } from './grid'
import type { Sim } from './world'

/**
 * ─── The way out in the world (#268) ─────────────────────────────────────────
 *
 * Beside the Leave button, a second way out the hero can walk to: once the place may be left (its finale beaten; on the first
 * visit, the teachers freed and their lesson seen), a ring of pale blue light rises a few steps from where the boss fell, as
 * the warp lights of the old adventure games do. It stands far enough from the body and from the hero that nobody walks into it
 * by accident, on open ground he can reach, and in a straight line of sight from the body so it is seen as the fight ends.
 * Stepping into it asks first ("Leave the area?"); a "Stay" is not asked again until he has stepped out of it.
 */
export interface ExitLight {
  x: number
  z: number
  /** Seconds since it rose (the drawing's rise and pulse). */
  t: number
  /** It may ask: false from the moment it has asked until the hero is out of it again. */
  armed: boolean
}

/** How far from the boss's body it rises (m), tried in this order: a small circle round where he fell (owner: it rose far off). */
export const EXIT_RADII = [3, 2.6, 3.5, 2.2, 4.2] as const
/** Never nearer the hero than this as it rises (m): not under his feet, so he does not walk into it by accident (owner). */
export const EXIT_HERO_GAP = 2.8
/** Its ring (m): standing within it asks; stepping beyond `EXIT_REARM_R` lets it ask again. */
export const EXIT_R = 1.05
export const EXIT_REARM_R = 2.2
/** How much open ground it needs round its middle (m): a ring that stands half in a rock looks wrong. */
const CLEAR_R = 1.2

const open = (sim: Sim, x: number, z: number): boolean => {
  if (isSolidAt(sim.grid, x, z)) return false
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2
    if (isSolidAt(sim.grid, x + Math.cos(a) * CLEAR_R, z + Math.sin(a) * CLEAR_R)) return false
  }
  return true
}

const path: number[] = []

/**
 * Where the light rises: a few metres from the body (`at`), on the side away from the hero first, on open ground in sight of
 * the body that he can walk to, and never on top of him. Falls back to the nearest open cell to the body.
 */
export const placeExitLight = (sim: Sim, at: { x: number; z: number }): { x: number; z: number } => {
  const h = sim.hero.unit
  // The direction away from the hero (any, if he stands on the body).
  let ax = at.x - h.x
  let az = at.z - h.z
  const al = Math.hypot(ax, az)
  if (al < 0.01) { ax = 0; az = -1 } else { ax /= al; az /= al }
  const away = Math.atan2(az, ax)
  const N = 16
  for (const r of EXIT_RADII) {
    // Straight away first, then fanning out to either side.
    for (let s = 0; s <= N / 2; s++) {
      for (const sign of s === 0 || s === N / 2 ? [1] : [1, -1]) {
        const a = away + sign * (s / N) * Math.PI * 2
        const x = at.x + Math.cos(a) * r
        const z = at.z + Math.sin(a) * r
        if (Math.hypot(x - h.x, z - h.z) < EXIT_HERO_GAP) continue
        if (!open(sim, x, z)) continue
        if (!hasLineOfSight(sim.grid, at.x, at.z, x, z)) continue
        if (findPath(sim.grid, h.x, h.z, x, z, path) <= 0 && Math.hypot(x - h.x, z - h.z) > 2) continue
        return { x, z }
      }
    }
  }
  // Nothing open in sight of the body that far: the nearest open ground to the body, still kept off the hero where it can be.
  const out: [number, number] = [at.x, at.z]
  nearestOpen(sim.grid, at.x, at.z, out)
  if (Math.hypot(out[0] - h.x, out[1] - h.z) < EXIT_HERO_GAP) {
    for (let k = 0; k < 16; k++) {
      const a = away + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 8)
      const x = h.x + Math.cos(a) * EXIT_HERO_GAP
      const z = h.z + Math.sin(a) * EXIT_HERO_GAP
      if (open(sim, x, z)) return { x, z }
    }
  }
  return { x: out[0], z: out[1] }
}

export const raiseExitLight = (sim: Sim, at: { x: number; z: number }): ExitLight => {
  const p = placeExitLight(sim, at)
  sim.exitLight = { x: p.x, z: p.z, t: 0, armed: Math.hypot(p.x - sim.hero.unit.x, p.z - sim.hero.unit.z) > EXIT_REARM_R }
  return sim.exitLight
}

/** One step: true at the moment the hero stands in the light and it may ask. */
export const stepExitLight = (sim: Sim, dt: number): boolean => {
  const e = sim.exitLight
  if (!e) return false
  e.t += dt
  const h = sim.hero.unit
  if (!h.alive || sim.leaving) return false
  const d = Math.hypot(h.x - e.x, h.z - e.z)
  if (d > EXIT_REARM_R) e.armed = true
  if (e.armed && d <= EXIT_R) { e.armed = false; return true }
  return false
}
