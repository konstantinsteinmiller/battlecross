import { afterEach, describe, expect, it } from 'vitest'
import { Group } from 'three'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { applyPlan, populateZone } from '@/game/sim/director'
import { stepSim } from '@/game/sim/step'
import { generateZone, type ZonePlan } from '@/game/sim/zoneGen'
import { ZONES, OPENING } from '@/game/data/zones'
import { noGear } from '@/game/data/items'
import { startAttrs } from '@/game/data/attributes'
import { armMentor, mentorBeside, mentorUnit, stepMentor } from '@/game/coach/mentor'
import { CAMP_GIFT_TIP, lesson, profile, skillCost, skillFullCost } from '@/game/state/profile'
import { campCards, campCardsCost } from '@/game/coach/campLesson'
import { FLAP_S, bendDrake, drakePose, drakeSheet } from '@/game/gfx/drakeShadow'
import { SkyDrake, WOLF_BURN_S, burnLeft } from '@/game/gfx/skyDrake'
import type { Vfx } from '@/game/gfx/vfx'

/**
 * The owner's notes of 2026-12-05 on the new first level: the drake is only a shadow passing over when it sets something alight
 * (never a rig, never following the hero), Nettle is seen walking up before her card, and the camp's first lesson is free.
 */

const DT = 1 / 30

