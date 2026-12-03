import { describe, expect, it } from 'vitest'
import { generateZone } from '@/game/sim/zoneGen'
import { ZONES } from '@/game/data/zones'
import { CELL, SOLID_LOW } from '@/game/sim/grid'
import { Sim } from '@/game/sim/world'
import { applyPlan, populateZone } from '@/game/sim/director'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { botThink, referenceBuild, setupRun } from '@/game/sim/bot'
import { spawnEnemy, spawnMinion } from '@/game/sim/spawn'
import { REBEL_KIND } from '@/game/sim/rebelHurt'
import { CATCH_UP_BACK, RIDE_R, boardRide, canRide, railPoint, rideStation, riding, settleRide } from '@/game/sim/hollowsRide'
import { nextObjective } from '@/game/sim/route'
import { coach, hintPath } from '@/game/coach'

/**
 * #playtest-weakspots: past the Hollows' last camp a cart waits at the foot of a tunnel. The hero climbs in, rolls up to the King's
 * hall and climbs out a short walk below it; the freed gnomes do not ride, they fall behind and come back in from below.
 */

const STEP = 1 / 30

const scene = (seed = 3) => {
  const plan = generateZone(ZONES.hollows, seed, { rebels: true })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 5, difficulty: 1, mode: 'zone', zone: 'hollows' })
  applyPlan(sim, plan)
  const ref = referenceBuild({ level: 5, cls: 'aegis' })
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'hollows', [])
  // Every foe asleep and out of the way: the tests are about the cart, not the fights.
  for (const e of sim.units) if (e.team === 1) { e.awake = false; e.x = e.px = 1; e.z = e.pz = 1 }
  return { sim, plan }
}
const run = (sim: Sim, plan: ReturnType<typeof scene>['plan'], s: number, until?: () => boolean): void => {
  for (let t = 0; t < s; t += STEP) {
    stepSim(sim, plan, STEP)
    if (until?.()) return
  }
}
const put = (sim: Sim, x: number, z: number): void => {
  const u = sim.hero.unit
  u.x = u.px = x
  u.z = u.pz = z
}
const lowAt = (sim: Sim, x: number, z: number): boolean => (sim.grid.solid[Math.floor(z / CELL) * sim.grid.w + Math.floor(x / CELL)]! & SOLID_LOW) !== 0
/** Beside the waiting cart, on its open side. */
const byCart = (sim: Sim): { x: number; z: number } => {
  const st = rideStation(sim)!
  return { x: st.x + 1.7, z: st.z }
}

describe('the Hollows cart run', () => {
  it('waits at its station, stands in the way, and offers the ride only beside it with no foe awake near', () => {
    const { sim, plan } = scene()
    const r = sim.ride!
    expect(r.stage).toBe('wait')
    const st = rideStation(sim)!
    expect(lowAt(sim, st.x, st.z)).toBe(true)
    run(sim, plan, 0.1)
    expect(canRide(sim)).toBe(false)
    const at = byCart(sim)
    expect(Math.hypot(at.x - st.x, at.z - st.z)).toBeLessThan(RIDE_R)
    put(sim, at.x, at.z)
    run(sim, plan, 0.1)
    expect(canRide(sim)).toBe(true)
    // A goblin awake close by: no ride until it is dealt with.
    const g = spawnEnemy(sim, 'goblin', at.x + 4, at.z)!
    g.awake = true
    run(sim, plan, STEP)
    expect(canRide(sim)).toBe(false)
    sim.dismiss(g)
    put(sim, at.x, at.z)
    run(sim, plan, STEP)
    expect(canRide(sim)).toBe(true)
  })

  it('rolls him up the tunnel and sets him down short of the King\'s hall; the gnomes come back in from below and catch up', () => {
    const { sim, plan } = scene()
    const r = sim.ride!
    const at = byCart(sim)
    put(sim, at.x, at.z)
    const gnomes = [spawnMinion(sim, REBEL_KIND, at.x + 1, at.z + 1, -1, false)!, spawnMinion(sim, REBEL_KIND, at.x - 0.5, at.z + 1.5, -1, false)!]
    run(sim, plan, 0.1)
    expect(boardRide(sim)).toBe(true)
    expect(riding(sim)).toBe(true)
    // Off the station: the cell it stood on is open now.
    const st = railPoint(r.path, 0, { x: 0, z: 0, yaw: 0 })
    expect(lowAt(sim, st.x, st.z)).toBe(false)
    let t = 0
    let maxLift = 0
    for (; t < 15 && r.stage !== 'done'; t += STEP) {
      stepSim(sim, plan, STEP)
      maxLift = Math.max(maxLift, sim.hero.unit.stunt?.lift ?? 0)
      // He neither fights nor is ordered about on the way.
      if (riding(sim)) expect(sim.hero.unit.noFight).toBe(true)
    }
    expect(r.stage).toBe('done')
    // A breather, not a trek: a few seconds up the rails.
    expect(t).toBeGreaterThan(2)
    expect(t).toBeLessThan(8)
    expect(maxLift).toBeGreaterThan(0.4)
    const h = sim.hero.unit
    expect(Math.hypot(h.x - r.out.x, h.z - r.out.z)).toBeLessThan(0.3)
    expect(h.noFight).toBeFalsy()
    expect(h.stunt).toBeUndefined()
    // The cart stands at the stop now, in the way there.
    const end = railPoint(r.path, r.len, { x: 0, z: 0, yaw: 0 })
    expect(lowAt(sim, end.x, end.z)).toBe(true)
    // The gnomes were left behind; they come in from below the stop (further down the picture), a run's length behind him.
    for (const g of gnomes) {
      expect(g.z, 'below the stop').toBeGreaterThan(r.out.z + 4)
      expect(Math.hypot(g.x - h.x, g.z - h.z)).toBeLessThan(CATCH_UP_BACK + 4)
    }
    run(sim, plan, 6)
    for (const g of gnomes) expect(Math.hypot(g.x - h.x, g.z - h.z), 'caught up').toBeLessThan(5)
  })

  it('a save caught mid-ride puts him down where he climbs out', () => {
    const { sim, plan } = scene()
    const r = sim.ride!
    const at = byCart(sim)
    put(sim, at.x, at.z)
    run(sim, plan, 0.1)
    boardRide(sim)
    run(sim, plan, 2)
    expect(r.stage).toBe('ride')
    settleRide(sim)
    expect(r.stage).toBe('done')
    expect(Math.hypot(sim.hero.unit.x - r.out.x, sim.hero.unit.z - r.out.z)).toBeLessThan(0.01)
    expect(sim.hero.unit.noFight).toBeFalsy()
  })
})

