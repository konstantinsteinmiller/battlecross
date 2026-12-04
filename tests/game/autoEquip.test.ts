// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ITEMS, type ItemDef } from '@/game/data/items'
import { drainAndResetModules, drainPersist, holdGameState } from '../stubs/drainPersist'

/**
 * Auto-equip (#playtest-weakspots round 2 #9): until the hero first reaches the Whispering Woods, a find that is strictly better for
 * his build goes on by itself; a dexterity build takes the dexterity piece. From the Woods on, nothing is put on for him.
 */

type P = typeof import('@/game/state/profile')
let p: P

beforeEach(async () => {
  drainAndResetModules()
  await holdGameState()
  p = await import('@/game/state/profile')
  p.initProfile()
})
afterEach(() => { drainPersist(); vi.restoreAllMocks() })

/** Two pieces for one slot and tier: one raises dexterity and no strength, the other strength and no dexterity. */
const pair = (): [ItemDef, ItemDef] => {
  const leans = (it: ItemDef, a: 'dex' | 'str', b: 'dex' | 'str'): boolean => !it.weapon && !it.unique && (it.mods[a] ?? 0) >= 2 && !(it.mods[b] ?? 0)
  for (const d of ITEMS) {
    if (!leans(d, 'dex', 'str')) continue
    const s = ITEMS.find(x => x.slot === d.slot && x.slot !== 'trinket' && x.tier === d.tier && leans(x, 'str', 'dex') && Math.abs((x.armor ?? 0) - (d.armor ?? 0)) <= 2)
    if (s) return [d, s]
  }
  throw new Error('no pair of pieces to test with')
}
const bare = (): void => { for (const s of Object.keys(p.profile.inv.equipped)) (p.profile.inv.equipped as Record<string, string | null>)[s] = null }

describe('auto-equip until the Woods', () => {
  it('a dexterity build puts on the dexterity piece, not the strength one', () => {
    const [dexIt, strIt] = pair()
    p.profile.hero.attrs.dex = 20
    bare()
    p.gainItem(strIt.id)
    p.gainItem(dexIt.id)
    const on = p.autoEquipBetter()
    expect(on).toContain(dexIt.id)
    expect(on).not.toContain(strIt.id)
    expect(p.equippedIn(dexIt.id)).not.toBeNull()
    // Asked again, nothing changes: the worn piece is the best.
    expect(p.autoEquipBetter()).toEqual([])
  })

  it('a strength build puts on the strength piece', () => {
    const [dexIt, strIt] = pair()
    p.profile.hero.attrs.str = 20
    bare()
    p.gainItem(dexIt.id)
    p.gainItem(strIt.id)
    expect(p.autoEquipBetter()).toContain(strIt.id)
    expect(p.equippedIn(dexIt.id)).toBeNull()
  })

  it('a piece no better than the worn one stays in the bag', () => {
    const [dexIt, strIt] = pair()
    p.profile.hero.attrs.dex = 20
    p.gainItem(dexIt.id)
    p.equipItem(dexIt.id)
    p.gainItem(strIt.id)
    expect(p.autoEquipBetter()).toEqual([])
    expect(p.equippedIn(strIt.id)).toBeNull()
  })

  it('from the Woods on, nothing is put on by itself', () => {
    const [dexIt] = pair()
    p.profile.tips[p.AUTO_EQUIP_OFF_TIP] = true
    bare()
    p.gainItem(dexIt.id)
    expect(p.autoEquipOn()).toBe(false)
    expect(p.autoEquipBetter()).toEqual([])
    expect(p.equippedIn(dexIt.id)).toBeNull()
  })

  it('a weapon is only swapped for one of the same style', () => {
    const worn = ITEMS.find(x => x.weapon?.style === 'melee' && x.tier === 1)!
    const bow = ITEMS.filter(x => x.weapon?.style === 'ranged').sort((a, b) => b.tier - a.tier)[0]!
    p.gainItem(worn.id)
    p.equipItem(worn.id)
    p.gainItem(bow.id)
    p.autoEquipBetter()
    expect(p.profile.inv.equipped.main).toBe(worn.id)
  })
})
