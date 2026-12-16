import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { ALT_BEAR, ALT_RIVER, ALT_VISTAS, CART_ARCHER } from '@/game/data/altTutorial'
import { ENEMY_BY_ID } from '@/game/data/enemies'
import { BEAR_RING, ITEM_BY_ID } from '@/game/data/items'
import { CELL, findPath } from '@/game/sim/grid'
import { stepSim } from '@/game/sim/step'
import { dealDamage } from '@/game/sim/combat'
import { walkLength } from '@/game/sim/ai'
import { captureBaseline, restoreSim, snapshotSim } from '@/game/sim/snapshot'
import { outOfReach } from '@/game/sim/world'
import { inDen } from '@/game/sim/bear'

/**
 * The first level after the owner's notes of 2026-12-16: the optional bear in her den across the river (a corridor south out of the
 * four-with-the-key's room, the dead at its mouth, her golden chest with its ring), the wolves lying at their den's far end with a
 * silver chest east of them, and its common piece.
 */

const SEEDS = [1753042044, 1, 5, 42]
const DT = 1 / 30

const firstLevel = (seed: number): { sim: Sim; plan: ReturnType<typeof generateZone> } => {
  const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
  const ref = referenceBuild({ cls: 'aegis', level: 1 })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  return { sim, plan }
}
const steps = (sim: Sim, plan: ReturnType<typeof generateZone>, s: number, events: string[] = []): string[] => {
  for (let i = 0; i < Math.round(s / DT); i++) {
    stepSim(sim, plan, DT)
    for (const e of sim.events) if (e.t === 'bear') events.push(e.id)
    sim.events.length = 0
  }
  return events
}
const put = (sim: Sim, x: number, z: number): void => { const h = sim.hero.unit; h.x = h.px = x; h.z = h.pz = z; h.hasGoal = false }
const bearOf = (sim: Sim) => ({ bear: sim.get(sim.bear!.bear)!, cub: sim.get(sim.bear!.cub)! })

