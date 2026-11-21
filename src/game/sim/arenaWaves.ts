import { CELL } from './grid'
import { cellIndex, raiseWall } from './actors'
import { dealDamage } from './combat'
import { plainStats } from './stats'
import { ENEMY_BY_ID } from '../data/enemies'
import type { Sim } from './world'
import type { Unit } from './types'

/**
 * ─── The colosseum's wave kinds (roadmap #237) ───────────────────────────────
 *
 * A ladder of the same horde every time is a ladder nobody climbs twice. Every
 * wave but the first has a character, from its number alone (so a run reads the
 * same however it is rolled):
 *
 *   every 5th (5, 10, …)   a boss, with a few of the horde as adds
 *   3, 8, 13, 18, …        the horde, with one champion and one elite among it
 *   2, 7, 12, …            falling pillars: a warning on the sand, a crash that
 *                          hurts everyone under it, and a pillar left standing
 *                          that breaks when the wave is down
 *   4, 14, 24, …           siege: catapults lob shells at the hero that hurt
 *                          the horde just as much (friendly fire)
 *   9, 19, 29, …           chariots circle the sand and throw small bombs
 *   6, 11, 16, …           beasts only, and gladiators to keep alive: if every
 *                          one of them falls the wave is lost
 *
 * The first wave is plain. The scenario is a small state (`ArenaAct`) the
 * director steps while the wave stands; it is dropped when the last foe falls.
 */

export type WaveKind = 'plain' | 'champion' | 'boss' | 'pillars' | 'siege' | 'chariots' | 'gladiators'

export const waveKind = (n: number): WaveKind => {
  if (n <= 1) return 'plain'
  const k = n % 5
  if (k === 0) return 'boss'
  if (k === 3) return 'champion'
  if (k === 1) return 'gladiators'
  if (k === 2) return 'pillars'
  return Math.floor(n / 5) % 2 === 0 ? 'siege' : 'chariots'
}

/** By the hero's level, as the horde's own pools are (`director.ts`). */
const TIERS = [5, 10, 15, 20, 25, 99] as const
const tierOf = (level: number): number => {
  const i = TIERS.findIndex(t => level <= t)
  return i < 0 ? TIERS.length - 1 : i
}

/** The bosses of each tier (the first tier has two: a goblin king, and his tusker). */
const TIER_BOSSES: ReadonlyArray<readonly string[]> = [['goblinKing', 'tusker'], ['warlord'], ['ironColossus'], ['frostJarl'], ['archDemon'], ['voidLord']]
/** Every boss up to a tier, the tier's own first. */
const poolOf = (t: number): string[] => {
  const out: string[] = []
  for (let i = t; i >= 0; i--) out.push(...TIER_BOSSES[i]!)
  return out
}
const BEASTS: ReadonlyArray<readonly string[]> = [
  ['wolf'],
  ['wolf', 'spider'],
  ['spider', 'hellhound'],
  ['hellhound', 'frostHellhound'],
  ['voidStalker', 'hellhound', 'wyvern'],
  ['voidStalker', 'hellhound', 'frostHellhound']
]
/** The gladiators' look: a plain fighter of the sand. */
export const GLADIATOR_KIND = 'bandit'

/**
 * The boss of boss wave `n` (5, 10, …): the tier's own on the first, then the one before it, and so on down to the first and round again
 * (so no boss comes twice running; the level scales it either way).
 */
export const bossFor = (level: number, n = 5): string => {
  const pool = poolOf(tierOf(level))
  const k = Math.max(0, Math.round(n / 5) - 1)
  return pool[k % pool.length]!
}
export const beastsFor = (level: number): readonly string[] => BEASTS[tierOf(level)]!

/** Every kind a visit at this level may add to the horde (the scene prewarms them). */
export const waveKinds = (level: number): string[] => [...poolOf(tierOf(level)), ...beastsFor(level), GLADIATOR_KIND]

