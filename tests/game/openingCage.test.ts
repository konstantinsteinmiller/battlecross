import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { HELP_CALLS, HELP_CUT_LEAD, HELP_MONOLOG, HELP_ROUND_S, armCageCall, cageCallAtTrapdoor, stepHelp } from '@/game/sim/camp'

/**
 * The cage's cries on the stretched first level (owner, 2026-12-12): they no longer open the level. They wait until they are
 * called (the stray dog, `sim/dog.ts`): the hero's "Is there somebody screaming for help?", the first cry a moment later (the
 * view cuts to the cage on it), and the first round's calls go on from there at their pace (`helpCries.test.ts`: what follows it).
 */

const DT = 1 / 60

describe('the cage\'s cries wait for their call', () => {
  for (const seed of [1, 42]) {
    it(`silent until called; then the hero's line, the first cry, and the calls at their pace (seed ${seed})`, () => {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
      const ref = referenceBuild({ cls: 'aegis', level: 1 })
      const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
      applyPlan(sim, plan)
      createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
      populateZone(sim, plan, 'plains', [])
      expect(cageCallAtTrapdoor(sim), 'the stretched level: the cries are called, they do not begin by themselves').toBe(true)
      // Nothing by itself, however long he stands or walks.
      sim.events.length = 0
      sim.hero.unit.z -= 6
      for (let i = 0; i < 60 * 12; i++) stepHelp(sim, DT)
      expect(sim.events.some(e => e.t === 'bark')).toBe(false)
      expect(sim.camp!.seen ?? false).toBe(false)
      // Called: his line at once, the cage counts as seen, and only once.
      expect(armCageCall(sim)).toBe(true)
      expect(sim.events.filter(e => e.t === 'bark').map(e => e.t === 'bark' && e.key)).toEqual([HELP_MONOLOG])
      expect(sim.camp!.seen).toBe(true)
      expect(armCageCall(sim), 'once').toBe(false)
      // The first cry a moment later.
      const cries: number[] = []
      for (let i = 0; i < 60 * 9; i++) {
        sim.events.length = 0
        stepHelp(sim, DT)
        const b = sim.events.find(e => e.t === 'bark')
        if (b && b.t === 'bark') { if (!cries.length) expect(b.key).toBe(HELP_CALLS[0]!.key); cries.push(i * DT) }
      }
      expect(cries.length).toBeGreaterThanOrEqual(2)
      expect(cries[0]!).toBeGreaterThan(HELP_CUT_LEAD - 0.2)
      expect(cries[0]!).toBeLessThan(HELP_CUT_LEAD + 1.3)
      // The next comes `HELP_ROUND_S` after it (the hero far from the cage, nothing else in the way).
      expect(cries[1]! - cries[0]!).toBeGreaterThan(HELP_ROUND_S - 0.2)
      expect(cries[1]! - cries[0]!).toBeLessThan(HELP_ROUND_S + 0.2)
    })
  }
})
