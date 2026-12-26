import type { Unit } from '../../sim/types'
import { nudge, pose, type Rig } from '../kit'
import { TAU, beat, beatsOf, clamp, clamp01, lerp, smooth } from './beats'
import { makeBlend, makeRecoil, recoil, settle, type Blend, type Recoil } from './blend'
import { easeIn } from './pose'
import type { RigView } from './index'

/**
 * ─── Wyverns, harpies, hawks, hatchlings (#306) ──────────────────────────────
 *
 * They hung in the air like a mobile, the wings waving at their sides. A flier is held up by its wings: each downstroke is fast and
 * full, and heaves the body up; on the way back up the wing folds at the wrist and the body sinks. The legs and the tail trail what
 * the body does. Hovering it is nearly upright, travelling it lies forward. It strikes from above: up and back with the talons
 * forward, then down on the prey with feet and beak, wings swept behind it, and away again with one hard beat. A dead one's wings
 * let go and it drops out of the air, and lies where it fell. View only.
 */

const BX = 0, BY = 1, BZ = 2, PITCH = 3, YAW = 4, ROLL = 5, NX = 6, NY = 7, HX = 8, HY = 9, TX = 10, TY = 11, TBX = 12
/** The wings: how far up (both, then the left's and the right's own), swept back, and the wrists' the same. */
const UP = 13, UPL = 14, UPR = 15, BACK = 16, TIPUP = 17, TIPBACK = 18
/** The legs: forward from the hips, bent at the knees, and apart (left against right). */
const LEG = 19, KNEE = 20, STRIDE = 21, SPREAD = 22
const CHANNELS = 23

interface State { ph: number; blend: Blend; recoil: Recoil; from: number }
const states = new WeakMap<Rig, State>()
const stateOf = (r: Rig): State => {
  let s = states.get(r)
  if (!s) states.set(r, s = { ph: 0, blend: makeBlend(CHANNELS), recoil: makeRecoil(), from: 0 })
  return s
}
const ch = new Float32Array(CHANNELS)

const apply = (r: Rig, c: Float32Array): void => {
  nudge(r, 'body', c[BX], c[BY], c[BZ])
  pose(r, 'body', c[PITCH], c[YAW], c[ROLL])
  pose(r, 'neck', c[NX], c[NY], 0)
  pose(r, 'head', c[HX], c[HY], 0)
  pose(r, 'tail', c[TX], c[TY], 0)
  pose(r, 'tailB', c[TBX], c[TY]! * 1.2, 0)
  for (const [t, s, own] of [['L', -1, UPL], ['R', 1, UPR]] as const) {
    const up = c[UP]! + c[own]!
    pose(r, 'wing' + t, 0, s * c[BACK]!, s * up)
    pose(r, 'tip' + t, 0, s * c[TIPBACK]!, s * c[TIPUP]!)
    pose(r, 'leg' + t, -c[LEG]! + s * c[STRIDE]!, 0, s * c[SPREAD]!)
    pose(r, 'shank' + t, c[KNEE]!, 0, 0)
  }
}

/** One beat of the wings at `ph` (0 the top, down to 0.42, up again to 1), `deep` how full it is. */
const wingBeat = (ph: number, deep: number): void => {
  // The way down takes less time than the way up.
  const p = ph < 0.42 ? ph / 0.42 * 0.5 : 0.5 + (ph - 0.42) / 0.58 * 0.5
  const c = Math.cos(TAU * p), rising = p > 0.5 ? Math.sin(Math.PI * (p - 0.5) * 2) : 0, falling = p < 0.5 ? Math.sin(TAU * p) : 0
  ch[UP] = 0.16 + 0.74 * c * deep
  // Pressed up by the air on the way down, folded and hanging on the way up.
  ch[TIPUP] = (0.34 * falling - 0.72 * rising) * deep
  ch[TIPBACK] = 0.55 * rising * deep
  ch[BACK] = 0.05 + 0.26 * rising * deep - 0.12 * falling * deep
  // It is heaved up by the downstroke, a little behind it.
  const lag = Math.cos(TAU * (p - 0.12))
  ch[BY] = -0.085 * lag * deep
  ch[PITCH]! += 0.05 * Math.cos(TAU * (p - 0.3)) * deep
  ch[LEG] = 0.1 * Math.cos(TAU * (p - 0.42)) * deep
  ch[TX] = 0.12 * Math.cos(TAU * (p - 0.4)) * deep
  ch[TBX] = 0.16 * Math.cos(TAU * (p - 0.55)) * deep
  ch[NX]! -= 0.06 * Math.cos(TAU * (p - 0.3)) * deep
}

