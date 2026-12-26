import { face, setGoal, stop, walk } from './actors'
import { despawn } from './bosses/kit'
import { CELL, isSolidAt } from './grid'
import { mulberry32 } from './rng'
import { plainStats } from './stats'
import type { Unit } from './types'
import type { Sim } from './world'

/**
 * ─── The Bandit Chief's offer (roadmap #286, from #285) ─────────────────────────────────────────────
 *
 * On the first level the Bandit Chief does not simply drop the cage's key: beaten, he makes an offer ("Wait! Don't open that cage
 * yet. We can come to an agreement."), put as the Goblin King's decision is (`data/quests.ts`, `CHIEF_QUEST`, a story quest). Until
 * it is answered the key stays on him (`chiefHolds`).
 *
 *   free   he throws the key down and runs: the first level goes on as it always did (the cage, the camp's lessons, the descent,
 *          the Undercroft, Sunford).
 *   deal   750 gold, the Syndicate's favour, and the four teachers sold. Under the black card the cage's people are gone
 *          (`sellTeachers`); the camp's cage, lessons and last words are over, the descent and the Undercroft are skipped, and none
 *          of the four teaches in Sunford again (`zones.ts`, `not: [TEACHERS_SOLD]`). The beast caller turns up in Silverbridge,
 *          where he no longer trusts the hero: his lessons wait on his test (`dialogs/silverbridge.ts`).
 *          In their place Doctor Sangrel, the Syndicate's blood doctor (otherwise met only once Oakhaven has fallen), comes in
 *          through the level's exit gate and walks down to the hero (`stepBloodTeacher`), and gives his first lesson for nothing on
 *          one card (`MentorCard.vue`), as Nettle and Sefa do.
 */
export { CHIEF_QUEST, DEAL_GOLD, TEACHERS_SOLD } from '../data/quests'

/** The blood doctor, his gift, and what he says. */
export const BLOOD_TEACHER = 'trainerBlood'
export const BLOOD_TEACHER_CLS = 'blood'
export const BLOOD_GIFT = 'sanguineFlask'
/** Said as he comes up to the hero (a bark), and as the gift is taken (his own lesson line). */
export const BLOOD_OFFER_BARK = 'dlg.bark.trainerBlood.offer.1'
export const BLOOD_GIFT_BARK = 'dlg.trainerBlood.train.1'
/** The step row of the gift taken. */
export const BLOOD_GIFT_ROW = '19b-blood'
/** Seconds after his line before his card comes up, and his walk given up after this long (he is simply there, in a puff). */
export const BLOOD_CARD_AFTER_S = 2.4
const BLOOD_WALK_MAX = 30
/** He stops this far from the hero (m). */
const BLOOD_NEAR = 2.2
const BLOOD_SPEED = 3.2
const BLOOD_SALT = 0x5a9e7b13

export type ChiefOffer = 'ask' | 'free' | 'sold'

export interface BloodWalk {
  phase: 'walk' | 'there'
  /** Seconds into the walk, then since he arrived. */
  t: number
  /** His card has been offered (and taken, or the visit left). */
  asked: boolean
}

/** The chief's offer is on the table: the key stays on him. */
export const chiefHolds = (sim: Sim): boolean => sim.camp?.offer === 'ask'
/** The teachers were sold in this visit. */
export const campSold = (sim: Sim): boolean => sim.camp?.offer === 'sold'

/** Free them: the key falls as it always did. */
export const freeTeachers = (sim: Sim): void => {
  if (sim.camp) sim.camp.offer = 'free'
}

/**
 * The deal: the cage's people are gone (the scene does this under a black card), nobody calls from the cage again, and there is no
 * key to pick up. The cage itself stays where it stood, shut and empty.
 */
export const sellTeachers = (sim: Sim): void => {
  const c = sim.camp
  if (!c) return
  c.offer = 'sold'
  for (const p of sim.captives) {
    if (!p.stay) continue
    const u = sim.get(p.unit)
    if (u && u.alive) despawn(sim, u)
  }
  sim.captives = sim.captives.filter(p => !p.stay)
  sim.cageKey = null
  // The wagon takes the cage itself (the black card says so): it is hidden, as a chest behind a shut door is, and the scene drops it
  // (`LevelProps.dropCage`). A cage stands in no one's way, so nothing else changes.
  const cage = sim.chests.find(q => q.role === 'cage')
  if (cage) cage.state = 'hidden'
}

export const bloodTeacherUnit = (sim: Sim): Unit | null => {
  for (const u of sim.units) if (u.alive && u.npc === BLOOD_TEACHER && u.rank === 'npc') return u
  return null
}

/** Is this the blood doctor who came to the first level's camp? */
export const isCampBloodTeacher = (sim: Sim, npc: string): boolean => npc === BLOOD_TEACHER && !!sim.camp?.blood && !!bloodTeacherUnit(sim)

/** Is this the blood doctor at the Sunford Plains' way in, on a later visit (`placeBloodTeacher`)? */
export const isPlainsBloodTeacher = (sim: Sim, npc: string): boolean => npc === BLOOD_TEACHER && sim.zone === 'plains' && !sim.camp?.blood && !!bloodTeacherUnit(sim)

