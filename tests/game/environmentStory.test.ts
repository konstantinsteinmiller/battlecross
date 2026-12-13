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

describe('nothing digs under the first level\'s road any more (owner, 2026-12-12)', () => {
  it('no mound, no burst, no ground that gives, on every seed', () => {
    for (const seed of SEEDS) {
      const p = plan(seed)
      expect((p.dressing ?? []).filter(d => d.kind === 'digMound' || d.kind === 'digBurst'), `seed ${seed}`).toEqual([])
      expect(p.dig, `seed ${seed}`).toBeUndefined()
    }
    const sim = start(5)
    expect(sim.dig).toBeNull()
    expect(stepDig(sim)).toBe(false)
  })

  it('nor anywhere else (the pieces themselves are still walked over where a place lays them)', () => {
    expect(generateZone(ZONES.plains, 3, { tutorial: true, openingPack: 2 }).dig).toBeUndefined()
    expect(generateZone(ZONES.plains, 3).dig).toBeUndefined()
    expect((generateZone(ZONES.plains, 3).dressing ?? []).some(d => d.kind === 'digMound')).toBe(false)
    expect(DRESS_FOOT.digMound).toEqual([0, 0])
    expect(DRESS_ROLE.digBurst).toBe('walk')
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
  const CHALK = ['dlg.bark.trainerPyro.tally.1', 'dlg.bark.sbMasterBeastcaller.trapdoor.1', 'dlg.bark.sbMasterIronmonk.hoard.1', 'dlg.bark.trainerAegis.fear.1', 'dlg.bark.trainerPyro.crown.1']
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
