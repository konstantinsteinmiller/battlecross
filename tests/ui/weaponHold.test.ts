import { describe, expect, it } from 'vitest'
import type { BufferAttribute, SkinnedMesh } from 'three'
import { Line3, Vector3 } from 'three'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { buildHumanoid } from '@/game/gfx/rigs/humanoid'
import { driveAnim, labAnims, labCharacters, labHeroLook, labUnit } from '@/game/gfx/rigs/labCatalogue'
import { townLoop } from '@/game/gfx/rigs/townClips'
import { animate } from '@/game/gfx/rigs/anim'
import { groundAt } from '@/game/gfx/ground'
import { makeRigView } from '@/game/gfx/rigs/index'
import { BOW_TIP } from '@/game/gfx/rigs/humanoid'
import { sculptLook } from '@/game/gfx/sculpt/reference'
import { readSculpt } from '@/game/gfx/sculpt/partGeo'
import { readKitFile } from './sculptKitCast'

// The owner, 2026-12-24: the sword lay across the hand, its guard square to the arm. A hand closes round a hilt with the guard
// and the edge in the plane of the forearm: the weapon bone's Y (its Z runs along the weapon, its X across the arm).
const reach = (m: SkinnedMesh, bone: string, from: number): { x: number; y: number } => {
  const i = m.skeleton.bones.findIndex(b => b.name === bone)
  const p = m.geometry.attributes.position as BufferAttribute
  const j = m.geometry.attributes.skinIndex as BufferAttribute
  const v = new Vector3()
  let x = 0, y = 0
  for (let k = 0; k < p.count; k++) {
    if (j.getX(k) !== i) continue
    v.fromBufferAttribute(p, k).applyMatrix4(m.skeleton.boneInverses[i]!)
    if (v.z < from) continue
    x = Math.max(x, Math.abs(v.x)); y = Math.max(y, Math.abs(v.y))
  }
  return { x, y }
}

describe('weapons are held edge on, guard along the arm', () => {
  it.each(['sword', 'dagger', 'greatsword', 'axe', 'hammer', 'scythe'] as const)('%s', (held) => {
    for (const edge of held === 'sword' ? [0, 2, 5] : [0]) {
      const r = reach(buildHumanoid({ ...labHeroLook('m'), held, edge }).mesh, 'weapon', 0.02)
      expect(r.y).toBeGreaterThan(0.05)
      expect(r.y / r.x, `edge ${edge}`).toBeGreaterThan(1.5)
    }
  })

  it('the off hand\'s dagger', () => {
    const r = reach(buildHumanoid({ ...labHeroLook('m'), held: 'dagger', off: 'dagger' }).mesh, 'offhand', 0.02)
    expect(r.y / r.x).toBeGreaterThan(1.5)
  })

  it.each([['sword', 'hero-m', 'fine'], ['sword', 'hero-m', 'low'], ['dagger', 'enemy-goblin', 'fine'], ['dagger', 'enemy-goblin', 'low']] as const)('the sculpted %s (%s, %s)', async (held, who, dir) => {
    const b = readFileSync(resolve(__dirname, `../../art-3d/sculpt/${dir}/${who}.glb`))
    const g = await new Promise<ReturnType<typeof readSculpt>>((res, rej) => new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '', s => res(readSculpt(held, s.scene)), rej))
    const sk = buildHumanoid({ ...labHeroLook('m'), held }).mesh.skeleton
    const inv = sk.boneInverses[sk.bones.findIndex(x => x.name === 'weapon')]!
    const v = new Vector3()
    let x = 0, y = 0
    for (let i = 0; i < g.pos.length; i += 3) {
      if (g.joints[g.joint[i / 3 * 4]!] !== 'weapon') continue
      v.fromArray(g.pos, i).applyMatrix4(inv)
      if (v.z > 0.02) { x = Math.max(x, Math.abs(v.x)); y = Math.max(y, Math.abs(v.y)) }
    }
    expect(y / x).toBeGreaterThan(1.5)
  })
})

