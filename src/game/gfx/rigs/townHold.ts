import { Matrix4, Quaternion, Vector3, type Bone, type Mesh } from 'three'
import type { HandProp } from '../../sim/townLife'
import { reach } from './anim'
import type { RigView } from './index'
import { BREAD, HOE_LEN, HOE_TOP, MUG, PIPE_TIP } from './handProps'

/**
 * ─── How a townsperson holds a thing ────────────────────────────────────────
 *
 * The thing leads and the arm follows. A mug stands upright and tips with its rim at the lips, a pipe's stem ends at the mouth, a
 * broom stands on the ground, a book lies open under the eyes; the arm (both, where it takes two) is then turned so that the fist is
 * on it (`reach`). Done after the pose is made, in the world, so it is the same for either hand and for every build.
 *
 * (Before, a thing hung on the hand's bone and pointed wherever the wrist did: the two hands' bones lie a quarter turn apart, so in
 * the left hand every mug lay on its side, and no hand came nearer to the mouth than beside the ear.)
 *
 * Places are in the figure's own units (its arm is 0.26 long) from the middle between its shoulders: `s` toward the side of the hand
 * that holds, `u` up, `f` the way it faces.
 */

/** The middle of the fist in the hand bone's space. */
const FIST_Y = -0.05
const FIST_Z = 0.015
/** How far the upper arm is long in the figure's own units (`humanoid.ts`): what a figure's size is read off. */
const UPPER = 0.135

const _s = new Vector3()
const _f = new Vector3()
const _u = new Vector3(0, 1, 0)
const _mid = new Vector3()
const _mouth = new Vector3()
const _fist = new Vector3()
const _fist2 = new Vector3()
const _x = new Vector3()
const _y = new Vector3()
const _z = new Vector3()
const _at = new Vector3()
const _w = new Vector3()
const _pole = new Vector3()
const _t = new Vector3()
const _m = new Matrix4()
/** Into the space the bones stand in: a figure is mirrored under its root, and a turn can only be solved on its own side of the mirror. */
const _inv = new Matrix4()
const _q = new Quaternion()
const _q0 = new Quaternion()
const _q1 = new Quaternion()
let K = 1

/** A place (s, u, f) from the middle of the shoulders, in the world. */
const place = (o: Vector3, s: number, u: number, f: number): Vector3 =>
  o.copy(_mid).addScaledVector(_s, s * K).addScaledVector(_u, u * K).addScaledVector(_f, f * K)
/** A direction (s, u, f), in the world. */
const way = (o: Vector3, s: number, u: number, f: number): Vector3 =>
  o.set(0, 0, 0).addScaledVector(_s, s).addScaledVector(_u, u).addScaledVector(_f, f).normalize()
/** The other two axes of a thing whose Y is `_y` and which faces about `_z`: X stays on the holding hand's side. */
const square = (): void => {
  _z.addScaledVector(_y, -_z.dot(_y)).normalize()
  _x.crossVectors(_y, _z)
  if (_x.dot(_s) < 0 && Math.abs(_x.dot(_s)) > 1e-4) _x.negate()
}

const fistOf = (hand: Bone, o: Vector3): Vector3 => hand.localToWorld(o.set(0, FIST_Y, FIST_Z))

/** Bring a fist to `at` (world), its fingers closed round the line `axis`. */
const grab = (v: RigView, t: 'L' | 'R', at: Vector3, axis: Vector3, w: number, side: number): void => {
  const hand = v.rig.bones['hand' + t]
  const up = v.rig.bones['arm' + t]
  const lo = v.rig.bones['fore' + t]
  if (!hand || !up || !lo) return
  _q0.copy(up.quaternion)
  _q1.copy(lo.quaternion)
  // The elbow hangs, a little out and back.
  _pole.set(0, -1, 0).addScaledVector(_s, 0.55 * side).addScaledVector(_f, -0.25).transformDirection(_inv)
  // The wrist lies behind the fist, on a line that turns with the arm: twice is near enough (a few mm).
  for (let i = 0; i < 2; i++) {
    hand.getWorldPosition(_w)
    _t.copy(at).add(_w).sub(fistOf(hand, _w)).applyMatrix4(_inv)
    reach(v.rig, 'arm' + t, 'fore' + t, 'hand' + t, _t, _pole, 1, _inv)
  }
  if (w < 1) {
    up.quaternion.copy(_q0.slerp(up.quaternion, w))
    lo.quaternion.copy(_q1.slerp(lo.quaternion, w))
    up.updateMatrixWorld(true)
  }
  // The wrist rolled until the fist's hollow (its Z) runs along what it holds.
  _t.copy(axis).transformDirection(_m.copy(hand.matrixWorld).invert())
  const roll = Math.atan2(_t.x, _t.z)
  hand.quaternion.multiply(_q.setFromAxisAngle(_u, roll * w))
  hand.updateMatrixWorld(true)
}