/** How far from the way in he stands (m, nearest first), and how far from any camp. */
const POST_NEAR = [4, 5, 6, 3, 7, 8]
const POST_CAMP = 9

/**
 * On every later visit to the plains he stands by the way in (#313), so the hero can come back to him for the next lessons: the first
 * roomy spot round `start`, beside the way to the first camp rather than on it, clear of camps, people, chests and ores. Laid after a
 * saved visit is put back, not before: a save from before this has no place for him in its list. False when there is no such spot.
 */
export const placeBloodTeacher = (sim: Sim, start: { x: number; z: number }): boolean => {
  if (bloodTeacherUnit(sim)) return true
  const first = [...sim.groups].sort((a, b) => Math.hypot(a.x - start.x, a.z - start.z) - Math.hypot(b.x - start.x, b.z - start.z))[0]
  const way = first ? Math.atan2(first.z - start.z, first.x - start.x) : -Math.PI / 2
  const free = (x: number, z: number): boolean => {
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (isSolidAt(sim.grid, x + di * CELL, z + dj * CELL)) return false
    const near = (q: { x: number; z: number }, r: number): boolean => Math.hypot(q.x - x, q.z - z) < r
    return !sim.groups.some(g => near(g, POST_CAMP)) && !sim.units.some(u => u.alive && near(u, u.rank === 'hero' ? 2 : u.team === 1 ? POST_CAMP : 3)) &&
      !sim.chests.some(q => near(q, 2.5)) && !sim.ores.some(q => near(q, 2.5))
  }
  for (const r of POST_NEAR) {
    for (const off of [3, 4, 2, 5, 6, 7, 8]) {
      for (const s of [1, -1]) {
        const a = way + s * off * (Math.PI / 8)
        const x = start.x + Math.cos(a) * r
        const z = start.z + Math.sin(a) * r
        if (!free(x, z)) continue
        sim.withStream(mulberry32((sim.seed ^ BLOOD_SALT) >>> 0), () => {
          const u = sim.addUnit({
            kind: BLOOD_TEACHER, team: 0, rank: 'npc', level: 1, x, z, r: 0.45, h: 1.45,
            s: plainStats({ hp: 1000, dmg: 0, speed: BLOOD_SPEED }), facing: Math.atan2(start.x - x, start.z - z), npc: BLOOD_TEACHER
          })
          u.x = u.px = x
          u.z = u.pz = z
        })
        return true
      }
    }
  }
  return false
}

/** He steps in at the level's exit gate (else where Nettle came in) and starts down towards the hero. */
export const sendBloodTeacher = (sim: Sim): boolean => {
  const c = sim.camp
  const h = sim.hero?.unit
  if (!c || !h || c.blood || bloodTeacherUnit(sim)) return false
  const g = sim.exitGate
  const x = g ? g.x : c.ex
  const z = g ? g.z : c.ez
  let u: Unit | null = null
  sim.withStream(mulberry32((sim.seed ^ BLOOD_SALT) >>> 0), () => {
    u = sim.addUnit({
      kind: BLOOD_TEACHER, team: 0, rank: 'npc', level: 1, x, z, r: 0.45, h: 1.45,
      s: plainStats({ hp: 1000, dmg: 0, speed: BLOOD_SPEED }), facing: Math.atan2(h.x - x, h.z - z), npc: BLOOD_TEACHER
    })
  })
  const m = u as Unit | null
  if (!m) return false
  m.x = m.px = x
  m.z = m.pz = z
  setGoal(sim, m, h.x, h.z)
  c.blood = { phase: 'walk', t: 0, asked: false }
  return true
}

/** Every step: he walks down to the hero, says his offer, and waits by him. True the step he arrives. */
export const stepBloodTeacher = (sim: Sim, dt: number): boolean => {
  const b = sim.camp?.blood
  const u = b ? bloodTeacherUnit(sim) : null
  const h = sim.hero?.unit
  if (!b || !u || !h) return false
  b.t += dt
  if (b.phase === 'walk') {
    const d = Math.hypot(h.x - u.x, h.z - u.z)
    if (d > BLOOD_NEAR && b.t < BLOOD_WALK_MAX) {
      // The hero moves: the way is found again now and then.
      if (!u.hasGoal || (b.t % 1) < dt) setGoal(sim, u, h.x, h.z)
      u.anim = walk(sim, u, dt) ? 'walk' : 'idle'
      return false
    }
    if (d > BLOOD_NEAR) {
      // Held up too long: he is simply there, a step in front of the hero.
      const a = Math.atan2(u.x - h.x, u.z - h.z)
      u.x = u.px = h.x + Math.sin(a) * BLOOD_NEAR
      u.z = u.pz = h.z + Math.cos(a) * BLOOD_NEAR
      sim.emit({ t: 'fx', id: 'blink', x: u.x, z: u.z, unit: 0, color: '#ff4a6a' })
    }
    stop(u)
    b.phase = 'there'
    b.t = 0
    u.anim = 'idle'
    face(u, h.x, h.z)
    sim.emit({ t: 'bark', unit: u.id, key: BLOOD_OFFER_BARK })
    return true
  }
  u.anim = 'idle'
  face(u, h.x, h.z)
  return false
}
