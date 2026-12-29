import { Euler, Quaternion, Vector3 } from 'three'
import type { Unit } from '../../sim/types'
import type { Rig } from '../kit'
import { TAU, beat, beatsOf, clamp, clamp01, lerp, smooth, type Beats } from './beats'
import { makeBlend, makeRecoil, recoil, settle, type Blend, type Recoil } from './blend'
import { inOut } from './pose'
import { QUAD_LEGS, type QuadRig } from './quadRig'
import type { RigView } from './index'

/**
 * ─── Four-legged animals (#306) ──────────────────────────────────────────────
 *
 * "Animals and monsters act like animals/monsters … actually move its body correctly, not just feet and hands." A pose is a trunk
 * (where it is, how it is pitched, turned and rolled, how the back bends at the loins), a head, and four paws ON THE GROUND; the
 * legs are solved from the hips and shoulders down to the paws, so whatever the trunk does, the paws stay where they stand and
 * the knees, hocks and elbows bend for it. From photographs of moving animals (Muybridge's horse at a walk, his dog at a gallop):
 *
 *   walk     four beats, hind left, fore left, hind right, fore right; two or three feet always down
 *   trot     two beats, the diagonal pairs, a moment in the air between them
 *   gallop   the hind pair lands under the belly and drives, the back straightens, the forelegs reach out and take the weight one
 *            after the other, the back arches and all four are gathered under it in the air
 *   bite     the haunches load, the hind legs throw it forward, the forefeet leave the ground and land on the hit, the jaws shut,
 *            the head tears; then it steps back
 *   death    the legs give way, it goes down on its side, the head last
 *
 * Lengths are in hip heights of the animal, so a rat and a bear use the same numbers. View only.
 */

// ── The channels of a pose ──
export const BY = 0, BZ = 1, BX = 2, PITCH = 3, YAW = 4, ROLL = 5, BEND = 6, BENDY = 7, HX = 8, HY = 9, HZ = 10, JAW = 11, TX = 12, TY = 13, HF = 14
/** The wings' lift, where it has any (rad, up from their rest), and what it lies on beyond its flank (a rider's back). */
export const WING = 15, UNDER = 16
/** The first leg's channels; per leg: its paw's height and place (along Z, from where it stands), the paw folded back, and how far the
 *  leg hangs free of the ground, with its three angles and its spread then (from the pose as built). */
export const LEG = 17
/** (`FX`: its place across, outward from where it stands is the leg's own side.) */
export const FY = 0, FZ = 1, FOLD = 2, FREE = 3, F1 = 4, F2 = 5, F3 = 6, FS = 7, FX = 8
export const PER = 9
const CHANNELS = LEG + PER * 4

/** The gaits: when in the stride each leg lands (FL, FR, BL, BR), how long it stays down, the ground it covers meanwhile (hip
 *  heights), and how high a paw is lifted. */
const GAITS = [
  { at: [0.25, 0.75, 0, 0.5], duty: 0.64, reach: 0.86, lift: 0.17 },
  { at: [0.5, 1, 0, 0.5], duty: 0.46, reach: 0.92, lift: 0.24 },
  { at: [0.42, 0.56, 0, 0.12], duty: 0.27, reach: 1.16, lift: 0.34 }
] as const

export interface QuadState {
  /** Where in the stride, 0..1. */
  ph: number
  /** The gait it is in, and how much it is in each (eased). */
  gait: number
  mix: [number, number, number]
  speed: number
  x: number
  z: number
  blend: Blend
  recoil: Recoil
  /** The side it falls to. */
  side: number
  /** A dragon's legs, as measured (`dragonBody`). */
  rig?: QuadRig
}
const states = new WeakMap<Rig, QuadState>()
export const quadState = (r: Rig): QuadState => {
  let s = states.get(r)
  if (!s) states.set(r, s = { ph: 0, gait: 0, mix: [1, 0, 0], speed: 0, x: 0, z: 0, blend: makeBlend(CHANNELS), recoil: makeRecoil(), side: 1 })
  return s
}

/** The pose being put together (one for all: it is filled and shown within a frame). */
export const ch = new Float32Array(CHANNELS)
export const each = (fn: (i: number, front: boolean, side: number) => void): void => { for (let k = 0; k < 4; k++) fn(LEG + k * PER, k < 2, k % 2 ? 1 : -1) }

// ── Standing, walking, running ──

/** It stands: it breathes, shifts its weight from side to side over its planted feet, looks about, its tail sways. */
export const stand = (q: QuadRig, time: number, seed: number): void => {
  const t = time + seed * 1.7
  ch[BY] = Math.sin(t * 2.1) * 0.014 * q.H - 0.02 * q.H
  ch[BX] = Math.sin(t * 0.63) * 0.05 * q.H
  ch[BZ] = Math.sin(t * 0.41 + 1) * 0.035 * q.H
  ch[ROLL] = Math.sin(t * 0.63 + 0.4) * 0.03
  ch[PITCH] = Math.sin(t * 2.1 + 0.5) * 0.012
  ch[BEND] = -0.03
  // The head goes to a spot and stays on it a while, rather than swaying.
  const look = Math.sin(t * 0.37) + Math.sin(t * 0.83 + 2)
  ch[HY] = clamp(look * 1.6, -1, 1) * 0.28
  ch[HX] = Math.sin(t * 2.1 - 0.6) * 0.035 + Math.sin(t * 0.29) * 0.06
  ch[HZ] = Math.sin(t * 0.37 + 1) * 0.05
  ch[TX] = -0.18 + Math.sin(t * 1.1) * 0.06
  ch[TY] = Math.sin(t * 1.7) * 0.28
  ch[JAW] = 0.05 + Math.sin(t * 1.1) * 0.025
}

/** Its stride covers this much ground (hip heights), as the gaits are mixed now. */
export const strideOf = (s: QuadState): number => {
  let duty = 0, reach = 0
  for (let g = 0; g < 3; g++) { duty += GAITS[g]!.duty * s.mix[g]!; reach += GAITS[g]!.reach * s.mix[g]! }
  return reach / duty
}

/** Which gait suits a speed (m/s) for hips this high (m): animals of every size change at the same v² / g·h. */
export const pickGait = (s: QuadState, speed: number, hip: number, dt: number): void => {
  const f = speed / Math.sqrt(9.8 * Math.max(0.05, hip))
  const up = s.gait === 0 ? 0.92 : 2.05, down = s.gait === 2 ? 1.75 : 0.75
  if (s.gait < 2 && f > up) s.gait++
  else if (s.gait > 0 && f < down) s.gait--
  const k = 1 - Math.exp(-dt * 9)
  for (let g = 0; g < 3; g++) s.mix[g]! += ((g === s.gait ? 1 : 0) - s.mix[g]!) * k
}

