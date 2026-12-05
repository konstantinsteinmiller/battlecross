import { describe, expect, it } from 'vitest'
import { generateZone } from '@/game/sim/zoneGen'
import { ZONES } from '@/game/data/zones'
import { CELL, SOLID_LOW, hasLineOfSight, isSolidAt } from '@/game/sim/grid'
import { SIDE_GROUP, Sim } from '@/game/sim/world'
import { applyPlan, populateZone } from '@/game/sim/director'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { botThink, referenceBuild, setupRun } from '@/game/sim/bot'
import { spawnEnemy, spawnMinion } from '@/game/sim/spawn'
import { REBEL_KIND } from '@/game/sim/rebelHurt'
import {
  CATCH_UP_BACK, CRATE_AT, CRATE_SLOW, RIDE_R, WRECK_HURT, boardRide, canJump, canRide, jumpRide, railPoint, rideStation, riding, settleRide
} from '@/game/sim/hollowsRide'
import type { SimEvent } from '@/game/sim/types'
import { nextObjective } from '@/game/sim/route'
import { coach, hintPath } from '@/game/coach'

/**
 * #playtest-weakspots: past the Hollows' last camp a cart waits at the foot of a long tunnel. The hero climbs in, rolls up to the King's
 * hall and climbs out a short walk below it; the freed gnomes do not ride, they fall behind and come back in from below. The cart runs
 * both ways; two flights of bats a run; on the first run up a dynamite crate stands on the rails three quarters of the way: jumped, or
 * the cart burns and he is thrown clear and walks the rest.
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
    // A goblin awake close by, in plain sight (one behind a wall does not count, round 2 #7): no ride until it is dealt with.
    const spot = [[4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, 3], [3, -3], [-3, -3]].map(([dx, dz]) => ({ x: at.x + dx!, z: at.z + dz! }))
      .find(p => !isSolidAt(sim.grid, p.x, p.z) && hasLineOfSight(sim.grid, at.x, at.z, p.x, p.z))!
    expect(spot).toBeTruthy()
    const g = spawnEnemy(sim, 'goblin', spot.x, spot.z)!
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
    for (; t < 40 && !(r.stage === 'wait' && r.end === 1); t += STEP) {
      if (canJump(sim) && r.warn === 'jump') jumpRide(sim)
      stepSim(sim, plan, STEP)
      maxLift = Math.max(maxLift, sim.hero.unit.stunt?.lift ?? 0)
      // He neither fights nor is ordered about on the way.
      if (riding(sim)) expect(sim.hero.unit.noFight).toBe(true)
    }
    expect(r.stage).toBe('wait')
    expect(r.end).toBe(1)
    expect(r.crate!.state).toBe('cleared')
    // A real ride now (four times the old tunnel): over ten seconds up the rails, not half a minute.
    expect(t).toBeGreaterThan(10)
    expect(t).toBeLessThan(20)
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
    expect(r.stage).toBe('wait')
    expect(r.end).toBe(1)
    expect(Math.hypot(sim.hero.unit.x - r.out.x, sim.hero.unit.z - r.out.z)).toBeLessThan(0.01)
    expect(sim.hero.unit.noFight).toBeFalsy()
  })
})

/** Ride from where the cart waits to the other end, jumping the crate (or not); the events of the way. */
const rideOnce = (sim: Sim, plan: ReturnType<typeof scene>['plan'], jump: boolean): SimEvent[] => {
  const r = sim.ride!
  const p = railPoint(r.path, r.end === 1 ? r.len : 0, { x: 0, z: 0, yaw: 0 })
  put(sim, p.x + 1.7, p.z)
  run(sim, plan, 0.1)
  expect(boardRide(sim)).toBe(true)
  const seen: SimEvent[] = []
  for (let t = 0; t < 40 && riding(sim); t += STEP) {
    if (jump && canJump(sim) && r.warn === 'jump') jumpRide(sim)
    stepSim(sim, plan, STEP)
    seen.push(...sim.events)
    sim.events.length = 0
  }
  return seen
}