/** Boss waves: how many of the horde stand with it. */
export const BOSS_ADDS = 5
/** A gladiator's health as a share of the hero's (they must outlast a pack of beasts long enough to be saved), and the share of a normal wave's beasts the protect wave sends. */
export const GLADIATOR_HP = 2.2
export const BEAST_SHARE = 0.6
/** Gladiators in a protect wave. */
export const GLADIATORS = 3
/** Pillars a wave may drop at most, and seconds between two. */
const PILLARS_MAX = 7
const PILLAR_EVERY = 3.2
/** A warning on the sand before anything lands. */
const WARN = 1.15
const SHELL_WARN = 1.3
const SHELL_EVERY = 2.6
const SHELL_R = 2.6
const PILLAR_R = 2
const BOMB_R = 1.5
const BOMB_WARN = 0.8
const BOMB_EVERY = 1.9
/** The sand is 15 m across from its middle: the chariots run their ring a little in from the wall, the catapults stand against it. */
export const CHARIOT_R = 11.5
export const CATAPULT_R = 12.2
/** Radians a second round the ring (about 6 m/s). */
const CHARIOT_SPEED = 0.52
/** How far from the middle a thing may fall (the sand's edge, less a body). */
const SAND_R = 13
/** Shares of a body's health a blow takes: the hero's side, and the horde's (friendly fire hurts them more). */
const HERO_SHARE = 0.09
const HORDE_SHARE = 0.22
const BOMB_SHARE = 0.05

/** A bomb in the air: thrown from the chariot at `(x0, z0)` at sim time `t0`, to land at `(x, z)` `BOMB_WARN` seconds later. */
export interface Lob { x0: number; z0: number; x: number; z: number; t0: number }
export interface Chariot { a: number; dir: 1 | -1; next: number; x: number; z: number; /** The way it faces (radians about y, 0 = +z). */ h: number; bomb: Lob | null }
/** Seconds a chariot's bomb is in the air. */
export const BOMB_FLIGHT = 0.8

/** A catapult against the wall, and when it last threw (sim time; -1: never). */
export interface Catapult { x: number; z: number; /** Facing the middle. */ h: number; firedAt: number }

export interface ArenaAct {
  kind: WaveKind
  t: number
  next: number
  /** Pillars standing (their walls end with the wave). */
  pillars: Array<{ x: number; z: number }>
  chariots: Chariot[]
  catapults: Catapult[]
  /** Gladiators of the protect wave (unit ids). */
  gladiators: number[]
  /** Shells thrown so far (the next catapult's turn). */
  shot: number
}

const hits: Unit[] = []

/** The act a wave opens with, or null for the plain kinds. */
export const openAct = (sim: Sim, n: number): ArenaAct | null => {
  const kind = waveKind(n)
  if (kind !== 'pillars' && kind !== 'siege' && kind !== 'chariots' && kind !== 'gladiators') return null
  const act: ArenaAct = { kind, t: 0, next: 1.5, pillars: [], chariots: [], catapults: [], gladiators: [], shot: 0 }
  const cx = sim.arenaCx
  const cz = sim.arenaCz
  if (kind === 'chariots') {
    const n2 = n >= 14 ? 3 : 2
    for (let i = 0; i < n2; i++) {
      const c: Chariot = { a: (i / n2) * Math.PI * 2, dir: i % 2 === 0 ? 1 : -1, next: 1.2 + i * 0.6, x: 0, z: 0, h: 0, bomb: null }
      place(c, cx, cz)
      act.chariots.push(c)
    }
  }
  if (kind === 'siege') {
    // Between two gates (the first gate's bearing, and half a step past it), and across the sand from each other.
    const g = sim.spawnPoints[0]
    const base = g ? Math.atan2(g[1] - cz, g[0] - cx) + Math.PI / 6 : 0
    const k = n >= 14 ? 3 : 2
    for (let i = 0; i < k; i++) {
      const a = base + (i / k) * Math.PI * 2
      const x = cx + Math.cos(a) * CATAPULT_R
      const z = cz + Math.sin(a) * CATAPULT_R
      act.catapults.push({ x, z, h: Math.atan2(cx - x, cz - z), firedAt: -1 })
    }
  }
  if (kind === 'gladiators') {
    const h = sim.hero.unit
    for (let i = 0; i < GLADIATORS; i++) {
      const a = (i / GLADIATORS) * Math.PI * 2 + 0.6
      const g = spawnGladiator(sim, h.x + Math.cos(a) * 2.6, h.z + Math.sin(a) * 2.6)
      if (g) act.gladiators.push(g.id)
    }
  }
  return act
}

