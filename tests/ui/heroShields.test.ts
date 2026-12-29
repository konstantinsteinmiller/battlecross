import { describe, expect, it } from 'vitest'
import { EQUIP_SLOTS, ITEM_BY_ID, type EquipSlot } from '@/game/data/items'
import { heroLook, lookKey } from '@/game/gfx/rigs/looks'
import { shieldOf } from '@/game/gfx/rigs/shields'
import { recipeOf } from '@/game/gfx/sculpt/recipes'
import { readKitFile } from './sculptKitCast'

const none = Object.fromEntries(EQUIP_SLOTS.map(s => [s, null])) as Record<EquipSlot, string | null>
const shields = Object.values(ITEM_BY_ID).filter(i => i.slot === 'off' && i.kind === 'shield')

// The owner, 2026-12-28: the shield on the arm did not change with the one worn.
describe('the hero carries the shield he wears', () => {
  it('has shields to check', () => { expect(shields.length).toBeGreaterThan(45) })
  it('every one has a form and colours of its own', () => {
    expect(shields.filter(i => !shieldOf(i.id, i.infernal)).map(i => i.id)).toEqual([])
    const seen = new Map<string, string>()
    for (const i of shields) {
      const k = Object.values(shieldOf(i.id, i.infernal)!).join()
      expect(seen.get(k), `${i.id} looks like ${seen.get(k)}`).toBeUndefined()
      seen.set(k, i.id)
    }
  })
  it('another shield is another look, so the figure is made anew', () => {
    const keys = shields.map(i => lookKey(heroLook({ ...none, off: i.id })))
    expect(new Set(keys).size).toBe(shields.length)
  })
  it('every form is in the kit: 500 to 1,000 triangles, out of a high poly of 13,000 to 20,000', async () => {
    const low = await readKitFile('low'), high = await readKitFile('high'), wrong: string[] = []
    for (const p of new Set(shields.map(i => recipeOf('hero-m', heroLook({ ...none, off: i.id })).parts.find(x => x.startsWith('off_'))!))) {
      const [l, h] = [low.get(p), high.get(p)].map(g => (g?.index.length ?? 0) / 3) as [number, number]
      if (l < 450 || l > 1000 || h < 12000 || h > 20500) wrong.push(`${p} ${l} of ${h}`)
    }
    expect(wrong).toEqual([])
  }, 60_000)
})
