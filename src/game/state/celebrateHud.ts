import { reactive } from 'vue'

/**
 * ─── The celebration's HUD mirror (roadmap #206) ─────────────────────────────
 *
 * What `CelebrateHud.vue` shows, written by the live scene: the letterbox, the title, the skip. `active` is false
 * outside the film after the Goblin King.
 */
export const celebrateHud = reactive({
  active: false,
  /** The title is up. */
  title: false,
  /** The King kept his crown (a pact or a ransom): the title is "The raids are over!", not "The Hollows are free!". */
  kept: false,
  /** He paid his treasure for it (the ransom): the raids will start again, so the title is "The King's treasure is yours!"
   *  (#playtest-weakspots round 2 #12: "The raids are over!" followed the ransom). */
  ransom: false,
  /** The film's progress, 0..1. */
  t01: 0,
  /** How black the picture is (0..1): a film that fades in from black and out to it (the descent, #248). */
  veil: 0
})

/** The scene's hand for the HUD's skip button (set while the film is the live scene). */
export const celebrateActions = {
  skip: (): void => {}
}
