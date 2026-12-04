import { reactive } from 'vue'
import { CELL, isSolidAt } from '../sim/grid'
import { mulberry32 } from '../sim/rng'
import { plainStats } from '../sim/stats'
import type { Sim } from '../sim/world'
import type { Unit } from '../sim/types'
import { ITEM_BY_ID } from '../data/items'
import { WEAPONY_NPC } from '../data/weapony'

/**
 * ─── Weapony Landfill in the Goblin Hollows (#256) ───────────────────────────
 *
 * The weapon trader stands a few steps in from where a visit to the Hollows begins, beside the way, facing the hero as he
 * arrives. He is a scene piece like the woods' folk (`woodsFolk.ts`): an `npc` unit nothing can aim at, found again by his NPC
 * id, so a saved visit that restored him needs no state of its own. His talk is a greeting, the trade and goodbye; his shop is
 * `data/weapony.ts`. Once the hero has bought something from him and his window and talk are closed, the portrait's lightbox
 * (the bag lesson's, #221) comes up after `WEAPONY_HINT_AFTER_S`: put on what you bought, the bag opens here.
 */

const SALT = 0x5ea9017d
/** Seconds after his window and talk are closed before the lightbox comes up. */
export const WEAPONY_HINT_AFTER_S = 2
/** How long the lightbox stays (or until the bag is opened). */
export const WEAPONY_HINT_FOR_S = 9

/** What was bought from him and not yet pointed out (the last piece). */
export const weapony = reactive({ bought: '', wait: 0 })

/** The shop's hook: a piece was bought from Weapony. */
export const weaponyBought = (id: string): void => { weapony.bought = id; weapony.wait = 0 }

/** His unit, once he is in the scene. */
export const weaponyUnit = (sim: Sim): Unit | null => {
  for (const u of sim.units) if (u.alive && u.npc === WEAPONY_NPC) return u
  return null
}

/** A cell he may stand on: open, and open all round it. */
const roomy = (sim: Sim, x: number, z: number): boolean => {
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (isSolidAt(sim.grid, x + di * CELL, z + dj * CELL)) return false
  return true
}

/**
 * Stand him near the entrance: the first roomy spot on rings round the hero's start, from a few steps out, beside the way in
 * (ahead, north) rather than on it, where the trail's chevrons run: 45° off it first, then further round, straight ahead last.
 * Clear of every other person and every ore. False when there is no such spot.
 */
const SIDE_STEPS = [2, -2, 3, -3, 1, -1, 4, -4, 5, -5, 6, -6, 7, -7, 8, 0]
export const placeWeapony = (sim: Sim): boolean => {
  if (weaponyUnit(sim)) return true
  const h = sim.hero.unit
  const jitter = mulberry32((sim.seed ^ SALT) >>> 0)() * 0.6
  let at: { x: number; z: number } | null = null
  outer: for (let r = 4; r <= 10; r += 1.5) {
    for (const step of SIDE_STEPS) {
      const a = -Math.PI / 2 + jitter + step * (Math.PI / 8)
      const x = h.x + Math.cos(a) * r
      const z = h.z + Math.sin(a) * r
      if (!roomy(sim, x, z)) continue
      if (sim.units.some(u => u.alive && u !== h && Math.hypot(u.x - x, u.z - z) < 3)) continue
      if (sim.ores.some(o => Math.hypot(o.x - x, o.z - z) < 3)) continue
      at = { x, z }
      break outer
    }
  }
  if (!at) return false
  let u!: Unit
  sim.withStream(mulberry32((sim.seed ^ SALT ^ 0x77) >>> 0), () => {
    u = sim.addUnit({
      kind: WEAPONY_NPC, team: 0, rank: 'npc', level: 1, x: at!.x, z: at!.z, r: 0.5, h: 1.5,
      s: plainStats({ hp: 1000, dmg: 0, speed: 3 }), facing: Math.atan2(h.x - at!.x, h.z - at!.z), npc: WEAPONY_NPC
    })
  })
  u.x = u.px = at.x
  u.z = u.pz = at.z
  return true
}

/** The lightbox's words for a piece: put it on now, or the level it fits from. */
export const weaponyHint = (id: string, _level: number): { key: string; args: Record<string, string | number> } | null => {
  const it = ITEM_BY_ID[id]
  if (!it) return null
  // Every piece the hero owns can be worn (#98): no "fits from level N" (#playtest-weakspots round 2 #9: it said so at level 5 of a
  // piece he could wear and had put on).
  return { key: 'hud.equipHint', args: {} }
}

/**
 * Each frame of a Hollows visit: count the quiet seconds once a piece was bought and every window and talk is closed; then
 * the hint is due (returned once, and the purchase is forgotten).
 */
export const stepWeaponyHint = (dt: number, busy: boolean): string => {
  if (!weapony.bought) return ''
  if (busy) { weapony.wait = 0; return '' }
  weapony.wait += dt
  if (weapony.wait < WEAPONY_HINT_AFTER_S) return ''
  const id = weapony.bought
  weapony.bought = ''
  weapony.wait = 0
  return id
}
