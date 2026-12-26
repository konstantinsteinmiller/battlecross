import type { Unit } from '../../sim/types'
import { clamp01, smooth } from './beats'
import type { CastName } from './clips'

/**
 * A boss's wind-up, so that every one of its attacks is seen coming (roadmap #283): on top of the move's own pose the body goes
 * deeper into it (`menace`, read by `beatsOf` for the beasts and by the humanoid for its trunk and legs), swells as it gathers
 * strength, burns ever brighter in the colour of danger, and glints amber the moment before the blow: "now" (never white: that is a
 * body being struck).
 * Champions do the same, a little less. The marks on the ground say where; the body says when.
 */

/** What is no blow: a chest opened, stone mined, a scene's own breath (#210). */
const NO_BLOW = new Set(['open', 'mine', 'breathe', 'roll'])

/** How much of a boss this is, while it is winding up or striking: 1 a boss, 0.6 a champion, 0 anyone else. */
export const menace = (u: Unit): number =>
  !u.action || u.team === 0 || NO_BLOW.has(u.action.id) ? 0 : u.rank === 'boss' ? 1 : u.rank === 'elite' ? 0.6 : 0

/** How much deeper a boss goes into its wind-up than the move's plain pose. */
export const DEEPER = 0.32
/** How much it swells, all told, and how bright it burns before the flash. */
export const SWELL = 0.07
const BURN = 0.3
const NOW = 0.55
/** A plain swing comes every second or two: its signal is half as loud. */
const SWING = 0.5
/** The flash's length (seconds), and the most of a short wind-up it may take. */
export const NOW_S = 0.16

export const BURN_HEX = '#ff4a1c'
export const NOW_HEX = '#ffc93c'

export interface Wind { swell: number; glow: number; hex: string }
const wind: Wind = { swell: 0, glow: 0, hex: BURN_HEX }

/** The body's own signal at this moment of its action. (One object, reused.) */
export const windOf = (u: Unit): Wind => {
  const w = wind, m = menace(u), a = u.action
  w.swell = w.glow = 0
  w.hex = BURN_HEX
  if (!m || !a) return w
  const hitAt = Math.max(0.02, a.hitAt)
  if (a.t >= hitAt) {
    // Let go: all of it is gone within a tenth of a second.
    w.swell = m * SWELL * (1 - clamp01((a.t - hitAt) / 0.1))
    return w
  }
  const k = a.t / hitAt, now = Math.min(NOW_S, hitAt * 0.35)
  w.swell = m * SWELL * smooth(0, 0.75, k)
  // A slow burn, quickening, then the flash: it starts at full and dies into the blow.
  const loud = m * (a.id === 'attack' ? SWING : 1)
  w.glow = loud * BURN * smooth(0.1, 1, k) * (0.8 + 0.2 * Math.sin(a.t * (10 + 14 * k)))
  const left = hitAt - a.t
  if (left < now) { w.glow = Math.max(w.glow, loud * NOW * (0.4 + 0.6 * left / now)); w.hex = NOW_HEX }
  return w
}

/** Moves a boss makes with its whole body, in place of the clip any caster would play; by kind first, then for every boss. */
const BY_KIND: Readonly<Record<string, Readonly<Record<string, CastName>>>> = {
  // The eye's beam: he draws himself up and back, then thrusts the head at them. The boulder goes up over his head in both hands.
  cyclops: { beam: 'breath', lob: 'heave' },
  // The pillars of hellfire: the blade up in both hands and driven into the ground they come out of.
  archDemon: { lob: 'plant' }
}
export const bossCast = (u: Unit, id: string): CastName | undefined =>
  u.rank !== 'boss' && u.rank !== 'elite' ? undefined : BY_KIND[u.kind]?.[id] ?? (id === 'enrage' ? 'rouse' : undefined)
