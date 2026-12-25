import { Matrix4, Vector3, type BufferAttribute } from 'three'
import { animate } from '@/game/gfx/rigs/anim'
import { disposeRigView, makeRigView } from '@/game/gfx/rigs/index'
import { driveAnim, labAnims, labUnit, type LabChar } from '@/game/gfx/rigs/labCatalogue'
import type { Look } from '@/game/gfx/rigs/humanoid'
import { dressRig, type Assembled } from '@/game/gfx/sculpt/assemble'

/** How a cape does through a character's animations (#302). Lengths at the figure's own size. */
export interface CapeRun {
  /** Frames looked at, the frames with the cape's outer face inside the body, and the share of its points that were there. */
  frames: number
  bad: number
  share: number
  /** The deepest point, metres, and where. */
  deep: number
  at: string
  /** Per animation: frames, frames with a point more than `TELL` deep. */
  by: Map<string, [number, number]>
  /** The most an edge of the net was drawn out, times its rest length, and where. */
  stretch: number
  drawn: string
  /** Whether any number stopped being one. */
  broken: boolean
}
/** Deeper than this (m) a point is seen to be gone. */
export const TELL = 0.006

const BODY = /^(torso|hips|arm[LR]|fore[LR]|hand[LR]|grip[LR]|leg[LR]|shin[LR]|foot[LR])$/

