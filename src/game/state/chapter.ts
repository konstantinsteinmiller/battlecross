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

/**
 * The card on screen: its chapter (-1 none), a count that restarts it, and whether a card is mounted to show it at all. `say`: a
 * line of its own in place of a chapter's name (`playSceneCard`: an i18n key), `poster`: the Goblin King's wanted sheet right of it.
 */
export const chapterCard = reactive({ n: -1, seq: 0, mounted: 0, say: '', poster: false })
/** The card's number while it shows a line of its own (no chapter). */
export const SCENE_CARD = 100
/** A line is read, a name is only seen: a scene card holds this much longer than a chapter's (s). */
export const SCENE_HOLD_S = 3.2
let done: (() => void) | null = null
let guard: ReturnType<typeof setTimeout> | null = null
/** Past this (ms) the story goes on whatever the card did: a card that never ran its fade (a lost frame loop) never holds the game. */
const GUARD_MS = (CHAPTER_IN_S + SCENE_HOLD_S + CHAPTER_OUT_S + 4) * 1000

/** Show chapter `n`'s card (marked seen now); resolves when it has gone. A second call while one is up waits for nothing. */
export const playChapter = (n: number): Promise<void> => {
  markTip(chapterTip(n))
  // Nothing to show it on (no card mounted) or one already up: nothing to wait for.
  if (done || !chapterCard.mounted) return Promise.resolve()
  return new Promise<void>((resolve) => {
    done = resolve
    chapterCard.say = ''
    chapterCard.poster = false
    chapterCard.n = n
    chapterCard.seq++
    guard = setTimeout(endChapter, GUARD_MS)
  })
}

/**
 * The same black card with a line of its own (a message key) and, if asked, the Goblin King's wanted sheet right of it: the step
 * from the fallen gate into the Hollows ("Ready to defeat the Goblin King?", owner 2026-12-15). Nothing is marked in the save: it
 * belongs to its scene and shows whenever that scene is played. Resolves when it has gone.
 */
export const playSceneCard = (say: string, poster = false): Promise<void> => {
  if (done || !chapterCard.mounted) return Promise.resolve()
  return new Promise<void>((resolve) => {
    done = resolve
    chapterCard.say = say
    chapterCard.poster = poster
    chapterCard.n = SCENE_CARD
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