describe('the drake: a shadow passing over, nothing more', () => {
  const vfx = { fireJet: () => {}, fireBloom: () => {}, flames: () => {} } as unknown as Vfx
  const shadowOf = (root: Group): Group => root.children[0] as Group

  it('beats its wings from the shoulder outward: the span shortens, the body keeps its width, both sides alike', () => {
    const g = drakeSheet(), p = g.attributes.position!, r = g.attributes.rest!
    // (Over the wings' rows: beside the tail the sheet is empty and moves with it.)
    const ends = (): [number, number] => { let lo = 0, hi = 0; for (let i = 0; i < p.count; i++) if (r.getZ(i) > -1.2) { lo = Math.min(lo, p.getX(i)); hi = Math.max(hi, p.getX(i)) } return [lo, hi] }
    const span = (): number => ends()[1] - ends()[0]
    bendDrake(g, { arm: 0, hand: 0, bank: 0, t: 0 })
    const spread = span()
    const rest = Array.from({ length: p.count }, (_, i) => p.getX(i))
    bendDrake(g, { arm: 1, hand: 1.1, bank: 0, t: 0 })
    expect(span()).toBeLessThan(spread * 0.75)
    expect(span()).toBeGreaterThan(spread * 0.5)
    expect(ends()[1]).toBeCloseTo(-ends()[0], 5)
    for (let i = 0; i < p.count; i++) { expect(Number.isFinite(p.getX(i) + p.getZ(i))).toBe(true); expect(p.getY(i)).toBe(0); if (Math.abs(rest[i]!) > 1.7) expect(Math.sign(p.getX(i))).toBe(Math.sign(rest[i]!)) }
    g.dispose()
  })

  // #288: "the silhouette does not show any movement, especially not in the tail, the legs and most importantly the wings".
  it('moves as a living thing: the wings close and open the outline, the tail whips, the legs kick by turns, and no frame stands still', () => {
    const g = drakeSheet(), p = g.attributes.position!, r = g.attributes.rest!
    const near = (x: number, z: number): number => { let b = 0, d = 1e9; for (let i = 0; i < p.count; i++) { const e = Math.hypot(r.getX(i) - x, r.getZ(i) - z); if (e < d) { d = e; b = i } } return b }
    const tip = near(5.56, 0.26), spade = near(0, -6.2), legR = near(1.08, -2.8), legL = near(-1.08, -2.8), head = near(0, 4.3)
    const spans: number[] = [], tails: number[] = [], legs: number[] = [], heads: number[] = []
    let still = 1e9, was: number[] | null = null
    for (let t = 0; t < FLAP_S * 4; t += 1 / 20) {
      bendDrake(g, drakePose(t))
      const now = Array.from(p.array)
      expect(now.every(Number.isFinite)).toBe(true)
      if (was) still = Math.min(still, now.reduce((m, v, i) => Math.max(m, Math.abs(v - was![i]!)), 0))
      was = now
      spans.push(p.getX(tip)); tails.push(p.getX(spade)); legs.push(p.getZ(legR) - p.getZ(legL)); heads.push(p.getX(head))
      // A sheet that folds over itself would show dark patches: its columns stay in order.
      for (let row = 0; row <= 40; row += 5) for (let c = 1; c <= 40; c++) { const a = row * 41 + c; expect((p.getX(a) - p.getX(a - 1)) * (r.getX(a) - r.getX(a - 1)), `fold at ${t}`).toBeGreaterThan(-1e-4) }
    }
    const range = (a: number[]): number => Math.max(...a) - Math.min(...a)
    expect(Math.min(...spans) / Math.max(...spans), 'the wings close').toBeLessThan(0.62)
    expect(range(tails), 'the tail whips').toBeGreaterThan(1.6)
    expect(range(legs), 'the legs kick').toBeGreaterThan(0.6)
    expect(range(heads), 'the head').toBeGreaterThan(0.5)
    expect(still, 'a frame like the last').toBeGreaterThan(0.01)
    g.dispose()
  })

  it('is not in the picture until it comes by, then glides over and is gone; the tree it struck burns', () => {
    const root = new Group()
    const said: string[] = []
    const fired: string[] = []
    const fx = { ...vfx, fireJet: () => { fired.push('jet') }, flames: () => { fired.push('flame') } } as unknown as Vfx
    const sky = new SkyDrake(root, fx, w => said.push(w))
    const g = shadowOf(root)
    expect(g.visible).toBe(false)
    expect(sky.flying).toBe(false)
    // Nothing happens on its own: no circle, no following.
    for (let i = 0; i < 300; i++) sky.update(DT)
    expect(g.visible).toBe(false)
    sky.fly({ x: -18, z: 0 }, { x: 18, z: -6 }, { x: 6, z: -4 })
    expect(g.visible).toBe(true)
    // Slow and even: no step of the shadow is longer than a slow glide's.
    let last = { x: g.position.x, z: g.position.z }
    let maxStep = 0
    let maxTurn = 0
    let yaw = g.rotation.y
    let n = 0
    while (sky.update(DT) && n < 2000) {
      n++
      maxStep = Math.max(maxStep, Math.hypot(g.position.x - last.x, g.position.z - last.z))
      maxTurn = Math.max(maxTurn, Math.abs(g.rotation.y - yaw))
      last = { x: g.position.x, z: g.position.z }
      yaw = g.rotation.y
    }
    expect(maxStep).toBeLessThan(8 * DT)
    expect(maxTurn).toBeLessThan(0.01)
    expect(n * DT).toBeGreaterThan(4)
    expect(g.visible).toBe(false)
    expect(said).toContain('roar')
    expect(said).toContain('breath')
    for (let i = 0; i < 60; i++) sky.update(DT)
    expect(fired).toContain('jet')
    expect(fired).toContain('flame')
  })

  it('its strafe burns each wolf it was given, as the shadow comes over it', () => {
    const root = new Group()
    const sky = new SkyDrake(root, vfx, () => {})
    const hit: number[] = []
    sky.strafe([{ id: 1, x: 0, z: 0 }, { id: 2, x: 2, z: 1 }, { id: 3, x: -1, z: 2 }], { x: 1, z: 0.18 }, id => hit.push(id))
    let t = 0
    while (hit.length < 3 && t < 4.6) { sky.update(DT); t += DT }
    expect(hit.sort()).toEqual([1, 2, 3])
  })

  it('the fire on the wolves gets smaller all the way and is out five seconds on (owner, 2026-12-12)', () => {
    const root = new Group()
    const ks: number[] = []
    const fx = { ...vfx, flames: (_x: number, _z: number, _r: number, k: number) => { ks.push(k) } } as unknown as Vfx
    const sky = new SkyDrake(root, fx, () => {})
    sky.strafe([{ id: 1, x: 0, z: 0 }], { x: 1, z: 0.18 }, () => {})
    let t = 0
    while (!ks.length && t < 5) { sky.update(DT); t += DT }
    expect(ks.length).toBeGreaterThan(0)
    const t0 = t
    while (t < t0 + WOLF_BURN_S + 1) { sky.update(DT); t += DT }
    // It only ever shrinks, from full to nothing.
    expect(ks[0]).toBeGreaterThan(0.95)
    for (let q = 1; q < ks.length; q++) expect(ks[q]!).toBeLessThanOrEqual(ks[q - 1]!)
    expect(ks[ks.length - 1]).toBeLessThan(0.05)
    expect(burnLeft(2.5, WOLF_BURN_S)).toBeCloseTo(0.5, 5)
    // And it is out: no more flames after its five seconds.
    const n = ks.length
    for (let q = 0; q < 60; q++) sky.update(DT)
    expect(ks.length).toBe(n)
  })

  it('the farewell passes up the screen over the cage', () => {
    const root = new Group()
    const sky = new SkyDrake(root, vfx, () => {})
    sky.farewell({ x: 10, z: 20 })
    const z0 = shadowOf(root).position.z
    for (let i = 0; i < 60; i++) sky.update(DT)
    expect(shadowOf(root).position.z).toBeLessThan(z0)
  })
})

