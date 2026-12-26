import { reactive } from 'vue'

/**
 * ─── The wagon chase's HUD mirror (roadmap #260) ─────────────────────────────
 *
 * What `ChaseHud.vue` shows, written by the live scene at the HUD's rate and only where it changed. `active` is false outside the
 * chase at the edge of the Whispering Woods.
 */
export const chaseHud = reactive({
  active: false,
  /** 'cut' (the opening film), 'play' (aboard or on foot), 'end' (the beat after the win, "…later", the thanks, a skip's ride-off). */
  phase: 'cut' as 'cut' | 'play' | 'end',
  /** On his feet, fighting with his skills (the mule is down): the game's own HUD comes back. */
  foot: false,
  /** The opening's progress, 0..1. */
  cut01: 0,
  /** The bandits, in order (the last is the leader): down or not. */
  down: [false, false, false, false] as boolean[],
  /** Where the bandits' badge begins at the bottom of the screen while he shoots (CSS px from the top; 0: not there): the camera keeps the bandits above it (#305). */
  badgeTop: 0,
  /** The mule's strength, 0..1, and whether it is down. */
  mule: 1,
  muleDown: false,
  /** What to tell the player: tap a bandit, tap the next, fight on foot. */
  hint: '' as '' | 'tap' | 'next' | 'ground',
  /** The skip shows (half the bandits are down). */
  skip: false,
  /** How black the picture is, and whether "…later" is written on it. */
  veil: 0,
  later: false,
  /** The bow's mark on the screen: over the bandit it is on (`locked`), or over the nearest one, asking for a tap. */
  aim: false,
  locked: false,
  aimX: 0,
  aimY: 0,
  /** The hero on the screen (his chest), for the hint chip beside him (`heroOn` false: off the picture). */
  heroOn: false,
  heroX: 0,
  heroY: 0
})

/** The scene's hands for the HUD's button (set while the chase is the live scene). */
export const chaseActions = {
  skip: (): void => {}
}
