import { Triangle, Vector3, type BufferAttribute, type SkinnedMesh } from 'three'
import { animate } from '@/game/gfx/rigs/anim'
import type { RigView } from '@/game/gfx/rigs/index'
import { driveAnim, type LabAnim, type LabChar } from '@/game/gfx/rigs/labCatalogue'
import type { Unit } from '@/game/sim/types'

/**
 * How much of what a figure holds passes through its own body (the owner, 2026-12-24: "clips the scythe through his own body").
 * The held thing is sampled every 3 cm; a sample is inside where the body's closed pieces wind round it.
 */
const BODY = /^(hips|torso|neck|head|legL|legR|shinL|shinR|lids|mouth)$/
const HELD = /^(weapon)$/

export interface Clipping { id: string; /** The most of the weapon inside at once, metres. */ worst: number; at: number; /** Which part of the body. */ in: string; frames: number }

export const weaponClipping = (c: LabChar, v: RigView, u: Unit, anims: LabAnim[], dt = 1 / 30, held = HELD): Clipping[] => {
  const m = v.rig.mesh as SkinnedMesh
  const p = m.geometry.attributes.position as BufferAttribute, j = m.geometry.attributes.skinIndex as BufferAttribute, w = m.geometry.attributes.skinWeight as BufferAttribute, ix = m.geometry.index!
  const names = m.skeleton.bones.map(b => b.name)
  const boneOf = (i: number): string => { let b = 0; for (let k = 1; k < 4; k++) if (w.getComponent(i, k) > w.getComponent(i, b)) b = k; return names[j.getComponent(i, b)]! }
  const body: number[] = [], grip = v.rig.bones.weapon!, pts: Vector3[] = [], where: string[] = []
  const T = new Triangle(), rest = new Vector3(), inv = m.skeleton.boneInverses[names.indexOf('weapon')]!
  for (let t = 0; t < ix.count; t += 3) {
    const a = ix.getX(t), b = ix.getX(t + 1), d = ix.getX(t + 2), n = boneOf(a)
    if (BODY.test(n)) { body.push(a, b, d); where.push(n) } else if (held.test(n) && n === 'weapon') {
      T.setFromAttributeAndIndices(p, a, b, d)
      const s = Math.max(1, Math.ceil(Math.max(T.a.distanceTo(T.b), T.b.distanceTo(T.c), T.c.distanceTo(T.a)) / 0.03))
      for (let q = 0; q <= s; q++) for (let r = 0; r <= s - q; r++) {
        rest.copy(T.a).multiplyScalar((s - q - r) / s).addScaledVector(T.b, q / s).addScaledVector(T.c, r / s).applyMatrix4(inv)
        // (In the bone's own space; the fist and what is in it do not count.) One sample a 3 cm cell.
        if (Math.abs(rest.z) > 0.1 && !pts.some(x => x.distanceTo(rest) < 0.03)) pts.push(rest.clone())
      }
    }
  }
  const used = [...new Set(body)], P = new Float32Array(p.count * 3), q = new Vector3(), out: Clipping[] = []
  let time = 0
  for (const an of anims) {
    const r: Clipping = { id: an.id, worst: 0, at: 0, in: '', frames: 0 }
    driveAnim(c, v, u, anims[0]!, 0); u.action = null; u.anim = 'idle'
    for (let k = 0; k < 40; k++) animate(v, u, 0, 0, time += dt, dt)
    for (let t = 0; t < an.period; t += dt) {
      driveAnim(c, v, u, an, t)
      animate(v, u, 0, 0, time += dt, dt)
      v.rig.root.updateMatrixWorld(true)
      if (grip.scale.x < 0.5) continue
      for (const i of used) { m.getVertexPosition(i, q); q.toArray(P, i * 3) }
      const cells = new Set<string>()
      const hit: Record<string, number> = {}
      for (const s of pts) {
        q.copy(s).applyMatrix4(grip.matrixWorld)
        m.worldToLocal(q)
        let wind = 0, piece = ''
        for (let f = 0; f < body.length; f += 3) {
          const a = body[f]! * 3, b = body[f + 1]! * 3, d = body[f + 2]! * 3
          const ay = P[a + 1]! - q.y, by = P[b + 1]! - q.y, dy = P[d + 1]! - q.y
          if ((ay > 0) === (by > 0) && (by > 0) === (dy > 0)) continue
          const az = P[a + 2]! - q.z, bz = P[b + 2]! - q.z, dz = P[d + 2]! - q.z
          const u1 = by * dz - bz * dy, u2 = dy * az - dz * ay, u3 = ay * bz - az * by
          if (!((u1 > 0 && u2 > 0 && u3 > 0) || (u1 < 0 && u2 < 0 && u3 < 0))) continue
          const x = (P[a]! * u1 + P[b]! * u2 + P[d]! * u3) / (u1 + u2 + u3)
          if (x > q.x) { wind += u1 > 0 ? 1 : -1; if (!piece) piece = where[f / 3]! }
        }
        if (wind !== 0) { const cell = `${Math.round(s.z / 0.03)}`; if (!cells.has(cell)) { cells.add(cell); hit[piece] = (hit[piece] ?? 0) + 1 } }
      }
      const len = cells.size * 0.03
      if (len > 0.031) r.frames++
      if (len > r.worst) { r.worst = len; r.at = t; r.in = Object.entries(hit).sort((a, b) => b[1] - a[1])[0]![0] }
    }
    out.push(r)
  }
  return out
}
