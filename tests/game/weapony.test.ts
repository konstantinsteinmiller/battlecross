import { beforeEach, describe, expect, it } from 'vitest'
import { generateZone } from '@/game/sim/zoneGen'
import { ZONES } from '@/game/data/zones'
import { Sim } from '@/game/sim/world'
import { applyPlan, populateZone } from '@/game/sim/director'
import { createHero } from '@/game/sim/hero'
import { referenceBuild } from '@/game/sim/bot'
import { CELL, isSolidAt } from '@/game/sim/grid'
import { ITEM_BY_ID } from '@/game/data/items'
import { ROAD_NPCS } from '@/game/data/mentor'
import { conversationOf } from '@/game/data/dialogs'
import { WEAPONY_DISCOUNT, WEAPONY_NPC, WEAPONY_SCALES, WEAPONY_TIER, WEAPONY_WARES } from '@/game/data/weapony'
import { WEAPONY_HINT_AFTER_S, placeWeapony, stepWeaponyHint, weapony, weaponyBought, weaponyHint, weaponyUnit } from '@/game/coach/weapony'
import { buyCost, buyItem, profile } from '@/game/state/profile'
import { LOOKS } from '@/game/gfx/rigs/looks'
import { CARDS } from '@/game/audio/voiceCards'
import en from '@/i18n/locales/en'

/**
 * Weapony Landfill (#256): a trader just inside the Goblin Hollows who sells magic (Uncommon) weapons only, one per attribute a
 * blow scales with, and an Uncommon shield, all forty percent off; after a purchase the portrait's lightbox says to put it on.
 */

const SEEDS = [1, 2, 3, 5, 7, 9, 11, 21, 42, 77, 99, 1234]

const hollows = (seed: number): Sim => {
  const plan = generateZone(ZONES.hollows, seed)
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 4, difficulty: 1, mode: 'zone', zone: 'hollows' })
  applyPlan(sim, plan)
  const ref = referenceBuild({ level: 4, cls: 'aegis' })
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'hollows', [])
  return sim
}

describe('Weapony Landfill\'s shelf', () => {
  it('one Uncommon weapon for every attribute a blow scales with, then an Uncommon shield, nothing else', () => {
    expect(WEAPONY_WARES).toHaveLength(WEAPONY_SCALES.length + 1)
    const weapons = WEAPONY_WARES.slice(0, WEAPONY_SCALES.length).map(id => ITEM_BY_ID[id]!)
    expect(weapons.map(w => w.weapon?.scale)).toEqual([...WEAPONY_SCALES])
    for (const w of weapons) expect(w.slot).toBe('main')
    const shield = ITEM_BY_ID[WEAPONY_WARES[WEAPONY_WARES.length - 1]!]!
    expect(shield.slot).toBe('off')
    expect(shield.kind).toBe('shield')
    for (const id of WEAPONY_WARES) {
      expect(ITEM_BY_ID[id]!.tier).toBe(WEAPONY_TIER)
      expect(ITEM_BY_ID[id]!.infernal).toBeFalsy()
    }
  })

  it('is a shop of exactly those pieces, forty percent off, with a name, a shop line, a look and a voice', () => {
    const n = ROAD_NPCS.find(r => r.id === WEAPONY_NPC)!
    expect(n.role).toBe('shop')
    expect(n.stock?.only).toEqual(WEAPONY_WARES)
    expect(n.discount).toBe(0.4)
    expect(WEAPONY_DISCOUNT).toBe(0.4)
    expect(en.npc.weaponyLandfill.name).toBe('Weapony Landfill')
    expect(en.npc.weaponyLandfill.talk).toMatch(/forty percent/i)
    expect(LOOKS[WEAPONY_NPC]).toBeTruthy()
    expect(CARDS[WEAPONY_NPC]).toBeTruthy()
  })

  it('talks only of the trade: a greeting that tells of the discount, the trade, the way back and goodbye', () => {
    const c = conversationOf(WEAPONY_NPC)!
    expect(c).toBeTruthy()
    expect(JSON.stringify(c.nodes.root)).toContain('"shop"')
    expect(c.voice).toBe(WEAPONY_NPC)
    expect(c.back.shop?.length).toBe(1)
    expect(en.dlg.weaponyLandfill.hello['2']).toMatch(/forty percent/i)
    expect(en.dlg.weaponyLandfill.bye['1']).toBeTruthy()
  })
})