describe('Nettle is seen walking up to the hero', () => {
  const visit = (seed: number): { sim: Sim; plan: ZonePlan } => {
    const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
    const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
    applyPlan(sim, plan)
    createHero(sim, { build: { level: 1, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: ['shieldSlam'], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
    populateZone(sim, plan, 'plains', [])
    armMentor(sim)
    return { sim, plan }
  }

  it('in from the top or a side, from far enough to be watched, never popping up beside him', () => {
    for (const seed of [1, 2, 3, 7, 11, 42]) {
      const { sim, plan } = visit(seed)
      const gi = sim.groups.findIndex(g => !!g.ambush)
      expect(gi, `seed ${seed}`).toBeGreaterThan(0)
      // Everything up to the raiders down, the hero where they fell.
      const g = plan.packs[gi]!
      const h = sim.hero.unit
      h.x = h.px = g.x
      h.z = h.pz = g.z
      for (const u of sim.units) if (u.team === 1 && u.group !== undefined && u.group <= gi && !u.npc) { u.hp = 0; u.alive = false }
      for (const q of sim.groups) if (q.id <= gi) { q.cleared = true; if (q.ambush) q.ambush.sprung = true }
      let t = 0
      while (!mentorUnit(sim) && t < 30) { stepSim(sim, plan, DT); stepMentor(sim, DT); h.x = h.px = g.x; h.z = h.pz = g.z; t += DT }
      const u = mentorUnit(sim)
      expect(u, `seed ${seed}`).not.toBeNull()
      const dx = u!.x - h.x
      const dz = u!.z - h.z
      // Not from below (the view sees 4.5 m down) unless no other way had room; at least 7 m out.
      expect(Math.hypot(dx, dz), `seed ${seed}`).toBeGreaterThan(7)
      expect(dz, `seed ${seed}`).toBeLessThan(4)
      let walk = 0
      while (!mentorBeside(sim) && walk < 20) { stepSim(sim, plan, DT); stepMentor(sim, DT); h.x = h.px = g.x; h.z = h.pz = g.z; walk += DT }
      expect(mentorBeside(sim), `seed ${seed}`).toBe(true)
      expect(walk, `seed ${seed}`).toBeGreaterThan(1.5)
    }
  })
})

describe('the camp\'s first lesson is free', () => {
  afterEach(() => { lesson.camp = false; delete profile.tips[CAMP_GIFT_TIP] })

  it('while the card window is up and no lesson is taken, every card costs nothing, its fee shown struck through; then the full fee', () => {
    delete profile.tips[CAMP_GIFT_TIP]
    lesson.camp = true
    const cards = campCards()
    expect(cards.length).toBeGreaterThan(0)
    for (const c of cards) {
      expect(skillCost(c.skill.id)).toBe(0)
      expect(skillFullCost(c.skill.id)).toBeGreaterThan(0)
    }
    profile.tips[CAMP_GIFT_TIP] = true
    for (const c of cards) expect(skillCost(c.skill.id)).toBe(skillFullCost(c.skill.id))
  })

  it('the Chief\'s purse covers the two dearest: the cheapest is the free one at worst', () => {
    delete profile.tips[CAMP_GIFT_TIP]
    lesson.camp = false
    const costs = campCards().filter(c => c.can).map(c => skillFullCost(c.skill.id))
    if (!costs.length) return
    const sum = costs.reduce((a, b) => a + b, 0)
    expect(campCardsCost()).toBe(sum - Math.min(...costs))
    profile.tips[CAMP_GIFT_TIP] = true
    expect(campCardsCost()).toBe(sum)
  })
})
