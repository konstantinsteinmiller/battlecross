import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { FIRST_BLADE } from '@/game/data/items'
import { THIEF_DARTS, THIEF_STOP_M, rushBeaten, thiefFleeing, thiefRun } from '@/game/sim/thief'
import { heroInTrouble } from '@/game/sim/camp'
import { moveSpeedOf } from '@/game/sim/combat'
import type { SimEvent } from '@/game/sim/types'

/**
 * The first level after the goblin rush (#Event-Analysis round 3, C): no empty 40 seconds. The goblin crouched behind the first chest
 * grabs it as the rush is beaten and runs up the road toward the trapdoor, which is now about 20 m from the landing; one blow fells
 * him and the chest bursts open where he fell, with its blade. No ore rock on the level.
 */

const DT = 1 / 60
const SEEDS = [1, 5, 42, 77, 1234]

const level = (seed: number): { sim: Sim; plan: ReturnType<typeof generateZone> } => {
  const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
  const ref = referenceBuild({ cls: 'aegis', level: 1 })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  sim.hero.unit.s.maxHp = sim.hero.unit.hp = 1e6
  return { sim, plan }
}

describe('the road from the rush to the trapdoor', () => {
  for (const seed of SEEDS) {
    it(`the trapdoor's clearing is about 20 m from the landing, and no ore rock stands on the level (seed ${seed})`, () => {
      const { plan } = level(seed)
      const trap = plan.packs.find(p => !!p.ambush)!
      const d = Math.hypot(trap.x - plan.start.x, trap.z - plan.start.z)
      expect(d).toBeGreaterThan(14)
      expect(d).toBeLessThan(26)
      expect(plan.ores ?? []).toHaveLength(0)
    })
  }
})

describe('the chest thief', () => {
  for (const seed of SEEDS) {
    it(`crouches behind the first chest, runs off with it once the rush is beaten, and drops it opened when felled (seed ${seed})`, () => {
      const { sim, plan } = level(seed)
      const run = thiefRun(sim)!
      expect(run, 'a thief on the stretched first level').toBeTruthy()
      const chest = sim.chests.find(c => c.role === 'tutorial')!
      const u = sim.get(run.id)!
      expect(u.thief && u.truce && !u.awake).toBe(true)
      expect(Math.hypot(u.x - chest.x, u.z - chest.z)).toBeLessThan(2)
      // Nobody counts him as a fight while he hides.
      expect(thiefFleeing(sim)).toBeNull()
      // The rush beaten (its slam): up with the chest, and off.
      for (const r of sim.units) if (r.rush) { r.hp = 0; r.alive = false }
      sim.rushSlammed = true
      const events: SimEvent[] = []
      for (let i = 0; i < 30; i++) { sim.events.length = 0; stepSim(sim, plan, DT); events.push(...sim.events) }
      expect(events.some(e => e.t === 'thief' && e.id === 'grab')).toBe(true)
      expect(chest.state, 'his now: nobody opens it').toBe('hidden')
      expect(u.awake && !u.truce).toBe(true)
      expect(thiefFleeing(sim)).toBeTruthy()
      expect(heroInTrouble(sim), 'a thief is no fight').toBe(false)
      // He is slower than the hero, and stops short of the trapdoor.
      for (let i = 0; i < 60 * 12 && run.phase !== 'cornered'; i++) stepSim(sim, plan, DT)
      expect(run.phase).toBe('cornered')
      const trap = plan.packs.find(p => !!p.ambush)!
      expect(Math.hypot(u.x - trap.x, u.z - trap.z)).toBeGreaterThan(THIEF_STOP_M - 2.5)
      expect(sim.groups.find(g => g.ambush)!.ambush!.sprung, 'he never springs the hatch').toBe(false)
      // One blow: the chest falls where he stood and bursts open with its blade.
      const at = { x: u.x, z: u.z }
      u.hp = 0
      u.alive = false
      sim.events.length = 0
      stepSim(sim, plan, DT)
      expect(run.phase).toBe('caught')
      expect(chest.state).toBe('open')
      expect(Math.hypot(chest.x - at.x, chest.z - at.z)).toBeLessThan(0.5)
      expect(sim.hero.items).toContain(FIRST_BLADE)
    })
  }

  it('runs at four fifths of the hero\'s pace, and darts away from him when cornered, and is run down', () => {
    const { sim, plan } = level(5)
    const run = thiefRun(sim)!
    const u = sim.get(run.id)!
    for (const r of sim.units) if (r.rush) { r.hp = 0; r.alive = false }
    sim.rushSlammed = true
    for (let i = 0; i < 60; i++) stepSim(sim, plan, DT)
    expect(run.phase).toBe('run')
    const x0 = u.x
    const z0 = u.z
    stepSim(sim, plan, DT)
    const pace = Math.hypot(u.x - x0, u.z - z0) / DT
    expect(pace).toBeLessThan(moveSpeedOf(sim.hero.unit) * 0.85)
    expect(pace).toBeGreaterThan(moveSpeedOf(sim.hero.unit) * 0.6)
    for (let i = 0; i < 60 * 12 && run.phase !== 'cornered'; i++) stepSim(sim, plan, DT)
    // The hero walks up to him: he darts away (never more than twice), and the hero's own fight runs him down.
    const h = sim.hero.unit
    h.x = h.px = u.x + 2
    h.z = h.pz = u.z + 2
    for (let i = 0; i < 60 * 8 && run.phase !== 'caught'; i++) stepSim(sim, plan, DT)
    expect(run.darts).toBeGreaterThanOrEqual(1)
    expect(run.darts).toBeLessThanOrEqual(THIEF_DARTS)
    expect(run.phase).toBe('caught')
  })

  it('the rush counts as beaten after its bodies have faded (felled without the slam), so the idle walk still comes', () => {
    const { sim, plan } = level(42)
    expect(rushBeaten(sim)).toBe(false)
    for (const r of sim.units) if (r.rush) { r.hp = 0; r.alive = false }
    expect(rushBeaten(sim)).toBe(true)
    stepSim(sim, plan, DT)
    expect(thiefRun(sim)!.phase).toBe('grab')
    // The bodies gone from the sim: still beaten.
    sim.units = sim.units.filter(u => !u.rush)
    expect(rushBeaten(sim)).toBe(true)
  })
})
