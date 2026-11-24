import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { applyPlan } from '@/game/sim/director'
import { stepSim } from '@/game/sim/step'
import { startAttrs } from '@/game/data/attributes'
import { noGear } from '@/game/data/items'
import { isSolidAt } from '@/game/sim/grid'
import { DESCENT_H, DESCENT_START, DESCENT_W, generateDescent, roadX } from '@/game/sim/descentMap'
import { armDescent, plannedStop, quakeLevel, skipDescent, walkSpeed } from '@/game/sim/descent'
import {
  DESCENT_BLACK_AT, DESCENT_FALL_AT, DESCENT_FALL_S, DESCENT_FORMATION, DESCENT_OPEN_AT, DESCENT_PIT_R, DESCENT_QUAKE_AT, DESCENT_S, DESCENT_STOP_AT
} from '@/game/data/descent'

/** #248: the film between the first level and the Undercroft: the walk, the tremor, the cracks, the pit, the fall. */

const DT = 1 / 30
const scene = () => {
  const plan = generateDescent(5)
  const sim = new Sim({ seed: 5, w: plan.w, h: plan.h, level: 3, difficulty: 1, mode: 'zone', zone: 'hollows' })
  applyPlan(sim, plan)
  createHero(sim, { build: { level: 3, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 0 })
  armDescent(sim)
  return { sim, plan }
}
const run = (sim: Sim, plan: ReturnType<typeof generateDescent>, s: number, each?: () => void): void => {
  for (let t = 0; t < s - 1e-9; t += DT) { each?.(); stepSim(sim, plan, DT); sim.events.length = 0 }
}

describe('the descent: the ground', () => {
  it('is a meadow with a road through it: the start, the road and the pit on open ground, trees at the edges', () => {
    for (const seed of [1, 5, 99, 1234]) {
      const plan = generateDescent(seed)
      expect(plan.w).toBe(DESCENT_W)
      expect(plan.h).toBe(DESCENT_H)
      const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'hollows' })
      applyPlan(sim, plan)
      expect(isSolidAt(sim.grid, DESCENT_START.x, DESCENT_START.z)).toBe(false)
      // The whole way the party goes, and the pit's ground, is open, with room either side.
      for (let z = DESCENT_START.z; z > DESCENT_START.z - 16; z -= 0.5) for (const dx of [-2.5, 0, 2.5]) expect(isSolidAt(sim.grid, roadX(z) + dx, z), `#${seed} z${z}`).toBe(false)
      const stop = plannedStop()
      for (let a = 0; a < 8; a++) expect(isSolidAt(sim.grid, stop.pit.x + Math.cos(a) * DESCENT_PIT_R, stop.pit.z + Math.sin(a) * DESCENT_PIT_R), `#${seed} pit ${a}`).toBe(false)
      // The road is worn into the ground.
      expect(plan.trail[Math.floor(DESCENT_START.z / 1.5) * plan.w + Math.floor(roadX(DESCENT_START.z) / 1.5)]).toBe(1)
      // Trees close both sides: solid ground a few cells in from the road.
      const j = Math.floor(DESCENT_START.z / 1.5)
      expect(plan.solid[j * plan.w + 2]).toBe(1)
      expect(plan.solid[j * plan.w + plan.w - 3]).toBe(1)
    }
  })
})

