import { Matrix4, Quaternion, Vector3, type BufferAttribute, type BufferGeometry, type Object3D } from 'three'
import type { Rig } from '../kit'

/**
 * ─── A body on the ground (#306) ─────────────────────────────────────────────
 *
 * Whoever lies or rolls touches the ground with whatever is lowest of him, and that differs from body to body (a pack, a beard, a golem's
 * fists). So each bone keeps a few points of its own skin, its outermost ones, worked out once per model; `lowest` says how deep they are,
 * `limbsUp` turns an arm, a leg or the head out of the ground at its joint. Only while a body falls, lies or rolls.
 */

/** What lies loose or is laid flat by itself (`layDown`), or is only a face. */
const LOOSE = /^(weapon|offhand|cape|string|arrow|lid|brow|mouth|jaw|grip|hem|skirt|robe)/
const WAYS = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, -1, 0], [0, 1, 1], [0, 1, -1], [1, 0, 1], [1, 0, -1]].flatMap(([x, y, z]) => [new Vector3(x, y, z), new Vector3(-x!, -y!, -z!)])

type Hull = ReadonlyMap<string, readonly Vector3[]>
const hulls = new WeakMap<BufferGeometry, Hull>()
const _m = new Matrix4(), _inv = new Matrix4(), _p = new Vector3(), _c = new Vector3(), _a = new Vector3(), _q = new Quaternion()

/** Every bone's outermost points, in its own space. */
const hullOf = (r: Rig): Hull => {
  const g = r.mesh.geometry
  const known = hulls.get(g)
  if (known) return known
  const p = g.attributes.position as BufferAttribute, si = g.attributes.skinIndex as BufferAttribute, sw = g.attributes.skinWeight as BufferAttribute
  const { bones, boneInverses } = r.mesh.skeleton
  const best = new Map<number, { d: number[]; i: number[] }>()
  for (let i = 0; i < p.count; i++) {
    let k = 0
    for (let n = 1; n < 4; n++) if (sw.getComponent(i, n) > sw.getComponent(i, k)) k = n
    const b = si.getComponent(i, k)
    if (LOOSE.test(bones[b]!.name)) continue
    let e = best.get(b)
    if (!e) { e = { d: WAYS.map(() => -Infinity), i: WAYS.map(() => 0) }; best.set(b, e) }
    _p.fromBufferAttribute(p, i)
    for (let n = 0; n < WAYS.length; n++) { const d = WAYS[n]!.dot(_p); if (d > e.d[n]!) { e.d[n] = d; e.i[n] = i } }
  }
  const hull = new Map<string, Vector3[]>()
  for (const [b, e] of best) {
    _m.multiplyMatrices(boneInverses[b]!, r.mesh.bindMatrix)
    hull.set(bones[b]!.name, [...new Set(e.i)].map(i => new Vector3().fromBufferAttribute(p, i).applyMatrix4(_m)))
  }
  hulls.set(g, hull)
  return hull
}

/** How high the lowest point of these bones is over the root (rig units), the whole body tipped by `pitch` about it. The bones' matrices
 *  must be this frame's. */
const under = (r: Rig, h: Hull, names: Iterable<string>, pitch: number): number => {
  const cp = Math.cos(pitch), sp = Math.sin(pitch)
  let low = Infinity
  for (const n of names) {
    const pts = h.get(n), b = r.bones[n]
    if (!pts || !b) continue
    _m.multiplyMatrices(_inv, b.matrixWorld)
    for (const q of pts) { _p.copy(q).applyMatrix4(_m); low = Math.min(low, _p.y * cp - _p.z * sp) }
  }
  return low
}

/** What an animal lies on: not the leg that is folded under it. */
export const TRUNK: readonly string[] = ['body', 'rump', 'torso', 'hips']

/** The lowest point of the whole body (or of these bones) over its root, tipped by `pitch`. */
export const lowest = (r: Rig, pitch = 0, only?: readonly string[]): number => {
  // (A dismissed summon shrinks to nothing.)
  if (r.root.scale.y < 0.01) return 0
  const h = hullOf(r)
  r.root.updateMatrixWorld(true)
  _inv.copy(r.root.matrixWorld).invert()
  const low = under(r, h, only ?? h.keys(), pitch)
  return low === Infinity ? 0 : low
}

const LIMBS: ReadonlyArray<readonly string[]> = [['armL', 'foreL', 'handL'], ['armR', 'foreR', 'handR'], ['legL', 'shinL', 'footL'], ['legR', 'shinR', 'footR'],
  ...['FL', 'FR', 'BL', 'BR'].map(k => ['leg' + k, 'shin' + k, 'foot' + k, 'toe' + k]), ['neck', 'neck2', 'head'], ['head'], ['tail1', 'tail2', 'tail3'], ['wingL', 'wing2L', 'wing3L', 'wing4L'], ['wingR', 'wing2R', 'wing3R', 'wing4R'], ['tail'], ['hairB']]
/** How deep something may press into the grass (rig units). */
const GRASS = 0.03

/** A lying body's arms, legs and head come up out of the ground at the shoulder, the hip, the neck; `w` how much it lies, `up` how much
 *  higher the whole of it is drawn. */
export const limbsUp = (r: Rig, w: number, up = 0): void => {
  if (w <= 0 || r.root.scale.y < 0.01) return
  const h = hullOf(r)
  r.root.updateMatrixWorld(true)
  _inv.copy(r.root.matrixWorld).invert()
  for (const limb of LIMBS) {
    const top: Object3D | undefined = r.bones[limb[0]!]
    // (The Hydra's necks are laid down by its own pose.)
    if (!top?.parent || (limb[0] === 'neck' && r.bones.socket)) continue
    for (let pass = 0; pass < 2; pass++) {
      const low = under(r, h, limb, 0)
      const deep = -GRASS - up - low
      if (!(deep > 0.004) || low === Infinity) break
      // The deepest point, seen from the joint: turned up about the level axis across it.
      let at = Infinity
      for (const n of limb) {
        const pts = h.get(n), b = r.bones[n]
        if (!pts || !b) continue
        _m.multiplyMatrices(_inv, b.matrixWorld)
        for (const q of pts) { _p.copy(q).applyMatrix4(_m); if (_p.y < at) { at = _p.y; _c.copy(_p) } }
      }
      _m.multiplyMatrices(_inv, top.matrixWorld)
      _c.sub(_a.setFromMatrixPosition(_m))
      const far = Math.hypot(_c.x, _c.z)
      if (far < 0.05) break
      const turn = Math.min(0.7, Math.atan2(_c.y + deep, far) - Math.atan2(_c.y, far)) * w
      // (Axis: level, square to the way it points; in the parent's space, which may be mirrored.)
      _a.set(-_c.z / far, 0, _c.x / far)
      _m.multiplyMatrices(_inv, top.parent.matrixWorld)
      const mirrored = _m.determinant() < 0
      _a.transformDirection(_m.invert())
      top.quaternion.premultiply(_q.setFromAxisAngle(_a, mirrored ? -turn : turn))
      top.updateMatrixWorld(true)
    }
  }
}
