import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { generateZone, type ZonePlan } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { CELL } from '@/game/sim/grid'
import { K_GROUND } from '@/game/sim/zoneFeatures'
import { DRESS_FOOT, DRESS_ROLE } from '@/game/sim/dressing'
import { TREMOR_R, stepDig } from '@/game/sim/digging'
import { captureBaseline, restoreSim, snapshotSim } from '@/game/sim/snapshot'
import { stepSim } from '@/game/sim/step'
import { startAttrs } from '@/game/data/attributes'
import { noGear } from '@/game/data/items'
import { generateUndercroft, LANE_X, ROOMS } from '@/game/sim/undercroftMap'
import { THUMPS, armUndercroft, boardCart, cartHop } from '@/game/sim/undercroft'
import { LOOT_BAYS, TRAIN_Z, bayPurse, stretchZ } from '@/game/sim/mineTrack'
import { LANE_OFFS, SEGMENTS, bayGold } from '@/game/data/undercroft'
import { isSolidAt } from '@/game/sim/grid'

/**
 * Environmental storytelling (#254, the top three of its report): something digging under the first level's road (a line of
 * mounds toward the camp, the last burst open, the ground giving once as the hero passes); in the Undercroft, the digging heard
 * from above as he goes (thumps that stop at the stash, one heavy as the arena opens), and the loot of the robbed caravans
 * stacked in bays beside the rails.
 */

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 17, 21, 42, 64, 99, 123, 500, 777, 1001, 31337]

const plan = (seed: number): ZonePlan => generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })

