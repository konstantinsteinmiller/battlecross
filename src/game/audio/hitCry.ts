/**
 * ─── The hero's cry when a blow lands (roadmap #284) ─────────────────────────
 *
 * Three short cries for an ordinary blow and three for a hard one, in the hero's own voice (the heroine's takes are
 * the `__f` files: `voiceUrl`). No bubble: they are heard, never read. Pure rules here; `speech.ts`'s `speakCry`
 * plays one, `FloatLayer.vue` calls it on the HUD's `hurt` event, which `zoneMode` measures.
 *
 *   - Hard: one of a boss's heavy blows, or one blow that takes more than a tenth of his health at once.
 *   - Picked at random, but never the same cry three times in a row.
 *   - Never two at once, never queued: a cry is dropped while another (or any spoken line) is playing, and for
 *     `CRY_GAP_S` after the last one ended.
 */

export const HIT_CRIES = {
  weak: ['dlg.bark.hero.hurt.1', 'dlg.bark.hero.hurt.2', 'dlg.bark.hero.hurt.3'],
  hard: ['dlg.bark.hero.hurtHard.1', 'dlg.bark.hero.hurtHard.2', 'dlg.bark.hero.hurtHard.3']
} as const

/** Seconds of quiet after a cry before the next may start. */
export const CRY_GAP_S = 0.5
/** One blow taking more than this share of his health is a hard one. */
export const HARD_HIT_FRAC = 0.1
/** The same cry at most this many times in a row. */
export const CRY_REPEAT_MAX = 2

/** A hard blow: a boss's heavy one, or more than a tenth of his health in one tick. */
export const isHardHit = (amount: number, maxHp: number, bossHeavy: boolean): boolean =>
  bossHeavy || amount > Math.max(1, maxHp) * HARD_HIT_FRAC

/**
 * How hard the blow was, 0..1, for the cry and the flinch alike: a hard blow is 1, an ordinary one is its share of the
 * hard line (a scratch ~0.1, half the line 0.5).
 */
export const hitStrength = (amount: number, maxHp: number, hard: boolean): number =>
  hard ? 1 : Math.max(0, Math.min(1, amount / (Math.max(1, maxHp) * HARD_HIT_FRAC)))

/** How far the hero's upper body is thrown by a blow of this strength (the rig's hurt kick, 1 = the old fixed kick). */
export const flinchKick = (strength: number): number => 0.45 + 1.05 * Math.max(0, Math.min(1, strength))

/** Picks the cries: at random, but never one cry more than `CRY_REPEAT_MAX` times in a row. */
export const createCryPicker = (rand: () => number = Math.random) => {
  let last = ''
  let run = 0
  return (hard: boolean): string => {
    const all: readonly string[] = hard ? HIT_CRIES.hard : HIT_CRIES.weak
    const may = run >= CRY_REPEAT_MAX ? all.filter(id => id !== last) : all
    const id = may[Math.min(may.length - 1, Math.floor(rand() * may.length))]!
    run = id === last ? run + 1 : 1
    last = id
    return id
  }
}

/**
 * An ordinary blow cries on one chance in this many (owner, 2026-12-20: "the player repeats the hurt sound way too often, reduce the
 * frequency by 50 %"). A hard blow always cries.
 */
export const CRY_EVERY = 2

/** The gate: one cry at a time, and `CRY_GAP_S` of quiet after each. Times in seconds on one clock. */
export const createCryGate = () => {
  let freeAt = -Infinity
  let chances = 0
  return {
    /** May a cry start now? */
    open: (now: number): boolean => now >= freeAt,
    /** Of the blows the gate is open for, is this one to cry? Every hard one, and one ordinary one in `CRY_EVERY`. */
    due: (hard: boolean): boolean => hard || chances++ % CRY_EVERY === 0,
    /** A cry of `dur` seconds started at `now`. */
    took: (now: number, dur: number): void => { freeAt = now + Math.max(0, dur) + CRY_GAP_S }
  }
}
