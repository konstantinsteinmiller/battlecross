import { reactive } from 'vue'
import { markTip, profile } from './profile'

/**
 * ─── The chapter cards ───────────────────────────────────────────────────────
 *
 * The story's chapters, each opened once on a black card with a short chime (`components/hud/ChapterCard.vue`):
 *   Prologue   the intro's last black, over "A few hours later…" (`IntroLayer.vue`, not this card)
 *   Chapter 1  the first level left after its first clear (on to the Undercroft)
 *   Chapter 2  the Goblin King's celebration over
 *   Chapter 3  the Oakhaven Outskirts' warlord beaten (its first clear, as its results close)
 *   Chapter 4  before the first steps into the Dread Fortress, the Demon King's seat
 * Each is marked seen in `profile.tips` as it begins: a skip or a closed tab never brings it back.
 */

/** How long the card stays (s): the black and the title fade in, hold, and the black fades out. */
export const CHAPTER_IN_S = 0.45
export const CHAPTER_HOLD_S = 2.1
export const CHAPTER_OUT_S = 0.55
/** A tap or a key ends it from here (s): never by the click that led to it. */
export const CHAPTER_SKIP_AT = 0.7

export const chapterTip = (n: number): string => `chapter${n}`

/** Has chapter `n`'s card not been shown on this save? */
export const chapterDue = (n: number): boolean => !profile.tips[chapterTip(n)]

/** The card on screen: its chapter (-1 none), a count that restarts it, and whether a card is mounted to show it at all. */
export const chapterCard = reactive({ n: -1, seq: 0, mounted: 0 })
let done: (() => void) | null = null
let guard: ReturnType<typeof setTimeout> | null = null
/** Past this (ms) the story goes on whatever the card did: a card that never ran its fade (a lost frame loop) never holds the game. */
const GUARD_MS = (CHAPTER_IN_S + CHAPTER_HOLD_S + CHAPTER_OUT_S + 4) * 1000

/** Show chapter `n`'s card (marked seen now); resolves when it has gone. A second call while one is up waits for nothing. */
export const playChapter = (n: number): Promise<void> => {
  markTip(chapterTip(n))
  // Nothing to show it on (no card mounted) or one already up: nothing to wait for.
  if (done || !chapterCard.mounted) return Promise.resolve()
  return new Promise<void>((resolve) => {
    done = resolve
    chapterCard.n = n
    chapterCard.seq++
    guard = setTimeout(endChapter, GUARD_MS)
  })
}

/** The card is over (its fade out ended, or it was skipped and has faded). */
export const endChapter = (): void => {
  if (guard) clearTimeout(guard)
  guard = null
  chapterCard.n = -1
  const d = done
  done = null
  d?.()
}