export const flyer = (v: RigView, u: Unit, time: number, speed: number, dt0: number): void => {
  const r = v.rig, s = stateOf(r)
  const dt = clamp(dt0, 0, 0.1)
  const a = u.action, kind = a ? a.id : ''
  const b = beatsOf(u, 0.14)
  const walking = u.anim === 'walk' && speed > 0.3
  const go = walking ? smooth(0.3, 4.5, speed) : 0
  ch.fill(0)
  // Smaller wings beat faster; going somewhere, and pulling out of a dive, faster again.
  const rate = (2.1 + 0.7 * go + (b.on ? 1.3 * b.coil * (1 - Math.min(1, b.hit)) + 1.2 * b.out : 0)) / Math.sqrt(Math.max(0.4, v.scale))
  s.ph = (s.ph + rate * dt) % 1
  const t = time + v.phase
  ch[PITCH] = lerp(-0.3, 0.16, go)
  ch[NX] = lerp(0.2, -0.12, go) + Math.sin(t * 1.3) * 0.05
  ch[HX] = lerp(0.12, 0, go)
  const look = clamp((Math.sin(t * 0.41) + Math.sin(t * 0.87 + 2)) * 1.4, -1, 1) * (1 - go) * (b.on ? 0 : 1)
  ch[NY] = look * 0.22; ch[HY] = look * 0.25
  wingBeat(s.ph, 1)
  ch[BX] = Math.sin(t * 1.1) * 0.05; ch[BZ] = Math.sin(t * 0.77) * 0.04
  ch[ROLL] = Math.cos(t * 1.1) * 0.05
  ch[TX]! += lerp(0.24, -0.05, go); ch[TY] = Math.sin(t * 1.4) * 0.16
  ch[LEG]! += lerp(0.1, -0.75, go); ch[KNEE] = lerp(0.45, 0.7, go); ch[STRIDE] = 0.12 * Math.sin(t * 0.9)
  // It banks into its turns.
  const bank = clamp(v.yawRate * 0.12, -0.55, 0.55)
  ch[ROLL]! -= bank; ch[NY]! += bank * 0.5; ch[TY]! -= bank * 0.6

  const h = Math.min(1, b.hit), dive = h * (1 - b.out)
  v.hopY = v.leapK = 0
  if (b.on && a) {
    const air = kind === 'leap' || kind === 'jump'
    if (kind === 'cone' || kind === 'volley' || kind === 'shot' || kind === 'breathe') {
      // Hangs on spread wings, draws breath back over the shoulders, and blows it down and forward.
      ch[PITCH]! += beat(b, -0.24, 0.22); ch[BZ]! += beat(b, -0.16, 0.1); ch[BY]! += beat(b, 0.14, -0.04)
      ch[NX]! += beat(b, -0.62, 0.4); ch[HX]! += beat(b, -0.2, 0.05)
      ch[UP]! += beat(b, 0.35, -0.2); ch[LEG]! += beat(b, 0.3, 0.1); ch[TX]! += beat(b, 0.35, -0.1)
    } else if (kind === 'summon' || kind === 'enrage' || kind === 'heal') {
      // A scream: upright, wings flung wide, the head thrown up.
      ch[PITCH]! += beat(b, 0.1, -0.3); ch[BY]! += beat(b, -0.08, 0.14); ch[NX]! += beat(b, 0.3, -0.6); ch[HX]! += beat(b, 0.2, -0.45)
      ch[UP] = lerp(ch[UP]!, 0.5, dive); ch[TIPUP] = lerp(ch[TIPUP]!, 0.25, dive); ch[HY]! += Math.sin(time * 40) * 0.03 * dive
    } else if (kind === 'charge') {
      // It rises and tucks its wings, then goes through like a spear.
      ch[PITCH]! += beat(b, -0.35, 0.3); ch[BY]! += beat(b, 0.24, -0.16); ch[BZ]! += beat(b, -0.3, 0.2); ch[NX]! += beat(b, 0.1, -0.2)
      ch[UP] = lerp(ch[UP]!, 0.3, dive); ch[BACK] = lerp(ch[BACK]!, 1.05, dive); ch[TIPBACK] = lerp(ch[TIPBACK]!, 0.7, dive); ch[TIPUP] = lerp(ch[TIPUP]!, 0, dive)
      ch[LEG]! += beat(b, 0.4, -0.9)
    } else {
      // The stoop. Up and back, wings high, the talons brought forward; then down onto the prey.
      const w = air ? smooth(0.35, 0.95, a.t / Math.max(0.02, a.hitAt)) * (1 - b.out) : dive
      ch[PITCH]! += beat(b, -0.42, 0.2) + 0.25 * Math.sin(Math.PI * h) * (b.hit < 1 ? 1 : 0)
      ch[BY]! += beat(b, 0.24, -0.34); ch[BZ]! += beat(b, -0.24, 0.62)
      ch[NX]! += beat(b, -0.4, 0.42); ch[HX]! += beat(b, 0.15, 0.25)
      ch[LEG]! += beat(b, 0.85, 0.95); ch[KNEE]! += beat(b, 0.5, -0.3); ch[SPREAD] = beat(b, 0.2, 0.05)
      ch[UP] = lerp(lerp(ch[UP]!, 0.95, b.hold), 0.55, w); ch[BACK] = lerp(ch[BACK]!, 0.55, w); ch[TIPBACK] = lerp(ch[TIPBACK]!, 0.35, w); ch[TIPUP] = lerp(ch[TIPUP]!, 0.1, w)
      ch[TX]! += beat(b, 0.35, -0.3)
      if (a.t >= a.hitAt) { const tear = Math.sin((a.t - a.hitAt) * 28) * (1 - b.out); ch[HY]! += tear * 0.3; ch[STRIDE]! += tear * 0.25 }
      if (air && a.t < a.hitAt) {
        const k = clamp01((a.t / a.hitAt - 0.3) / 0.7)
        v.hopY = 0.9 * Math.sin(k * Math.PI) * (1 - 0.25 * k); v.leapK = k * k * (3 - 2 * k)
      }
    }
  }
  // It comes down out of the air, its wings up to brake.
  if (v.crouch > 0) { ch[BY]! += 1.1 * v.crouch; ch[PITCH]! -= 0.35 * v.crouch; ch[UP]! += 0.4 * v.crouch }
  const c = s.recoil, hurt = recoil(c, u.flinch, v.hitYaw, v.yaw, dt)
  if (hurt > 1e-3) {
    ch[BZ]! += c.z * 1.3; ch[BX]! += c.x * 1.3; ch[BY]! -= hurt * 0.5
    ch[PITCH]! += c.z * 1.4; ch[ROLL]! -= c.x * 1.8; ch[NX]! -= c.z * 1.5; ch[UP]! += hurt * 1.4; ch[LEG]! += hurt * 1.2
  }
  if (v.dazed > 0.01) {
    // It can hardly hold itself up: ragged beats, one wing behind the other, the head rolling.
    const k = v.dazed
    ch[BY]! -= 0.22 * k; ch[ROLL]! += Math.sin(t * 3.3) * 0.26 * k; ch[BX]! += Math.sin(t * 3.3 + 0.8) * 0.1 * k
    ch[UPL] = Math.sin(t * 7) * 0.2 * k; ch[UPR] = -Math.sin(t * 7 + 0.6) * 0.2 * k
    ch[NX]! += 0.35 * k; ch[HY]! += Math.sin(t * 3.7) * 0.4 * k; ch[LEG]! += 0.15 * Math.sin(t * 5) * k
  }
  if (v.scared > 0.01) { ch[BZ]! -= 0.12 * v.scared; ch[NX]! -= 0.3 * v.scared; ch[KNEE]! += 0.5 * v.scared; ch[TX]! += 0.5 * v.scared }
  if (v.air > 0.01) { ch[ROLL]! += Math.sin(time * 9) * 0.5 * v.air; ch[UPL]! += Math.sin(time * 21) * 0.4 * v.air; ch[UPR]! += Math.cos(time * 19) * 0.4 * v.air; ch[STRIDE]! += Math.sin(time * 15) * 0.4 * v.air }
  if (v.down > 0.001) crash(v, v.down, u.id % 2 ? 1 : -1, 0.5 + 0.5 * Math.sin(time * 14))
  apply(r, settle(s.blend, ch, b.on ? a : 0, dt))
  s.from = v.float
  v.rootZ = v.pitch = v.roll = 0
  v.trail = b.on && (kind === 'attack' || kind === 'leap' || kind === 'charge') && b.hit > 0 && b.out < 0.25 ? 1 - b.out * 4 : 0
  v.trailOff = 0
  v.trailHeavy = true
}

