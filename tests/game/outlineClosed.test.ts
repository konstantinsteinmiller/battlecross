import { describe, expect, it } from 'vitest'
import type { BufferGeometry } from 'three'
import { cap, dome, ell, limb, lathe, rbox, rcone, rcyl, rock, rod, sph, spike, torus, blade } from '@/game/gfx/kit'
import { plantGeometry } from '@/game/gfx/plants'
import { PLANTS } from '@/game/data/plants'
import { waveProps } from '@/game/gfx/arenaWaveProps'
import { wallParts } from '@/game/gfx/terrain'
import { merge } from '@/game/gfx/kit'

/**
 * The toon outline is an inverted hull: the BACK faces of the mesh, pushed out (`gfx/cel.ts`, toon-outline.md). A mesh with a hole
 * in it (an open dome, a tube, a card) has no back faces at the hole, so where the hole is a silhouette the line is simply
 * missing, from some angles and not others. So every shape the builders make is WATERTIGHT: each edge (vertices welded by
 * position) belongs to exactly two triangles. The lathe's pole rings (a radius of 0.002) are a hole too small to see and pass.
 */

/** Boundary edges of a geometry after welding positions: the edges that belong to an odd number of triangles. */
export const openEdges = (g: BufferGeometry, weld = 1e3): number => {
  const p = g.attributes.position!
  const idx = g.index
  const key = (i: number): string => `${Math.round(p.getX(i) * weld)},${Math.round(p.getY(i) * weld)},${Math.round(p.getZ(i) * weld)}`
  const n = idx ? idx.count : p.count
  const at = (k: number): number => (idx ? idx.getX(k) : k)
  const edges = new Map<string, number>()
  for (let t = 0; t < n; t += 3) {
    const v = [key(at(t)), key(at(t + 1)), key(at(t + 2))]
    if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) continue
    for (let e = 0; e < 3; e++) {
      const a = v[e]!
      const b = v[(e + 1) % 3]!
      const k = a < b ? `${a}|${b}` : `${b}|${a}`
      edges.set(k, (edges.get(k) ?? 0) + 1)
    }
  }
  let open = 0
  for (const c of edges.values()) if (c % 2 === 1) open++
  return open
}

describe('every shape the builders make is watertight, so its outline has no gap', () => {
  it('the kit\'s primitives (a dome is closed by a fan across its rim)', () => {
    const shapes: Record<string, BufferGeometry> = {
      sph: sph(1), ell: ell(1, 0.5, 1), cap: cap(0.3, 1), torus: torus(1, 0.2), rcyl: rcyl(0.5, 1), rcone: rcone(0.5, 0.2, 1), rbox: rbox(1, 1, 1),
      rock: rock(1), limb: limb(0.1, 0.1, 1), spike: spike(0.1, 1), rod: rod(0.1, 1), blade: blade(1, 0.2, 0.05), lathe: lathe([[0, 0], [1, 0.5], [0, 1]]),
      dome: dome(1), domeHigh: dome(1, 1.84, 12, 7), domeSmall: dome(0.2, 1.5, 8, 3)
    }
    for (const [name, g] of Object.entries(shapes)) expect(openEdges(g), name).toBe(0)
  })

  it('the herbs', () => {
    // (A bell's lathe is a closed shell with a pole ring of radius 0.002: a hole of 2 mm, welded away.)
    for (const p of PLANTS) expect(openEdges(plantGeometry(p.id as never).lit, 100), p.id).toBe(0)
  })

  it('the colosseum\'s chariots, horses, catapults and the standing pillars', () => {
    for (const [k, p] of Object.entries(waveProps())) expect(openEdges(merge(p.lit)), k).toBe(0)
    expect(openEdges(merge(wallParts().spire!)), 'spire').toBe(0)
  })
})
