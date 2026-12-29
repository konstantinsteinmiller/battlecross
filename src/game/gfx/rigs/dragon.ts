import type { Unit } from '../../sim/types'
import { pose, type Rig } from '../kit'
import { TAU, beat, beatsOf, clamp, clamp01, lerp, smooth, type Beats } from './beats'
import { inOut } from './pose'
import {
  BEND, BENDY, BX, BY, BZ, F1, F2, F3, FOLD, FREE, FS, FX, FY, FZ, PITCH, ROLL, YAW, airBody, ch, dragonBody, dragonFall, each, paw, quadState, type DragonBody
} from './quad'
import { QUAD_LEGS, type QuadRig } from './quadRig'
import type { RigView } from './index'

/**
 * ─── The dragons (#74; owner, 2026-12-29) ────────────────────────────────────
 *
 * "The void dragon's line attack while flying looks weird, especially his feet … compare it to dragon flight animations from videos."
 * "All dragons need better body and leg and feet movement during attacks." Held against the dragon of the open film "Sintel" (its
 * flights at 5:12, 5:19 and 5:32, picture by picture). What it does and the old one did not:
 *
 *   wings    on the way up the elbow leads, the hand hangs from the wrist and then flicks out; on the way down they are stretched and
 *            the fingers bend up under the air. A glide hangs on bowed wings; pulling out of a dive loads them.
 *   body     heaved up by every downstroke a moment after it, sinking on the way up, the haunches later than the chest
 *   feet     never still: forepaws hang from limp wrists under the chest, hind legs trail with the claws loosely shut, all four
 *            swinging late after every heave and turn, each in its own time. They push off, dangle, are drawn up, reach out to land.
 *   tail     a long rope: up as the body drops, down as it climbs, late, and later toward its end
 *
 * On the ground the trunk stands on four planted feet (`dragonBody` in `quad.ts`, solved from the hips down) and every attack starts in
 * them: a foot steps in or braces, the haunches load, the loins bend, the claws grip, and then the neck strikes. The hit times are
 * the sim's. View only.
 */

interface Spring { x: number; v: number }
export interface DragonState {
  last: number
  turn: number
  ch: Record<string, number>
  /** The wingbeat, 0..1 (0 the top of it), and how fast and full it is now. */
  ph: number
  rate: number
  deep: number
  /** Height and climb (m, m/s), as drawn. */
  alt: number
  vy: number
  /** Seconds into this stage of the flight, and which it is. */
  sub: string
  subT: number
  flew: boolean
  /** The hanging legs, three joints each, and the trunk's pitch and roll. */
  legs: Spring[]
  pitch: Spring
  roll: Spring
}
const states = new WeakMap<RigView, DragonState>()
export const dragonState = (v: RigView, time = 0): DragonState => {
  let st = states.get(v)
  if (!st) {
    states.set(v, st = {
      last: time, turn: 0, ch: {}, ph: 0, rate: 1.5, deep: 1, alt: 0, vy: 0, sub: '', subT: 0, flew: false,
      legs: Array.from({ length: 12 }, () => ({ x: 0, v: 0 })), pitch: { x: 0, v: 0 }, roll: { x: 0, v: 0 }
    })
  }
  return st
}

/** Ease channel `k` of `st` toward `to` at `rate` per second (a critically damped feel). */
export const ease = (st: { ch: Record<string, number> }, k: string, to: number, rate: number, dt: number): number => {
  const cur = st.ch[k] ?? to
  const v = cur + (to - cur) * (1 - Math.exp(-rate * dt))
  st.ch[k] = v
  return v
}

const spring = (s: Spring, to: number, stiff: number, damp: number, dt: number): number => {
  for (let left = dt; left > 1e-5; left -= 1 / 90) {
    const h = Math.min(left, 1 / 90)
    s.v += (stiff * (to - s.x) - damp * s.v) * h
    s.x += s.v * h
  }
  return s.x
}

const isElder = (u: Unit): boolean => u.kind === 'elderDragon'
/** How the wings are held: up, swept back, twisted, folded (1: laid together on its back), and the joints' own bend. */
interface Wings { up: number; back: number; twist: number; fold: number; elbow: number; wrist: number; wristBack: number; tip: number }

const setWings = (r: Rig, st: DragonState, w: Wings, rate: number, dt: number): void => {
  if (!r.bones.wingL) return
  const E = (k: string, to: number, k2 = 1): number => ease(st, k, to, rate * k2, dt)
  const f = E('wFold', w.fold), up = E('wUp', w.up), back = E('wBack', w.back), tw = E('wTwist', w.twist)
  const el = E('wElbow', w.elbow), wr = E('wWrist', w.wrist), wb = E('wWristB', w.wristBack), ti = E('wTip', w.tip)
  for (const [t, s] of [['L', -1], ['R', 1]] as const) {
    // (Folded: the upper arm up and back, the hand hanging down along the flank, as a bat's or a resting eagle's.)
    pose(r, 'wing' + t, tw, s * (back + 0.78 * f), s * (up + 0.4 * f))
    pose(r, 'wing2' + t, 0, s * (0.2 * f + wb * 0.3), s * (el - 0.2 * f))
    pose(r, 'wing3' + t, 0, s * (wb + 0.5 * f), s * (wr - 0.95 * f))
    pose(r, 'wing4' + t, 0, s * (wb * 0.35 + 0.2 * f), s * (ti - 0.3 * f))
  }
}

const TOES: Record<string, number> = {}
/** The toes: curled (rad; under 0 spread and lifted). On the ground they stay flat while the heel comes up. */
export const setToes = (r: Rig, st: DragonState, curl: (leg: string, k: number) => number, dt: number): void => {
  QUAD_LEGS.forEach((l, k) => { TOES[l] = ease(st, 'toe' + l, curl(l, k), 14, dt); pose(r, 'toe' + l, TOES[l]!, 0, 0) })
}
/** What the toes do under a standing or stepping foot (`ch` as shown). */
export const groundToes = (out: Float32Array, q: QuadRig, grip: number) => (_l: string, k: number): number => {
  const i = 17 + k * 9
  const lifted = clamp01(out[i + FY]! / (0.12 * q.H)) * (1 - out[i + FREE]!)
  return lerp(lerp(-0.7 * clamp(out[i + FOLD]!, 0, 0.8), 0.5, lifted), 0.55, out[i + FREE]!) + grip * (1 - lifted) * 0.28
}

