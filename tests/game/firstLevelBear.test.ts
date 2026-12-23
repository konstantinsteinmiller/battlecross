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
      // The dead at the corridor's mouth and down it: bodies only, out of every fight; three of them in its first metres.
      const dead = sim.units.filter(u => u.corpse)
      expect(dead.map(u => u.kind).sort()).toEqual(['goblin', 'goblin', 'goblin', 'goblin', 'wolf', 'wolf', 'wolf'])
      for (const u of dead) {
        expect(u.team).toBe(0)
        expect(outOfReach(u)).toBe(true)
      }
      expect(dead.filter(u => Math.hypot(u.x - ALT_BEAR.way[0]![0] * CELL, u.z - ALT_BEAR.way[0]![1] * CELL) < 10).length, 'in the corridor\'s first metres').toBe(3)
      // Her golden chest, on the river bank at her floor's south edge beside her (owner, 2026-12-17: at the den's north end it was
      // taken without waking her; now it is seen across the river from the road), opened from the den's side.
      const chest = sim.chests.find(c => c.role === 'bear')!
      expect(chest.tier).toBe('gold')
      expect(chest.z).toBeGreaterThan(bear.z - 1)
      expect(Math.floor(chest.z / CELL)).toBeGreaterThanOrEqual(ALT_BEAR.floor.j1 - 1)
      expect(chest.sz).toBeLessThan(chest.z)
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

  it('the way down to her: the dead the whole length of it, rats gnawing at them, a flower, an ore rock in its niche, a skull signpost at its mouth', () => {
    for (const seed of SEEDS) {
      const { sim, plan } = firstLevel(seed)
      const b = sim.bear!
      const { bear } = bearOf(sim)
      const key = plan.packs[plan.packs.length - 2]!
      const way: number[] = []
      const reach = (x: number, z: number, what: string): void => { expect(findPath(sim.grid, key.x, key.z, x, z, way), `${what} (seed ${seed})`).toBeGreaterThan(0) }
      // Sparse, and down the whole corridor: no two of the dead past the mouth closer than 6 m, the last within 10 m of the den.
      const along = ALT_BEAR.corpses.slice(3).map(c => c.j)
      for (let k = 1; k < along.length; k++) expect((along[k]! - along[k - 1]!) * CELL).toBeGreaterThan(6)
      expect((ALT_BEAR.den.j - ALT_BEAR.den.r - along[along.length - 1]!) * CELL).toBeLessThan(10)
      for (const c of ALT_BEAR.corpses) reach(c.i * CELL, c.j * CELL, `the dead at ${c.i}, ${c.j}`)
      // The three rats, each asleep beside the dead it gnaws: a wolf and goblins.
      expect(b.rats?.length).toBe(3)
      const bitten = ALT_BEAR.rats.map(r => ALT_BEAR.corpses[r.on]!.kind)
      expect(new Set(bitten)).toEqual(new Set(['wolf', 'goblin']))
      const rats = b.rats!.map(r => sim.get(r.id)!)
      for (const [k, u] of rats.entries()) {
        expect(u.kind).toBe('strayRat')
        expect(u.awake).toBe(false)
        const c = ALT_BEAR.corpses[ALT_BEAR.rats[k]!.on]!
        expect(Math.hypot(u.x - c.i * CELL, u.z - c.j * CELL), 'at its corpse').toBeLessThan(1.1)
      }
      // The flower, the ore rock (its swinging spot reached) and the signpost, all on the way, and the way still open past them.
      const herbPlan = plan.herbs?.find(q => Math.hypot(q.x - (ALT_BEAR.herb.i + 0.5) * CELL, q.z - (ALT_BEAR.herb.j + 0.5) * CELL) < 0.1)
      expect(herbPlan, 'the flower').toBeTruthy()
      reach(herbPlan!.x, herbPlan!.z, 'the flower')
      const ore = plan.ores?.find(q => Math.hypot(q.x - (ALT_BEAR.ore.i + 0.5) * CELL, q.z - (ALT_BEAR.ore.j + 0.5) * CELL) < 0.1)
      expect(ore, 'the ore rock').toBeTruthy()
      expect(ore!.gnome).toBeFalsy()
      reach(ore!.sx, ore!.sz, 'the ore rock\'s swinging spot')
      const sign = plan.forks.find(f => f.branch === -1)
      expect(sign?.boss, 'a skull on it').toBe(true)
      expect(Math.hypot(sign!.x - (ALT_BEAR.sign.i + 0.5) * CELL, sign!.z - (ALT_BEAR.sign.j + 0.5) * CELL)).toBeLessThan(0.1)
      reach(bear.x, bear.z - 2, 'her den, past them all')
      // They gnaw while asleep: each bites at its dead, facing it, and none of it wakes her.
      const bit = new Set<number>()
      for (let i = 0; i < Math.round(4 / DT); i++) {
        stepSim(sim, plan, DT)
        sim.events.length = 0
        for (const u of rats) if (u.anim === 'attack' && !u.awake) {
          bit.add(u.id)
          const c = b.rats!.find(r => r.id === u.id)!
          const want = Math.atan2(c.cx - u.x, c.cz - u.z)
          expect(Math.abs(Math.atan2(Math.sin(u.facing - want), Math.cos(u.facing - want))), 'facing its dead').toBeLessThan(0.2)
        }
      }
      expect(bit.size).toBe(3)
      expect(bear.awake).toBe(false)
      // A hero walking up wakes the rat (a side pack of one, like the stray on the road west).
      const r0 = rats[1]!
      put(sim, r0.x, r0.z - 2.5)
      steps(sim, plan, 0.5)
      expect(r0.awake).toBe(true)
    }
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
    it(`seed ${seed}: the pack lies at the den's far end, out of a wolf's sight of the cart's archer; no silver chest by it (owner, 2026-12-17)`, () => {
      const { sim } = firstLevel(seed)
      const archer = sim.units.find(u => u.alive && u.kind === CART_ARCHER.kind && Math.abs(u.x - sim.cart!.x) < 4)!
      expect(archer).toBeTruthy()
      const den = sim.groups.find(g => g.members.some(id => sim.get(id)?.kind === 'wolfSire'))!
      const wolves = den.members.map(id => sim.get(id)!)
      for (const w of wolves) {
        expect(Math.hypot(w.x - archer.x, w.z - archer.z), `${w.kind} from the archer`).toBeGreaterThan(ENEMY_BY_ID[w.kind]!.aggro + 1.5)
      }
      expect(sim.chests.some(c => c.role === 'stash')).toBe(false)
      expect(sim.chests.filter(c => c.role === 'den').map(c => c.tier)).toEqual(['gold'])
    })
  }
})

describe('the den bear drops no item of her own (owner, 2026-12-20: her golden chest is the reward)', () => {
  it('killed on every seed with a sure drop roll, she leaves gold and no item', async () => {
    const { kill } = await import('@/game/sim/combat')
    expect(ENEMY_BY_ID.denBear!.noItem).toBe(true)
    for (const seed of SEEDS) {
      const { sim } = firstLevel(seed)
      const bear = sim.units.find(u => u.kind === 'denBear')!
      expect(bear).toBeTruthy()
      sim.rng = () => 0
      sim.events.length = 0
      kill(sim, bear, sim.hero!.unit)
      const loot = sim.events.filter(e => e.t === 'loot') as Array<{ item: string; gold: number }>
      expect(loot.length).toBeGreaterThan(0)
      expect(loot.every(l => !l.item)).toBe(true)
    }
  })
})
