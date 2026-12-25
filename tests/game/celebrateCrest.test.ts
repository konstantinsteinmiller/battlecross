import { describe, expect, it } from 'vitest'
import { Group, Vector3 } from 'three'
import { Sim } from '@/game/sim/world'
import { applyPlan } from '@/game/sim/director'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { referenceBuild } from '@/game/sim/bot'
import { generateCelebration } from '@/game/sim/celebrateMap'
import { armCelebration } from '@/game/sim/celebrate'
import { CHEER_EVERY } from '@/game/data/celebrate'
import { animate } from '@/game/gfx/rigs/anim'
import { makeRigView, type RigView } from '@/game/gfx/rigs'
import { CY, HEAD_R } from '@/game/gfx/rigs/humanoid'
import { CREST_R, MUG_GRIP, crestRoll, mountCrest, mugAt } from '@/game/gfx/celebrateProps'

/**
 * The celebration's crest-bearers (owner, 2026-12-14: "the shields of the goblins are clipping into the goblin head when fully
 * raised", "goblins facing the camera are holding the shield off on the left side"). The crest is a shield on the goblin's own
 * arm (`mountCrest`): these pose every goblin's rig through a whole cheer, as the film does, and measure where the shield is.
 */
const STEP = 1 / 30
/** Toward the camera (it looks down from the south at about 52 degrees). */
const TO_CAM = new Vector3(0, 0.79, 0.62).normalize()

interface Bearer { id: number; v: RigView; g: Group }
const film = () => {
  const plan = generateCelebration(7)
  const sim = new Sim({ seed: 7, w: plan.w, h: plan.h, level: 6, difficulty: 1, mode: 'zone', zone: 'hollows' })
  applyPlan(sim, plan)
  const ref = referenceBuild({ level: 6, cls: 'aegis' })
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 1 })
  armCelebration(sim, { freed: 4 })
  const bearers: Bearer[] = sim.celebrate!.celebrants.filter(p => p.role === 'crest').map(p => {
    const v = makeRigView(sim.get(p.unit)!)
    const g = new Group()
    expect(mountCrest(v.rig, g), 'a shield hand').toBe(true)
    return { id: p.unit, v, g }
  })
  return { sim, plan, bearers }
}

/** One frame's measurements for a bearer. */
const measure = (sim: Sim, b: Bearer) => {
  const u = sim.get(b.id)!
  const r = b.v.rig
  r.root.updateWorldMatrix(true, true)
  const s = r.root.scale.x
  const head = new Vector3(0, CY, 0).applyMatrix4(r.bones.head!.matrixWorld)
  // The skull, and a little for the bandana over it (its dome is 1.1 to 1.17 of the skull, on the top half).
  const headR = HEAD_R * 1.1 * s
  const centre = new Vector3().setFromMatrixPosition(b.g.matrixWorld)
  const normal = new Vector3(0, 0, 1).transformDirection(b.g.matrixWorld)
  const fist = new Vector3().setFromMatrixPosition((r.bones.offhand ?? r.bones.handL)!.matrixWorld)
  // The disc: its middle, a ring at half its radius and its rim.
  let headGap = Infinity
  let earGap = Infinity
  let low = Infinity
  // His ears: spikes out and up from the sides of the head (`humanoid.ts`, a goblin's are 0.34 long and 0.085 thick at the root).
  const ears = [-1, 1].map(sd => [-1, 1].map(e => new Vector3(sd * (0.3 + 0.34 * 0.3 + e * Math.sin(1.25) * 0.17), CY + 0.03 + e * Math.cos(1.25) * 0.17, 0).applyMatrix4(r.bones.head!.matrixWorld)))
  let bodyGap = Infinity
  const hips = new Vector3().setFromMatrixPosition(r.bones.hips!.matrixWorld)
  const neck = new Vector3().setFromMatrixPosition((r.bones.neck ?? r.bones.head)!.matrixWorld)
  const axis = neck.clone().sub(hips)
  for (const k of [0, 0.5, 1]) {
    for (let q = 0; q < 24; q++) {
      const a = (q / 24) * Math.PI * 2
      const p = new Vector3(Math.cos(a) * CREST_R * k, Math.sin(a) * CREST_R * k, 0).applyMatrix4(b.g.matrixWorld)
      headGap = Math.min(headGap, p.distanceTo(head) - headR)
      for (const [a, z] of ears) {
        const az = z!.clone().sub(a!)
        const t = Math.max(0, Math.min(1, p.clone().sub(a!).dot(az) / az.lengthSq()))
        earGap = Math.min(earGap, p.distanceTo(a!.clone().addScaledVector(az, t)) - 0.085 * s * (1 - t))
      }
      low = Math.min(low, p.y)
      const t = Math.max(0, Math.min(1, p.clone().sub(hips).dot(axis) / axis.lengthSq()))
      bodyGap = Math.min(bodyGap, p.distanceTo(hips.clone().addScaledVector(axis, t)))
    }
  }
  return { u, s, head, headR, centre, normal, fist, headGap, earGap, low, bodyGap, seen: normal.dot(TO_CAM), grip: fist.distanceTo(centre) }
}