// ── In the air ──

type Stage = 'rise' | 'move' | 'hover' | 'dive' | 'climb' | 'land'
const STAGE: Record<string, Stage> = { rise: 'rise', move: 'move', warn: 'hover', hover: 'hover', pass: 'dive', climb: 'climb', land: 'land' }
/** Wingbeats a second and how full they are, for a dragon of the Void Dragon's size. */
const BEATS: Record<Stage, readonly [number, number]> = { rise: [2, 1.12], move: [1.55, 0.92], hover: [1.35, 1], dive: [1, 0.16], climb: [1.95, 1.15], land: [1.75, 0.95] }
/** The hanging legs, a stage each: thigh, shin and foot from how they stand (rad, + toward the tail), hind and fore; and the toes. */
const HANG: Record<Stage, readonly [hind: readonly [number, number, number], fore: readonly [number, number, number], toes: number]> = {
  rise: [[0.2, 0.75, 1.35], [0.1, -0.7, 0.75], 0.5],
  move: [[0.85, 1.25, 1.75], [0.7, 1, 1.6], 0.6],
  hover: [[-0.15, 0.6, 1.05], [0.15, -0.65, 0.95], 0.45],
  dive: [[0.95, 1.3, 1.8], [0.85, 1.15, 1.75], 0.75],
  climb: [[0.5, 1.05, 1.6], [0.35, 0.25, 1.2], 0.55],
  land: [[-0.75, -0.2, -0.35], [-0.55, -0.35, 0.15], -0.45]
}

