import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { AMBUSH_WOLVES, WOLF_POUNCE } from '@/game/data/altTutorial'
import { isSolidAt } from '@/game/sim/grid'
import type { SimEvent } from '@/game/sim/types'

/**
 * The wolves after the trapdoor's raiders (owner, 2026-12-07: "a small scare moment"): once the last raider has fallen and the hero
 * has walked on a few steps north of the hatch (owner, 2026-12-12: "a bit north of the trapdoor"), a wolf and a pup lying in the
 * trees off the left and the right of the picture snarl and pounce at him through trees and boulders, then fight like any wolf.
 */

const DT = 1 / 30

const atTheRaiders = (seed: number): { sim: Sim; plan: ReturnType<typeof generateZone>; gi: number } => {
  const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
  const ref = referenceBuild({ cls: 'aegis', level: 1 })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  const h = sim.hero.unit
  h.s.maxHp = h.hp = 1e6
  const gi = sim.groups.findIndex(g => !!g.ambush)
  // Everything before the ambush down; the hero on the hatch until it gives way, then just off its rim.
  for (const u of sim.units) if (u.team === 1 && u.group !== undefined && u.group < gi && !u.npc) { u.hp = 0; u.alive = false }
  for (const q of sim.groups) if (q.id < gi) q.cleared = true
  const a = sim.groups[gi]!.ambush!
  h.x = h.px = a.x
  h.z = h.pz = a.z
  for (let i = 0; i < 90 && !a.sprung; i++) stepSim(sim, plan, DT)
  expect(a.sprung).toBe(true)
  return { sim, plan, gi }
}

/** Set the hero a few steps north of the hatch, on the road on. */
const north = (sim: Sim, gi: number): void => {
  const a = sim.groups[gi]!.ambush!
  const h = sim.hero.unit
  h.x = h.px = a.x
  h.z = h.pz = a.z - WOLF_POUNCE.north - 0.4
  expect(isSolidAt(sim.grid, h.x, h.z), 'open road north of the hatch').toBe(false)
}

describe('the wolves after the trapdoor\'s raiders', () => {
  for (const seed of [1, 5, 42]) {
    it(`pounce out of the trees from both sides once the raiders are down and the hero has walked on north of the hatch (seed ${seed})`, () => {
      const { sim, plan, gi } = atTheRaiders(seed)
      const g = sim.groups[gi]!
      const h = sim.hero.unit
      const raiders = [...g.members]
      for (let i = 0; i < 5; i++) stepSim(sim, plan, DT)
      expect(g.ambush!.wolves, 'no wolves while a raider stands').toBeUndefined()
      for (const id of raiders) { const u = sim.get(id)!; u.hp = 0; u.alive = false }
      for (let i = 0; i < 20; i++) stepSim(sim, plan, DT)
      expect(g.ambush!.wolves, 'not while he stands by the hatch').toBeUndefined()
      expect(g.cleared, 'the ambush is not over yet').toBe(false)
      north(sim, gi)
      stepSim(sim, plan, DT)
      const w = g.ambush!.wolves!
      expect(w, 'the wolves come the step he is north of it').toBeTruthy()
      expect(w.pack.map(p => sim.get(p.id)!.kind)).toEqual(AMBUSH_WOLVES.map(d => d.kind))
      expect(g.cleared, 'the ambush is not over while they are out').toBe(false)
      // Off the picture to the left and the right (the view sees about 7 m to each side), in the trees.
      const sides = w.pack.map(p => Math.sign(p.x0 - h.x))
      expect(new Set(sides).size).toBe(2)
      for (const p of w.pack) expect(Math.abs(p.x0 - h.x)).toBeGreaterThan(7)
      const events: SimEvent[] = []
      let topLift = 0
      const landed = new Map<number, number>()
      for (let i = 0; i < 90 && !w.done; i++) {
        sim.events.length = 0
        stepSim(sim, plan, DT)
        events.push(...sim.events)
        for (const p of w.pack) {
          const u = sim.get(p.id)!
          topLift = Math.max(topLift, u.stunt?.lift ?? 0)
          // How far from him it came down (before the bite's knock-back moved him).
          const land = sim.events.find(e => e.t === 'pounce' && e.id === 'land' && e.unit === p.id)
          if (land && land.t === 'pounce') landed.set(p.id, Math.hypot(land.x - h.x, land.z - h.z))
        }
        // While a wolf is out, it does not cross the hero's way: nothing hurts it, no body pushes it.
        for (const p of w.pack) if (!p.down) expect(sim.get(p.id)!.truce).toBe(true)
      }
      expect(w.done).toBe(true)
      expect(events.filter(e => e.t === 'pounce' && e.id === 'snarl')).toHaveLength(2)
      expect(events.filter(e => e.t === 'pounce' && e.id === 'leap')).toHaveLength(2)
      expect(events.filter(e => e.t === 'pounce' && e.id === 'land')).toHaveLength(2)
      expect(topLift).toBeGreaterThan(WOLF_POUNCE.lift * 0.9)
      // Landed beside him, awake, on open ground, after him.
      for (const p of w.pack) {
        const u = sim.get(p.id)!
        expect(landed.get(p.id)).toBeLessThan(WOLF_POUNCE.land + 1.5)
        expect(isSolidAt(sim.grid, u.x, u.z)).toBe(false)
        expect(u.awake && !u.scripted && !u.carried && !u.truce).toBe(true)
        expect(u.targetId).toBe(h.id)
      }
      // The group clears once they are down.
      for (let i = 0; i < 30; i++) stepSim(sim, plan, DT)
      expect(g.cleared).toBe(false)
      for (const p of w.pack) { const u = sim.get(p.id)!; u.hp = 0; u.alive = false }
      stepSim(sim, plan, DT)
      expect(g.cleared).toBe(true)
    })
  }

  it('one that dies in the air is down; the pack is done all the same', () => {
    const { sim, plan, gi } = atTheRaiders(7)
    const g = sim.groups[gi]!
    for (const id of [...g.members]) { const u = sim.get(id)!; u.hp = 0; u.alive = false }
    stepSim(sim, plan, DT)
    north(sim, gi)
    stepSim(sim, plan, DT)
    const w = g.ambush!.wolves!
    sim.get(w.pack[0]!.id)!.alive = false
    for (let i = 0; i < 90 && !w.done; i++) stepSim(sim, plan, DT)
    expect(w.done).toBe(true)
  })
})