/** A chariot's place on its ring, and its heading along it. */
const place = (c: Chariot, cx: number, cz: number): void => {
  c.x = cx + Math.cos(c.a) * CHARIOT_R
  c.z = cz + Math.sin(c.a) * CHARIOT_R
  c.h = Math.atan2(-Math.sin(c.a) * c.dir, Math.cos(c.a) * c.dir)
}

/** One of the sand's gladiators: a fighter on the hero's side that stays only for the wave. */
const spawnGladiator = (sim: Sim, x: number, z: number): Unit | null => {
  const def = ENEMY_BY_ID[GLADIATOR_KIND]
  const h = sim.hero
  if (!def || !h) return null
  const hs = h.unit.s
  const u = sim.addUnit({
    kind: GLADIATOR_KIND, team: 0, rank: 'minion', level: h.level, x, z, r: def.r, h: def.h,
    s: plainStats({
      hp: hs.maxHp * GLADIATOR_HP, dmg: hs.baseDmg * 0.6, armor: hs.armor * 0.6, speed: Math.max(4.5, def.speed), range: def.range,
      interval: def.interval, style: def.style, type: def.type
    }),
    ownerId: h.unit.id, life: -1, facing: h.unit.facing
  })
  u.anim = 'spawn'
  u.animT = 0
  sim.emit({ t: 'fx', id: 'summon', x: u.x, z: u.z, color: '#e8c070' })
  return u
}

/** The living gladiators of an act. */
const gladiatorsOf = (sim: Sim, act: ArenaAct): Unit[] => {
  const out: Unit[] = []
  for (const id of act.gladiators) { const u = sim.live(id); if (u) out.push(u) }
  return out
}

/** A blow from the sky to everyone of `team` under it (nobody owns it: it is the sand's). */
const crash = (sim: Sim, team: 0 | 1, x: number, z: number, r: number, share: number): void => {
  for (const u of sim.inCircle(team, x, z, r, hits).slice()) {
    const base = u.s.maxHp * share
    dealDamage(sim, team === 1 ? sim.hero.unit : null, u, base, { type: 'physical', canCrit: false, spell: true, skill: 'arena' })
  }
}

/** A warning on the sand and the crash that follows it. `onLand` runs at the crash. */
const strike = (sim: Sim, x: number, z: number, r: number, warn: number, fall: string, color: string, land: () => void, sky = true): void => {
  sim.emit({ t: 'tele', tele: { shape: 'circle', x, z, r, w: 0, a: 0, dur: warn, team: 1 } })
  // (A thrown bomb is drawn flying from its thrower; nothing falls from the sky for it.)
  if (sky) sim.emit({ t: 'fx', id: 'fall:' + fall, x, z, r, dur: warn, color })
  sim.after(warn, () => {
    if (sim.ended) return
    sim.emit({ t: 'fx', id: 'burst:' + fall, x, z, r, color })
    land()
  })
}

/** A pillar's cell, or -1 if the sand there is no place for one (a wall, a gate, someone's feet). */
const pillarCell = (sim: Sim, x: number, z: number): number => {
  const c = cellIndex(sim, x, z)
  if (c < 0) return -1
  for (const g of sim.spawnPoints) if (Math.hypot(g[0] - x, g[1] - z) < 4) return -1
  return c
}

/** A spot on the sand within `rad` metres of the hero, inside the ring. */
const nearHero = (sim: Sim, rad: number, ring: number, cx: number, cz: number): [number, number] => {
  const h = sim.hero.unit
  for (let k = 0; k < 8; k++) {
    const a = sim.rng() * Math.PI * 2
    const d = sim.rng() * rad
    const x = h.x + Math.cos(a) * d
    const z = h.z + Math.sin(a) * d
    if (Math.hypot(x - cx, z - cz) <= ring) return [x, z]
  }
  return [h.x, h.z]
}

