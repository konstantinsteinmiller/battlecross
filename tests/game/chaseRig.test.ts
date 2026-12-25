import { describe, expect, it } from 'vitest'
import { Vector3 } from 'three'
import { startAttrs } from '@/game/data/attributes'
import { animate } from '@/game/gfx/rigs/anim'
import { makeRigView } from '@/game/gfx/rigs'
import { BOW_BRACE } from '@/game/gfx/rigs/humanoid'
import { REIN_LEN } from '@/game/gfx/rigs/creatures'
import { ChaseProps } from '@/game/gfx/chaseProps'
import { LOOKS } from '@/game/gfx/rigs/looks'
import { createHero } from '@/game/sim/hero'
import { applyPlan } from '@/game/sim/director'
import { plainStats } from '@/game/sim/stats'
import type { Unit } from '@/game/sim/types'
import { Sim } from '@/game/sim/world'
import { generateArena } from '@/game/sim/zoneGen'

/**
 * #261, the wagon chase as the rigs draw it: the hero's bow is drawn (the string comes back in the drawing hand, the arrow lies on
 * it and leaves on the loose), the trader sits on his bench (thighs level, shins down), and a parked wagon stands still (it had
 * the idle breath of a living thing: it swelled and shrank).
 */
const DT = 1 / 60
const field = (): Sim => {
  const plan = generateArena(7)
  const sim = new Sim({ seed: 7, w: plan.w, h: plan.h, level: 5, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, {
    build: { level: 5, attrs: startAttrs(), equipped: { main: null, off: null, body: null, trinket1: null, trinket2: null }, passives: [] },
    skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 0
  })
  return sim
}
const npc = (sim: Sim, kind: string): Unit =>
  sim.addUnit({ kind, team: 0, rank: 'npc', level: 1, x: 4, z: 4, r: 0.4, h: 1.4, s: plainStats({ hp: 100, dmg: 0, speed: 3 }), facing: 0 })
const at = (o: { getWorldPosition: (v: Vector3) => Vector3 }): Vector3 => o.getWorldPosition(new Vector3())

describe('the wagon stands still', () => {
  it('a parked wagon keeps its size; an idle body breathes (so the check can fail)', () => {
    const sim = field()
    const w = npc(sim, 'traderWagon')
    const man = npc(sim, 'woodsTrader')
    w.anim = man.anim = 'idle'
    const wv = makeRigView(w)
    const mv = makeRigView(man)
    const ws: number[] = []
    const ms: number[] = []
    for (let t = 0; t < 2.6; t += 0.1) {
      animate(wv, w, w.x, w.z, t, 0.1)
      animate(mv, man, man.x, man.z, t, 0.1)
      ws.push(wv.rig.root.scale.y)
      ms.push(mv.rig.root.scale.y)
    }
    expect(Math.max(...ws) - Math.min(...ws)).toBeLessThan(1e-6)
    expect(Math.max(...ms) - Math.min(...ms)).toBeGreaterThan(0.02)
  })
})

describe('the trader on his bench', () => {
  it('sits: thighs level out in front, shins hanging down, both hands forward on the reins', () => {
    const sim = field()
    const tr = npc(sim, 'woodsTrader')
    tr.seated = true
    tr.anim = 'idle'
    const v = makeRigView(tr)
    for (let t = 0; t < 1; t += DT) animate(v, tr, tr.x, tr.z, t, DT)
    v.rig.root.updateMatrixWorld(true)
    const b = v.rig.bones
    for (const s of ['L', 'R']) {
      const hip = at(b['leg' + s]!)
      const knee = at(b['shin' + s]!)
      const ankle = at(b['foot' + s]!)
      // Facing +z: the thigh runs forward, nearly level; the shin hangs down from the knee.
      expect(knee.z - hip.z, s).toBeGreaterThan(0.12)
      expect(Math.abs(knee.y - hip.y), s).toBeLessThan(0.05)
      expect(knee.y - ankle.y, s).toBeGreaterThan(0.11)
      expect(at(b['hand' + s]!).z - hip.z, s).toBeGreaterThan(0.15)
    }
  })
})

describe('the reins', () => {
  it('run from the collar\'s two rings into his two fists, each on its own side: they do not cross', () => {
    const sim = field()
    const w = npc(sim, 'traderWagon'), tr = npc(sim, 'woodsTrader')
    tr.seated = true
    w.anim = tr.anim = 'idle'
    const wv = makeRigView(w), tv = makeRigView(tr)
    // (He sits on the bench, `sim/chase.ts`: the hands need only be somewhere behind the mule.)
    for (let t = 0; t < 1; t += DT) { animate(wv, w, w.x, w.z, t, DT); animate(tv, tr, w.x, w.z + 0.6, t, DT) }
    for (const v of [wv, tv]) v.rig.root.updateMatrixWorld(true)
    sim.chase = { wagon: w.id, trader: tr.id } as unknown as Sim['chase']
    const props = new ChaseProps(sim, {} as never, () => {}, () => 0, () => {}, id => (id === w.id ? wv : id === tr.id ? tv : null)?.rig ?? null)
    ;(props as unknown as { reins(): void }).reins()
    wv.rig.root.updateMatrixWorld(true)
    const root = wv.rig.root
    const ends = (['reinL', 'reinR'] as const).map((n) => {
      const b = wv.rig.bones[n]!
      return { ring: root.worldToLocal(at(b)), hand: root.worldToLocal(b.localToWorld(new Vector3(0, REIN_LEN, 0))) }
    })
    for (const e of ends) expect(e.ring.x * e.hand.x, 'on one side of the mule').toBeGreaterThan(0)
    expect(ends[0]!.ring.x * ends[1]!.ring.x).toBeLessThan(0)
    const fists = ['handL', 'handR'].map(n => root.worldToLocal(at(tv.rig.bones[n]!)))
    for (const e of ends) expect(Math.min(...fists.map(f => f.distanceTo(e.hand)))).toBeLessThan(0.07)
  })
})

describe('the bow is drawn', () => {
  it('the string hand takes the string back to a full draw, the arrow on it; on the loose the arrow is gone from it', () => {
    const sim = field()
    const u = sim.hero.unit
    const v = makeRigView(u, { ...LOOKS.bandit!, held: 'bow', off: 'none', hero: true })
    const b = v.rig.bones
    expect(b.strU && b.strL && b.nock, 'the bow\'s string halves and its arrow').toBeTruthy()
    let time = 0
    const frame = (): void => { time += DT; animate(v, u, u.x, u.z, time, DT) }
    for (let i = 0; i < 20; i++) frame()
    // At rest: the string braced, the arrow in the other hand (owner, 2026-12-24), not on the string.
    v.rig.root.updateMatrixWorld(true)
    // (Its halves meet where it lies on the arm, not in the middle; pushed aside by it, it is hardly longer than straight.)
    const length = (b.strU!.scale.y + b.strL!.scale.y) / 2
    expect(length).toBeGreaterThan(0.999)
    expect(length).toBeLessThan(1.03)
    expect(b.nock!.position.distanceTo(new Vector3(0, 0, BOW_BRACE))).toBeGreaterThan(0.15)
    expect(at(b.handL!).distanceTo(at(b.nock!))).toBeLessThan(0.3)
    expect(b.nock!.scale.x).toBe(1)
    // A draw of 0.5 s, the way the chase times it (`sim/chase.ts`): an attack the sim only times.
    u.action = { id: 'attack', t: 0, hitAt: 0.5, end: 0.7, done: true, targetId: 0, x: u.x, z: u.z + 10, sx: u.x, sz: u.z, a: 0, ability: -1, slot: -1 }
    u.anim = 'attack'
    // The loose sends the arrow off from the string, not from the hand (`chaseProps.ts` reads the nock for it).
    const loosed = (): number => Math.hypot(b.nock!.position.x, b.nock!.position.y)
    let full = 0
    let reach = 1
    while (u.action.t < 0.48) {
      u.action.t += DT
      frame()
      if (u.action.t > 0.4) {
        v.rig.root.updateMatrixWorld(true)
        full = Math.max(full, BOW_BRACE - b.nock!.position.z)
        reach = Math.min(reach, b.handL!.localToWorld(new Vector3(0, -0.05, 0.015)).distanceTo(at(b.nock!)))
      }
    }
    // Drawn back at least 25 cm past the brace, and the string is in the hand (the middle of the fist within a few cm of the nock).
    expect(full).toBeGreaterThan(0.25)
    expect(reach).toBeLessThan(0.04)
    expect(b.nock!.scale.x).toBe(1)
    // The loose: the arrow has left the string.
    u.action.t = 0.56
    frame()
    expect(b.nock!.scale.x).toBeLessThan(0.01)
    // (The string is back at rest by then, pushed a few centimetres aside by the arm.)
    expect(loosed()).toBeLessThan(0.1)
  })
})
