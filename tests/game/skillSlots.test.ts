// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { drainAndResetModules, drainPersist, holdGameState } from '../stubs/drainPersist'
import { ACTIVE_SLOTS, ACTIVE_SLOT_LEVELS, MAX_PASSIVE_SLOTS, PASSIVE_SLOT_LEVELS, slotsOpenAt } from '@/game/data/skills'

/** Skill slots open by level: three actives and two passives at the start, the rest as the hero grows. */

type P = typeof import('@/game/state/profile')
let p: P
beforeEach(async () => {
  drainAndResetModules()
  await holdGameState()
  p = await import('@/game/state/profile')
  p.initProfile()
})
afterEach(() => { drainPersist() })

describe('which slots a level opens', () => {
  it('actives: three at the start, then one at levels 2, 4, 6, 9 and 12', () => {
    const at = (l: number): number => slotsOpenAt('active', l, ACTIVE_SLOTS)
    expect([1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 20].map(at)).toEqual([3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8])
    expect(ACTIVE_SLOT_LEVELS).toHaveLength(ACTIVE_SLOTS)
  })
  it('passives: two at the start, one at level 5 and one at level 10 (the siege\'s fifth opens by its flag, not a level)', () => {
    const at = (l: number): number => slotsOpenAt('passive', l, 4)
    expect([1, 4, 5, 9, 10, 30].map(at)).toEqual([2, 2, 3, 3, 4, 4])
    expect(PASSIVE_SLOT_LEVELS).toHaveLength(MAX_PASSIVE_SLOTS)
  })
})

describe('a locked slot takes nothing', () => {
  it('a new hero has three active slots and two passive ones to fill', () => {
    expect(p.profile.level).toBe(1)
    expect([0, 1, 2].every(i => p.slotOpen('active', i))).toBe(true)
    expect(p.slotOpen('active', 3)).toBe(false)
    expect(p.slotOpen('passive', 1)).toBe(true)
    expect(p.slotOpen('passive', 2)).toBe(false)
  })
  it('setSlot refuses a closed slot and accepts it once the level opens it', () => {
    p.profile.hero.learned.push('shieldSlam')
    p.profile.hero.active = p.profile.hero.active.map(() => '')
    expect(p.setSlot('active', 3, 'shieldSlam')).toBe(false)
    expect(p.profile.hero.active[3]).toBe('')
    p.profile.level = 2
    expect(p.setSlot('active', 3, 'shieldSlam')).toBe(true)
  })
  it('a learned skill goes to the first free OPEN slot, never a closed one', () => {
    p.profile.hero.active = ['a', 'b', 'c', '', '', '', '', ''].map(x => (x ? 'shieldSlam' : ''))
    expect(p.freeSlot('active')).toBe(-1)
    p.profile.level = 4
    expect(p.freeSlot('active')).toBe(3)
  })
  it('skills left in slots the level has not opened move to open ones, else out', () => {
    p.profile.hero.learned.push('shieldSlam')
    const a = p.profile.hero.active
    a.fill('')
    a[5] = 'shieldSlam'
    p.fitSlots()
    expect(a[5]).toBe('')
    expect(a.filter(Boolean)).toEqual(['shieldSlam'])
    expect(p.slotOpen('active', a.indexOf('shieldSlam'))).toBe(true)
  })
  it('the loadout a zone starts with has nothing in a closed slot', () => {
    p.profile.hero.active[6] = 'shieldSlam'
    expect(p.loadoutActive()[6]).toBe('')
  })
})

describe('the unlock reveal', () => {
  it('a hero who has seen his slots has nothing fresh; a new level opens one that is, until he looks', () => {
    expect([0, 1, 2].some(i => p.slotFresh('active', i))).toBe(false)
    p.profile.level = 2
    expect(p.slotFresh('active', 3)).toBe(true)
    expect(p.slotFresh('active', 2)).toBe(false)
    p.markSlotsSeen()
    expect(p.slotFresh('active', 3)).toBe(false)
  })
  it('a level that opens two slots at once makes both fresh', () => {
    p.profile.level = 12
    expect([3, 4, 5, 6, 7].every(i => p.slotFresh('active', i))).toBe(true)
    expect(p.slotFresh('passive', 2) && p.slotFresh('passive', 3)).toBe(true)
  })
})
