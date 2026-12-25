import { describe, expect, it } from 'vitest'
import { BackSide, Matrix4, Vector3, type Mesh, type ShaderMaterial } from 'three'
import { LOOKS } from '@/game/gfx/rigs/looks'
import { animate } from '@/game/gfx/rigs/anim'
import { makeRigView, type RigView } from '@/game/gfx/rigs'
import { BREAD, handProp, HOE_LEN, MUG, PIPE_TIP } from '@/game/gfx/rigs/handProps'
import { holdThing, lifted, stowWeapon, unstow } from '@/game/gfx/rigs/townHold'
import { townLoop } from '@/game/gfx/rigs/townClips'
import { applyPlan } from '@/game/sim/director'
import { plainStats } from '@/game/sim/stats'
import { Sim } from '@/game/sim/world'
import { BED_TOP, FIELD_HALF, HOE_STAND } from '@/game/sim/town'
import { generateArena } from '@/game/sim/zoneGen'
import type { HandProp } from '@/game/sim/townLife'

/**
 * What the townsfolk hold (owner, 2026-12-25: "whatever the npc is smoking or drinking here, it looks weird"): a figure's own size
 * and line, the right way up, in the fist, and at the mouth when it should be, in either hand.
 */
const KINDS: HandProp[] = ['mug', 'bread', 'pipe', 'book', 'broom', 'hoe', 'ladle', 'wrench']

describe('hand props', () => {
  it('every kind has a shape and one thin dark line round it, no white ring, and is no bigger than life', () => {
    for (const k of KINDS) {
      const m = handProp(k)
      expect(m.geometry.attributes.position!.count, k).toBeGreaterThan(0)
      expect(m.scale.x, k).toBe(1)
      expect(m.children.length, k).toBe(1)
      const line = (m.children[0] as Mesh).material as ShaderMaterial
      expect(line.side).toBe(BackSide)
      const c = line.uniforms.uColor!.value as { r: number; g: number; b: number }
      expect(Math.max(c.r, c.g, c.b), k).toBeLessThan(0.5)
      m.geometry.computeBoundingBox()
      const size = m.geometry.boundingBox!.getSize(new Vector3())
      // (A head is about 0.4 wide.) What is held up to the face stays well under it; a shaft is no longer than its holder.
      expect(Math.max(size.x, size.y, size.z), k).toBeLessThan(k === 'broom' || k === 'hoe' ? 1.05 : k === 'ladle' ? 0.45 : 0.3)
    }
  })
})

const plan = generateArena(7)
const sim = new Sim({ seed: 7, w: plan.w, h: plan.h, level: 5, difficulty: 1, mode: 'zone', zone: 'plains' })
applyPlan(sim, plan)
/** A look, posed `f` into a loop, with the thing in one hand; where the thing is. */
const holding = (look: string, pose: string, kind: HandProp, f: number, left: boolean, yaw = 0.6, soil = 0): { v: RigView; m: Matrix4; k: number; at: (x: number, y: number, z: number) => Vector3 } => {
  const u = sim.addUnit({ kind: look, team: 0, rank: 'npc', level: 1, x: 4, z: 4, r: 0.4, h: 1.4, s: plainStats({ hp: 100, dmg: 0, speed: 3 }), facing: yaw })
  u.anim = 'idle'
  const v = makeRigView(u)
  expect(LOOKS[look]!.held === 'none' || v.held !== 'none', look).toBe(true)
  const loop = townLoop(v.set, pose, left)
  for (let i = 0; i < 40; i++) { v.loop = loop; v.loopT = f * loop.period; animate(v, u, u.x, u.z, 1 + i / 30, 1 / 30) }
  const thing = handProp(kind)
  holdThing(v, thing, kind, pose, f, left, 1, soil)
  v.rig.root.updateMatrixWorld(true)
  const m = thing.matrixWorld
  return { v, m, k: new Vector3().setFromMatrixColumn(m, 1).length(), at: (x, y, z) => new Vector3(x, y, z).applyMatrix4(m) }
}
const bone = (v: RigView, n: string): Vector3 => v.rig.bones[n]!.getWorldPosition(new Vector3())
const fist = (v: RigView, left: boolean): Vector3 => v.rig.bones[left ? 'handL' : 'handR']!.localToWorld(new Vector3(0, -0.05, 0.015))
/** Folk without a weapon use either hand, a staff's bearer the left one. */
const FOLK: Array<[string, boolean]> = [['villager', false], ['villager', true], ['farmer', false], ['farmer', true], ['elder', true]]

