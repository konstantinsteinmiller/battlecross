import { holdPressure, releasePressure } from './pressure'
import { outmatchMul } from './spawn'
import type { Unit } from './types'
import type { Sim } from './world'

/**
 * ─── The Goblin Hollows' three soft minutes (owner, 2026-12-14) ──────────────
 *
 * Players struggled in the Hollows and lost too much health. The Hollows stay a fight (owner: "the goblin hollows should not
 * become a cakewalk"): nothing is eased for a hero who holds his own. Once he has lost more than 30 % of his full health
 * (`below`: his health under 70 %), for three minutes of the sim's clock (a paused game, a talk or a window does not run it)
 * or until the visit is over, whichever comes first:
 *
 *   - every enemy blow lands 30 % lighter (`dmg`: 70 % of it), bosses and damage over time included;
 *   - nothing that makes foes harder is in force: the adaptive pressure (#124) is held at nought (what the session carried in is
 *     taken off the foes' health and blows, and nothing is judged), the hard fights' damage ramps (#157) do not run, the damage
 *     floors (#233) are off, no foe goes into a frenzy, and a foe above the hero's level loses its out-levelled bonus.
 *
 * What eases a visit anyway (the kit's ease, the bosses' ease before the King's first fall) stays as it is. When the time is up
 * everything is back as it was: the pressure the session carried in is put back on the foes still standing and judged again
 * from there. Once a visit; only the campaign's Goblin Hollows arm it (`ZoneMode`), every visit; nothing is saved.
 */
export const HOLLOWS_GRACE = { seconds: 180, dmg: 0.7, below: 0.7 } as const

export interface GraceState {
  /** Time left (s) once it has begun; 0 before that and when it is over (every reader asks `left > 0`). */
  left: number
  /** How long it lasts once begun (s). */
  seconds: number
  /** The share of an enemy blow that lands while it lasts. */
  dmg: number
  /** The share of his full health the hero must fall under for it to begin. */
  below: number
  /** It has begun (it begins once a visit). */
  running: boolean
  /** The adaptive pressure held back while it lasts (put back at its end). */
  held: number
}

/** Arm it for this visit: nothing changes until the hero has lost enough health. */
export const armGrace = (sim: Sim, o: { seconds: number; dmg: number; below: number } = HOLLOWS_GRACE): void => {
  sim.grace = { left: 0, seconds: o.seconds, dmg: o.dmg, below: o.below, running: false, held: 0 }
}

export const graceOn = (sim: Sim): boolean => !!sim.grace && sim.grace.left > 0

/** The adaptive pressure this visit stands at, the held part counted in (what the session carries on). */
export const graceBonus = (sim: Sim): number => (graceOn(sim) ? sim.grace!.held : sim.pressure?.bonus ?? 0)

/** What an enemy's blow is scaled by while it lasts: 30 % lighter, and its out-levelled bonus taken off. */
export const graceHitMul = (sim: Sim, src: Unit): number =>
  graceOn(sim) ? sim.grace!.dmg / outmatchMul(src.level, sim.hero?.level) : 1

export const stepGrace = (sim: Sim, dt: number): void => {
  const g = sim.grace
  if (!g || sim.ended) return
  if (!g.running) {
    const h = sim.hero?.unit
    if (!h || !h.alive || h.hp >= h.s.maxHp * g.below) return
    g.running = true
    g.left = g.seconds
    g.held = holdPressure(sim)
    sim.emit({ t: 'grace', id: 'begin' })
    return
  }
  if (g.left <= 0) return
  g.left = Math.max(0, g.left - dt)
  if (g.left > 0) return
  releasePressure(sim, g.held)
  g.held = 0
  sim.emit({ t: 'grace', id: 'end' })
}