/** Points all over the cape's outer face, a finger apart, against the body's true faces (not the tables the cloth itself uses), in every animation. */
export const capeRun = (c: LabChar, look: Look, a: Assembled, isCape: (v: number) => boolean, every = 4, only?: RegExp): CapeRun => {
  const u = labUnit(c)
  const v = makeRigView(u, look, null)
  dressRig(v.rig, a)
  const g = a.geometry, pos = g.attributes.position!.array, nor = g.attributes.normal!.array
  const si = g.attributes.skinIndex as BufferAttribute, sw = g.attributes.skinWeight as BufferAttribute, ix = g.index!.array
  const { bones, boneInverses } = v.rig.mesh.skeleton
  const n = pos.length / 3
  const main = (i: number): string => { let b = 0; for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, b)) b = k; return bones[si.getComponent(i, b)]!.name }
  const walls: number[] = []
  /** Points of the cape: three corners and their shares. */
  const cape: number[][] = []
  const top = 0.68
  for (let t = 0; t < ix.length; t += 3) {
    const v = [ix[t]!, ix[t + 1]!, ix[t + 2]!] as const
    if (!v.every(i => isCape(i) && nor[i * 3 + 2]! < -0.2)) continue
    const far = (a: number, b: number): number => Math.hypot(pos[a * 3]! - pos[b * 3]!, pos[a * 3 + 1]! - pos[b * 3 + 1]!, pos[a * 3 + 2]! - pos[b * 3 + 2]!)
    const m = Math.max(1, Math.round(Math.max(far(v[0], v[1]), far(v[1], v[2]), far(v[2], v[0])) / 0.05))
    for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const a = i / m, b = j / m, w = 1 - a - b; if (pos[v[0] * 3 + 1]! * w + pos[v[1] * 3 + 1]! * a + pos[v[2] * 3 + 1]! * b < top) cape.push([...v, w, a, b]) }
  }
  // The shells of the body: closed pieces, so that inside and outside mean something.
  const at = new Map<string, number>()
  const weld = Array.from({ length: n }, (_, i) => { const k = [0, 1, 2].map(q => Math.round(pos[i * 3 + q]! * 1e5)).join(); if (!at.has(k)) at.set(k, i); return at.get(k)! })
  const up = weld.slice()
  const root = (i: number): number => { while (up[i] !== i) i = up[i] = up[up[i]!]!; return i }
  for (let t = 0; t < ix.length; t += 3) for (const k of [1, 2]) up[root(weld[ix[t + k]!]!)] = root(weld[ix[t]!]!)
  const held = new Map<number, boolean>()
  for (let i = 0; i < n; i++) if (isCape(i) || !BODY.test(main(i))) held.set(root(weld[i]!), true)
  const shell: number[] = []
  for (let t = 0; t < ix.length; t += 3) { const r = root(weld[ix[t]!]!); if (!held.get(r)) { walls.push(ix[t]!, ix[t + 1]!, ix[t + 2]!); shell.push(r) } }
  const need = [...new Set([...cape.flatMap(q => q.slice(0, 3)), ...walls])]
  const P = new Float32Array(n * 3), M = bones.map(() => new Matrix4()), p = new Vector3(), e1 = new Vector3(), e2 = new Vector3()
  const out: CapeRun = { frames: 0, bad: 0, share: 0, deep: 0, at: '', by: new Map(), stretch: 1, drawn: '', broken: false }
  const dt = 1 / 60
  const BIN = 0.05, bins = new Map<number, number[]>()
  const binOf = (y: number, z: number): number => Math.floor(y / BIN) * 4096 + Math.floor(z / BIN)
  let time = 0, hits = 0, tick = 0
  for (const an of labAnims(c, v)) {
    if (only && !only.test(an.id)) continue
    const row: [number, number] = [0, 0]
    out.by.set(an.id, row)
    for (let t = 0; t < an.period; t += dt) {
      driveAnim(c, v, u, an, t)
      animate(v, u, 0, 0, time += dt, dt)
      if (an.id === 'react:death' && t > 1.1) break
      if (an.id === 'react:spawn' && t < 0.3) continue
      const k = v.rig.cape
      if (k) {
        const s = Math.cbrt(Math.abs(v.rig.mesh.matrixWorld.determinant()))
        for (let r = 5; r < 35; r++) { const L = Math.hypot(k.p[r * 3]! - k.p[r * 3 - 15]!, k.p[r * 3 + 1]! - k.p[r * 3 - 14]!, k.p[r * 3 + 2]! - k.p[r * 3 - 13]!) / s; const l0 = Math.hypot(k.net.rest[r * 3]! - k.net.rest[r * 3 - 15]!, k.net.rest[r * 3 + 1]! - k.net.rest[r * 3 - 14]!, k.net.rest[r * 3 + 2]! - k.net.rest[r * 3 - 13]!); if (L / l0 > out.stretch) { out.stretch = L / l0; out.drawn = `${an.id} ${t.toFixed(2)} s, node ${r}` } if (!Number.isFinite(L) && !out.broken) { out.broken = true; out.drawn = `not a number: ${an.id} ${t.toFixed(2)}, node ${r}` } }
      }
      if (tick++ % every) continue
      v.rig.root.updateMatrixWorld(true)
      bones.forEach((b, i) => M[i]!.multiplyMatrices(b.matrixWorld, boneInverses[i]!))
      for (const i of need) {
        let X = 0, Y = 0, Z = 0
        for (let q = 0; q < 4; q++) { const w = sw.getComponent(i, q); if (!w) continue; p.fromArray(pos, i * 3).applyMatrix4(M[si.getComponent(i, q)]!); X += p.x * w; Y += p.y * w; Z += p.z * w }
        P[i * 3] = X; P[i * 3 + 1] = Y; P[i * 3 + 2] = Z
      }
      // The faces by where they lie seen from the side, so a point asks only those a ray along X could cross.
      bins.clear()
      for (let w = 0; w < walls.length; w += 3) {
        const ys = [0, 1, 2].map(k => P[walls[w + k]! * 3 + 1]!), zs = [0, 1, 2].map(k => P[walls[w + k]! * 3 + 2]!)
        for (let y = Math.floor(Math.min(...ys) / BIN); y <= Math.floor(Math.max(...ys) / BIN); y++) for (let z = Math.floor(Math.min(...zs) / BIN); z <= Math.floor(Math.max(...zs) / BIN); z++) {
          const key = y * 4096 + z, l = bins.get(key)
          if (l) l.push(w); else bins.set(key, [w])
        }
      }
      const scale = v.scale
      out.frames++; row[0]++
      let gone = 0
      for (const i of cape) {
        const mix = (A: Float32Array | ArrayLike<number>, k: number): number => A[i[0]! * 3 + k]! * i[3]! + A[i[1]! * 3 + k]! * i[4]! + A[i[2]! * 3 + k]! * i[5]!
        const x = mix(P, 0), y = mix(P, 1), z = mix(P, 2)
        const odd = new Set<number>()
        let near = Infinity
        const cand: number[] = []
        for (const w of bins.get(binOf(y, z)) ?? []) {
          const A = walls[w]! * 3, B = walls[w + 1]! * 3, C = walls[w + 2]! * 3
          const ay = P[A + 1]! - y, az = P[A + 2]! - z, by = P[B + 1]! - y, bz = P[B + 2]! - z, cy = P[C + 1]! - y, cz = P[C + 2]! - z
          const u0 = by * cz - bz * cy, v0 = cy * az - cz * ay, w0 = ay * bz - az * by
          if ((u0 < 0 || v0 < 0 || w0 < 0) && (u0 > 0 || v0 > 0 || w0 > 0)) continue
          const d = u0 + v0 + w0
          if (!d || (u0 * P[A]! + v0 * P[B]! + w0 * P[C]!) / d <= x) continue
          const s = shell[w / 3]!
          if (odd.has(s)) odd.delete(s); else odd.add(s)
        }
        if (!odd.size) continue
        for (let w = 0; w < walls.length; w += 3) if (odd.has(shell[w / 3]!)) cand.push(w)
        for (const w of cand) {
          // The face's plane is near enough for a depth.
          const A = walls[w]!, B = walls[w + 1]!, C = walls[w + 2]!
          const cx = (P[A * 3]! + P[B * 3]! + P[C * 3]!) / 3 - x, cy = (P[A * 3 + 1]! + P[B * 3 + 1]! + P[C * 3 + 1]!) / 3 - y, cz = (P[A * 3 + 2]! + P[B * 3 + 2]! + P[C * 3 + 2]!) / 3 - z
          const far = Math.hypot(cx, cy, cz)
          if (far > near + 0.12 * scale) continue
          e1.fromArray(P, B * 3).sub(p.fromArray(P, A * 3)); e2.fromArray(P, C * 3).sub(p); e1.cross(e2)
          const l = e1.length()
          if (l > 1e-9) near = Math.min(near, Math.max(Math.abs((x - p.x) * e1.x + (y - p.y) * e1.y + (z - p.z) * e1.z) / l, far - 0.1 * scale))
        }
        const depth = near / scale
        if (depth > TELL && depth < 1) gone++
        if (depth < 1 && depth > out.deep) { out.deep = depth; out.at = `${an.id} ${t.toFixed(2)} s, at ${[0, 1, 2].map(q => mix(pos, q).toFixed(2)).join(' ')}` }
      }
      hits += gone
      if (gone) { out.bad++; row[1]++ }
    }
  }
  out.share = hits / Math.max(1, out.frames * cape.length)
  disposeRigView(v)
  return out
}
