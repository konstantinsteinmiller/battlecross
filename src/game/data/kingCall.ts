/**
 * ─── Mara's call on the first day in Sunford (owner's batch of 2026-12-05) ──────
 *
 * Half of the 0.13.2 fit test's players who reached Sunford never went on to the Hollows (#Event-Analysis round 2, A). So on the
 * hero's first day there the elder does not wait to be found: within a few seconds of the arrival she walks up to him, tells him
 * of the Goblin King (her conversation's `quest` topic, the lines only), and a window asks at once: "Defeat the Goblin King"
 * (straight to the Hollows, as the goal chip's tap) or "Stay in Town". Once per save, whichever is picked.
 */

/** Sunford's elder. */
export const MARA_NPC = 'elderMara'
/** Her conversation's topic that tells of the Goblin King. */
export const KING_CALL_TOPIC = 'quest'
/** The one-time flag (in `tips`) that she has called. */
export const KING_CALL_TIP = 'kingCall'
/** The town she calls in. */
export const KING_CALL_TOWN = 'sunford'
/** Seconds after the arrival (the world running) before she sets off toward the hero. */
export const MARA_SET_OFF_S = 0.9
/** Where she is put for it: this far from the hero (metres; out of the picture's middle, a short walk). */
export const MARA_FROM_M = 6.5
/** She speaks within this of the hero (metres), or once this long has passed since the arrival (s): under 5 s either way. */
export const MARA_TALK_R = 2.2
export const MARA_TALK_BY_S = 4.6

/**
 * Mara's gifts for answering at once (#Event-Analysis round 3, A): going straight to the Hollows skips Sunford's smith and shops,
 * so the call itself arms the hero, the owner's pick of 2026-12-08: a +4 Dexterity ring and a +4 Dexterity buckler, both existing
 * pieces, both put on at once (the buckler in place of the wooden one; a tome in the off hand stays, and the buckler goes in the
 * bag). The window shows them beside "Defeat the Goblin King"; "Stay in Town" gives nothing. Once per save.
 */
export const KING_CALL_GIFT: readonly string[] = ['bandOfSwiftness', 'smithMasterDexSilverShield']
/** The one-time flag (in `tips`) that the gifts were given. */
export const KING_GIFT_TIP = 'kingGift'

/**
 * ─── Back to Mara after the Goblin King (owner, 2026-12-15) ──────────────────
 *
 * The window after the King's decision offered one button into the Whispering Woods, and "the player does not understand why he
 * should go to the Whispering Woods next". Its first way is now "Return to Mara in Sunford": she gave the quest, so she hears how
 * it ended. The hero lands `MARA_LAND_M` from where she stands, she walks up as on the first day, greets him with what she
 * thinks of his answer to the King (her greeting's news), is asked where to go next (her `next` topic: the Woods), and a window
 * offers the Woods at once or a stay in town. No gifts this time.
 */
export const MARA_THANKS_TOPIC = 'next'
/** Where the hero lands for it: this far from where Mara stands (metres). */
export const MARA_LAND_M = 5.5

/** Is the call owed on this visit? */
export const kingCallDue = (town: string | undefined, tips: Readonly<Record<string, unknown>>, kingDone: unknown): boolean =>
  town === KING_CALL_TOWN && tips[KING_CALL_TIP] !== true && !kingDone
