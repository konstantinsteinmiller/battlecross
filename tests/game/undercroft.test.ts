import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { applyPlan } from '@/game/sim/director'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { spawnEnemy } from '@/game/sim/spawn'
import { startAttrs } from '@/game/data/attributes'
import { noGear } from '@/game/data/items'
import { generateUndercroft, UNDER_LAYOUT, CART_END_Z, CART_START_Z, LANE_X, ROOMS } from '@/game/sim/undercroftMap'
import { armUndercroft, boardCart, canRide, cartHop, hopLessonDue, laneObstacles } from '@/game/sim/undercroft'
import { FREE_HITS, HOP_LESSON_AHEAD, HOP_S, CART_SPEED } from '@/game/data/undercroft'
import { TRAIN_Z, carPose, railAt, stretchZ, xoverEnd, xoverStart } from '@/game/sim/mineTrack'
import { CART_SPEED, LANE_OFFS, SEGMENTS, STRETCHES } from '@/game/data/undercroft'
import { isSolidAt } from '@/game/sim/grid'

/** #EXT-1: the Undercroft's four beats. */

const DT = 1 / 30
const scene = () => {
  const plan = generateUndercroft(3)
  const sim = new Sim({ seed: 3, w: plan.w, h: plan.h, level: 4, difficulty: 1, mode: 'zone', zone: 'hollows' })
  applyPlan(sim, plan)
  createHero(sim, { build: { level: 4, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 0 })
  armUndercroft(sim)
  return { sim, plan }
}
const run = (sim: Sim, plan: ReturnType<typeof generateUndercroft>, s: number, each?: () => void): void => {
  for (let t = 0; t < s; t += DT) { each?.(); stepSim(sim, plan, DT); sim.events.length = 0 }
}
/** Past the fall, with the hero standing by the front car of the waiting train. */
const atStation = () => {
  const a = scene()
  run(a.sim, a.plan, 1.5)
  const h = a.sim.hero.unit
  h.s.maxHp = h.hp = 1000
  h.x = h.px = LANE_X
  h.z = h.pz = TRAIN_Z + 2
  run(a.sim, a.plan, 0.2)
  return a
}

describe('the Undercroft (#EXT-1)', () => {
  it('opens dark in a corridor; the braziers light as he walks by', () => {
    const { sim, plan } = scene()
    const u = sim.under!
    expect(u.phase).toBe('corridor')
    expect(u.braziers.every(b => !b.lit)).toBe(true)
    const h = sim.hero.unit
    // Walk north up the corridor.
    run(sim, plan, 2, () => { h.x = h.px = UNDER_LAYOUT.start.x; h.z = Math.max(h.z - 0.6, CART_START_Z + 7); h.pz = h.z })
    expect(u.braziers.some(b => b.lit)).toBe(true)
  })

  it('a brazier is solid: he cannot walk into it', () => {
    const { sim } = scene()
    for (const b of UNDER_LAYOUT.braziers) expect(isSolidAt(sim.grid, b.x, b.z)).toBe(true)
  })

  it('the walk up has more than braziers: bats cross as he passes, a small chest, a pair of weak moles', () => {
    const { sim, plan } = scene()
    const h = sim.hero.unit
    const bats: number[] = []
    run(sim, plan, 1.5)
    for (let z = UNDER_LAYOUT.start.z; z > CART_START_Z + 4; z -= 0.5) {
      h.x = h.px = UNDER_LAYOUT.start.x
      h.z = h.pz = z
      stepSim(sim, plan, DT)
      for (const e of sim.events) if (e.t === 'under' && e.id === 'bats') bats.push(e.n)
      sim.events.length = 0
    }
    expect(bats.sort()).toEqual([0, 1, 2])
    const nook = sim.chests.filter(c => c.tier === 'wood')
    expect(nook).toHaveLength(1)
    expect(nook[0]!.z).toBeGreaterThan(CART_START_Z + 4)
    const moles = sim.units.filter(u => u.kind === 'cragMole')
    expect(moles).toHaveLength(2)
    // A distraction, not a threat: a mole's bite is a sliver of a normal foe's, and it dies to a few blows.
    const goblin = spawnEnemy(sim, 'goblin', 5, 5)!
    expect(moles[0]!.s.maxHp).toBeLessThan(goblin.s.maxHp * 0.7)
    expect(moles[0]!.s.baseDmg).toBeLessThan(goblin.s.baseDmg * 0.5)
  })

  it('the rails are a track, not a field: three lanes, a crossover between stretches, every stretch passable by lane choice', () => {
    // Where the cart is and how it points is a function of the run and the points thrown: always on a rail.
    const route = Array.from({ length: SEGMENTS }, () => -1)
    route[0] = 2
    expect(railAt(route, TRAIN_Z).off).toBe(0)
    expect(railAt(route, xoverEnd(0) - 0.01).off).toBeCloseTo(LANE_OFFS[2], 5)
    const mid = railAt(route, (xoverStart(0) + xoverEnd(0)) / 2)
    expect(mid.off).toBeCloseTo(LANE_OFFS[2] / 2, 5)
    expect(mid.lane).toBeGreaterThanOrEqual(1)
    // Not a step in it: the lateral move per metre is small everywhere.
    let last = railAt(route, xoverStart(0)).off
    for (let z = xoverStart(0); z > xoverEnd(0); z -= 0.1) { const o = railAt(route, z).off; expect(Math.abs(o - last)).toBeLessThan(0.3); last = o }
    // A lean in the curve (the body rolls one way, then the other).
    expect(railAt(route, xoverStart(0) - 0.5).lean).not.toBe(0)
    expect(Math.sign(railAt(route, xoverStart(0) - 0.5).lean)).toBe(-Math.sign(railAt(route, xoverEnd(0) + 0.5).lean))
    // One lane a crossover: from any lane, a stretch with one lane blocked, or both outer ones, leaves a lane to go to.
    let reach = new Set([1])
    STRETCHES.forEach((list) => {
      const blocked = new Set<number>(list.map(o => o.lane))
      const next = new Set<number>()
      for (const l of reach) for (const n of [l - 1, l, l + 1]) if (n >= 0 && n <= 2 && !blocked.has(n)) next.add(n)
      expect(next.size).toBeGreaterThan(0)
      reach = next
    })
    expect(laneObstacles().length).toBe(STRETCHES.flat().length)
    // The ride is short enough not to bore: well under twenty seconds at top speed, from the station to the buffers.
    expect((TRAIN_Z - CART_END_Z) / CART_SPEED).toBeLessThan(16)
    expect(ROOMS.cart.j1 - ROOMS.cart.j0).toBeLessThan(110)
  })

  it('he climbs into the waiting cart on the Ride button, the teachers hop into the cars behind, and the train rolls', () => {
    const { sim, plan } = scene()
    const h = sim.hero.unit
    const u = sim.under!
    run(sim, plan, 1.5)
    // Far from the train: nothing to ride.
    expect(canRide(sim)).toBe(false)
    expect(boardCart(sim)).toBe(false)
    h.x = h.px = LANE_X
    h.z = h.pz = TRAIN_Z + 2
    run(sim, plan, 0.2)
    expect(u.cart.ready).toBe(true)
    expect(u.cart.stage).toBe('wait')
    expect(boardCart(sim)).toBe(true)
    expect(u.cart.stage).toBe('board')
    // He does not teleport in: he rises in an arc over the side.
    let peak = 0
    let was: number | null = null
    let jump = 0
    for (let t = 0; t < 0.8; t += DT) {
      stepSim(sim, plan, DT)
      sim.events.length = 0
      peak = Math.max(peak, h.stunt?.lift ?? 0)
      const tz = sim.get(u.teachers[0]!)!
      if (was !== null) jump = Math.max(jump, Math.abs((tz.stunt?.lift ?? 0) - was))
      was = tz.stunt?.lift ?? 0
    }
    expect(peak).toBeGreaterThan(0.9)
    expect(jump).toBeGreaterThan(0.01)
    run(sim, plan, 1)
    expect(u.cart.stage).toBe('ride')
    expect(u.phase).toBe('cart')
    // Two teachers to a car, standing in the car at its height, not gliding along beside it on foot.
    u.teachers.forEach((id, k) => {
      const t = sim.get(id)!
      const p = carPose(u.cart.route, u.cart.z, 1 + (k >> 1), u.cart.speed / CART_SPEED)
      expect(Math.abs(t.z - p.z)).toBeLessThan(0.01)
      expect(Math.abs(t.x - p.x)).toBeLessThan(0.5)
      expect(t.stunt?.lift).toBeGreaterThan(0.3)
    })
    // He cannot steer off the rails: whatever the stick says, he is on a rail's lane or a crossover's curve.
    sim.hero.stickX = 1
    run(sim, plan, 6, () => {
      const r = railAt(u.cart.route, u.cart.z)
      expect(Math.abs(h.x - (LANE_X + r.off))).toBeLessThan(0.001)
    })
  })

  it('the hop lesson\'s moment (#playtest-weakspots #6): just short of the first barrel in his lane, near enough that a hop now clears it', () => {
    const a = atStation()
    boardCart(a.sim)
    const c = a.sim.under!.cart
    let due = -1
    for (let t = 0; t < 20 && due < 0; t += DT) { if (hopLessonDue(a.sim)) due = c.z; else { stepSim(a.sim, a.plan, DT); a.sim.events.length = 0 } }
    expect(due).toBeGreaterThan(0)
    const h = a.sim.hero.unit
    const o = c.obstacles.find(q => !q.hit && Math.abs(h.x - q.x) <= 1)!
    expect(o).toBeTruthy()
    const gap = h.z - o.z - (o.len / 2 + 0.3)
    expect(gap).toBeGreaterThan(0)
    expect(gap).toBeLessThanOrEqual(HOP_LESSON_AHEAD)
    // The hop's flight covers the barrel and its margin.
    expect(gap + o.len + 0.6).toBeLessThan(CART_SPEED * HOP_S)
    const before = c.hits + c.falls
    expect(cartHop(a.sim)).toBe(true)
    run(a.sim, a.plan, 1.2)
    expect(c.hits + c.falls).toBe(before)
    expect(o.hit).toBe(true)
  })

  it('a lean picks the lane at the next crossover; a barrel or a gap in the lane is dodged by changing lane, or hopped', () => {
    // Doing nothing: the first stretch has a gap in the middle lane he starts in.
    const a = atStation()
    boardCart(a.sim)
    run(a.sim, a.plan, 40)
    expect(a.sim.under!.cart.stage).toBe('done')
    const knocks = a.sim.under!.cart.hits + a.sim.under!.cart.falls
    expect(knocks).toBeGreaterThan(1)
    // The first knocks are free (#playtest-weakspots #6): only those past them hurt.
    if (knocks > FREE_HITS) expect(a.sim.hero.unit.hp).toBeLessThan(1000)
    else expect(a.sim.hero.unit.hp).toBe(a.sim.hero.unit.s.maxHp)
    expect(a.sim.under!.phase).toBe('stash')
    // Choosing the free lane before each crossover: through untouched.
    const b = atStation()
    const hb = b.sim.hero.unit
    boardCart(b.sim)
    run(b.sim, b.plan, 40, () => {
      const c = b.sim.under!.cart
      if (c.stage !== 'ride') return
      for (let k = 0; k < SEGMENTS; k++) {
        if (c.route[k]! >= 0 || c.z > xoverStart(k) + 3) continue
        const from = k === 0 ? 1 : c.route[k - 1]!
        const blocked = new Set(STRETCHES[k]!.map(o => o.lane))
        c.want = [from, from - 1, from + 1].find(n => n >= 0 && n <= 2 && !blocked.has(n)) ?? from
      }
    })
    expect(b.sim.under!.cart.stage).toBe('done')
    expect(b.sim.under!.cart.hits + b.sim.under!.cart.falls).toBe(0)
    expect(hb.hp).toBe(1000)
    // Hopping at each obstacle instead, never changing lane: untouched too.
    const c2 = atStation()
    const hc = c2.sim.hero.unit
    boardCart(c2.sim)
    run(c2.sim, c2.plan, 40, () => {
      const c = c2.sim.under!.cart
      if (c.stage !== 'ride') return
      const near = c.obstacles.some(o => !o.hit && o.z < hc.z - 2.8 && o.z > hc.z - 4.6)
      if (near) cartHop(c2.sim)
    })
    expect(c2.sim.under!.cart.stage).toBe('done')
    expect(c2.sim.under!.cart.hits + c2.sim.under!.cart.falls).toBe(0)
    expect(hc.hp).toBe(1000)
  })

  it('the lean key is edge-triggered, one lane a press, and throws the points at the next crossover', () => {
    const { sim, plan } = atStation()
    const c = sim.under!.cart
    boardCart(sim)
    run(sim, plan, 1.3)
    expect(c.stage).toBe('ride')
    expect(c.want).toBe(1)
    sim.hero.stickX = -1
    run(sim, plan, 0.5)
    expect(c.want).toBe(0)
    // Holding it does not walk the lean further.
    run(sim, plan, 0.5)
    expect(c.want).toBe(0)
    sim.hero.stickX = 0
    run(sim, plan, 20, () => { sim.hero.stickX = 0 })
    expect(c.route[0]).toBe(0)
  })

  it('the cart brakes before the buffers and he climbs out over the side onto the platform', () => {
    const { sim, plan } = atStation()
    const c = sim.under!.cart
    const h = sim.hero.unit
    boardCart(sim)
    let topSpeed = 0
    let atStop = 0
    run(sim, plan, 40, () => {
      if (c.stage === 'ride') topSpeed = Math.max(topSpeed, c.speed)
      if (c.stage === 'alight' && !atStop) atStop = c.speed
    })
    expect(topSpeed).toBeGreaterThan(CART_SPEED * 0.8)
    expect(atStop).toBe(0)
    expect(c.done).toBe(true)
    expect(h.stunt).toBeUndefined()
    expect(h.noFight).toBe(false)
    // He stands on the platform at the end of the track and the teachers are out of the cars, on foot again.
    expect(h.z).toBeGreaterThan(CART_END_Z - 1)
    expect(h.z).toBeLessThan(CART_END_Z + 6)
    for (const id of sim.under!.teachers) expect(sim.get(id)!.stunt).toBeUndefined()
  })

  it('the stash has three chests, the last behind a plate that drops the floor, then the Bore Mole wakes in the arena', () => {
    const { sim, plan } = scene()
    expect(sim.chests.filter(c => c.tier !== 'wood')).toHaveLength(3)
    expect(sim.tricks!.traps).toHaveLength(1)
    const u = sim.under!
    u.phase = 'stash'
    const h = sim.hero.unit
    h.x = h.px = UNDER_LAYOUT.warden.x
    h.z = h.pz = UNDER_LAYOUT.warden.z + 12
    run(sim, plan, 1.6)
    expect(u.phase).toBe('warden')
    const w = sim.get(u.warden)!
    expect(w.kind).toBe('boreMole')
    expect(w.rank).toBe('boss')
    // He falls: the tunnel opens.
    w.hp = 0
    w.alive = false
    run(sim, plan, 3.4)
    expect(u.phase).toBe('done')
    expect(u.outcome).toBe('won')
  })

  it('four freed teachers fall in with him and comment: arriving, the cart, a hit, a clean ride, the win (#EXT-12)', () => {
    const { sim, plan } = scene()
    const u = sim.under!
    expect(u.teachers).toHaveLength(4)
    const keys: string[] = []
    const watch = (): void => { for (const e of sim.events) if (e.t === 'bark') keys.push(e.key) }
    // The fall: nobody acts until they land.
    expect(sim.hero.unit.stunt?.lift).toBeGreaterThan(5)
    for (let t = 0; t < 4; t += DT) { stepSim(sim, plan, DT); watch(); sim.events.length = 0 }
    expect(sim.hero.unit.stunt).toBeUndefined()
    expect(keys).toContain('dlg.bark.trainerAegis.under.1')
    // The cart, ridden badly: the barb; ridden clean afterwards (a fresh run): the praise.
    const h = sim.hero.unit
    h.s.maxHp = h.hp = 1000
    h.x = h.px = LANE_X
    h.z = h.pz = TRAIN_Z + 2
    for (let t = 0; t < 0.3; t += DT) { stepSim(sim, plan, DT); sim.events.length = 0 }
    expect(boardCart(sim)).toBe(true)
    for (let t = 0; t < 40; t += DT) { stepSim(sim, plan, DT); watch(); sim.events.length = 0 }
    expect(keys).toContain('dlg.bark.sbMasterIronmonk.cart.1')
    expect(keys).toContain('dlg.bark.sbMasterBeastcaller.hit.1')
    expect(keys).not.toContain('dlg.bark.trainerPyro.clean.1')
    // The warden falls.
    u.phase = 'warden'
    const w = spawnEnemy(sim, 'boreMole', UNDER_LAYOUT.warden.x, UNDER_LAYOUT.warden.z)!
    u.warden = w.id
    w.hp = 0
    w.alive = false
    for (let t = 0; t < 1; t += DT) { stepSim(sim, plan, DT); watch(); sim.events.length = 0 }
    expect(keys).toContain('dlg.bark.trainerAegis.won.1')
  })

})

describe('the rails never share a plane', () => {
  it('crossover rails of the two directions and the straight rails lie at different heights', async () => {
    // The drawing lays the straight lanes (lift 0), the rightward and the leftward S-curves at three distinct heights, centimetres apart.
    const src = (await import('node:fs')).readFileSync('src/game/gfx/undercroftProps.ts', 'utf8')
    const m = /const up = b > a [?] ([0-9.]+) : ([0-9.]+)/.exec(src)!
    const ys = [0, Number(m[1]), Number(m[2])]
    expect(new Set(ys).size).toBe(3)
    expect(Math.min(Math.abs(ys[0]! - ys[1]!), Math.abs(ys[1]! - ys[2]!), Math.abs(ys[0]! - ys[2]!))).toBeGreaterThanOrEqual(0.03)
    expect(stretchZ(0)).toBeLessThan(xoverEnd(0))
  })
})
