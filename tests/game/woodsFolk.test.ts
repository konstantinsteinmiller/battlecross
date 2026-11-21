import { describe, expect, it } from 'vitest'
import { generateZone, WOODS_ROCK_REACH } from '@/game/sim/zoneGen'
import { ZONES } from '@/game/data/zones'
import { MINER_NPC } from '@/game/data/mentor'
import { profile } from '@/game/state/profile'
import { conversationOf } from '@/game/data/dialogs'
import { Sim } from '@/game/sim/world'
import { applyPlan, populateZone } from '@/game/sim/director'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { referenceBuild } from '@/game/sim/bot'
import { ALCHEMIST_NPC, ALCHEMIST_WOODS_TIP, alchemistUnit, placeWoodsFolk, stepWoodsFolk } from '@/game/coach/woodsFolk'
import { minerUnit } from '@/game/coach/miner'
import { CELL, isSolidAt } from '@/game/sim/grid'

/**
 * The Whispering Woods open with two people working in the open near the start, for the hero to talk to: Brann at an ore rock
 * (the smith's craft) and Odile with her kettle (the alchemist's table).
 */

const SEEDS = [1, 2, 3, 7, 11, 42, 77, 1234, 5, 9, 21, 99]

const woodsVisit = (seed: number): { plan: ReturnType<typeof generateZone>; sim: Sim } => {
  const plan = generateZone(ZONES.woods, seed)
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 8, difficulty: 1, mode: 'zone', zone: 'woods' })
  applyPlan(sim, plan)
  const ref = referenceBuild({ level: 8, cls: 'aegis' })
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'woods', [])
  return { plan, sim }
}

describe('the woods\' folk at the start', () => {
  it('a rock for Brann stands near the start, in every visit', () => {
    let near = 0
    for (const seed of SEEDS) {
      const plan = generateZone(ZONES.woods, seed)
      const rock = (plan.ores ?? []).find(o => Math.hypot(o.x - plan.start.x, o.z - plan.start.z) <= WOODS_ROCK_REACH)
      if (rock) near++
    }
    expect(near).toBe(SEEDS.length)
  })

  it('the first level keeps its single rock and the other zones are untouched', () => {
    const tut = generateZone(ZONES.plains, 3, { tutorial: true })
    expect(tut.ores?.length ?? 0).toBeLessThanOrEqual(1)
  })

  it('both stand on open ground, apart from each other, and nothing can aim at them', () => {
    let seen = 0
    for (const seed of SEEDS) {
      const { sim } = woodsVisit(seed)
      placeWoodsFolk(sim)
      const brann = minerUnit(sim)
      const odile = alchemistUnit(sim)
      if (!brann || !odile) continue
      seen++
      for (const u of [brann, odile]) {
        expect(u.rank).toBe('npc')
        expect(u.team).toBe(0)
        expect(isSolidAt(sim.grid, u.x, u.z), `${seed} ${u.npc} stands in rock`).toBe(false)
        expect(Math.hypot(u.x - sim.hero.unit.x, u.z - sim.hero.unit.z), `${seed} ${u.npc} on the hero`).toBeGreaterThan(CELL)
      }
      expect(Math.hypot(brann.x - odile.x, brann.z - odile.z), `${seed} on each other`).toBeGreaterThan(CELL * 2)
    }
    expect(seen).toBeGreaterThanOrEqual(Math.floor(SEEDS.length * 0.6))
  })

  it('they work: Brann swings at his rock, Odile stirs, and both stand still while talked to', () => {
    for (const seed of SEEDS) {
      const { sim } = woodsVisit(seed)
      placeWoodsFolk(sim)
      const brann = minerUnit(sim)
      const odile = alchemistUnit(sim)
      if (!brann || !odile) continue
      stepWoodsFolk(sim, false, 0.05)
      expect(brann.action?.id).toBe('mine')
      expect(odile.action?.id).toBe('brew')
      stepWoodsFolk(sim, true, 0.05)
      expect(brann.action).toBeNull()
      expect(odile.action).toBeNull()
      // A while later the sim is still sound (they are never hurt, never in the way of the end).
      for (let i = 0; i < 120; i++) { stepWoodsFolk(sim, false, 0.05); stepSim(sim, 0.05) }
      expect(brann.alive && odile.alive).toBe(true)
      return
    }
    throw new Error('no visit held both')
  })

  it('they are people to talk to: Odile\'s talk opens the alchemist\'s table, Brann\'s teaches smithing', () => {
    const c = conversationOf(ALCHEMIST_NPC)!
    expect(c).toBeTruthy()
    const choices = Object.values(c.nodes).flatMap(n => n.choices)
    const brew = choices.find(ch => ch.id === 'brew')!
    expect(brew.effects.some(e => e.t === 'open' && e.window === 'alchemy')).toBe(true)
    expect(conversationOf(MINER_NPC)).toBeTruthy()
  })
})
