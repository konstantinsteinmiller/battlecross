import { mulberry32 } from './rng'
import { applyStatus, knockback } from './combat'
import { openChest } from './interact'
import { spawnEnemy } from './spawn'
import type { Sim, ChestState } from './world'

/**
 * ─── The mimic (roadmap #225) ────────────────────────────────────────────────
 *
 * A chest that is not one. Each visit rolls how many of a zone's chests are mimics: the Goblin Hollows always one, every other
 * zone one in three quarters of visits and two in a tenth (the rest none). The FIRST ordinary chest the hero opens is the first
 * mimic (the second one he opens, the second): the lid lifts, and the chest comes alive as a champion that leaps and bites. What
 * the chest held is paid when the mimic falls, from where it stood.
 *
 * The roll rides on a stream of its own (the seed's), so no pack or chest of a seed changes.
 */

const SALT = 0x6d1f3a57
export const MIMIC_P1 = 0.75
export const MIMIC_P2 = 0.1
/** Chests that stay what they are: a cage, the finale's, the tutorial's, a one-time prize. */
const NEVER: ReadonlySet<string> = new Set(['cage', 'kingCage', 'finale', 'tutorial', 'branch', 'secret', 'treasure'])

export interface MimicState { chest: number; unit: number; paid: boolean }

/** How many mimics a visit holds, by the roll `u` in [0, 1). */
export const mimicCount = (zone: string, u: number): number => {
  if (zone === 'hollows') return 1
  if (u < MIMIC_P2) return 2
  if (u < MIMIC_P2 + MIMIC_P1) return 1
  return 0
}

/**
 * Roll the visit's mimics (once the zone is populated). `none`: a place that never has one (the first level: its rune chest and
 * the wolves' den's hat are what they look like; a champion that bites is no lesson for a hero of level 1).
 */
export const rollMimics = (sim: Sim, zone: string, none = false): void => {
  sim.mimics = []
  if (none) { sim.mimicLeft = 0; return }
  // The test suite's chests are plain ones (`tests/setup.mimic.ts`).
  if ((globalThis as { __NO_MIMIC__?: boolean }).__NO_MIMIC__) { sim.mimicLeft = 0; return }
  const eligible = sim.chests.filter(c => mimicable(c)).length
  sim.mimicLeft = Math.min(eligible, mimicCount(zone, mulberry32((sim.seed ^ SALT) >>> 0)()))
}

export const mimicable = (c: ChestState): boolean => !NEVER.has(c.role) && !c.special

/** How near (m) a shield brute, an elite or a boss may stand to a chest for the owed mimic to hide in it, and how near the hero comes
 *  before the chest gives itself away (it breathes and its lid twitches: `gfx/levelProps.ts`). */
export const MIMIC_CLEAR_R = 11
export const MIMIC_TELL_R = 3.2

/** Would this chest be the mimic, were it opened now? One is owed, it may hide in it, and no brute, elite or boss stands near. */
export const mimicWaits = (sim: Sim, c: ChestState): boolean => {
  if (sim.mimicLeft <= 0 || !mimicable(c) || c.state !== 'closed') return false
  for (const u of sim.units) {
    if (!u.alive || u.team !== 1 || u.rank === 'npc') continue
    if (u.kind !== 'shieldBrute' && u.rank !== 'boss' && u.rank !== 'elite' && !u.champion) continue
    if (Math.hypot(u.x - c.x, u.z - c.z) < MIMIC_CLEAR_R) return false
  }
  return true
}

/**
 * The lid has lifted on `c`: if a mimic is owed, it springs out instead of the loot. Returns true when it did (the caller then
 * pays nothing).
 */
export const maybeMimic = (sim: Sim, c: ChestState): boolean => {
  if (sim.mimicLeft <= 0 || !mimicable(c)) return false
  // (The chest's lid is already lifting: `closed` is past. The rest of `mimicWaits` is asked as it was a moment ago.)
  if (!mimicWaits(sim, { ...c, state: 'closed' })) return false
  const hero = sim.hero.unit
  const u = spawnEnemy(sim, 'mimic', c.x, c.z, -1)
  if (!u) return false
  sim.mimicLeft--
  u.awake = true
  u.champion = true
  u.targetId = hero.id
  // A beat to throw its lid open and show its teeth before the first lunge.
  u.aiT = 0.8
  // It wears the look of the chest it hid in, and bursts out of it.
  u.variant = c.tier
  // The first three bounces come a couple of seconds after it has bitten once or twice.
  if (u.boss) u.boss.cd.jumps = 2.5
  u.anim = 'spawn'
  u.animT = 0
  u.facing = Math.atan2(hero.x - u.x, hero.z - u.z)
  sim.mimics.push({ chest: c.id, unit: u.id, paid: false })
  c.state = 'opening'
  // It springs at him: he is thrown back a step.
  knockback(hero, c.x, c.z, 9)
  // A beat of shock before he can move: the scare.
  applyStatus(sim, hero, 'stun', 0.3, 1, u, { quiet: true })
  sim.emit({ t: 'mimic', id: 'wake', chest: c.id, unit: u.id, x: c.x, z: c.z, tier: c.tier })
  return true
}

/** Every step: a fallen mimic pays out what the chest held. */
export const stepMimics = (sim: Sim): void => {
  for (const m of sim.mimics) {
    if (m.paid) continue
    const u = sim.get(m.unit)
    if (u && u.alive) continue
    m.paid = true
    const c = sim.chests[m.chest]
    if (!c) continue
    sim.emit({ t: 'mimic', id: 'fall', chest: c.id, unit: m.unit, x: u?.x ?? c.x, z: u?.z ?? c.z })
    openChest(sim, c)
  }
}