const fly = (v: RigView, u: Unit, st: DragonState, time: number, dt: number): void => {
  const r = v.rig, fb = u.boss
  const own = STAGE[fb?.sub ?? 'climb'] ?? 'climb'
  if (!st.flew || own !== st.sub) {
    // Off the ground with the wings high: the first beat is the push.
    if (!st.flew) { st.ph = 0; st.alt = 0; st.vy = 0; for (const s of st.legs) s.x = s.v = 0; st.pitch.x = st.pitch.v = st.roll.x = st.roll.v = 0 }
    st.sub = own; st.subT = 0; st.flew = true
  } else st.subT += dt
  const t = fb?.sub ? fb.modeT : st.subT
  const alt = fb && fb.mode === 'air' ? fb.alt : u.stunt?.lift ?? 0
  if (dt > 1e-4) st.vy += (clamp((alt - st.alt) / dt, -20, 20) - st.vy) * (1 - Math.exp(-16 * dt))
  st.alt = alt

  // ── The wingbeat ──
  // A great body beats slowly. Out of a dive it catches itself with one full beat, half way down the lane.
  const big = Math.sqrt(1.9 / Math.max(0.6, v.scale))
  const [beatRate, full] = BEATS[own]
  const stroke = own === 'dive' ? smooth(0.55, 0.8, t) * (1 - smooth(1.35, 1.6, t)) : 0
  st.rate += (beatRate * big * (1 + 0.45 * stroke) - st.rate) * (1 - Math.exp(-7 * dt))
  st.deep += (Math.max(full, stroke * 0.75) - st.deep) * (1 - Math.exp(-8 * dt))
  // The end of a lane's warning: it rears up in the air, the wings thrown high, and tips over.
  const poise = own === 'hover' && fb?.sub === 'warn' ? smooth(0.95, 1.3, t) : 0
  st.ph = (st.ph + st.rate * dt * (1 - 0.8 * poise)) % 1
  // The way down takes less time than the way up.
  const p = st.ph < 0.44 ? st.ph / 0.44 * 0.5 : 0.5 + (st.ph - 0.44) / 0.56 * 0.5
  const c = Math.cos(TAU * p), up = p > 0.5 ? Math.sin(TAU * (p - 0.5)) : 0, down = p < 0.5 ? Math.sin(TAU * p) : 0
  const D = st.deep
  // How hard the air presses: the downstroke, and the pull out of a dive.
  const load = own === 'dive' ? smooth(0.1, 0.4, t) * (1 - smooth(0.6, 1.1, t)) : own === 'land' ? smooth(0.7, 1.35, t) : 0
  const glide = own === 'dive' ? 1 - stroke : 0
  const tuck = own === 'dive' ? 1 - smooth(0.12, 0.42, t) : 0
  const w: Wings = {
    up: 0.06 + 0.78 * c * D + 0.16 * up * D, back: 0.04 + (0.16 * up - 0.14 * down) * D, twist: (0.24 * down - 0.3 * up) * D, fold: 0,
    elbow: (0.16 * down - 0.34 * up) * D, wrist: (0.3 * down - 0.92 * up) * D, wristBack: 0.5 * up * D, tip: (0.4 * down - 0.3 * up) * D
  }
  w.up += 0.1 * glide + 0.3 * load; w.elbow -= 0.12 * glide; w.wrist -= 0.16 * glide; w.tip += 0.12 * glide + 0.42 * load
  // Swept back into the dive, thrown forward to brake.
  w.back += 0.55 * tuck + 0.08 * glide; w.wristBack += 0.6 * tuck; w.wrist -= 0.15 * tuck
  if (own === 'land') { w.back -= 0.34; w.twist -= 0.35 * load; w.up += 0.18 }
  if (own === 'hover') { w.back -= 0.14; w.twist -= 0.12 }
  if (poise > 0) { w.up = lerp(w.up, 0.95, poise); w.wrist = lerp(w.wrist, -0.3, poise); w.elbow = lerp(w.elbow, 0.1, poise); w.wristBack = lerp(w.wristBack, 0.35, poise) }
  // Off the ground they unfold; they are not thrown open at once.
  setWings(r, st, w, own === 'rise' ? lerp(7, 26, smooth(0, 0.35, st.subT)) : 26, dt)

  // ── The body ──
  // (A dive's angle is the way it really goes; it lies back to climb, stands in the air to hover and to brake.)
  const nose = own === 'dive' ? clamp(Math.atan2(-st.vy, 16) * 0.95, -0.2, 0.75) - 0.06 : own === 'rise' ? lerp(-0.68, -0.42, smooth(0.3, 1.2, t)) : own === 'climb' ? -0.52
    : own === 'land' ? lerp(-0.58, -0.1, smooth(1.2, 1.5, t)) : own === 'hover' ? lerp(-0.46, 0.3, smooth(1.2, 1.5, poise > 0 ? t : 0)) - 0.22 * poise * (1 - smooth(1.2, 1.45, t)) : 0.04
  const pitch = spring(st.pitch, nose, 95, 15, dt)
  const bank = clamp(-st.turn * 0.17, -0.6, 0.6) + (own === 'dive' ? Math.sin(t * 2.6) * 0.1 : Math.sin(time * 0.9 + v.phase) * 0.05)
  const roll = spring(st.roll, bank, 60, 12, dt)
  const heave = Math.cos(TAU * (p - 0.15))
  const breathe = own === 'dive' ? smooth(0.05, 0.3, t) : 0
  const sweep = breathe * Math.sin(t * 5.2) * 0.2
  const drift = own === 'hover' ? 1 : 0
  const bend = (own === 'hover' ? -0.2 : own === 'land' ? -0.26 : own === 'dive' ? 0.1 + 0.16 * load : -0.04) + 0.13 * Math.cos(TAU * (p - 0.42)) * D
  airBody(v, u, () => {
    ch[BY] = -0.12 * heave * D - 0.08 * load + 0.1 * poise
    ch[BX] = Math.sin(time * 1.05 + v.phase) * 0.07 * drift
    ch[BZ] = Math.sin(time * 0.8 + 1) * 0.06 * drift - 0.05 * down * D
    ch[PITCH] = pitch + 0.075 * Math.cos(TAU * (p - 0.3)) * D
    ch[ROLL] = roll; ch[YAW] = -sweep * 0.25
    ch[BEND] = ease(st, 'aBend', bend, 12, dt); ch[BENDY] = ease(st, 'aBendY', clamp(-v.yawRate * 0.1, -0.35, 0.35) + 0.07 * Math.sin(time * 1.3), 6, dt)
    const [hind, fore] = HANG[own]
    // Pushing off, the hind legs are straight under it and leave the ground last; landing, they reach for it first, then the forelegs.
    const push = own === 'rise' ? 1 - smooth(0.12, 0.5, t) : 0, reach = own === 'land' ? smooth(0.35, 1, t) : 1
    each((i, front, side) => {
      const k = (i - 17) / 9, s = st.legs, n = k * 3
      const h = own === 'land' ? HANG.hover[front ? 1 : 0] : hind, to = front ? fore : hind
      const late = (front ? 0.3 : 0.46) + (side > 0 ? 0.09 : 0)
      const swing = Math.cos(TAU * (p - late)) * D, idle = Math.sin(time * (1.5 + k * 0.23) + k * 1.9)
      // What hangs hangs down, however the body is pitched; at speed the wind has it.
      const hang = own === 'move' || own === 'dive' ? 0.15 : 0.75
      const lean = -(pitch + (front ? 0 : bend)) * hang
      const rk = own === 'land' ? clamp01(reach - (front ? 0.25 : 0) * (1 - reach)) : 1
      const a = lerp(lerp(h[0], to[0], rk), front ? -0.45 : 0.3, push) + lean + side * 0.09 + 0.13 * swing + 0.07 * idle
      const b = lerp(lerp(h[1], to[1], rk), front ? 0.25 : 0.2, push) + lean + side * 0.05 + 0.2 * Math.cos(TAU * (p - late - 0.1)) * D + 0.09 * Math.sin(time * 1.9 + k * 2.3)
      const f = lerp(lerp(h[2], to[2], rk), front ? 0.9 : 1.15, push) + lean * 0.8 + 0.26 * Math.cos(TAU * (p - late - 0.2)) * D + 0.1 * Math.sin(time * 2.3 + k * 1.3)
      ch[i + FREE] = 1
      ch[i + F1] = spring(s[n]!, a, 85, 11, dt)
      ch[i + F2] = spring(s[n + 1]!, b, 62, 8.5, dt)
      ch[i + F3] = spring(s[n + 2]!, f, 46, 7, dt)
      ch[i + FS] = side * (0.05 + 0.1 * reach * (own === 'land' ? 1 : 0)) + 0.05 * Math.sin(time * 1.2 + k * 2) - roll * 0.2
    })
  }, dt)
  const claws = HANG[own][2]
  setToes(r, st, (_l, k) => (own === 'land' ? lerp(0.45, claws, smooth(0.5, 0.95, t)) : claws) + 0.16 * Math.cos(TAU * (p - 0.6)) * D + 0.12 * Math.sin(time * 1.7 + k * 2.1), dt)

  // ── Neck, head, jaw: the head is held on what it looks at, the neck gives under it ──
  const E = (k: string, to: number, rate = 9): number => ease(st, k, to, rate, dt)
  const nod = 0.075 * Math.cos(TAU * (p - 0.3)) * D
  const low = own === 'dive' ? 1 : 0
  const cry = own === 'rise' ? 1 - smooth(0.4, 0.9, t) : poise * (1 - smooth(1.3, 1.5, t))
  // (Sky breaths: the Elder Dragon throws its head down at the lane when it shows.)
  pose(r, 'neck', E('neckX', -pitch * 0.55 + 0.5 * low + (own === 'hover' ? 0.18 : 0) - 0.4 * cry) - nod * 0.7, E('neckY', sweep * 0.5 + st.turn * 0.05, 8), 0)
  pose(r, 'neck2', E('neck2X', -pitch * 0.2 + 0.34 * low - 0.2 * cry) - nod * 0.4, E('neck2Y', sweep * 0.5, 8), 0)
  pose(r, 'head', E('headX', -pitch * 0.12 + (own === 'hover' ? 0.22 : 0) - 0.42 * low - 0.3 * cry) + nod * 0.5 + breathe * Math.sin(time * 41) * 0.012, E('headY', sweep * 0.5, 10), E('headZ', -roll * 0.6, 8))
  pose(r, 'jaw', E('jaw', Math.max(0.08 + 0.05 * Math.cos(TAU * p), 0.8 * breathe, 0.7 * cry), 16) + breathe * Math.sin(time * 47) * 0.03, 0, 0)

  // ── The tail: it goes up as the body drops and down as it climbs, each part later than the one before ──
  const whip = clamp(-st.vy * 0.018, -0.24, 0.2)
  for (let k = 1; k <= 3; k++) {
    const rest = own === 'hover' ? -0.16 : own === 'land' ? -0.1 : own === 'dive' ? 0.02 : -0.06
    const wave = 0.1 * Math.cos(TAU * (p - 0.42 - 0.13 * k)) * D + 0.05 * Math.sin(time * 1.4 - k)
    pose(r, 'tail' + k, E('tailX' + k, rest - pitch * (k === 1 ? 0.42 : 0.2) + whip * (k === 1 ? 0.7 : 0.55), 8 - 2 * k) + wave,
      E('tailY' + k, -st.turn * 0.1 * k + 0.13 * Math.sin(time * 1.7 - k * 0.95) + 0.06 * k * Math.sin(time * 0.7), 7 - k), 0)
  }
}

