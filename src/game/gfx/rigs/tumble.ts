import { Matrix4, Quaternion, Vector3, type BufferAttribute, type BufferGeometry } from 'three'
import type { Rig } from '../kit'
import { clamp01, lerp, smooth } from './beats'
import { I, N, type Ch, type Pose, type Spec } from './pose'
import type { RigView } from './index'

/**
 * ─── Going down and getting up (#306) ────────────────────────────────────────
 *
 * Whoever was knocked down or killed tipped over like a plank and swung back up like one. A body does not: the knees give first and
 * the hips drop, then what is above them follows, the arms last and the head after them.
 *
 *   onto the back   (a blow from the front) the knees give, the arms fly forward, he sits down hard, rolls onto his back, the head
 *                   whips after it, the legs settle: one knee up a little, the other flat
 *   onto the face   (from behind) down on both knees, the chest folds over them, the hands go out, he lies with his face turned
 *   up again        from the back he sits up on one hand, gets his feet under him and rises out of the crouch; from his face he
 *                   pushes himself up off his hands first
 *
 * The hips stand as high as the legs under them hold them, and lie as high as the body is thick; the feet stay where they were, so he
 * goes down from them. The keys are joined by a curve, not stop by stop. View only.
 */

type Key = readonly [number, Spec]

const BACK: readonly Key[] = [
  [0.26, { hipRx: -0.1, torRx: 0.3, headRx: 0.2, lLx: -0.95, kL: 1.25, lRx: -0.55, kR: 1, aLx: -1.1, aRx: -0.9, aLz: 0.5, aRz: 0.45, eL: 0.6, eR: 0.7 }],
  [0.5, { hipRx: -0.72, torRx: 0.38, headRx: 0.42, lLx: -1.05, kL: 1.3, lRx: -0.7, kR: 0.9, aLx: 0.1, aRx: -0.5, aLz: 0.7, aRz: 0.8, eL: 0.4, eR: 0.5 }],
  [0.74, { hipRx: -1.46, torRx: -0.02, headRx: -0.3, lLx: -0.75, kL: 1, lRx: -0.3, kR: 0.5, aLx: -0.35, aRx: -0.25, aLz: 1.3, aRz: 1.15, eL: 0.35, eR: 0.3 }],
  [1, { hipRx: -1.54, torRx: 0.02, headRx: -0.08, headRy: 0.55, lLx: -0.62, kL: 1.15, lRx: 0, kR: 0.06, lLz: 0.1, lRz: 0.2, aLx: -0.1, aRx: -0.05, aLz: 1.2, aRz: 1.05, eL: 0.45, eR: 0.25 }]
]
const FACE: readonly Key[] = [
  [0.24, { hipRx: 0.05, torRx: 0.15, headRx: -0.15, lLx: -0.4, kL: 1.05, lRx: -0.25, kR: 0.95, aLx: 0.2, aRx: 0.25, aLz: 0.4, aRz: 0.4, eL: 0.3, eR: 0.3 }],
  [0.46, { hipRx: 0.12, torRx: 0.42, headRx: 0.45, lLx: -0.12, kL: 1.55, lRx: -0.02, kR: 1.45, aLx: -0.15, aRx: -0.1, aLz: 0.25, aRz: 0.25, eL: 0.2, eR: 0.25 }],
  [0.72, { hipRx: 1.02, torRx: 0.38, headRx: 0.05, lLx: -0.55, kL: 0.95, lRx: -0.45, kR: 0.8, aLx: -1.9, aRx: -1.7, aLz: 0.3, aRz: 0.3, eL: 0.7, eR: 0.8 }],
  [1, { hipRx: 1.53, torRx: 0.02, headRx: -0.12, headRy: 0.85, lLx: 0.02, kL: 0.04, lRx: -0.02, kR: 0.1, lLz: 0.14, lRz: 0.2, aLx: -2.5, aRx: -0.35, aLz: 0.5, aRz: 0.5, eL: 0.6, eR: 0.35 }]
]
/** From lying (0) to the feet again (1: the stance itself). */
const UP_BACK: readonly Key[] = [
  [0.34, { hipRx: -0.6, torRx: 0.55, headRx: 0.3, headRy: 0, lLx: -1.35, kL: 1.95, lRx: -0.8, kR: 0.9, lLz: 0.1, lRz: 0.12, aLx: 0.75, aRx: -0.5, aLz: 0.4, aRz: 0.35, eL: 0.15, eR: 0.7 }],
  [0.68, { hipRx: 0.32, torRx: 0.45, headRx: -0.35, headRy: 0, lLx: -1.55, kL: 2.05, lRx: -0.95, kR: 1.85, lLz: 0.14, lRz: 0.14, aLx: -0.4, aRx: -0.45, aLz: 0.35, aRz: 0.35, eL: 0.5, eR: 0.6 }]
]
const UP_FACE: readonly Key[] = [
  [0.36, { hipRx: 1.05, torRx: -0.05, headRx: -0.4, headRy: 0, lLx: -1.25, kL: 1.7, lRx: -0.9, kR: 1.5, aLx: -1.35, aRx: -1.35, aLz: 0.2, aRz: 0.2, eL: 0.2, eR: 0.2 }],
  [0.68, { hipRx: 0.35, torRx: 0.4, headRx: -0.35, headRy: 0, lLx: -1.55, kL: 2.05, lRx: -0.7, kR: 1.75, aLx: -0.4, aRx: -0.45, aLz: 0.35, aRz: 0.35, eL: 0.5, eR: 0.6 }]
]