/** The stride at `s.ph`. */
export const stride = (q: QuadRig, s: QuadState): void => {
  const [w, t, g] = s.mix
  const H = q.H, ph = s.ph
  const mixed = (f: (k: (typeof GAITS)[number]) => number): number => f(GAITS[0]) * w + f(GAITS[1]) * t + f(GAITS[2]) * g
  const duty = mixed(k => k.duty), reach = mixed(k => k.reach) * H, lift = mixed(k => k.lift) * H
  for (let k = 0; k < 4; k++) {
    const i = LEG + k * PER, front = k < 2
    const p = (((ph - mixed(m => m.at[k]!)) % 1) + 1) % 1
    // At a gallop a leg lands ahead and leaves under the body.
    const mid = g * 0.1 * H
    if (p < duty) {
      const d = p / duty
      ch[i + FZ] = mid + reach * (0.5 - d)
      // Over the toes at the end of it.
      ch[i + FOLD] = 0.34 * smooth(0.7, 1, d)
      ch[i + FY] = 0.03 * H * smooth(0.8, 1, d)
    } else {
      const d = (p - duty) / (1 - duty)
      // Leaves the ground as fast as it went back over it, and comes down with it.
      const m = -Math.min(1.1, (1 - duty) / duty)
      const d2 = d * d, d3 = d2 * d
      const e = -0.5 * (2 * d3 - 3 * d2 + 1) + m * (d3 - 2 * d2 + d) + 0.5 * (3 * d2 - 2 * d3) + m * (d3 - d2)
      ch[i + FZ] = mid + reach * e
      ch[i + FY] = lift * Math.sin(Math.PI * Math.pow(d, front ? 0.8 : 0.9)) + 0.03 * H * (1 - smooth(0, 0.2, d))
      ch[i + FOLD] = (front ? 1.15 : 0.75) * Math.sin(Math.PI * Math.pow(d, 0.62)) + 0.34 * (1 - smooth(0, 0.25, d))
    }
  }
  const c = (at: number, n = 1): number => Math.cos(TAU * n * (ph - at))
  // The trunk: over the standing legs at a walk, sprung from pair to pair at a trot, thrown and bent at a gallop.
  ch[BY] = H * (-0.05 * w + 0.014 * w * c(0.1, 2) + t * (-0.06 + 0.035 * c(0.48, 2)) + g * (-0.1 + 0.075 * c(0.93) + 0.03 * c(0.42, 2)))
  ch[PITCH] = 0.02 * w * c(0.35, 2) + 0.018 * t * c(0.2, 2) + 0.12 * g * c(0.72)
  // Gathered in the air (the back arched), stretched as the hind legs leave the ground.
  ch[BEND] = -0.03 * w - 0.03 * t + g * (-0.06 - 0.3 * c(0.93))
  ch[ROLL] = 0.045 * w * c(0.3) + 0.012 * t * c(0.25)
  ch[BX] = -0.03 * H * w * c(0.3)
  // The haunches swing with the hind leg that goes forward, the shoulders against them.
  ch[YAW] = 0.035 * w * c(0) + 0.02 * t * c(0)
  ch[BENDY] = -0.09 * w * c(0) - 0.05 * t * c(0)
  // The head is held steady against the trunk; at a walk it nods as each forefoot lands, at a gallop it is stretched out in front.
  ch[HX] = -ch[PITCH]! * 0.8 + 0.05 * w * c(0.3, 2) + 0.03 * t * c(0.1, 2) + g * 0.06
  ch[HY] = -ch[YAW]!
  ch[HF] = 0.05 * H * g * c(0.42)
  ch[TX] = -0.12 * w - 0.25 * t - 0.42 * g + 0.1 * g * c(0.1) + 0.05 * t * c(0.2, 2)
  ch[TY] = 0.18 * w * c(0.2) + 0.12 * t * c(0.1) + 0.05 * g * c(0)
  ch[JAW] = 0.05 + 0.16 * g + 0.05 * t + 0.04 * g * c(0.5)
}

/** Turning on the spot: the feet are lifted round one after the other. */
export const shuffle = (q: QuadRig, time: number, k: number): void => {
  each((i, front, side) => {
    const p = Math.max(0, Math.sin(time * 13 + (front ? 0 : Math.PI / 2) + (side > 0 ? Math.PI : 0)))
    ch[i + FY]! += p * 0.14 * q.H * k
    ch[i + FOLD]! += p * 0.5 * k
  })
}

// ── Down: struck to the ground, or dead ──

/** Falling on its side: the legs give way (forelegs first), the trunk rolls over them to the ground, the head and the tail last.
 *  `k`: how far (0 standing, 1 lying). */
const fall = (q: QuadRig, k: number, side: number, limp: number): void => {
  const buckle = smooth(0, 0.42, k), over = smooth(0.24, 0.86, k), last = smooth(0.62, 1, k)
  const H = q.H
  const lying = q.half * 0.9 - q.bodyY
  ch[BY] = lerp(lerp(ch[BY]!, -0.42 * H, buckle), lying + ch[UNDER]!, over)
  // Both wings folded together behind its back, flat on the ground.
  ch[WING] = lerp(ch[WING]!, 1.25, over)
  ch[BX] = lerp(ch[BX]!, side * 0.55 * H, over)
  ch[BZ] = lerp(ch[BZ]!, 0.12 * H, buckle)
  ch[PITCH] = lerp(ch[PITCH]!, 0.2 * (1 - over), buckle)
  ch[ROLL] = lerp(ch[ROLL]!, -side * 1.5, over)
  ch[YAW] = lerp(ch[YAW]!, side * 0.1, over)
  ch[BEND] = lerp(ch[BEND]!, -0.16, over)
  ch[BENDY] = lerp(ch[BENDY]!, 0, over)
  ch[HF] = lerp(ch[HF]!, 0, buckle)
  // Held up till the shoulder is down, then the neck lets go: onto the ground, a little back.
  ch[HX] = lerp(ch[HX]!, lerp(-0.25, 0.08, last), buckle)
  ch[HY] = lerp(ch[HY]!, side * lerp(-0.2, 0.34, last), over)
  ch[HZ] = lerp(ch[HZ]!, 0, over)
  ch[TX] = lerp(ch[TX]!, 0.1, last)
  ch[TY] = lerp(ch[TY]!, side * 0.35, last)
  ch[JAW] = lerp(ch[JAW]!, 0.16 + 0.12 * limp, over)
  each((i, front, s) => {
    ch[i + FZ] = lerp(ch[i + FZ]!, (front ? 0.3 : 0.16) * H, buckle)
    ch[i + FY]! *= 1 - buckle
    ch[i + FREE] = Math.max(ch[i + FREE]!, over)
    // Lying, the legs are let go: a little bent, the upper ones forward of the lower ones and sunk toward the ground.
    const upper = s !== side
    ch[i + F1] = lerp(ch[i + F1]!, front ? (upper ? -0.62 : -0.25) : (upper ? -0.35 : 0.12), over)
    ch[i + F2] = lerp(ch[i + F2]!, front ? (upper ? 0.55 : 0.3) : (upper ? 0.5 : 0.2), over)
    ch[i + F3] = lerp(ch[i + F3]!, front ? 0.7 : 0.3, over)
    ch[i + FS] = lerp(ch[i + FS]!, upper ? side * 0.26 : side * 0.04, over)
  })
}

