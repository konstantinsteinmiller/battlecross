import { smooth } from './beats'

/**
 * A pose of numbers that never snaps (#306): when the animation changes, what is left of the last pose is kept as a difference to the
 * new one and fades out, so the new motion starts at once and at full speed, and the body still comes from where it was.
 */
export interface Blend { out: Float32Array; rest: Float32Array; since: number; key: unknown; fresh: boolean; last: number }

export const makeBlend = (n: number): Blend => ({ out: new Float32Array(n), rest: new Float32Array(n), since: 9, key: undefined, fresh: true, last: 0 })

/** How long what is left of the last animation takes to fade (s). */
const FADE_S = 0.2

export const settle = (s: Blend, ch: Float32Array, key: unknown, dt: number, fade = FADE_S): Float32Array => {
  const n = ch.length
  if (s.fresh) { s.fresh = false; s.key = key; s.since = 9 }
  if (key !== s.key) {
    s.key = key
    for (let i = 0; i < n; i++) s.rest[i] = s.out[i]! - ch[i]!
    s.since = 0
  } else s.since += dt
  const k = 1 - smooth(0, fade, s.since)
  for (let i = 0; i < n; i++) s.out[i] = ch[i]! + (k > 0 ? s.rest[i]! * k : 0)
  return s.out
}

/** A body's recoil from a hit: a spring along it and across it (its own directions). */
export interface Recoil { z: number; x: number; vz: number; vx: number; flinch: number }
export const makeRecoil = (): Recoil => ({ z: 0, x: 0, vz: 0, vx: 0, flinch: 0 })
/** `flinch` as the sim has it, `hitYaw` the way the blow went (0: from the front), `yaw` the body's heading. Returns how hard it is thrown. */
export const recoil = (s: Recoil, flinch: number, hitYaw: number, yaw: number, dt: number, force = 5.2): number => {
  if (flinch > s.flinch + 0.2) {
    const h = hitYaw === 0 ? yaw + Math.PI : hitYaw
    s.vz += Math.cos(h - yaw) * force * flinch
    s.vx += Math.sin(h - yaw) * force * flinch
  }
  s.flinch = flinch
  for (let left = Math.min(dt, 0.1); left > 1e-5; left -= 1 / 90) {
    const h = Math.min(left, 1 / 90)
    s.vz += (-260 * s.z - 17 * s.vz) * h; s.z += s.vz * h
    s.vx += (-260 * s.x - 17 * s.vx) * h; s.x += s.vx * h
  }
  return Math.abs(s.z) + Math.abs(s.x)
}
