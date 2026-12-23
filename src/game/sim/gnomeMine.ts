import { ALT_GNOMES } from '../data/altTutorial'
import type { OreId } from '../data/ores'
import { face, setGoal, stop, walk } from './actors'
import { KEY_DROP_T } from './camp'
import { CELL } from './grid'
import { PICK_REACH } from './herbs'
import { MINE_TIME } from './ores'
import { plainStats } from './stats'
import type { Unit } from './types'
import { newAction, type Sim } from './world'

/**
 * ─── The gnomes at their ore across the river (owner, 2026-12-16, #294) ──────────────────────────────────────────────────────
 *
 * Players walk from the landing to the river's edge north of the dummy. There a small bridge leads over the water into a pocket of
 * the north bank, where three gnomes swing their picks at three ore rocks and a goblin overseer stands over them so they cannot run
 * (`ALT_GNOMES`). Nobody has to go: he is a side pack, off the level's count.
 *
 *   • the gnomes are scene pieces (`npc`, nothing aims at them) swinging the hero's own pickaxe clip at their rocks, a knock and
 *     chips at each swing (`LevelProps`, quiet and only near);
 *   • the overseer falls to `ALT_GNOMES.blows` blows (`gnomeOverseer`, `data/enemies.ts`), and looks up only for a hero who can walk
 *     to him;
 *   • he down, they cheer, the nearest says his thanks ("Thank you, we're free!", once the hero is near enough to read it), and
 *     they run off south over the bridge and out of the picture;
 *   • where he stood they leave a heap of iron and a heap of silver nuggets (picked up by walking over them, `n` each) and the
 *     plains' piece of the treasure map, while it lies there (`PieceState.gnomes`); the veins they mined are spent.
 *
 * The play stats' rows (`zoneMode`, `docs/poki-play-stats.md`): `gnomes-seen` (the hero stood on the bank at the bridge's south end),
 * `gnomes-bridge` (he crossed it), `gnomes-fight` (the overseer woke), `gnomes-free` (he fell), `gnomes-ore` (the first heap was
 * picked up). Plain state, saved with the visit (`snapshot.ts`).
 */

export interface GnomePlan {
  /** Each gnome's spot and the ore rock it swings at (its index in the plan's ores). */
  gnomes: Array<{ x: number; z: number; ore: number }>
  /** The overseer's spot (he stands there; the side pack is laid there). */
  overseer: { x: number; z: number }
  /** What they leave (m). */
  heaps: Array<{ kind: OreId; n: number; x: number; z: number }>
  piece: { x: number; z: number }
  /** Where they run to: south, out of the picture. */
  exit: { x: number; z: number }
  /** The bank at the bridge's south end (the view leans over the water there). */
  seen: { x: number; z: number; r: number }
  /** The bridge's north end and its south end (m). */
  north: { x: number; z: number }
  south: { x: number; z: number }
}

export type GnomePhase = 'work' | 'cheer' | 'run' | 'gone'

export interface GnomeHeap {
  kind: OreId
  n: number
  x: number
  z: number
  taken: boolean
  /** -1: not there yet; 0..KEY_DROP_T while it falls; then it can be picked up. */
  drop: number
}

export interface GnomeState {
  /** The gnomes' units (one gone is -1), their rocks' ids, and each one's rest before its next swing (s). */
  units: number[]
  ores: number[]
  rest: number[]
  overseer: number
  phase: GnomePhase
  /** Seconds in the phase. */
  t: number
  heaps: GnomeHeap[]
  exit: { x: number; z: number }
  seenAt: { x: number; z: number; r: number }
  north: { x: number; z: number }
  south: { x: number; z: number }
  /** What has been said of it (each once). */
  seen: boolean
  crossed: boolean
  fight: boolean
  thanked: boolean
  looted: boolean
}

export const GNOME_KIND = 'rebelGnome'
export const OVERSEER_KIND = 'gnomeOverseer'
/** The lead's thanks, in his own voice. */
export const GNOME_THANKS_LINE = 'dlg.bark.rebelGnome.thanks.1'
/** They cheer this long before they run (s), and set off this far apart (s). */
export const CHEER_S = 1.5
const RUN_GAP = 0.3
/** They run at this share of their speed (a gnome's 4.2 m/s: quicker than the hero walks, they are free). */
const RUN_MUL = 1.15
/** One of them is out of the picture this far down the screen from the hero (m), or after this long on the way (s). */
const GONE_DOWN = 9.5
const GONE_S = 16
/** The lead says his thanks only with the hero this near (m): a bubble no one reads is a line wasted. */
export const THANKS_NEAR = 11
/** A swing's rest (s): a breath between, never two of them in step. */
const REST = [0.35, 0.8, 0.55]
/** The hero past the bridge's north end by this much (m) has crossed. */
const CROSS_M = 0.6
/** A gnome stands this far from its rock's middle (m): at its edge, where the pick lands. */
const EDGE_M = 1.05
/** Freed, each comes this far toward the hero (m) before they run: off the rock, into the picture, the thanks lower down. */
const STEP_TO_HERO = 1.6

