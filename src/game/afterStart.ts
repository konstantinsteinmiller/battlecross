import { trackLoad } from '@/utils/idleQueue'

/**
 * ─── What waits until the player plays (#315-2, #315-3) ──────────────────────
 *
 * Files nobody needs in the first minute (the boss music, the bosses' recorded sounds, the figures of the other levels) were
 * fetched beside the start and made it longer on a slow line. They come in here, and are run once the first place has been on
 * screen for a moment (`GameScene.vue` calls `playerPlays`); from then on at once. Each is a load that is cached on its own.
 */

const waiting: Array<() => unknown> = []
let playing = false

const run = (fn: () => unknown): void => {
  try { void trackLoad(Promise.resolve(fn())).catch(() => { /* a load that failed is asked for again by whoever needs it */ }) } catch { /* the same */ }
}

export const afterStart = (fn: () => unknown): void => { if (playing) run(fn); else waiting.push(fn) }

/** The player has begun: what waited is loaded now, one after the other in the order it was asked for. */
export const playerPlays = (): void => {
  if (playing) return
  playing = true
  for (const fn of waiting.splice(0)) run(fn)
}

/** Test seam. */
export const __resetAfterStart = (): void => { playing = false; waiting.length = 0 }
