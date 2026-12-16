import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { generateZone, type ZonePlan } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { ALT_AMBUSH_SECTION, ALT_GAP, CART_HALF_Z, CART_NOOK_CELLS, CART_TOUCH, PURSE_GOLD, TRAP_BAIT } from '@/game/data/altTutorial'
import { CELL, isSolidAt } from '@/game/sim/grid'
import { cartMayMove, cartX } from '@/game/sim/corridor'
import { captureBaseline, restoreSim, snapshotSim } from '@/game/sim/snapshot'
import { kill } from '@/game/sim/combat'
import { openDoor } from '@/game/sim/interact'
import { spawnEnemy } from '@/game/sim/spawn'
import type { SimEvent } from '@/game/sim/types'

/**
 * The long road between the ambush and the three goblins (the stretched first level): wheels to steer round, a purse of fifty coins to
 * walk over, and a cart across the road that slides aside into its niche once the raiders of the trapdoor are down.
 */

const DT = 1 / 30
const SEEDS = [1, 2, 3, 5, 7, 11, 42, 99]

const start = (seed: number): { sim: Sim; plan: ZonePlan } => {
  const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
  const ref = referenceBuild({ cls: 'aegis', level: 12 })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  sim.hero.unit.s.maxHp = sim.hero.unit.hp = 1e6
  return { sim, plan }
}

const put = (sim: Sim, x: number, z: number): void => { const u = sim.hero.unit; u.x = u.px = x; u.z = u.pz = z }
const run = (sim: Sim, plan: ZonePlan, secs: number, into: SimEvent[] = []): void => {
  for (let t = 0; t < secs; t += DT) { stepSim(sim, plan, DT); into.push(...sim.events); sim.events.length = 0 }
}
const cellOpen = (sim: Sim, k: number): boolean => !isSolidAt(sim.grid, ((k % sim.grid.w) + 0.5) * CELL, (Math.floor(k / sim.grid.w) + 0.5) * CELL)

