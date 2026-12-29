import { ENEMY_BY_ID } from '../data/enemies'
import { skillsOf, type ClassId } from '../data/skills'
import { MAP, NODE_BY_ID, TOWNS, townNpcs, type NodeId, type TownId } from '../data/zones'
import { flagSet, isNodeOpen, learnBlock, profile } from '../state/profile'
import { CAMP_NEXT_TIP } from '../sim/camp'
import { UNDER_FLAG } from '../data/undercroft'
import { TEACHERS_SOLD } from '../data/quests'
import { KING_DONE_FLAG } from '../data/assault'
import type { FeatureId } from './state'

/**
 * ─── The next goal (roadmap #2) ──────────────────────────────────────────────
 *
 * One short goal on screen from the first second — what to do next, never a
 * list: "Clear the Sunford Plains 1/3", "Talk to a trainer", "Spend your
 * points 3", "Leave for the Goblin Hollows", "Beat the Goblin King".
 *
 * A pure function of where the player is (`GoalCtx`, read off the flow and the
 * live zone) and the save. It reuses the game's own bookkeeping: the zone's
 * groups cleared, the map's unlock order, the trainers' requirements and the
 * quest decision waiting.
 *
 *   in a fight     the training dummy → the zone's groups → its boss → leave
 *   in a town      a trainer (until a skill is learned, and only where one
 *                  can be learned now) → points to spend → the next place
 *   on the map     the decision waiting → the next place
 *
 * A player who walks out on the trainer is not nagged for it: on the map the
 * goal is the next place, and the trainer comes back only in a town.
 */

/** The world flag Mara's "Where should I go next?" sets once the Goblin King is answered (#201). */
export const MARA_TOLD_FLAG = 'maraWoods'

export type GoalId =
  | 'dummy' | 'chest' | 'thief' | 'clear' | 'boss' | 'rescue' | 'campLesson' | 'choice' | 'exit' | 'accompany' | 'wave' | 'fight' | 'escort'
  | 'trainer' | 'learn' | 'points' | 'leave' | 'travel' | 'decide' | 'explore' | 'mara' | 'smith' | 'king'

export interface Goal {
  id: GoalId
  /** A node id (`node.<id>.name`) for "Clear…", "Leave for…", "Travel to…". */
  place?: string
  /** An enemy kind (`enemy.<kind>`) for "Beat…". */
  foe?: string
  /** Progress: `n` of `of` (or a lone count, `of` 0). */
  n?: number
  of?: number
  /** A "Beat…" of the finale's chain (Tusker, then the King on foot): one goal however many bosses it takes, never ticked between them. */
  finale?: boolean
  /**
   * The first visit's road while the teachers are caged (playtest of #261): the clearing's line says what it is for, "Find the
   * prisoners" until the cage is in sight, then "Rescue the prisoners". The way (the road, pack by pack) is the clearing's own.
   */
  prisoners?: 'find' | 'rescue'
}

/** What the live zone says (null: not in one). */
export interface ZoneGoalState {
  kind: 'zone' | 'arena'
  node: string
  /** Groups beaten of the zone's main chain. */
  done: number
  total: number
  /** The finale's leader when it is a boss (an enemy kind), else ''. */
  boss: string
  /** A boss is up and fighting (its plate shows): it is the goal now. */
  bossAwake?: boolean
  /** The finale's boss the plate shows now, or the last one it showed this visit (the King after Tusker): the goal names it. */
  finaleFoe?: string
  /** A branch's boss is up and fighting (its plate shows): its kind. */
  sideBoss?: string
  ended: '' | 'victory' | 'defeat'
  /** The opening dummy still stands, and the pack still sleeps. */
  dummy: boolean
  /** The stretched first level (owner's batch of 2026-12-05): the first chest by the dummy is still shut, and comes first. */
  chest?: boolean
  /** The first level's chest thief is off with it (#Event-Analysis round 3): "Catch the thief!" comes first. */
  thief?: boolean
  /** After the win in the first visit: the teachers are still caged (#177: freeing them is the goal), or are out and
   *  their free lesson is not taken (#180: learning it is the goal; only then Leave). */
  camp?: '' | 'cage' | 'lesson' | 'words'
  /** The first visit's teachers are out of their cage and the free lesson is taken (or none could be): they walk to town with the hero. */
  teachers?: boolean
  /** The road teacher stands waiting after the first pack (#136): she is the goal until he walks on, unless the cage waits. */
  mentor?: boolean
  /** The first visit before the cage is open: its teachers are still to be found, or the cage is in sight (`Goal.prisoners`). */
  prisoners?: '' | 'find' | 'rescue'
  /** A random encounter met on the map: no place to clear, just this fight. */
  encounter?: boolean
  /** The caravan's road (#85): the cart is the goal. */
  escort?: boolean
  wave: number
  waves: number
}