/** Play the film for `s` seconds, posing every bearer each frame; `each` sees every frame. */
const play = (f: ReturnType<typeof film>, s: number, each: (b: Bearer, m: ReturnType<typeof measure>, up: number) => void): void => {
  for (let t = 0; t < s; t += STEP) {
    stepSim(f.sim, f.plan, STEP)
    f.sim.events.length = 0
    for (const b of f.bearers) {
      const u = f.sim.get(b.id)!
      animate(b.v, u, u.x, u.z, f.sim.celebrate!.t, STEP)
      each(b, measure(f.sim, b), f.sim.celebrate!.celebrants.find(p => p.unit === b.id)!.up)
    }
  }
}

describe('the crest is a shield on the goblin\'s own arm', () => {
  it('stays in his fist through a whole cheer, from every side: never floating beside him', () => {
    const f = film()
    const grips = new Map<number, number[]>()
    play(f, CHEER_EVERY * 2, (b, m) => { (grips.get(b.id) ?? grips.set(b.id, []).get(b.id)!).push(m.grip) })
    for (const [id, g] of grips) {
      // The fist is on the grip behind the disc's middle (owner, 2026-12-25), and by the same amount in every frame (a rigid hold).
      expect(Math.max(...g) / f.bearers[0]!.v.rig.root.scale.x, `#${id}`).toBeLessThan(CREST_R * 0.45)
      // (The cheer's squash and stretch scales the whole rig by a few percent.)
      expect(Math.max(...g) - Math.min(...g), `#${id} rigid`).toBeLessThan(0.03)
    }
  })

  it('never stands in his head, his body or the ground, at rest, on the way up and at the top', () => {
    const f = film()
    const worst = { head: Infinity, ear: Infinity, body: Infinity, low: Infinity }
    const top = new Map<number, ReturnType<typeof measure>>()
    const best = new Map<number, number>()
    play(f, CHEER_EVERY * 2, (b, m, up) => {
      worst.head = Math.min(worst.head, m.headGap)
      worst.body = Math.min(worst.body, m.bodyGap)
      worst.ear = Math.min(worst.ear, m.earGap)
      worst.low = Math.min(worst.low, m.low)
      if (up > (best.get(b.id) ?? 0.9)) { best.set(b.id, up); top.set(b.id, m) }
    })
    expect(top.size, 'every bearer cheered').toBe(f.bearers.length)
    expect(worst.head, 'clear of the head').toBeGreaterThan(0.03)
    expect(worst.ear, 'clear of his ears').toBeGreaterThan(0.02)
    expect(worst.body, 'clear of the body').toBeGreaterThan(0.1)
    expect(worst.low, 'clear of the ground').toBeGreaterThan(0.05)
  })

  it('at the top of the cheer it is above his head\'s middle, its face up and out for the camera to read, the crown upright', () => {
    const f = film()
    const best = new Map<number, number>()
    const top = new Map<number, { m: ReturnType<typeof measure>; crown: number }>()
    const SCREEN_UP = new Vector3(0, 0.62, -0.79).normalize()
    play(f, CHEER_EVERY * 2, (b, m, up) => {
      if (up <= (best.get(b.id) ?? 0.9)) return
      best.set(b.id, up)
      // The crown's own up, turned by the roll the film gives it, against up the screen.
      const roll = crestRoll(b.g)
      top.set(b.id, { m, crown: new Vector3(-Math.sin(roll), Math.cos(roll), 0).transformDirection(b.g.matrixWorld).dot(SCREEN_UP) })
    })
    expect(top.size).toBe(f.bearers.length)
    for (const [id, { m, crown }] of top) {
      expect(m.centre.y, `#${id} up`).toBeGreaterThan(m.head.y)
      expect(m.normal.y, `#${id} faces the sky more than the ground`).toBeGreaterThan(0.3)
      expect(m.seen, `#${id} read from the camera`).toBeGreaterThan(0.25)
      // As upright as a turn in the shield's own plane can make it.
      expect(crown, `#${id} upright`).toBeGreaterThan(Math.sqrt(1 - m.normal.dot(SCREEN_UP) ** 2) * 0.98)
    }
  })
})