/** Sitting on its haunches: the rump on the ground, the hind feet beside it, the forelegs straight under a raised chest. */
const sitDown = (q: QuadRig, k: number): void => {
  const H = q.H
  ch[PITCH] = lerp(ch[PITCH]!, -0.62, k)
  ch[BEND] = lerp(ch[BEND]!, -0.22, k)
  ch[BY] = lerp(ch[BY]!, -0.16 * H, k)
  ch[BZ] = lerp(ch[BZ]!, -0.12 * H, k)
  ch[HX]! += 0.5 * k
  ch[TX] = lerp(ch[TX]!, 0.55, k)
  each((i, front) => { ch[i + FZ] = lerp(ch[i + FZ]!, (front ? -0.14 : 0.42) * H, k) })
}

/** Lying on its belly: the elbows and the haunches on the ground, the forelegs out in front, the hind legs folded under, the head
 *  down on its paws, breathing slowly. */
export const lieDown = (q: QuadRig, k: number, time: number, seed: number): void => {
  const H = q.H, breath = Math.sin(time * 1.4 + seed)
  ch[BY] = lerp(ch[BY]!, q.belly * 0.92 - q.bodyY + breath * 0.02 * H, k)
  ch[PITCH] = lerp(ch[PITCH]!, 0.05, k)
  ch[BEND] = lerp(ch[BEND]!, -0.06, k)
  for (const c of [BX, BZ, ROLL, YAW, BENDY, HZ]) ch[c] = lerp(ch[c]!, 0, k)
  ch[HX] = lerp(ch[HX]!, 0.36 + breath * 0.02, k)
  ch[HY] = lerp(ch[HY]!, 0.12, k)
  ch[TX] = lerp(ch[TX]!, 0.25, k)
  ch[TY] = lerp(ch[TY]!, 0.4, k)
  ch[JAW] = lerp(ch[JAW]!, 0.02, k)
  each((i, front) => { ch[i + FZ] = lerp(ch[i + FZ]!, (front ? 0.62 : 0.4) * H, k); ch[i + FY] = lerp(ch[i + FY]!, 0.04 * H, k) })
}

// ── Attacks ──

/** The four feet of a lunge of `far` (hip heights): the forefeet leave the ground with the spring and land on the hit, the hind feet
 *  push and follow; then all step back, one after the other. */
const lungeFeet = (q: QuadRig, b: Beats, far: number): void => {
  const h = Math.min(1, b.hit), H = q.H
  each((i, front, side) => {
    const go = front ? h : smooth(0.35, 1, h)
    const lag = (front ? 0 : 0.22) + (side > 0 ? 0.16 : 0)
    const home = smooth(lag, lag + 0.6, b.out)
    ch[i + FZ]! += (front ? 0.92 : 0.6) * far * H * go * (1 - home)
    ch[i + FY]! += (front ? 0.34 : 0.14) * H * Math.sin(Math.PI * go) + 0.13 * H * Math.sin(Math.PI * home)
    ch[i + FOLD]! += 0.8 * Math.sin(Math.PI * go) + 0.6 * Math.sin(Math.PI * home)
  })
}

/** How wide a wolf, a bear or a rat opens its mouth to bite (rad). */
const BITE_GAPE = 0.85

const bite = (q: QuadRig, u: Unit, b: Beats): void => {
  const a = u.action!, H = q.H
  // Low on the haunches, the forehand light; then thrown forward by the hind legs, the back straightening behind the jaws.
  ch[BY]! += beat(b, -0.24, -0.1) * H + 0.16 * H * Math.sin(Math.PI * Math.min(1, b.hit)) * (1 - b.out)
  ch[BZ]! += beat(b, -0.34, 1) * H
  ch[PITCH]! += beat(b, 0.02, 0.06) - 0.22 * Math.sin(Math.PI * Math.min(1, b.hit)) * (b.hit < 1 ? 1 : 0)
  ch[BEND]! += beat(b, -0.3, 0.14)
  const gape = b.coil * (1 - smooth(0.55, 0.98, b.hit)) * (1 - b.out)
  ch[HX]! += beat(b, -0.3, 0.28) - 0.14 * gape
  ch[HF]! += beat(b, -0.1, 0.26) * H
  ch[JAW] = 0.02 + BITE_GAPE * gape
  if (a.t >= a.hitAt) {
    // It tears at what it holds: the head, and the shoulders behind it.
    const tear = Math.sin((a.t - a.hitAt) * 30) * (1 - b.out)
    ch[HY]! += 0.34 * tear; ch[HZ]! += 0.16 * tear; ch[YAW]! += 0.07 * tear
    ch[BZ]! -= 0.12 * H * Math.abs(tear)
  }
  ch[TX]! += beat(b, -0.2, -0.35)
  lungeFeet(q, b, 1)
}

/** Tusks or horns: the head goes down and in, then is thrown up, the shoulders and the forehand after it. */
const gore = (q: QuadRig, b: Beats): void => {
  const H = q.H, h = Math.min(1, b.hit)
  ch[BY]! += beat(b, -0.2, 0.05) * H
  ch[BZ]! += beat(b, -0.32, 0.95) * H
  ch[PITCH]! += beat(b, 0.14, -0.18) + 0.1 * Math.sin(Math.PI * h) * (b.hit < 1 ? 1 : 0)
  ch[BEND]! += beat(b, -0.26, 0.12)
  ch[HX]! += beat(b, 0.42, -0.5) + 0.25 * Math.sin(Math.PI * h) * (b.hit < 1 ? 1 : 0)
  ch[HZ]! += beat(b, 0.12, -0.26)
  ch[HF]! += beat(b, 0, 0.1) * H
  ch[JAW] = 0.05 + beat(b, 0, 0.3)
  ch[TX]! += beat(b, 0.1, -0.5)
  lungeFeet(q, b, 0.95)
}

