import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { HELP_CALLS, armOpeningCall, cageCallAtTrapdoor, helpPeriod, stepHelp } from '@/game/sim/camp'

/**
 * The stretched first level opens on the cage (the owner's pick of 2026-12-08, in place of the cut to it from the trapdoor's
 * clearing): the first teacher cries out at once, the cage counts as seen, and the calls go on from there as before.
 */

const DT = 1 / 60

describe('the first level opens on the cage', () => {
  for (const seed of [1, 42]) {
    it(`the first cry at once, then the calls at their pace (seed ${seed})`, () => {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
      const ref = referenceBuild({ cls: 'aegis', level: 1 })
      const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
      applyPlan(sim, plan)
      createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
      populateZone(sim, plan, 'plains', [])
      expect(cageCallAtTrapdoor(sim), 'the stretched level: the scene arms the calls').toBe(true)
      sim.events.length = 0
      expect(armOpeningCall(sim)).toBe(true)
      const cry = sim.events.find(e => e.t === 'bark')
      expect(cry && cry.t === 'bark' && cry.key).toBe(HELP_CALLS[0]!.key)
      expect(sim.camp!.seen).toBe(true)
      expect(armOpeningCall(sim), 'once').toBe(false)
      // The next cry comes `helpPeriod(1)` later (the hero far from the cage, nothing else in the way).
      let next = -1
      for (let i = 0; i < 60 * 8 && next < 0; i++) {
        sim.events.length = 0
        stepHelp(sim, DT)
        if (sim.events.some(e => e.t === 'bark')) next = i * DT
      }
      expect(next).toBeGreaterThan(helpPeriod(1) - 0.2)
      expect(next).toBeLessThan(helpPeriod(1) + 0.2)
    })
  }
})