// ── On the ground: where the feet go ──

/** A foot steps out by (`x` outward, `z` forward, hip heights) as `k` goes 0..1, and home again as `home` does. */
export const step = (q: QuadRig, i: number, side: number, x: number, z: number, k: number, home: number, lift = 0.2): void => {
  const H = q.H, on = k * (1 - home), go = Math.sin(Math.PI * k) + Math.sin(Math.PI * home)
  ch[i + FX]! += side * x * H * on
  ch[i + FZ]! += z * H * on
  ch[i + FY]! += lift * H * go
  ch[i + FOLD]! += 0.85 * go
}
/** One foot after the other on the way home. */
export const homeAt = (b: Beats, k: number): number => smooth(0.1 + k * 0.14, 0.5 + k * 0.14, b.out)

/** The jaws: the weight goes back over the haunches and to one side, then the hind legs throw all of it over a long step of one forefoot. */
const lungeBite = (b: Beats, lead: number) => (q: QuadRig): void => {
  const H = q.H, h = Math.min(1, b.hit), jump = Math.sin(Math.PI * h) * (b.hit < 1 ? 1 : 0)
  ch[BY]! += beat(b, -0.3, -0.16) * H + 0.14 * H * jump
  ch[BZ]! += beat(b, -0.42, 1.02) * H
  ch[BX]! += lead * beat(b, -0.2, 0.08) * H
  ch[PITCH]! += beat(b, 0.05, 0.12) - 0.2 * jump
  ch[YAW]! += lead * beat(b, 0.15, -0.14)
  ch[ROLL]! += lead * beat(b, 0.09, -0.12)
  ch[BEND]! += beat(b, -0.3, 0.16)
  ch[BENDY]! += lead * beat(b, -0.2, 0.17)
  each((i, front, side) => {
    const far = front ? (side === lead ? 1.15 : 0.5) : side === lead ? 0.3 : 0.62
    step(q, i, side, front ? 0.1 : 0.04, far, front ? smooth(side === lead ? 0 : 0.3, 1, h) : smooth(0.45, 1, h), homeAt(b, front ? (side === lead ? 3 : 1) : side === lead ? 0 : 2), front && side === lead ? 0.42 : 0.2)
    // The hind feet drive off their toes; the lead forepaw comes up already in the draw back.
    if (!front) ch[i + FOLD]! += 0.6 * h * (1 - smooth(0.6, 1, h))
    else if (side === lead) { const k = b.coil * (1 - h); ch[i + FY]! += 0.2 * H * k; ch[i + FOLD]! += 0.9 * k }
  })
}

/** A forepaw's blow: up on three legs, the claws spread beside the head, then down and across with the shoulder behind it. */
const claw = (b: Beats, side: number) => (q: QuadRig): void => {
  const H = q.H, h = Math.min(1, b.hit), up = b.coil * (1 - h)
  ch[BY]! += beat(b, 0.1, -0.2) * H; ch[BZ]! += beat(b, -0.34, 0.8) * H; ch[BX]! += side * beat(b, -0.24, 0.1) * H
  ch[PITCH]! += beat(b, -0.34, 0.14); ch[ROLL]! += side * beat(b, 0.2, -0.17); ch[YAW]! += side * beat(b, 0.26, -0.32)
  ch[BEND]! += beat(b, -0.06, 0.1); ch[BENDY]! += side * beat(b, -0.24, 0.24)
  each((i, front, s) => {
    if (front && s === side) {
      const f = Math.max(up, Math.sin(Math.PI * smooth(0, 1, h)) * 0.85) * (1 - b.out)
      ch[i + FREE] = f
      ch[i + F1] = lerp(-1.05, -1.3, h); ch[i + F2] = lerp(-0.75, 0.1, h); ch[i + F3] = lerp(-0.3, 0.5, h); ch[i + FS] = s * lerp(0.42, -0.3, h)
      step(q, i, s, 0, 0.85, smooth(0.5, 1, h), homeAt(b, 3), 0.1)
    } else step(q, i, s, front ? 0.12 : 0.03, front ? 0.42 : s === side ? 0.6 : 0.25, smooth(front ? 0.2 : 0.4, 1, h), homeAt(b, front ? 0 : s === side ? 2 : 1), 0.18)
  })
}

/** The breath: it plants its forefeet wide, one after the other, and digs in; draws the chest up; then leans into the stream and lets it
 *  push, its weight going over from foot to foot with the sweep. */
