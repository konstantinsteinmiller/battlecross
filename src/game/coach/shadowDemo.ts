import { DEMO_DUMMY_KIND, dummyPurse } from './dummy'
import { mentorBeat, mentorResume, mentorUnit } from './mentor'
import { dealDamage } from '../sim/combat'
import { face } from '../sim/actors'
import { isSolidAt, nearestOpen } from '../sim/grid'
import { mulberry32 } from '../sim/rng'
import { plainStats } from '../sim/stats'
import type { Sim } from '../sim/world'
import type { Unit } from '../sim/types'
import type { ZonePlan } from '../sim/zoneGen'

/**
 * ─── Nettle's shadowstep on the training dummy (roadmap #245) ────────────────
 *
 * A straw dummy stands in the first fight's clearing, a little up and to the right of the puzzle's carved stone (#271), a little way
 * from the place Nettle Quickhand walks to once the first pack is down. It is the player's to hit from the start, like the first
 * dummy, and bursts with a few coins the same way (#271: players took the one that could not be hit yet for a broken one). She comes
 * in at once from the top of the screen, and the moment the dummy is within her (long) reach she steps in a puff of shadow to behind
 * it and strikes, without a pause, then walks on to her place; a dummy the player has already knocked apart is simply not shown on.
 * The skill is hers to teach (`data/mentor.ts`); this is what it looks like.
 *
 * A scene beat, like the road teacher's entrance: deterministic and dice-free (the dummy is born on a stream of its own), a unit of
 * the enemy team of a kind no enemy table knows, so it never acts and pays nothing; drawn as a prop (`gfx/dummyProp.ts`).
 */

/** The dummy is within her reach (m): on her way in, the step happens the moment she is this near it (#271: from where she appears). */
export const DEMO_REACH = 16
/** What her blow takes off it, as a share of its health: it is still standing for the player to finish. */
export const DEMO_SHARE = 0.3
/** The scene must be in view: the hero within this many metres of her and of the dummy. */
export const DEMO_SEEN = 15
/** The shadow-violet of her class (the puffs). */
const COLOR = '#9c7bff'
const SALT = 0x0d2e5a17
/** Her place and the dummy: no nearer than this, no further than that (m). */
const GAP_MIN = 4.8
const GAP_MAX = 12

export type DemoPhase = 'wait' | 'done'

interface DemoState {
  id: number
  /** Its coins have been paid (it fell). */
  paid?: boolean
  phase: DemoPhase
  t: number
  /** Where she stands to teach: she steps back here. */
  homeX: number
  homeZ: number
  /** Where the dummy stands (a blow does not slide it). */
  x: number
  z: number
}

const states = new WeakMap<Sim, DemoState>()

/** The demo dummy of this visit, while it stands. */
export const demoDummy = (sim: Sim): Unit | null => {
  const s = states.get(sim)
  return s ? sim.live(s.id) ?? null : null
}

/** Where the demo is (null: this visit has none). */
export const demoPhase = (sim: Sim): DemoPhase | null => states.get(sim)?.phase ?? null

/**
 * Where it stands by the stone (#271), in metres from it: a little up (-z, the top of the screen) and to the right (+x), the nearest
 * that fits first.
 */
const BY_STONE: ReadonlyArray<readonly [number, number]> = [
  [2.4, -2.2], [3.2, -2.2], [2.4, -3], [3.2, -3], [1.6, -2.6], [2.4, -1.6], [4, -2.2], [4, -3], [1.6, -3.4], [3.2, -3.8], [4.8, -2.6], [4, -3.8],
  [1.4, -1.8], [4.8, -1.6], [5.2, -3.4], [1.6, -4.4], [4.4, -4.6], [5.6, -2]
]

/**
 * A little up and to the right of the stone (#271): open ground, clear of the plates and chests and of her place. Where nothing
 * fits there (or the visit has no stone), below the stone near where she will wait, as before; else just beyond her place.
 */
