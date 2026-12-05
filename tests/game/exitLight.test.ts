// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { generateZone, type ZonePlan } from '@/game/sim/zoneGen'
import { ZONES } from '@/game/data/zones'
import { hasLineOfSight, isSolidAt } from '@/game/sim/grid'
import { Sim } from '@/game/sim/world'
import { applyPlan, populateZone } from '@/game/sim/director'
import { createHero } from '@/game/sim/hero'
import { referenceBuild } from '@/game/sim/bot'
import { EXIT_HERO_GAP, EXIT_R, EXIT_REARM_R, raiseExitLight, stepExitLight } from '@/game/sim/exitLight'
import { campLessonPending, campHasLesson } from '@/game/coach/campLesson'
import { nextGoal } from '@/game/coach/goal'

/**
 * #268: the way out in the world. A light rises a few steps from where the boss fell, on open ground in sight of the body
 * that the hero can reach, never on top of him; stepping into it asks once, and again only after he has stepped out.
 */

const SEEDS = [1, 2, 3, 7, 11, 42, 77, 1234]

const zone = (seed: number): { sim: Sim; plan: ZonePlan } => {
  const plan = generateZone(ZONES.plains, seed, {})
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 3, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  const ref = referenceBuild({ level: 3, cls: 'aegis' })
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  return { sim, plan }
}

/** The boss of the zone, and the hero put 2 m from it as the fight ends. */
const atBoss = (seed: number) => {
  const a = zone(seed)
  const boss = a.sim.units.find(u => u.rank === 'boss' && u.team === 1)!
  const h = a.sim.hero.unit
  h.x = h.px = boss.x + 2
  h.z = h.pz = boss.z
  if (isSolidAt(a.sim.grid, h.x, h.z)) { h.x = h.px = boss.x - 2 }
  return { ...a, boss, h }
}

describe('the way out\'s light (#268)', () => {
  it('rises a few steps from the boss\'s body, on open ground in sight of it, never on top of the hero (every seed)', () => {
    for (const seed of SEEDS) {
      const { sim, boss, h } = atBoss(seed)
      const e = raiseExitLight(sim, { x: boss.x, z: boss.z })
      const fromBody = Math.hypot(e.x - boss.x, e.z - boss.z)
      // A small circle round the body (owner, 2026-12-05: it rose absurdly far off).
      expect(fromBody, `seed ${seed}`).toBeGreaterThan(1.8)
      expect(fromBody, `seed ${seed}`).toBeLessThan(4.5)
      expect(Math.hypot(e.x - h.x, e.z - h.z), `seed ${seed}`).toBeGreaterThanOrEqual(EXIT_HERO_GAP)
      expect(isSolidAt(sim.grid, e.x, e.z), `seed ${seed}`).toBe(false)
      expect(hasLineOfSight(sim.grid, boss.x, boss.z, e.x, e.z), `seed ${seed}`).toBe(true)
      // Away from the hero rather than toward him: he does not walk through it on his way back to the body.
      expect(Math.hypot(e.x - h.x, e.z - h.z), `seed ${seed}`).toBeGreaterThan(fromBody - 0.5)
    }
  })

  it('asks once when he steps in, not again while he stands there, and again after he has stepped out', () => {
    const { sim, boss, h } = atBoss(3)
    const e = raiseExitLight(sim, { x: boss.x, z: boss.z })
    expect(e.armed).toBe(true)
    // Walking up to it: no question until he is inside its ring.
    h.x = e.x + EXIT_R + 0.4; h.z = e.z
    expect(stepExitLight(sim, 0.1)).toBe(false)
    h.x = e.x + EXIT_R * 0.5
    expect(stepExitLight(sim, 0.1)).toBe(true)
    // "Stay": he stands in it; nothing more.
    for (let k = 0; k < 20; k++) expect(stepExitLight(sim, 0.1)).toBe(false)
    // A step out, but not far enough: still nothing on the way back in.
    h.x = e.x + (EXIT_R + EXIT_REARM_R) / 2
    expect(stepExitLight(sim, 0.1)).toBe(false)
    h.x = e.x
    expect(stepExitLight(sim, 0.1)).toBe(false)
    // Out of it, and back in: it asks again.
    h.x = e.x + EXIT_REARM_R + 0.5
    expect(stepExitLight(sim, 0.1)).toBe(false)
    h.x = e.x
    expect(stepExitLight(sim, 0.1)).toBe(true)
  })

  it('never asks once he is on his way out, or fallen', () => {
    const { sim, boss, h } = atBoss(3)
    const e = raiseExitLight(sim, { x: boss.x, z: boss.z })
    h.x = e.x; h.z = e.z
    sim.leaving = true
    expect(stepExitLight(sim, 0.1)).toBe(false)
    sim.leaving = false
    h.alive = false
    expect(stepExitLight(sim, 0.1)).toBe(false)
  })
})

describe('the camp\'s free lesson no longer holds the way out once a lesson window was seen (#268)', () => {
  it('pending until a teacher\'s lesson window has been opened and closed; then the goal is to leave', () => {
    const sim = { camp: {}, chests: [] } as unknown as Sim
    expect(campHasLesson()).toBe(true)
    expect(campLessonPending(sim)).toBe(true)
    sim.camp!.lessonSeen = true
    expect(campLessonPending(sim)).toBe(false)
  })
  it('the goal after the win, the cage open and the lesson seen: "Leave the area to accompany the teachers to town"', () => {
    const g = nextGoal({ screen: 'zone', zone: { ended: 'victory', camp: '', teachers: true } } as never)
    expect(g?.id).toBe('accompany')
  })
})