describe('buying at his discount', () => {
  beforeEach(() => {
    profile.inv.items.length = 0
    profile.inv.fresh.length = 0
  })

  it('every price is forty percent below the hero\'s own', () => {
    for (const id of WEAPONY_WARES) {
      const full = buyCost(id)
      const cut = buyCost(id, WEAPONY_DISCOUNT)
      expect(cut).toBeLessThan(full)
      expect(Math.abs(cut - full * 0.6)).toBeLessThanOrEqual(1)
    }
  })

  it('charges the lower price', () => {
    const id = WEAPONY_WARES[0]!
    const cost = buyCost(id, WEAPONY_DISCOUNT)
    profile.gold = cost
    expect(buyItem(id, WEAPONY_DISCOUNT)).toBe(true)
    expect(profile.gold).toBe(0)
    expect(profile.inv.items).toContain(id)
  })
})

describe('where he stands', () => {
  it('near the Hollows\' entrance on open ground in every visit, an npc nothing aims at, facing the hero', () => {
    for (const seed of SEEDS) {
      const sim = hollows(seed)
      expect(placeWeapony(sim)).toBe(true)
      const u = weaponyUnit(sim)!
      const h = sim.hero.unit
      expect(u.rank).toBe('npc')
      expect(u.team).toBe(0)
      expect(u.npc).toBe(WEAPONY_NPC)
      const d = Math.hypot(u.x - h.x, u.z - h.z)
      expect(d).toBeGreaterThanOrEqual(3.9)
      expect(d).toBeLessThanOrEqual(10.1)
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) expect(isSolidAt(sim.grid, u.x + di * CELL, u.z + dj * CELL)).toBe(false)
      for (const o of sim.units) if (o.alive && o !== u && o !== h) expect(Math.hypot(o.x - u.x, o.z - u.z)).toBeGreaterThanOrEqual(3)
      const toHero = Math.atan2(h.x - u.x, h.z - u.z)
      expect(Math.abs(Math.atan2(Math.sin(u.facing - toHero), Math.cos(u.facing - toHero)))).toBeLessThan(0.01)
      // Placing him twice keeps one of him.
      placeWeapony(sim)
      expect(sim.units.filter(o => o.npc === WEAPONY_NPC)).toHaveLength(1)
    }
  })
})

describe('the lightbox after a purchase', () => {
  beforeEach(() => { weapony.bought = ''; weapony.wait = 0 })

  it('comes two quiet seconds after his window and talk are closed, once', () => {
    const id = WEAPONY_WARES[0]!
    weaponyBought(id)
    // While the shop or the talk is open nothing counts.
    for (let i = 0; i < 300; i++) expect(stepWeaponyHint(1 / 30, true)).toBe('')
    let t = 0
    let got = ''
    while (!got && t < 5) { got = stepWeaponyHint(1 / 30, false); t += 1 / 30 }
    expect(got).toBe(id)
    expect(t).toBeGreaterThanOrEqual(WEAPONY_HINT_AFTER_S - 1e-6)
    expect(t).toBeLessThan(WEAPONY_HINT_AFTER_S + 0.1)
    for (let i = 0; i < 300; i++) expect(stepWeaponyHint(1 / 30, false)).toBe('')
  })

  it('a window opened in between starts the wait over', () => {
    weaponyBought(WEAPONY_WARES[0]!)
    for (let i = 0; i < 45; i++) stepWeaponyHint(1 / 30, false)
    stepWeaponyHint(1 / 30, true)
    for (let i = 0; i < 45; i++) expect(stepWeaponyHint(1 / 30, false)).toBe('')
  })

  it('says to put it on, at any level: every piece he owns can be worn (#98, #playtest-weakspots round 2 #9)', () => {
    const id = WEAPONY_WARES[0]!
    const lvl = ITEM_BY_ID[id]!.level
    expect(weaponyHint(id, lvl)).toEqual({ key: 'hud.equipHint', args: {} })
    expect(weaponyHint(id, lvl - 1)).toEqual({ key: 'hud.equipHint', args: {} })
    expect(en.hud.equipHintLater).toContain('{level}')
  })
})