const start = (seed: number): Sim => {
  const p = plan(seed)
  const ref = referenceBuild({ cls: 'aegis', level: 12 })
  const sim = new Sim({ seed, w: p.w, h: p.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, p)
  createHero(sim, { build: ref.build, skills: ref.skills, x: p.start.x, z: p.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, p, 'plains', [])
  return sim
}

describe('something digging under the road (tutorial)', () => {
  it('a line of three mounds and one burst open lies on open ground along the road to the palisade, on every seed', () => {
    for (const seed of SEEDS) {
      const p = plan(seed)
      const mounds = (p.dressing ?? []).filter(d => d.kind === 'digMound')
      const burst = (p.dressing ?? []).filter(d => d.kind === 'digBurst')
      expect(mounds.length, `seed ${seed}`).toBeGreaterThanOrEqual(2)
      expect(burst.length, `seed ${seed}`).toBe(1)
      for (const d of [...mounds, ...burst]) {
        expect(d.cells).toEqual([])
        const k = Math.floor(d.z / CELL) * p.w + Math.floor(d.x / CELL)
        expect(p.solid[k], `seed ${seed}`).toBe(0)
        expect(p.kind[k], `seed ${seed}`).toBe(K_GROUND)
      }
      // The burst one lies near the palisade's gate, and nearer it than any small mound.
      const g = p.gate!
      const dg = (d: { x: number; z: number }): number => Math.hypot(d.x - g.x, d.z - g.z)
      expect(dg(burst[0]!)).toBeLessThan(11)
      for (const m of mounds) expect(dg(m)).toBeGreaterThan(dg(burst[0]!))
      // Clear of the trapdoor, the guards and each other.
      const hatch = p.packs.find(q => q.ambush)!.ambush!
      for (const d of [...mounds, ...burst]) expect(Math.hypot(d.x - hatch.x, d.z - hatch.z)).toBeGreaterThan(4)
      for (const gd of p.fallen!.guards) for (const d of [...mounds, ...burst]) expect(Math.hypot(d.x - gd.x, d.z - gd.z)).toBeGreaterThan(1.5)
      expect(p.dig).toBeTruthy()
    }
  })

  it('only on the stretched first level', () => {
    expect(generateZone(ZONES.plains, 3, { tutorial: true, openingPack: 2 }).dig).toBeUndefined()
    expect(generateZone(ZONES.plains, 3).dig).toBeUndefined()
    expect((generateZone(ZONES.plains, 3).dressing ?? []).some(d => d.kind === 'digMound')).toBe(false)
    expect(DRESS_FOOT.digMound).toEqual([0, 0])
    expect(DRESS_ROLE.digBurst).toBe('walk')
  })

  it('the ground gives once as the hero passes the second mound, and a restored visit remembers it', () => {
    for (const seed of SEEDS.slice(0, 8)) {
      const sim = start(seed)
      const d = sim.dig!
      expect(d.done).toBe(false)
      const h = sim.hero.unit
      // Far off: nothing.
      expect(stepDig(sim)).toBe(false)
      const base = captureBaseline(sim)
      h.x = h.px = d.x + TREMOR_R - 0.3
      h.z = h.pz = d.z
      const ev: string[] = []
      const was = sim.emit.bind(sim)
      sim.emit = (e) => { if (e.t === 'fx') ev.push(e.id); was(e) }
      expect(stepDig(sim)).toBe(true)
      expect(ev).toContain('crawlOut')
      expect(stepDig(sim)).toBe(false)
      const snap = JSON.parse(JSON.stringify(snapshotSim(sim, base)))
      const again = start(seed)
      expect(restoreSim(again, captureBaseline(again), snap)).toBe(true)
      expect(again.dig?.done).toBe(true)
    }
  })
})

describe('the digging heard from above, and the loot beside the rails (Undercroft)', () => {
  const scene = () => {
    const plan = generateUndercroft(3)
    const sim = new Sim({ seed: 3, w: plan.w, h: plan.h, level: 4, difficulty: 1, mode: 'zone', zone: 'hollows' })
    applyPlan(sim, plan)
    createHero(sim, { build: { level: 4, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 0 })
    armUndercroft(sim)
    return { sim, plan }
  }
  const DT = 1 / 30
  const thumpsIn = (sim: Sim, plan: ReturnType<typeof generateUndercroft>, s: number, each?: () => void): number[] => {
    const got: number[] = []
    for (let t = 0; t < s; t += DT) {
      each?.()
      stepSim(sim, plan, DT)
      for (const e of sim.events) if (e.t === 'under' && e.id === 'thump') got.push(e.n)
      sim.events.length = 0
    }
    return got
  }

  it('two thumps up the corridor and two on the ride, in order, each once; none in the stash', () => {
    const { sim, plan } = scene()
    const h = sim.hero.unit
    h.s.maxHp = h.hp = 1000
    // The fall, then the walk north up the corridor to the station.
    thumpsIn(sim, plan, 1.5)
    const walk = thumpsIn(sim, plan, 12, () => { h.x = h.px = LANE_X; h.z = Math.max(h.z - 0.5, TRAIN_Z + 6); h.pz = h.z })
    expect(walk).toEqual([0, 1])
    // The ride to the end of the rails, from by the front car.
    h.x = h.px = LANE_X
    h.z = h.pz = TRAIN_Z + 2
    expect(thumpsIn(sim, plan, 0.2)).toEqual([])
    expect(boardCart(sim)).toBe(true)
    const ride = thumpsIn(sim, plan, 40, () => { if (sim.under!.cart.air === 0) cartHop(sim) })
    expect(ride).toEqual([2, 3])
    expect(sim.under!.cart.done).toBe(true)
    expect(THUMPS.every((z, i) => i === 0 || z < THUMPS[i - 1]!)).toBe(true)
    for (const z of THUMPS) expect(z).toBeGreaterThan((ROOMS.stash.j1 + 1) * CELL)
    // Nothing more once he is off the train, and none twice.
    const after = thumpsIn(sim, plan, 3, () => { h.z = Math.max(h.z - 0.5, (ROOMS.stash.j0 + 2) * CELL); h.pz = h.z })
    expect(after).toEqual([])
  })

  it('six bays, one per stretch, in the wall\'s margin clear of the rails, west and east in turn; their cells are walked round', () => {
    const { sim } = scene()
    expect(LOOT_BAYS).toHaveLength(SEGMENTS)
    LOOT_BAYS.forEach((b, k) => {
      expect(b.z).toBeCloseTo(stretchZ(k), 5)
      expect(b.side).toBe(k % 2 ? 1 : -1)
      // The bay's far edge stays a metre and more from the outer lane's rail.
      const outer = LANE_X + (b.side < 0 ? LANE_OFFS[0] : LANE_OFFS[2]) - b.side * 0.58
      expect(Math.abs(outer - (b.x - b.side * 0.85 + b.side * 1.7))).toBeGreaterThan(0.9)
      expect(b.x).toBeGreaterThan(ROOMS.cart.i0 * CELL)
      expect(b.x).toBeLessThan((ROOMS.cart.i1 + 1) * CELL)
      expect(isSolidAt(sim.grid, b.x, b.z)).toBe(true)
      // The lanes themselves stay open.
      for (const off of LANE_OFFS) expect(isSolidAt(sim.grid, LANE_X + off, b.z)).toBe(false)
    })
    // The last bay, nearest the stash, is the caravan from the road above.
    expect(LOOT_BAYS[LOOT_BAYS.length - 1]!.kind).toBe('guards')
  })
})

describe('the bandits\' chalk by the braziers, and the purses in the loot bays (Undercroft, #254)', () => {
  const scene = () => {
    const plan = generateUndercroft(3)
    const sim = new Sim({ seed: 3, w: plan.w, h: plan.h, level: 4, difficulty: 1, mode: 'zone', zone: 'hollows' })
    applyPlan(sim, plan)
    createHero(sim, { build: { level: 4, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 0 })
    armUndercroft(sim)
    sim.hero.unit.s.maxHp = sim.hero.unit.hp = 1000
    return { sim, plan }
  }
  const DT = 1 / 30
  const CHALK = ['dlg.bark.trainerPyro.tally.1', 'dlg.bark.sbMasterSoulwarden.trapdoor.1', 'dlg.bark.sbMasterIronmonk.hoard.1', 'dlg.bark.trainerAegis.fear.1', 'dlg.bark.trainerPyro.crown.1']
  const run = (sim: Sim, plan: ReturnType<typeof generateUndercroft>, s: number, each?: () => void): Array<{ t: string; [k: string]: unknown }> => {
    const got: Array<{ t: string; [k: string]: unknown }> = []
    for (let t = 0; t < s; t += DT) {
      each?.()
      stepSim(sim, plan, DT)
      got.push(...(sim.events as never[]))
      sim.events.length = 0
    }
    return got
  }

  it('walking up the corridor at a stroll, each brazier\'s picture is read once, in order, by its teacher', () => {
    const { sim, plan } = scene()
    const h = sim.hero.unit
    const cx = ((ROOMS.corridor.i0 + ROOMS.corridor.i1 + 1) / 2) * CELL
    run(sim, plan, 1.5)
    const ev = run(sim, plan, 30, () => { h.x = h.px = cx; h.z = Math.max(h.z - 3.2 * DT, TRAIN_Z + 6); h.pz = h.z })
    const read = ev.filter(e => e.t === 'bark' && CHALK.includes(e.key as string)).map(e => e.key)
    expect(read).toEqual(CHALK)
    // Never twice, however long he stays.
    expect(run(sim, plan, 10).filter(e => e.t === 'bark' && CHALK.includes(e.key as string))).toEqual([])
  })

  it('a picture he has run past is not read late in another room', () => {
    const { sim, plan } = scene()
    const h = sim.hero.unit
    run(sim, plan, 1.5)
    const b = sim.under!.braziers[0]!
    h.x = h.px = b.x
    h.z = h.pz = b.z
    run(sim, plan, 0.2)
    // On to the station at once and onto the train.
    sim.under!.phase = 'cart'
    const ev = run(sim, plan, 9)
    expect(ev.filter(e => e.t === 'bark' && CHALK.includes(e.key as string))).toEqual([])
  })

  it('the purse in a bay beside his lane is grabbed from the cart, the others are not; a walk back takes another; never twice', () => {
    const { sim, plan } = scene()
    const h = sim.hero.unit
    run(sim, plan, 1.5)
    run(sim, plan, 12, () => { h.x = h.px = LANE_X; h.z = Math.max(h.z - 0.5, TRAIN_Z + 6); h.pz = h.z })
    h.x = h.px = LANE_X
    h.z = h.pz = TRAIN_Z + 2
    run(sim, plan, 0.2)
    expect(boardCart(sim)).toBe(true)
    // Ride the west lane the whole way: the west bays (0, 2, 4) pass beside him.
    const gold0 = sim.hero.gold
    sim.under!.cart.want = 0
    const ride = run(sim, plan, 40, () => { sim.under!.cart.want = 0; if (sim.under!.cart.air === 0) cartHop(sim) })
    const took = ride.filter(e => e.t === 'under' && e.id === 'loot').map(e => e.n)
    expect(took).toEqual([0, 2, 4])
    expect(sim.hero.gold - gold0).toBe(3 * bayGold(sim.level))
    expect(sim.under!.bays).toEqual([2, 0, 2, 0, 2, 0])
    // Off the train, a walk back to an east bay's purse.
    expect(sim.under!.cart.on).toBe(false)
    const b = LOOT_BAYS[5]!
    const p = bayPurse(b)
    const back = run(sim, plan, 0.3, () => { h.x = h.px = p.x - b.side * 0.6; h.z = h.pz = p.z })
    expect(back.filter(e => e.t === 'under' && e.id === 'loot').map(e => e.n)).toEqual([5])
    expect(run(sim, plan, 0.5, () => { h.x = h.px = p.x - b.side * 0.6; h.z = h.pz = p.z }).filter(e => e.t === 'under' && e.id === 'loot')).toEqual([])
  })
})