describe('the way to the King (#playtest-weakspots)', () => {
  const host = (sim: Sim) => ({
    sim, setup: { kind: 'zone' as const, tutorial: false },
    project: (x: number, _y: number, z: number, o: { x: number; y: number }) => { o.x = x * 10; o.y = z * 10; return true }
  })
  const end = (w: number[]): { x: number; z: number } => ({ x: w[w.length - 2]!, z: w[w.length - 1]! })

  it('leads to the next camp still standing, then to the cart, then from the stop to the King', () => {
    const { sim, plan } = scene()
    // A camp still standing: the chevrons lead to it, out of a fight.
    const first = sim.groups.find(g => !g.cleared)!
    coach.step(host(sim), STEP)
    expect(hintPath.lead).toBe(true)
    const e0 = end(hintPath.world)
    expect(Math.hypot(e0.x - first.x, e0.z - first.z)).toBeLessThan(10)
    // Every camp beaten but the King's: to the cart.
    for (const g of sim.groups) if (!g.finale) g.cleared = true
    const o = nextObjective(sim)
    expect(o.cart).toBe(true)
    coach.step(host(sim), STEP)
    expect(hintPath.lead).toBe(true)
    const st = rideStation(sim)!
    const e1 = end(hintPath.world)
    expect(Math.hypot(e1.x - st.x, e1.z - st.z)).toBeLessThan(RIDE_R + 1)
    // Beside the cart: no chevrons, the Ride button speaks.
    const at = byCart(sim)
    put(sim, at.x, at.z)
    run(sim, plan, 0.1)
    coach.step(host(sim), STEP)
    expect(hintPath.lead).toBe(false)
    // After the ride: to the King.
    boardRide(sim)
    run(sim, plan, 15, () => sim.ride!.stage === 'done')
    const fin = sim.groups.find(g => g.finale)!
    const o2 = nextObjective(sim)
    expect(o2.cart).toBeFalsy()
    expect(o2.group).toBe(fin.id)
    coach.step(host(sim), STEP)
    if (hintPath.lead) {
      const e2 = end(hintPath.world)
      expect(Math.hypot(e2.x - fin.x, e2.z - fin.z)).toBeLessThan(10)
    }
  })
})

describe('the yardstick bot', () => {
  it('fights its way through the Hollows, rides the cart up to the King, and wins', () => {
    const { sim, plan } = setupRun({ zone: 'hollows', level: 9, cls: 'aegis', geared: true, seed: 3, potions: 8 })
    let rode = false
    for (let t = 0; t < 900 && !sim.ended; t += STEP) {
      botThink(sim)
      stepSim(sim, plan, STEP)
      sim.events.length = 0
      if (sim.ride && riding(sim)) rode = true
    }
    expect(rode).toBe(true)
    expect(sim.ride!.stage).toBe('done')
    expect(sim.ended).toBe('victory')
  }, 120_000)
})