/** Stand the gnomes at their rocks and the overseer over them. */
export const populateGnomes = (sim: Sim, plan: GnomePlan | undefined): void => {
  sim.gnomes = null
  if (!plan) return
  const g = sim.sideGroups.find(q => q.members.some(id => sim.get(id)?.kind === OVERSEER_KIND))
  const boss = g?.members.map(id => sim.get(id)).find(u => u?.kind === OVERSEER_KIND)
  if (!boss) return
  boss.x = boss.px = boss.homeX = plan.overseer.x
  boss.z = boss.pz = boss.homeZ = plan.overseer.z
  // He watches them, his back to the river.
  boss.facing = Math.PI
  const units: number[] = []
  const ores: number[] = []
  for (const q of plan.gnomes) {
    const o = sim.ores[q.ore]
    const u = sim.addUnit({
      kind: GNOME_KIND, team: 0, rank: 'npc', level: 1, x: q.x, z: q.z, r: 0.3, h: 0.85,
      s: plainStats({ hp: 1000, dmg: 0, speed: 4.2 }), facing: o ? Math.atan2(o.x - q.x, o.z - q.z) : 0
    })
    u.x = u.px = q.x
    u.z = u.pz = q.z
    u.rooted = true
    units.push(u.id)
    ores.push(o?.id ?? -1)
  }
  sim.gnomes = {
    units, ores, rest: units.map((_, k) => REST[k % REST.length]!), overseer: boss.id, phase: 'work', t: 0,
    heaps: plan.heaps.map(h => ({ ...h, taken: false, drop: -1 })),
    exit: plan.exit, seenAt: plan.seen, north: plan.north, south: plan.south,
    seen: false, crossed: false, fight: false, thanked: false, looted: false
  }
  // The plains' piece of the map, while it lies here, is theirs to leave.
  for (const p of sim.pieces) if (p.gnomes && !p.taken) p.drop = -1
}

const say = (sim: Sim, id: 'seen' | 'bridge' | 'fight' | 'free' | 'ore' | 'spent', x: number, z: number, extra: { ore?: number; kind?: string; n?: number } = {}): void => {
  sim.emit({ t: 'gnomes', id, x, z, ...extra })
}

/** The swing: the hero's own pickaxe clip, at the rock (`LevelProps` knocks it, quietly). */
const swing = (sim: Sim, u: Unit, o: { id: number; x: number; z: number; kind: string }): void => {
  face(u, o.x, o.z)
  u.action = newAction(u, 'mine', MINE_TIME, MINE_TIME + 0.15, 0, o.x, o.z)
  u.anim = 'cast'
  u.animT = 0
  u.animStyle = 0
  sim.emit({ t: 'mine', id: o.id, kind: o.kind, x: o.x, z: o.z, state: 'start', n: 0, soft: true })
}

/** He is down: the heaps and the piece fall where he stood, the veins are spent, and they cheer. */
const free = (sim: Sim, s: GnomeState, at: { x: number; z: number }): void => {
  s.phase = 'cheer'
  s.t = 0
  for (const h of s.heaps) h.drop = 0
  for (const p of sim.pieces) {
    if (!p.gnomes || p.taken || p.drop === undefined || p.drop >= 0) continue
    p.drop = 0
    sim.emit({ t: 'pieceDrop', id: p.id, x: p.x, z: p.z })
  }
  for (const id of s.ores) {
    const o = sim.ores[id]
    if (!o || o.spent) continue
    o.spent = true
    say(sim, 'spent', o.x, o.z, { ore: o.id, kind: o.kind })
  }
  for (const id of s.units) {
    const u = sim.get(id)
    if (!u) continue
    if (u.action?.id === 'mine') u.action = null
    u.anim = 'idle'
  }
  say(sim, 'free', at.x, at.z)
}