/** A blow with a forepaw: up on the haunches a little, the paw drawn back beside the head, then down and across. */
const swipe = (q: QuadRig, b: Beats, side: number): void => {
  const H = q.H, h = Math.min(1, b.hit), up = b.coil * (1 - h)
  ch[BY]! += beat(b, 0.06, -0.12) * H
  ch[BZ]! += beat(b, -0.3, 0.75) * H
  ch[BX]! -= side * beat(b, 0.12, -0.06) * H
  ch[PITCH]! += beat(b, -0.34, 0.12)
  ch[ROLL]! += side * beat(b, 0.16, -0.14)
  ch[YAW]! += side * beat(b, 0.2, -0.28)
  ch[BEND]! += beat(b, 0.06, 0.02)
  ch[HX]! += beat(b, 0.12, 0.12)
  ch[HY]! -= side * beat(b, 0.16, -0.2)
  ch[JAW] = 0.05 + beat(b, 0.4, 0.3)
  lungeFeet(q, b, 0.75)
  const i = LEG + (side > 0 ? 1 : 0) * PER
  ch[i + FREE] = Math.max(up, Math.sin(Math.PI * smooth(0, 1, h)) * 0.8)
  ch[i + F1] = lerp(-0.9, -1.25, h); ch[i + F2] = lerp(-0.6, 0.2, h); ch[i + F3] = lerp(0.5, -0.2, h)
  ch[i + FS] = side * lerp(0.35, -0.2, h)
}

/** Up on the hind legs, the forelegs folded before the chest, then the whole weight down on them. */
const rear = (q: QuadRig, b: Beats): void => {
  const H = q.H, h = Math.min(1, b.hit), up = b.coil * (1 - h)
  ch[PITCH]! += beat(b, -0.86, 0.16)
  ch[BEND]! += beat(b, -0.1, -0.1)
  ch[BY]! += beat(b, 0.42, -0.3) * H
  ch[BZ]! += beat(b, -0.3, 0.12) * H
  ch[HX]! += beat(b, 0.34, 0.3)
  ch[JAW] = 0.05 + beat(b, 0.6, 0.35)
  ch[TX]! += beat(b, 0.4, -0.5)
  each((i, front, side) => {
    if (!front) { ch[i + FZ]! += beat(b, 0.12, 0.05) * H; return }
    ch[i + FREE] = up
    // (Not both alike: one paw higher.)
    ch[i + F1] = -0.5 - side * 0.14; ch[i + F2] = 0.35 + side * 0.1; ch[i + F3] = 0.9; ch[i + FS] = side * 0.08
    ch[i + FZ]! += 0.22 * H * h * (1 - b.out)
  })
}

/** A leap: it sinks onto its legs, springs, flies stretched out with the forelegs in front, and lands on them. */
const leap = (q: QuadRig, u: Unit, b: Beats): void => {
  const a = u.action!, H = q.H
  const w = a.t / Math.max(0.02, a.hitAt)
  const crouch = smooth(0, 0.34, w) * (1 - smooth(0.4, 0.52, w))
  const air = smooth(0.4, 0.5, w) * (1 - smooth(0.93, 1, w))
  const nose = smooth(0.45, 1, w)
  const land = w >= 1 ? 1 - smooth(0, 0.55, b.out + (a.t - a.hitAt) * 1.2) : 0
  ch[BY]! += (-0.4 * crouch - 0.4 * land) * H
  ch[BZ]! += (-0.3 * crouch + 0.1 * land) * H
  ch[PITCH]! += 0.06 * crouch + air * lerp(-0.55, 0.42, nose) + 0.12 * land
  ch[BEND]! += -0.3 * crouch + air * lerp(0.25, -0.3, nose) - 0.3 * land
  ch[HX]! += -0.25 * crouch - 0.7 * air * lerp(-0.55, 0.42, nose) + 0.1 * land
  ch[JAW] = 0.05 + 0.25 * crouch + 0.65 * air + 0.2 * land
  ch[TX]! += -0.5 * air
  each((i, front, side) => {
    ch[i + FREE] = air
    const s = side * 0.1
    ch[i + F1] = front ? lerp(-0.4, -0.95, nose) + s : lerp(0.75, -0.25, nose) - s
    ch[i + F2] = front ? lerp(1.1, 0.1, nose) : lerp(-0.35, 0.25, nose)
    ch[i + F3] = front ? lerp(0.9, -0.1, nose) : lerp(0.5, 0.2, nose)
    ch[i + FS] = 0
  })
}

/** A howl or a roar: the head goes low and gathers breath, then up and back, the chest lifted over straight forelegs. */
const roar = (q: QuadRig, b: Beats, time: number): void => {
  const H = q.H, h = Math.min(1, b.hit) * (1 - b.out)
  ch[BY]! += beat(b, -0.14, 0.03) * H
  ch[BZ]! += beat(b, -0.1, -0.16) * H
  ch[PITCH]! += beat(b, 0.12, -0.24)
  ch[BEND]! += beat(b, -0.12, -0.08)
  ch[HX]! += beat(b, 0.4, -0.72)
  ch[JAW] = 0.05 + beat(b, 0.1, 0.62)
  ch[HY]! += Math.sin(time * 38) * 0.03 * h
  ch[BX]! += Math.sin(time * 41) * 0.012 * H * h
  ch[TX]! += beat(b, 0.2, -0.3)
}

/** A breath: it braces and draws in air, the chest up and back; then the neck goes out and the jaws stand open. */
const blow = (q: QuadRig, b: Beats, time: number): void => {
  const H = q.H, h = Math.min(1, b.hit) * (1 - b.out)
  ch[BY]! += beat(b, 0.02, -0.14) * H
  ch[BZ]! += beat(b, -0.34, 0.26) * H
  ch[PITCH]! += beat(b, -0.2, 0.08)
  ch[BEND]! += beat(b, -0.16, 0.02)
  ch[HX]! += beat(b, -0.42, 0.12)
  ch[HF]! += beat(b, -0.1, 0.2) * H
  ch[JAW] = 0.05 + beat(b, 0.3, 0.62)
  ch[HY]! += Math.sin(time * 5) * 0.12 * h
  ch[BX]! += Math.sin(time * 43) * 0.01 * H * h
}