// The owner, 2026-12-24: the herbalist held the bottle by its belly. A hand closes round the throat, and the belly hangs below it.
describe('a flask is held by its throat', () => {
  /** How far the bottle reaches from its own middle line, and where its belly hangs, over a stretch of the weapon's Z. */
  const wide = (pts: Vector3[], from: number, to: number): number => Math.max(...pts.filter(p => p.z >= from && p.z <= to).map(p => Math.hypot(p.x, p.y)))
  const check = (pts: Vector3[]): void => {
    expect(Math.max(...pts.map(p => p.z)), 'the cork stands over the thumb').toBeGreaterThan(0.07)
    expect(wide(pts, -0.055, 0.069), 'the neck is thin where the fist closes').toBeLessThan(0.05)
    expect(wide(pts, -0.2, -0.09), 'the belly').toBeGreaterThan(0.07)
    expect(Math.min(...pts.map(p => p.z)), 'and it hangs below the hand').toBeLessThan(-0.18)
  }
  const inHand = (m: SkinnedMesh): Vector3[] => {
    const i = m.skeleton.bones.findIndex(b => b.name === 'weapon')
    const p = m.geometry.attributes.position as BufferAttribute, j = m.geometry.attributes.skinIndex as BufferAttribute
    const out: Vector3[] = []
    for (let k = 0; k < p.count; k++) if (j.getX(k) === i) out.push(new Vector3().fromBufferAttribute(p, k).applyMatrix4(m.skeleton.boneInverses[i]!))
    return out
  }
  it('drawn', () => check(inHand(buildHumanoid({ ...labHeroLook('m'), held: 'flask' }).mesh)))
  it.each(['high', 'low'] as const)('sculpted, %s poly', async (level) => {
    const g = (await readKitFile(level)).get('held_flask')!
    const pts: Vector3[] = []
    for (let i = 0; i < g.pos.length; i += 3) pts.push(new Vector3().fromArray(g.pos, i))
    check(pts)
  })
})

// The owner, 2026-12-24: every staff lay back over the shoulder with its foot in the air. A wizard's or a druid's staff stands
// upright beside the body, its foot on the ground, the fist round it at the chest.
describe('a staff at rest is planted beside the body', () => {
  const mages = labCharacters().filter(c => sculptLook(c.id)?.held === 'staff')
  it('finds them', () => expect(mages.length).toBeGreaterThan(8))

  it.each(mages.map(c => [c.id, c] as const))('%s', (_id, c) => {
    const u = labUnit(c)
    const v = makeRigView(u, sculptLook(c.id)!)
    const anims = labAnims(c, v)
    const wb = v.rig.bones.weapon!
    const foot = new Vector3(), top = new Vector3(), fist = new Vector3(), q = new Vector3()
    // The shaft's lowest corner in the hand: what must reach the ground.
    const m = v.rig.mesh
    const i = m.skeleton.bones.findIndex(b => b.name === 'weapon')
    const p = m.geometry.attributes.position as BufferAttribute, j = m.geometry.attributes.skinIndex as BufferAttribute
    let low = 0
    for (let k = 0; k < p.count; k++) if (j.getX(k) === i) low = Math.min(low, q.fromBufferAttribute(p, k).applyMatrix4(m.skeleton.boneInverses[i]!).z)
    const headIx = m.skeleton.bones.findIndex(b => b.name === 'head')
    const hat: number[] = []
    for (let k = 0; k < p.count; k++) if (j.getX(k) === headIx) hat.push(k)
    for (const id of ['idle', 'walk']) {
      const a = anims.find(x => x.id === id)!
      let time = 0
      for (let t = 0; t < Math.min(a.period, 2.4); t += 1 / 20, time += 1 / 20) {
        driveAnim(c, v, u, a, t)
        animate(v, u, 0, 0, time, 1 / 20)
        if (time < 0.6) continue
        v.rig.root.updateMatrixWorld(true)
        const ground = groundAt(v.rig.root.position.x, v.rig.root.position.z), sc = v.scale
        wb.localToWorld(foot.set(0, 0, low)); wb.localToWorld(top.set(0, 0, 0.8)); wb.localToWorld(fist.set(0, 0, 0))
        const up = top.clone().sub(foot).normalize().y
        const at = `${a.id} ${t.toFixed(2)}`
        expect(up, `${at}: upright`).toBeGreaterThan(id === 'idle' ? 0.985 : 0.95)
        expect((foot.y - ground) / sc, `${at}: its foot off the ground`).toBeLessThan(id === 'idle' ? 0.05 : 0.2)
        expect((foot.y - ground) / sc, `${at}: its foot in the ground`).toBeGreaterThan(-0.05)
        expect((fist.y - ground) / sc, `${at}: the fist at the chest`).toBeGreaterThan(0.5)
        // Clear of the head and whatever is on it, all the way up.
        const axis = top.clone().sub(foot).normalize()
        let near = Infinity
        for (const h of hat) {
          v.rig.mesh.getVertexPosition(h, q)
          v.rig.mesh.localToWorld(q).sub(foot)
          const along = q.dot(axis)
          if (along < 0 || along > 1.36 * sc) continue
          near = Math.min(near, q.addScaledVector(axis, -along).length() / sc)
        }
        expect(near, `${at}: clear of the head`).toBeGreaterThan(0.03)
      }
    }
    for (const a of anims.filter(x => x.kind === 'attack')) {
      let deep = 0, time = 0
      for (let t = 0; t < a.period; t += 1 / 20, time += 1 / 20) {
        driveAnim(c, v, u, a, t)
        animate(v, u, 0, 0, time, 1 / 20)
        v.rig.root.updateMatrixWorld(true)
        wb.localToWorld(foot.set(0, 0, low))
        deep = Math.min(deep, (foot.y - groundAt(v.rig.root.position.x, v.rig.root.position.z)) / v.scale)
      }
      expect(deep, `${a.id}: its foot in the ground`).toBeGreaterThan(-0.08)
    }
  }, 30_000)
})