describe('the descent: the script', () => {
  it('the hero and four teachers walk up the road in a formation, ease in, slow with the first tremor and stand', () => {
    const { sim, plan } = scene()
    const d = sim.descent!
    expect(d.teachers).toHaveLength(4)
    expect(walkSpeed(0)).toBe(0)
    expect(walkSpeed(2)).toBeGreaterThan(2)
    expect(walkSpeed(DESCENT_QUAKE_AT + 0.5)).toBeLessThan(walkSpeed(2))
    expect(walkSpeed(DESCENT_STOP_AT)).toBeCloseTo(0, 5)
    const h = sim.hero.unit
    const z0 = h.z
    run(sim, plan, 3)
    // He leads: north (smaller z), the road's middle, and the others behind him in their places.
    expect(h.z).toBeLessThan(z0 - 3)
    expect(Math.abs(h.x - roadX(h.z))).toBeLessThan(0.2)
    d.teachers.forEach((id, k) => {
      const t = sim.get(id)!
      expect(t.z - h.z).toBeGreaterThan(DESCENT_FORMATION[k + 1]![1] - 0.2)
      expect(t.anim).toBe('walk')
    })
    // Standing by the time the script says, where the script said (the pit under the middle of them).
    run(sim, plan, DESCENT_STOP_AT - 3 + 0.1)
    const stop = plannedStop()
    expect(Math.abs(h.z - (DESCENT_START.z - stop.walked))).toBeLessThan(0.15)
    expect(h.anim).toBe('idle')
    const cx = [h, ...d.teachers.map(id => sim.get(id)!)].reduce((a, u) => a + u.x, 0) / 5
    const cz = [h, ...d.teachers.map(id => sim.get(id)!)].reduce((a, u) => a + u.z, 0) / 5
    expect(Math.hypot(cx - d.pit.x, cz - d.pit.z)).toBeLessThan(0.4)
  })

  it('the ground shakes harder and harder from the first tremor, and eases once they are down', () => {
    expect(quakeLevel(DESCENT_QUAKE_AT - 0.1)).toBe(0)
    expect(quakeLevel(DESCENT_STOP_AT)).toBeGreaterThan(quakeLevel(DESCENT_QUAKE_AT + 0.5))
    expect(quakeLevel(DESCENT_OPEN_AT)).toBeGreaterThan(quakeLevel(DESCENT_STOP_AT))
    expect(quakeLevel(DESCENT_S)).toBeLessThan(quakeLevel(DESCENT_FALL_AT))
  })

  it('the beats come in order: tremor, cracks, the pit opens, then each one falls, the nearest to the middle first', () => {
    const { sim, plan } = scene()
    const seen: string[] = []
    const fell: number[] = []
    for (let t = 0; t < DESCENT_S + 0.5; t += DT) {
      stepSim(sim, plan, DT)
      for (const e of sim.events) if (e.t === 'descent') seen.push(e.id + (e.id === 'fall' ? e.n : ''))
      sim.events.length = 0
      if (sim.descent!.phase === 'done') break
    }
    expect(seen.slice(0, 3)).toEqual(['quake', 'crack', 'open'])
    expect(seen.filter(s => s.startsWith('fall')).sort()).toEqual(['fall1', 'fall2', 'fall3', 'fall4', 'fall5'])
    expect(seen.indexOf('open')).toBeLessThan(seen.findIndex(s => s.startsWith('fall')))
    const d = sim.descent!
    d.fell.forEach(f => expect(f).toBeGreaterThanOrEqual(DESCENT_FALL_AT - 0.05))
    fell.push(...d.fell)
    // One after another, not all at once.
    expect(Math.max(...fell) - Math.min(...fell)).toBeGreaterThan(0.5)
  })

  it('everyone has sunk out of sight by the time it goes to black, and the film ends watched on its clock', () => {
    const { sim, plan } = scene()
    run(sim, plan, DESCENT_BLACK_AT)
    const all = [sim.hero.unit, ...sim.descent!.teachers.map(id => sim.get(id)!)]
    for (const u of all) expect(u.stunt!.lift, u.kind).toBeLessThan(-3)
    expect(sim.descent!.phase).toBe('play')
    run(sim, plan, DESCENT_S - DESCENT_BLACK_AT + 0.3)
    expect(sim.descent!.phase).toBe('done')
    expect(sim.descent!.outcome).toBe('watched')
    expect(DESCENT_FALL_AT + DESCENT_FALL_S + 4 * 0.22).toBeLessThan(DESCENT_BLACK_AT)
  })

  it('can be skipped at any moment, and a skipped film stays skipped', () => {
    const { sim, plan } = scene()
    run(sim, plan, 2)
    skipDescent(sim)
    expect(sim.descent!.phase).toBe('done')
    expect(sim.descent!.outcome).toBe('skipped')
    run(sim, plan, 2)
    expect(sim.descent!.outcome).toBe('skipped')
  })

  it('the player cannot move the hero in the film', () => {
    const { sim, plan } = scene()
    sim.hero.stickX = 1
    const h = sim.hero.unit
    run(sim, plan, 2, () => { sim.hero.stickX = 1 })
    expect(Math.abs(h.x - roadX(h.z))).toBeLessThan(0.2)
  })
})
