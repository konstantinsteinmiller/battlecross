import { ALT_BOAT } from '../data/altTutorial'
import type { Sim } from './world'

/**
 * ─── The boat on the first level's river (owner, 2026-12-15) ─────────────────────────────────────────────────────────────────────
 *
 * The river was a still band. Now a small rowing boat, loaded with a crate and a sack, comes drifting down it from the east once the
 * hero has walked on west past the first chest, and breaks up against the bridge; what was aboard washes up on the bank beside the
 * bridge's south end, east of it (a purse of `ALT_BOAT.gold` coins and a health potion: `corridor.ts` picks it up once the boat has
 * broken, `PursePlan.wreck`).
 *
 * It keeps pace with the hero, so a player sees it come and break: at `ALT_BOAT.speed` near him, slower when it has drifted further
 * ahead (west) of him than `ALT_BOAT.ahead`, quicker when it is further behind (east) than `ALT_BOAT.behind`. Plain state, saved with
 * the visit (`snapshot.ts`).
 */

export interface BoatPlan {
  /** Where it comes in from (m, east, on the river's middle line) and where its bow meets the bridge (m). */
  x0: number
  z: number
  x1: number
}

export interface BoatState extends BoatPlan {
  /** `wait`: not yet seen; `drift`: on its way down; `wreck`: broken on the bridge. */
  phase: 'wait' | 'drift' | 'wreck'
  /** Its middle (m). */
  x: number
}

export const boatOf = (plan: BoatPlan | undefined): BoatState | null => (plan ? { ...plan, phase: 'wait', x: plan.x0 } : null)

/** Every step. */
export const stepBoat = (sim: Sim, dt: number): void => {
  const b = sim.boat
  if (!b || b.phase === 'wreck') return
  const h = sim.hero?.unit
  if (b.phase === 'wait') {
    if (!h?.alive || h.x > ALT_BOAT.wakeX) return
    b.phase = 'drift'
    // Just out of the picture upstream of him (no further than where it was laid to come in).
    b.x = Math.min(b.x0, h.x + ALT_BOAT.start)
    sim.emit({ t: 'boat', id: 'drift', x: b.x, z: b.z })
    return
  }
  const ahead = h ? h.x - b.x : 0
  const v = ahead > ALT_BOAT.ahead ? ALT_BOAT.slow : ahead < -ALT_BOAT.behind ? ALT_BOAT.fast : ALT_BOAT.speed
  b.x = Math.max(b.x1, b.x - v * dt)
  if (b.x <= b.x1) {
    b.phase = 'wreck'
    sim.emit({ t: 'boat', id: 'wreck', x: b.x1 - ALT_BOAT.half, z: b.z })
  }
}

/** Has it broken on the bridge (its supplies on the bank)? */
export const boatWrecked = (sim: Sim): boolean => sim.boat?.phase === 'wreck'
