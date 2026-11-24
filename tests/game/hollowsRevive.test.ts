import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { REVIVE_GIFT, giveReviveFlasks, kill, reviveHero } from '@/game/sim/combat'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan } from '@/game/sim/director'
import { ZONES } from '@/game/data/zones'
import { noGear } from '@/game/data/items'
import { startAttrs } from '@/game/data/attributes'

/**
 * The Goblin Hollows' two falls (`flow.ts` `offerSecondWind`, `zoneMode.secondWind`): the first is got up from for free, the second by a
 * video, which also brings 2 health potions and 1 mana potion. The count of falls is the hero's own (`reviveHero`).
 */

const hollows = (): Sim => {
  const plan = generateZone(ZONES.hollows, 3)
  const sim = new Sim({ seed: 3, w: plan.w, h: plan.h, level: 4, difficulty: 1, mode: 'zone', zone: 'hollows' })
  applyPlan(sim, plan)
  createHero(sim, { build: { level: 4, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3, manaPotions: 1 })
  return sim
}

describe('the Hollows revive', () => {
  it('counts each fall got up from, and the second one brings the flasks', () => {
    const sim = hollows()
    const h = sim.hero
    expect(h.falls ?? 0).toBe(0)
    kill(sim, h.unit, null)
    sim.ended = 'defeat'
    expect(reviveHero(sim)).toBe(true)
    expect(h.falls).toBe(1)
    kill(sim, h.unit, null)
    sim.ended = 'defeat'
    const [p0, m0] = [h.potions, h.manaPotions]
    expect(reviveHero(sim)).toBe(true)
    expect(h.falls).toBe(2)
    giveReviveFlasks(sim)
    expect(h.potions).toBe(p0 + REVIVE_GIFT.health)
    expect(h.manaPotions).toBe(m0 + REVIVE_GIFT.mana)
    // The belt holds them.
    expect(h.potionsMax).toBeGreaterThanOrEqual(h.potions)
    expect(h.manaPotionsMax).toBeGreaterThanOrEqual(h.manaPotions)
    expect([REVIVE_GIFT.health, REVIVE_GIFT.mana]).toEqual([2, 1])
  })
})