describe('the bear in her den across the river', () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: asleep with her cub, out of reach from the bank, reached by the corridor from the key's room, her chest behind her`, () => {
      const { sim, plan } = firstLevel(seed)
      expect(sim.bear).toBeTruthy()
      const { bear, cub } = bearOf(sim)
      expect(bear.kind).toBe('denBear')
      expect(cub.kind).toBe('bearCub')
      for (const u of [bear, cub]) {
        expect(u.lie, 'lying down').toBe(1)
        expect(u.truce, 'out of reach from afar').toBe(true)
        expect(outOfReach(u)).toBe(true)
        expect(u.awake).toBe(false)
      }
      expect(Math.hypot(bear.x - ALT_BEAR.bear.i * CELL, bear.z - ALT_BEAR.bear.j * CELL)).toBeLessThan(0.1)
      // North of the river, seen from its south bank: the view's lean under her den holds her within the picture's reach.
      expect(bear.z).toBeLessThan((ALT_RIVER.j - ALT_RIVER.half - 1) * CELL)
      const v = ALT_VISTAS[ALT_VISTAS.length - 1]!
      expect(v.j).toBeGreaterThan(ALT_RIVER.j + ALT_RIVER.half)
      expect(Math.abs((v.i * CELL + v.dx) - bear.x)).toBeLessThan(3)
      expect((v.j * CELL + v.dz) - bear.z, 'her within 8 m up the screen of the leaned view').toBeLessThan(8)
      // From the bank in front of her there is a walk, but far longer than she looks up for.
      const bank = { x: v.i * CELL, z: v.j * CELL }
      expect(walkLength(sim, bear.x, bear.z, bank.x, bank.z)).toBeGreaterThan(ALT_BEAR.walkWake * 3)
      // From the key's room, by the corridor.
      const key = plan.packs[plan.packs.length - 2]!
      const way: number[] = []
      expect(findPath(sim.grid, key.x, key.z, bear.x, bear.z - 2, way), 'from the four with the key').toBeGreaterThan(0)
      // The dead at the corridor's mouth: bodies only, out of every fight.
      const dead = sim.units.filter(u => u.corpse)
      expect(dead.map(u => u.kind).sort()).toEqual(['goblin', 'goblin', 'wolf'])
      for (const u of dead) {
        expect(u.team).toBe(0)
        expect(outOfReach(u)).toBe(true)
        expect(Math.hypot(u.x - ALT_BEAR.way[0]![0] * CELL, u.z - ALT_BEAR.way[0]![1] * CELL), 'in the corridor\'s first metres').toBeLessThan(10)
      }
      // Her golden chest, behind her (north), on her floor.
      const chest = sim.chests.find(c => c.role === 'bear')!
      expect(chest.tier).toBe('gold')
      expect(chest.z).toBeLessThan(bear.z - 2)
      expect(findPath(sim.grid, bear.x, bear.z - 2, chest.sx, chest.sz, way)).toBeGreaterThan(0)
      expect(chest.loot.some(d => d.kind === 'item' && d.item === BEAR_RING)).toBe(true)
    })
  }

  it('the hero on the bank: she sleeps on and nothing he does reaches her; in her den she wakes, gets up and fights', () => {
    const { sim, plan } = firstLevel(SEEDS[0]!)
    sim.hero.unit.s.maxHp = sim.hero.unit.hp = 1e7
    const { bear, cub } = bearOf(sim)
    const v = ALT_VISTAS[ALT_VISTAS.length - 1]!
    put(sim, v.i * CELL, v.j * CELL)
    const ev = steps(sim, plan, 2)
    expect(ev).toContain('seen')
    expect(bear.awake).toBe(false)
    expect(dealDamage(sim, sim.hero.unit, bear, 50, { type: 'physical', canCrit: false })).toBe(0)
    steps(sim, plan, 0.5, ev)
    expect(bear.awake, 'no blow from across the river wakes her').toBe(false)
    // Into the corridor, then the den.
    put(sim, sim.bear!.wx, sim.bear!.wz)
    steps(sim, plan, 0.3, ev)
    expect(ev).toContain('way')
    expect(bear.awake).toBe(false)
    put(sim, bear.x, bear.z - 4)
    expect(inDen(sim.bear!, bear.x, bear.z - 4)).toBe(true)
    steps(sim, plan, 1.5, ev)
    expect(bear.awake).toBe(true)
    expect(cub.awake).toBe(true)
    expect(ev).toContain('wake')
    expect(bear.truce).toBeFalsy()
    expect(bear.lie ?? 0, 'up on her feet').toBe(0)
  })

  it('the cub falls to one blow and, killed while she lives, sends her into a rage; she falls to twelve blows', () => {
    const { sim, plan } = firstLevel(SEEDS[0]!)
    sim.hero.unit.s.maxHp = sim.hero.unit.hp = 1e7
    const { bear, cub } = bearOf(sim)
    put(sim, bear.x, bear.z - 4)
    const ev = steps(sim, plan, 1.5)
    expect(bear.awake).toBe(true)
    dealDamage(sim, sim.hero.unit, cub, 1, { type: 'physical', canCrit: false })
    expect(cub.alive, 'one blow').toBe(false)
    steps(sim, plan, 0.2, ev)
    expect(ev).toContain('rage')
    const rage = bear.statuses.find(s => s.id === 'enrage')
    expect(rage).toBeTruthy()
    expect(rage!.t).toBeGreaterThan(ALT_BEAR.rageS - 0.5)
    expect(rage!.v).toBeCloseTo(ALT_BEAR.rage, 5)
    expect(ENEMY_BY_ID.denBear!.blows).toBe(12)
    // (His own blows in the steps above have already landed some: counted from full.)
    bear.hp = bear.s.maxHp
    let n = 0
    while (bear.alive && n < 40) { dealDamage(sim, null, bear, 1, { type: 'physical', canCrit: false }); n++ }
    expect(n).toBe(12)
    steps(sim, plan, 0.2, ev)
    expect(ev).toContain('down')
  })

  it('a saved game keeps her state', () => {
    const { sim, plan } = firstLevel(SEEDS[0]!)
    const base = captureBaseline(sim)
    put(sim, sim.bear!.wx, sim.bear!.wz)
    steps(sim, plan, 0.3)
    expect(sim.bear!.way).toBe(true)
    const snap = JSON.parse(JSON.stringify(snapshotSim(sim, base)))
    const again = firstLevel(SEEDS[0]!)
    expect(restoreSim(again.sim, captureBaseline(again.sim), snap)).toBe(true)
    expect(again.sim.bear).toEqual(sim.bear)
    const { bear } = bearOf(again.sim)
    expect(bear.lie).toBe(1)
  })

  it('the ring: uncommon, three Intelligence', () => {
    const r = ITEM_BY_ID[BEAR_RING]!
    expect(r.tier).toBe(2)
    expect(r.slot).toBe('trinket')
    expect(r.mods.int).toBe(3)
  })
})

describe('the wolves\' den', () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: the pack lies at the den's far end, out of a wolf's sight of the cart's archer; a silver chest east of it with a common piece`, () => {
      const { sim } = firstLevel(seed)
      const archer = sim.units.find(u => u.alive && u.kind === CART_ARCHER.kind && Math.abs(u.x - sim.cart!.x) < 4)!
      expect(archer).toBeTruthy()
      const den = sim.groups.find(g => g.members.some(id => sim.get(id)?.kind === 'wolfSire'))!
      const wolves = den.members.map(id => sim.get(id)!)
      for (const w of wolves) {
        expect(Math.hypot(w.x - archer.x, w.z - archer.z), `${w.kind} from the archer`).toBeGreaterThan(ENEMY_BY_ID[w.kind]!.aggro + 1.5)
      }
      const stash = sim.chests.find(c => c.role === 'stash')!
      expect(stash.tier).toBe('iron')
      const mx = wolves.reduce((a, w) => a + w.x, 0) / wolves.length
      expect(stash.x, 'east of the pack').toBeGreaterThan(mx + 2)
      const item = stash.loot.find(d => d.kind === 'item')
      expect(item).toBeTruthy()
      expect(ITEM_BY_ID[item!.item]!.tier).toBe(1)
    })
  }
})
