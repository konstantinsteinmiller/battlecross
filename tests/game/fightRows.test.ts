import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { IDLE_ROW_S, LONG_FIGHT_S, WALK_ROW_M, newFightRows, packBeatOf, stepFightRows } from '@/game/coach/fightRows'
import { DODGE_SLOW_FLOOR, DODGE_SLOW_IN_S, DODGE_SLOW_OUT_S, dodgeSlowIn, dodgeSlowOut } from '@/game/gfx/slowMo'
import { TRAP_CRACK_S, TRAP_HOLD_S } from '@/game/data/altTutorial'

/**
 * #Event-Analysis round 4. C: the rows that split the first level's middle (a fight seen, a fight run long, a walk begun, a player
 * idle between fights). E: the dodge lesson slows the world instead of stopping it, long enough to read and roll, never for ever.
 */

const DT = 1 / 60
const level = (seed: number) => {
  const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
  const ref = referenceBuild({ cls: 'aegis', level: 1 })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  for (const g of sim.groups) { g.awake = false; for (const id of g.members) { const u = sim.get(id); if (u) u.awake = false } }
  return { plan, sim }
}
const groupOf = (plan: ReturnType<typeof level>['plan'], beat: string): number => plan.packs.findIndex((_, i) => packBeatOf(plan, i) === beat)

describe('the first level middle rows (C)', () => {
  for (const seed of [1, 42]) {
    it(`every fight of the stretched level has its word (seed ${seed})`, () => {
      const { plan } = level(seed)
      const words = plan.packs.map((_, i) => packBeatOf(plan, i)).filter(Boolean)
      for (const b of ['pack1', 'raiders', 'wolves', 'key', 'chief']) expect(words.filter(w => w === b), b).toHaveLength(1)
    })
  }

  it('a fight seen once, and long once it has run LONG_FIGHT_S of play', () => {
    const { plan, sim } = level(1)
    const st = newFightRows()
    const g = sim.groups[groupOf(plan, 'wolves')]!
    expect(stepFightRows(st, sim, plan, DT, false, false)).toEqual([])
    g.awake = true
    expect(stepFightRows(st, sim, plan, DT, false, false)).toEqual(['fight-wolves'])
    expect(stepFightRows(st, sim, plan, DT, false, false)).toEqual([])
    sim.time += LONG_FIGHT_S - 0.5
    expect(stepFightRows(st, sim, plan, DT, false, false)).toEqual([])
    sim.time += 1
    expect(stepFightRows(st, sim, plan, DT, false, false)).toEqual(['long-wolves'])
    sim.time += 30
    expect(stepFightRows(st, sim, plan, DT, false, false), 'once').toEqual([])
  })

  it('the walk to the next fight: from where the hero stood as the last fell', () => {
    const { plan, sim } = level(1)
    const st = newFightRows()
    const g = sim.groups[groupOf(plan, 'raiders')]!
    g.awake = true
    g.cleared = true
    const h = sim.hero.unit
    expect(stepFightRows(st, sim, plan, DT, false, false)).toEqual(['fight-raiders'])
    h.x += WALK_ROW_M - 0.5
    expect(stepFightRows(st, sim, plan, DT, false, false)).toEqual([])
    h.x += 1
    expect(stepFightRows(st, sim, plan, DT, false, false)).toEqual(['walk-wolves'])
    h.x += 10
    expect(stepFightRows(st, sim, plan, DT, false, false), 'once').toEqual([])
  })

  it('idle in the middle: no input, no fight, nothing open, for IDLE_ROW_S', () => {
    const { plan, sim } = level(1)
    const st = newFightRows()
    const run = (s: number, acted = false, held = false): string[] => {
      const out: string[] = []
      for (let t = 0; t < s; t += DT) out.push(...stepFightRows(st, sim, plan, DT, acted, held))
      return out
    }
    expect(run(IDLE_ROW_S + 1), 'not before the raiders fell').toEqual([])
    const raid = sim.groups[groupOf(plan, 'raiders')]!
    raid.awake = true
    raid.cleared = true
    expect(run(0.1)).toEqual(['fight-raiders'])
    expect(run(IDLE_ROW_S - 1)).toEqual([])
    run(DT, true)
    expect(run(IDLE_ROW_S - 1), 'an input starts it again').toEqual([])
    expect(run(IDLE_ROW_S + 1, false, true), 'a window up is not idle').toEqual([])
    expect(run(IDLE_ROW_S + 0.1)).toEqual(['idle10-raiders'])
    expect(run(IDLE_ROW_S + 1), 'once a spell').toEqual([])
    run(DT, true)
    // A foe awake (a fight on): not idle.
    const wolves = sim.groups[groupOf(plan, 'wolves')]!
    wolves.awake = true
    const w = sim.get(wolves.members[0]!)!
    w.awake = true
    expect(run(IDLE_ROW_S + 1)).toEqual(['fight-wolves'])
  })
})

describe('the dodge lesson in slow motion (E)', () => {
  it('eases down to the floor and back up', () => {
    expect(dodgeSlowIn(0)).toBe(1)
    expect(dodgeSlowIn(DODGE_SLOW_IN_S / 2)).toBeGreaterThan(DODGE_SLOW_FLOOR)
    expect(dodgeSlowIn(DODGE_SLOW_IN_S / 2)).toBeLessThan(1)
    expect(dodgeSlowIn(60)).toBe(DODGE_SLOW_FLOOR)
    expect(dodgeSlowOut(0)).toBe(DODGE_SLOW_FLOOR)
    expect(dodgeSlowOut(DODGE_SLOW_OUT_S)).toBe(1)
  })

  it('the hatch gives way about eight real seconds into the lesson: time to read and roll, not a stop for ever', () => {
    // The lesson begins TRAP_HOLD_S of play after the crack; the hatch gives way at TRAP_CRACK_S.
    let play = TRAP_HOLD_S
    let real = 0
    while (play < TRAP_CRACK_S) { play += DT * dodgeSlowIn(real); real += DT }
    expect(real).toBeGreaterThan(6)
    expect(real).toBeLessThan(10)
  })
})