export interface GoalCtx {
  screen: string
  /** The scene's node ('' on the boot screen). */
  node: string
  modal: string
  /** A quest decision waits (`flow.quest`). */
  quest: string
  zone: ZoneGoalState | null
  /** He closed the hero sheet with points left this visit: he is keeping them. */
  pointsKept?: boolean
}

/** Skills the hero knew before any trainer taught him one. */
const START_SKILLS = 1

/** Has a trainer ever taught him anything? */
export const learnedFromTrainer = (): boolean => profile.hero.learned.length > START_SKILLS

/** Can this class's trainer teach him something right now (level, attributes, gold)? */
export const canLearnFrom = (cls: ClassId): boolean => skillsOf(cls).some(s => learnBlock(s.id) === '')

/** The trainers of a town (as the world's flags leave it) who can teach him now. */
export const teachersIn = (town: string): string[] => {
  if (!TOWNS[town as TownId]) return []
  const flags = flagSet()
  return townNpcs(town as TownId, flags).filter(n => n.role === 'trainer' && n.cls && (!n.secret || flags.has(n.secret)) && canLearnFrom(n.cls)).map(n => n.id)
}

/** The next place to go: a town not yet walked into, else the first open
 *  zone not yet cleared, in the map's own order (the story's). `storyOnly`: never a town. */
export const nextNode = (storyOnly = false): NodeId | null => {
  const cleared = new Set(profile.world.cleared)
  const open = MAP.filter(n => n.kind !== 'arena' && !cleared.has(n.id) && isNodeOpen(n.id))
  return ((storyOnly ? undefined : open.find(n => n.kind === 'town')) ?? open.find(n => !storyOnly || n.kind !== 'town'))?.id ?? null
}

/** The Goblin King is answered (the colosseum is open) and Elder Mara has not yet said where the road goes on (#201). */
export const maraPending = (): boolean => {
  const f = flagSet()
  return f.has('arenaOpen') && !f.has(MARA_TOLD_FLAG) && !profile.world.cleared.includes('woods')
}

/**
 * The knight has told the hero his choice (Mara's reward in Sunford, or the Goblin King in the Hollows) and neither is done yet:
 * the objective stays until the hero reaches Sunford or the Hollows are cleared.
 */
export const choicePending = (): boolean =>
  !!profile.tips[CAMP_NEXT_TIP] && !profile.world.cleared.includes('sunford') && !profile.world.cleared.includes('hollows')

/** What Elder Mara's Goblin King topic leaves in the save once heard (`talkCode`'s quest hint). */
export const KING_HINT = 'hint.goblinKing'
/** The Bore Mole is beaten (the hero came up into Sunford through the Undercroft) and the Goblin King lives: the Hollows are the next
 *  push (#273). */
const kingRoad = (): boolean => {
  const f = flagSet()
  // (A hero who sold the teachers never went down there, #286: he walked off the first level, and the King is next all the same.)
  return (f.has(UNDER_FLAG) || f.has(TEACHERS_SOLD)) && !f.has(KING_DONE_FLAG) && !profile.world.cleared.includes('hollows') && isNodeOpen('hollows')
}
/** …and Elder Mara has not yet told him of the King: the chip leads him to her first (#273). */
export const kingTalkPending = (): boolean => kingRoad() && !profile.world.said.includes(KING_HINT)
/** …and she has: "Defeat the Goblin King", whose tap takes him straight to the Hollows' siege (#273). */
export const kingGoalDue = (): boolean => kingRoad() && profile.world.said.includes(KING_HINT)

/** The one-time flag (in `profile.tips`) that the hero has talked to Bram, Sunford's smith. */
export const SMITH_MET_TIP = 'smithMet'
/** Sunford's smith and the NPC the step leads to. */
export const SMITH_NPC = 'sunfordSmith'
/** Nothing in Sunford pointed to the smith (#playtest-weakspots round 2 #9): until the hero has talked to Bram once, a step says
 *  "Visit Bram for better gear" (the first hour's guide: not once the Hollows are won). */
