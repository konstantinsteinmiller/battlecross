import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { applyPlan } from '@/game/sim/director'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { spawnEnemy } from '@/game/sim/spawn'
import { startAttrs } from '@/game/data/attributes'
import { noGear } from '@/game/data/items'
import { generateUndercroft, UNDER_LAYOUT, ROOMS } from '@/game/sim/undercroftMap'
import { CELL } from '@/game/sim/grid'
import { armUndercroft, TEACHER_SHARE, teacherWait } from '@/game/sim/undercroft'

/**
 * The teachers in the Undercroft chip in (owner's note after #264): each fights a foe near the hero with a twentieth of his own
 * basic blow, never the last blow, unharmed (nobody aims at them); the Tunnel Warden is his alone, and they wait out of the picture.
 */

const DT = 1 / 30
const scene = () => {
  const plan = generateUndercroft(3)
  const sim = new Sim({ seed: 3, w: plan.w, h: plan.h, level: 4, difficulty: 1, mode: 'zone', zone: 'hollows' })
  applyPlan(sim, plan)
  createHero(sim, { build: { level: 4, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 0 })
  armUndercroft(sim)
  return { sim, plan }
}
const run = (sim: Sim, plan: ReturnType<typeof generateUndercroft>, s: number, each?: () => void): void => {
  for (let t = 0; t < s; t += DT) { each?.(); stepSim(sim, plan, DT); sim.events.length = 0 }
}

/** Past the fall; a bandit wakes beside the hero, who stands still and does nothing (so only the teachers strike). */
const ambush = () => {
  const a = scene()
  run(a.sim, a.plan, 1.5)
  const h = a.sim.hero.unit
  h.s.maxHp = h.hp = 1e6
  // He does not fight back: no blow of his may count here.
  h.s.baseDmg = 40
  h.noFight = false
  const foe = spawnEnemy(a.sim, 'bandit', h.x + 2.5, h.z - 1.5, -1)!
  foe.awake = true
  foe.targetId = h.id
  return { ...a, h, foe }
}

describe('the Undercroft\'s teachers help', () => {
  it('they strike a foe near him, each blow a twentieth of his own, and the foe never turns on them', () => {
    const { sim, plan, h, foe } = ambush()
    const u = sim.under!
    const hp0 = foe.hp
    let teacherHits = 0
    let biggest = 0
    const emit = sim.emit.bind(sim)
    sim.emit = (e) => {
      if (e.t === 'hit' && e.tgt === foe.id && u.teachers.includes(e.src)) { teacherHits++; biggest = Math.max(biggest, e.amount) }
      emit(e)
    }
    // The hero only stands there (his own swing is kept from starting).
    run(sim, plan, 8, () => { h.attackCd = 1; h.action = null; h.hasGoal = false })
    expect(teacherHits).toBeGreaterThan(2)
    expect(foe.hp).toBeLessThan(hp0)
    // A twentieth of his blow (a crit and armour round it a little), never a real share of the fight.
    expect(biggest).toBeLessThanOrEqual(Math.ceil(h.s.baseDmg * TEACHER_SHARE * 2))
    // Nobody aims at a teacher, and none is hurt.
    expect(u.teachers).not.toContain(foe.targetId)
    for (const id of u.teachers) { const t = sim.get(id)!; expect(t.hp).toBe(t.s.maxHp) }
  })

  it('the last blow is always the hero\'s: they leave a foe at 1 health', () => {
    const { sim, plan, h, foe } = ambush()
    foe.hp = 3
    run(sim, plan, 10, () => { h.attackCd = 1; h.action = null; h.hasGoal = false })
    expect(foe.alive).toBe(true)
    expect(foe.hp).toBe(1)
  })

  it('a foe far from him is not theirs, and a sleeping one is left alone', () => {
    const { sim, plan, h } = ambush()
    const far = spawnEnemy(sim, 'bandit', h.x, h.z - 20, -1)!
    far.awake = true
    const asleep = spawnEnemy(sim, 'cragMole', h.x - 2, h.z + 1, -1)!
    asleep.awake = false
    const hp = [far.hp, asleep.hp]
    run(sim, plan, 5, () => { h.attackCd = 1; h.action = null; h.hasGoal = false })
    expect([far.hp, asleep.hp]).toEqual(hp)
  })

  it('the Tunnel Warden is his alone: they wait in the rails\' room, out of the arena\'s picture, and never strike it', () => {
    const { sim, plan } = scene()
    run(sim, plan, 1.5)
    const u = sim.under!
    const h = sim.hero.unit
    h.s.maxHp = h.hp = 1e6
    u.phase = 'warden'
    const w = spawnEnemy(sim, 'boreMole', UNDER_LAYOUT.warden.x, UNDER_LAYOUT.warden.z, -1)!
    w.awake = true
    u.warden = w.id
    // The hero at the arena's door, the warden coming for him; the teachers start beside him.
    h.x = h.px = UNDER_LAYOUT.warden.x
    h.z = h.pz = (ROOMS.warden.j1 - 1) * CELL
    u.teachers.forEach((id, k) => { const t = sim.get(id)!; t.x = t.px = h.x + k - 1.5; t.z = t.pz = h.z + 2 })
    let onWarden = 0
    const emit = sim.emit.bind(sim)
    sim.emit = (e) => { if (e.t === 'hit' && e.tgt === w.id && u.teachers.includes(e.src)) onWarden++; emit(e) }
    run(sim, plan, 25, () => { h.attackCd = 1; h.action = null; h.hasGoal = false; h.hp = h.s.maxHp })
    expect(onWarden).toBe(0)
    u.teachers.forEach((id, k) => {
      const t = sim.get(id)!
      const spot = teacherWait(k)
      expect(Math.hypot(t.x - spot.x, t.z - spot.z), `teacher ${k}`).toBeLessThan(3)
      // Well south of the arena's door: no camera on his fight holds them.
      expect(t.z - ROOMS.warden.j1 * CELL).toBeGreaterThan(25)
    })
  })
})
