import type { Unit } from '../../sim/types'
import { DEEPER, menace } from './windup'
import { easeOut, inOut, snap } from './pose'

/** A creature's attack in numbers, shared by every creature's animator. */

export const TAU = Math.PI * 2
export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v)
export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v)
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
export const smooth = (lo: number, hi: number, v: number): number => {
  const k = clamp01((v - lo) / (hi - lo))
  return k * k * (3 - 2 * k)
}

/** (`deep`: how much deeper a boss's wind-up goes, 1 for everyone else.) */
export interface Beats { on: boolean; coil: number; hit: number; out: number; hold: number; deep: number }
const beats: Beats = { on: false, coil: 0, hit: 0, out: 0, hold: 0, deep: 1 }

/**
 * A creature's attack as three numbers: `coil` 0..1 is the anticipation (drawn
 * back, held), `hit` 0..1 snaps to 1 exactly on the sim's hit time and
 * overshoots a little after it, `out` 0..1 is the way back to rest.
 */
export const beatsOf = (u: Unit, strike = 0.1): Beats => {
  const a = u.action
  const b = beats
  if (!a) { b.on = false; b.coil = b.hit = b.out = b.hold = 0; return b }
  b.on = true
  b.deep = 1 + DEEPER * menace(u)
  const hitAt = Math.max(0.02, a.hitAt)
  const S = 1 - Math.min(0.45, strike / hitAt)
  if (a.t < a.hitAt) {
    const w = a.t / hitAt
    b.coil = easeOut(clamp01(w / (S * 0.7)))
    b.hold = smooth(S * 0.5, S, w)
    b.hit = w > S ? snap((w - S) / (1 - S)) : 0
    b.out = 0
  } else {
    const f = clamp01((a.t - a.hitAt) / Math.max(0.05, a.end - a.hitAt))
    b.coil = 1
    b.hold = 0
    b.hit = 1 + 0.22 * Math.sin(clamp01(f / 0.3) * Math.PI)
    b.out = inOut(clamp01((f - 0.32) / 0.68))
  }
  return b
}
/** Rest → coiled → struck → rest, for one channel. */
export const beat = (b: Beats, coiled: number, struck: number): number => (coiled * b.deep * b.coil * (1 - Math.min(1, b.hit)) + struck * b.hit) * (1 - b.out)
