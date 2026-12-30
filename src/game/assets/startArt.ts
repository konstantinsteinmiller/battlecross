import { ref } from 'vue'

/**
 * ─── What the loading screen does without (owner, 2026-12-30) ────────────────
 *
 * A new player starts on black with the film; the interface comes up with the first level. Its pictures (some sixty files) used to be
 * fetched while the start waited for the models on the same line. For him they are asked for once "tap to start" is up; whoever has
 * played before starts in a place with its interface on, and gets them at once. Import-free but for Vue: it is on the page's first path.
 */
export const artHeld = ref(false)
let known = false
const waiting: Array<() => void> = []

const go = (): void => { for (const f of waiting.splice(0)) f() }
/** The page knows who starts (`main.ts`, once the save is read): a new player's interface pictures wait. */
export const decideStartArt = (newPlayer: boolean): void => {
  known = true
  artHeld.value = newPlayer
  if (!newPlayer) go()
}
/** The start picture is up, or there is none after all. */
export const releaseStartArt = (): void => { known = true; artHeld.value = false; go() }
/** Run it now, or once the pictures may come. */
export const withStartArt = (f: () => void): void => { if (known && !artHeld.value) f(); else waiting.push(f) }
