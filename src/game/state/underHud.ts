import { reactive } from 'vue'

/**
 * ─── The Undercroft's HUD mirror (roadmap #EXT-1) ────────────────────────────
 *
 * What `UndercroftHud.vue` shows, written by the live scene: the dark veil (how much of the picture is lit), the cart's
 * state and the skip button. `active` is false outside the Undercroft.
 */
export const underHud = reactive({
  active: false,
  phase: 'corridor' as 'corridor' | 'cart' | 'stash' | 'warden' | 'done',
  /** The share of the picture the lantern lights (0.2 a dark corridor .. 1 all lit). */
  lit: 0.25,
  /** The dark veil is on: the whole visit (owner, 2026-12-14: the rails' room and all past it stood fully lit with no light in them). */
  dark: true,
  /** Where the hero is in the picture (fractions of its width and height): the middle of his lantern's circle. */
  heroX: 0.5,
  heroY: 0.56,
  /** The fires burning in the picture (`UNDER_LIGHTS` at most, the nearest to him): where each is (fractions) and how wide its
   *  fully lit circle is (CSS px; 0: none). A lit brazier or lamp stand lights the ground round itself, wherever he stands. */
  lights: Array.from({ length: 6 }, () => ({ x: 0.5, y: 0.5, r: 0 })),
  /** He has walked on down the rails past the waiting train (the goal line no longer asks him to climb in). */
  afoot: false,
  /** The shaft of daylight through the hole they fell in by (owner, 2026-12-07): where it is in the picture (fractions of its
   *  width and height) and how wide its fully lit pool is (CSS px); `sun` false while it is off the picture. */
  sun: false,
  sunX: 0.5,
  sunY: 0.5,
  sunR: 0,
  /** Barrels hit and gaps fallen in the cart run, and chests opened in the stash. */
  hits: 0,
  chests: 0,
  /** The thieves who came for the plundered stash are still on their feet (the goal line says to fight them). */
  thieves: false,
  /** The warden is down and the visit is closing as a win: there is nothing left to skip. */
  won: false,
  /** The hero has reached the rails' room, and may climb into the front cart (the Ride button). */
  station: false,
  canRide: false,
  /** The train is rolling: the lane it is on, the lane the lean asks for, and whether the hop is ready. */
  riding: false,
  /** He is in the cart, from the climb in to the stop: the HUD keeps only what the ride needs (owner, 2026-12-15). */
  aboard: false,
  lane: 1,
  want: 1,
  hopReady: false,
  /** The hop lesson (#playtest-weakspots #6): the world stands still before the first barrel until he hops. */
  hopStop: false
})

export const underActions = {
  ride: (): void => {},
  /** The HOP button (a touch screen has no key for it). */
  hop: (): void => {}
}