const USED = [...new Set([...BACK, ...FACE, ...UP_BACK, ...UP_FACE].flatMap(k => Object.keys(k[1]) as Ch[]))]
/** The channels a body has no say in while it falls: they go to nothing. */
const LOOSE: readonly Ch[] = ['hipX', 'hipRz', 'torRz', 'neckRx', 'headRz', 'hLy', 'hLz', 'hRy', 'hRz', 'aLy', 'aRy', 'rootZ', 'rootY', 'pitch', 'roll', 'spin']

const ts = new Float32Array(8), vs = new Float32Array(8)
/** A curve through the values at `ts` (`n` of them) at `t`: smooth, and never past a key it turns round at. */
const curve = (n: number, t: number): number => {
  if (t <= ts[0]!) return vs[0]!
  for (let i = 1; i < n; i++) {
    if (t > ts[i]!) continue
    const h = ts[i]! - ts[i - 1]!, k = (t - ts[i - 1]!) / h
    const d = (vs[i]! - vs[i - 1]!) / h
    const slope = (j: number): number => {
      if (j <= 0 || j >= n - 1) return 0
      const a = (vs[j]! - vs[j - 1]!) / (ts[j]! - ts[j - 1]!), b = (vs[j + 1]! - vs[j]!) / (ts[j + 1]! - ts[j]!)
      return a * b <= 0 ? 0 : 2 * a * b / (a + b)
    }
    const m0 = i === 1 ? d * 0.4 : slope(i - 1), m1 = slope(i), k2 = k * k, k3 = k2 * k
    return (2 * k3 - 3 * k2 + 1) * vs[i - 1]! + (k3 - 2 * k2 + k) * h * m0 + (3 * k2 - 2 * k3) * vs[i]! + (k3 - k2) * h * m1
  }
  return vs[n - 1]!
}

const thick = new WeakMap<BufferGeometry, readonly [number, number]>()
/** How far a body's back and front are from the middle of its hips (rig units), pack and beard and all: how high it lies. */
const thickness = (r: Rig): readonly [number, number] => {
  const g = r.mesh.geometry
  const known = thick.get(g)
  if (known) return known
  const p = g.attributes.position as BufferAttribute, j = g.attributes.skinIndex as BufferAttribute
  const on = new Set(r.mesh.skeleton.bones.flatMap((b, i) => b.name === 'torso' || b.name === 'hips' ? [i] : []))
  const zs: number[] = []
  for (let i = 0; i < p.count; i++) if (on.has(j.getX(i))) zs.push(p.getZ(i))
  zs.sort((a, b) => a - b)
  // (Not its outermost point: a buckle or a spike sinks into the grass.)
  const at = (q: number): number => zs.length ? zs[Math.min(zs.length - 1, Math.floor(zs.length * q))]! : 0.13
  const t: [number, number] = [Math.max(0.08, -at(0.04)), Math.max(0.08, at(0.96))]
  thick.set(g, t)
  return t
}

