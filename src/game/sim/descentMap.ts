import { CELL } from './grid'
import { noFeatures } from './zoneFeatures'
import { mulberry32 } from './rng'
import type { ZonePlan } from './zoneGen'

/**
 * ─── The descent's ground (roadmap #248) ─────────────────────────────────────
 *
 * A stretch of meadow seen from the south: a worn road running north through open grass, trees closing the two sides, here and there a
 * tree or a boulder in from the edge. The party walks up the road; the pit opens in it, `ROAD_Z` metres up. Pure: the sim lays it, the
 * view draws it (the zone's own terrain and scenery).
 */

export const DESCENT_W = 30
export const DESCENT_H = 52

const mid = (i: number): number => (i + 0.5) * CELL

/** The road's middle (x) at a height z: a gentle bend. */
export const roadX = (z: number): number => mid(15) + Math.sin(z * 0.11) * 2.2

/** Where the party starts (south), and the middle of the pit (north of the start). */
export const DESCENT_START = { x: roadX(mid(46)), z: mid(46) }
export const DESCENT_PIT = { x: roadX(mid(25)), z: mid(25) }

export const generateDescent = (seed: number): ZonePlan => {
  const w = DESCENT_W
  const h = DESCENT_H
  const solid = new Uint8Array(w * h).fill(1)
  const trail = new Uint8Array(w * h)
  const kind = new Uint8Array(w * h)
  // The meadow: open ground between the two tree lines (ragged), the whole length.
  const rng = mulberry32((seed ^ 0x7a3c1d9b) >>> 0)
  for (let j = 3; j < h - 3; j++) {
    const l = 8 + Math.round(Math.sin(j * 0.4) * 1.1 + rng() * 1.4)
    const r = w - 9 - Math.round(Math.sin(j * 0.33 + 1) * 1.1 + rng() * 1.4)
    for (let i = l; i <= r; i++) solid[j * w + i] = 0
  }
  // The worn road, three cells wide.
  for (let j = 3; j < h - 3; j++) {
    const ci = Math.floor(roadX(mid(j)) / CELL)
    for (let di = -1; di <= 1; di++) trail[j * w + ci + di] = 1
  }
  // A tree or a boulder in from the edge now and then, never near the road.
  for (let j = 6; j < h - 6; j += 3) {
    for (const side of [-1, 1]) {
      if (rng() < 0.45) continue
      const ci = Math.floor(roadX(mid(j)) / CELL)
      const i = ci + side * (4 + Math.floor(rng() * 2))
      if (i > 8 && i < w - 9) solid[j * w + i] = 1
    }
  }
  return {
    seed, w, h, solid, trail, kind, cave: new Uint8Array(w * h), sealed: new Uint8Array(w * h), side: new Uint8Array(w * h),
    height: new Float32Array((w + 1) * (h + 1)),
    ...noFeatures(),
    clearings: [{ x: DESCENT_START.x, z: DESCENT_START.z, r: 6 * CELL, role: 'start' }],
    start: { ...DESCENT_START },
    packs: [],
    chest: null,
    secret: null,
    buildings: [],
    npcs: [],
    gates: []
  }
}