const ease = (x: number): number => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k) }

/** What of a loop's cycle the hand is up: it rises from the first to the second moment, stays, and is down again at the fourth. */
const LIFT: Readonly<Record<string, readonly [number, number, number, number]>> = {
  drink: [0.55, 0.68, 0.88, 1], sitDrink: [0.5, 0.66, 0.86, 1],
  eat: [0.45, 0.58, 0.7, 0.82], sitEat: [0.4, 0.55, 0.68, 0.8],
  smoke: [0.5, 0.62, 0.78, 0.88], sitSmoke: [0.45, 0.58, 0.75, 0.85], leanSmoke: [0.45, 0.58, 0.76, 0.86],
  hoe: [0.32, 0.68, 0.8, 1]
}
/** How far up the hand is (0: resting, 1: at the mouth; a hoe: raised), `f` into the loop (0..1). */
export const lifted = (pose: string, f: number): number => {
  const l = LIFT[pose]
  // (A hoe falls: slow at first, fastest as it lands.)
  if (pose === 'hoe' && f > l![2]) return f >= l![3] ? 0 : 1 - ((f - l![2]) / (l![3] - l![2])) ** 2.4
  return !l || f < l[0] || f > l[3] ? 0 : f < l[1] ? ease((f - l[0]) / (l[1] - l[0])) : f <= l[2] ? 1 : ease((l[3] - f) / (l[3] - l[2]))
}

/** How steeply a hoe's shaft is raised before the stroke (rad over level), and how high its end stays over the ground on it. */
const HOE_UP = 0.72
/** The broom from the fist down to the end of its bristles. */
const BROOM_LEN = 0.62
const HOE_EDGE = 0.07
/** The other hand on it, above the first. */
const HOE_GRIP = HOE_TOP - 0.06
/** How far into the loop the blade is drawn through the earth, from and to. */
const DRAW: readonly [number, number] = [0, 0.32]

/** Two-handed work: whoever does it with a weapon in the hand slings that on the back first (`stowWeapon`). */
export const TWO_HANDED: ReadonlySet<string> = new Set<HandProp>(['hoe', 'broom'])
/** Loops with both hands at the face or held out to a fire: a blade in the fist would stand beside the head (#306), so it is slung too. */
export const EMPTY_HANDED: ReadonlySet<string> = new Set(['pray', 'huddle', 'warm'])
/** How long that takes (s). */
export const STOW_S = 0.55

/** On the back, from the chest's bone: where the weapon's grip lies and which way its head points (up over the shoulder it came from). */
export const BACK_AT = new Vector3(0.03, 0.12, -0.2)
export const BACK_WAY = new Vector3(0.42, 0.9, -0.06).normalize()
/** How far back it lies: a hand's breadth further on whoever wears a cape of cloth, which hangs between it and the back. */
export const backZ = (v: RigView): number => BACK_AT.z - (v.rig.cape ? 0.06 : 0)
const _bm = new Matrix4()
const _bq = new Quaternion()
const _wq = new Quaternion()
const _ws = new Vector3()

/**
 * The weapon on its way to the back (`v.stow` 0..1) or lying there: turned and carried over the shoulder, the hand on it for the first
 * half of the way. Call after the arms are done; `unstow` before the next pose is made.
 */