/** The serpent tail's lash (#210's chimera): the body braces low and turns its haunch in; the tail does the work. */
const lash = (q: QuadRig, b: Beats): void => {
  ch[BY]! += beat(b, -0.16, -0.2) * q.H
  ch[PITCH]! += beat(b, 0.12, 0.08)
  ch[YAW]! += beat(b, 0.12, -0.16)
  ch[BENDY]! += beat(b, 0.26, -0.3)
  ch[HX]! += beat(b, -0.1, 0.2)
  ch[TX] = beat(b, -0.75, 1.35)
  ch[TY] = beat(b, 0.7, -0.5)
}

/** Before a charge: the head low, the weight back, a forefoot raking the ground. */
export const paw = (q: QuadRig, b: Beats, t: number): void => {
  const H = q.H, k = b.coil * (1 - Math.min(1, b.hit))
  ch[BY]! -= 0.12 * H * k
  ch[BZ]! -= 0.2 * H * k
  ch[PITCH]! += 0.08 * k
  ch[HX]! += 0.42 * k
  ch[BX]! += 0.1 * H * k
  const p = (t * 2.1) % 1, i = LEG
  const back = smooth(0.35, 0.75, p) * (1 - smooth(0.85, 1, p))
  ch[i + FZ]! += (0.25 - 0.85 * back) * H * k
  ch[i + FY]! += 0.3 * H * Math.sin(Math.PI * clamp01(p / 0.4)) * k
  ch[i + FOLD]! += (0.9 * Math.sin(Math.PI * clamp01(p / 0.4)) + 0.5 * back) * k
  ch[HY]! += 0.08 * Math.sin(TAU * p) * k
}

// ── From the channels to the bones ──

const _e = new Euler(), _qb = new Quaternion(), _qr = new Quaternion(), _qi = new Quaternion(), _qx = new Quaternion(), _qz = new Quaternion()
const _b = new Vector3(), _r = new Vector3(), _h = new Vector3(), _t = new Vector3()
const X = new Vector3(1, 0, 0), Z = new Vector3(0, 0, 1)
const turnTo = (rig: Rig, name: string, rx: number, ry: number, rz: number): void => {
  const b = rig.bones[name], r = rig.rest[name]
  if (b && r) b.quaternion.copy(r.q).multiply(_qx.setFromEuler(_e.set(rx, ry, rz)))
}

export const applyQuad = (rig: Rig, q: QuadRig, c: Float32Array): void => {
  const body = rig.bones.body!, rump = rig.bones.rump
  _b.set(c[BX]!, q.bodyY + c[BY]!, q.bodyZ + c[BZ]!)
  body.position.copy(rig.rest.body!.p); body.position.x += c[BX]!; body.position.y += c[BY]!; body.position.z += c[BZ]!
  _qb.setFromEuler(_e.set(c[PITCH]!, c[YAW]!, c[ROLL]!))
  body.quaternion.copy(rig.rest.body!.q).multiply(_qb)
  if (rump) {
    _qr.setFromEuler(_e.set(c[BEND]!, c[BENDY]!, 0))
    rump.quaternion.copy(_qr)
    _r.set(0, q.rumpY, q.rumpZ).applyQuaternion(_qb).add(_b)
    _qr.premultiply(_qb)
  } else { _qr.copy(_qb); _r.copy(_b) }
  // Short stout legs (a mole's, a rat's) fold their paws less.
  const stiff = clamp((q.H - 0.12) / 0.22, 0.4, 1)
  for (let k = 0; k < 4; k++) {
    const name = QUAD_LEGS[k]!, l = q.legs[name], i = LEG + k * PER
    const bone = rig.bones['leg' + name]!, rest = rig.rest['leg' + name]!.p
    // The paw's place, seen from the hip in the trunk's own frame.
    const qp = l.hind ? _qr : _qb
    _h.copy(rest).applyQuaternion(qp).add(l.hind ? _r : _b)
    _t.set(rest.x + c[i + FX]!, c[i + FY]!, l.footZ + c[i + FZ]!).sub(_h).applyQuaternion(_qi.copy(qp).invert())
    const spread = Math.atan2(_t.x, Math.max(0.02, -_t.y))
    const ty = -Math.hypot(_t.x, _t.y), tz = _t.z
    const up = c[PITCH]! + (l.hind && rump ? c[BEND]! : 0)
    // The paw keeps its angle to the ground, and gives way only if the leg is too short: it goes up on its toes.
    let A3 = l.a3 + c[i + FOLD]! * stiff - up
    const most = (l.l1 + l.l2) * 0.995
    let hy = ty + l.l3 * Math.cos(A3), hz = tz + l.l3 * Math.sin(A3)
    if (Math.hypot(hy, hz) > most) {
      const line = Math.atan2(-tz, -ty), from = A3
      let lo = 0, hi = 1
      for (let n = 0; n < 6; n++) {
        const m = (lo + hi) / 2
        A3 = lerp(from, line, m)
        hy = ty + l.l3 * Math.cos(A3); hz = tz + l.l3 * Math.sin(A3)
        if (Math.hypot(hy, hz) > most) lo = m; else hi = m
      }
      A3 = lerp(from, line, hi)
      hy = ty + l.l3 * Math.cos(A3); hz = tz + l.l3 * Math.sin(A3)
    }
    const d = clamp(Math.hypot(hy, hz), (l.l1 + l.l2) * 0.34, most)
    const way = Math.atan2(-hz, -hy)
    const open = Math.acos(clamp((l.l1 * l.l1 + d * d - l.l2 * l.l2) / (2 * l.l1 * d), -1, 1))
    let A1 = way + (l.hind ? -open : open)
    const ky = -Math.cos(A1) * l.l1, kz = -Math.sin(A1) * l.l1
    let A2 = Math.atan2(-(-Math.sin(way) * d - kz), -(-Math.cos(way) * d - ky))
    const f = c[i + FREE]!
    let side = spread
    if (f > 0) {
      A1 = lerp(A1, l.a1 + c[i + F1]!, f)
      A2 = lerp(A2, l.a2 + c[i + F2]!, f)
      A3 = lerp(A3, l.a3 + c[i + F3]!, f)
      side = lerp(spread, c[i + FS]!, f)
    }
    const r1 = A1 - l.a1, r2 = A2 - l.a2, r3 = A3 - l.a3
    bone.quaternion.copy(_qz.setFromAxisAngle(Z, side)).multiply(_qx.setFromAxisAngle(X, r1))
    rig.bones['shin' + name]!.quaternion.setFromAxisAngle(X, r2 - r1)
    rig.bones['foot' + name]!.quaternion.setFromAxisAngle(X, r3 - r2)
  }
  // (A dragon has its own neck, wings and tail: `dragon.ts`.)
  if (rig.dragon) return
  const head = rig.bones.head
  if (head) { head.position.copy(rig.rest.head!.p); head.position.z += c[HF]! }
  turnTo(rig, 'head', c[HX]!, c[HY]!, c[HZ]!)
  turnTo(rig, 'jaw', c[JAW]!, 0, 0)
  turnTo(rig, 'tail', c[TX]!, c[TY]!, 0)
  if (rig.bones.wingL) { turnTo(rig, 'wingL', 0, 0, -c[WING]!); turnTo(rig, 'wingR', 0, 0, c[WING]!) }
}

