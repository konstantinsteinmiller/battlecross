import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { botThink, referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { isSolidAt } from '@/game/sim/grid'
import { gateGoal } from '@/game/sim/gate'
import type { SimEvent } from '@/game/sim/types'

/**
 * The first level's palisade gate (#194): the pack before the boss is four; a small wooden palisade across the road keeps the
 * boss's floor (the cage, the cart) shut until every pack before it is down, so a new player cannot walk north into the boss and
 * the two packs never meet. Since the owner's batch of 2026-12-05 it lowers by itself then: no silver key to pick up and carry.
 */

const start = (seed: number): { sim: Sim; plan: ReturnType<typeof generateZone> } => {
  const plan = generateZone(ZONES.plains, seed, { tutorial: true, openingPack: OPENING.pack })
  const ref = referenceBuild({ cls: 'aegis', level: 12 })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  sim.hero.unit.s.maxHp = sim.hero.unit.hp = 1e6
  return { sim, plan }
}

describe('the first level: four before the boss, and a palisade gate', () => {
  it('the second pack is four, and a palisade door is cut across the road before the boss', () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 23, 42, 99, 123, 777]) {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true, openingPack: OPENING.pack })
      expect(OPENING.pack).toBe(4)
      expect(plan.packs[0]!.kinds.every(k => k === 'goblin')).toBe(true)
      // The goblin rush (#277), or the old pair where the clearing has no room for it.
      expect(plan.packs[0]!.kinds).toHaveLength(plan.packs[0]!.rush?.length ?? 2)
      expect(plan.packs[1]!.kinds).toHaveLength(4)
      expect(plan.gate, `seed ${seed}`).toBeTruthy()
      const door = plan.doors.find(d => d.id === plan.gate!.door)!
      expect(door.style).toBe('palisade')
      expect(plan.gate!.pack).toBe(1)
      // The gate stands between the pack and the boss: shut, no walker gets from one to the other.
      const { sim } = start(seed)
      const g = sim.grid
      const from = plan.packs[1]!
      const boss = plan.packs[2]!
      const seen = new Set<number>()
      const key = (x: number, z: number): number => Math.floor(z / 1.5) * g.w + Math.floor(x / 1.5)
      const stack = [key(from.x, from.z)]
      seen.add(stack[0]!)
      while (stack.length) {
        const k = stack.pop()!
        const i = k % g.w
        const j = (k - i) / g.w
        for (let dj = -1; dj <= 1; dj++) {
          for (let di = -1; di <= 1; di++) {
            const ni = i + di
            const nj = j + dj
            if ((!di && !dj) || ni < 0 || nj < 0 || ni >= g.w || nj >= g.h) continue
            const n = nj * g.w + ni
            if (seen.has(n) || isSolidAt(g, (ni + 0.5) * 1.5, (nj + 0.5) * 1.5)) continue
            // The walkers cut no corners: a diagonal step needs both of its sides open.
            if (di && dj && (isSolidAt(g, (ni + 0.5) * 1.5, (j + 0.5) * 1.5) || isSolidAt(g, (i + 0.5) * 1.5, (nj + 0.5) * 1.5))) continue
            seen.add(n)
            stack.push(n)
          }
        }
      }
      expect(seen.has(key(boss.x, boss.z)), `seed ${seed}: the boss is walled off`).toBe(false)
    }
  })

  it('the pack falls, the gate lowers by itself (no key drops, none is carried), and the boss floor is reached', () => {
    const { sim, plan } = start(5)
    const seen: SimEvent[] = []
    let think = 0
    expect(gateGoal(sim)).toBeNull()
    let clearedAt = -1
    let openAt = -1
    while (!sim.ended && sim.time < 400) {
      think -= 1 / 30
      if (think <= 0) { think = 0.2; botThink(sim) }
      stepSim(sim, plan, 1 / 30)
      seen.push(...sim.events)
      sim.events.length = 0
      if (clearedAt < 0 && sim.groups[plan.gate!.pack]!.cleared) clearedAt = sim.time
      if (openAt < 0 && sim.gate!.opened) openAt = sim.time
    }
    expect(sim.ended).toBe('victory')
    expect(seen.some(e => (e.t === 'cageKeyDrop' || e.t === 'cageKey') && e.gate)).toBe(false)
    expect(seen.some(e => e.t === 'door')).toBe(true)
    // It opens in the step the last of the four falls.
    expect(openAt).toBeGreaterThanOrEqual(clearedAt)
    expect(openAt - clearedAt).toBeLessThan(0.1)
    expect(sim.gate!.opened).toBe(true)
  })

  it('it stays shut while one of the four stands, wherever the hero is', () => {
    const { sim, plan } = start(5)
    const g = sim.gate!
    const grp = sim.groups[g.group]!
    expect(sim.units.filter(u => u.group === grp.id)).toHaveLength(4)
    sim.hero.unit.x = g.fx
    sim.hero.unit.z = g.fz
    for (let i = 0; i < 30; i++) { stepSim(sim, plan, 1 / 30); sim.events.length = 0 }
    expect(g.opened).toBe(false)
  })

  it('every pack before it down, it opens with the hero far away (nothing to fetch, nothing to walk to)', () => {
    const { sim, plan } = start(5)
    const g = sim.gate!
    const hero = sim.hero.unit
    hero.x = plan.start.x
    hero.z = plan.start.z
    for (let i = 0; i <= g.group; i++) {
      for (const u of sim.units) if (u.group === i) { u.alive = false; u.hp = 0 }
      sim.groups[i]!.cleared = true
    }
    stepSim(sim, plan, 1 / 30)
    expect(g.opened).toBe(true)
    expect(g.key.taken).toBe(false)
    expect(gateGoal(sim)).toBeNull()
  })

  it('the pack before the four still standing keeps it shut, the four down or not', () => {
    const { sim, plan } = start(5)
    const g = sim.gate!
    for (const u of sim.units) if (u.group === g.group) { u.alive = false; u.hp = 0 }
    sim.groups[g.group]!.cleared = true
    stepSim(sim, plan, 1 / 30)
    expect(g.opened).toBe(false)
  })
})
