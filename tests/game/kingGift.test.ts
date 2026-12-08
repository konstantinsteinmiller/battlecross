// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ITEM_BY_ID } from '@/game/data/items'
import { KING_CALL_GIFT, KING_GIFT_TIP } from '@/game/data/kingCall'
import { drainAndResetModules, drainPersist, holdGameState } from '../stubs/drainPersist'

/**
 * Mara's gifts for answering her call at once (#Event-Analysis round 3, A; the owner's pick of 2026-12-08): a +4 Dexterity ring
 * and a +4 Dexterity buckler, existing pieces, put on at once; once per save; the buckler stays in the bag beside a tome, and
 * the auto-equip never swaps a gift back for the wooden buckler it replaced.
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

describe('Mara\'s gifts', () => {
  it('a ring and a buckler, each +3 to +4 Dexterity, both existing pieces', () => {
    const [ring, off] = KING_CALL_GIFT.map(id => ITEM_BY_ID[id]!)
    expect(ring.slot).toBe('trinket')
    expect(ring.kind).toBe('ring')
    expect(ring.mods.dex).toBe(4)
    expect(off.slot).toBe('off')
    expect(off.kind).toBe('shield')
    expect(off.mods.dex).toBeGreaterThanOrEqual(3)
    expect(off.mods.dex).toBeLessThanOrEqual(4)
  })

  it('both go on at once, once per save', () => {
    expect(p.profile.inv.equipped.off).toBe('woodenBuckler')
    const on = p.giveKingGift()
    expect(on).toEqual([...KING_CALL_GIFT])
    expect(p.equippedIn('bandOfSwiftness')).toMatch(/^trinket/)
    expect(p.profile.inv.equipped.off).toBe('smithMasterDexSilverShield')
    expect(p.profile.tips[KING_GIFT_TIP]).toBe(true)
    expect(p.giveKingGift(), 'once').toEqual([])
  })

  it('a tome in the off hand stays: the buckler waits in the bag', () => {
    p.gainItem('tomeOfNovices')
    p.equipItem('tomeOfNovices')
    p.giveKingGift()
    expect(p.profile.inv.equipped.off).toBe('tomeOfNovices')
    expect(p.owns('smithMasterDexSilverShield')).toBe(true)
  })

  it('the auto-equip never puts the wooden buckler back over the gift, even for a strength build', () => {
    p.profile.hero.attrs.str = 30
    p.profile.hero.attrs.end = 30
    p.giveKingGift()
    p.autoEquipBetter()
    expect(p.profile.inv.equipped.off).toBe('smithMasterDexSilverShield')
  })
})