const brace = (u: Unit, b: Beats, sweep: number, time: number) => (q: QuadRig): void => {
  const a = u.action!, H = q.H, w = a.t / Math.max(0.05, a.hitAt), blow = Math.min(1, b.hit) * (1 - b.out)
  ch[BY]! += beat(b, 0.12, -0.24) * H
  ch[BZ]! += beat(b, -0.36, 0.2) * H - 0.05 * H * blow * (1 + Math.sin(time * 31)) * 0.5
  ch[PITCH]! += beat(b, -0.26, 0.1); ch[BEND]! += beat(b, -0.2, -0.1)
  ch[YAW]! += sweep * 0.34; ch[BENDY]! -= sweep * 0.3; ch[ROLL]! += sweep * 0.09
  ch[BX]! += -sweep * 0.22 * H
  each((i, front, side) => {
    const first = side < 0
    const k = front ? smooth(first ? 0.02 : 0.26, first ? 0.32 : 0.58, w) : smooth(first ? 0.4 : 0.14, first ? 0.72 : 0.44, w)
    step(q, i, side, front ? 0.24 : 0.12, front ? (first ? 0.34 : 0.14) : first ? -0.24 : -0.04, k, homeAt(b, front ? (first ? 3 : 2) : first ? 1 : 0), 0.2)
    // The side the stream swings away from comes up onto its toes, and the foot shifts once.
    const light = clamp01(sweep * side * 1.6) * blow
    ch[i + FOLD]! += 0.3 * light; ch[i + FY]! += 0.03 * H * light
  })
}

/** The stomp: the hind feet step in under it, it goes up on them with the forepaws beating the air, and throws its whole weight down. */
const crush = (u: Unit, b: Beats, time: number) => (q: QuadRig): void => {
  const a = u.action!, H = q.H, h = Math.min(1, b.hit), up = b.coil * (1 - h), w = a.t / Math.max(0.05, a.hitAt)
  const since = Math.max(0, a.t - a.hitAt)
  ch[PITCH]! += beat(b, -0.8, 0.17); ch[BEND]! += beat(b, 0.1, -0.12)
  ch[BY]! += beat(b, 0.44, -0.4) * H + (since > 0 ? Math.sin(since * 21) * Math.exp(-since * 7) * 0.12 * H : 0)
  ch[BZ]! += beat(b, -0.2, 0.34) * H; ch[ROLL]! += Math.sin(time * 5.3) * 0.045 * up
  each((i, front, side) => {
    if (!front) {
      // (Both feet leave the ground for a moment as it drops.)
      step(q, i, side, 0.12, 0.3, smooth(side < 0 ? 0.02 : 0.2, side < 0 ? 0.34 : 0.52, w), homeAt(b, side < 0 ? 1 : 2), 0.16)
      ch[i + FY]! += 0.2 * H * Math.sin(Math.PI * smooth(0.2, 1, h)) * (b.hit < 1 ? 1 : 0)
      return
    }
    ch[i + FREE] = up
    const beatIt = Math.sin(time * 8.5 + (side > 0 ? 2 : 0)) * b.hold
    ch[i + F1] = -0.62 - side * 0.16 + 0.16 * beatIt; ch[i + F2] = 0.2 + side * 0.12 + 0.24 * beatIt; ch[i + F3] = 0.75 - 0.2 * beatIt; ch[i + FS] = side * 0.2
    step(q, i, side, 0.24, 0.42, smooth(0.2, 1, h), homeAt(b, side < 0 ? 3 : 4), 0.12)
  })
}

/** The tail's lash: the forefeet stand and turn, the haunches step round after the tail, first away, then through. */
const whirl = (b: Beats) => (q: QuadRig): void => {
  const H = q.H, h = Math.min(1, b.hit)
  ch[BY]! += beat(b, -0.24, -0.12) * H; ch[PITCH]! += beat(b, 0.1, 0.05)
  ch[YAW]! += beat(b, -0.22, 0.34); ch[BENDY]! += beat(b, -0.34, 0.5); ch[ROLL]! += beat(b, 0.1, -0.12); ch[BX]! += beat(b, 0.12, -0.2) * H
  each((i, front, side) => {
    const away = b.coil * (1 - h) * (1 - b.out), through = h * (1 - b.out), H2 = q.H
    if (front) { ch[i + FZ]! += side * (0.14 * away - 0.2 * through) * H2; ch[i + FY]! += 0.12 * H2 * Math.sin(Math.PI * h) * (side > 0 ? 1 : 0.3); return }
    ch[i + FX]! += (0.24 * away - 0.52 * through) * H2
    ch[i + FY]! += (0.16 * Math.sin(Math.PI * clamp01(b.coil)) + 0.26 * Math.sin(Math.PI * smooth(side > 0 ? 0 : 0.25, side > 0 ? 0.75 : 1, h)) + 0.14 * Math.sin(Math.PI * homeAt(b, side > 0 ? 1 : 3))) * H2
    ch[i + FOLD]! += 0.7 * Math.sin(Math.PI * h)
  })
}

/** The roar: low, gathering; then up on straight forelegs planted apart, the claws raking the ground. `gust`: the wings do it, and the blow throws it back on its heels. */
const bellow = (u: Unit, b: Beats, gust: boolean, time: number) => (q: QuadRig): void => {
  const a = u.action!, H = q.H, w = a.t / Math.max(0.05, a.hitAt), held = Math.min(1, b.hit) * (1 - b.out)
  ch[BY]! += beat(b, gust ? -0.34 : -0.22, gust ? 0.02 : 0.1) * H
  ch[BZ]! += beat(b, gust ? 0.12 : -0.12, gust ? -0.42 : -0.2) * H
  ch[PITCH]! += beat(b, 0.12, gust ? -0.34 : -0.28); ch[BEND]! += beat(b, -0.22, gust ? -0.02 : -0.14)
  ch[BX]! += Math.sin(time * 43) * 0.014 * H * held
  each((i, front, side) => {
    const first = side > 0
    step(q, i, side, front ? 0.2 : 0.1, front ? (first ? 0.26 : 0.08) : first ? -0.05 : -0.22, front ? smooth(first ? 0.04 : 0.3, first ? 0.36 : 0.62, w) : smooth(first ? 0.42 : 0.16, first ? 0.72 : 0.46, w), homeAt(b, front ? (first ? 3 : 1) : first ? 0 : 2), 0.18)
    // Thrown back, the feet plough the ground.
    if (gust) ch[i + FZ]! -= 0.2 * H * held
    if (front) { const rake = Math.max(0, Math.sin(time * 9 + (side > 0 ? Math.PI : 0))) * held * (gust ? 0 : 1); ch[i + FZ]! -= 0.12 * H * rake; ch[i + FOLD]! += 0.35 * rake }
  })
}

