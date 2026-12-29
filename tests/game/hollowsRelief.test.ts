import { describe, expect, it } from 'vitest'
import { HOLLOWS_HALL_ROWS, generateZone, type ZonePlan } from '@/game/sim/zoneGen'
import { ZONES } from '@/game/data/zones'
import { Sim } from '@/game/sim/world'
import { applyPlan, populateZone } from '@/game/sim/director'
import { createHero } from '@/game/sim/hero'
import { referenceBuild } from '@/game/sim/bot'
import { stepSim } from '@/game/sim/step'
import { dealDamage, wakeGroup } from '@/game/sim/combat'
import { CELL, isSolidAt } from '@/game/sim/grid'
import { walkLength } from '@/game/sim/ai'
import { newPressure, pressureMul } from '@/game/sim/pressure'
import { HOLLOWS_GRACE, armGrace, graceBonus, graceOn, stepGrace } from '@/game/sim/grace'
import { OUTMATCH_FREE, OUTMATCH_STEP } from '@/game/sim/spawn'
import { invadedZone } from '@/game/data/invasion'
import { placeWeapony, weaponyUnit } from '@/game/coach/weapony'
import { HOLLOWS_GIFT, HOLLOWS_TEACHER, HOLLOWS_TEACHER_CLS, hollowsTeacherUnit, isHollowsTeacher, placeHollowsTeacher } from '@/game/coach/hollowsTeacher'
import { SKILL_BY_ID } from '@/game/data/skills'
import { TOWNS } from '@/game/data/zones'
import { LOOKS } from '@/game/gfx/rigs/looks'
import type { Unit } from '@/game/sim/types'

/**
 * The Goblin Hollows made kinder (owner, 2026-12-14): a longer entrance hall with the weapon trader and, past him, Silverbridge's
 * Windrunner master; and three soft minutes for a hero who has lost more than 30 % of his health (enemy blows 30 % lighter, nothing
 * that hardens foes in force). Above that the Hollows are as hard as they were (owner: "should not become a cakewalk").
 */

const DT = 1 / 30
const SEEDS = [1, 2, 3, 5, 7, 9, 11, 21, 42, 77, 99, 1234]

const hollows = (seed: number, o: { pressure?: number; level?: number; heroLevel?: number } = {}): { sim: Sim; plan: ZonePlan } => {
  const plan = generateZone(ZONES.hollows, seed)
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: o.level ?? 4, difficulty: 1, mode: 'zone', zone: 'hollows' })
  applyPlan(sim, plan)
  const ref = referenceBuild({ level: o.heroLevel ?? 4, cls: 'aegis' })
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  sim.damageFloors = true
  if (o.pressure !== undefined) sim.pressure = newPressure(o.pressure)
  populateZone(sim, plan, 'hollows', [])
  return { sim, plan }
}

/** The hero falls under the mark and the soft minutes begin. */
const soften = (sim: Sim): void => {
  const h = sim.hero.unit
  h.hp = h.s.maxHp * (HOLLOWS_GRACE.below - 0.05)
  stepGrace(sim, 0)
}

const foe = (sim: Sim): Unit => sim.units.find(u => u.alive && u.team === 1 && u.rank === 'normal')!
const blow = (sim: Sim, src: Unit, base = 40): number => {
  const h = sim.hero.unit
  h.hp = h.s.maxHp
  dealDamage(sim, src, h, base, { type: 'true', canCrit: false, attack: true })
  return h.s.maxHp - h.hp
}

describe('the Windrunner at home', () => {
  it('is no teacher of the Hollows in Silverbridge: her test starts there, her gift does not', () => {
    const town = new Sim({ seed: 1, w: 40, h: 40, level: 7, difficulty: 1, mode: 'town', zone: 'silverbridge' })
    const { sim } = hollows(1)
    expect(placeHollowsTeacher(sim)).toBe(true)
    const her = { ...hollowsTeacherUnit(sim)! }
    town.units.push(her)
    expect(town.units.some(u => u.npc === HOLLOWS_TEACHER && u.rank === 'npc' && u.alive)).toBe(true)
    expect(isHollowsTeacher(town, HOLLOWS_TEACHER)).toBe(false)
    expect(isHollowsTeacher(sim, HOLLOWS_TEACHER)).toBe(true)
  })
})

