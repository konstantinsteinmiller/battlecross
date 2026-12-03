import { CELL } from './grid'
import { mulberry32 } from './rng'
import { K_GROUND } from './zoneFeatures'
import type { Dresser } from './dressing'
import type { Sim } from './world'

/**
 * ─── Something is digging under the road (#254) ─────────────────────────────
 *
 * The stretched first level's second story, after the robbed caravan (`fallen.ts`): past the trapdoor a line of fresh earth mounds
 * runs along the road's verge on the camp's side, toward the palisade, and right outside it the last one has burst open. Nothing
 * says what dug it (no steel, no names: owner, #254). As the hero passes the second mound the ground gives once: a puff of soil and clods, a muffled rumble,
 * the smallest nudge of the camera. Nobody says a word; the same thing drops the hero and the teachers into the Undercroft after
 * the camp, and the cove's thumps (`undercroft.ts`) and its Bore Mole are where it leads.
 *
 * The mounds are set pieces with no cells (walked over), laid through the dresser after everything else, on a stream of their own:
 * nothing else in the level moves for them.
 */

export interface DigPlan {
  /** Where the ground gives as the hero passes (the second mound). */
  tremor: { x: number; z: number }
}

/** The tremor, in the sim: where, and whether it has happened. */
export interface DigState { x: number; z: number; done: boolean }

export interface DigCtx {
  seed: number
  w: number
  h: number
  solid: Uint8Array
  kind: Uint8Array
  sealed: Uint8Array
  /** The road from the trapdoor on to the palisade's gate (metres, the gate last). */
  toGate: ReadonlyArray<{ x: number; z: number }>
  /** The camp behind the palisade: the mounds keep to its side of the road. */
  camp?: { x: number; z: number }
  /** Places nothing is laid on, each with its radius (m). */
  avoid: ReadonlyArray<{ x: number; z: number; r: number }>
}

/** Where along the road (share of its length) the three small mounds lie, and how far before the gate the burst one. */
const MOUND_AT = [0.42, 0.6, 0.76] as const
const BURST_BEFORE = 4.4
/** How far to the side of the road (m), growing toward the gate, so the line angles toward the camp. */
const SIDE_D = [1.9, 2.1, 2.3, 2.6] as const
/** The hero passes within this of the second mound (m): the ground gives. */
export const TREMOR_R = 3.2

export const placeDigging = (c: DigCtx, dresser: Dresser): DigPlan | undefined => {
  const { w, h, solid, kind, sealed } = c
  const road = c.toGate
  if (road.length < 2) return undefined
  const rng = mulberry32((c.seed ^ 0x254d1600) >>> 0)
  const taken: Array<{ x: number; z: number; r: number }> = [...c.avoid]
  for (const p of dresser.pieces) taken.push({ x: p.x, z: p.z, r: p.cells.length ? 1.6 : 0.6 })
  const cellOk = (i: number, j: number): boolean => i >= 1 && j >= 1 && i < w - 1 && j < h - 1 && !solid[j * w + i] && kind[j * w + i] === K_GROUND && !sealed[j * w + i]
  const fits = (x: number, z: number, r: number): boolean => {
    const i0 = Math.floor((x - r * 0.6) / CELL)
    const i1 = Math.floor((x + r * 0.6) / CELL)
    const j0 = Math.floor((z - r * 0.6) / CELL)
    const j1 = Math.floor((z + r * 0.6) / CELL)
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (!cellOk(i, j)) return false
    return taken.every(t => Math.hypot(t.x - x, t.z - z) >= t.r + r)
  }
  const segs = road.slice(1).map((b, k) => ({ a: road[k]!, b, len: Math.hypot(b.x - road[k]!.x, b.z - road[k]!.z) }))
  const total = segs.reduce((s, q) => s + q.len, 0)
  if (total < 12) return undefined
  /** The point `d` metres along the road, and the road's way there. */
  const at = (d: number): { x: number; z: number; ux: number; uz: number } => {
    let left = Math.max(0, Math.min(total - 1e-3, d))
    for (const s of segs) {
      if (s.len < 1e-3) continue
      if (left <= s.len) {
        const ux = (s.b.x - s.a.x) / s.len
        const uz = (s.b.z - s.a.z) / s.len
        return { x: s.a.x + ux * left, z: s.a.z + uz * left, ux, uz }
      }
      left -= s.len
    }
    const s = segs[segs.length - 1]!
    return { x: s.b.x, z: s.b.z, ux: (s.b.x - s.a.x) / (s.len || 1), uz: (s.b.z - s.a.z) / (s.len || 1) }
  }
  const placed: Array<{ x: number; z: number }> = []
  const spots = [...MOUND_AT.map(f => f * total), total - BURST_BEFORE]
  spots.forEach((d, q) => {
    const burst = q === spots.length - 1
    const r = burst ? 1.5 : 0.95
    const p = at(d)
    // The road's left-hand normal; the camp's side first.
    const nx = -p.uz
    const nz = p.ux
    const campSide = c.camp ? Math.sign((c.camp.x - p.x) * nx + (c.camp.z - p.z) * nz) || 1 : 1
    // The camp's side first, a little along the road either way, a little nearer or further out; then the other side. The burst
    // one only ever slides back from the gate (never past it).
    const slides = burst ? [0, -1.5, -3, -4.5, -6] : [0, 1.5, -1.5, 3, -3]
    const tries: Array<readonly [number, number, number]> = []
    for (const side of [campSide, -campSide]) for (const slide of slides) for (const k of [1, 0.8, 1.3]) tries.push([side, k, slide])
    for (const [side, k, slide] of tries) {
      const off = SIDE_D[q]! * k
      const x = p.x + nx * off * side + p.ux * slide
      const z = p.z + nz * off * side + p.uz * slide
      if (!fits(x, z, r)) continue
      dresser.lay(burst ? 'digBurst' : 'digMound', x, z, Math.atan2(p.ux, p.uz) + (rng() - 0.5) * 0.8)
      taken.push({ x, z, r })
      placed.push({ x, z })
      return
    }
  })
  // The second small mound shakes; with fewer, the first there is.
  const t = placed[1] ?? placed[0]
  return t ? { tremor: { x: t.x, z: t.z } } : undefined
}

/** Arm the tremor from the plan. */
export const populateDig = (sim: Sim, plan: DigPlan | undefined): void => {
  sim.dig = plan ? { x: plan.tremor.x, z: plan.tremor.z, done: false } : null
}

/**
 * One step: the hero passes the shaking mound and the ground gives, once (true that step: the mode plays the rumble and nudges the
 * camera; the soil and clods are the `crawlOut` effect).
 */
export const stepDig = (sim: Sim): boolean => {
  const d = sim.dig
  if (!d || d.done) return false
  const u = sim.hero.unit
  if (!u.alive || Math.hypot(u.x - d.x, u.z - d.z) > TREMOR_R) return false
  d.done = true
  sim.emit({ t: 'fx', id: 'crawlOut', x: d.x, z: d.z, sfx: '-' })
  return true
}