export const smithPending = (): boolean => profile.tips[SMITH_MET_TIP] !== true && !profile.world.cleared.includes('hollows')

const travelGoal = (id: 'leave' | 'travel'): Goal => {
  const next = nextNode()
  return next ? { id, place: next } : { id: 'explore' }
}

export const nextGoal = (c: GoalCtx): Goal | null => {
  if (c.quest) return { id: 'decide' }
  if (c.screen === 'zone' && c.zone) {
    const z = c.zone
    // The knight's last words and his bounty are being said (owner's batch of 2026-12-05): no step on the chip until they are.
    if (z.ended === 'victory' && z.camp === 'words') return null
    if (z.ended === 'victory') return z.camp === 'cage' ? { id: 'rescue' } : z.camp === 'lesson' ? { id: 'campLesson' } : z.teachers ? { id: 'accompany' } : choicePending() ? { id: 'choice' } : { id: 'exit' }
    if (z.ended) return null
    if (z.kind === 'arena') return { id: 'wave', n: Math.max(0, z.wave - 1), of: z.waves }
    if (z.thief) return { id: 'thief' }
    if (z.chest) return { id: 'chest' }
    if (z.dummy) return { id: 'dummy' }
    // The caged teachers come first (playtest of #261): "Talk to a trainer" waits until they are free.
    if (z.mentor && !z.prisoners) return { id: 'trainer' }
    if (z.escort) return { id: 'escort' }
    if (z.encounter) return { id: 'fight', n: z.done, of: z.total }
    // A branch's boss, met off the road: beating it is the goal while it fights.
    if (z.sideBoss) return { id: 'boss', foe: z.sideBoss }
    if (z.boss && (z.bossAwake || (z.total > 0 && z.done >= z.total - 1))) return { id: 'boss', foe: z.finaleFoe || z.boss, finale: true }
    return z.prisoners ? { id: 'clear', place: z.node, n: z.done, of: z.total, prisoners: z.prisoners } : { id: 'clear', place: z.node, n: z.done, of: z.total }
  }
  if (c.screen === 'town') {
    if (!learnedFromTrainer() && teachersIn(c.node).length) return { id: c.modal === 'trainer' ? 'learn' : 'trainer' }
    if (maraPending()) return c.node === 'sunford' ? { id: 'mara' } : { id: 'mara', place: 'sunford' }
    // #273: in Sunford with the Bore Mole beaten, Elder Mara tells of the Goblin King; then the King is the goal. Both come before
    // points to spend and the smith (owner: "I just talked to Mara after the Undercroft, but nothing is telling me to go to the
    // Goblin Hollows" with six points unspent: the character button's badge still shows them, and the stop before the King asks).
    if (c.node === 'sunford' && kingTalkPending()) return { id: 'mara' }
    if (kingGoalDue()) return { id: 'king' }
    if (profile.hero.points > 0 && !c.pointsKept) return { id: 'points', n: profile.hero.points, of: 0 }
    if (c.node === 'sunford' && smithPending()) return { id: 'smith' }
    return travelGoal('leave')
  }
  if (c.screen === 'map') return maraPending() ? { id: 'mara', place: 'sunford' } : kingGoalDue() ? { id: 'king' } : choicePending() ? { id: 'choice' } : travelGoal('travel')
  return null
}

/** The lesson a goal's pointer is (tapping the tracker brings it back). */
export const GOAL_LESSON: Partial<Record<GoalId, FeatureId | 'move'>> = {
  dummy: 'move', chest: 'move', thief: 'move', clear: 'move', boss: 'move',
  trainer: 'talk', learn: 'learn', points: 'attr', leave: 'exit', travel: 'travel', accompany: 'exit', smith: 'talk'
}

/** Is the finale of this plan's zone a boss? Its kind, else ''. */
export const bossOf = (kinds: readonly string[] | undefined): string => {
  const k = kinds?.[0]
  return k && ENEMY_BY_ID[k]?.rank === 'boss' ? k : ''
}

/** A goal as one comparable string (a change pops the tracker). */
export const goalSig = (g: Goal | null): string => (g ? `${g.id}|${g.place ?? ''}|${g.foe ?? ''}|${g.n ?? ''}|${g.of ?? ''}|${g.prisoners ?? ''}` : '')

/** Is the node a town? */
export const isTown = (id: string): boolean => NODE_BY_ID[id as NodeId]?.kind === 'town'
