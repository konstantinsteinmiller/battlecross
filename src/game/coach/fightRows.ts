import type { Sim } from '../sim/world'
import type { ZonePlan } from '../sim/zoneGen'

/**
 * The first level's middle, measured (#Event-Analysis round 4, C). In the 0.14.2 fit tests the three fights after the trapdoor lost
 * 13 %, 21 % and 18 % of the players who reached them, with almost nobody dying, and the rows could not say whether they left in a
 * fight or on the walk between two. These unnumbered rows split each stretch (`docs/poki-play-stats.md`):
 *
 * - `fight-<pack>`: the pack woke (the player saw the fight begin);
 * - `long-<pack>`: it was still going `LONG_FIGHT_S` of play after it woke;
 * - `walk-<next pack>`: after a middle pack fell, the hero set off from where he stood, `WALK_ROW_M` on;
 * - `idle10-<last pack beaten>`: `IDLE_ROW_S` with no input and no fight in the middle of the level (between the raiders and the
 *   Chief), nothing open: a player who has put the game down.
 *
 * `<pack>` is the pack's beat word (`pack1`, `raiders`, `wolves`, `key`, `chief`), as in the numbered rows.
 */

/** Seconds of play (the sim's own clock: not while a lesson or a window holds it) after a pack woke that make a long fight. */
export const LONG_FIGHT_S = 20
/** Metres from where the hero stood as a middle pack fell that count as setting off for the next. */
export const WALK_ROW_M = 6
/** Real seconds with no input and no fight that count as a player who has stopped playing. */
export const IDLE_ROW_S = 10

/** The packs of the middle of the level, and the one each leads on to. */
const NEXT: Readonly<Record<string, string>> = { pack1: 'shaman', shaman: 'raiders', raiders: 'wolves', wolves: 'key', key: 'chief' }

/** A first-level pack by what it is (the first room's goblins, the shaman in the grass, the raiders, the wolves, the key's four, the
 *  Chief): its beat word, '' for none. */
export const packBeatOf = (plan: ZonePlan, groupId: number): string => {
  const p = plan.packs[groupId]
  if (!p) return ''
  return p.finale ? 'chief' : p.shaman ? 'shaman' : p.rush || (groupId === 0 && !p.ambush) ? 'pack1' : p.ambush ? 'raiders' : plan.gate?.pack === groupId ? 'key' : p.kinds.some(k => k.startsWith('wolf')) ? 'wolves' : ''
}

export interface FightRows {
  /** Group id → sim time it woke. */
  woke: Map<number, number>
  /** Groups whose long row went out. */
  long: Set<number>
  /** Groups whose fall has been seen. */
  fell: Set<number>
  /** The walk being watched for: the next pack's word and where the hero stood as the last one fell. */
  walk: { next: string; x: number; z: number } | null
  /** The last middle pack beaten ('' before the raiders fell; the Chief down: the middle is over). */
  last: string
  /** Real seconds without input and without a fight (-1: its row went out, waiting for the next input). */
  idle: number
}

export const newFightRows = (): FightRows => ({ woke: new Map(), long: new Set(), fell: new Set(), walk: null, last: '', idle: 0 })

/**
 * One frame: the rows now due, in order. `acted`: the player gave any input this frame. `held`: a window, a talk or a lesson is up
 * (it neither counts as idle nor as play: the idle count starts again).
 */
export const stepFightRows = (st: FightRows, sim: Sim, plan: ZonePlan, dt: number, acted: boolean, held: boolean): string[] => {
  const out: string[] = []
  const h = sim.hero.unit
  for (const g of sim.groups) {
    if (!g.awake && !g.cleared) continue
    const b = packBeatOf(plan, g.id)
    if (!b) continue
    if (!st.woke.has(g.id)) { st.woke.set(g.id, sim.time); out.push(`fight-${b}`) }
    if (!g.cleared && h.alive && !st.long.has(g.id) && sim.time - st.woke.get(g.id)! >= LONG_FIGHT_S) { st.long.add(g.id); out.push(`long-${b}`) }
    if (g.cleared && !st.fell.has(g.id)) {
      st.fell.add(g.id)
      if (b === 'chief') { st.last = ''; st.walk = null } else if (NEXT[b]) { st.last = b; st.walk = { next: NEXT[b]!, x: h.x, z: h.z } }
    }
  }
  if (st.walk && Math.hypot(h.x - st.walk.x, h.z - st.walk.z) >= WALK_ROW_M) { out.push(`walk-${st.walk.next}`); st.walk = null }
  // The idle count: only in the middle, only with nobody fighting the hero and nothing open.
  if (acted) st.idle = 0
  else if (held || !st.last || sim.ended || !h.alive || sim.units.some(u => u.alive && u.team === 1 && u.awake && u.rank !== 'npc')) { if (st.idle > 0) st.idle = 0 } else if (st.idle >= 0) {
    st.idle += dt
    if (st.idle >= IDLE_ROW_S) { out.push(`idle10-${st.last}`); st.idle = -1 }
  }
  return out
}