const from = new Float32Array(N)

/**
 * The pose `P` going down (`k` 0 as it is … 1 lying) and up again (`up` 0 … 1), on its back or its face; `side` (−1, 1) which way its
 * head and its loose limbs fall. Returns how much it lies (0 … 1).
 */
export const tumble = (v: RigView, P: Pose, k: number, up: number, back: boolean, side: number): number => {
  if (k <= 0 || up >= 1) return 0
  from.set(P)
  const down = back ? BACK : FACE, rise = back ? UP_BACK : UP_FACE
  const rising = up > 0
  for (const c of USED) {
    // Mirrored for the other side: the left limb does what the right one did.
    const name = side > 0 ? c : swapSide(c)
    const sign = side < 0 && c === 'headRy' ? -1 : 1
    const i = I[c]
    let n = 0
    const push = (t: number, val: number): void => { ts[n] = t; vs[n++] = val }
    if (rising) push(0, (down[down.length - 1]![1][name] ?? 0) * sign)
    else push(0, from[i]!)
    for (const [t, spec] of rising ? rise : down) push(t, (spec[name] ?? 0) * sign)
    if (rising) push(1, from[i]!)
    P[i] = curve(n, rising ? up : k)
  }
  const loose = rising ? 1 - smooth(0.6, 1, up) : smooth(0, 0.5, k)
  for (const c of LOOSE) P[I[c]] = lerp(from[I[c]]!, 0, loose)
  // He turns a little as he goes, over one hip, and lies flat again.
  const twist = Math.sin(Math.PI * Math.min(1, rising ? up : k)) * side
  P[I.hipRy] = lerp(from[I.hipRy]!, 0.24 * twist, loose); P[I.torRy] = lerp(from[I.torRy]!, 0.14 * twist, loose)

  // ── Where the hips are ──
  const lying = rising ? 1 - smooth(0.15, 0.6, up) : smooth(0.35, 0.8, k)
  const rest = v.rig.rest.hips
  if (!rest) return lying
  const [zb, zf] = thickness(v.rig)
  const flat = back ? zb : zf
  const H = rest.p.y
  if (v.l1 > 0) {
    const l1 = v.l1, l2 = v.l2 || Math.max(0.01, H - l1 - 0.05), sole = Math.max(0, H - l1 - l2)
    const tL = P[I.hipRx]! + P[I.lLx]!, sL = tL + P[I.kL]!, tR = P[I.hipRx]! + P[I.lRx]!, sR = tR + P[I.kR]!
    const stand = Math.max(l1 * Math.cos(tL) + l2 * Math.cos(sL), l1 * Math.cos(tR) + l2 * Math.cos(sR)) + sole
    const high = Math.max(stand, flat, 0.05)
    // (What `apply` takes off for bent legs is put back: the height is the one meant here.)
    const lift = (a: number, z: number, b: number): number => l1 * (1 - Math.cos(a) * Math.cos(z)) + v.l2 * (1 - Math.cos(a + b))
    const drop = Math.min(lift(P[I.lLx]!, P[I.lLz]!, P[I.kL]!), lift(P[I.lRx]!, P[I.lRz]!, P[I.kR]!))
    const w = rising ? 1 - smooth(0.7, 1, up) : smooth(0, 0.22, k)
    P[I.hipY] = lerp(from[I.hipY]!, high - H + drop, w)
    const reach = (l1 * (Math.sin(tL) + Math.sin(tR)) + l2 * (Math.sin(sL) + Math.sin(sR))) / 2
    P[I.hipZ] = lerp(from[I.hipZ]!, reach, w)
    // The feet hang as they fall, they do not stand on the air.
    const loll = lying * 0.55
    P[I.fL] = lerp(from[I.fL]!, (P[I.lLx]! + P[I.kL]!) * 0.9 + 0.35, loll / 0.55 * (back ? 1 : 0.9)); P[I.fR] = lerp(from[I.fR]!, (P[I.lRx]! + P[I.kR]!) * 0.9 + 0.35, loll / 0.55 * (back ? 1 : 0.9))
    P[I.fY] = lerp(from[I.fY]!, 0, lying)
  } else {
    // Nothing under it but a coil or a cloud: it sinks into itself.
    P[I.hipY] = lerp(from[I.hipY]!, flat - H, rising ? 1 - smooth(0, 0.9, up) : smooth(0.1, 0.9, k))
    P[I.hipZ] = lerp(from[I.hipZ]!, (back ? -1 : 1) * 0.25, lying)
  }
  P[I.lid] = Math.max(P[I.lid]!, lying)
  P[I.mouth] = Math.max(from[I.mouth]!, 0.5 * clamp01(k * 3) * (1 - up))
  P[I.brow] = lerp(from[I.brow]!, 0.7, clamp01(k * 3) * (1 - up))
  return lying
}