/** The pose in `ch` onto the rig, eased out of the one before whenever `key` changes. */
export const show = (rig: Rig, q: QuadRig, s: QuadState, key: unknown, dt: number): void => applyQuad(rig, q, settle(s.blend, ch, key, dt))

export const tick = (s: QuadState, time: number): number => {
  const dt = s.blend.fresh ? 0 : clamp(time - s.blend.last, 0, 0.1)
  s.blend.last = time
  return dt
}

/** Which way it goes over: the way the blow went, else to its own side by turns. */
const fallSide = (v: RigView, u: Unit): number => {
  const across = Math.sin(v.hitYaw - v.yaw)
  return Math.abs(across) > 0.15 && v.hitYaw !== 0 ? Math.sign(across) : u.id % 2 ? 1 : -1
}

/** What an attack looks like: by what it has to attack with. */
const SPRUNG = new Set(['slam', 'smash', 'barrage'])
const CALLS = new Set(['enrage', 'summon', 'heal'])
/** Tusks and a goat's horns toss; a lion's paw and a digger's claws strike; everything else on four legs bites. */
const HORNS = new Set(['tusker', 'tuskerCameo', 'chimera'])
const CLAWS = new Set(['sphinx', 'boreMole'])

/** A living four-legged animal, for this frame. */
export const quad = (v: RigView, u: Unit, time: number, speed: number, dt0: number): void => {
  const r = v.rig, q = r.quad!, s = quadState(r)
  tick(s, time)
  const dt = clamp(dt0, 0, 0.1)
  ch.fill(0)
  const a = u.action
  const kind = a ? a.id : ''
  const fit = v.scale * r.mesh.scale.y
  // A charge moves it faster than its own legs say.
  const charging = kind === 'charge' && !!a && a.t >= a.hitAt
  const real = dt > 1e-4 ? Math.hypot(u.x - s.x, u.z - s.z) / dt : 0
  s.x = u.x; s.z = u.z
  const going = charging && real < 30 ? Math.max(speed, real) : speed
  const walking = going > 0.3 && (v.go || charging)
  s.speed += (going - s.speed) * (s.speed < 0.3 ? 1 : 1 - Math.exp(-dt * 10))
  const b = beatsOf(u, 0.12)
  let acting = b.on && !(charging && walking)
  // A scene's long breath (#210's chimera, `breathe`): held open the whole stream, back to rest at its end.
  if (acting && kind === 'breathe' && a && a.t >= a.hitAt) { b.hit = 1; b.out = inOut(clamp01((a.t - (a.end - 0.3)) / 0.3)) }

  if (walking && !acting) {
    pickGait(s, s.speed, q.H * fit, dt)
    const back = v.vx * Math.sin(v.yaw) + v.vz * Math.cos(v.yaw) < -0.3 * speed ? -1 : 1
    s.ph = (s.ph + back * s.speed * dt / (strideOf(s) * q.H * fit) + 1) % 1
    stride(q, s)
    if (charging) { ch[HX]! += 0.35; ch[HF]! += 0.06 * q.H }
    // Into a turn: the head first, the haunches after.
    const bend = clamp(v.yawRate * 0.05, -0.25, 0.25)
    ch[HY]! += bend; ch[BENDY]! -= bend * 0.8; ch[ROLL]! -= bend * 0.35
  } else {
    stand(q, time, v.phase)
    const turning = smooth(0.7, 2.5, Math.abs(v.yawRate)) * (acting ? 0 : 1)
    if (turning > 0) { shuffle(q, time, turning); ch[HY]! += clamp(v.yawRate * 0.08, -0.3, 0.3) * turning }
  }

  ch[WING] = 0.2 + 0.1 * Math.sin(time * 2.2 + v.phase) + (acting ? beat(b, 0.7, SPRUNG.has(kind) ? -0.25 : 0.2) : 0)
  if (v.man) ch[UNDER] = MAN_UNDER
  let airborne = false
  if (acting && a) {
    if (kind === 'leap' || kind === 'jump') { leap(q, u, b); airborne = true }
    // (The Sphinx's sand: up on her haunches, the wings spread, and down.)
    else if (SPRUNG.has(kind) || (kind === 'lob' && u.kind === 'sphinx')) rear(q, b)
    else if (CALLS.has(kind)) roar(q, b, time)
    else if (kind === 'cone' || kind === 'breathe') blow(q, b, time)
    else if (kind === 'lash') lash(q, b)
    else if (kind === 'charge') paw(q, b, a.t)
    else if (v.man) {
      // Under an archer: the horse stands to the shot, sinks a little and takes the kick.
      ch[BY]! += beat(b, -0.06, -0.02) * q.H; ch[BZ]! += beat(b, 0.04, -0.12) * q.H
    } else if (kind === 'blink') {
      // Sinks into its own shadow, and is up again.
      ch[BY]! += beat(b, -0.45, 0.06) * q.H; ch[BZ]! += beat(b, -0.2, 0.2) * q.H; ch[BEND]! += beat(b, -0.3, 0.1); ch[HX]! += beat(b, -0.2, 0.1)
    } else if (HORNS.has(u.kind)) gore(q, b)
    else if (CLAWS.has(u.kind)) swipe(q, b, u.swings % 2 ? 1 : -1)
    else bite(q, u, b)
    // Held strength shakes.
    ch[BZ]! += Math.sin(time * 44) * 0.02 * q.H * b.hold
  }

  const sit = !acting && !walking ? inOut(clamp01(u.sit ?? 0)) : 0
  if (sit > 0.001) sitDown(q, sit)
  const lie = !acting && !walking ? inOut(clamp01(u.lie ?? 0)) : 0
  if (lie > 0.001) { if (u.corpse) fall(q, lie, u.id % 2 ? 1 : -1, 1); else lieDown(q, lie, time, v.phase) }

  // It comes into the world low on its feet, the head down, and gets up.
  if (v.crouch > 0) { ch[BY]! -= 0.42 * q.H * v.crouch; ch[HX]! += 0.5 * v.crouch; ch[PITCH]! += 0.1 * v.crouch }

  // A hit throws the trunk the way the blow went, over planted feet, and it springs back.
  const c = s.recoil
  const hurt = recoil(c, u.flinch, v.hitYaw, v.yaw, dt)
  if (hurt > 1e-3) {
    ch[BZ]! += c.z * 1.9 * q.H; ch[BX]! += c.x * 1.7 * q.H
    ch[BY]! -= hurt * 0.8 * q.H
    ch[ROLL]! -= c.x * 1.1; ch[BEND]! -= hurt * 0.9; ch[HX]! -= hurt * 1.6 - Math.max(0, c.z) * 1.4
    ch[HY]! += c.x * 2.6; ch[BENDY]! -= c.x * 1.2
    ch[JAW]! += hurt * 1.8
  }

  // Stunned: the legs apart, the head low and swinging, the trunk swaying over the feet.
  if (v.dazed > 0.01) {
    const k = v.dazed, t = time * 3.4
    ch[BY]! -= 0.2 * q.H * k
    ch[BX]! += Math.sin(t) * 0.17 * q.H * k; ch[BZ]! += Math.cos(t * 0.8) * 0.08 * q.H * k
    ch[ROLL]! += Math.sin(t + 0.6) * 0.12 * k; ch[PITCH]! += 0.08 * k
    ch[HX]! += (0.34 + 0.08 * Math.sin(t * 1.3)) * k; ch[HY]! += Math.sin(t - 0.7) * 0.3 * k; ch[HZ]! += Math.cos(t) * 0.24 * k
    ch[JAW]! += 0.16 * k
    each((i, front) => { ch[i + FZ]! += (front ? 0.14 : -0.1) * q.H * k })
  }
  // Afraid: small, the tail between its legs.
  if (v.scared > 0.01) {
    const k = v.scared
    ch[BY]! -= 0.22 * q.H * k; ch[HX]! += 0.25 * k; ch[BEND]! -= 0.2 * k; ch[TX]! += 0.9 * k; ch[BX]! += Math.sin(time * 47) * 0.012 * q.H * k
  }
  // Knocked down, or thrown into the air: on its side; the legs paddling for the ground.
  if (v.down < 0.02 && v.air < 0.02) s.side = fallSide(v, u)
  if (v.down > 0.001) fall(q, v.down, s.side, 0.4)
  if (v.air > 0.01) {
    ch[ROLL]! -= s.side * 0.5 * v.air; ch[PITCH]! -= 0.3 * v.air; ch[HX]! -= 0.3 * v.air; ch[JAW]! += 0.4 * v.air
    each((i, front, side) => {
      const t = time * 15 + (front ? 0 : 1.8) + (side > 0 ? Math.PI : 0)
      ch[i + FREE] = Math.max(ch[i + FREE]!, v.air)
      ch[i + F1] = lerp(ch[i + F1]!, Math.sin(t) * 0.55 - 0.15, v.air); ch[i + F2] = lerp(ch[i + F2]!, Math.sin(t - 1) * 0.5 + 0.3, v.air); ch[i + F3] = lerp(ch[i + F3]!, 0.5, v.air)
    })
  }

  show(r, q, s, acting ? a : walking ? 1 : 0, dt)

  v.rootZ = v.pitch = v.roll = 0
  v.hopY = 0
  v.leapK = 0
  if (airborne && a && a.t < a.hitAt) {
    const k = clamp01((a.t / a.hitAt - 0.45) / 0.55)
    v.hopY = 0.85 * Math.sin(k * Math.PI) * (1 - 0.25 * k)
    v.leapK = k * k * (3 - 2 * k)
  }
  v.trail = acting && !CALLS.has(kind) && kind !== 'cone' && kind !== 'breathe' && b.hit > 0 && b.out < 0.25 ? 1 - b.out * 4 : 0
  v.trailOff = 0
  v.trailHeavy = u.s.atkHeavy
  v.hopFrom = b.on ? Math.min(1, b.hit) : 0
}

