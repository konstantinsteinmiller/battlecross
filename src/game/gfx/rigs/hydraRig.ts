import { Matrix4, Quaternion, Vector3, type BufferAttribute, type BufferGeometry } from 'three'
import type { SculptGeo } from '../sculpt/partGeo'

/**
 * ─── The seven necks of the Hydra (owner, 2026-12-29) ────────────────────────
 *
 * "The hydra has only 1 head, needs a full redesign." The fight always had three to seven heads (`sim/bosses/hydra.ts`); now the
 * figure has them. Seven sockets sit round its shoulders; each carries a neck of four joints with a head and a jaw of its own, and
 * under the neck the stump it leaves: raw when it is cut, black when fire has shut it. A neck that is not there is drawn at size 0.
 *
 * ONE neck and head is modelled, on the middle socket (the sculpt too): `repeatHeads` sets copies of it on the other six, so a file
 * holds it once. All necks have the same joints, so they are posed by the same code (`hydra.ts`).
 */

/** The figure's body bone over the ground, as built. */
export const HYDRA_BODY_Y = 0.78
/** A neck's joints lie this far apart; it has four of them. */
export const LINK = 0.28
export const LINKS = 4
export const NECK_LONG = LINK * LINKS

export interface NeckSlot {
  /** Where the neck grows out of the body (from the body bone). */
  readonly p: readonly [number, number, number]
  /** Which way it grows, as built (unit). */
  readonly dir: Vector3
  readonly size: number
}
const slot = (x: number, y: number, z: number, out: number, fore: number, size: number): NeckSlot => ({
  p: [x, y, z], size, dir: new Vector3(Math.sign(x) * Math.sin(out), Math.cos(out) * Math.cos(fore), Math.cos(out) * Math.sin(fore)).normalize()
})
/** The middle one, the two beside it (the three it starts with), the outer pair, the pair behind. */
export const NECKS: readonly NeckSlot[] = [
  { p: [0, 0.4, 0.46], dir: new Vector3(0, 1, 0), size: 1 },
  slot(-0.3, 0.35, 0.4, 0.38, 0.06, 0.94), slot(0.3, 0.35, 0.4, 0.38, 0.06, 0.94),
  slot(-0.47, 0.17, 0.28, 0.85, 0.12, 0.84), slot(0.47, 0.17, 0.28, 0.85, 0.12, 0.84),
  slot(-0.17, 0.44, 0.12, 0.2, -0.2, 0.9), slot(0.17, 0.44, 0.12, 0.2, -0.2, 0.9)
]
export const HEAD_BONES = ['socket', 'neck', 'neck2', 'neck3', 'neck4', 'head', 'jaw', 'cut', 'sear'] as const
export type HeadBone = (typeof HEAD_BONES)[number]
/** The bone of the `k`-th neck. */
export const ofNeck = (b: HeadBone, k: number): string => k ? `${b}_${k}` : b

const Y = new Vector3(0, 1, 0)
/** How each socket is turned, as built. */
export const SOCKET_Q: readonly Quaternion[] = NECKS.map(n => new Quaternion().setFromUnitVectors(Y, n.dir))
/** From the figure's space into each socket's. */
const INTO = NECKS.map((n, k) => new Matrix4().compose(new Vector3(n.p[0], n.p[1] + HYDRA_BODY_Y, n.p[2]), SOCKET_Q[k]!, new Vector3(1, 1, 1)).invert())

const smooth = (lo: number, hi: number, x: number): number => { const k = Math.min(1, Math.max(0, (x - lo) / (hi - lo))); return k * k * (3 - 2 * k) }
const _v = new Vector3()