describe('how the townsfolk hold it', () => {
  it('a mug stands upright at rest and tips toward the drinker with its rim near the lips', () => {
    for (const [look, left] of FOLK) {
      const rest = holding(look, 'sitDrink', 'mug', 0.2, left)
      expect(rest.at(0, 1, 0).sub(rest.at(0, 0, 0)).y / rest.k, `${look} ${left}`).toBeGreaterThan(0.99)
      const sip = holding(look, 'sitDrink', 'mug', 0.75, left)
      const rim = sip.at(-MUG.off, MUG.h / 2, -MUG.r)
      const mouth = bone(sip.v, 'mouth')
      expect(rim.distanceTo(mouth) / sip.k, `${look} ${left}: rim to lips`).toBeLessThan(0.15)
      // Tipped toward the face, not away from it.
      const fwd = new Vector3(Math.sin(sip.v.yaw), 0, Math.cos(sip.v.yaw))
      expect(sip.at(0, 1, 0).sub(sip.at(0, 0, 0)).dot(fwd) / sip.k).toBeLessThan(-0.4)
    }
  })

  it('a pipe points its stem at the mouth, the bowl up, and ends there when it is smoked', () => {
    for (const [look, left] of FOLK) for (const pose of ['sitSmoke', 'smoke', 'leanSmoke']) {
      const p = holding(look, pose, 'pipe', 0.68, left)
      const mouth = bone(p.v, 'mouth')
      const tip = p.at(...PIPE_TIP)
      // (The drawn faces stand out farther than the sculpted ones, a little beyond the reach of an arm.)
      expect(tip.distanceTo(mouth) / p.k, `${look} ${pose} ${left}`).toBeLessThan(0.17)
      expect(p.at(0, 1, 0).sub(p.at(0, 0, 0)).y / p.k).toBeGreaterThan(0.99)
      expect(tip.distanceTo(mouth)).toBeLessThan(p.at(0, 0, 0).distanceTo(mouth))
    }
  })

  it('bread comes to the mouth', () => {
    for (const [look, left] of FOLK) {
      const p = holding(look, 'sitEat', 'bread', 0.6, left)
      expect(p.at(0, BREAD.y, 0).distanceTo(bone(p.v, 'mouth')) / p.k, `${look} ${left}`).toBeLessThan(0.16)
    }
  })

  it('a broom stands on the ground at every moment of the sweep, and both fists are on its shaft', () => {
    for (const left of [false, true]) for (const f of [0, 0.25, 0.5, 0.75]) {
      const p = holding('villager', 'sweep', 'broom', f, left)
      const foot = p.at(0, -0.62, 0).y - p.v.rig.root.getWorldPosition(new Vector3()).y
      expect(Math.abs(foot) / p.k, `${left} ${f}`).toBeLessThan(0.06)
      const other = fist(p.v, !left).applyMatrix4(p.m.clone().invert())
      expect(Math.hypot(other.x, other.z), 'the other fist beside the shaft').toBeLessThan(0.05)
      expect(other.y).toBeGreaterThan(0.06)
    }
  })

  it('a hoe is down in the earth on the stroke and up in the air before it', () => {
    const y = (f: number): number => { const p = holding('farmer', 'hoe', 'hoe', f, false); return (p.at(0, -HOE_LEN, 0).y - p.v.rig.root.getWorldPosition(new Vector3()).y) / p.k }
    expect(Math.abs(y(0))).toBeLessThan(0.08)
    expect(y(0.74)).toBeGreaterThan(0.9)
  })

  // Owner, 2026-12-25: he hoed the grass before the bed, with his arms only.
  it('whoever hoes brings the blade down in the bare end of the bed, draws it to its edge, and stands on both feet all the while', () => {
    for (const look of ['farmer', 'freedFarmers', 'sbMasterBeastcaller']) {
      const cycle = Array.from({ length: 24 }, (_, i) => {
        const p = holding(look, 'hoe', 'hoe', i / 24, false, 0, BED_TOP)
        // (Where he stands: the figure's own lunge taken off.)
        const from = new Vector3(p.v.x, p.v.rig.root.getWorldPosition(new Vector3()).y, p.v.z - p.v.rootZ * p.v.scale)
        const at = (v: Vector3): Vector3 => v.sub(from)
        return { edge: at(p.at(0, -HOE_LEN - 0.03, -0.105)), head: at(p.at(0, -HOE_LEN, 0)), L: at(bone(p.v, 'footL')), R: at(bone(p.v, 'footR')), chest: at(bone(p.v, 'torso')), k: p.k }
      })
      // In the earth from the blow to the end of the pull: under its top, between the plants and the strip's end.
      for (const [i, c] of cycle.slice(0, 8).entries()) {
        expect(c.edge.y, `${look} ${i}: in the earth`).toBeLessThan(BED_TOP)
        expect(c.edge.y, `${look} ${i}: not buried`).toBeGreaterThan(0)
        expect(HOE_STAND - c.head.z, `${look} ${i}: short of the plants`).toBeGreaterThan(0.37)
        expect(HOE_STAND - c.edge.z, `${look} ${i}: on the strip`).toBeLessThan(FIELD_HALF + 0.02)
      }
      expect(cycle[0]!.edge.z - cycle[7]!.edge.z, `${look}: drawn toward him`).toBeGreaterThan(0.2)
      // The feet stay (the back heel lifts); the body goes back and forth over them.
      const span = (get: (c: typeof cycle[number]) => number): number => Math.max(...cycle.map(get)) - Math.min(...cycle.map(get))
      expect(span(c => c.L.z), `${look}: front foot`).toBeLessThan(0.05)
      expect(span(c => c.R.z), `${look}: back foot`).toBeLessThan(0.07)
      expect(span(c => c.chest.z), `${look}: weight`).toBeGreaterThan(0.12)
    }
  })

  it('a hoe\'s blade hangs toward the holder and down, all the way through the swing, and goes into the earth edge first', () => {
    for (const [look, left] of FOLK) for (let i = 0; i <= 20; i++) {
      const p = holding(look, 'hoe', 'hoe', i / 20, left)
      const fwd = new Vector3(Math.sin(p.v.yaw), 0, Math.cos(p.v.yaw))
      const end = p.at(0, -HOE_LEN, 0)
      const edge = p.at(0, -HOE_LEN - 0.03, -0.105)
      // Owner, 2026-12-25: "the hoe is the wrong way round": the blade pointed away from him, or up.
      expect(edge.y, `${look} ${left} ${i}: down`).toBeLessThan(end.y)
      if (lifted('hoe', i / 20) < 0.3) expect(edge.clone().sub(end).dot(fwd), `${look} ${left} ${i}: toward him`).toBeLessThan(0)
      // The far end is always in front of him.
      expect(end.clone().sub(fist(p.v, left)).dot(fwd)).toBeGreaterThan(0.2 * p.k)
      const deep = (edge.y - p.v.rig.root.getWorldPosition(new Vector3()).y) / p.k
      expect(deep, `${look} ${left} ${i}: not buried`).toBeGreaterThan(-0.08)
    }
  })

  it('a staff goes on the back for two-handed work: over the shoulder in one sweep, off the ground, and out of the way of both arms', () => {
    for (const look of ['elder', 'chronicler', 'trainerPyro', 'royalMage']) {
      const p = holding(look, 'hoe', 'hoe', 0.3, false)
      expect(p.v.held, look).toBe('staff')
      const torso = p.v.rig.bones.torso!
      let was: Vector3 | null = null
      for (let i = 1; i <= 20; i++) {
        unstow(p.v)
        p.v.stow = i / 20
        stowWeapon(p.v)
        p.v.rig.root.updateMatrixWorld(true)
        const at = torso.worldToLocal(bone(p.v, 'weapon'))
        if (was) expect(at.distanceTo(was), `${look} ${i}: no jump`).toBeLessThan(0.12)
        was = at
      }
      expect(was!.z, `${look}: behind the back`).toBeLessThan(-0.17)
      expect(Math.abs(was!.x)).toBeLessThan(0.08)
      const up = new Vector3().setFromMatrixColumn(p.v.rig.bones.weapon!.matrixWorld, 2).normalize()
      expect(up.y, `${look}: head up`).toBeGreaterThan(0.7)
    }
  })

  it('an open book shows its pages to the reader, in front of the chest', () => {
    for (const [look, left] of FOLK) {
      const p = holding(look, 'read', 'book', 0.2, left)
      const o = p.at(0, 0, 0)
      expect(p.at(0, 1, 0).sub(o).normalize().dot(bone(p.v, 'mouth').sub(o).normalize()), look).toBeGreaterThan(0.9)
    }
  })

  it('everything but a book is in the fist that holds it', () => {
    for (const [pose, kind] of [['drink', 'mug'], ['smoke', 'pipe'], ['eat', 'bread'], ['sweep', 'broom'], ['hoe', 'hoe'], ['stir', 'ladle'], ['tinker', 'wrench']] as const) for (const left of [false, true]) {
      const p = holding('villager', pose, kind, 0.3, left)
      expect(p.at(0, 0, 0).distanceTo(fist(p.v, left)), `${kind} ${left}`).toBeLessThan(1e-3)
    }
  })

  it('the hand is up only while the loop has it at the mouth', () => {
    expect(lifted('sitDrink', 0.2)).toBe(0)
    expect(lifted('sitDrink', 0.75)).toBe(1)
    expect(lifted('sitDrink', 0.99)).toBeLessThan(0.05)
    expect(lifted('sweep', 0.5)).toBe(0)
  })
})
