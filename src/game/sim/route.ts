import type { Unit } from './types'
import { SIDE_GROUP, type BranchState, type Sim } from './world'
import { rideStation } from './hollowsRide'

/**
 * ─── The zone as a graph, for whoever guides the player (roadmap #70) ────────
 *
 * A zone is a main road from the start to the finale with ways off it: loops
 * that rejoin the road further on, and dead ends where a branch boss guards a
 * gold chest. The road is the short way and the only one that counts: the
 * HUD's "n/m" is the main chain's packs (`sim.groups`), every one of them on
 * the shortest route to the finale. Branches are optional and counted apart,
 * as the zone's mastery (bosses beaten, chests opened).
 */

export type ObjectiveKind = 'pack' | 'boss' | 'chest' | 'exit' | 'none'

export interface Objective {
  kind: ObjectiveKind
  x: number
  z: number
  /** The pack to clear (`pack`, `boss`). */
  group?: number
  /** The chest to open (`chest`). */
  chest?: number
  /** The way to the pack runs through the Hollows' cart: this is where it waits (`hollowsRide.ts`). */
  cart?: boolean
}

const NONE: Objective = { kind: 'none', x: 0, z: 0 }

/**
 * The next step on the main road: the first pack still standing (the finale's
 * boss last), then, once the zone is won, its chest, then the way out (Leave).
 * Branches never are the objective: they are offers (`openBranches`).
 */
export const nextObjective = (sim: Sim, hero: Unit = sim.hero.unit): Objective => {
  if (sim.mode !== 'zone' || sim.ended === 'defeat') return NONE
  if (sim.ended === 'victory') {
    const c = sim.chests.find(x => x.role === 'finale')
    if (c && c.state === 'closed') return { kind: 'chest', x: c.x, z: c.z, chest: c.id }
    return sim.leaving ? NONE : { kind: 'exit', x: hero.x, z: hero.z }
  }
  const g = sim.groups.find(x => !x.cleared)
  if (!g) return NONE
  // The Hollows (owner): the way leads camp by camp, the mini-bosses in the side pockets included, and to the King only once every
  // other boss is down, so the hero levels up on the way. Swept from the way in toward the King: always the camp left standing that
  // lies furthest from his hall.
  const sweep = hollowsSweep(sim)
  if (sweep) return sweep
  // The Hollows' King is reached by the cart up the tunnel: while it waits and the hero has not passed it, the way leads to the cart.
  const cart = g.finale ? rideStation(sim) : null
  // (#playtest-weakspots round 2 #7: a hero a few metres past the cart was sent up the rails on foot, the cart behind him. The way
  // goes back to it unless he is already more than half way up.)
  if (cart && Math.hypot(hero.x - g.x, hero.z - g.z) > Math.hypot(cart.x - g.x, cart.z - g.z) * 0.5) return { kind: 'boss', x: cart.x, z: cart.z, group: g.id, cart: true }
  return { kind: g.finale && g.boss ? 'boss' : 'pack', x: g.x, z: g.z, group: g.id }
}

/** The Hollows' next camp of the sweep (`nextObjective`): main camps and side-pocket bosses still standing; null once only the King is left. */
export const hollowsSweep = (sim: Sim): Objective | null => {
  // The Hollows proper: its cart runs up to the King (not the siege, the party or the Undercroft, which share the place's name).
  if (sim.zone !== 'hollows' || !sim.ride) return null
  const fin = sim.groups.find(x => x.finale)
  if (!fin) return null
  let best: { x: number; z: number; id: number; side: boolean } | null = null
  let bd = -1
  const consider = (q: { x: number; z: number; id: number; cleared: boolean }, side: boolean): void => {
    if (q.cleared) return
    const d = Math.hypot(q.x - fin.x, q.z - fin.z)
    if (d > bd) { bd = d; best = { x: q.x, z: q.z, id: q.id, side } }
  }
  for (const q of sim.groups) if (!q.finale) consider(q, false)
  for (const b of sim.branches) {
    if (b.kind !== 'boss') continue
    const q = sim.sideGroups[b.group - SIDE_GROUP]
    if (q?.boss) consider(q, true)
  }
  const to = best as { x: number; z: number; id: number; side: boolean } | null
  if (!to) return null
  return { kind: to.side ? 'boss' : 'pack', x: to.x, z: to.z, group: to.id }
}

export interface BranchOffer {
  branch: BranchState
  /** Its signpost (or, without one, its clearing). */
  x: number
  z: number
  /** Metres from the hero to the signpost. */
  d: number
  /** Its pack still stands / its chest is still shut. */
  guarded: boolean
  chestShut: boolean
}

/** Is a branch still worth the walk: its pack standing or its chest shut? */
export const branchOpen = (sim: Sim, b: BranchState): { guarded: boolean; chestShut: boolean } => {
  const g = sim.sideGroups[b.group - SIDE_GROUP]
  const c = b.chest >= 0 ? sim.chests.find(x => x.id === b.chest) : undefined
  return { guarded: !!g && !g.cleared, chestShut: !!c && c.state !== 'open' }
}

/** The branches still worth the walk, nearest signpost first. */
export const openBranches = (sim: Sim, hero: Unit = sim.hero.unit): BranchOffer[] => {
  const out: BranchOffer[] = []
  for (const b of sim.branches) {
    const st = branchOpen(sim, b)
    if (!st.guarded && !st.chestShut) continue
    const x = b.fork?.x ?? b.x
    const z = b.fork?.z ?? b.z
    out.push({ branch: b, x, z, d: Math.hypot(x - hero.x, z - hero.z), ...st })
  }
  return out.sort((p, q) => p.d - q.d)
}

export interface Mastery {
  /** Bosses beaten (the finale's leader and every branch boss) of those the visit held. */
  bosses: number
  bossesTotal: number
  chests: number
  chestsTotal: number
}

/** How much of the zone this visit has mastered (the result screen, the save). */
export const zoneMastery = (sim: Sim): Mastery => {
  const fin = sim.groups.find(g => g.finale)
  let bosses = fin?.cleared ? 1 : 0
  let bossesTotal = fin ? 1 : 0
  for (const g of sim.sideGroups) {
    if (!g.boss) continue
    bossesTotal++
    if (g.cleared) bosses++
  }
  let chests = 0
  for (const c of sim.chests) if (c.state === 'open') chests++
  return { bosses, bossesTotal, chests, chestsTotal: sim.chests.length }
}
