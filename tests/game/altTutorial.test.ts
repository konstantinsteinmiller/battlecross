import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { botThink, referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { ALT_AMBUSH_KINDS, ALT_SECTIONS, TRAP_HOLE_R, TRAP_RADIUS, TRAP_SIZE } from '@/game/data/altTutorial'
import { pockets, wayRound } from '@/game/sim/ambush'
import { CELL, isSolidAt } from '@/game/sim/grid'
import { ENEMY_BY_ID } from '@/game/data/enemies'
import type { SimEvent } from '@/game/sim/types'

/**
 * The stretched first level (`data/altTutorial.ts`) and its ambush (#218): two goblins, the shaman in the tall grass (owner,
 * 2026-12-12; `firstLevelRework.test.ts`), the trapdoor and three raiders in their wagons, the wolves' den, the four with the key,
 * the boss — and the same gate, camp and win as the first level.
 */

const start = (seed: number, level = 12): { sim: Sim; plan: ReturnType<typeof generateZone> } => {
  const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
  const ref = referenceBuild({ cls: 'aegis', level })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  sim.hero.unit.s.maxHp = sim.hero.unit.hp = 1e6
  return { sim, plan }
}

describe('the stretched first level', () => {
  it('has six sections: the two goblins, the shaman, an ambush, the den, the four with the key, the boss; the gate stands before the boss', () => {
    for (const seed of [1, 2, 3, 5, 7, 11, 42, 99]) {
      const { plan } = start(seed)
      expect(plan.packs, `seed ${seed}`).toHaveLength(ALT_SECTIONS)
      // The first is the pair of goblins again (owner, 2026-12-12: no rush); the shaman and the raiders come out of hiding.
      expect(plan.packs.map(p => p.kinds.length)).toEqual([2, 0, 0, 7, OPENING.pack, plan.packs[5]!.kinds.length])
      expect(plan.packs[0]!.rush).toBeUndefined()
      expect(plan.packs[1]!.shaman).toBeTruthy()
      // The wolves: the four of the fight, and three grown ones more that the sky drake burns as the pack wakes (owner's batch of 2026-12-05).
      expect(plan.packs[3]!.kinds).toEqual(['wolf', 'wolfSire', 'wolfPup', 'wolfPup', 'wolf', 'wolf', 'wolf'])
      expect(plan.packs[3]!.doomed).toBe(3)
      expect(plan.packs.filter(p => p.doomed)).toHaveLength(1)
      expect(plan.packs[2]!.ambush!.kinds).toEqual([...ALT_AMBUSH_KINDS])
      expect(plan.packs[5]!.finale).toBe(true)
      // The key pack is the one before the boss, as the gate has it.
      expect(plan.gate, `seed ${seed}`).toBeTruthy()
      expect(plan.gate!.pack).toBe(ALT_SECTIONS - 2)
      // Wagons stand round the trapdoor for the raiders to hide in.
      expect(plan.packs[2]!.ambush!.carts.length, `seed ${seed}: wagons`).toBeGreaterThanOrEqual(1)
      expect(plan.dressing?.filter(d => d.kind === 'wagon').length).toBeGreaterThanOrEqual(plan.packs[2]!.ambush!.carts.length)
    }
  })

  it('the first level is as it was: three sections, no ambush', () => {
    const plan = generateZone(ZONES.plains, 5, { tutorial: true, openingPack: OPENING.pack })
    expect(plan.packs).toHaveLength(3)
    expect(plan.packs.some(p => p.ambush)).toBe(false)
  })

  it('nobody stands in the ambush until the hero steps on the trapdoor; then the raiders are out, awake', () => {
    const { sim, plan } = start(5)
    const g = sim.groups[2]!
    expect(g.ambush?.sprung).toBe(false)
    expect(g.members).toHaveLength(0)
    for (let i = 0; i < 30; i++) { stepSim(sim, plan, 1 / 30); sim.events.length = 0 }
    expect(g.cleared, 'an empty ambush is not "cleared"').toBe(false)
    const hero = sim.hero.unit
    hero.x = g.ambush!.x
    hero.z = g.ambush!.z
    stepSim(sim, plan, 1 / 30)
    // On the hatch it starts to give way (the dodge lesson's moment); the raiders are not out yet.
    expect(sim.events.some(e => e.t === 'trapCrack')).toBe(true)
    expect(g.ambush!.sprung).toBe(false)
    expect(g.members).toHaveLength(0)
    const smash = g.ambush!.smash
    const smash2 = g.ambush!.smash2
    expect(smash, 'a cart on the left breaks up').toBeTruthy()
    expect(smash2, 'and the one on the right (owner, 2026-12-12)').toBeTruthy()
    expect(smash!.cells.some(k => isSolidAt(sim.grid, ((k % sim.grid.w) + 0.5) * CELL, (Math.floor(k / sim.grid.w) + 0.5) * CELL))).toBe(true)
    sim.events.length = 0
    let ev: Extract<SimEvent, { t: 'trapSprung' }> | undefined
    for (let i = 0; i < 60 && !ev; i++) {
      stepSim(sim, plan, 1 / 30)
      ev = sim.events.find((e): e is Extract<SimEvent, { t: 'trapSprung' }> => e.t === 'trapSprung')
    }
    expect(ev).toBeTruthy()
    // The pit is shut to every foot, the broken cart's ground is open.
    expect(isSolidAt(sim.grid, g.ambush!.x, g.ambush!.z)).toBe(true)
    // (He is set down clear of the hatch's square: past the ring, or on a broken wagon's ground beside it.)
    expect(Math.hypot(hero.x - g.ambush!.x, hero.z - g.ambush!.z)).toBeGreaterThan(TRAP_SIZE / 2 + 0.4)
    expect(isSolidAt(sim.grid, hero.x, hero.z)).toBe(false)
    expect([...smash!.cells, ...smash2!.cells].every(k => !isSolidAt(sim.grid, ((k % sim.grid.w) + 0.5) * CELL, (Math.floor(k / sim.grid.w) + 0.5) * CELL))).toBe(true)
    expect(g.ambush!.sprung).toBe(true)
    expect(ev!.ids).toHaveLength(ALT_AMBUSH_KINDS.length)
    for (const id of ev!.ids) {
      const u = sim.get(id)!
      expect(u.awake && u.alive && u.team === 1).toBe(true)
      expect(u.kind).toBe('banditRaider')
    }
  })

  it('the hatch cannot be skirted: no way keeps clear of it from the road in to the road out, no wagon stands on it, and it only opens for a hero on it', () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 42, 99]) {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
      const a = plan.packs[2]!.ambush!
      const cs = plan.clearings
      const cell = (c: { x: number; z: number }) => ({ i: Math.floor(c.x / CELL), j: Math.floor(c.z / CELL) })
      // The plan's own solid and blocks (a wagon's cells are blocks), as the sealing judged them.
      const way = wayRound({ w: plan.w, h: plan.h, solid: plan.solid, kind: plan.kind, from: cell(cs[2]!), to: cell(cs[4]!) }, a)
      expect(way, `seed ${seed}: a way round the hatch`).toBeNull()
      // ... and once it has given way, the broken cart's ground is a way on past the pit.
      const sm = a.smash ? new Set([...a.smash.cells, ...(a.smash2?.cells ?? [])]) : undefined
      expect(sm, `seed ${seed}: a cart that breaks up`).toBeTruthy()
      expect(wayRound({ w: plan.w, h: plan.h, solid: plan.solid, kind: plan.kind, from: cell(cs[2]!), to: cell(cs[4]!) }, a, TRAP_HOLE_R + 0.01, sm), `seed ${seed}: a way on after the pit`).not.toBeNull()
      // Nothing walkable near the hatch is cut off from the road by the shut pit (nobody is set down in a pocket).
      expect(pockets({ w: plan.w, h: plan.h, solid: plan.solid, kind: plan.kind, ...(sm ? { smash: sm } : {}), from: cell(cs[2]!), to: cell(cs[4]!) }, a), `seed ${seed}: pockets`).toEqual([])
      // No wagon's ground lies on the hatch's square.
      for (const d of plan.dressing ?? []) {
        if (d.kind !== 'wagon') continue
        for (const k of d.cells) {
          const x = ((k % plan.w) + 0.5) * CELL
          const z = (Math.floor(k / plan.w) + 0.5) * CELL
          const on = Math.abs(x - a.x) < TRAP_SIZE / 2 + CELL / 2 - 0.01 && Math.abs(z - a.z) < TRAP_SIZE / 2 + CELL / 2 - 0.01
          expect(on, `seed ${seed}: a wagon on the hatch`).toBe(false)
        }
      }
    }
    // The hatch gives way for a hero on it only: not for one a few metres off.
    const { sim, plan } = start(5)
    const g = sim.groups[2]!
    const hero = sim.hero.unit
    hero.x = hero.px = g.ambush!.x
    hero.z = hero.pz = g.ambush!.z + TRAP_RADIUS + 1.2
    stepSim(sim, plan, 1 / 30)
    expect(sim.events.some(e => e.t === 'trapCrack')).toBe(false)
  })

  it('the raiders teach both lessons: a lane charge (the dodge) and a cone (the shield bash)', () => {
    const kinds = ENEMY_BY_ID.banditRaider!.abilities.map(a => a.kind)
    expect(kinds).toContain('charge')
    expect(kinds).toContain('cone')
  })

  it('played through, the level is won with the gate, the ambush and every pack', () => {
    const { sim, plan } = start(5)
    const seen: SimEvent[] = []
    let think = 0
    while (!sim.ended && sim.time < 600) {
      think -= 1 / 30
      if (think <= 0) { think = 0.2; botThink(sim) }
      stepSim(sim, plan, 1 / 30)
      seen.push(...sim.events)
      sim.events.length = 0
    }
    expect(sim.ended).toBe('victory')
    expect(seen.some(e => e.t === 'trapSprung')).toBe(true)
    expect(sim.groups.every(g => g.cleared)).toBe(true)
    expect(sim.gate!.opened).toBe(true)
  })

  it('played through from level 1 with the experience of the level itself, the first level-up comes with the second raider and the hero ends at 2 or 3', () => {
    const { sim, plan } = start(5, 1)
    sim.xpMul = OPENING.xpMul
    sim.firstXp = true
    let think = 0
    let atSprung = 0
    let atWolves = 0
    while (!sim.ended && sim.time < 600) {
      think -= 1 / 30
      if (think <= 0) { think = 0.2; botThink(sim) }
      stepSim(sim, plan, 1 / 30)
      if (sim.events.some(e => e.t === 'trapSprung')) atSprung = sim.hero.level
      if (!atWolves && sim.groups[2]!.ambush!.wolves) atWolves = sim.hero.level
      sim.events.length = 0
    }
    expect(sim.ended).toBe('victory')
    expect(atSprung, 'level 1 as the trapdoor gives').toBe(1)
    expect(atWolves, 'level 2 by the wolves').toBe(2)
    // (3 where the reference player also felled the archer behind the cart; `firstLevelRework.test.ts` pins the exact kills.)
    expect(sim.hero.level).toBeGreaterThanOrEqual(2)
    expect(sim.hero.level).toBeLessThanOrEqual(3)
  })
})

