import { CELL, isSolidAt } from '../sim/grid'
import { WOODS_ROCK_REACH } from '../sim/zoneGen'
import { mulberry32 } from '../sim/rng'
import { plainStats } from '../sim/stats'
import { face } from '../sim/actors'
import { newAction, type Sim } from '../sim/world'
import type { Unit } from '../sim/types'
import { profile } from '../state/profile'
import { minerUnit, placeMiner, stepMiner } from './miner'

/**
 * ─── The folk at the start of the Whispering Woods ──────────────────────────
 *
 * The hero finds two people working in the open near where the visit begins, and it is his to go and talk to them (nobody
 * calls out): Brann Pickfast at an ore rock, swinging his pick (the smith's craft: ore bought, smithing taught, the forge; see
 * `miner.ts`), and Odile Fernwhistle of Silverbridge, the alchemist, stirring her kettle in a cleared patch of the glade (she
 * brews the plants the hero brings: her talk is the one she has in Silverbridge, voice and all, and opens the alchemist's table).
 * Odile is met out here ONCE: after the first talk she stays in Silverbridge and the woods are without her. Both are scene pieces
 * like the road teacher: `npc` units nothing can aim at, found again by their NPC ids, so a saved visit that restored them
 * needs no state of its own.
 */

/** The alchemist of Silverbridge, who works at the glade's kettle the first time. */
export const ALCHEMIST_NPC = 'sbAlchemist'
/** The one-time flag (in `profile.tips`): the hero has talked to her in the woods, so she stays in Silverbridge. */
export const ALCHEMIST_WOODS_TIP = 'woodsAlchemistMet'

const SALT = 0x3c9f21d7

/** His unit, once he is in the scene. */
export const alchemistUnit = (sim: Sim): Unit | null => {
  for (const u of sim.units) if (u.alive && u.npc === ALCHEMIST_NPC) return u
  return null
}

/** A cell the folk may stand on: open, and open all round it. */
const roomy = (sim: Sim, x: number, z: number): boolean => {
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (isSolidAt(sim.grid, x + di * CELL, z + dj * CELL)) return false
  return true
}

/**
 * Stand Odile in the start glade: the first roomy open spot some way from the start (so the hero is not walking into
 * him as the visit begins), clear of the ore rock and its miner, and of every ore. False when the glade has no such spot.
 */
export const placeAlchemist = (sim: Sim): boolean => {
  if (alchemistUnit(sim)) return true
  const h = sim.hero.unit
  const miner = minerUnit(sim)
  let at: { x: number; z: number } | null = null
  // Rings round the start, from a few steps out: an angle each, the first that fits.
  const a0 = mulberry32((sim.seed ^ SALT) >>> 0)() * Math.PI * 2
  outer: for (let r = 5; r <= 12; r += 1.5) {
    for (let k = 0; k < 16; k++) {
      const a = a0 + (k / 16) * Math.PI * 2
      const x = h.x + Math.cos(a) * r
      const z = h.z + Math.sin(a) * r
      if (!roomy(sim, x, z)) continue
      if (miner && Math.hypot(miner.x - x, miner.z - z) < 6) continue
      if (sim.ores.some(o => Math.hypot(o.x - x, o.z - z) < 4)) continue
      at = { x, z }
      break outer
    }
  }
  if (!at) return false
  let u!: Unit
  sim.withStream(mulberry32((sim.seed ^ SALT ^ 0x55) >>> 0), () => {
    u = sim.addUnit({
      kind: ALCHEMIST_NPC, team: 0, rank: 'npc', level: 1, x: at!.x, z: at!.z, r: 0.5, h: 1.45,
      s: plainStats({ hp: 1000, dmg: 0, speed: 3 }), facing: Math.atan2(h.x - at!.x, h.z - at!.z), npc: ALCHEMIST_NPC
    })
  })
  u.x = u.px = at.x
  u.z = u.pz = at.z
  return true
}

/** Seconds a stir lasts, and how long he rests between two (the rest is counted in `rest`). */
const STIR = 2.2
const REST = 1.1

/** Every step: he stirs, rests, stirs again (while talked to he stands and listens). */
const rest = new WeakMap<Unit, number>()

export const stepAlchemist = (sim: Sim, talking: boolean, dt: number): void => {
  const u = alchemistUnit(sim)
  if (!u) return
  if (talking) {
    if (u.action?.id === 'brew') u.action = null
    u.anim = 'idle'
    return
  }
  if (u.action) return
  // Rested long enough: stir (he keeps to his own side of the kettle, facing where he stands).
  const left = (rest.get(u) ?? 0) - dt
  if (left > 0) { rest.set(u, left); u.anim = 'idle'; return }
  rest.set(u, REST)
  face(u, u.x + Math.sin(u.facing), u.z + Math.cos(u.facing))
  u.action = newAction(u, 'brew', STIR, STIR + 0.1, 0, u.x, u.z)
  u.anim = 'cast'
  u.animT = 0
  u.animStyle = 0
}

/** Both of the woods' folk, at the start of a visit. */
export const placeWoodsFolk = (sim: Sim): void => {
  placeMiner(sim, WOODS_ROCK_REACH)
  if (!profile.tips[ALCHEMIST_WOODS_TIP]) placeAlchemist(sim)
}

/** Both of them, each step. */
export const stepWoodsFolk = (sim: Sim, talking: boolean, dt: number): void => {
  stepMiner(sim, talking)
  stepAlchemist(sim, talking, dt)
}
