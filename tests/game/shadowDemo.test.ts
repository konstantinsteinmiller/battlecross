import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { applyPlan, populateZone } from '@/game/sim/director'
import { stepSim } from '@/game/sim/step'
import { generateZone, type ZonePlan } from '@/game/sim/zoneGen'
import { isSolidAt } from '@/game/sim/grid'
import { outOfReach } from '@/game/sim/world'
import { dealDamage } from '@/game/sim/combat'
import { ZONES } from '@/game/data/zones'
import { noGear } from '@/game/data/items'
import { startAttrs } from '@/game/data/attributes'
import { armMentor, mentorBeat, mentorUnit, stepMentor } from '@/game/coach/mentor'
import { isDummy } from '@/game/coach/dummy'
import { adoptDemoDummy, demoDummy, demoPhase, spawnDemoDummy, stepShadowDemo } from '@/game/coach/shadowDemo'

/**
 * #245: Nettle shows her shadowstep on a training dummy by the puzzle's stone. #271: it stands a little up and to the right of the
 * stone, the player may hit it from the start (and knocks it apart for coins, as the first one), and she comes in at once.
 */

const SEEDS = [...Array.from({ length: 24 }, (_, k) => k + 1), 1234, 99991]
const DT = 1 / 30

const visit = (seed = 7): { sim: Sim; plan: ZonePlan } => {
  const plan = generateZone(ZONES.plains, seed, { tutorial: true, openingPack: 5 })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, { build: { level: 1, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: ['shieldSlam'], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  armMentor(sim)
  spawnDemoDummy(sim, plan)
  return { sim, plan }
}
/** One step as the scene runs it. */
const tick = (sim: Sim, plan: ZonePlan): void => {
  stepSim(sim, plan, DT)
  stepMentor(sim, DT)
  stepShadowDemo(sim, DT)
}
describe('the shadowstep dummy: where it stands', () => {
  it('a little up and to the right of the puzzle stone, on open ground clear of the plates, the chests and her place, in every layout', () => {
    let byStone = 0
    for (const seed of SEEDS) {
      const { sim, plan } = visit(seed)
      const d = demoDummy(sim)!
      expect(d, `#${seed}`).toBeTruthy()
      expect(isDummy(d)).toBe(true)
      // Where the rune stone stood (#273: the puzzle is gone, its place kept).
      const hint = plan.stoneSpot!
      // Up (toward the top of the screen) and to the right, a few steps off: where the eye goes from the stone.
      if (d.x > hint.x + 1.2 && d.z < hint.z - 1.2 && Math.hypot(d.x - hint.x, d.z - hint.z) < 6.2) byStone++
      const g = sim.groups[0]!
      expect(Math.hypot(d.x - g.x, d.z - g.z), `#${seed} off her place`).toBeGreaterThan(2.1)
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) expect(isSolidAt(sim.grid, d.x + dx * 0.9, d.z + dz * 0.9), `#${seed} open`).toBe(false)
      for (const p of plan.plates) expect(Math.hypot(p.x - d.x, p.z - d.z), `#${seed} plate`).toBeGreaterThan(1.9)
      for (const c of plan.chests) expect(Math.hypot(c.x - d.x, c.z - d.z), `#${seed} chest`).toBeGreaterThan(2.3)
    }
    // Nearly every layout has the room there (the rest fall back to below the stone).
    expect(byStone).toBeGreaterThanOrEqual(SEEDS.length - 4)
  })

  it('is born on a stream of its own: the fights fall as they did without it', () => {
    const a = visit(11)
    const plan = generateZone(ZONES.plains, 11, { tutorial: true, openingPack: 5 })
    const b = new Sim({ seed: 11, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
    applyPlan(b, plan)
    createHero(b, { build: { level: 1, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: ['shieldSlam'], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
    populateZone(b, plan, 'plains', [])
    armMentor(b)
    for (let i = 0; i < 90; i++) { stepSim(a.sim, a.plan, DT); stepSim(b, plan, DT) }
    expect(a.sim.units.filter(u => u.team === 1 && !isDummy(u)).map(u => [u.x, u.z, u.hp])).toEqual(b.units.filter(u => u.team === 1).map(u => [u.x, u.z, u.hp]))
  })
})

describe('the shadowstep dummy: the player\u2019s to hit from the start (#271)', () => {
  it('can be picked and hurt before she has come, never wakes, and knocked apart pays its coins once, as the first dummy', () => {
    const { sim, plan } = visit()
    // The goblin rush (#277) kept out of it (and its pack standing, as the old pair stood): one of its one-blow goblins felled beside the dummy pays coins of its own.
    for (const u of sim.units) if (u.rush) u.truce = true
    const d = demoDummy(sim)!
    const h = sim.hero.unit
    h.x = h.px = d.x
    h.z = h.pz = d.z + 1.5
    expect(outOfReach(d)).toBe(false)
    expect(dealDamage(sim, h, d, 5, { type: 'physical' })).toBeGreaterThan(0)
    for (let i = 0; i < 30; i++) tick(sim, plan)
    expect(d.awake).toBe(false)
    const gold = sim.hero.gold
    dealDamage(sim, h, d, d.s.maxHp * 2, { type: 'physical' })
    sim.events.length = 0
    for (let i = 0; i < 10; i++) tick(sim, plan)
    expect(d.alive).toBe(false)
    expect(sim.hero.gold).toBeGreaterThan(gold)
    const paid = sim.hero.gold
    for (let i = 0; i < 30; i++) tick(sim, plan)
    expect(sim.hero.gold).toBe(paid)
    expect(demoPhase(sim)).toBe('done')
  })

  it('does not slide when pushed', () => {
    const { sim, plan } = visit()
    const d = demoDummy(sim)!
    const x = d.x
    d.kx = 8
    d.vx = 3
    for (let i = 0; i < 20; i++) tick(sim, plan)
    expect(d.x).toBeCloseTo(x, 5)
  })
})

/** The first pack falls where it stood, the hero beside it: she appears at the top of the screen and starts to walk. */
const falls = (sim: Sim, plan: ZonePlan): void => {
  const g = plan.packs[0]!
  sim.hero.unit.x = sim.hero.unit.px = g.x
  sim.hero.unit.z = sim.hero.unit.pz = g.z + 4
  for (const u of sim.units) if (u.team === 1 && u.group === 0) { u.hp = 0; u.alive = false }
}

describe('the shadowstep dummy: her demonstration', () => {
  it('she steps behind it the moment it is in reach on her way in: no stop, one blow, and she walks on to her place', () => {
    const { sim, plan } = visit(7)
    falls(sim, plan)
    const d = demoDummy(sim)!
    const hits: Array<[number, number]> = []
    const fx: string[] = []
    let struck = -1
    let stoppedBeforeStep = false
    let steps = 0
    for (let i = 0; i < 30 * 30 && demoPhase(sim) !== 'done'; i++) {
      tick(sim, plan)
      const n = mentorUnit(sim)
      for (const e of sim.events) { if (e.t === 'hit') hits.push([e.src, e.tgt]); if (e.t === 'fx') fx.push(e.id) }
      sim.events.length = 0
      if (n && mentorBeat(sim) === 'walk') { steps++; if (steps > 1 && n.anim !== 'walk') stoppedBeforeStep = true }
      if (demoPhase(sim) === 'done') struck = i
    }
    expect(struck, 'it was shown').toBeGreaterThan(0)
    expect(stoppedBeforeStep).toBe(false)
    expect(steps).toBeGreaterThan(5)
    const n = mentorUnit(sim)!
    // Struck once, from close behind, while she was still on the way in.
    expect(hits.filter(([s, t]) => s === n.id && t === d.id)).toHaveLength(1)
    expect(fx.filter(f => f === 'blink').length).toBeGreaterThanOrEqual(2)
    expect(Math.hypot(n.x - d.x, n.z - d.z)).toBeLessThan(2.2)
    expect(mentorBeat(sim)).toBe('walk')
    expect(d.alive).toBe(true)
    expect(d.hp).toBeGreaterThan(d.s.maxHp * 0.5)
    expect(d.hp).toBeLessThan(d.s.maxHp * 0.85)
    expect(outOfReach(d)).toBe(false)
    // She walks on to her place.
    for (let i = 0; i < 30 * 20 && mentorBeat(sim) !== 'stand'; i++) tick(sim, plan)
    expect(mentorBeat(sim)).toBe('stand')
    expect(dealDamage(sim, sim.hero.unit, d, 5, { type: 'physical' })).toBeGreaterThan(0)
  })

  it('waits while the hero is far away, or a fight is on near her, and shows it when he comes', () => {
    const { sim, plan } = visit()
    falls(sim, plan)
    // Far off, back at the start (not on toward the next pack, whose waking would end the lesson).
    for (let i = 0; i < 30 * 30 && mentorBeat(sim) !== 'stand'; i++) {
      sim.hero.unit.x = sim.hero.unit.px = plan.start.x
      sim.hero.unit.z = sim.hero.unit.pz = plan.start.z
      tick(sim, plan)
    }
    const n = mentorUnit(sim)!
    // Far away: nothing, however long.
    expect(demoPhase(sim)).toBe('wait')
    for (let i = 0; i < 30 * 6; i++) tick(sim, plan)
    expect(demoPhase(sim)).toBe('wait')
    // Near, but a foe awake by her: still nothing.
    sim.hero.unit.x = sim.hero.unit.px = n.x
    sim.hero.unit.z = sim.hero.unit.pz = n.z + 3
    // (Not of the next pack: its waking ends the lesson by itself.)
    const foe = sim.units.find(u => u.team === 1 && !isDummy(u) && u.alive && u.group !== 1)
    if (foe) { foe.x = foe.px = n.x + 2; foe.z = foe.pz = n.z; foe.awake = true }
    for (let i = 0; i < 30 * 3; i++) { stepSim(sim, plan, DT); stepMentor(sim, DT); if (foe) { foe.awake = true; foe.x = foe.px = n.x + 2; foe.z = foe.pz = n.z }; stepShadowDemo(sim, DT) }
    if (foe) expect(demoPhase(sim)).toBe('wait')
    // The fight over, he is by: it is shown at once.
    if (foe) { foe.hp = 0; foe.alive = false }
    for (let i = 0; i < 30 * 2; i++) tick(sim, plan)
    expect(demoPhase(sim)).toBe('done')
  })

  it('the hero walking on to the next pack ends the wait, shown or not', () => {
    const { sim, plan } = visit()
    const d = demoDummy(sim)!
    const g1 = sim.groups[1]
    if (g1) g1.awake = true
    tick(sim, plan)
    if (g1) {
      expect(demoPhase(sim)).toBe('done')
      expect(outOfReach(d)).toBe(false)
    }
  })

  it('a saved visit gives the dummy back: untouched, it waits for her again (and can be hit); already struck, it is shown', () => {
    const { sim, plan } = visit()
    const d = demoDummy(sim)!
    expect(adoptDemoDummy(sim)).toBe(true)
    expect(outOfReach(d)).toBe(false)
    expect(demoPhase(sim)).toBe('wait')
    d.hp = d.s.maxHp * 0.6
    expect(adoptDemoDummy(sim)).toBe(true)
    expect(outOfReach(d)).toBe(false)
    expect(demoPhase(sim)).toBe('done')
    tick(sim, plan)
  })
})