export const placeDemoDummy = (sim: Sim, plan: ZonePlan): { x: number; z: number } | null => {
  const g = sim.groups[0]
  if (!g) return null
  // Where the rune stone stood (#273: the puzzle is gone, its place is kept).
  const base = plan.puzzle?.hint ?? plan.stoneSpot ?? g
  const clear = (x: number, z: number): boolean => {
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (isSolidAt(sim.grid, x + dx * 0.9, z + dz * 0.9)) return false
    return true
  }
  const roomy = (x: number, z: number): boolean => {
    for (const p of plan.plates) if (Math.hypot(p.x - x, p.z - z) < 2.0) return false
    for (const c of plan.chests) if (Math.hypot(c.x - x, c.z - z) < 2.4 || Math.hypot(c.sx - x, c.sz - z) < 2.4) return false
    return Math.hypot(x - g.x, z - g.z) >= 2.2 && Math.hypot(x - plan.start.x, z - plan.start.z) >= 7
  }
  if (plan.puzzle || plan.stoneSpot) {
    for (const [dx, dz] of BY_STONE) {
      const x = base.x + dx
      const z = base.z + dz
      if (clear(x, z) && roomy(x, z)) return { x, z }
    }
  }
  let best: { x: number; z: number } | null = null
  let bestScore = Infinity
  for (const dz of [3.2, 4, 4.8, 5.6, 6.4, 7.4, 8.4]) {
    for (const dx of [0, 1.5, -1.5, 3, -3, 4.5, -4.5, 6, -6, 7.5, -7.5]) {
      const x = base.x + dx
      const z = base.z + dz
      if (!clear(x, z)) continue
      const gap = Math.hypot(x - g.x, z - g.z)
      if (gap < GAP_MIN || gap > GAP_MAX) continue
      if (Math.hypot(x - base.x, z - base.z) < 2.8) continue
      if (Math.hypot(x - plan.start.x, z - plan.start.z) < 7) continue
      let near = Infinity
      for (const p of plan.plates) near = Math.min(near, Math.hypot(p.x - x, p.z - z))
      for (const c of plan.chests) near = Math.min(near, Math.hypot(c.x - x, c.z - z), Math.hypot(c.sx - x, c.sz - z))
      if (near < 2.4) continue
      // Nearest to a comfortable seven metres from her place, and the least to the side.
      const score = Math.abs(gap - 7) + Math.abs(dx) * 0.3 + dz * 0.2
      if (score < bestScore) { bestScore = score; best = { x, z } }
    }
  }
  if (best) return best
  const out: [number, number] = [g.x, g.z + 6]
  return nearestOpen(sim.grid, out[0], out[1], out, 6) ? { x: out[0], z: out[1] } : null
}

/** Stand the dummy up (the tutorial visit that arms the road teacher). Returns it, or null when there is no room. */
export const spawnDemoDummy = (sim: Sim, plan: ZonePlan): Unit | null => {
  const at = placeDemoDummy(sim, plan)
  if (!at) return null
  const hero = sim.hero.unit
  const hp = Math.max(30, Math.round(hero.s.baseDmg * 3.4))
  let u!: Unit
  sim.withStream(mulberry32((sim.seed ^ SALT) >>> 0), () => {
    u = sim.addUnit({
      kind: DEMO_DUMMY_KIND, team: 1, rank: 'weak', level: 1, x: at.x, z: at.z, r: 0.5, h: 1.7,
      // It faces the clearing's middle, so the blow lands on its back, as a shadowstep's does.
      s: plainStats({ hp, dmg: 0, speed: 0 }), facing: Math.atan2(sim.groups[0]!.x - at.x, sim.groups[0]!.z - at.z) + Math.PI
    })
  })
  // The player's to hit from the start (#271).
  u.truce = false
  u.awake = false
  states.set(sim, { id: u.id, phase: 'wait', t: 0, homeX: 0, homeZ: 0, x: u.x, z: u.z })
  return u
}

/** A saved visit gave the dummy back: still waiting for her if nobody has hurt it, else it is shown already. */
export const adoptDemoDummy = (sim: Sim): boolean => {
  const u = sim.units.find(q => q.kind === DEMO_DUMMY_KIND && q.alive)
  if (!u) return false
  const fresh = u.hp >= u.s.maxHp - 0.01
  u.truce = false
  states.set(sim, { id: u.id, phase: fresh ? 'wait' : 'done', t: 0, homeX: 0, homeZ: 0, x: u.x, z: u.z })
  return true
}

