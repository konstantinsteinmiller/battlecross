import { KING_DONE_FLAG } from './assault'

/**
 * ─── The wagon chase at the edge of the Whispering Woods (roadmap #260) ──────
 *
 * The first time the hero enters the Whispering Woods after the Goblin King is dealt with, a trader's wagon comes up the forest road
 * as fast as its old mule can pull it, three bandits and their leader running after it. The trader shouts "Bandits, hop on!"; the
 * hero looks back at them, and 1.75 s later leaps aboard. From the wagon's bed he shoots them with a bow that never runs out: a tap
 * (or a click) on a bandit draws and looses at it, arrow after arrow, until it falls or another is tapped. A bandit takes three
 * arrows, the leader six. A bandit who reaches the wagon beats at the mule (ten blows); when it goes down the wagon stops, the hero jumps off and
 * the rest is fought on foot with everything he has. Every bandit down: "…later", the trader thanks him and pays 106 coins.
 *
 * Shown once, ever (marked seen as it begins). No skip until half the bandits are down; then a skip pays nothing: the hero jumps off,
 * the wagon and the bandits run on out of the picture, and the woods load after a short black.
 *
 * Pure data and arithmetic; the sim plays it (`sim/chase.ts`), the view draws it.
 */

/** The flag a begun chase sets: it is never played again. */
export const CHASE_FLAG = 'woodsChase'

/** Is the chase due on the next entry to the Whispering Woods? After the Goblin King's answer, once. */
export const chaseDue = (has: (flag: string) => boolean): boolean => has(KING_DONE_FLAG) && !has(CHASE_FLAG)

/** The trader's thanks, in coins. */
export const CHASE_REWARD = 106

/** The trader's two lines (barks, so every voiced language has them). */
export const HOP_LINE = 'dlg.bark.woodsTrader.hopOn.1'
export const THANKS_LINE = 'dlg.bark.woodsTrader.thanks.1'

/** The opening: the wagon comes up the road; the trader shouts as it passes the hero; he looks back and leaps aboard. Seconds. */
export const SHOUT_AT = 3.0
/** From the shout to the leap (the owner's 1.75 s); the look back fills it. */
export const HOP_DELAY = 1.75
export const LOOK_BACK_AT = SHOUT_AT + 0.3
export const HOP_AT = SHOUT_AT + HOP_DELAY
/** The leap aboard, and the camera's swing from the wagon's front to the usual view from the south. */
export const HOP_S = 0.75
export const SWING_S = 1.7

/**
 * How fast the mule pulls the wagon (m/s), and how fast the bandits run (slowly, in the opening: they are only gaining). The owner,
 * 2026-12-17: the bandits 30 % faster (3.5 and 3.25 before), and the mule two blows more, so a shooter who never wastes a moment
 * brings the last bandit down 3 s before an unhindered gang would have beaten the mule down (measured: the last falls 10.8 s
 * after the leap aboard, the mule alone 13.8 s; before, 12 s apart). A slower shooter fights them on foot.
 */
export const WAGON_SPEED = 2.7
export const BANDIT_SPEED = 3.5 * 1.3
export const LEADER_SPEED = 3.25 * 1.3
export const INTRO_GAIN = 0.25

/** Arrows a bandit takes, and the leader. */
export const BANDIT_ARROWS = 3
export const LEADER_ARROWS = 6
/** From a tap (or the last arrow) to the next arrow leaving the bow, and an arrow's flight. Seconds. */
export const DRAW_S = 0.7
/** The draw (#261): from the nock to the loose, and the follow-through after it (the string hand back, a hand to the quiver). */
export const PULL_S = 0.5
export const FOLLOW_S = 0.2
export const ARROW_S = 0.24
/** Farther than this (m) the bow does not reach. */
export const BOW_RANGE = 24

/** The mule takes this many blows before it goes down; a bandit beside it strikes every `STRIKE_S` (the leader more often). */
export const MULE_HITS = 10
export const STRIKE_S = 1.3
export const LEADER_STRIKE_S = 1.05

/** Bandits down before the skip shows (half of them). */
export const SKIP_AFTER = 2

/** The bandits: their kinds (the last is the leader) and where they run in the opening, metres behind the wagon and to its side. */
export const CHASE_FOES: ReadonlyArray<{ kind: string; leader: boolean; back: number; side: number }> = [
  { kind: 'bandit', leader: false, back: 13, side: -1.4 },
  { kind: 'bandit', leader: false, back: 14.5, side: 1.5 },
  { kind: 'bandit', leader: false, back: 16.5, side: -0.3 },
  { kind: 'banditChief', leader: true, back: 18.5, side: 0.9 }
]

/** The beats after the last bandit falls, and of a skip. Seconds. */
export const WON_BEAT_S = 1.5
/** The black card ("…later"): fading in, held, fading out. */
export const LATER_IN_S = 0.6
export const LATER_S = 2.4
export const LATER_OUT_S = 0.6
/** The trader's thanks: his line, then his coins, then the fade to the woods. */
export const THANKS_SAY_AT = 0.7
export const REWARD_AT = 2.6
export const THANKS_S = 5.2
export const FADE_S = 0.6
/** A skip: the hero leaps off; the wagon and the bandits run on out of the picture; then the black. */
export const JUMP_OFF_S = 0.7
export const RIDE_OFF_S = 2.4
/** The wagon brakes to a stop (m/s²) when its mule goes down or its road runs out; the hero jumps off once it stands. */
export const BRAKE = 3.2

/** In the fight on foot the bandits hit at this share, and the hero never falls below this share of his health (a story scene). */
export const GROUND_FOE_MUL = 0.6
export const GROUND_FLOOR = 0.3