describe('the rune puzzle pays experience', () => {
  it('solving it is worth a fifth of the bar to the next level, once (in the Hollows; on the first level it never fills the bar by itself)', async () => {
    const { stepPlates } = await import('@/game/sim/interact')
    const { xpToNext } = await import('@/game/data/progression')
    const seed = Array.from({ length: 30 }, (_, k) => k + 1).find(s => generateZone(ZONES.hollows, s).puzzle)!
    const plan = generateZone(ZONES.hollows, seed)
    const ref = referenceBuild({ cls: 'aegis', level: 1 })
    const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'hollows' })
    applyPlan(sim, plan)
    createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
    populateZone(sim, plan, 'hollows', [])
    const p = sim.puzzle!
    const xp0 = sim.hero.xp
    for (const id of p.order) {
      const pl = sim.plates.find(x => x.id === id)!
      sim.hero.unit.x = pl.x
      sim.hero.unit.z = pl.z
      stepPlates(sim)
    }
    expect(p.solved).toBe(true)
    expect(sim.hero.xp - xp0).toBe(Math.round(xpToNext(1) / 5))
    // Standing on it again pays nothing more.
    stepPlates(sim)
    expect(sim.hero.xp - xp0).toBe(Math.round(xpToNext(1) / 5))
  })
})
