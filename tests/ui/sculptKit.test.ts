import { beforeAll, describe, expect, it } from 'vitest'
import { labCharacters } from '@/game/gfx/rigs/labCatalogue'
import { assemble, dressRig } from '@/game/gfx/sculpt/assemble'
import { withGrips } from '@/game/gfx/sculpt/grips'
import { KIT_HIGH_TRIS, type KitParts } from '@/game/gfx/sculpt/kit'
import { recipeOf } from '@/game/gfx/sculpt/recipes'
import { sculptLook } from '@/game/gfx/sculpt/reference'
import { LOW_OVER_DRAWN, lookModel } from '@/game/gfx/sculpt/todo'
import { checkSculpt } from '@/game/gfx/sculpt/verify'
import { describe1, findFights, trisOf } from '../game/zfightTools'
import { EQUIP_SLOTS, ITEM_BY_ID, type EquipSlot } from '@/game/data/items'
import { heroLook } from '@/game/gfx/rigs/looks'
import { KIT_CAST, dressed, readKitFile } from './sculptKitCast'
import { inkOnHead, loose, topOf } from './sculptTools'

/**
 * The kit (#300, the owner, 2026-12-24): every humanoid put together out of parts that are loaded once. What holds for a figure
 * sculpted whole holds for each of these: its budget, closed, the drawn figure's size and bones, no ink on the face, nothing loose,
 * no two surfaces in one plane.
 */
let kit: { high: KitParts; low: KitParts }
beforeAll(async () => { kit = { high: await readKitFile('high'), low: await readKitFile('low') } }, 60_000)

const none = Object.fromEntries(EQUIP_SLOTS.map(s => [s, null])) as Record<EquipSlot, string | null>

describe('the kit dresses every humanoid', () => {
  it('has as many people as the game', () => expect(KIT_CAST.length).toBeGreaterThan(90))

  it('has no part nobody wears, and the same parts in both files', () => {
    // (Whoever is sculpted whole has a recipe too: the kit can dress everybody.)
    const worn = new Set(labCharacters().flatMap((c) => { const l = sculptLook(c.id); return l ? recipeOf(c.kind === 'hero' ? c.id : lookModel(c), l).parts : [] }))
    // (And what only the hero carries, once he has found it.)
    for (const p of recipeOf('hero-m', { ...sculptLook('hero-m')!, held: 'cannon' }).parts) worn.add(p)
    for (const i of Object.values(ITEM_BY_ID)) if (i.kind === 'shield') for (const p of recipeOf('hero-m', heroLook({ ...none, off: i.id })).parts) worn.add(p)
    expect([...kit.high.keys()].filter(p => !worn.has(p))).toEqual([])
    expect([...kit.low.keys()].sort()).toEqual([...kit.high.keys()].sort())
  })

  it.each(KIT_CAST.map(d => [d.id, d] as const))('%s', (_id, d) => {
    for (const level of ['high', 'low'] as const) {
      const { v, bones, geo, missing, opts } = dressed(d, kit[level])
      expect(missing, level).toEqual([])
      const budget = level === 'high' ? KIT_HIGH_TRIS : Math.floor(v.rig.tris * LOW_OVER_DRAWN)
      expect(checkSculpt(d.c, d.look, geo, bones, budget, opts, false).filter(x => !x.ok).map(x => `${level} ${x.id}: ${x.note}`)).toEqual([])
      const a = assemble(geo, d.look, bones, opts)
      expect(findFights(trisOf(a.geometry, null, d.id, [], 'rig'), 0.003, 0.004, 8).map(describe1), level).toEqual([])
      expect(inkOnHead(a, geo, withGrips(bones), opts.pivots).face, level).toBe(0)
      if (level === 'low') expect(loose(a, withGrips(bones)), level).toEqual([])
      const drawn = topOf(v.rig.mesh)
      dressRig(v.rig, a, { line: 'thin' })
      expect(Math.abs(topOf(v.rig.mesh) - drawn), level).toBeLessThan(0.012)
    }
  }, 60_000)
})