describe('the cart run both ways, the bats and the dynamite crate', () => {
  it('two flights of bats on every run, up and down', () => {
    const { sim, plan } = scene()
    const up = rideOnce(sim, plan, true)
    expect(up.filter(e => e.t === 'ride' && e.id === 'bats').length).toBe(2)
    const down = rideOnce(sim, plan, true)
    expect(down.filter(e => e.t === 'ride' && e.id === 'bats').length).toBe(2)
  })

  it('takes him back down from the top, and up again: both ways, as often as he likes; the crate only once', () => {
    const { sim, plan } = scene()
    const r = sim.ride!
    rideOnce(sim, plan, true)
    expect(r.end).toBe(1)
    // From the top, back down to the foot: he climbs out beside the station.
    const down = rideOnce(sim, plan, false)
    expect(r.stage).toBe('wait')
    expect(r.end).toBe(0)
    expect(Math.hypot(sim.hero.unit.x - r.foot.x, sim.hero.unit.z - r.foot.z)).toBeLessThan(0.3)
    expect(down.some(e => e.t === 'ride' && (e.id === 'warn' || e.id === 'blow'))).toBe(false)
    // The chevrons no longer lead to the cart (the run up is made), and the cart still goes: up again, no crate.
    expect(rideStation(sim)).toBeNull()
    const again = rideOnce(sim, plan, false)
    expect(r.end).toBe(1)
    expect(again.some(e => e.t === 'ride' && e.id === 'blow')).toBe(false)
    expect(r.runs).toBe(3)
  })

  it('the crate: a warning, then half speed while it is in sight, 2.5 to 3 real seconds to it; jumped, the cart flies over it', () => {
    const { sim, plan } = scene()
    const r = sim.ride!
    expect(r.crate!.s).toBeCloseTo(r.len * CRATE_AT, 3)
    let slowSim = 0
    let warned = false
    let leapt = false
    let pressedAt = -1
    const p = railPoint(r.path, 0, { x: 0, z: 0, yaw: 0 })
    put(sim, p.x + 1.7, p.z)
    run(sim, plan, 0.1)
    boardRide(sim)
    for (let t = 0; t < 40 && riding(sim); t += STEP) {
      if (r.warn === 'ahead') warned = true
      // Pressed as soon as it may be: the jump waits for the crate (the full window counts).
      if (canJump(sim) && pressedAt < 0) { pressedAt = slowSim; jumpRide(sim) }
      if (r.slow) slowSim += STEP
      stepSim(sim, plan, STEP)
      for (const e of sim.events) if (e.t === 'ride' && e.id === 'leap') leapt = true
      sim.events.length = 0
    }
    expect(warned).toBe(true)
    expect(leapt).toBe(true)
    expect(r.crate!.state).toBe('cleared')
    expect(r.end).toBe(1)
    // The slow stretch, in real seconds (the world runs at half speed): about 2.5 to 3, with the leap's own flight over it.
    const real = slowSim / CRATE_SLOW
    expect(real).toBeGreaterThan(2.5)
    expect(real).toBeLessThan(4)
    expect(r.slow).toBe(false)
  })

  it('not jumped: the cart hits it three quarters up, burns there, he is thrown clear (a tenth of his health) and walks on', () => {
    const { sim, plan } = scene()
    const r = sim.ride!
    const h = sim.hero.unit
    const hp0 = h.hp
    const ev = rideOnce(sim, plan, false)
    expect(ev.some(e => e.t === 'ride' && e.id === 'blow')).toBe(true)
    expect(r.crate!.state).toBe('blown')
    expect(r.stage).toBe('done')
    // Real seconds from the crate coming into sight to the blast: the window to jump.
    expect(r.s).toBeGreaterThan(r.len * CRATE_AT - 2)
    expect(r.s).toBeLessThan(r.len * CRATE_AT)
    // The blast's own hit: a tenth of his health exactly (he heals a little after, as always).
    const hit = ev.find(e => e.t === 'hit' && e.tgt === h.id && e.src === 0 && e.type === 'true' && e.heavy)
    expect(hit && hit.t === 'hit' ? hit.amount : 0).toBe(Math.round(h.s.maxHp * WRECK_HURT))
    expect(hp0 - h.hp).toBeGreaterThan(h.s.maxHp * WRECK_HURT * 0.8)
    expect(h.noFight).toBeFalsy()
    expect(h.stunt).toBeUndefined()
    expect(riding(sim)).toBe(false)
    // He stands beside the rails, ahead of the wreck, and the burnt cart is in the way where it stands; it takes no one again.
    const w = railPoint(r.path, r.s, { x: 0, z: 0, yaw: 0 })
    expect(Math.hypot(h.x - w.x, h.z - w.z)).toBeLessThan(5)
    expect(lowAt(sim, w.x, w.z)).toBe(true)
    put(sim, w.x + 1.7, w.z)
    run(sim, plan, 0.2)
    expect(canRide(sim)).toBe(false)
  })

  it('the blast never kills: at a sliver of health he is left at one', () => {
    const { sim, plan } = scene()
    sim.hero.unit.hp = 3
    rideOnce(sim, plan, false)
    expect(sim.hero.unit.alive).toBe(true)
    expect(sim.hero.unit.hp).toBeGreaterThanOrEqual(1)
  })

  it('the time it takes from sight to the crate is 2.5 to 3 real seconds at half speed', () => {
    const { sim, plan } = scene()
    const r = sim.ride!
    let slowSim = 0
    const p = railPoint(r.path, 0, { x: 0, z: 0, yaw: 0 })
    put(sim, p.x + 1.7, p.z)
    run(sim, plan, 0.1)
    boardRide(sim)
    for (let t = 0; t < 40 && (r.stage === 'board' || r.stage === 'ride'); t += STEP) {
      if (r.slow) slowSim += STEP
      stepSim(sim, plan, STEP)
    }
    expect(r.stage).toBe('wreck')
    const real = slowSim / CRATE_SLOW
    expect(real).toBeGreaterThanOrEqual(2.5)
    expect(real).toBeLessThanOrEqual(3)
  })

  it('a save from before the way back (one run up, then the stop) reads as the cart waiting at the top, no crate', () => {
    const { sim } = scene()
    const r = sim.ride! as unknown as Record<string, unknown>
    for (const k of ['end', 'dir', 'runs', 'crate', 'warn', 'slow', 'air', 'bats', 'land', 'foot']) delete r[k]
    r.stage = 'done'
    settleRide(sim)
    const s = sim.ride!
    expect(s.stage).toBe('wait')
    expect(s.end).toBe(1)
    expect(s.crate).toBeNull()
    expect(rideStation(sim)).toBeNull()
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
    // Every camp beaten but the King's: the side pockets' mini-bosses next (owner), one by one, never the King while one stands.
    for (const g of sim.groups) if (!g.finale) g.cleared = true
    for (const b of sim.branches) {
      if (b.kind !== 'boss') continue
      const sg = sim.sideGroups[b.group - SIDE_GROUP]!
      const o1 = nextObjective(sim)
      expect(o1.cart).toBeUndefined()
      expect(o1.kind).toBe('boss')
      expect(sim.sideGroups.some(q => q.id === o1.group && !q.cleared && q.boss)).toBe(true)
      sg.cleared = true
    }
    for (const q of sim.sideGroups) if (q.boss) q.cleared = true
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
    run(sim, plan, 40, () => !riding(sim))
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
    // It jumped the crate (a player's reaction once it is in sight) and rode to the top.
    expect(sim.ride!.crate!.state).toBe('cleared')
    expect(sim.ride!.end).toBe(1)
    expect(sim.ended).toBe('victory')
  }, 120_000)
})
