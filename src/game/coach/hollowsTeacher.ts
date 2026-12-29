import { CELL, isSolidAt } from '../sim/grid'
import { mulberry32 } from '../sim/rng'
import { plainStats } from '../sim/stats'
import type { Unit } from '../sim/types'
import type { Sim } from '../sim/world'
import { weaponyUnit } from './weapony'

/**
 * ─── The Windrunner's master at the Goblin Hollows' way in (owner, 2026-12-14) ───
 *
 * Players lost in the Hollows with skill slots empty: they had walked past Sunford's teachers. So Sefa Galewing, Silverbridge's
 * Windrunner master, stands in the entrance hall a few steps past Weapony Landfill, on the other side of the way, and the hero
 * walks past both before the first camp. She is herself (her town id, look and name), as the Goblin King's caged masters are
 * (`sim/kingCage.ts`): out here she opens no small talk (her Silverbridge lines would not fit the cave, `flow.talkTo`). Talked to,
 * she gives her first lesson, Gale Arrow, for nothing on one card (`MentorCard.vue`), whatever it asks; from then on she opens
 * her lesson window, and her class counts as found (`foundWindrunner`: she teaches in Silverbridge without her test).
 */
export const HOLLOWS_TEACHER = 'sbMasterWindrunner'
export const HOLLOWS_TEACHER_CLS = 'windrunner'
/** Her gift. */
export const HOLLOWS_GIFT = 'galeArrow'
/** What she says as it is taken (her own lesson line). */
export const HOLLOWS_GIFT_BARK = 'dlg.sbMasterWindrunner.train.1'
/** The step row of a gift taken. */
export const HOLLOWS_GIFT_ROW = 'hollows-windrunner'
const SALT = 0x5efa9a1e

export const hollowsTeacherUnit = (sim: Sim): Unit | null => {
  // (At home in Silverbridge she stands under the same id: there she has her talk and her test, and gives nothing away.)
  if (sim.mode === 'town') return null
  for (const u of sim.units) if (u.alive && u.npc === HOLLOWS_TEACHER && u.rank === 'npc') return u
  return null
}

/** Is this the master standing at the Hollows' way in (not a captive, not a townsperson)? */
export const isHollowsTeacher = (sim: Sim, npc: string): boolean => npc === HOLLOWS_TEACHER && !!hollowsTeacherUnit(sim) && !sim.captives.some(p => p.npc === npc)

const roomy = (sim: Sim, x: number, z: number): boolean => {
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (isSolidAt(sim.grid, x + di * CELL, z + dj * CELL)) return false
  return true
}

/** How far past the trader she stands (m), and how much farther the search may go. */
const PAST = 4.5
const REACH = 7.5
/** Off the way (north), in eighths of a half-turn: a little to the side first, on the side Weapony is not. */
const OFF = [1.1, 1.5, 0.8, 2, 2.5, 3]

/**
 * Stand her past the trader, beside the way in (north of the start), on the other side of it: the first roomy spot on rings round
 * the hero's start from a few steps past Weapony, clear of every person and every ore. False when there is no such spot.
 */
export const placeHollowsTeacher = (sim: Sim): boolean => {
  if (hollowsTeacherUnit(sim)) return true
  const h = sim.hero.unit
  const w = weaponyUnit(sim)
  const from = (w ? Math.hypot(w.x - h.x, w.z - h.z) : 4) + PAST
  const side = w && w.x > h.x ? -1 : 1
  let at: { x: number; z: number } | null = null
  outer: for (const s of [side, -side]) {
    for (let r = from; r <= from + REACH; r += 1.5) {
      for (const off of OFF) {
        const a = -Math.PI / 2 + s * off * (Math.PI / 8)
        const x = h.x + Math.cos(a) * r
        const z = h.z + Math.sin(a) * r
        if (!roomy(sim, x, z)) continue
        if (sim.units.some(u => u.alive && u !== h && Math.hypot(u.x - x, u.z - z) < 3.5)) continue
        if (sim.ores.some(o => Math.hypot(o.x - x, o.z - z) < 3)) continue
        at = { x, z }
        break outer
      }
    }
  }
  if (!at) return false
  let u!: Unit
  sim.withStream(mulberry32((sim.seed ^ SALT) >>> 0), () => {
    u = sim.addUnit({
      kind: HOLLOWS_TEACHER, team: 0, rank: 'npc', level: 1, x: at!.x, z: at!.z, r: 0.45, h: 1.45,
      s: plainStats({ hp: 1000, dmg: 0, speed: 3 }), facing: Math.atan2(h.x - at!.x, h.z - at!.z), npc: HOLLOWS_TEACHER
    })
  })
  u.x = u.px = at.x
  u.z = u.pz = at.z
  return true
}