// The owner, 2026-12-25: on a bench the staff went through the lap and the head.
describe('a staff beside somebody who sits', () => {
  // (Goblins sit on no bench: by a fire they squat or huddle.)
  const mages = labCharacters().filter(c => sculptLook(c.id)?.held === 'staff' && sculptLook(c.id)?.ears !== 'goblin')
  it.each(mages.map(c => [c.id, c] as const))('%s', (_id, c) => {
    const u = labUnit(c), v = makeRigView(u, sculptLook(c.id)!)
    const m = v.rig.mesh, p = m.geometry.attributes.position as BufferAttribute, j = m.geometry.attributes.skinIndex as BufferAttribute
    const names = m.skeleton.bones.map(b => b.name)
    // Everything of him but the arm that holds it and what is in his hands.
    const body: number[] = []
    for (let k = 0; k < p.count; k++) if (!/^(weapon|offhand|armR|foreR|handR|gripR|cape2?)$/.test(names[j.getX(k)]!)) body.push(k)
    const foot = new Vector3(), top = new Vector3(), q = new Vector3()
    for (const id of ['town:sit', 'town:sitDrink', 'town:sitSmoke', 'town:sitEat', 'town:doze']) {
      const a = labAnims(c, v).find(x => x.id === id)!
      for (let t = 0, time = 0; t < 2.4; t += 1 / 10) {
        // (A town's staff-bearer has the mug in the left hand: the loop mirrored.)
        driveAnim(c, v, u, a, t); v.loop = townLoop(v.set, id.slice(5), id !== 'town:sit')
        for (let i = 0; i < 6; i++, time += 1 / 60) animate(v, u, 0, 0, time, 1 / 60)
        if (t < 0.8) continue
        v.rig.root.updateMatrixWorld(true)
        const wb = v.rig.bones.weapon!, sc = v.scale
        wb.localToWorld(foot.set(0, 0, -0.62)); wb.localToWorld(top.set(0, 0, 0.8))
        const at = `${id} ${t.toFixed(1)}`, off = (foot.y - groundAt(0, 0)) / sc
        expect(Math.abs(off), `${at}: its foot on the ground`).toBeLessThan(0.06)
        // In front of the bench's plank (`townProps.ts`), or at its side.
        const local = v.rig.root.worldToLocal(foot.clone())
        expect(local.z, `${at}: in front of the bench`).toBeGreaterThan(0.24)
        const len = top.distanceTo(foot), axis = top.sub(foot).normalize()
        let near = Infinity, who = ''
        for (const h of body) {
          m.getVertexPosition(h, q); m.localToWorld(q).sub(foot)
          const along = q.dot(axis)
          if (along < 0 || along > len) continue
          const d = q.addScaledVector(axis, -along).length() / sc
          if (d < near) { near = d; who = names[j.getX(h)]! }
        }
        expect(near, `${at}: clear of ${who}`).toBeGreaterThan(0.03)
      }
    }
  }, 30_000)
})