/** Share out each neck's skin along its joints (in place): the foot of it stays with its socket, the top goes over into the head. */
export const shareNecks = (g: BufferGeometry, bones: readonly { name: string }[]): void => {
  const at = new Map(bones.map((b, i) => [b.name, i]))
  if (!at.has('socket')) return
  const p = g.attributes.position as BufferAttribute, si = g.attributes.skinIndex as BufferAttribute, sw = g.attributes.skinWeight as BufferAttribute
  const slotOf = new Map<number, number>()
  NECKS.forEach((_n, k) => slotOf.set(at.get(ofNeck('neck', k))!, k))
  for (let i = 0; i < p.count; i++) {
    const k = slotOf.get(si.getX(i))
    if (k === undefined || sw.getX(i) < 0.99) continue
    const y = _v.fromBufferAttribute(p, i).applyMatrix4(INTO[k]!).y
    // Six stations up the neck: socket, neck … neck4, head; between two of them the skin belongs to both.
    let n = 0, w = smooth(0, 0.14, y)
    if (w >= 1) for (n = 1; n <= LINKS; n++) { w = smooth(-0.1, 0.1, y - n * LINK); if (w < 1) break }
    if (n > LINKS) { n = LINKS; w = 1 }
    const a = at.get(ofNeck(HEAD_BONES[n]!, k))!, b = at.get(ofNeck(HEAD_BONES[n + 1]!, k))!
    si.setXYZW(i, w > 0.5 ? b : a, w > 0.5 ? a : b, 0, 0)
    sw.setXYZW(i, Math.max(w, 1 - w), Math.min(w, 1 - w), 0, 0)
  }
  si.needsUpdate = sw.needsUpdate = true
}

/** The modelled neck and head set on the other six sockets as well. */
export const repeatHeads = (src: SculptGeo): SculptGeo => {
  const own = new Set<number>()
  src.joints.forEach((n, i) => { if ((HEAD_BONES as readonly string[]).includes(n)) own.add(i) })
  const nv = src.pos.length / 3, nt = src.index.length / 3, slots = NECKS.length
  const to = new Int32Array(nv).fill(-1), verts: number[] = []
  for (let i = 0; i < nv; i++) if (own.has(src.joint[i * 4]!)) { to[i] = verts.length; verts.push(i) }
  const tris: number[] = []
  for (let t = 0; t < nt; t++) if (to[src.index[t * 3]!]! >= 0 && to[src.index[t * 3 + 1]!]! >= 0 && to[src.index[t * 3 + 2]!]! >= 0) tris.push(t)
  const more = verts.length * (slots - 1), all = nv + more
  const grow = <T extends Float32Array | Uint16Array>(a: T, per: number): T => { const o = new (a.constructor as new (n: number) => T)(all * per); o.set(a as never); return o }
  const pos = grow(src.pos, 3), role = grow(src.role, 1), shade = grow(src.shade, 1), col = grow(src.col, 3), joint = grow(src.joint, 4), weight = grow(src.weight, 4)
  const index = new Uint32Array(src.index.length + tris.length * 3 * (slots - 1)), mat = new Uint8Array(nt + tris.length * (slots - 1))
  index.set(src.index); mat.set(src.mat)
  const joints = [...src.joints], m = new Matrix4()
  for (let k = 1; k < slots; k++) {
    const base = nv + verts.length * (k - 1)
    const name = new Map<number, number>()
    for (const j of own) { name.set(j, joints.length); joints.push(ofNeck(src.joints[j] as HeadBone, k)) }
    m.copy(INTO[k]!).invert().multiply(INTO[0]!)
    verts.forEach((v, i) => {
      const o = base + i
      _v.set(src.pos[v * 3]!, src.pos[v * 3 + 1]!, src.pos[v * 3 + 2]!).applyMatrix4(m).toArray(pos, o * 3)
      role[o] = src.role[v]!; shade[o] = src.shade[v]!
      for (let c = 0; c < 3; c++) col[o * 3 + c] = src.col[v * 3 + c]!
      for (let c = 0; c < 4; c++) { const j = src.joint[v * 4 + c]!, w = src.weight[v * 4 + c]!; joint[o * 4 + c] = name.get(j) ?? j; weight[o * 4 + c] = w }
    })
    tris.forEach((t, i) => {
      const o = nt + tris.length * (k - 1) + i
      mat[o] = src.mat[t]!
      for (let c = 0; c < 3; c++) index[o * 3 + c] = base + to[src.index[t * 3 + c]!]!
    })
  }
  return { ...src, pos, role, shade, col, joint, weight, joints, index, mat }
}
