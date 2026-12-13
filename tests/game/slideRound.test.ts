import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero, orderMove } from '@/game/sim/hero'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { stepSim } from '@/game/sim/step'
import { plainStats } from '@/game/sim/stats'
import { isSolidAt } from '@/game/sim/grid'
import { OPENING, ZONES } from '@/game/data/zones'

/**
 * A hero ordered to walk through someone who stands fast (Nettle beside him on the road after her card, a townsman) gets past:
 * pushed straight back off them he used to stall for good (#Event-Analysis round 4: a timed run stood 9 minutes against Nettle).
 */
describe('the hero slides round a standing NPC', () => {
  for (const seed of [1, 42]) for (const off of [-0.35, 0, 0.35]) for (const passable of [false, true]) {
    it(`walks into her and gets past (seed ${seed}, her ${off} m off his line${passable ? ', a shadow he walks through' : ''})`, () => {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
      const ref = referenceBuild({ cls: 'aegis', level: 1 })
      const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
      applyPlan(sim, plan)
      createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
      const h = sim.hero.unit
      // (In the big empty room of the level, a little off its middle: the start room is small again and holds the dummy and the chest.)
      const room = plan.clearings[2]!
      h.x = h.px = room.x
      h.z = h.pz = room.z + 3.5
      // A straight 7 m of open ground from the hero (within a metre and a half each side).
      let goal: { x: number; z: number } | null = null
      for (let a = 0; a < Math.PI * 2 && !goal; a += Math.PI / 16) {
        const dx = Math.sin(a), dz = Math.cos(a)
        let open = true
        for (let s = 0; s <= 7 && open; s += 0.25) for (const o of [-1.5, 0, 1.5]) if (isSolidAt(sim.grid, h.x + dx * s - dz * o, h.z + dz * s + dx * o)) open = false
        if (open) goal = { x: h.x + dx * 7, z: h.z + dz * 7 }
      }
      expect(goal).not.toBeNull()
      // Square to his line, `off` metres to one side (the timed run's stall: she stood a little to one side of his way).
      const lx = goal!.x - h.x, lz = goal!.z - h.z, ll = Math.hypot(lx, lz)
      const mid = { x: (h.x + goal!.x) / 2 - (lz / ll) * off, z: (h.z + goal!.z) / 2 + (lx / ll) * off }
      const npc = sim.addUnit({ kind: 'sfShadow', team: 0, rank: 'npc', level: 1, x: mid.x, z: mid.z, r: 0.5, h: 1.45, s: plainStats({ hp: 1000, dmg: 0, speed: 3.6 }), facing: 0, npc: 'nettle' })
      if (passable) npc.passable = true
      orderMove(sim, goal!.x, goal!.z)
      for (let t = 0; t < 6; t += 1 / 30) { stepSim(sim, plan, 1 / 30); sim.events.length = 0 }
      expect(Math.hypot(h.x - goal!.x, h.z - goal!.z)).toBeLessThan(1)
      expect(Math.hypot(npc.x - mid.x, npc.z - mid.z), 'she stood fast').toBeLessThan(0.05)
    })
  }
})
