import { CLASSES, skillsOf, type ClassId, type SkillDef } from '../data/skills'
import { CAMP_GIFT_TIP, learnBlock, learnSkill, profile, saveProfile, skillCost } from '../state/profile'
import { CAMP_LEAVE, CAMP_LESSONS, CAMP_NUDGE, campPending } from '../sim/camp'
import type { Sim } from '../sim/world'
import type { Unit } from '../sim/types'

/**
 * ─── The camp's free lesson is the last step of the first visit (#180) ───────
 *
 * With the three teachers out of their cage, the goal is to learn the skill
 * they give away (the first lesson bought in the camp is free, `profile.ts`'s
 * `CAMP_GIFT_TIP`); only then does the Leave button come, or once a teacher's
 * lesson window has been seen and closed without it (#268: a playtester talked to
 * the teachers, learned nothing, and was left with no way out in sight; the
 * lesson stays free while he is in the camp). Never a trap: where
 * none of the three could teach this hero anything (the free lesson would have
 * nothing to give), the step is skipped.
 */

/** Could a rescued teacher teach this hero a skill now (gold aside: the first lesson is free)? */
export const campHasLesson = (): boolean =>
  CAMP_LESSONS.some(t => skillsOf(t.cls).some(s => { const b = learnBlock(s.id); return b === '' || b === 'gold' }))

/** One card per rescued teacher (#181): the first skill of their school this hero can take now; a school he already has the first skill
 *  of still shows it, marked (`can` false), so the three styles are all seen. */
export interface CampCard { cls: ClassId; skill: SkillDef; color: string; can: boolean; npc: string }
export const campCards = (): CampCard[] => {
  const out: CampCard[] = []
  for (const tch of CAMP_LESSONS) {
    const list = skillsOf(tch.cls)
    const open = list.find(q => { const b = learnBlock(q.id); return b === '' || b === 'gold' })
    const s = open ?? list[0]
    if (s) out.push({ cls: tch.cls, skill: s, color: CLASSES[tch.cls].color, can: !!open, npc: tch.npc })
  }
  return out
}

/** What the cards' lessons cost together (owner's batch of 2026-12-05: the hero has the coins for all three when they come up). */
export const campCardsCost = (): number => {
  const costs = campCards().filter(c => c.can).map(c => skillCost(c.skill.id))
  const sum = costs.reduce((n, c) => n + c, 0)
  // The first lesson is on the teachers (the knight says so): the worst case is the cheapest taken free, the other two paid.
  return profile.tips[CAMP_GIFT_TIP] || !costs.length ? sum : sum - Math.min(...costs)
}

/**
 * Learn a card's lesson straight from the cards (owner's batch of 2026-12-05: no walk to the teacher). The first one learned there is
 * the camp's lesson taken: the knight's last words and the bounty follow.
 */
export const learnFromCard = (id: string): boolean => {
  if (!learnSkill(id)) return false
  profile.tips[CAMP_GIFT_TIP] = true
  saveProfile()
  return true
}

/** The teachers are out and the free lesson is not taken yet. */
export const campLessonPending = (sim: Sim): boolean =>
  !!sim.camp && sim.camp.offer !== 'sold' && !campPending(sim) && !profile.tips[CAMP_GIFT_TIP] && !sim.camp.lessonSeen && campHasLesson()

/**
 * ─── The knight's nudge to the free lesson, and his word to go (#257) ────────
 *
 * Once his thanks has been said to its end, while the free lesson waits, the knight says "learn the free skill from any of us"
 * after 5 seconds in which nobody speaks, then again every 10 to 13 such seconds. It stops for good once the hero has opened a
 * teacher's lesson window (or learned the skill). After the skill is learned (and his last words and the bounty are said) he says
 * "let's leave this place", once. The clock is the sim's: a pause or an open window stops it.
 */
export const CAMP_NUDGE_FIRST = 5
/** Silent seconds between two nudges: a different wait of 10 to 13 s each time, a fixed hash of the count (a visit replays the same). */
export const campNudgePeriod = (made: number): number => 10 + (((made * 2654435761) >>> 0) % 3001) / 1000
/** Silent seconds before "let's leave", so it never cuts the line before it. */
export const CAMP_LEAVE_GAP = 1.2

export interface CampNudge {
  /** The knight's thanks has been said (the nudge waits for it). */
  thanked: boolean
  /** The free lesson was seen waiting after the thanks: a lesson taken later is one taken in this visit. */
  armed: boolean
  /** The hero opened a teacher's lesson window: no more nudges. */
  stopped: boolean
  /** Silent seconds counted toward the next line, and the nudges made. */
  t: number
  n: number
  /** "Let's leave" has been said. */
  left: boolean
}

export const newCampNudge = (): CampNudge => ({ thanked: false, armed: false, stopped: false, t: 0, n: 0, left: false })

/**
 * One step: the line the knight says now, or null. `pending`: the free lesson waits (`campLessonPending`); `learned`: the camp's
 * free lesson is taken; `learnUi`: a camp teacher's lesson window is open; `quiet`: no bubble, conversation or window is up;
 * `goOn`: the lines that follow the lesson (his last words, the bounty) are said; `able`: the knight and the hero stand, the visit is not being left.
 */
export const stepCampNudge = (
  s: CampNudge, dt: number,
  o: { pending: boolean; learned: boolean; learnUi: boolean; quiet: boolean; goOn: boolean; able: boolean }
): string | null => {
  if (o.learnUi) s.stopped = true
  if (!o.able) return null
  if (o.pending) {
    if (!s.thanked || s.stopped) return null
    s.armed = true
    if (o.quiet) s.t += dt
    if (s.t < (s.n === 0 ? CAMP_NUDGE_FIRST : campNudgePeriod(s.n))) return null
    s.t = 0
    s.n++
    return CAMP_NUDGE
  }
  if (!s.armed || s.left || !o.learned) return null
  if (!o.goOn || !o.quiet) { s.t = 0; return null }
  s.t += dt
  if (s.t < CAMP_LEAVE_GAP) return null
  s.left = true
  return CAMP_LEAVE
}

/** The rescued teacher nearest to a point (null: none stands out yet). */
export const nearestTeacher = (sim: Sim, x: number, z: number): Unit | null => {
  let best: Unit | null = null
  let bd = 1e9
  for (const p of sim.captives) {
    if (!p.stay) continue
    const u = sim.get(p.unit)
    if (!u?.alive) continue
    const d = Math.hypot(u.x - x, u.z - z)
    if (d < bd) { bd = d; best = u }
  }
  return best
}