/** It stands: the weight goes over from side to side, now and then a foot is lifted and set down again. */
export const rest = (time: number, seed: number) => (q: QuadRig): void => {
  const t = time + seed * 1.7, H = q.H
  ch[BX]! += Math.sin(t * 0.63) * 0.07 * H; ch[BZ]! += Math.sin(t * 0.41 + 1) * 0.05 * H; ch[ROLL]! += Math.sin(t * 0.63 + 0.4) * 0.03
  ch[BENDY]! += Math.sin(t * 0.63 - 0.6) * 0.05; ch[BEND]! += Math.sin(t * 1.9 - 0.8) * 0.02 - 0.03
  const n = Math.floor(t / 2.9), f = clamp01((t / 2.9 - n) * 2.9 / 0.75), k = [1, 2, 0, 3][n % 4]!, i = 17 + k * 9
  ch[i + FY]! += 0.17 * H * Math.sin(Math.PI * f); ch[i + FOLD]! += 0.75 * Math.sin(Math.PI * f); ch[i + FZ]! += 0.07 * H * Math.sin(TAU * f)
}

/** How far a sweeping breath has swung (rad, off its middle): as the script's bursts go (eight in 1.4 s, six in 1 s for the Elder). */
export const sweepOf = (u: Unit): number => {
  const a = u.action
  if (!a || !u.boss || a.ability >= 0 || a.t < a.hitAt) return 0
  const s = a.t - a.hitAt, el = isElder(u), dur = el ? 1 : 1.4
  return lerp(-1, 1, clamp01(s / dur)) * (el ? 0.75 : 0.8) * smooth(0, 0.12, s) * (1 - smooth(dur + 0.05, dur + 0.45, s))
}

