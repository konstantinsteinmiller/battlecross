import { I, N, type Clip, type Pose } from './pose'

/**
 * ─── The body behind a blow (owner, 2026-12-24) ──────────────────────────────
 *
 * "The rest of the body looks stiff": the clips turned both legs in the last 0.085 s while the whole figure slid forward, so no
 * foot ever lifted, landed or took the weight. Here the legs of a blow are worked out from the FEET: each stands on its spot on
 * the ground, and the hips travel over them.
 *
 *   1. the coil: the weight sinks back over the rear leg;
 *   2. the step: a foot lifts and travels in, the hips turning ahead of the chest, the chest ahead of the arm (the clip's);
 *   3. the blow: the foot lands WITH it (a cut is strongest so), the front knee bends under the weight, the rear leg is
 *      stretched out behind on its toes, the chest goes over the front thigh;
 *   4. a little deeper past the hit, held a beat, and the foot steps back home.
 *
 * Which foot: the one on the side the chest brings forward (a forehand cut passes the weapon-side foot through, a backhand and a
 * left jab step with the left). How far: the clip's own lunge (`rootZ` at the hit), so a thrust goes in deepest and a wand's
 * flick is a short step. Shots, leaps and whirls keep their own legs. View only: the sim's positions and times are not touched.
 */

/** `robe`: a stiff robe to the ground; its legs cannot stride, so the whole figure goes in and bends at the hips. */
export interface Legs { l1: number; l2: number; hx: number; robe?: boolean }

interface Step { drive: number; right: boolean; anticHip: number; hitHip: number; heavy: number }

const { hipY, hipZ, hipRx, hipRy, torRx, torRy, headRx, lLx, lLz, kL, fL, lRx, lRz, kR, fR, rootZ, pitch, spin } = I

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v)
const mixN = (a: number, b: number, k: number): number => a + (b - a) * k
const ramp = (lo: number, hi: number, v: number): number => {
  const k = clamp01((v - lo) / Math.max(1e-4, hi - lo))
  return k * k * (3 - 2 * k)
}

/** The least lunge a clip has to have for its feet to step. */
const MIN_DRIVE = 0.05
const steps = new WeakMap<Clip, Step | null>()

export const stepOf = (c: Clip): Step | null => {
  const had = steps.get(c)
  if (had !== undefined) return had
  const hit = c.keys.find(k => k.at === 1)
  const before = [...c.keys].reverse().find(k => k.at < 1)
  const plain = c.hop === 0 && c.keys.every(k => k.p[spin] === 0)
  const out = hit && before && plain && hit.p[rootZ]! >= MIN_DRIVE
    ? { drive: Math.min(0.34, Math.max(0.17, hit.p[rootZ]! * 1.15)), right: hit.p[torRy]! < 0, anticHip: before.p[hipRy]!, hitHip: hit.p[hipRy]!, heavy: c.heavy ? 1 : 0 }
    : null
  steps.set(c, out)
  return out
}

const at = { x: 0, z: 0, h: 0 }
/** Where a pose puts a foot, from under the hips, and how far below them it is. `sg`: 1 the right, -1 the left. */
const footOf = (p: Pose, g: Legs, sg: 1 | -1): typeof at => {
  const a = p[sg > 0 ? lRx : lLx]!
  const th = p[sg > 0 ? lRz : lLz]! * sg
  const k = p[sg > 0 ? kR : kL]!
  const down = g.l1 + g.l2 * Math.cos(k)
  const back = g.l2 * Math.sin(k)
  const x = down * Math.sin(th) + sg * g.hx
  const y = -down * Math.cos(th)
  const z = y * Math.sin(a) - back * Math.cos(a)
  const c = Math.cos(p[hipRy]!)
  const s = Math.sin(p[hipRy]!)
  at.x = x * c + z * s
  at.z = z * c - x * s + p[hipZ]!
  at.h = -(y * Math.cos(a) + back * Math.sin(a))
  return at
}

/** Turn one leg so its ankle is at (x, z) from under the hips and `h` below them; `heel`: how far the heel is lifted (radians). */
const reach = (out: Pose, g: Legs, sg: 1 | -1, x: number, z: number, h: number, heel: number): void => {
  const c = Math.cos(out[hipRy]!)
  const s = Math.sin(out[hipRy]!)
  const lx = x * c - z * s - sg * g.hx
  const lz = x * s + z * c
  const far = (g.l1 + g.l2) * 0.998
  const d = Math.min(far, Math.hypot(lx, lz, h))
  const k = Math.acos(Math.max(-1, Math.min(1, (d * d - g.l1 * g.l1 - g.l2 * g.l2) / (2 * g.l1 * g.l2))))
  const down = g.l1 + g.l2 * Math.cos(k)
  const th = Math.asin(Math.max(-0.6, Math.min(0.6, lx / down)))
  const a = Math.atan2(-lz, h) - Math.atan2(g.l2 * Math.sin(k), down * Math.cos(th))
  out[sg > 0 ? lRx : lLx] = a
  out[sg > 0 ? lRz : lLz] = th * sg
  out[sg > 0 ? kR : kL] = k
  // The sole flat (the rig turns the foot back by nine tenths of the leg), then the heel.
  out[sg > 0 ? fR : fL] = -(a + k) * 0.1 + heel
}

/** From the ankle forward to the ball of the foot, and down to its sole: a foot up on its toes turns about the ball. */
const BALL = 0.1
const SOLE = 0.055