describe('the mug is in the dwarf\'s own fist', () => {
  it('by its handle through a whole cheer, upright beside him, and never in his head', () => {
    const plan = generateCelebration(7)
    const sim = new Sim({ seed: 7, w: plan.w, h: plan.h, level: 6, difficulty: 1, mode: 'zone', zone: 'hollows' })
    applyPlan(sim, plan)
    const ref = referenceBuild({ level: 6, cls: 'aegis' })
    createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 1 })
    armCelebration(sim, { freed: 4 })
    const drinkers = sim.celebrate!.celebrants.filter(p => p.role === 'mug').map(p => ({ p, v: makeRigView(sim.get(p.unit)!) }))
    expect(drinkers.length).toBeGreaterThan(3)
    const foot = new Vector3()
    let headGap = Infinity
    let rise = 0
    const lows = new Map<number, number>()
    for (let t = 0; t < CHEER_EVERY * 2; t += STEP) {
      stepSim(sim, plan, STEP)
      sim.events.length = 0
      for (const { p, v } of drinkers) {
        const u = sim.get(p.unit)!
        animate(v, u, u.x, u.z, sim.celebrate!.t, STEP)
        v.rig.root.updateWorldMatrix(true, true)
        expect(mugAt(v.rig, u.facing, foot)).toBe(true)
        // The handle is at the fist: the mug's foot is a grip's reach in front of it and a grip's height under it.
        const fist = new Vector3().setFromMatrixPosition((v.rig.bones.offhand ?? v.rig.bones.handL)!.matrixWorld)
        expect(Math.hypot(foot.x - fist.x, foot.z - fist.z)).toBeCloseTo(MUG_GRIP.x, 5)
        expect(fist.y - foot.y).toBeCloseTo(MUG_GRIP.y, 5)
        // In front of him, not through him.
        expect((foot.x - fist.x) * Math.sin(u.facing) + (foot.z - fist.z) * Math.cos(u.facing)).toBeGreaterThan(0.1)
        const head = new Vector3(0, CY, 0).applyMatrix4(v.rig.bones.head!.matrixWorld)
        const headR = HEAD_R * 1.1 * v.rig.root.scale.x
        for (const y of [0, 0.1, 0.2]) headGap = Math.min(headGap, Math.hypot(foot.x - head.x, foot.y + y - head.y, foot.z - head.z) - headR - 0.108)
        expect(foot.y, 'off the ground').toBeGreaterThan(0.1)
        const low = lows.get(p.unit) ?? Infinity
        lows.set(p.unit, Math.min(low, foot.y))
        rise = Math.max(rise, foot.y - Math.min(low, foot.y))
      }
    }
    expect(headGap, 'clear of the head').toBeGreaterThan(0.02)
    // It goes up with the arm at the cheer (it used to rise and sink on its own while the arms hung).
    expect(rise).toBeGreaterThan(0.25)
  })
})
