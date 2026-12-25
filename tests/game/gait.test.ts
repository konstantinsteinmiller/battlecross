import { describe, expect, it } from 'vitest'
import { Vector3 } from 'three'
import { animate } from '@/game/gfx/rigs/anim'
import { disposeRigView, makeRigView, type RigView } from '@/game/gfx/rigs/index'
import { labCharacters, labUnit } from '@/game/gfx/rigs/labCatalogue'
import { pace, running } from '@/game/gfx/rigs/gait'
import type { Unit } from '@/game/sim/types'

/**
 * Walking and running (owner, 2026-12-25: "better walk animations that look like a realistic human movement"): the figures are walked
 * along a line and measured, as they are on the screen. Before, the foot under the weight slid nine tenths of the way walked.
 */
const DT = 1 / 120
const at = (v: RigView, b: string): Vector3 => v.rig.bones[b]!.getWorldPosition(new Vector3())

interface Frame { z: number; t: number; soles: Vector3[]; ankleL: Vector3; ankleR: Vector3; hips: Vector3; head: Vector3; handL: Vector3; handR: Vector3; pelvis: number; chest: number; face: number }
const _v = new Vector3()
/** Which way a bone looks round the vertical, off the way he goes. */
const yawOf = (v: RigView, b: string): number => { _v.set(0, 0, 1).transformDirection(v.rig.bones[b]!.matrixWorld); return Math.atan2(_v.x, _v.z) }

/** Somebody on his way along +Z: `speedAt` his speed at a time. */
const go = (id: string, speedAt: (t: number) => number, secs: number, from = 0): { v: RigView; u: Unit; frames: Frame[] } => {
  const c = labCharacters().find(x => x.id === id)!
  const u = labUnit(c)
  const v = makeRigView(u, undefined, null)
  u.facing = v.yaw = 0
  const frames: Frame[] = []
  const k = v.l1 + v.l2 > 0 ? (v.l1 + v.l2) / 0.315 : 1
  let z = 0
  for (let t = 0; t < secs; t += DT) {
    const sp = speedAt(t)
    u.anim = sp > 0.05 ? 'walk' : 'idle'
    u.vx = 0; u.vz = sp
    z += sp * DT
    u.x = 0; u.z = z
    animate(v, u, 0, z, t, DT)
    v.rig.root.updateMatrixWorld(true)
    if (t < from) continue
    const sole = (b: string): Vector3[] => [[0.092, 1], [-0.055, 1]].map(([f]) => v.rig.bones[b]!.localToWorld(new Vector3(0, -0.055 * k, f! * k)))
    frames.push({ z, t, soles: [...sole('footL'), ...sole('footR')], ankleL: at(v, 'footL'), ankleR: at(v, 'footR'), hips: at(v, 'hips'), head: at(v, 'head'), handL: at(v, 'handL'), handR: at(v, 'handR'), pelvis: yawOf(v, 'hips'), chest: yawOf(v, 'torso'), face: yawOf(v, 'head') })
  }
  return { v, u, frames }
}
/** How far the stillest point that touches the ground moves over it, as a share of the way gone while one does. */
const slip = (f: Frame[], scale: number): number => {
  let slid = 0
  let way = 0
  for (let i = 1; i < f.length; i++) {
    const a = f[i - 1]!
    const b = f[i]!
    let least = Infinity
    b.soles.forEach((p, j) => { if (p.y < 0.012 * scale) least = Math.min(least, Math.hypot(p.x - a.soles[j]!.x, p.z - a.soles[j]!.z)) })
    if (least === Infinity) continue
    slid += least
    way += b.z - a.z
  }
  return slid / Math.max(way, 1e-6)
}
const corr = (a: number[], b: number[]): number => {
  const m = (x: number[]): number => x.reduce((s, q) => s + q, 0) / x.length
  const ma = m(a)
  const mb = m(b)
  let ab = 0, aa = 0, bb = 0
  a.forEach((q, i) => { ab += (q - ma) * (b[i]! - mb); aa += (q - ma) ** 2; bb += (b[i]! - mb) ** 2 })
  return ab / Math.sqrt(aa * bb)
}
const walkers = labCharacters().filter((c) => {
  const v = makeRigView(labUnit(c), undefined, null)
  const ok = v.family === 'humanoid' && v.l2 > 0
  disposeRigView(v)
  return ok
}).map(c => c.id)
const WHO = ['hero-m', 'hero-f', ...walkers.filter(id => /goblin$|villager$|farmer|golem|ogre|elder/i.test(id))]

