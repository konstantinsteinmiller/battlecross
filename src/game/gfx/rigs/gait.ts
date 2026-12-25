import { I, type Pose } from './pose'

/**
 * ─── Walking and running, from the feet up (owner, 2026-12-25) ───────────────
 *
 * "Better walk animations that look like a realistic human movement": the legs swung to and fro on a sine, so the foot that carried
 * the weight slid as far as the figure went, the hips turned against the leg that led, and a run was a faster walk. Now:
 *
 *   • a foot that is down STAYS on its spot of the ground: it lands on the heel ahead of the hips, lies flat under them, and leaves
 *     over the ball of the foot behind them; the stride's length and pace follow from the speed, so nothing slides;
 *   • the hips ride highest over the straight leg in a walk and lowest over the bent one in a run, shift over the foot that
 *     stands and drop a little on the other side; at a run both feet leave the ground and the heel is thrown up behind;
 *   • the pelvis goes with the leg that leads, the chest and the arms against it, the head stays where he is looking;
 *   • a walk is upright; a run leans in from the waist with the elbows bent.
 *
 * Between the two is one blend over the speed in leg lengths a second, so a child's trot and an ogre's walk come out of the same
 * numbers. The share of a stride a foot is down and the angles are those of the gait tables; the stride is a little long for such
 * short legs. View only.
 */

/** A body's legs, as `RigView` has them. */
export interface Walker { l1: number; l2: number; hx: number; robe: boolean; scale: number
  /** Feet that are roots, wider than they are long (a treant's): it strides at any speed, and never throws its heels up. */
  roots?: boolean
}

const { hipX, hipY, hipZ, hipRx, hipRy, hipRz, torRx, torRy, torRz, headRx, headRy, headRz, aLx, aLy, aLz, eL, aRx, aRy, aRz, eR, lLx, lLz, kL, fL, lRx, lRz, kR, fR, fY, pitch } = I
const TAU = Math.PI * 2

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v)
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const smooth = (lo: number, hi: number, v: number): number => { const k = clamp01((v - lo) / (hi - lo)); return k * k * (3 - 2 * k) }
const along = (pts: ReadonlyArray<readonly [number, number]>, x: number): number => {
  if (x <= pts[0]![0]) return pts[0]![1]
  for (let i = 1; i < pts.length; i++) {
    const [b, vb] = pts[i]!
    if (x <= b) { const [a, va] = pts[i - 1]!; return lerp(va, vb, (x - a) / (b - a)) }
  }
  return pts[pts.length - 1]![1]
}

/** By the speed in leg lengths a second: the share of a stride a foot is down, and how far it goes under the hips meanwhile (leg lengths). */
const DUTY = [[2, 0.64], [4, 0.6], [7, 0.45], [11, 0.34], [17, 0.27]] as const
const TRAVEL = [[0, 0.75], [2, 1.15], [4, 1.32], [8, 1.36], [17, 1.5]] as const
/** The speeds between which a walk becomes a run. */
const RUN_FROM = 5
const RUN_AT = 8.5
/** From the ankle: forward to the ball of the foot, back to the heel, down to the sole (the figure's own units; its leg is 0.315). */
const BALL = 0.092
const HEEL = 0.055
const SOLE = 0.055
/** A robe to the ground lets the legs out only so far. */
const ROBE = 0.72
/** Roots for feet: short steps, so that the leg reaches the ground at both ends of them. */
const ROOTS = 0.8
const span = (g: Walker): number => (g.robe ? ROBE : g.roots ? ROOTS : 1)

export const legLen = (g: Walker): number => g.l1 + g.l2
/** A speed (m/s) in this body's leg lengths a second. */
export const pace = (g: Walker, speed: number): number => speed / Math.max(0.05, g.scale * legLen(g))
export const running = (sn: number): number => smooth(RUN_FROM, RUN_AT, sn)
/** One whole stride (both steps), in leg lengths. */
export const strideOf = (g: Walker, sn: number): number => (along(TRAVEL, sn) * span(g)) / along(DUTY, sn)
/** How far the stride's phase (radians) turns over a way walked (m). */
export const strideTurn = (g: Walker, way: number, sn: number): number => (TAU * way) / Math.max(0.05, g.scale * legLen(g) * strideOf(g, sn))

const foot = { z: 0, y: 0, tilt: 0 }
/** The ankle of a foot turned by `tilt` (its heel up, or its toes up when negative), from where it is with the sole flat. */
const pivot = (tilt: number, size: number): void => {
  const c = 1 - Math.cos(tilt)
  const s = Math.sin(tilt)
  foot.tilt = tilt
  if (tilt >= 0) { foot.z = (BALL * c + SOLE * s) * size; foot.y = (BALL * s - SOLE * c) * size } else { foot.z = (-HEEL * c + SOLE * s) * size; foot.y = (-HEEL * s - SOLE * c) * size }
}

