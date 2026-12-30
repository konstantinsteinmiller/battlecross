import { ref } from 'vue'

/**
 * ─── The intro's switch and its one live flag (roadmap #130) ─────────────────
 *
 * Import-free on purpose (Vue alone): the scene, the first-load ad and the
 * options window read it, and none of them may pull the intro's code, its
 * scene or its words onto the startup path. The intro itself is two lazy
 * chunks (`intro/runner.ts`, `IntroLayer.vue`) fetched only when it plays.
 *
 * `VITE_INTRO_ENABLED=true` in the build's env switches it on. Off (the
 * default, in `.env` and every portal env) every branch on `INTRO_ENABLED`
 * folds away and the two chunks are never requested.
 */

/** The build carries the intro. A literal comparison, so the bundler folds it. */
export const INTRO_ENABLED: boolean = import.meta.env.VITE_INTRO_ENABLED === 'true'

/** The one-time flag in `profile.tips`: the intro was watched to its end or skipped. */
export const INTRO_TIP = 'introSeen'

/**
 * A new save boots into the intro's own scene (#189), not the opening level: the hero choice shows on black, the film
 * plays, and the opening level is built behind its last black. True from the boot until the film starts.
 */
export const introBoot = ref(false)

/** The player has the hero in the film's first part (#217): the gesture surface and the stick are live under the film. */
export const introPlayable = ref(false)

/**
 * The film is over and the opening level takes the screen: the hero comes to on the ground and gets up before the player has him (one
 * use: the level reads it as it opens, `ZoneMode.enter`).
 */
export const introWake = { pending: false }

/** The intro is on screen: no HUD, no lessons, no gameplay bracket, no ad. */
export const introPlaying = ref(false)

/** The hero says his sentence on the black before the film: a moment in which a frame may stand (`PaintWarm.vue`). */
export const introWords = ref(false)

/**
 * The film is over and the black is lifting off the level (#playtest-weakspots round 2 #5): the overlay lets every touch through
 * and the scene's gesture surface is up, so the player's first tap is an order, not a tap on a fading veil.
 */
export const introOver = ref(false)

/** The opening level stands behind the film's last black: its HUD is put up there and painted, before the black lifts (#312). */
export const introLevelUp = ref(false)

/**
 * The film's overlay is drawn once, unseen, while the loader is still up (#272): its Skip button, a speech bubble and the
 * chapter card. Their first paint made the browser's GPU process build its drawing pipelines for them at the very moment
 * the film began (measured at 4x CPU: the picture stood for about 1.2 s, the Skip button alone blocking the GPU for a
 * quarter of a second). `warmIntroOverlay` raises the flag the overlay draws the copies under, and resolves once frames run
 * smoothly again (`introWarmSettled`), or after `capMs`.
 */
export const introWarm = ref(false)
let warmDone: (() => void) | null = null

export const warmIntroOverlay = (capMs = 3000): Promise<void> => new Promise<void>((resolve) => {
  const done = (): void => {
    if (warmDone !== done) return
    warmDone = null
    introWarm.value = false
    resolve()
  }
  warmDone = done
  introWarm.value = true
  setTimeout(done, capMs)
})

/** The overlay's copies have been drawn and frames are steady again. */
export const introWarmSettled = (): void => { warmDone?.() }