/** Knocked apart (by anyone): its coins, once, as the first dummy's (`dummy.ts`). */
const payOut = (sim: Sim): void => {
  const s = states.get(sim)
  if (!s || s.paid) return
  const d = sim.get(s.id)
  if (d && d.alive) return
  s.paid = true
  const gold = dummyPurse(sim.level)
  sim.hero.gold += gold
  sim.emit({ t: 'loot', x: s.x, z: s.z, gold, item: '' })
}

const puff = (sim: Sim, x: number, z: number): void => {
  sim.emit({ t: 'fx', id: 'blink', x, z, unit: 0, color: COLOR })
}

/** Let the player at it: nothing holds it any more. */
const release = (s: DemoState, u: Unit | null): void => {
  s.phase = 'done'
  if (u) u.truce = false
}

/** Every step, after the road teacher's. */
export const stepShadowDemo = (sim: Sim, dt: number): void => {
  void dt
  holdDemoDummy(sim)
  payOut(sim)
  const s = states.get(sim)
  if (!s || s.phase === 'done') return
  const d = sim.get(s.id)
  if (!d || !d.alive) { s.phase = 'done'; return }
  const hero = sim.hero.unit
  const n = mentorUnit(sim)
  const beat = mentorBeat(sim)
  // The opening is over, or the hero has gone on: it is the player's.
  if (sim.ended || sim.groups[1]?.awake || beat === null) { release(s, d); return }
  if (!n || (beat !== 'walk' && beat !== 'stand') || !hero.alive) return
  // She is in the scene, the hero is about with no fight on him, and the dummy is within her reach (or she has already arrived): the step, at once.
  const seen = Math.hypot(hero.x - n.x, hero.z - n.z) < DEMO_SEEN && Math.hypot(hero.x - d.x, hero.z - d.z) < DEMO_SEEN
  const fighting = sim.units.some(e => e.alive && e.team === 1 && e.awake && e.id !== d.id && !e.npc && Math.hypot(e.x - n.x, e.z - n.z) < 14)
  if (!seen || fighting || hero.truce || (beat === 'walk' && Math.hypot(d.x - n.x, d.z - n.z) > DEMO_REACH)) return
  // A puff where she was, a puff behind the dummy, the blow.
  puff(sim, n.x, n.z)
  const back = d.r + n.r + 0.35
  const want: [number, number] = [d.x - Math.sin(d.facing) * back, d.z - Math.cos(d.facing) * back]
  if (isSolidAt(sim.grid, want[0], want[1]) && !nearestOpen(sim.grid, want[0], want[1], want, 3)) { want[0] = d.x + (n.x - d.x) * 0.3; want[1] = d.z + (n.z - d.z) * 0.3 }
  n.x = n.px = want[0]
  n.z = n.pz = want[1]
  face(n, d.x, d.z)
  puff(sim, n.x, n.z)
  sim.emit({ t: 'cast', src: n.id, skill: 'shadowstep', x: n.x, z: n.z, tx: d.x, tz: d.z })
  sim.emit({ t: 'fx', id: 'cleave', x: n.x, z: n.z, r: 2.2, a: Math.atan2(d.x - n.x, d.z - n.z), dur: 0.9, color: COLOR })
  d.truce = false
  dealDamage(sim, n, d, d.s.maxHp * DEMO_SHARE, { type: 'physical', backstab: true, heavy: true, skill: 'shadowstep' })
  d.truce = false
  d.awake = false
  // The dummy is the player's now; she walks on to her place from where she struck, with no stop.
  release(s, d)
  mentorResume(sim)
}

/** The dummy stays on its post while it waits, and after: a knock-back does not slide it. */
const holdDemoDummy = (sim: Sim): void => {
  const s = states.get(sim)
  const d = s ? sim.get(s.id) : undefined
  if (!s || !d || !d.alive) return
  d.x = d.px = s.x
  d.z = d.pz = s.z
  d.vx = d.vz = 0
  d.kx = d.kz = 0
  d.awake = false
}