describe('the long road after the ambush', () => {
  it('is ALT_GAP cells long, runs straight, and holds a purse, a cart with its niche and broken wheels', () => {
    for (const seed of SEEDS) {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
      const a = plan.clearings[ALT_AMBUSH_SECTION]!
      const b = plan.clearings[ALT_AMBUSH_SECTION + 1]!
      expect(Math.round((a.z - b.z) / CELL), `seed ${seed}`).toBeGreaterThanOrEqual(ALT_GAP)
      expect(plan.cart, `seed ${seed}`).toBeTruthy()
      // (The boat's supplies by the bridge are a purse too, laid after this one: `firstLevelGuide.test.ts`.)
      expect(plan.purses!.filter(p => !p.wreck), `seed ${seed}`).toEqual([expect.objectContaining({ gold: PURSE_GOLD })])
      expect(plan.purses![0]!.wreck).toBeUndefined()
      // The cart lies across the road: three cells wide, two deep; the niche is as wide as the cart slides.
      const doors = plan.doors
      expect(doors.find(d => d.id === plan.cart!.door)!.cells, `seed ${seed}`).toHaveLength(6)
      expect(doors.find(d => d.id === plan.cart!.nook)!.cells, `seed ${seed}`).toHaveLength(4 * CART_NOOK_CELLS)
      expect(plan.cart!.x - plan.cart!.tx).toBeCloseTo(CART_NOOK_CELLS * CELL)
      // The purse and the cart lie on the road between the two clearings, the purse nearer the ambush.
      expect(plan.purses![0]!.z).toBeLessThan(a.z)
      expect(plan.purses![0]!.z).toBeGreaterThan(plan.cart!.z)
      expect(plan.cart!.z).toBeGreaterThan(b.z)
      // Wheels stand in the way (blocking cells), each leaving the road two cells clear beside it.
      const heaps = (plan.dressing ?? []).filter(d => d.kind === 'wheelHeap')
      expect(heaps.length, `seed ${seed}`).toBeGreaterThanOrEqual(2)
      for (const h of heaps) expect(h.cells, `seed ${seed}`).toHaveLength(1)
    }
  })

  it('the cart is the only way on: shut, there is no walk to the goblins; its niche is no way round', () => {
    for (const seed of SEEDS) {
      const { sim, plan } = start(seed)
      const next = plan.packs[ALT_AMBUSH_SECTION + 1]!
      const reach = (): boolean => {
        const seen = new Set<number>()
        const w = sim.grid.w
        const q = [Math.floor(plan.start.z / CELL) * w + Math.floor(plan.start.x / CELL)]
        seen.add(q[0]!)
        const goal = Math.floor(next.z / CELL) * w + Math.floor(next.x / CELL)
        while (q.length) {
          const k = q.pop()!
          if (k === goal) return true
          const i = k % w
          const j = (k - i) / w
          for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
            if (!di && !dj) continue
            const n = (j + dj) * w + i + di
            if (n < 0 || n >= w * sim.grid.h || seen.has(n) || !cellOpen(sim, n)) continue
            if (di && dj && (!cellOpen(sim, j * w + i + di) || !cellOpen(sim, (j + dj) * w + i))) continue
            seen.add(n)
            q.push(n)
          }
        }
        return false
      }
      expect(reach(), `seed ${seed}: shut`).toBe(false)
      sim.cart!.open = true
      openDoor(sim, plan.cart!.door)
      expect(reach(), `seed ${seed}: open`).toBe(true)
      // The niche stays shut for good: the cart fills it.
      for (const k of plan.doors.find(d => d.id === plan.cart!.nook)!.cells) expect(cellOpen(sim, k), `seed ${seed}: niche`).toBe(false)
    }
  })

  it('a purse is picked up by walking over it: fifty coins, once, with its event', () => {
    const { sim, plan } = start(5)
    const p = plan.purses![0]!
    const gold0 = sim.hero.gold
    const seen: SimEvent[] = []
    put(sim, p.x, p.z + 3)
    run(sim, plan, 0.2, seen)
    expect(sim.hero.gold).toBe(gold0)
    put(sim, p.x, p.z)
    run(sim, plan, 0.2, seen)
    expect(sim.hero.gold).toBe(gold0 + PURSE_GOLD)
    expect(seen.filter(e => e.t === 'purse')).toEqual([{ t: 'purse', x: p.x, z: p.z, gold: PURSE_GOLD }])
    put(sim, p.x, p.z)
    run(sim, plan, 0.5, seen)
    expect(sim.hero.gold).toBe(gold0 + PURSE_GOLD)
  })

  it('the cart slides aside when the hero comes near: at once when no ambush was sprung, not while the raiders live', () => {
    const { sim, plan } = start(5)
    const c = sim.cart!
    // Far: nothing.
    put(sim, c.x, c.z + 12)
    run(sim, plan, 0.5)
    expect(c.moving).toBe(false)
    // Close but not leaning on it (a body's length off): it waits for him to walk up.
    put(sim, c.x, c.z + CART_HALF_Z + CART_TOUCH + 1.2)
    run(sim, plan, 0.5)
    expect(c.moving).toBe(false)
    // The ambush sprung with raiders alive: near, the cart stays.
    const g = sim.groups[ALT_AMBUSH_SECTION - 1]!
    expect(g.ambush).toBeTruthy()
    g.ambush!.sprung = true
    const ids = [0, 1, 2].map(k => { const u = spawnEnemy(sim, 'banditRaider', c.x + k, c.z + 12, g.id)!; u.awake = true; g.members.push(u.id); return u.id })
    expect(cartMayMove(sim)).toBe(false)
    put(sim, c.x, c.z + CART_HALF_Z + 0.5)
    run(sim, plan, 0.5)
    expect(c.moving).toBe(false)
    expect(c.t).toBe(0)
    // The raiders fall: the cart gives way, slides to the niche, and the road opens.
    for (const id of ids) kill(sim, sim.get(id)!, sim.hero.unit)
    expect(cartMayMove(sim)).toBe(true)
    const seen: SimEvent[] = []
    put(sim, c.x, c.z + CART_HALF_Z + 0.5)
    run(sim, plan, 0.3, seen)
    expect(c.moving).toBe(true)
    expect(seen.some(e => e.t === 'cart' && e.id === 'move')).toBe(true)
    // Underway it is still a wall; it moves left, toward the niche.
    run(sim, plan, 0.6)
    expect(cartX(c)).toBeLessThan(c.x)
    expect(cellOpen(sim, plan.doors.find(d => d.id === c.door)!.cells[0]!)).toBe(false)
    run(sim, plan, 2.5, seen)
    expect(c.open).toBe(true)
    expect(cartX(c)).toBeCloseTo(c.tx)
    expect(seen.some(e => e.t === 'cart' && e.id === 'open')).toBe(true)
    for (const k of plan.doors.find(d => d.id === c.door)!.cells) expect(cellOpen(sim, k)).toBe(true)
  })

  it('a hero who slipped past the trapdoor has nothing to wait for', () => {
    const { sim, plan } = start(7)
    const c = sim.cart!
    expect(cartMayMove(sim)).toBe(true)
    put(sim, c.x, c.z + CART_HALF_Z + 0.5)
    run(sim, plan, 3)
    expect(c.open).toBe(true)
  })

  it('a save keeps the purse and the cart where they were', () => {
    const { sim, plan } = start(5)
    const base = captureBaseline(sim)
    const p = plan.purses![0]!
    put(sim, p.x, p.z)
    run(sim, plan, 0.2)
    put(sim, sim.cart!.x, sim.cart!.z + CART_HALF_Z + 0.5)
    run(sim, plan, 3)
    expect(sim.cart!.open).toBe(true)
    const snap = JSON.parse(JSON.stringify(snapshotSim(sim, base)))
    const again = start(5)
    const baseB = captureBaseline(again.sim)
    expect(restoreSim(again.sim, baseB, snap)).toBe(true)
    expect(again.sim.purses[0]!.taken).toBe(true)
    expect(again.sim.cart!.open).toBe(true)
    expect(cellOpen(again.sim, again.plan.doors.find(d => d.id === again.plan.cart!.door)!.cells[0]!)).toBe(true)
  })

  it('three coins lie on the trapdoor as bait', () => {
    expect(TRAP_BAIT).toBe(3)
  })
})

describe('the den past the cart: two wolves and two pups', () => {
  it('wolves pounce on first sight, the pups do not and have a third of a wolf\'s health; the sire is the darker wolf', async () => {
    const { ENEMY_BY_ID } = await import('@/game/data/enemies')
    const wolf = ENEMY_BY_ID.wolf!
    const sire = ENEMY_BY_ID.wolfSire!
    const pup = ENEMY_BY_ID.wolfPup!
    for (const w of [wolf, sire]) {
      const leap = w.abilities.find(a => a.kind === 'leap')!
      expect(leap, w.id).toBeTruthy()
      // Out of the first beat: the pounce is ready when the hero comes into its reach.
      expect(leap.first, w.id).toBeLessThanOrEqual(0.5)
    }
    expect(pup.abilities).toEqual([])
    expect(pup.hp / wolf.hp).toBeGreaterThan(0.3)
    expect(pup.hp / wolf.hp).toBeLessThan(0.36)
    expect(sire.look).not.toBe(wolf.look)
    expect(sire.hp).toBe(wolf.hp)
    expect(pup.scale).toBeLessThan(wolf.scale)
  })
})
