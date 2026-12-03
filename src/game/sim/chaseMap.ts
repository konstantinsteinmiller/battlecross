import { CELL } from './grid'
import { noFeatures } from './zoneFeatures'
import type { ZonePlan } from './zoneGen'

/**
 * ─── The forest road of the wagon chase (roadmap #260) ──────────────────────
 *
 * One long road from the south edge to the north, through the Whispering Woods: an open band of grass either side of a worn
 * track, the forest (solid cells, drawn as trees) beyond. The road sways a little; the wagon follows its middle line north.
 *
 *   ████████  ░░ road ░░  ████████   north: where the wagon is going
 *   ████████   ░░░░░░░░   ████████
 *   ████████  hero ░░░░   ████████   the hero waits on the verge
 *   ████████   ░[W]░░░░   ████████   the wagon comes up the road
 *   ████████   ░░░░░░░░   ████████   the bandits run after it
 *
 * Pure: the sim lays it, the view draws it.
 */

export const CHASE_W = 30
export const CHASE_H = 100

/** The road's middle line (m) at depth `z`: a slow sway round the map's middle column. */
export const chaseRoadX = (z: number): number => (CHASE_W * CELL) / 2 + Math.sin(z / 19) * 1.8 + Math.sin(z / 7.3) * 0.35

/** The open ground's half-width either side of the road's middle (m), and the worn track's. */
const OPEN_HALF = 7.2
const TRACK_HALF = 1.9

/** Where the wagon starts (m, its bed's middle), how far up the road it can run, and where the hero waits. */
export const WAGON_Z0 = CHASE_H * CELL - 16
export const WAGON_RUN = WAGON_Z0 - 14
export const HERO_WAIT = { side: 3.3, ahead: 8.2 }

export const chaseStart = (): { x: number; z: number } => {
  const z = WAGON_Z0 - HERO_WAIT.ahead
  return { x: chaseRoadX(z) + HERO_WAIT.side, z }
}

/** The road as a plan: grass and track in the middle, forest all round, the hero on the verge. */
export const generateChase = (seed: number): ZonePlan => {
  const w = CHASE_W
  const h = CHASE_H
  const solid = new Uint8Array(w * h).fill(1)
  const trail = new Uint8Array(w * h)
  for (let j = 1; j < h - 1; j++) {
    const z = (j + 0.5) * CELL
    const mid = chaseRoadX(z)
    // The forest's edge is ragged: a cell more or less, by the row.
    const ragged = ((j * 7919 + seed * 31) % 5) * 0.35
    for (let i = 1; i < w - 1; i++) {
      const d = Math.abs((i + 0.5) * CELL - mid)
      if (d <= OPEN_HALF + ragged) solid[j * w + i] = 0
      if (d <= TRACK_HALF) trail[j * w + i] = 1
    }
  }
  const start = chaseStart()
  return {
    seed, w, h, solid, trail, kind: new Uint8Array(w * h), cave: new Uint8Array(w * h), sealed: new Uint8Array(w * h), side: new Uint8Array(w * h),
    height: new Float32Array((w + 1) * (h + 1)),
    ...noFeatures(),
    clearings: [{ x: start.x, z: start.z, r: 6 * CELL, role: 'start' }],
    start,
    packs: [],
    chest: null,
    secret: null,
    buildings: [],
    npcs: [],
    gates: []
  }
}