describe('the entrance hall', () => {
  it('adds its rows below the old start clearing: the hero comes in at its foot, everything above stands where it stood', () => {
    for (const seed of SEEDS) {
      const plan = generateZone(ZONES.hollows, seed)
      const inv = generateZone(invadedZone('hollows'), seed)
      const c0 = plan.clearings[0]!
      expect(plan.h - inv.h, `#${seed} rows`).toBe(HOLLOWS_HALL_ROWS)
      expect(plan.start.x, `#${seed}`).toBe(c0.x)
      expect(plan.start.z - c0.z, `#${seed} the walk up the hall`).toBeCloseTo(HOLLOWS_HALL_ROWS * CELL, 5)
      // The same clearings as the invaded visit's short way in (top-anchored).
      expect(plan.clearings.map(c => [c.x, c.z]), `#${seed}`).toEqual(inv.clearings.map(c => [c.x, c.z]))
      // A hall's width across all the way up to the old clearing (what stands in that one, a rune puzzle on some seeds, is as it was),
      // and a walk from its foot to the first camp.
      const { sim } = hollows(seed)
      for (let z = plan.start.z; z >= c0.z + 3 * CELL; z -= CELL) {
        let across = 0
        for (let dx = -6; dx <= 6; dx++) if (!isSolidAt(sim.grid, c0.x + dx * CELL, z)) across++
        expect(across, `#${seed} wide at ${z}`).toBeGreaterThanOrEqual(7)
      }
      expect(walkLength(sim, plan.start.x, plan.start.z, plan.packs[0]!.x, plan.packs[0]!.z), `#${seed} the way on`).toBeLessThan(120)
      expect(plan.h * CELL - plan.start.z, `#${seed} rock below the foot`).toBeGreaterThan(5 * CELL)
    }
  })
})

describe('the Windrunner\'s master past the trader', () => {
  it('stands in the hall on every seed: farther in than Weapony, on the other side of the way, both passed before the first clearing ends', () => {
    for (const seed of SEEDS) {
      const { sim, plan } = hollows(seed)
      const h = sim.hero.unit
      expect(placeWeapony(sim), `#${seed}`).toBe(true)
      expect(placeHollowsTeacher(sim), `#${seed}`).toBe(true)
      expect(placeHollowsTeacher(sim), `#${seed} once`).toBe(true)
      const w = weaponyUnit(sim)!
      const t = hollowsTeacherUnit(sim)!
      expect(sim.units.filter(u => u.npc === HOLLOWS_TEACHER).length).toBe(1)
      expect(isHollowsTeacher(sim, HOLLOWS_TEACHER)).toBe(true)
      expect(t.team).toBe(0)
      expect(t.rank).toBe('npc')
      const dw = Math.hypot(w.x - h.x, w.z - h.z)
      const dt = Math.hypot(t.x - h.x, t.z - h.z)
      expect(dt, `#${seed} past him`).toBeGreaterThan(dw + 3)
      expect(Math.hypot(t.x - w.x, t.z - w.z), `#${seed} apart`).toBeGreaterThan(3.5)
      expect(Math.sign(t.x - h.x), `#${seed} the other side`).toBe(-Math.sign(w.x - h.x))
      expect(t.z, `#${seed} up the hall`).toBeLessThan(w.z)
      const c0 = plan.clearings[0]!
      expect(t.z, `#${seed} before the start clearing's far edge`).toBeGreaterThan(c0.z - c0.r)
      // Beside the way, not on it, and reachable.
      expect(Math.abs(t.x - h.x), `#${seed} off the way`).toBeGreaterThan(1.5)
      expect(walkLength(sim, h.x, h.z, t.x, t.z + 1.2), `#${seed} reachable`).toBeLessThan(40)
      for (const p of sim.groups) expect(Math.hypot(p.x - t.x, p.z - t.z), `#${seed} away from the camps`).toBeGreaterThan(9)
    }
  })

  it('is Silverbridge\'s own master, and her gift is her school\'s first lesson', () => {
    const def = TOWNS.silverbridge.npcs.find(n => n.id === HOLLOWS_TEACHER)!
    expect(def.role).toBe('trainer')
    expect(def.cls).toBe(HOLLOWS_TEACHER_CLS)
    expect(LOOKS[HOLLOWS_TEACHER]).toBeTruthy()
    const s = SKILL_BY_ID[HOLLOWS_GIFT]!
    expect(s.cls).toBe(HOLLOWS_TEACHER_CLS)
    expect(s.kind).toBe('active')
    expect(s.level).toBe(1)
  })
})