describe('walking and running', () => {
  it('a foot that is down stays where it stands, for every body on two legs, from a stroll to a run', () => {
    const bad: string[] = []
    expect(walkers.length).toBeGreaterThan(60)
    for (const id of walkers) for (const sp of [1.4, 3.5]) {
      const { v, frames } = go(id, () => sp, 1.6, 0.8)
      const s = slip(frames, v.scale)
      // (Short legs run at a stroll's speed; a treant's feet are roots, wider than any sole; the Grove Shaman is the
      // smallest of them and the fastest, 3.4 m/s on legs a hand long: it still slips a little.)
      if (s > (id.endsWith('groveShaman') ? 0.43 : /reant/.test(id) ? 0.34 : pace(v, sp) < 5 ? 0.08 : 0.26)) bad.push(`${id} at ${sp}: slides ${(s * 100).toFixed(0)} %`)
      const low = Math.min(...frames.flatMap(f => f.soles.map(p => p.y))) / v.scale
      if (low < -0.045) bad.push(`${id} at ${sp}: ${low.toFixed(3)} under the ground`)
      disposeRigView(v)
    }
    expect(bad).toEqual([])
  })

  it('the arms swing against the legs, the chest turns against the hips, and the head looks ahead', () => {
    for (const id of WHO) for (const sp of [1.4, 4]) {
      const { v, frames } = go(id, () => sp, 2, 0.7)
      const name = `${id} at ${sp}`
      const legs = frames.map(f => f.ankleL.z - f.ankleR.z)
      expect(corr(legs, frames.map(f => f.pelvis)) * Math.sign(frames[0]!.ankleL.x - frames[0]!.ankleR.x), `${name}: the pelvis goes with the leg in front`).toBeLessThan(-0.7)
      expect(corr(frames.map(f => f.pelvis), frames.map(f => f.chest)), `${name}: chest against pelvis`).toBeLessThan(-0.7)
      if (v.held === 'none' && v.off === 'none') {
        expect(corr(legs, frames.map(f => f.handL.z - f.z)), `${name}: left arm`).toBeLessThan(-0.6)
        expect(corr(legs, frames.map(f => f.handR.z - f.z)), `${name}: right arm`).toBeGreaterThan(0.6)
      }
      expect(Math.max(...frames.map(f => Math.abs(f.face))), `${name}: the head`).toBeLessThan(0.09)
      disposeRigView(v)
    }
  })

  it('a walk is highest over the straight leg, a run lowest over the bent one, with both feet off the ground between', () => {
    for (const [sp, run] of [[1.4, false], [4.6, true]] as const) {
      const { v, frames } = go('hero-m', () => sp, 2, 0.7)
      expect(running(pace(v, sp)) > 0.9).toBe(run)
      // Feet side by side: the middle of a step's stand.
      const mid = frames.filter(f => Math.abs(f.ankleL.z - f.ankleR.z) < 0.04).map(f => f.hips.y)
      const ys = frames.map(f => f.hips.y)
      const mean = ys.reduce((a, b) => a + b, 0) / ys.length
      const m = mid.reduce((a, b) => a + b, 0) / mid.length
      if (run) expect(m).toBeLessThan(mean); else expect(m).toBeGreaterThan(mean)
      const air = frames.filter(f => Math.min(...f.soles.map(p => p.y)) > 0.02).length / frames.length
      if (run) expect(air).toBeGreaterThan(0.1); else expect(air).toBeLessThan(0.02)
      disposeRigView(v)
    }
  })

  it('setting off, changing pace and stopping are smooth: nothing jumps from one frame to the next', () => {
    for (const id of WHO) {
      const plan = (t: number): number => (t < 0.4 ? 0 : t < 1.4 ? 1.4 : t < 2.4 ? 4 : t < 3 ? 1.4 : 0)
      const { v, frames } = go(id, plan, 3.6, 0.1)
      let most = 0
      for (let i = 1; i < frames.length; i++) {
        const a = frames[i - 1]!
        const b = frames[i]!
        for (const n of ['ankleL', 'ankleR', 'handL', 'handR', 'head'] as const) most = Math.max(most, Math.hypot(b[n].x - a[n].x, b[n].y - a[n].y, b[n].z - a[n].z - (b.z - a.z)) / DT / v.scale)
      }
      // (A runner's foot passes him at about twice his own speed.)
      expect(most, `${id}: ${most.toFixed(1)} m/s`).toBeLessThan(15)
      disposeRigView(v)
    }
  })
})