/** Alive. Returns true in the frame its stomp comes down (the body squashes then). */
export const dragon = (v: RigView, u: Unit, time: number, speed: number): boolean => {
  const r = v.rig, st = dragonState(v, time)
  const dt = clamp(time - st.last, 0, 0.1)
  st.last = time
  // A turn swings the tail out the other way, and the neck leads into it.
  st.turn += (clamp(v.yawRate, -3.5, 3.5) - st.turn) * (1 - Math.exp(-4 * dt))
  v.rootZ = v.hopY = v.leapK = v.pitch = v.roll = v.trail = v.trailOff = 0
  v.trailHeavy = true
  // The script holds it in the air (Skyfire, the Elder Dragon), or it flies off after its decision (`sim/spare.ts`: lifted like a stunt).
  const off = !u.boss && !!u.beaten && (u.stunt?.lift ?? 0) > 0.05
  if (off || (!!u.boss && u.boss.alt > 0.15)) { fly(v, u, st, time, dt); v.hopFrom = 0; return false }
  const landed = st.flew
  st.flew = false
  if (landed) st.ch.touch = 1
  const touch = ease(st, 'touch', 0, 3.2, dt)

  const a = u.action
  const kind = a ? a.id : ''
  const b = beatsOf(u, 0.16)
  const charging = kind === 'charge' && !!a && a.t >= a.hitAt
  const walking = v.go && speed > 0.3
  const breathing = b.on && kind === 'cone'
  // (The Elder Dragon's tail sweep behind it: `elderDragon.ts` strikes from a place, `animStyle` 2, with no one before it.)
  const lash = b.on && kind === 'slam' && isElder(u) && u.animStyle === 2
  const stomp = b.on && !lash && (kind === 'slam' || kind === 'smash' || kind === 'leap')
  const roar = b.on && (kind === 'enrage' || kind === 'summon' || kind === 'heal' || kind === 'barrage')
  const gust = roar && kind === 'enrage' && isElder(u)
  const charge = b.on && kind === 'charge'
  const strike = b.on && !breathing && !lash && !stomp && !roar && !charge
  // Two bites, one from each side, then a blow with the claws.
  const lead = u.swings % 2 ? 1 : -1, clawing = strike && kind === 'attack' && u.swings % 3 === 2
  const amp = ease(st, 'amp', walking || charging ? Math.min(1.25, speed / 3) : 0, 6, dt)
  const cyc = quadState(r).ph

  // ── The breath, and a slow look about ──
  const br = Math.sin(time * 1.9 + v.phase)
  const lookY = Math.sin(time * 0.37 + v.phase * 3) * 0.28 + Math.sin(time * 0.91) * 0.08

  let neckX = -br * 0.03, neck2X = 0, neckY = lookY * 0.45
  let headX = br * 0.02, headY = lookY * 0.55, headZ = 0
  let jaw = 0.04 + Math.max(0, -br) * 0.07
  let tailX = -0.06, tailY = 0, shake = 0, grip = 0
  const w: Wings = { up: Math.sin(time * 0.8 + v.phase) * 0.04 + br * 0.015, back: 0.12 * amp, twist: 0, fold: 1, elbow: 0, wrist: 0.03 * br, wristBack: 0, tip: 0 }
  const d: DragonBody = { x: 0, y: br * 0.012, z: 0, pitch: 0, roll: 0, walk: walking || charging ? speed : 0, back: v.fwd < -0.3 * speed ? -1 : 1 }
  if (!walking && !b.on) d.feet = rest(time, v.phase)

  // The head held steady against the gait: the neck takes the sway out.
  neckY += -0.06 * amp * Math.sin(cyc * TAU); headY += 0.05 * amp * Math.sin(cyc * TAU)

  /** The wings thrown open, by `k`. */
  const open = (coiled: number, struck: number): void => { w.fold = clamp01(1 - beat(b, coiled, struck)) }
  if (strike) {
    d.feet = clawing ? claw(b, lead) : lungeBite(b, lead)
    // Drawn back in an S and to one side, jaw wide; it strikes through, snaps shut, and tears.
    const gape = b.coil * (1 - smooth(0.55, 0.98, b.hit)) * (1 - b.out)
    const tear = a && a.t >= a.hitAt ? Math.sin((a.t - a.hitAt) * 26) * (1 - b.out) : 0
    neckX += beat(b, -0.5, 0.48); neck2X += beat(b, -0.34, 0.34); headX += beat(b, 0.42, -0.16)
    neckY = neckY * (1 - b.coil) + lead * beat(b, clawing ? -0.18 : 0.3, clawing ? 0.14 : -0.16)
    headY = headY * (1 - b.coil) - lead * beat(b, 0.16, -0.1) + (clawing ? 0 : tear * 0.26); headZ += lead * beat(b, 0.12, -0.24) + tear * 0.12
    jaw = 0.04 + (clawing ? beat(b, 0.4, 0.45) : 0.82 * gape)
    // The wings half open for balance, the far one's weight against the blow; swept back as it goes in.
    open(0.6, 0.35); w.up += beat(b, 0.34, -0.1); w.back += beat(b, -0.12, 0.3); w.wrist += beat(b, 0.1, -0.15)
    tailX += beat(b, -0.22, 0.3); tailY = lead * beat(b, 0.24, -0.4); grip = b.coil
  } else if (breathing) {
    // It draws breath up through the chest, wings wide; then the head goes down at the ground and across the cone, the body behind it.
    const s = sweepOf(u), sway = s || (b.hit > 0 && a ? Math.sin((a.t - a.hitAt) * 3.2) * 0.3 * (1 - b.out) : 0)
    d.feet = brace(u, b, sway, time)
    neckX += beat(b, -0.56, 0.36); neck2X += beat(b, -0.38, 0.28); headX += beat(b, -0.3, 0.24)
    neckY = neckY * (1 - b.coil) + sway * 0.34; headY = headY * (1 - b.coil) + sway * 0.3
    jaw = beat(b, 0.1, 0.9) + 0.04
    open(0.92, 0.7); w.up += beat(b, 0.5, 0.26); w.back += beat(b, -0.3, 0.16); w.twist += beat(b, -0.2, 0.12); w.tip += beat(b, 0.15, 0.2)
    tailX += beat(b, 0.12, -0.1); tailY = -sway * 0.5; shake = 0.7 * Math.min(1, b.hit) * (1 - b.out); grip = 1 - b.out
  } else if (lash) {
    // The tail is cocked high to one side, the head looking back over the shoulder at them; then it whips round, the body with it.
    d.feet = whirl(b)
    neckY += beat(b, -0.62, 0.36); headY += beat(b, -0.66, 0.36); neckX += beat(b, -0.2, 0.1); headZ += beat(b, 0.14, -0.1)
    jaw = beat(b, 0.4, 0.55) + 0.04
    open(0.75, 0.5); w.up += beat(b, 0.45, 0.05)
    tailX += beat(b, 0.34, -0.06); tailY = beat(b, 0.5, -0.72); grip = b.coil * (1 - b.out)
  } else if (stomp) {
    // The wings flung wide hold it up; they beat down with the fall.
    d.feet = crush(u, b, time)
    neckX += beat(b, -0.2, 0.44); neck2X += beat(b, -0.12, 0.22); headX += beat(b, 0.24, 0.2); headY = headY * (1 - b.coil) + Math.sin(time * 6) * 0.05 * b.hold
    jaw = beat(b, 0.5, 0.7) + 0.04
    open(1, 0.92); w.up += beat(b, 0.86, -0.62) + Math.sin(time * 8) * 0.06 * b.hold; w.back += beat(b, -0.3, 0.02); w.wrist += beat(b, 0.12, 0.34) - 0.1 * b.hold; w.tip += beat(b, 0.1, 0.36); w.twist += beat(b, -0.15, 0.2)
    tailX += beat(b, 0.16, -0.12); tailY = Math.sin(time * 3) * 0.12 * b.coil * (1 - b.out); grip = Math.min(1, b.hit) * (1 - b.out)
  } else if (charge) {
    // It rakes the ground with a forefoot, head low, then gallops horns first, the wings laid flat.
    if (a && a.t < a.hitAt) { const tt = a.t; d.feet = q => paw(q, b, tt) }
    neckX += beat(b, 0.18, 0.48); neck2X += beat(b, 0.12, 0.27); headX += beat(b, 0.3, 0.16)
    w.back += beat(b, 0.3, 0.4); w.up += beat(b, -0.1, -0.2)
    tailX += beat(b, 0.14, 0.24); jaw = beat(b, 0.3, 0.45) + 0.04; grip = b.coil * (1 - Math.min(1, b.hit))
  } else if (roar) {
    d.feet = bellow(u, b, gust, time)
    neckX += beat(b, 0.25, -0.5); neck2X += beat(b, 0.12, -0.3); headX += beat(b, 0.24, -0.42)
    jaw = beat(b, 0.12, gust ? 0.6 : 0.98) + 0.04
    if (gust) {
      // Both wings go up behind it and are thrown forward together.
      open(1, 1); w.up += beat(b, 0.92, -0.3); w.back += beat(b, 0.42, -0.62); w.twist += beat(b, 0.2, -0.45); w.wrist += beat(b, -0.35, 0.3); w.wristBack += beat(b, 0.4, -0.2); w.tip += beat(b, -0.15, 0.4)
    } else { open(0.5, 1); w.up += beat(b, 0.2, 0.82) + Math.sin(time * 14) * 0.07 * Math.min(1, b.hit) * (1 - b.out); w.back += beat(b, 0.1, -0.36); w.tip += beat(b, 0, 0.2) }
    tailX += beat(b, 0.1, 0.24); tailY = Math.sin(time * 7) * 0.16 * Math.min(1, b.hit) * (1 - b.out)
    shake = 1.2 * Math.min(1, b.hit) * (1 - b.out); grip = 1 - b.out
  }
  // Down out of the sky: the legs give under it, the wings come after.
  if (touch > 0.02) { d.y -= 0.22 * touch; d.pitch += 0.1 * touch; w.fold = Math.min(w.fold, 1 - touch); w.up += 0.35 * touch; neckX += 0.3 * touch }
  // Beaten (#321): down on its chest, the wings hanging, the neck low and the head up just enough to look at the hero.
  if (u.beaten && u.beaten.k > 0) {
    const k = inOut(clamp01(u.beaten.k))
    d.y -= 0.42 * k
    d.pitch += 0.12 * k
    neckX = lerp(neckX, 0.72 - br * 0.05, k)
    neck2X = lerp(neck2X, 0.3, k)
    headX = lerp(headX, -0.62 + br * 0.03, k)
    neckY *= 1 - k
    headY *= 1 - 0.7 * k
    jaw = lerp(jaw, 0.2 + Math.max(0, -br) * 0.1, k)
    w.fold = lerp(w.fold, 0.35, k); w.up = lerp(w.up, -0.62, k); w.back = lerp(w.back, 0.2, k); w.wrist = lerp(w.wrist, 0.3, k)
    tailX = lerp(tailX, -0.2, k)
  }
  if (u.flinch > 0) { headX -= 0.3 * u.flinch; neckX -= 0.2 * u.flinch; jaw += 0.25 * u.flinch; w.fold *= 1 - 0.4 * u.flinch }
  if (v.dazed > 0.01) { headZ += Math.sin(time * 4.2 + v.phase) * 0.3 * v.dazed; neckX += 0.25 * v.dazed; w.fold = lerp(w.fold, 0.55, v.dazed); w.up -= 0.25 * v.dazed }
  const sh = shake > 0 ? Math.sin(time * 47) * 0.015 * shake : 0

  // ── Onto the bones: a body this size never snaps ──
  const fast = b.on ? 18 : 7
  const E = (k: string, to: number, rate = fast): number => ease(st, k, to, rate, dt)
  const bx = d.pitch = E('bodyX', d.pitch) + sh
  d.y = E('bodyY', d.y); d.roll += sh * 0.6
  const tilt = dragonBody(v, u, d, b.on ? a : walking ? 1 : 0, dt)
  // The neck and head lag the body a little: the head arrives last. (They take most of the trunk's pitch out again.)
  const level = clamp(tilt, -0.9, 0.4)
  pose(r, 'neck', E('neckX', neckX - bx * 0.4) - level * 0.34, E('neckY', neckY + st.turn * 0.06, b.on ? 14 : 6), 0)
  pose(r, 'neck2', E('neck2X', neck2X, fast * 0.8) - level * 0.1, E('neck2Y', neckY * 0.6, b.on ? 12 : 5), 0)
  pose(r, 'head', E('headX', headX - bx * 0.3, fast * 0.7) - level * 0.12, E('headY', headY, b.on ? 12 : 4), E('headZ', headZ, b.on ? 14 : 6))
  pose(r, 'jaw', E('jaw', jaw, b.on ? 26 : 8), 0, 0)
  setWings(r, st, w, b.on ? 13 : 4.5, dt)
  const q = quadState(r)
  if (q.rig) setToes(r, st, groundToes(q.blend.out, q.rig, grip), dt)
  // The tail: a wave down its length that follows the gait, swung out by a turn, lifted by the action, each part later than the last.
  const swing = -st.turn * 0.12
  for (let k = 1; k <= 3; k++) {
    const lag = k * 0.65
    const wave = Math.sin(cyc * TAU - lag) * (0.1 + 0.05 * k) * amp + Math.sin(time * 1.3 - lag + v.phase) * 0.07 * k * (1 - amp)
    pose(r, 'tail' + k, E('tailX' + k, (tailX - level * 0.5) * (k === 1 ? 1 : 0.5), b.on ? 13 - 3 * k : 6 - k), E('tailY' + k, wave + swing * k + tailY * (k === 1 ? 0.7 : 1), b.on && tailY ? 19 - 3 * k : 7 - k), 0)
  }

  v.trail = strike && b.hit > 0 && b.out < 0.25 ? 1 - b.out * 4 : 0
  const thud = b.on && b.hit >= 1 && v.hopFrom < 1 && stomp
  v.hopFrom = b.on ? Math.min(1, b.hit) : 0
  return thud
}