/** A centaur's man is broader than his horse: he keeps its flank this far off the ground (rig units). */
const MAN_UNDER = 0.09

/** Seconds a dying animal takes to the ground. */
export const QUAD_FALL_S = 0.62

/** A dead one: from whatever it was doing, down on its side; it lies still. */
export const quadDeath = (v: RigView, u: Unit, dt: number): void => {
  const r = v.rig, q = r.quad!, s = quadState(r)
  ch.fill(0)
  if (s.blend.key !== 'dead') s.side = fallSide(v, u)
  if (v.man) ch[UNDER] = MAN_UNDER
  const k = clamp01(u.deadT / QUAD_FALL_S)
  fall(q, k, s.side, 1)
  // The weight comes to rest: the trunk gives once, the legs swing on a moment.
  const give = Math.sin(clamp01((u.deadT - QUAD_FALL_S * 0.8) / 0.22) * Math.PI)
  ch[BY]! += give * 0.05 * q.H
  each((i, front) => { ch[i + F1]! += give * (front ? -0.2 : 0.16) })
  show(r, q, s, 'dead', dt)
}

// ── The dragon's trunk and legs ──

const dragons = new WeakMap<object, QuadRig>()
/** A dragon's legs (it is built with its joints), as the solver knows them. */
const measured = (r: Rig): QuadRig => {
  const known = dragons.get(r.rest)
  if (known) return known
  const at = r.rest.body!.p, back = r.rest.rump?.p, legs = {} as QuadRig['legs']
  let H = 0
  for (const name of QUAD_LEGS) {
    const h = r.rest['leg' + name]!.p, k = r.rest['shin' + name]!.p, f = r.rest['foot' + name]!.p
    // (The hind legs hang from the loins.)
    const hind = name[0] === 'B', oy = at.y + (hind && back ? back.y : 0), oz = at.z + (hind && back ? back.z : 0)
    const sole = Math.max(0.03, oy + h.y + k.y + f.y)
    legs[name] = {
      hind, side: name[1] === 'L' ? -1 : 1, hipY: h.y, hipZ: h.z,
      l1: Math.hypot(k.y, k.z), l2: Math.hypot(f.y, f.z), l3: sole, a1: Math.atan2(-k.z, -k.y), a2: Math.atan2(-f.z, -f.y), a3: 0,
      footZ: oz + h.z + k.z + f.z, kneeY: 0, hockY: 0
    }
    H = Math.max(H, oy + h.y)
  }
  const p = r.mesh.geometry.attributes.position!, j = r.mesh.geometry.attributes.skinIndex!, ib = r.mesh.skeleton.bones.indexOf(r.bones.body!)
  let half = 0, low = Infinity
  for (let i = 0; i < p.count; i++) if (j.getX(i) === ib) { half = Math.max(half, Math.abs(p.getX(i))); low = Math.min(low, p.getY(i)) }
  const q: QuadRig = { legs, H, bodyY: at.y, bodyZ: at.z, rumpY: back?.y ?? 0, rumpZ: back?.z ?? 0, half, belly: at.y - low, bendFrom: 0, bendTo: 0 }
  dragons.set(r.rest, q)
  return q
}

