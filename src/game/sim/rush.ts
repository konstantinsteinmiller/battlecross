import { CELL } from './grid'
import { dealDamage, grantXp, knockback } from './combat'
import { xpToNext } from '../data/progression'
import type { Sim } from './world'
import type { Unit } from './types'

/**
 * ─── The goblin rush (roadmap #277, "a power moment at the first pack") ─────
 *
 * The first level's first pack is no longer two goblins standing in a clearing: seven of them crouch in the tall grass round
 * its far rim and charge out together when the hero comes. Each falls to one blow, and the first Shield Slam among them (the
 * stun lesson's own cast: the world stops on the first goblin's swing and lights the skill) knocks every one within
 * `RUSH_SLAM_R` flat at once, a shockwave and a slow-motion beat (`zoneMode`). Beating the pack is level 2: the first
 * level-up comes in the first minute, not at the wolves.
 *
 * Plain bookkeeping on the sim, so the tests pin the rules: the spots and the grass are the level's plan (`zoneGen`), the
 * goblins are marked by `rush` and their pack by its group id.
 */

/** How many goblins crouch in the grass. */
export const RUSH_COUNT = 7
/** Every one of them falls to a single blow. */
export const RUSH_HP = 1
/** …and hits far softer than an opening goblin (seven at once at the opening's 2.84x would floor a level-1 hero). */
export const RUSH_DMG = 0.3
/** What one of them pays of a goblin's coins: the seven together pay what the old pair did. Their experience is the level-up
 *  when the pack is beaten (`stepRush`), so a kill pays none. */
export const RUSH_REWARD = 2 / RUSH_COUNT
/** The slam's reach among them (metres from the hero). */
export const RUSH_SLAM_R = 8
/** How hard it throws them. */
const RUSH_THROW = 14

/** Where the goblins crouch: open cells on the far rim of the pack's clearing (toward the top of the screen and its sides). */
export const rushSpots = (
  p: { x: number; z: number; r: number },
  open: (i: number, j: number) => boolean,
  from: { x: number; z: number },
  n = RUSH_COUNT
): Array<{ x: number; z: number }> => {
  const out: Array<{ x: number; z: number }> = []
  // The way the hero comes from: the arc faces away from it.
  const back = Math.atan2(from.z - p.z, from.x - p.x)
  for (const rad of [0.82, 0.7, 0.92, 0.58]) {
    for (let k = 0; k < n * 3 && out.length < n; k++) {
      // Spread over the far 220 degrees, alternating either side of the far point.
      const step = Math.ceil(k / 2) * (k % 2 ? 1 : -1)
      const a = back + Math.PI + step * (Math.PI * 1.22 / (n * 3))
      const x = p.x + Math.cos(a) * p.r * rad
      const z = p.z + Math.sin(a) * p.r * rad
      const i = Math.floor(x / CELL)
      const j = Math.floor(z / CELL)
      if (!open(i, j)) continue
      if (out.some(q => Math.hypot(q.x - x, q.z - z) < 1.6)) continue
      out.push({ x, z })
    }
    if (out.length >= n) break
  }
  return out
}

/** Make a spawned goblin one of the rush (one blow fells it, it hits soft). */
export const markRusher = (u: Unit): void => {
  u.rush = true
  u.hp = RUSH_HP
  u.s.maxHp = RUSH_HP
  u.s.baseDmg *= RUSH_DMG
}

const rushers = (sim: Sim): Unit[] => sim.units.filter(u => u.rush && u.alive)

/** The rush's group id (-1: no rush in this visit). */
export const rushGroup = (sim: Sim): number => sim.units.find(u => u.rush)?.group ?? -1

/** The first Shield Slam among the rush: every goblin of it within reach falls at once. Returns how many it felled. */
export const rushSlam = (sim: Sim): number => {
  if (sim.rushSlammed) return 0
  const h = sim.hero.unit
  const near = rushers(sim).filter(u => Math.hypot(u.x - h.x, u.z - h.z) <= RUSH_SLAM_R)
  if (!near.length) return 0
  sim.rushSlammed = true
  for (const u of near) {
    knockback(u, h.x, h.z, RUSH_THROW)
    dealDamage(sim, h, u, u.hp * 10 + 50, { type: 'physical', canCrit: false, heavy: true, skill: 'shieldSlam' })
  }
  return near.length
}

/** Each step: the rush beaten is level 2 (once). */
export const stepRush = (sim: Sim): void => {
  if (sim.rushPaid) return
  const g = rushGroup(sim)
  if (g < 0 || !sim.groups[g]?.cleared) return
  sim.rushPaid = true
  const h = sim.hero
  if (h.level >= 2) return
  // The intro banks the opening's level-ups for the boss (`holdLevelUp`): this one is paid now, and the hold stays for the rest.
  const held = sim.holdLevelUp
  sim.holdLevelUp = false
  grantXp(sim, Math.max(1, xpToNext(h.level) - h.xpInto))
  sim.holdLevelUp = held
}
