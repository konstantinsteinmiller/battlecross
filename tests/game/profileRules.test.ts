// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ITEM_BY_ID } from '@/game/data/items'
import { drainAndResetModules, drainPersist, holdGameState } from '../stubs/drainPersist'
import { xpToNext } from '@/game/data/progression'

/**
 * The rules of the hero's own sheet: points, learning from trainers, the
 * loadout, gear, shops, the potion belt and the permanent quest decisions.
 * Everything here goes through `state/profile.ts`, as the menus do.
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

describe('levels and attribute points (GDD §4.1)', () => {
  it('a level is three points; spending one is permanent and counted', () => {
    expect(p.grantXp(xpToNext(1))).toBe(1)
    expect(p.profile.level).toBe(2)
    expect(p.profile.hero.points).toBe(3)
    expect(p.spendPoint('str')).toBe(true)
    expect(p.spendPoint('str', 2)).toBe(true)
    expect(p.profile.hero.attrs.str).toBe(8)
    expect(p.profile.hero.points).toBe(0)
    expect(p.spendPoint('dex')).toBe(false)
    expect(p.profile.hero.attrs.dex).toBe(5)
  })

  it('the character button pulses for points until the page is opened, and again at the next level (#108)', () => {
    p.grantXp(xpToNext(1))
    expect(p.unseenPoints()).toBe(3)
    p.seePoints()
    expect(p.unseenPoints()).toBe(0)
    expect(p.profile.hero.points).toBe(3)
    // Spending some keeps it quiet; the next level wakes it for the new points only.
    p.spendPoint('str', 2)
    expect(p.unseenPoints()).toBe(0)
    p.grantXp(xpToNext(2))
    expect(p.unseenPoints()).toBe(3)
  })

  it('XP keeps counting after the cap, as lifetime XP', () => {
    p.grantXp(50_000_000)
    expect(p.profile.level).toBe(30)
    const before = p.lifetimeXp()
    p.grantXp(1234)
    expect(p.profile.level).toBe(30)
    expect(p.lifetimeXp()).toBe(before + 1234)
    expect(p.xp01()).toBe(1)
  })
})

describe('trainers and the loadout (GDD §4.2)', () => {
  it('learning costs gold and needs the level and attributes; the reason it fails is told', () => {
    expect(p.learnBlock('shieldSlam')).toBe('known')
    expect(p.learnBlock('fireball')).toBe('gold')
    p.profile.gold = 10_000
    expect(p.learnBlock('fireball')).toBe('')
    expect(p.learnBlock('flamePillar')).toBe('level')
    p.profile.level = 10
    expect(p.learnBlock('flamePillar')).toBe('attrs')
    const gold = p.profile.gold
    expect(p.learnSkill('fireball')).toBe(true)
    expect(p.profile.gold).toBe(gold - p.skillCost('fireball'))
    expect(p.knows('fireball')).toBe(true)
    expect(p.learnSkill('fireball')).toBe(false)
  })

  it('a hero may learn from ANY trainer: the build is classless', () => {
    p.profile.gold = 10_000
    for (const id of ['fireball', 'shadowstep', 'royalGuard', 'temporalStasis', 'sanguineFlask', 'aetherPistol', 'stoneSpike']) {
      expect(p.learnSkill(id), id).toBe(true)
    }
    expect(p.profile.hero.learned).toHaveLength(8)
  })

  it('a new skill drops into the first free slot of its kind; the ninth active waits', () => {
    p.profile.gold = 100_000
    // (The level has opened all eight slots: at level 1 only three are open, see skillSlots.test.ts.)
    p.profile.level = 12
    for (const id of ['fireball', 'shadowstep', 'royalGuard', 'temporalStasis', 'sanguineFlask', 'stoneSpike', 'aetherPistol']) p.learnSkill(id)
    expect(p.profile.hero.active).toEqual(['shieldSlam', 'fireball', 'shadowstep', 'royalGuard', 'temporalStasis', 'sanguineFlask', 'stoneSpike', 'aetherPistol'])
    // A ninth (there are eight first-level actives: a stronger hero learns one more).
    p.profile.level = 30
    p.profile.hero.attrs = { str: 40, dex: 40, int: 40, end: 40, skl: 40, cha: 40 }
    p.learnSkill('radiantStrike')
    expect(p.profile.hero.active).not.toContain('radiantStrike')
    expect(p.knows('radiantStrike')).toBe(true)
  })

  it('slotting swaps instead of duplicating, and an active never goes in a passive slot', () => {
    p.profile.gold = 100_000
    p.learnSkill('fireball')
    expect(p.setSlot('active', 0, 'fireball')).toBe(true)
    expect(p.profile.hero.active.slice(0, 2)).toEqual(['fireball', 'shieldSlam'])
    expect(p.setSlot('passive', 0, 'fireball')).toBe(false)
    expect(p.setSlot('active', 2, 'cataclysm')).toBe(false)
    expect(p.setSlot('active', 0, '')).toBe(true)
    expect(p.profile.hero.active[0]).toBe('')
    expect(p.setSlot('active', 9, 'fireball')).toBe(false)
  })

  it('a skill whose requirement only gear met drops out of the visit\'s loadout when the gear comes off', () => {
    p.profile.gold = 100_000
    p.profile.level = 6
    // Aegis Aura needs STR 8 / END 6: the starter sword and buckler carry it there.
    p.profile.hero.attrs.str = 5
    expect(p.totalAttrs().str).toBeGreaterThanOrEqual(8)
    expect(p.learnSkill('aegisAura')).toBe(true)
    p.learnSkill('radiantStrike')
    const withGear = p.loadoutActive()
    p.unequip('main')
    p.unequip('off')
    expect(p.totalAttrs().str).toBe(5)
    // Shield Slam needs STR 5 and stays; nothing that needed more may remain.
    expect(p.loadoutActive()).toContain('shieldSlam')
    expect(p.loadoutActive().filter(Boolean).length).toBeLessThanOrEqual(withGear.filter(Boolean).length)
  })

  it('a friendly faction\'s trainers charge less, and Charisma haggles', () => {
    p.profile.level = 5
    const full = p.skillCost('radiantStrike')
    p.profile.quests.rep.order = 2
    const friend = p.skillCost('radiantStrike')
    expect(friend).toBeLessThan(full)
    p.profile.hero.attrs.cha = 30
    expect(p.skillCost('radiantStrike')).toBeLessThan(friend)
  })
})

describe('gear and shops (GDD §6)', () => {
  it('every named item is owned once: a second copy becomes gold', () => {
    expect(p.gainItem('ironBroadsword')).toEqual({ added: true, gold: 0 })
    const gold = p.profile.gold
    const again = p.gainItem('ironBroadsword')
    expect(again.added).toBe(false)
    expect(again.gold).toBeGreaterThan(0)
    expect(p.profile.gold).toBe(gold + again.gold)
    expect(p.profile.inv.items.filter(i => i === 'ironBroadsword')).toHaveLength(1)
  })

  it('an owned item is worn at any level (#98), goes in its own slot, and a new one is flagged until looked at', () => {
    expect(p.canEquip('ironBroadsword')).toBe(false)
    p.gainItem('ironBroadsword')
    expect(p.profile.inv.fresh).toContain('ironBroadsword')
    expect(p.profile.level).toBeLessThan(6) // the sword is a level-6 piece
    expect(p.canEquip('ironBroadsword')).toBe(true)
    expect(p.equipItem('ironBroadsword')).toBe('main')
    expect(p.profile.inv.equipped.main).toBe('ironBroadsword')
    expect(p.profile.inv.fresh).not.toContain('ironBroadsword')
    expect(p.equipItem('voidCannon')).toBeNull()
  })

  it('two trinkets are worn, never the same one twice', () => {
    p.profile.level = 10
    p.gainItem('copperBand')
    p.gainItem('ringOfMending')
    p.gainItem('bandOfSwiftness')
    expect(p.equipItem('copperBand')).toBe('trinket1')
    expect(p.equipItem('ringOfMending')).toBe('trinket2')
    expect(p.equipItem('bandOfSwiftness')).toBe('trinket1')
    expect(p.equipItem('ringOfMending', 'trinket1')).toBe('trinket1')
    const eq = p.profile.inv.equipped
    expect(eq.trinket1).toBe('ringOfMending')
    expect(eq.trinket2).not.toBe('ringOfMending')
  })

  it('a helmet, gloves and boots each go in their own slot, and replace what was worn there (D39)', () => {
    p.profile.level = 10
    for (const id of ['quiltedCap', 'stalkersHood', 'hideGloves', 'ironGauntlets', 'trailBoots', 'pathfindersBoots']) expect(p.gainItem(id).added, id).toBe(true)
    // A fresh hero wears none of them: the first finds matter.
    expect(p.profile.inv.equipped).toMatchObject({ head: null, hands: null, feet: null })
    expect(p.equipItem('quiltedCap')).toBe('head')
    expect(p.equipItem('hideGloves')).toBe('hands')
    expect(p.equipItem('trailBoots')).toBe('feet')
    expect(p.profile.inv.equipped).toMatchObject({ head: 'quiltedCap', hands: 'hideGloves', feet: 'trailBoots', main: 'rustedShortsword', body: 'paddedTunic' })
    expect(p.equippedIn('hideGloves')).toBe('hands')
    // A better one takes the slot; the old one stays in the bag, unworn.
    expect(p.equipItem('stalkersHood')).toBe('head')
    expect(p.equippedIn('quiltedCap')).toBeNull()
    expect(p.owns('quiltedCap')).toBe(true)
    // Worn gear is not sold; taken off, it is.
    expect(p.sellItem('stalkersHood')).toBe(false)
    p.unequip('head')
    expect(p.profile.inv.equipped.head).toBeNull()
    expect(p.sellItem('stalkersHood')).toBe(true)
    expect(p.owns('stalkersHood')).toBe(false)
  })

  it('an item dropped on a slot it does not fit is refused; a named slot it fits takes it', () => {
    p.profile.level = 10
    for (const id of ['quiltedCap', 'ironGauntlets', 'pathfindersBoots', 'copperBand']) p.gainItem(id)
    expect(p.fitsSlot('quiltedCap', 'head')).toBe(true)
    expect(p.fitsSlot('quiltedCap', 'feet')).toBe(false)
    expect(p.fitsSlot('copperBand', 'trinket2')).toBe(true)
    expect(p.fitsSlot('plasmaRifle', 'main')).toBe(false)
    expect(p.equipItem('quiltedCap', 'feet')).toBeNull()
    expect(p.equipItem('ironGauntlets', 'head')).toBeNull()
    expect(p.equipItem('copperBand', 'hands')).toBeNull()
    expect(p.profile.inv.equipped).toMatchObject({ head: null, hands: null, feet: null, trinket1: null })
    expect(p.equipItem('quiltedCap', 'head')).toBe('head')
    expect(p.equipItem('ironGauntlets', 'hands')).toBe('hands')
    expect(p.equipItem('pathfindersBoots', 'feet')).toBe('feet')
    expect(p.equipItem('copperBand', 'trinket2')).toBe('trinket2')
  })

  it('they are worn at any level, bought and sold like the rest, and a second copy is gold', () => {
    p.gainItem('ironcladHelm')
    expect(p.equipItem('ironcladHelm')).toBe('head')
    expect(p.gainItem('ironcladHelm').gold).toBeGreaterThan(0)
    p.profile.gold = 100_000
    const cost = p.buyCost('forgeplateGreaves')
    expect(cost).toBeGreaterThan(0)
    expect(p.buyItem('forgeplateGreaves')).toBe(true)
    expect(p.profile.gold).toBe(100_000 - cost)
    expect(p.profile.inv.fresh).toContain('forgeplateGreaves')
    const gold = p.profile.gold
    expect(p.sellItem('forgeplateGreaves')).toBe(true)
    expect(p.profile.gold - gold).toBeLessThan(cost)
  })

  it('all eight slots feed the stats: a helmet, gloves and boots show on the sheet', () => {
    p.profile.level = 25
    const before = p.computeStats()
    for (const id of ['wyrmguardGreathelm', 'duelistsGrips', 'mistwalkerBoots']) { p.gainItem(id); expect(p.equipItem(id), id).not.toBeNull() }
    const after = p.computeStats()
    expect(after.armor).toBeGreaterThan(before.armor + 40)
    expect(after.attackSpeed).toBeGreaterThan(before.attackSpeed)
    expect(after.moveSpeed).toBeGreaterThan(before.moveSpeed)
    expect(p.totalAttrs().int).toBe(p.profile.hero.attrs.int + ITEM_BY_ID.mistwalkerBoots!.mods.int!)
    // Taken off again, the hero is who he was.
    p.unequip('head'); p.unequip('hands'); p.unequip('feet')
    expect(p.computeStats()).toEqual(before)
  })

  it('wearing something changes the hero\'s stats', () => {
    const before = p.computeStats()
    p.profile.level = 6
    p.gainItem('chainmailVest')
    p.equipItem('chainmailVest')
    const after = p.computeStats()
    expect(after.armor).toBeGreaterThan(before.armor)
    expect(after.power.str).toBeGreaterThan(before.power.str)
  })

  it('buying needs the gold; selling pays less than buying; worn gear is not sold from under the hero', () => {
    expect(p.buyItem('copperBand')).toBe(false)
    p.profile.gold = 1000
    const cost = p.buyCost('copperBand')
    expect(p.buyItem('copperBand')).toBe(true)
    expect(p.profile.gold).toBe(1000 - cost)
    expect(p.buyItem('copperBand')).toBe(false)
    expect(p.sellItem('rustedShortsword')).toBe(false)
    const gold = p.profile.gold
    expect(p.sellItem('copperBand')).toBe(true)
    expect(p.profile.gold - gold).toBeLessThan(cost)
    expect(p.owns('copperBand')).toBe(false)
  })

  it('a sale can be bought back at the price paid, until the visit ends (D38)', () => {
    p.profile.gold = 1000
    p.buyItem('copperBand')
    p.buyItem('ringOfMending')
    expect(p.buyBack).toEqual([])
    expect(p.buyBackItem('copperBand')).toBe(false)
    const before = p.profile.gold
    expect(p.sellItem('copperBand')).toBe(true)
    const paid = p.profile.gold - before
    expect(p.buyBack).toEqual([{ id: 'copperBand', gold: paid }])
    expect(p.buyBackCost('copperBand')).toBe(paid)
    expect(p.buyBackCost('ringOfMending')).toBe(0)
    // Back for exactly what the merchant paid: no gain, no loss.
    expect(p.buyBackItem('copperBand')).toBe(true)
    expect(p.profile.gold).toBe(before)
    expect(p.owns('copperBand')).toBe(true)
    expect(p.buyBack).toEqual([])
    // Not a "new" item again, and not twice.
    expect(p.profile.inv.fresh).not.toContain('copperBand')
    expect(p.buyBackItem('copperBand')).toBe(false)
    // It needs the gold it fetched.
    p.sellItem('copperBand')
    p.sellItem('ringOfMending')
    expect(p.buyBack.map(b => b.id)).toEqual(['copperBand', 'ringOfMending'])
    p.profile.gold = 0
    expect(p.buyBackItem('ringOfMending')).toBe(false)
    expect(p.owns('ringOfMending')).toBe(false)
    // The conversation ends: what was sold stays sold.
    p.profile.gold = 10_000
    p.clearBuyBack()
    expect(p.buyBack).toEqual([])
    expect(p.buyBackItem('copperBand')).toBe(false)
    expect(p.profile.gold).toBe(10_000)
  })

  it('the belt grows from three potions to five, each slot dearer', () => {
    expect(p.profile.inv.potions).toBe(3)
    expect(p.buyPotionSlot()).toBe(false)
    p.profile.gold = 10_000
    const first = p.potionUpgradeCost()
    expect(p.buyPotionSlot()).toBe(true)
    expect(p.potionUpgradeCost()).toBeGreaterThan(first)
    expect(p.buyPotionSlot()).toBe(true)
    expect(p.profile.inv.potions).toBe(p.POTION_MAX)
    expect(p.potionUpgradeCost()).toBe(0)
    expect(p.buyPotionSlot()).toBe(false)
  })
})

describe('decisions (GDD §3.2)', () => {
  it('a decision is made once: its flags, reputation and reward land, and it cannot be remade', () => {
    const gold = p.profile.gold
    expect(p.decideQuest('siege', 'defend')).toBe(true)
    expect(p.hasFlag('oakhavenSaved')).toBe(true)
    expect(p.profile.quests.rep).toMatchObject({ order: 2, syndicate: -3 })
    expect(p.profile.gold).toBe(gold + 300)
    expect(p.decideQuest('siege', 'betray')).toBe(false)
    expect(p.hasFlag('oakhavenFallen')).toBe(false)
    expect(p.profile.quests.done.siege).toBe('defend')
  })

  it('an option the hero does not qualify for cannot be forced', () => {
    expect(p.decideQuest('goblinKing', 'pact')).toBe(false)
    p.profile.hero.attrs.cha = 8
    expect(p.decideQuest('goblinKing', 'pact')).toBe(true)
    expect(p.isNodeOpen('arena')).toBe(false)
    p.clearNode('plains')
    p.clearNode('hollows')
    expect(p.isNodeOpen('arena')).toBe(true)
  })

  it('reputation stays inside −5…5 however the choices stack', () => {
    p.profile.quests.rep.order = 4
    p.decideQuest('siege', 'defend')
    p.decideQuest('core', 'destroy')
    expect(p.profile.quests.rep.order).toBe(5)
    expect(p.profile.quests.rep.syndicate).toBeGreaterThanOrEqual(-5)
  })

  it('a quest can hand over a named item', () => {
    p.decideQuest('oracle', 'slay')
    expect(p.owns('oraclesHourglass')).toBe(true)
  })

  it('clearing a zone counts once', () => {
    expect(p.clearNode('plains')).toBe(true)
    expect(p.clearNode('plains')).toBe(false)
    expect(p.profile.story).toBe(1)
    expect(p.clearNode('sunford')).toBe(true)
    expect(p.profile.story).toBe(1)
  })
})