/** What the dragon's own performance (`dragon.ts`) asks of its trunk: offsets (rig units) and turns (rad), on top of its gait; and what
 *  the attack does with the body and the four feet (`feet` writes it into `ch`). */
export interface DragonBody { x: number; y: number; z: number; pitch: number; roll: number; walk: number; back: number; feet?: (q: QuadRig) => void }

/**
 * The trunk on its four feet: it walks, trots or gallops on them (`walk` how fast, m/s, `back` −1 backwards), or stands and does what
 * `feet` says: the legs are solved from the hips down to wherever that puts the paws. Returns the trunk's pitch.
 */
export const dragonBody = (v: RigView, u: Unit, d: DragonBody, key: unknown, dt: number): number => {
  const r = v.rig, q = measured(r), s = quadState(r)
  s.rig = q
  ch.fill(0)
  if (d.walk > 0.3) {
    pickGait(s, d.walk, q.H * v.scale * r.mesh.scale.y, dt)
    s.ph = (s.ph + d.back * d.walk * dt / (strideOf(s) * q.H * v.scale * r.mesh.scale.y) + 1) % 1
    stride(q, s)
    ch[PITCH]! *= 0.7
    // Into a turn: the haunches after the shoulders.
    const bend = clamp(v.yawRate * 0.05, -0.22, 0.22)
    ch[BENDY]! -= bend; ch[ROLL]! -= bend * 0.35
  } else {
    const turning = smooth(0.25, 1.2, Math.abs(v.yawRate))
    if (turning > 0) shuffle(q, s.blend.last * 0.45, turning)
  }
  s.blend.last += dt
  ch[BX]! += d.x; ch[BY]! += d.y; ch[BZ]! += d.z; ch[PITCH]! += d.pitch; ch[ROLL]! += d.roll
  d.feet?.(q)
  if (v.crouch > 0) ch[BY]! -= 0.4 * q.H * v.crouch
  const c = s.recoil, hurt = recoil(c, u.flinch, v.hitYaw, v.yaw, dt, 2.6)
  if (hurt > 1e-3) { ch[BZ]! += c.z * q.H; ch[BX]! += c.x * q.H; ch[BY]! -= hurt * 0.5 * q.H; ch[ROLL]! -= c.x * 0.9; ch[PITCH]! += c.z * 0.7 }
  if (v.dazed > 0.01) {
    const t = s.blend.last * 2.6
    ch[BY]! -= 0.12 * q.H * v.dazed; ch[BX]! += Math.sin(t) * 0.12 * q.H * v.dazed; ch[ROLL]! += Math.sin(t + 0.6) * 0.07 * v.dazed
  }
  show(r, q, s, key, dt)
  return s.blend.out[PITCH]!
}

/** In the air: nothing under its feet. `fill` writes the trunk and the four hanging legs into `ch`. */
export const airBody = (v: RigView, u: Unit, fill: (q: QuadRig) => void, dt: number): void => {
  const r = v.rig, q = measured(r), s = quadState(r)
  ch.fill(0)
  fill(q)
  s.blend.last += dt
  const c = s.recoil, hurt = recoil(c, u.flinch, v.hitYaw, v.yaw, dt, 2.6)
  if (hurt > 1e-3) { ch[BZ]! += c.z * q.H; ch[BX]! += c.x * q.H; ch[BY]! -= hurt * 0.5 * q.H; ch[ROLL]! -= c.x * 1.4; ch[PITCH]! += c.z * 0.9 }
  show(r, q, s, 'air', dt)
}

/** It is felled: the forelegs give, the chest comes down, the haunches after, and it settles over one side on its belly, the feet
 *  slid out from under it (`k` 0 … 1). */
export const dragonFall = (v: RigView, k: number, side: number, dt: number): void => {
  const r = v.rig, q = measured(r), s = quadState(r)
  ch.fill(0)
  const fore = smooth(0, 0.5, k), hind = smooth(0.25, 0.8, k), last = smooth(0.7, 1, k)
  const down = q.belly * 0.86 - q.bodyY
  ch[BY] = down * (fore * 0.55 + hind * 0.45) + 0.05 * q.H * Math.sin(Math.PI * last)
  ch[PITCH] = 0.3 * fore * (1 - hind) + 0.03 * hind
  ch[ROLL] = -side * 0.26 * hind; ch[BX] = side * 0.12 * q.H * hind; ch[BZ] = 0.12 * q.H * fore; ch[YAW] = side * 0.12 * hind
  each((i, front, sd) => {
    ch[i + FZ] = (front ? 0.62 * fore : -0.42 * hind) * q.H * (sd === side ? 1 : 0.75)
    ch[i + FY] = 0.05 * q.H * (front ? fore : hind)
  })
  show(r, q, s, 'dead', dt)
}

/** A mule in the shafts, or alone: `ph` how far it has come (strides), `go` how much it moves, at `gait` (0 a walk, 1 a trot), `down`
 *  how far it has gone down. */
export const quadMule = (r: Rig, ph: number, go: number, gait: number, down: number, nod: number, turnY: number, time: number, seed: number): void => {
  const q = r.quad!, s = quadState(r)
  const dt = tick(s, time)
  ch.fill(0)
  if (go > 0.5) {
    s.mix = [1 - gait, gait, 0]
    s.ph = ((ph % 1) + 1) % 1
    stride(q, s)
    ch[HX]! += nod
  } else {
    stand(q, time, seed)
    ch[HX] = nod; ch[HY] = turnY
  }
  const flick = Math.max(0, Math.sin(time * 0.7)) ** 12 * Math.sin(time * 14)
  ch[TY]! += flick * 0.35
  ch[TX]! = -0.06 * go
  if (down > 0.001) fall(q, down, 1, 0.4)
  show(r, q, s, go > 0.5 ? 1 : 0, dt)
}

/** The ground a mule's stride covers (m, its own size), at a walk (0) or a trot (1). */
export const muleStride = (r: Rig, gait: number): number => {
  const g = GAITS[gait ? 1 : 0]!
  return (g.reach / g.duty) * (r.quad?.H ?? 0.7)
}