/** Every step of the sim. */
export const stepGnomes = (sim: Sim, dt: number): void => {
  const s = sim.gnomes
  if (!s) return
  const h = sim.hero.unit
  s.t += dt
  // The rows: seen from the bank, the bridge crossed.
  if (!s.seen && h.alive && Math.hypot(h.x - s.seenAt.x, h.z - s.seenAt.z) <= s.seenAt.r) { s.seen = true; say(sim, 'seen', h.x, h.z) }
  if (!s.crossed && h.alive && h.z < s.north.z - CROSS_M && Math.abs(h.x - s.north.x) < 4 * CELL && h.z > s.north.z - 8 * CELL) { s.crossed = true; say(sim, 'bridge', h.x, h.z) }
  const boss = sim.get(s.overseer)
  const g = boss ? sim.groupById(boss.group) : undefined
  if (!s.fight && g?.awake) { s.fight = true; say(sim, 'fight', boss!.x, boss!.z) }
  // The heaps: they land, then they are his to walk over.
  for (const q of s.heaps) {
    if (q.taken || q.drop < 0) continue
    if (q.drop < KEY_DROP_T) { q.drop = Math.min(KEY_DROP_T, q.drop + dt); continue }
    if (!h.alive || Math.hypot(q.x - h.x, q.z - h.z) > PICK_REACH) continue
    q.taken = true
    sim.hero.ores[q.kind] = (sim.hero.ores[q.kind] ?? 0) + q.n
    say(sim, 'ore', q.x, q.z, { kind: q.kind, n: q.n })
    s.looted = true
  }
  if (s.phase === 'gone') return
  if (s.phase === 'work') {
    if (!boss || !boss.alive) { free(sim, s, boss ? { x: boss.x, z: boss.z } : s.north); return }
    s.units.forEach((id, k) => {
      const u = sim.get(id)
      const o = sim.ores[s.ores[k] ?? -1]
      if (!u?.alive || !o || u.action) return
      s.rest[k] = (s.rest[k] ?? 0) - dt
      if (s.rest[k]! > 0) { u.anim = 'idle'; return }
      s.rest[k] = REST[k % REST.length]!
      swing(sim, u, o)
    })
    return
  }
  // The lead's thanks: the gnome nearest the hero, once he is near enough to read it.
  const near = (): Unit | undefined => {
    let best: Unit | undefined
    let bd = THANKS_NEAR
    for (const id of s.units) {
      const u = id < 0 ? undefined : sim.get(id)
      if (!u?.alive) continue
      const d = Math.hypot(u.x - h.x, u.z - h.z)
      if (d < bd) { bd = d; best = u }
    }
    return best
  }
  if (!s.thanked && h.alive) {
    const lead = near()
    if (lead) { s.thanked = true; sim.emit({ t: 'bark', unit: lead.id, key: GNOME_THANKS_LINE }) }
  }
  if (s.phase === 'cheer') {
    for (const id of s.units) {
      const u = id < 0 ? undefined : sim.get(id)
      if (!u?.alive) continue
      // A step toward him first (once), then they turn to him and cheer.
      if (u.rooted) {
        delete u.rooted
        const d = Math.hypot(h.x - u.x, h.z - u.z) || 1
        setGoal(sim, u, u.x + ((h.x - u.x) / d) * STEP_TO_HERO, u.z + ((h.z - u.z) / d) * STEP_TO_HERO)
      }
      if (walk(sim, u, dt)) { u.anim = 'walk'; continue }
      stop(u)
      face(u, h.x, h.z)
      u.anim = 'idle'
    }
    if (s.t < CHEER_S) return
    s.phase = 'run'
    s.t = 0
    return
  }
  // Off south over the bridge and out of the picture, one after another.
  let left = 0
  s.units.forEach((id, k) => {
    const u = id < 0 ? undefined : sim.get(id)
    if (!u?.alive) return
    left++
    if (s.t < k * RUN_GAP) return
    if (!u.hasGoal || Math.hypot(u.goalX - s.exit.x, u.goalZ - s.exit.z) > 2) {
      // Over the bridge and away south (the path finds the bridge: it is the only way out of the pocket).
      setGoal(sim, u, s.exit.x, s.exit.z)
    }
    const out = (u.z - h.z > GONE_DOWN && u.z > s.south.z) || s.t > GONE_S
    if (out || !walk(sim, u, dt, RUN_MUL)) {
      if (out || Math.hypot(u.x - s.exit.x, u.z - s.exit.z) < 1.5) { sim.dismiss(u); s.units[k] = -1; left--; return }
      // Stuck (something stood in the way): try again.
      setGoal(sim, u, s.exit.x, s.exit.z)
      return
    }
    u.anim = 'walk'
  })
  if (!left) s.phase = 'gone'
}

/** The plan's pieces for the first level, from `ALT_GNOMES` (cells to metres). */
export const gnomePlanOf = (ores: ReadonlyArray<number>, bankZ: number): GnomePlan => {
  const G = ALT_GNOMES
  const m = (i: number): number => i * CELL
  const c = (i: number): number => (i + 0.5) * CELL
  const bx = (G.bridge + 1) * CELL
  return {
    // At the rock's edge, on the side of the cell it stands toward: close enough that the pick lands on the stone.
    gnomes: G.rocks.map((r, k) => {
      const dx = r.gi - r.i
      const dz = r.gj - r.j
      const l = Math.hypot(dx, dz) || 1
      return { x: c(r.i) + (dx / l) * EDGE_M, z: c(r.j) + (dz / l) * EDGE_M, ore: ores[k]! }
    }),
    overseer: { x: m(G.overseer.i), z: m(G.overseer.j) },
    heaps: G.ore.map(q => ({ kind: q.kind, n: q.n, x: m(q.i), z: m(q.j) })),
    piece: { x: m(G.piece.i), z: m(G.piece.j) },
    exit: { x: m(G.exit.i), z: m(G.exit.j) },
    seen: { x: bx, z: bankZ + 1.5 * CELL, r: 3.5 * CELL },
    north: { x: bx, z: m(G.pocket.j1 + 1) },
    south: { x: bx, z: bankZ }
  }
}