// The owner, 2026-12-24: the bow lay crosswise in the fist with its arrow already on the string. The bow is in the left hand, the
// arrow in the right; it is put on the string before the string is drawn.
describe('an archer holds a bow as archers do', () => {
  const archers = labCharacters().filter(c => sculptLook(c.id)?.held === 'bow')
  it('finds them', () => expect(archers.length).toBeGreaterThan(4))

  it.each(archers.map(c => [c.id, c] as const))('%s', (_id, c) => {
    const u = labUnit(c), v = makeRigView(u, sculptLook(c.id)!)
    const b = v.rig.bones, sc = v.scale
    const fist = (h: 'handL' | 'handR'): Vector3 => b[h]!.localToWorld(new Vector3(0, -0.05, 0.015))
    const inBow = (p: Vector3): Vector3 => b.weapon!.worldToLocal(p.clone())
    const body = (p: Vector3): Vector3 => v.rig.bones.torso!.worldToLocal(p.clone())
    const anims = labAnims(c, v)
    const run = (id: string, see: (t: number) => void): void => {
      const a = anims.find(x => x.id === id)!
      for (let t = 0, time = 0; t < a.period; t += 1 / 60, time += 1 / 60) {
        driveAnim(c, v, u, a, t); animate(v, u, 0, 0, time, 1 / 60); v.rig.root.updateMatrixWorld(true); see(t)
      }
    }
    run('idle', (t) => {
      if (t < 0.5) return
      // Bow left (+X of a figure facing +Z), arrow right, its shaft through the right fist, its point low.
      expect(body(fist('handR')).x).toBeGreaterThan(0.1)
      expect(body(fist('handL')).x).toBeLessThan(-0.1)
      const nock = b.nock!.getWorldPosition(new Vector3()), tip = b.nock!.localToWorld(new Vector3(0, 0, 0.7))
      const off = new Line3(nock, tip).closestPointToPoint(fist('handL'), true, new Vector3()).distanceTo(fist('handL')) / sc
      expect(off, 'the arrow in the right fist').toBeLessThan(0.02)
      expect(tip.y).toBeLessThan(nock.y)
      // The bow's limbs run up and down past the leg, never level; its aim runs on from the forearm.
      expect(Math.abs(new Vector3(0, 1, 0).transformDirection(b.weapon!.matrixWorld).y)).toBeGreaterThan(0.6)
      const arm = fist('handR').sub(b.foreR!.getWorldPosition(new Vector3())).normalize()
      expect(new Vector3(0, 0, 1).transformDirection(b.weapon!.matrixWorld).dot(arm)).toBeGreaterThan(0.8)
      expect(Math.abs(inBow(nock).x)).toBeGreaterThan(0.15)
    })
    // The string lies against the inside of the left lower arm while nobody draws it (owner, 2026-12-24: it ran through the arm).
    const stringGap = (): { gap: number; inside: boolean } => {
      const el = inBow(b.foreR!.getWorldPosition(new Vector3())), wr = inBow(b.handR!.getWorldPosition(new Vector3()))
      let gap = Infinity, inside = true
      for (const [n, tip] of [['strU', -BOW_TIP], ['strL', BOW_TIP]] as const) {
        for (let i = 0; i <= 40; i++) {
          const q = inBow(b[n]!.localToWorld(new Vector3(0, tip * i / 40, 0)))
          const on = new Line3(el, wr).closestPointToPoint(q, true, new Vector3())
          const d = q.distanceTo(on)
          if (d < gap) { gap = d; inside = q.x < on.x }
        }
      }
      return { gap, inside }
    }
    for (const id of ['idle', 'walk', 'run']) {
      run(id, (t) => {
        if (t < 0.5) return
        const { gap, inside } = stringGap()
        expect(gap, `${id}: clear of the arm`).toBeGreaterThan(0.06)
        expect(gap, `${id}: but on it`).toBeLessThan(0.1)
        expect(inside, `${id}: on the inside`).toBe(true)
      })
    }
    // The shot: first the arrow is on the string, the string still at rest; then hand, string and nock go back together.
    let nockedAt = -1, drawnAt = -1
    run('attack:0', (t) => {
      if (b.nock!.scale.x < 0.5 || drawnAt >= 0 && t > drawnAt + 0.05) return
      const n = b.nock!.position, h = inBow(fist('handL'))
      const onString = Math.hypot(h.x - n.x, h.y - n.y, h.z - n.z) < 0.05 && Math.abs(n.x) < 0.05
      if (nockedAt < 0 && onString) { nockedAt = t; expect(n.z, 'nocked before it is drawn').toBeGreaterThan(-0.22) }
      if (nockedAt >= 0 && n.z < -0.36) { drawnAt = t; expect(onString, 'the hand has the string').toBe(true) }
    })
    expect(nockedAt).toBeGreaterThan(0)
    expect(drawnAt).toBeGreaterThan(nockedAt)
  }, 30_000)
})
