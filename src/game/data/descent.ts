/**
 * ─── The descent: the film between the first level and the Undercroft (roadmap #248) ─────────────────────────
 *
 * After the first level's results the hero and the four freed teachers are seen walking out along a road through the meadow; the
 * ground begins to tremble, cracks run across the road, and the earth under them gives way. They fall into the dark (the
 * Undercroft's own fall-in picks them up, `sim/undercroft.ts`). The film is about a dozen seconds, wordless (the game's sound and
 * the camera tell it), skippable, and shown once with the Undercroft it leads to.
 */

/** Seconds: the whole film, and the beats in it. */
export const DESCENT_S = 12.8
/** From black, in this long. */
export const DESCENT_FADE_IN = 1.3
/** They walk; the tremor begins and they slow; they stand; the cracks run; the pit opens; the first one falls; the last falls; to black. */
export const DESCENT_QUAKE_AT = 4.4
export const DESCENT_STOP_AT = 5.8
export const DESCENT_CRACK_AT = 5.1
export const DESCENT_OPEN_AT = 7.3
export const DESCENT_FALL_AT = 8.5
export const DESCENT_FALL_S = 1.0
export const DESCENT_BLACK_AT = 10.9
/** How fast they walk (m/s), and the pit's radius (m). */
export const DESCENT_SPEED = 2.6
export const DESCENT_PIT_R = 3.9

/** Where each person walks relative to the road's middle: sideways, and behind the leader (m). The hero leads. */
export const DESCENT_FORMATION: ReadonlyArray<readonly [number, number]> = [[0, 0], [-1.6, 1.1], [1.6, 1.1], [-0.8, 2.5], [0.8, 2.5]]