export const stowWeapon = (v: RigView): void => {
  const b = v.rig.bones
  const wb = b.weapon
  const hand = b.handR
  const torso = b.torso
  if (!wb || !hand || !torso || v.stow <= 0) return
  v.rig.root.updateMatrixWorld(true)
  const k = ease(v.stow)
  // Both ends of the way in the chest's own frame; `side`: where its weapon arm is there.
  _bm.copy(torso.matrixWorld).invert().multiply(wb.matrixWorld).decompose(_w, _wq, _ws)
  const side = Math.sign(v.rig.rest.armR?.p.x ?? 1) || 1
  _t.set(BACK_WAY.x * side, BACK_WAY.y, BACK_WAY.z)
  _x.set(0, 0, -1)
  _y.crossVectors(_t, _x).normalize()
  _x.crossVectors(_y, _t)
  _bq.setFromRotationMatrix(_m.makeBasis(_x, _y, _t))
  _wq.slerp(_bq, k)
  _w.lerp(_at.set(BACK_AT.x * side, BACK_AT.y, backZ(v)), k)
  // Round the outside of the shoulder, not through it.
  const arc = Math.sin(Math.PI * k)
  _w.x += side * 0.2 * arc
  _w.y += 0.1 * arc
  _bm.compose(_w, _wq, _ws)
  if (v.stow < 1) {
    // The hand goes with it over the shoulder, and lets go there.
    const help = ease(1 - Math.max(0, v.stow - 0.45) / 0.4)
    if (help > 0) {
      _inv.copy((b.root?.parent ?? v.rig.root).matrixWorld).invert()
      _s.setFromMatrixColumn(torso.matrixWorld, 0).normalize().multiplyScalar(side)
      _f.setFromMatrixColumn(torso.matrixWorld, 2).normalize()
      _m.multiplyMatrices(torso.matrixWorld, _bm)
      _at.setFromMatrixPosition(_m)
      _z.setFromMatrixColumn(_m, 2).normalize()
      grab(v, 'R', _at, _z, help, 1)
    }
  }
  _m.copy(hand.matrixWorld).invert().multiply(torso.matrixWorld).multiply(_bm)
  _m.decompose(wb.position, wb.quaternion, _ws)
  wb.updateMatrixWorld(true)
}
/** The weapon back in the fist's own frame, for the next pose. */
export const unstow = (v: RigView): void => {
  const rest = v.rig.rest.weapon
  const wb = v.rig.bones.weapon
  if (rest && wb) { wb.position.copy(rest.p); wb.quaternion.copy(rest.q) }
}

const mix = (a: Vector3, b: Vector3, k: number): Vector3 => a.lerp(b, k)

/**
 * Put what is in the hand where it belongs and the arm on it. Call after `animate`.
 * `soil`: how high the ground worked on is over his feet (m). `f`: how far into its loop (0..1); `w`: how much of the hold there is (it comes and goes with the loop, 0..1).
 */