const _u = new Vector3(), _w = new Vector3(), _x = new Vector3(), _y = new Vector3(), _inv = new Matrix4(), _m = new Matrix4(), _q = new Quaternion(), _p = new Quaternion()
/** What a lying body holds lies on the ground beside it, flat, pointing away from it past the hand (`w` how much). After the pose.
 *  (Solved in the rig's own space: most rigs are drawn mirrored.) */
export const layDown = (r: Rig, w: number): void => {
  const body = r.bones.torso, space = r.bones.root?.parent
  if (w <= 0 || !body || !space) return
  r.root.updateMatrixWorld(true)
  _inv.copy(space.matrixWorld).invert()
  for (const n of ['weapon', 'offhand']) {
    const b = r.bones[n]
    if (!b?.parent) continue
    // Away from the chest, and a little toward the head.
    _m.multiplyMatrices(_inv, body.matrixWorld)
    b.getWorldPosition(_u).applyMatrix4(_inv).sub(_w.setFromMatrixPosition(_m))
    _w.setFromMatrixColumn(_m, 1).normalize()
    _u.y = _w.y = 0
    _u.normalize().addScaledVector(_w, 0.7)
    if (_u.lengthSq() < 1e-4) continue
    _u.normalize()
    _q.setFromRotationMatrix(_m.makeBasis(_x.set(0, 1, 0), _y.crossVectors(_u, _x), _u))
    _p.setFromRotationMatrix(_m.extractRotation(_m.multiplyMatrices(_inv, b.parent.matrixWorld)))
    b.quaternion.slerp(_q.premultiply(_p.invert()), w)
    b.updateMatrixWorld(true)
  }
  // An arrow lies on the string it was on, flat with the bow.
  const nock = r.bones.nock, rest = r.rest.nock
  if (nock && rest) { nock.quaternion.slerp(_q.identity(), w); nock.position.lerp(rest.p, w) }
}

const swapSide = (c: Ch): Ch => {
  const m = /^(a|h|l)(L|R)(x|y|z)$/.exec(c)
  if (m) return `${m[1]}${m[2] === 'L' ? 'R' : 'L'}${m[3]}` as Ch
  const e = /^(e|k|f)(L|R)$/.exec(c)
  return e ? `${e[1]}${e[2] === 'L' ? 'R' : 'L'}` as Ch : c
}

/** Seconds from the blow to lying still, for a body of this scale (a golem takes longer over it than a goblin). */
export const fallSeconds = (scale: number): number => 0.5 + 0.16 * Math.min(2, Math.max(0.5, scale))