describe('three soft minutes', () => {
  it('nothing is eased above 70 % health; under it every enemy blow lands 30 % lighter and the floors are off', () => {
    const a = hollows(5)
    const b = hollows(5)
    armGrace(a.sim)
    const full = blow(b.sim, foe(b.sim))
    // Armed, the hero whole: the full blow, and a hero just above the mark changes nothing.
    expect(graceOn(a.sim)).toBe(false)
    expect(blow(a.sim, foe(a.sim))).toBeCloseTo(full, 3)
    a.sim.hero.unit.hp = a.sim.hero.unit.s.maxHp * (HOLLOWS_GRACE.below + 0.02)
    stepGrace(a.sim, 1)
    expect(graceOn(a.sim), 'not yet').toBe(false)
    expect(a.sim.grace!.left).toBe(0)
    soften(a.sim)
    expect(graceOn(a.sim)).toBe(true)
    expect(a.sim.grace!.left).toBe(HOLLOWS_GRACE.seconds)
    // …and it stays on once he is healed.
    const soft = blow(a.sim, foe(a.sim))
    stepGrace(a.sim, 1)
    expect(graceOn(a.sim)).toBe(true)
    expect(soft / full).toBeCloseTo(HOLLOWS_GRACE.dmg, 3)
    // A scratch: the floor (#233) lifts it in the twin, not here.
    const scratch = blow(b.sim, foe(b.sim), 0.01)
    expect(scratch).toBeGreaterThan(1)
    expect(blow(a.sim, foe(a.sim), 0.01)).toBeLessThan(scratch * 0.5)
  })

  it('takes an out-levelled foe\'s bonus off too', () => {
    // The place two levels past what a hero may be under it for nothing: its foes hit harder for it (`outmatchMul`); in the soft minutes they do not.
    const over = 4 + OUTMATCH_FREE + 2
    const a = hollows(5, { level: over, heroLevel: 4 })
    const b = hollows(5, { level: over, heroLevel: 4 })
    const even = hollows(5, { level: over, heroLevel: over })
    armGrace(a.sim)
    armGrace(even.sim)
    soften(a.sim)
    soften(even.sim)
    const fa = foe(a.sim)
    expect(foe(b.sim).s.baseDmg / foe(even.sim).s.baseDmg, 'the bonus is there').toBeGreaterThan(1 + OUTMATCH_STEP * 0.9)
    // Same blow, same base: the soft visit scales it down by the bonus as well.
    const soft = blow(a.sim, fa, fa.s.baseDmg)
    const fe = foe(even.sim)
    const softEven = blow(even.sim, fe, fe.s.baseDmg)
    expect(soft / a.sim.hero.unit.s.maxHp).toBeCloseTo(softEven / even.sim.hero.unit.s.maxHp, 1)
  })

  it('holds the adaptive pressure at nought while it lasts and puts it back after', () => {
    const P = 0.4
    const a = hollows(5, { pressure: P })
    const plain = hollows(5)
    const fa = foe(a.sim)
    const fp = plain.sim.units.find(u => u.kind === fa.kind && u.x === fa.x && u.z === fa.z)!
    expect(fa.s.maxHp / fp.s.maxHp, 'carried in').toBeCloseTo(pressureMul(P, false), 1)
    armGrace(a.sim, { seconds: 2, dmg: 0.7, below: 0.7 })
    // Armed is not begun: the pressure stands while the hero is whole.
    expect(a.sim.pressure!.bonus).toBe(P)
    expect(graceBonus(a.sim)).toBe(P)
    a.sim.hero.unit.s.maxHp = a.sim.hero.unit.hp = 1e7
    const events: string[] = []
    const step = (s: number): void => {
      for (let i = 0; i < Math.round(s / DT); i++) {
        stepSim(a.sim, a.plan, DT)
        for (const e of a.sim.events) if (e.t === 'grace') events.push(e.id)
        a.sim.events.length = 0
      }
    }
    wakeGroup(a.sim, fa)
    step(3)
    expect(graceOn(a.sim), 'a fight he is winning').toBe(false)
    expect(events).toEqual([])
    expect(a.sim.pressure!.bonus).toBe(P)
    // He falls under 70 %: it begins, and the pressure comes off the foes at once.
    a.sim.hero.unit.hp = a.sim.hero.unit.s.maxHp * 0.6
    step(DT)
    expect(events).toEqual(['begin'])
    expect(graceOn(a.sim)).toBe(true)
    expect(a.sim.pressure!.bonus).toBe(0)
    expect(graceBonus(a.sim), 'the session keeps it').toBe(P)
    if (fa.alive) expect(fa.s.baseDmg, 'off the foes').toBeCloseTo(fp.s.baseDmg, 3)
    step(1)
    expect(graceOn(a.sim)).toBe(true)
    step(1.2)
    expect(events).toEqual(['begin', 'end'])
    expect(graceOn(a.sim)).toBe(false)
    expect(a.sim.pressure!.bonus, 'back').toBe(P)
    expect(graceBonus(a.sim)).toBe(P)
    if (fa.alive) expect(fa.s.baseDmg / fp.s.baseDmg).toBeCloseTo(pressureMul(P, false), 3)
    // …and the blows are whole again.
    const src = a.sim.units.find(u => u.alive && u.team === 1 && u.rank === 'normal')!
    const whole = blow(a.sim, src, 1e5)
    expect(whole).toBeCloseTo(1e5, -1)
    // Once a visit: a second fall under the mark does not begin them again.
    a.sim.hero.unit.hp = a.sim.hero.unit.s.maxHp * 0.3
    step(0.5)
    expect(graceOn(a.sim)).toBe(false)
    expect(events).toEqual(['begin', 'end'])
  })

  it('lasts three minutes, takes 30 % off, begins under 70 % health, and only where it is armed', () => {
    expect(HOLLOWS_GRACE.seconds).toBe(180)
    expect(HOLLOWS_GRACE.dmg).toBe(0.7)
    expect(HOLLOWS_GRACE.below).toBe(0.7)
    const b = hollows(5)
    expect(b.sim.grace).toBeNull()
    b.sim.hero.unit.hp = 1
    stepGrace(b.sim, 1)
    expect(graceOn(b.sim)).toBe(false)
  })
})
