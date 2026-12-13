/**
 * ─── The level-up slow-motion (roadmap #6) ───────────────────────────────────
 *
 * A level gained mid-fight holds the moment for about a second: the world
 * eases down to a third of its speed, hangs there while the light goes up,
 * and eases back. A view-side time scale like the hit-stop — the sim just
 * takes smaller steps, so nothing it decides depends on it.
 */

/** How long the whole beat lasts (real seconds). */
export const SLOW_MO = 1
/** The slowest the world runs inside it. */
export const SLOW_MO_FLOOR = 0.3

const smooth = (k: number): number => k * k * (3 - 2 * k)

/**
 * The finisher (roadmap #EXT-10): the last foe of a pack and a boss fall in half a second of slow motion
 * (after the hit-stop), so every pack's end reads as a small reward.
 */
export const FINISHER_S = 0.5
export const FINISHER_FLOOR = 0.25

/** The world's speed `t` seconds into the finisher (1 outside it): down at once, back up over the last third. */
export const finisherScale = (t: number): number => {
  if (t <= 0 || t >= FINISHER_S) return t <= 0 ? FINISHER_FLOOR : 1
  const k = t / FINISHER_S
  if (k < 0.6) return FINISHER_FLOOR
  return FINISHER_FLOOR + (1 - FINISHER_FLOOR) * smooth((k - 0.6) / 0.4)
}

/** The world's speed `t` seconds into the beat (1 outside it). */
export const slowMoScale = (t: number): number => {
  if (t <= 0 || t >= SLOW_MO) return 1
  const k = t / SLOW_MO
  if (k < 0.12) return 1 - (1 - SLOW_MO_FLOOR) * smooth(k / 0.12)
  if (k < 0.55) return SLOW_MO_FLOOR
  return SLOW_MO_FLOOR + (1 - SLOW_MO_FLOOR) * smooth((k - 0.55) / 0.45)
}

/**
 * The dodge lesson in slow motion (#Event-Analysis round 4, E; it used to stop the world dead, which reads as a game that hung): the
 * world eases down to a tenth of its speed and stays there while "Dodge out of the danger zone!" is up, so what is coming still
 * moves. The roll ends it and the world eases back up. Nobody rolling: the danger arrives at last (the hatch gives way, the charge
 * lands), about eight seconds later, and the lesson ends with it.
 */
export const DODGE_SLOW_FLOOR = 0.1
/** Real seconds from full speed down to the floor. */
export const DODGE_SLOW_IN_S = 0.25
/** Real seconds from the floor back up to full speed, after the roll. */
export const DODGE_SLOW_OUT_S = 0.3

/** The world's speed `t` real seconds into the lesson. */
export const dodgeSlowIn = (t: number): number => {
  if (t >= DODGE_SLOW_IN_S) return DODGE_SLOW_FLOOR
  return 1 - (1 - DODGE_SLOW_FLOOR) * smooth(Math.max(0, t) / DODGE_SLOW_IN_S)
}

/** The world's speed `t` real seconds after the lesson ended (1 once `DODGE_SLOW_OUT_S` is past). */
export const dodgeSlowOut = (t: number): number => {
  if (t >= DODGE_SLOW_OUT_S) return 1
  return DODGE_SLOW_FLOOR + (1 - DODGE_SLOW_FLOOR) * smooth(Math.max(0, t) / DODGE_SLOW_OUT_S)
}
