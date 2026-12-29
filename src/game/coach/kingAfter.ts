import { KING_CAGE_TEACHERS } from '../sim/kingCage'
import type { Sim } from '../sim/world'

/**
 * ─── When the Goblin King's "where next?" card comes (#321) ─────────────────
 *
 * The card with the ways on (back to Mara, or into the Whispering Woods) used to wait behind the result screen; right behind the
 * King's answer it would be too early: his hall still holds the caged masters and a chest. So on the field it comes
 *   • once both freed masters have been talked to, or
 *   • where the hall holds no masters, `KING_CARD_S` calm seconds after the King's answer (and his hoard), or
 *   • at the latest as the hero steps into the exit gate or its light (`flow.ts` asks `due` there itself).
 */
export const KING_CARD_S = 10

export interface KingAfter { t: number; shown: boolean; talked: Set<string> }
export const newKingAfter = (): KingAfter => ({ t: 0, shown: false, talked: new Set() })

/** Do the King's masters still have something to say (caged, or out and not both talked to)? */
export const mastersWait = (s: KingAfter, sim: Sim): boolean =>
  sim.captives.some(p => p.cage === 'king') && !KING_CAGE_TEACHERS.every(t => s.talked.has(t.npc))

/** One step after the King's answer; true once: the card is due now. `calm`: no window, no talk, nothing still owed. */
export const stepKingAfter = (s: KingAfter, sim: Sim, dt: number, calm: boolean): boolean => {
  if (s.shown || !calm || mastersWait(s, sim)) return false
  s.t += dt
  return s.talked.size > 0 ? s.t >= 0.6 : s.t >= KING_CARD_S
}
