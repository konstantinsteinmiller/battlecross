// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { Matrix4 } from 'three'
import { HEDGE_H, hedgeGeo } from '@/game/gfx/hedgeProp'
import { generateZone } from '@/game/sim/zoneGen'
import { OPENING, ZONES } from '@/game/data/zones'
import { CELL } from '@/game/sim/grid'
import { describe1, findFights, stubCanvas, trisOf, type Tri } from './zfightTools'

/**
 * The thorn hedges that shut the shaman's room (the first level, owner 2026-12-12): brush that grows out of the ground across a
 * corridor and withers when the shaman falls. One merged mesh per hedge; no two of its faces lie in one plane.
 */

stubCanvas()

describe('the thorn hedge', () => {
  it('is as long as asked, taller than the hero, and no two of its faces fight', () => {
    for (const len of [3, 4.5, 6, 10.5]) {
      for (const seed of [1, 2, 77]) {
        const g = hedgeGeo(len, seed)
        g.computeBoundingBox()
        const b = g.boundingBox!
        expect(b.max.x - b.min.x, `len ${len}`).toBeGreaterThan(len - 0.6)
        expect(b.max.x - b.min.x, `len ${len}`).toBeLessThan(len + 1.6)
        expect(b.max.y, 'over his head').toBeGreaterThan(HEDGE_H * 0.7)
        expect(b.max.z - b.min.z, 'a row, not a thicket').toBeLessThan(3)
        const tris: Tri[] = []
        trisOf(g, new Matrix4(), 'hedge', tris, 'lit')
        expect(findFights(tris, 0.006, 0.004, 8).map(describe1), `len ${len} seed ${seed}`).toEqual([])
      }
    }
  })

  it('every hedge of the first level spans its corridor from rock to rock, a row of open cells', () => {
    for (const seed of [1753042044, 1, 5, 42, 77, 1234]) {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
      const s = plan.packs.find(p => !!p.shaman)!.shaman!
      expect(s.hedges.length, `seed ${seed}`).toBe(2)
      for (const q of s.hedges) {
        const rows = new Set(q.cells.map(k => Math.floor(k / plan.w)))
        expect(rows.size, 'one row').toBe(1)
        const j = [...rows][0]!
        const cols = q.cells.map(k => k % plan.w).sort((a, b) => a - b)
        expect(cols[cols.length - 1]! - cols[0]!, 'no gap in it').toBe(cols.length - 1)
        for (const k of q.cells) expect(plan.solid[k], 'open ground until it grows').toBe(0)
        expect(plan.solid[j * plan.w + cols[0]! - 1], 'rock at its left end').toBe(1)
        expect(plan.solid[j * plan.w + cols[cols.length - 1]! + 1], 'rock at its right end').toBe(1)
        expect(q.len).toBeCloseTo(cols.length * CELL, 5)
        expect(q.z).toBeCloseTo((j + 0.5) * CELL, 5)
      }
      // The way in is south of the room, the way on north of it.
      expect(s.hedges[0]!.z).toBeGreaterThan(s.hedges[1]!.z)
    }
  })
})