/** Where a foot is, `p` (0..1) into its own stride (0: its heel lands), from under the hips (z) and over its place on the ground (y). */
const footAt = (p: number, d: number, E: number, r: number, len: number, robe: boolean): void => {
  const size = len / 0.315
  const front = lerp(0.42, 0.34, r) * E
  const up = lerp(0.8, 1.05, r) * (robe ? 0.6 : 1)
  const down = -0.34 * (1 - r) * (robe ? 0.6 : 1)
  if (p < d) {
    const k = p / d
    pivot(k < 0.18 ? down * (1 - smooth(0, 0.18, k)) : up * smooth(lerp(0.55, 0.42, r), 1.06, k), size)
    foot.z += front - E * k
    return
  }
  const q = (p - d) / (1 - d)
  // It leaves as it lay (the ball of the foot last) and comes to where it lands, drawn on behind a little and set down with the ground.
  pivot(up * smooth(lerp(0.55, 0.42, r), 1.06, 1), size)
  const z0 = foot.z + front - E
  const y0 = foot.y
  pivot(down, size)
  const z1 = foot.z + front
  const y1 = foot.y
  const go = (E * (1 - d)) / d
  const m0 = -go * lerp(0.35, 0.3, r)
  const m1 = -go * 0.18
  const q2 = q * q
  const q3 = q2 * q
  const z = (2 * q3 - 3 * q2 + 1) * z0 + (q3 - 2 * q2 + q) * m0 + (3 * q2 - 2 * q3) * z1 + (q3 - q2) * m1
  const kick = Math.sin(Math.PI * Math.pow(q, 0.68))
  const tilt = q < 0.55 ? lerp(up, 0, smooth(lerp(0.05, 0.25, r), 0.55, q)) : down * smooth(0.6, 0.95, q)
  pivot(tilt, size)
  const least = foot.y + 0.02 * len * Math.sin(Math.PI * q)
  foot.y = Math.max(least, lerp(y0, y1, smooth(0, 0.8, q)) + kick * len * lerp(robe ? 0.05 : 0.1, robe ? 0.24 : 0.44, r))
  foot.z = z
}

/** One leg so that its ankle is at (x, z) from under the hips' own middle and `h` below them, whatever the pelvis does. */
const reach = (out: Pose, g: Walker, sg: 1 | -1, x: number, z: number, h: number, tilt: number): void => {
  const c = Math.cos(out[hipRy]!)
  const s = Math.sin(out[hipRy]!)
  const lx = x * c - z * s - sg * g.hx
  const lz = x * s + z * c
  const d = Math.min((g.l1 + g.l2) * 0.996, Math.hypot(lx, lz, h))
  const k = Math.acos(Math.max(-1, Math.min(1, (d * d - g.l1 * g.l1 - g.l2 * g.l2) / (2 * g.l1 * g.l2))))
  const down = g.l1 + g.l2 * Math.cos(k)
  const th = Math.asin(Math.max(-0.5, Math.min(0.5, lx / down)))
  const a = Math.atan2(-lz, h) - Math.atan2(g.l2 * Math.sin(k), down * Math.cos(th))
  out[sg > 0 ? lRx : lLx] = a
  out[sg > 0 ? lRz : lLz] = th * sg - out[hipRz]! * sg
  out[sg > 0 ? kR : kL] = k
  // (The rig turns the sole back by nine tenths of the leg: the last tenth, and the tilt.)
  out[sg > 0 ? fR : fL] = -(a + k) * 0.1 + tilt
}

/** What the arms carry: nothing, something in the right hand, a shield as well, or something that takes both. */
export interface Load { armed: boolean; shield: boolean; both: boolean }

/**
 * The stride at `phase` (radians; the left heel lands at a quarter turn) for a speed of `sn` leg lengths a second, over the stance
 * already in `out`. `amp`: how much the body and the arms go with it (0..1). `push`: getting under way, -1..1.
 */