/** Out of the air (`k` 0 flying, 1 on the ground): the wings let go, it turns over one shoulder and lies there, wings spread flat.
 *  `flap`: how it still beats them, down but alive. */
const crash = (v: RigView, k: number, side: number, flap: number): void => {
  const f = v.rig.flyer!, drop = easeIn(clamp01(k / 0.62)), down = smooth(0.5, 0.75, k), tumble = Math.sin(Math.PI * clamp01(k / 0.7))
  ch[BY] = lerp(ch[BY]!, f.belly * 0.9 - f.bodyY - v.float / v.scale, drop) + 0.09 * Math.sin(Math.PI * smooth(0.62, 0.95, k))
  ch[PITCH] = lerp(ch[PITCH]!, 0.1, down) + 0.3 * tumble
  ch[ROLL] = lerp(ch[ROLL]!, side * 0.32, down) + side * 0.55 * tumble
  ch[YAW] = side * 0.35 * smooth(0, 0.8, k)
  ch[NX] = lerp(ch[NX]!, 0.62, down) - 0.4 * tumble; ch[HX] = lerp(ch[HX]!, -0.1, down)
  ch[NY] = lerp(ch[NY]!, side * 0.5, down); ch[HY] = lerp(ch[HY]!, side * 0.25, down)
  // Trailing above it as it drops, then flat on the ground: the lower one half folded.
  const wings = lerp(1.05, -0.4 + 0.35 * flap, down), let1 = smooth(0, 0.3, k)
  ch[UP] = lerp(ch[UP]!, wings, let1)
  ch[UPL] = side < 0 ? -0.3 * down : 0.34 * down; ch[UPR] = side < 0 ? 0.34 * down : -0.3 * down
  ch[TIPUP] = lerp(ch[TIPUP]!, lerp(0.5, 0.04, down), let1); ch[BACK] = lerp(ch[BACK]!, 0.3, down); ch[TIPBACK] = lerp(ch[TIPBACK]!, 0.35, down)
  ch[LEG] = lerp(ch[LEG]!, lerp(0.7, -1.1, down), let1); ch[KNEE] = lerp(ch[KNEE]!, 0.5, let1); ch[STRIDE] = 0.3 * let1
  ch[TX] = lerp(ch[TX]!, -0.1, down); ch[TBX] = lerp(ch[TBX]!, -0.08, down); ch[TY] = lerp(ch[TY]!, side * 0.3, down)
}

/** Seconds from the blow to the ground and still. */
const CRASH_S = 0.72

export const flyerDeath = (v: RigView, u: Unit, dt: number): void => {
  const s = stateOf(v.rig)
  ch.fill(0)
  crash(v, clamp01(u.deadT / CRASH_S), u.id % 2 ? 1 : -1, 0.25)
  apply(v.rig, settle(s.blend, ch, 'dead', dt, 0.15))
}