/** Felled: the fall of its trunk (`dragonFall`), a last cry, the neck laid out, the wings let go. */
export const dragonDeath = (v: RigView, u: Unit, dt: number): void => {
  const r = v.rig, side = u.id % 2 ? 1 : -1, st = dragonState(v)
  const k = clamp01(u.deadT / 0.85)
  dragonFall(v, k, side, dt)
  const cry = Math.sin(Math.PI * smooth(0, 0.5, k)), neck = smooth(0.35, 0.92, k), lie = smooth(0.45, 1, k)
  const E = (n: string, to: number, rate = 16): number => ease(st, n, to, rate, dt)
  pose(r, 'neck', E('neckX', -0.35 * cry + 0.95 * neck), E('neckY', side * 0.22 * neck), 0)
  pose(r, 'neck2', E('neck2X', -0.2 * cry + 0.5 * neck), E('neck2Y', side * 0.25 * neck), 0)
  pose(r, 'head', E('headX', -0.25 * cry - 1.05 * neck), E('headY', side * 0.2 * neck), E('headZ', side * 0.2 * neck))
  pose(r, 'jaw', E('jaw', 0.75 * cry + 0.14 * neck), 0, 0)
  setWings(r, st, { up: 0.5 * cry - 0.7 * lie, back: 0.25 * lie, twist: 0, fold: 0.6 * (1 - cry) * (1 - lie), elbow: 0, wrist: 0.12 * lie, wristBack: 0.1 * lie, tip: 0.06 * lie }, 9, dt)
  setToes(r, st, () => 0.4 * lie, dt)
  for (let n = 1; n <= 3; n++) pose(r, 'tail' + n, E('tailX' + n, n === 1 ? -0.34 * lie : 0.16 * lie, 8), E('tailY' + n, side * 0.18 * n * lie, 5), 0)
}