export const gait = (g: Walker, phase: number, sn: number, amp: number, stance: Pose, load: Load, push: number, out: Pose): void => {
  const len = legLen(g)
  const r = running(sn) * (g.roots ? 0.2 : 1)
  const d = along(DUTY, sn)
  const E = along(TRAVEL, sn) * len * span(g)
  let p = phase / TAU - 0.25
  p -= Math.floor(p)
  const C = Math.cos(TAU * p)                          // 1: the left leg is out in front, -1: the right
  const S = Math.cos(TAU * (p - d / 2))                // 1: he stands on the left, -1: on the right
  const live = clamp01(sn / 3) * amp

  // ── The hips, and the chest against them ──
  const twist = lerp(0.17, 0.22, r) * live * C
  const chest = -lerp(0.13, 0.3, r) * live * C
  out[hipRx] = 0
  out[hipRy] = twist
  out[hipRz] = -lerp(0.055, 0.04, r) * live * S
  out[hipX] = -lerp(0.02, 0.008, r) * (len / 0.315) * live * S
  out[hipZ] = 0
  const lean = lerp(0.045, 0.25, r) * live + 0.16 * push
  out[torRx] = lean
  out[torRy] = stance[torRy]! * lerp(0.5, 0.25, r) + chest - twist
  out[torRz] = -out[hipRz]! * 1.3
  out[headRx] = stance[headRx]! * 0.5 - lean * 0.75
  out[headRy] = -(out[torRy]! + twist)
  out[headRz] = -(out[torRz]! + out[hipRz]!)
  out[pitch] = 0
  // (The feet point the way he goes, whatever the pelvis does: a foot that is down does not swivel.)
  out[fY] = -twist

  // ── The feet on the ground, the legs to them ──
  const bob = Math.cos(2 * TAU * (p - d / 2))
  // (Roots reach for the ground from lower down the faster they go.)
  const high = len * lerp(0.89 + 0.03 * bob, 0.83 - 0.065 * bob, g.roots ? running(sn) : r)
  if (g.l2 > 0) {
    const wide = lerp(0.68, 0.52, r)
    for (const sg of [-1, 1] as const) {
      let q = p + (sg > 0 ? 0.5 : 0)
      q -= Math.floor(q)
      footAt(q, d, E, r, len, g.robe)
      reach(out, g, sg, sg * g.hx * wide - out[hipX]!, foot.z, high - foot.y, foot.tilt)
    }
    // (`apply` lowers the hips until the lower ankle is on the ground: taken back, they ride where this puts them.)
    const up = (a: number, th: number, k: number): number => g.l1 * (1 - Math.cos(a) * Math.cos(th)) + g.l2 * (1 - Math.cos(a + k))
    out[hipY] = Math.min(up(out[lLx]!, out[lLz]!, out[kL]!), up(out[lRx]!, out[lRz]!, out[kR]!)) - (len - high)
  } else {
    out[lLx] = -0.5 * live * C
    out[lRx] = 0.5 * live * C
    out[lLz] = out[lRz] = 0.04
  }

  // ── The arms against the legs, a moment behind them; the elbow closes on the way forward ──
  if (load.both) return
  const A = Math.cos(TAU * (p - 0.035)) * live
  const reachA = lerp(0.42, 0.72, r)
  const bend = lerp(0.3, 1.35, r)
  if (!load.shield) {
    out[aLx] = lerp(0.12, 0.08, r) + reachA * A
    out[aLy] = 0
    out[aLz] = lerp(0.13, 0.2, r)
    out[eL] = bend + lerp(0.26, 0.3, r) * Math.max(0, -A)
  } else {
    out[aLx] = stance[aLx]! + 0.1 * A
  }
  if (!load.armed) {
    out[aRx] = lerp(0.12, 0.08, r) - reachA * A
    out[aRy] = 0
    out[aRz] = lerp(0.13, 0.2, r)
    out[eR] = bend + lerp(0.26, 0.3, r) * Math.max(0, A)
  } else {
    out[aRx] = stance[aRx]! - reachA * 0.42 * A
    out[eR] = stance[eR]! + 0.16 * Math.max(0, A)
  }
}

/** The share of a foot's time on the ground a walking staff is down. */
const STAFF_DOWN = 0.5

/** A walking staff's foot and the fist on it, in the figure's own units: how far ahead of the hips each is, and how high the foot is lifted. */
export const staffStep = { foot: 0, fist: 0, lift: 0 }
/**
 * A staff on the walk: set down ahead with the other side's foot, passed, and swung forward again; at a run it is carried. `fwd`:
 * where the fist holds it when he stands.
 */
export const stepStaff = (phase: number, sn: number, fwd: number, robe: boolean): typeof staffStep => {
  const r = running(sn)
  let p = phase / TAU - 0.25
  p -= Math.floor(p)
  // (Down for a shorter while than the foot beside it: it stays nearly upright.)
  const d = along(DUTY, sn) * STAFF_DOWN
  const way = along(TRAVEL, sn) * (robe ? ROBE : 1) * 0.315 * STAFF_DOWN
  const front = fwd + way * 0.36
  let foot: number
  let fist: number
  let lift = 0
  if (p < d) { const k = p / d; foot = front - way * k; fist = fwd + 0.05 - 0.1 * k } else {
    const q = (p - d) / (1 - d)
    const k = q * q * (3 - 2 * q)
    foot = front - way * (1 - k)
    fist = fwd - 0.05 + 0.1 * k
    lift = 0.055 * Math.sin(Math.PI * q)
  }
  staffStep.foot = lerp(foot, fwd - 0.08 + 0.03 * Math.cos(TAU * p), r)
  staffStep.fist = lerp(fist, fwd + 0.03 + 0.03 * Math.cos(TAU * p), r)
  staffStep.lift = lerp(lift, 0.11, r)
  return staffStep
}