export const holdThing = (v: RigView, thing: Mesh, kind: HandProp, pose: string, f: number, left: boolean, w: number, soil = 0): void => {
  const b = v.rig.bones
  const T = left ? 'L' : 'R'
  const O = left ? 'R' : 'L'
  const arm = b['arm' + T]
  const arm2 = b['arm' + O]
  const hand = b['hand' + T]
  const fore = b['fore' + T]
  if (!arm || !arm2 || !hand || !fore) return
  v.rig.root.updateMatrixWorld(true)
  _inv.copy((b.root?.parent ?? v.rig.root).matrixWorld).invert()
  arm.getWorldPosition(_at)
  arm2.getWorldPosition(_w)
  _mid.copy(_at).add(_w).multiplyScalar(0.5)
  K = _at.distanceTo(fore.getWorldPosition(_t)) / UPPER
  _f.set(Math.sin(v.yaw), 0, Math.cos(v.yaw))
  _s.set(_f.z, 0, -_f.x)
  if (_s.dot(_at.sub(_w)) < 0) _s.negate()
  const face = b.mouth ?? b.head
  if (face) face.getWorldPosition(_mouth)
  else place(_mouth, 0, 0.17, 0.11)
  /** Is the other hand free to help? */
  const two = v.off === 'none' && (v.held === 'none' || v.stow >= 1)
  const up = lifted(pose, f)
  const turn = f * Math.PI * 2
  // Where the fist goes (`_fist`), and the thing's own axes (`_y`, `_z`).
  _y.copy(_u)
  _z.copy(_f)
  let second = false
  let arms = true
  switch (kind) {
    case 'mug': {
      // Tipped toward the face, its near rim at the lips.
      const tip = 0.75 * up
      way(_y, 0, Math.cos(tip), -Math.sin(tip))
      way(_z, 0, Math.sin(tip), Math.cos(tip))
      _t.copy(_mouth).addScaledVector(_f, 0.02 * K).addScaledVector(_y, -MUG.h * 0.5 * K).addScaledVector(_z, MUG.r * K).addScaledVector(_s, MUG.off * K)
      mix(place(_fist, 0.15, -0.1, 0.22), _t, up)
      if (pose === 'polish' && two) {
        // The other hand rubs round it.
        _fist2.copy(_fist).addScaledVector(_s, -(MUG.off + MUG.r + 0.03 + 0.012 * Math.cos(turn)) * K).addScaledVector(_u, 0.03 * Math.sin(turn) * K).addScaledVector(_f, 0.03 * Math.cos(turn) * K)
        second = true
      }
      break
    }
    case 'pipe':
      // The bowl in the fist, the stem back to the corner of the mouth (its −Z); resting, it still points there.
      way(_z, 0.55, 0, 0.83)
      _t.copy(_mouth).addScaledVector(_f, 0.012 * K).addScaledVector(_s, 0.02 * K).addScaledVector(_u, -PIPE_TIP[1] * K).addScaledVector(_z, -PIPE_TIP[2] * K)
      mix(place(_fist, 0.17, -0.13, 0.2), _t, up)
      break
    case 'bread':
      _t.copy(_mouth).addScaledVector(_s, 0.035 * K).addScaledVector(_u, -BREAD.y * K).addScaledVector(_f, (BREAD.r + 0.02) * K)
      mix(place(_fist, 0.15, -0.14, 0.2), _t, up)
      break
    case 'book': {
      // Open under the eyes, a hand at either side; with one hand free, that one under its spine.
      place(_at, two ? 0 : 0.05, -0.1, 0.25)
      _y.copy(_mouth).addScaledVector(_u, 0.06 * K).sub(_at).normalize()
      square()
      if (two) {
        _fist.copy(_at).addScaledVector(_x, 0.125 * K).addScaledVector(_z, -0.02 * K)
        _fist2.copy(_at).addScaledVector(_x, -0.125 * K).addScaledVector(_z, -0.02 * K)
        second = true
      } else _fist.copy(_at).addScaledVector(_y, -0.045 * K)
      break
    }
    case 'broom': {
      // From the ground beside the feet up through both fists, sweeping to and fro.
      const sw = Math.cos(turn)
      place(_fist, 0.05 + 0.02 * sw, -0.165, 0.19)
      place(_t, 0.2 + 0.13 * sw, 0, 0.36)
      _t.y = v.rig.root.getWorldPosition(_w).y
      _y.copy(_fist).sub(_t).normalize()
      // The fist sits where the bristles just reach the ground, however tall he stands.
      _fist.copy(_t).addScaledVector(_y, BROOM_LEN * K)
      _fist2.copy(_fist).addScaledVector(_y, 0.12 * K)
      second = two
      break
    }
    case 'hoe': {
      // One swing in the plane before him: the blade's edge into the earth in front of him, drawn through it toward his feet by both
      // arms, and up over head height.
      // The blade hangs from that end toward the holder all the way: on the stroke it is what goes into the ground.
      const drawn = ease((f - DRAW[0]) / (DRAW[1] - DRAW[0]))
      mix(place(_fist, 0.05, -0.13, 0.17 - 0.09 * drawn), place(_w, 0.06, 0, 0.21), up)
      const over = (_fist.y - v.rig.root.getWorldPosition(_w).y - soil) / K
      const down = -Math.asin(Math.min(0.94, Math.max(0.1, (over - HOE_EDGE) / HOE_LEN)))
      const a = down + (HOE_UP - down) * up
      way(_y, 0, -Math.sin(a), -Math.cos(a))
      way(_z, 0, Math.cos(a), -Math.sin(a))
      _fist2.copy(_fist).addScaledVector(_y, HOE_GRIP * K)
      second = two
      break
    }
    case 'ladle':
      place(_fist, 0.12 + 0.045 * Math.cos(turn), -0.1, 0.22 + 0.035 * Math.sin(turn))
      way(_y, 0.12, 0.92, -0.36)
      break
    case 'wrench':
      // The clip's own work: only the tool is laid in the fist, turning a nut.
      arms = false
      way(_y, 0.1, 0.5 + 0.22 * Math.sin(turn), -0.82)
      break
    default:
      return
  }
  if (kind !== 'book') square()
  if (arms) {
    // (A book's edge is held between thumb and fingers: they close along it.)
    grab(v, T, _fist, kind === 'book' ? (two ? _z : _x) : _y, w, 1)
    // (The second fist goes on the shaft where the first one really has it.)
    if (kind === 'broom' || kind === 'hoe') fistOf(hand, _fist2).addScaledVector(_y, (kind === 'hoe' ? HOE_GRIP : 0.12) * K)
    if (second) grab(v, O, _fist2, kind === 'book' ? _z : _y, w, -1)
  }
  // The thing itself: in the fist, wherever that got to (a book between the two).
  if (kind === 'book') {
    if (w < 1) fistOf(hand, _at).sub(_fist).add(place(_w, two ? 0 : 0.05, -0.1, 0.25))
  } else fistOf(hand, _at)
  _m.makeBasis(_x.multiplyScalar(K), _y.multiplyScalar(K), _z.multiplyScalar(K)).setPosition(_at)
  if (thing.parent !== hand) hand.add(thing)
  thing.matrixAutoUpdate = false
  thing.matrix.copy(hand.matrixWorld).invert().multiply(_m)
  thing.matrixWorldNeedsUpdate = true
}