/**
 * Standing work with the feet on their spots (`LoopClip.feet`): the legs of `p` turned so each foot stays put while the hips go
 * forward by `rootZ` and down by `hipY`. The back heel lifts as the weight leaves it.
 */
export const standOn = (p: Pose, g: Legs, f: { front: number; back: number; right: boolean }): void => {
  if (g.robe || !(g.l1 > 0 && g.l2 > 0)) return
  const len = g.l1 + g.l2
  const body = p[rootZ]!
  const wide = g.hx + len * 0.07
  const heel = 0.5 * ramp(0, 0.12, body)
  const rise = BALL * Math.sin(heel) - SOLE * (1 - Math.cos(heel))
  const tall = (z: number): number => Math.sqrt(Math.max(0.2 * len * len, len * len * 0.975 - z * z))
  const h = Math.min(tall(f.front - body), tall(f.back - body) + rise) + p[hipY]!
  p[hipY] = 0
  p[hipZ] = 0
  const lead: 1 | -1 = f.right ? 1 : -1
  reach(p, g, lead, lead * wide, f.front - body, h, 0)
  reach(p, g, lead > 0 ? -1 : 1, -lead * wide, f.back - body, h - rise, heel)
}

/**
 * The pose `src` of a blow at clip time `s` (0..1 the wind-up, the strike from `S`; 1..2 after it) with its legs, hips and lean
 * from the feet up, written to `out`. False: this clip has no step.
 */
export const footwork = (clip: Clip, s: number, S: number, stance: Pose, g: Legs, src: Pose, out: Pose): boolean => {
  const st = g.l1 > 0 && g.l2 > 0 ? stepOf(clip) : null
  if (!st) return false
  for (let i = 0; i < N; i++) out[i] = src[i]!
  const len = g.l1 + g.l2
  const size = st.drive / 0.25                          // 1: a full cut
  const full = Math.min(1, size)

  const lift = S * 0.58                                 // the foot leaves the ground
  const land = 1 - (1 - S) * 0.12                       // and is down with the blow
  const step = ramp(lift, land, s)
  const home = ramp(1.36 + 0.1 * st.heavy, 1.94, s)
  const coil = ramp(0, S * 0.55, s) * (1 - ramp(lift, land, s))
  const drive = ramp(lift + (land - lift) * 0.15, 1, s) * (1 - home)
  const past = ramp(1, 1.18, s) * (1 - home)

  // The hips over the feet: back, then in and down.
  const body = (-0.055 * coil + 0.03 * past) * full + st.drive * drive
  if (g.robe) {
    const bend = -0.12 * coil + 0.3 * drive + 0.05 * past
    for (const c of [lLx, lLz, kL, fL, lRx, lRz, kR, fR, hipZ] as const) out[c] = stance[c]!
    out[rootZ] = body
    out[hipRx] = bend * 0.35
    out[torRx] = out[torRx]! + out[pitch]! + bend * 0.65
    out[headRx] = out[headRx]! - bend * 0.6
    out[pitch] = 0
    return true
  }
  const R = footOf(stance, g, 1)
  const Rx = R.x, Rz = R.z, Rh = R.h
  const L = footOf(stance, g, -1)
  const Lx = L.x, Lz = L.z
  const h = Math.max(Rh, L.h) - len * full * (0.12 * coil + (0.2 + 0.05 * st.heavy) * drive + 0.05 * past)

  out[rootZ] = body
  out[hipZ] = stance[hipZ]!
  out[hipY] = 0
  // The hips come round with the step, ahead of the chest.
  const turnK = Math.max(step, ramp(S, 1, s))
  if (s < 1 && s > lift) out[hipRy] = mixN(st.anticHip, st.hitHip, turnK)

  const lead: 1 | -1 = st.right ? 1 : -1
  const leadX = st.right ? Rx : Lx
  const leadZ = st.right ? Rz : Lz
  const rearX = st.right ? Lx : Rx
  const rearZ = st.right ? Lz : Rz
  // The stepping foot lands ahead of the hips, the shin near upright over it.
  const inZ = st.drive + len * mixN(0.3, 0.46, full)
  const gone = step * (1 - home)
  const up = Math.sin(Math.PI * step) * len * 0.2 * full + Math.sin(Math.PI * home) * len * 0.13
  const toesUp = -0.35 * Math.sin(Math.PI * clamp01(step * 1.15 - 0.15)) * (step < 1 ? 1 : 0)
  reach(out, g, lead, leadX * (1 + 0.1 * gone), mixN(leadZ, inZ, gone) - body, h - up, toesUp)

  // The rear foot stays where it stood: up on its toes as the hips leave it, and drawn after them once the leg is out of length.
  const heel = 0.55 * drive * full
  const rise = BALL * Math.sin(heel) - SOLE * (1 - Math.cos(heel))
  let z = rearZ - body
  const most = Math.sqrt(Math.max(0, len * len * 0.985 - (h - rise) * (h - rise) - (rearX * 0.4) ** 2))
  if (z < -most) z = -most
  reach(out, g, st.right ? -1 : 1, rearX, z, h - rise, heel)

  // The lean comes from the waist, over feet that stay flat (a lean of the whole figure would tip them off the ground).
  const lean = out[pitch]! + full * (-0.09 * coil + 0.17 * drive + 0.06 * past)
  out[pitch] = 0
  out[torRx] = out[torRx]! + lean
  out[headRx] = out[headRx]! - lean * 0.6
  return true
}
