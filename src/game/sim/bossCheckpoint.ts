import { CELL, findPath, isSolidAt, nearestOpen } from './grid'
import { despawn } from './bosses/kit'
import { settleRide } from './hollowsRide'
import type { Sim } from './world'

/**
 * ─── The boss's door (#playtest-weakspots #2) ─────────────────────────────────
 *
 * A hero who reached a zone's final boss and fell there may try the boss again instead of the whole zone ("Try Boss again" on
 * the result window). The visit is built as it was (the same seed), and then:
 *   · every pack of the main road but the finale's is gone (beaten: no body, no loot, no XP paid twice), and the count reads so;
 *   · the Hollows' cart has made its run (the hero stands where he climbs out, a short walk below the King's hall);
 *   · elsewhere the hero stands on the road a few steps short of the boss's clearing, on the side he came from.
 * The potion belt is full because the visit is new. Side packs, branch bosses, chests and the rest are left as built.
 */

/** Metres short of the finale clearing's rim the hero is put down (out of its wake range, in sight of it). */
export const DOOR_BACK = 6

const way: number[] = []
const spot: [number, number] = [0, 0]

/** Where the hero stands at the boss's door: on the walked way from the clearing before the finale's, `DOOR_BACK` short of its rim. */
export const bossDoor = (sim: Sim): { x: number; z: number } | null => {
  const fin = sim.groups.find(g => g.finale)
  if (!fin) return null
  const r = sim.ride
  if (r) return { x: r.out.x, z: r.out.z }
  // The clearing the hero would come from: the last main pack before the finale's (else the start).
  const prev = [...sim.groups].reverse().find(g => !g.finale && g.id < fin.id)
  const from = prev ?? sim.start
  const rim = finaleRim(sim, fin.x, fin.z)
  // Walk out of the finale toward where he came from: every point of this way is joined to the boss's clearing.
  if (findPath(sim.grid, fin.x, fin.z, from.x, from.z, way) > 0) {
    for (let k = 0; k + 1 < way.length; k += 2) {
      const x = way[k]!
      const z = way[k + 1]!
      if (Math.hypot(x - fin.x, z - fin.z) >= rim + DOOR_BACK) return { x, z }
    }
    return { x: way[way.length - 2]!, z: way[way.length - 1]! }
  }
  // No way found (a sealed door): straight back toward the last clearing, on open ground.
  const d = Math.hypot(from.x - fin.x, from.z - fin.z) || 1
  const k = Math.min(1, (rim + DOOR_BACK) / d)
  const x = fin.x + (from.x - fin.x) * k
  const z = fin.z + (from.z - fin.z) * k
  if (!isSolidAt(sim.grid, x, z)) return { x, z }
  return nearestOpen(sim.grid, x, z, spot, 6) ? { x: spot[0], z: spot[1] } : null
}

/** The finale clearing's radius: as far as its pack stands out from the middle, at least a camp's. */
const finaleRim = (sim: Sim, x: number, z: number): number => {
  let r = 4 * CELL
  for (const u of sim.units) if (u.alive && u.team === 1 && sim.groupById(u.group)?.finale) r = Math.max(r, Math.hypot(u.x - x, u.z - z) + 1)
  return r
}

/** Set the built visit at the boss's door. False when the zone has no finale to stand before (nothing is changed then). */
export const armBossCheckpoint = (sim: Sim): boolean => {
  const fin = sim.groups.find(g => g.finale)
  if (!fin) return false
  for (const g of sim.groups) {
    if (g.finale || g.cleared) continue
    for (const id of g.members) {
      const u = sim.get(id)
      if (u && u.alive) despawn(sim, u)
    }
    // A pack still under its trapdoor is never sprung.
    if (g.ambush) g.ambush.sprung = true
    g.cleared = true
    sim.groupsDone++
  }
  // The Hollows: the cart has made its run up (`settleRide` finishes it and stands the hero where he climbs out at the top); a cart
  // burnt on the crate stays burnt where it stands.
  const r = sim.ride
  if (r) {
    if (r.stage !== 'done' && r.stage !== 'wreck') {
      if (r.stage === 'wait') { r.end = 0; r.s = 0 }
      r.stage = 'ride'
      r.dir = 1
      r.runs = Math.max(1, r.runs ?? 0)
    }
    settleRide(sim)
  }
  const at = bossDoor(sim)
  if (at) {
    const h = sim.hero.unit
    h.x = h.px = h.homeX = at.x
    h.z = h.pz = h.homeZ = at.z
    h.facing = Math.atan2(fin.x - at.x, fin.z - at.z)
    sim.hero.order = { kind: 'none', targetId: 0, x: at.x, z: at.z }
  }
  sim.events.length = 0
  return true
}