/** Step the wave's scenario. Returns 'lost' when the protect wave is lost. */
export const stepAct = (sim: Sim, act: ArenaAct, cx: number, cz: number, dt: number): 'lost' | null => {
  act.t += dt
  if (act.kind === 'gladiators') {
    if (!gladiatorsOf(sim, act).length) return 'lost'
    // The beasts want the gladiators as much as the hero: a share of them are sent at one.
    const gs = gladiatorsOf(sim, act)
    for (const u of sim.units) {
      // (Two beasts in three keep to the hero: the gladiators are bait, not the whole fight.)
      if (!u.alive || u.team !== 1 || u.targetId !== sim.hero.unit.id || u.id % 3 !== 0) continue
      u.targetId = gs[u.id % gs.length]!.id
    }
    return null
  }
  const ring = SAND_R
  act.next -= dt
  if (act.kind === 'pillars') {
    if (act.next > 0 || act.pillars.length >= PILLARS_MAX) return null
    act.next = PILLAR_EVERY
    // The first falls on the hero's own feet's edge; the rest wherever he stands about.
    const [x, z] = nearHero(sim, 6, ring, cx, cz)
    const c = pillarCell(sim, x, z)
    if (c < 0) return null
    const px = (Math.floor(x / CELL) + 0.5) * CELL
    const pz = (Math.floor(z / CELL) + 0.5) * CELL
    strike(sim, px, pz, PILLAR_R, WARN, 'bomb', '#c8b89a', () => {
      crash(sim, 0, px, pz, PILLAR_R, HERO_SHARE)
      crash(sim, 1, px, pz, PILLAR_R, HORDE_SHARE)
      const before = sim.walls.length
      raiseWall(sim, [c], 1e9, 'spire')
      if (sim.walls.length > before) act.pillars.push({ x: px, z: pz })
    })
    return null
  }
  if (act.kind === 'siege') {
    if (act.next > 0) return null
    act.next = SHELL_EVERY
    const shells = act.catapults.length >= 3 ? 2 : 1
    for (let i = 0; i < shells; i++) {
      // Each catapult in its turn.
      const cat = act.catapults[act.shot++ % act.catapults.length]!
      cat.firedAt = sim.time
      const [x, z] = i === 0 ? [sim.hero.unit.x + (sim.rng() - 0.5) * 2, sim.hero.unit.z + (sim.rng() - 0.5) * 2] : nearHero(sim, 7, ring, cx, cz)
      // Friendly fire: the horde under the shell is hurt as the hero is.
      strike(sim, x, z, SHELL_R, SHELL_WARN, 'bomb', '#ff9a4a', () => {
        crash(sim, 0, x, z, SHELL_R, HERO_SHARE)
        crash(sim, 1, x, z, SHELL_R, HORDE_SHARE)
      })
    }
    return null
  }
  // Chariots: round the sand, a small bomb at the hero now and then.
  for (const c of act.chariots) {
    c.a += c.dir * CHARIOT_SPEED * dt
    place(c, cx, cz)
    c.next -= dt
    if (c.next > 0) continue
    c.next = BOMB_EVERY
    const h = sim.hero.unit
    // Thrown ahead of where he is running.
    const tx = h.x + Math.sin(h.facing) * 1.2
    const tz = h.z + Math.cos(h.facing) * 1.2
    c.bomb = { x0: c.x, z0: c.z, x: tx, z: tz, t0: sim.time }
    strike(sim, tx, tz, BOMB_R, BOMB_WARN, 'bomb', '#ff7a3a', () => crash(sim, 0, tx, tz, BOMB_R, BOMB_SHARE), false)
  }
  return null
}

/** The wave is down: its pillars break and its gladiators bow out. */
export const closeAct = (sim: Sim, act: ArenaAct): void => {
  for (const p of act.pillars) sim.emit({ t: 'fx', id: 'burst:bomb', x: p.x, z: p.z, r: PILLAR_R, color: '#c8b89a' })
  if (act.pillars.length) for (const w of sim.walls) if (w.fx === 'spire' && w.dur >= 1e9) w.dur = 0
  for (const u of gladiatorsOf(sim, act)) {
    u.life = 0.01
    sim.emit({ t: 'fx', id: 'summon', x: u.x, z: u.z, color: '#e8c070' })
  }
}
