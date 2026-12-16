import {
  ALIGHT_S, BARREL_HIT, BARREL_WARN_M, FREE_HITS, HOP_LESSON_AHEAD, BOARD_S, BRAZIER_R, CARS_BEHIND, CART_ACCEL, CART_GRACE, CART_SPEED, CART_STUMBLE, GAP_HIT, GAP_LEN, HOP_GAP, HOP_S, LANE_OFFS, MOLE, RIDE_R, SEGMENTS, STRETCHES, bayGold, stashGold
} from '../data/undercroft'
import { face, inAttackRange, startAttack, stop } from './actors'
import { followStep, resetFollower } from './party'
import { dealDamage } from './combat'
import { plainStats } from './stats'
import { despawn } from './bosses/kit'
import { spawnEnemy } from './spawn'
import { LANE_X, ROOMS, UNDER_LAYOUT, type UnderLampRoom } from './undercroftMap'
import { BAY_LEN, BRAKE_Z, LOOT_BAYS, bayPurse, STOP_Z, TRAIN_Z, carPose, railAt, stretchZ, xoverStart } from './mineTrack'
import { CELL, SOLID_LOW, SOLID_ROUND, nearestOpen, setBlocks, setCellBit, type Block } from './grid'
import type { TrapState } from './tricks'
import type { Unit } from './types'
import { outOfReach, type Sim } from './world'
import type { LootDraw } from './world'

/**
 * ─── The Undercroft, as the sim plays it (roadmap #EXT-1) ────────────────────
 *
 * Phases: `corridor` (dark; braziers light as he passes; bats, a small chest, a pair of moles), `cart` (he climbs into the front car of the
 * waiting train and rides the rails: the lean throws the points at the next crossover, a hop clears a barrel or a gap), `stash` (three
 * chests, one behind a pressure plate), `warden` (the Tunnel Warden), `done`. The phase follows where the hero stands.
 * Everything that moves on its own is a pure function of the state, so a test steps the sim and reads it.
 */

export type UnderPhase = 'corridor' | 'cart' | 'stash' | 'warden' | 'done'
export interface Obstacle { kind: 'barrel' | 'gap'; x: number; z: number; len: number; hit: boolean; lane: number }
/** The cart's run: waiting at the station, climbing in, riding, braking and climbing out, done. */
export type CartStage = 'wait' | 'board' | 'ride' | 'alight' | 'done'
export interface CartState {
  stage: CartStage
  /** The hero is carried by the train (climbing in, riding, climbing out). */
  on: boolean
  done: boolean
  /** The hero stands by the front car and may ride (the Ride button). */
  ready: boolean
  /** The hero has reached the rails' room (the goal line says so). */
  station: boolean
  speed: number
  grace: number
  hits: number
  falls: number
  obstacles: Obstacle[]
  /** How far the front car has run (z). */
  z: number
  /** Seconds in the stage. */
  t: number
  /** The lane after each crossover (-1: not thrown yet), the lane the lean asks for, and the lean's key held. */
  route: number[]
  want: number
  leanLatch: boolean
  /** The knight has called the barrel of this stretch. */
  warned: boolean[]
  /** Seconds left in the air, and until the next hop may start. */
  air: number
  hopCd: number
  /** What is drawn: the rider's height (m) and the body's roll (rad). */
  lift: number
  lean: number
  /** Where the hero stood when he began to climb in or out. */
  from: { x: number; z: number }
}
export interface UnderState {
  phase: UnderPhase
  t: number
  /** `at`: the visit's second it caught (the view's light grows from it). */
  braziers: Array<{ x: number; z: number; lit: boolean; at?: number }>
  /** The lamp stands of the rooms past the corridor: each room's catch, one after the other, as the hero comes into it. */
  lamps: Array<{ x: number; z: number; room: UnderLampRoom; lit: boolean; at?: number }>
  /** When the last lamp caught (the next one waits `LAMP_GAP_S`). */
  lampAt?: number
  cart: CartState
  /** Chests opened in the stash, and the thieves (unit ids) who came for their purse once all three were plundered. */
  stash: { opened: number; thieves: number[] }
  warden: number
  /** Seconds since the warden fell (-1: standing). */
  won: number
  outcome: '' | 'won' | 'skipped'
  /** The freed teachers who came down with him (units), seconds since the drop, and when each line was last said. */
  teachers: number[]
  /** Where each teacher stood when the train was boarded or left. */
  tFrom: Array<{ x: number; z: number }>
  arrive: number
  said: Record<string, number>
  /** The bat flights already started (index into the layout's `bats`). */
  bats: boolean[]
  /** The thumps of the digging above already heard (index into `THUMPS`, #254). */
  thumps?: boolean[]
  /** The chalk picture a teacher is about to read (#254): its brazier's index and when it caught (-1: none waiting). */
  chalk?: { q: number; at: number }
  /** The loot bays beside the rails already passed (index into `LOOT_BAYS`, #254), and whether each one's purse was grabbed. */
  bays?: Array<0 | 2>
  /** The Bore Mole's peek as they land (#251): the staged mole (unit id, -1: not yet) and the seconds since it broke out. */
  peek: { id: number; t: number; done: boolean; mound: number; /** The hole it went in by has been opened. */ hole: boolean }
}

/** Every fire down there, lit or not: the corridor's braziers, then the rooms' lamp stands (the view's flames go by this order). */
export const underFires = (u: UnderState): ReadonlyArray<{ x: number; z: number; lit: boolean; at?: number }> => [...u.braziers, ...u.lamps]
/** Seconds between two lamps of a room catching. */
export const LAMP_GAP_S = 0.16

/** The teachers' comments (#EXT-12): who says it (index in `teachers`), the key of the line, and the seconds before it may be said again (0: once). */
export const UNDER_LINES = {
  arrive: { who: 0, key: 'dlg.bark.trainerAegis.under.1', gap: 0 },
  cart: { who: 3, key: 'dlg.bark.sbMasterIronmonk.cart.1', gap: 0 },
  hit: { who: 2, key: 'dlg.bark.sbMasterBeastcaller.hit.1', gap: 9 },
  // "Barrel ahead!": the knight, before each crossover that leads the train at a barrel as things stand.
  barrel: { who: 0, key: 'dlg.bark.trainerAegis.barrel.1', gap: 1.2 },
  clean: { who: 1, key: 'dlg.bark.trainerPyro.clean.1', gap: 0 },
  won: { who: 0, key: 'dlg.bark.trainerAegis.won.1', gap: 0 },
  // The gang's chalk pictures by the braziers (#254, suggestion 4): a teacher reads each one as its brazier catches.
  chalk0: { who: 1, key: 'dlg.bark.trainerPyro.tally.1', gap: 0 },
  chalk1: { who: 2, key: 'dlg.bark.sbMasterBeastcaller.trapdoor.1', gap: 0 },
  chalk2: { who: 3, key: 'dlg.bark.sbMasterIronmonk.hoard.1', gap: 0 },
  chalk3: { who: 0, key: 'dlg.bark.trainerAegis.fear.1', gap: 0 },
  chalk4: { who: 1, key: 'dlg.bark.trainerPyro.crown.1', gap: 0 }
} as const
export type UnderLine = keyof typeof UNDER_LINES

/**
 * Something is digging (#254): where the hero hears it, a dull thump in the rock with dust down the walls, louder each time as he
 * goes north (z: when he passes it). Two in the corridor, two on the ride (each just past a stretch's obstacles, before the next
 * crossover, where his eyes are free); none in the stash (the quiet before the arena); the arena's opening is the last and heaviest.
 */
/** How far (m, across) the rider may be from the outer lane's middle and still reach a bay's purse; on foot, how near he must come. */
export const BAY_GRAB = 0.8
export const BAY_REACH = 1.1

/**
 * The loot bays (#254, owner: lootable): each has a purse at its corner nearest the rails. Riding past it in the lane beside it, the
 * hero grabs it (a lean the stretch before, and a hop if that lane has a barrel); a purse he rode past stays, for a walk back.
 */
const grabPurses = (sim: Sim, riding: boolean): void => {
  const u = sim.under!
  const h = sim.hero.unit
  if (!h.alive) return
  const bays = u.bays ?? (u.bays = LOOT_BAYS.map(() => 0))
  LOOT_BAYS.forEach((b, k) => {
    if (bays[k] === 2) return
    const p = bayPurse(b)
    const near = LANE_X + LANE_OFFS[b.side < 0 ? 0 : LANE_OFFS.length - 1]!
    const reach = riding ? Math.abs(h.z - p.z) < 0.9 && Math.abs(h.x - near) <= BAY_GRAB : Math.hypot(h.x - p.x, h.z - p.z) <= BAY_REACH
    if (!reach) return
    bays[k] = 2
    const gold = bayGold(sim.level)
    sim.hero.gold += gold
    sim.emit({ t: 'under', id: 'loot', n: k, x: p.x, z: p.z })
    sim.emit({ t: 'purse', x: h.x, z: h.z, gold })
  })
}

export const THUMPS: readonly number[] = [
  (ROOMS.corridor.j1 - 18 + 0.5) * CELL,
  (ROOMS.corridor.j1 - 31 + 0.5) * CELL,
  stretchZ(1) - 3,
  stretchZ(4) - 3
]

/** The four teachers of the cage: who they are (looks) and where they stand round the hero. */
const TEACHERS = ['trainerAegis', 'trainerPyro', 'sbMasterBeastcaller', 'sbMasterIronmonk'] as const
/**
 * The teachers chip in (they are his party): each fights the nearest awake foe near him with its own basic blow, a twentieth of
 * the hero's (`TEACHER_SHARE` of his base damage, read every step, so a new weapon shows), and never the last blow (`Unit.spares`):
 * the corridor's moles and the stash's thieves are still his to kill, and every kill pays him. Nobody aims at them (NPCs). The
 * Tunnel Warden is his alone: through that fight they wait back in the rails' room, out of the picture.
 */
export const TEACHER_SHARE = 1 / 20
/** They join a fight with a foe this near the hero (m). */
export const TEACHER_ENGAGE_R = 9
/** Each teacher's own way of fighting: the Aegis and the iron monk up close, the pyromancer with a bolt, the beast caller with a thorn dart. */
const TEACHER_ARMS = [
  { style: 'melee', range: 1.8, interval: 1.3, type: 'physical' },
  { style: 'magic', range: 6, interval: 1.6, type: 'fire' },
  { style: 'magic', range: 6, interval: 1.7, type: 'poison' },
  { style: 'melee', range: 1.6, interval: 1.0, type: 'physical' }
] as const
/** Where they wait while the warden fights (the rails' room, beside the track, well out of the arena's picture). */
export const teacherWait = (k: number): { x: number; z: number } => ({ x: LANE_X + (k % 2 ? 3 : -3), z: (ROOMS.cart.j0 + 6 + (k >> 1) * 1.6) * CELL })
/** How long the fall into the Undercroft takes (s), and how high it begins (m). */
export const DROP_S = 1
export const DROP_H = 7

const say = (sim: Sim, line: UnderLine): boolean => {
  const u = sim.under!
  const l = UNDER_LINES[line]
  const last = u.said[line]
  if (last !== undefined && (l.gap === 0 || u.t - last < l.gap)) return false
  const id = u.teachers[l.who]
  const t = id !== undefined ? sim.get(id) : undefined
  if (!t?.alive) return false
  u.said[line] = u.t
  sim.emit({ t: 'bark', unit: t.id, key: l.key })
  return true
}

/** A chalk picture is read this long after its brazier catches (s: the picture fades up first), only when no teacher has spoken for
 *  `CHALK_QUIET` s, and not at all once `CHALK_GIVE_UP` s have passed (the hero has walked on). */
export const CHALK_AFTER = 1.1
export const CHALK_QUIET = 3.5
export const CHALK_GIVE_UP = 7

const stepChalk = (sim: Sim, u: UnderState): void => {
  const c = u.chalk
  if (!c || c.q < 0) return
  const waited = u.t - c.at
  if (waited < CHALK_AFTER) return
  if (waited > CHALK_GIVE_UP || u.phase !== 'corridor') { c.q = -1; return }
  const lastSaid = Math.max(-Infinity, ...Object.values(u.said))
  if (u.t - lastSaid < CHALK_QUIET) return
  say(sim, `chalk${c.q}` as UnderLine)
  c.q = -1
}

/** The lanes' obstacles: in each stretch between two crossovers, a barrel or a gap in a lane (or two, with the middle lane left free). */
export const laneObstacles = (): Obstacle[] => {
  const out: Obstacle[] = []
  STRETCHES.forEach((list, k) => {
    for (const o of list) out.push({ kind: o.kind, x: LANE_X + LANE_OFFS[o.lane]!, z: stretchZ(k), len: o.kind === 'gap' ? GAP_LEN : 1.4, hit: false, lane: o.lane })
  })
  return out
}

export const armUndercroft = (sim: Sim): void => {
  const L = UNDER_LAYOUT
  // The stash: three chests, the third behind a pressure plate; the gold shows why he left the road.
  const lvl = sim.level
  L.chests.forEach((c, k) => {
    const loot: LootDraw[] = [{ kind: 'gold', gold: stashGold(lvl, k), u: 0, item: '' }]
    if (k === 1) loot.push({ kind: 'potion', gold: 0, u: 0, item: '' })
    sim.chests.push({
      id: sim.chests.length, x: c.x, z: c.z, sx: c.sx, sz: c.sz, tier: k === 2 ? 'gold' : 'iron', role: 'nook', state: 'closed', door: -1, guard: -1, loot, special: '', openedAt: 0
    })
  })
  // A small chest in the corridor, for the walk up: a few coins and now and then a potion.
  sim.chests.push({
    id: sim.chests.length, x: L.nook.x, z: L.nook.z, sx: L.nook.sx, sz: L.nook.sz, tier: 'wood', role: 'nook', state: 'closed', door: -1, guard: -1,
    loot: [{ kind: 'gold', gold: Math.round(stashGold(lvl, 0) * 0.45), u: 0, item: '' }, { kind: 'potion', gold: 0, u: 0, item: '' }], special: '', openedAt: 0
  })
  const trap: TrapState = { x: L.plate.x, z: L.plate.z, r: 1.7, state: 'armed', t: 0, dwell: 0 }
  sim.tricks = { pots: [], lanes: [], galleries: [], traps: [trap] }
  // A brazier is a thing one walks round, not through.
  for (const b of L.braziers) setCellBit(sim.grid, Math.floor(b.x / CELL), Math.floor(b.z / CELL), SOLID_LOW | SOLID_ROUND, true)
  for (const b of L.lamps) setCellBit(sim.grid, Math.floor(b.x / CELL), Math.floor(b.z / CELL), SOLID_LOW | SOLID_ROUND, true)
  // The card table and the stash's branded crates (#254) are walked round.
  setCellBit(sim.grid, Math.floor(L.game.x / CELL), Math.floor(L.game.z / CELL), SOLID_LOW | SOLID_ROUND, true)
  for (const c of L.crates) setCellBit(sim.grid, Math.floor(c.x / CELL), Math.floor(c.z / CELL), SOLID_LOW, true)
  // And the smith's winch by the way out: two posts and a drum, a cell wide (the hero used to walk through it).
  setCellBit(sim.grid, Math.floor(L.winch.x / CELL), Math.floor(L.winch.z / CELL), SOLID_LOW, true)
  // So is a bay of the robbed caravans' loot beside the rails (#254): its cells by the wall.
  for (const b of LOOT_BAYS) {
    const i = Math.floor(b.x / CELL)
    for (let j = Math.floor((b.z - BAY_LEN / 2) / CELL); j <= Math.floor((b.z + BAY_LEN / 2) / CELL); j++) setCellBit(sim.grid, i, j, SOLID_LOW, true)
  }
  // Two moles dig up in the corridor: a pair of small, slow biters for the long walk, no threat to anyone with a weapon.
  for (const m of L.moles) spawnEnemy(sim, 'cragMole', m.x, m.z, -1)
  // The freed teachers come down with him (#EXT-1): they follow and comment (#EXT-12). Nobody aims at an NPC.
  const teachers: number[] = TEACHERS.map((look, k) => {
    const arms = TEACHER_ARMS[k % TEACHER_ARMS.length]!
    const t = sim.addUnit({ kind: look, team: 0, rank: 'npc', level: 1, x: L.start.x + (k - 1.5) * 1.3, z: L.start.z + 2 + (k % 2) * 0.8, r: 0.3, h: 1.45, s: plainStats({ hp: 1000, dmg: 0, speed: 4.4, style: arms.style, range: arms.range, interval: arms.interval, type: arms.type }), facing: Math.PI })
    t.crowd = true
    t.spares = true
    t.stunt = { lift: DROP_H, flip: 0 }
    return t.id
  })
  sim.hero.unit.stunt = { lift: DROP_H, flip: 0 }
  sim.under = {
    teachers, tFrom: teachers.map(() => ({ x: 0, z: 0 })), arrive: 0, said: {}, bats: L.bats.map(() => false), thumps: THUMPS.map(() => false), bays: LOOT_BAYS.map(() => 0), peek: { id: -1, t: 0, done: false, mound: 0, hole: false },
    phase: 'corridor', t: 0,
    braziers: L.braziers.map(b => ({ ...b, lit: false })),
    lamps: L.lamps.map(b => ({ ...b, lit: false })),
    cart: {
      stage: 'wait', on: false, done: false, ready: false, station: false, speed: 0, grace: 0, hits: 0, falls: 0, obstacles: laneObstacles(), z: TRAIN_Z, t: 0,
      route: Array.from({ length: SEGMENTS }, () => -1), warned: Array.from({ length: SEGMENTS }, () => false), want: 1, leanLatch: false, air: 0, hopCd: 0, lift: 0, lean: 0, from: { x: 0, z: 0 }
    },
    stash: { opened: 0, thieves: [] }, warden: -1, won: -1, outcome: ''
  }
  // The waiting train is a thing to walk round.
  parkTrain(sim, TRAIN_Z, true)
  layBlocks(sim)
}

/** Half the width and half the length (m) a car keeps a body's middle out of, and the same for a barrel on the lanes. */
export const CAR_BLOCK = { w: 1.0, l: 1.42 } as const
export const BARREL_BLOCK = 0.7
/**
 * What stops a body exactly where it stands (`Grid.blocks`, the hero's and the teachers'): the standing train's cars and the barrels
 * on the lanes. The cars' cells alone (`parkTrain`) let a hero who came at them between two cell middles walk into a car, and the
 * barrels stopped nobody on foot (owner, 2026-12-14). While the train carries him there are none: it runs through its own barrels.
 */
const layBlocks = (sim: Sim): void => {
  const c = sim.under!.cart
  const blocks: Block[] = []
  if (!c.on) {
    for (let j = 0; j <= CARS_BEHIND; j++) {
      const q = carPose(c.route, c.z, j, 0)
      blocks.push({ x0: q.x - CAR_BLOCK.w, x1: q.x + CAR_BLOCK.w, z0: q.z - CAR_BLOCK.l, z1: q.z + CAR_BLOCK.l })
    }
    for (const o of c.obstacles) {
      if (o.kind === 'barrel' && !o.hit) blocks.push({ x0: o.x - BARREL_BLOCK, x1: o.x + BARREL_BLOCK, z0: o.z - BARREL_BLOCK, z1: o.z + BARREL_BLOCK })
    }
  }
  setBlocks(sim.grid, blocks)
}

/** The stash's chests, and the thieves that answer the plundering of all of them (a pair of knife-men and an archer). */
export const STASH_CHESTS = 3
export const THIEVES = ['bandit', 'bandit', 'banditArcher'] as const

/** The thieves step out of the dark at the stash's southern door, behind the hero, and go for him. */
const sendThieves = (sim: Sim): void => {
  const u = sim.under!
  const room = ROOMS.stash
  const out: [number, number] = [0, 0]
  THIEVES.forEach((kind, k) => {
    const i = room.i0 + 3 + k * Math.floor((room.i1 - room.i0 - 6) / 2)
    const x = (i + 0.5) * CELL
    const z = (room.j1 - 1.5) * CELL
    if (!nearestOpen(sim.grid, x, z, out)) { out[0] = x; out[1] = z }
    const t = spawnEnemy(sim, kind, out[0], out[1], -1)
    if (!t) return
    t.awake = true
    t.targetId = sim.hero.unit.id
    u.stash.thieves.push(t.id)
    sim.emit({ t: 'fx', id: 'summon', x: t.x, z: t.z, color: '#b8a070' })
  })
}

/**
 * The Bore Mole shows itself (#251): half a second after they land it breaks out of the entry hall's east wall, hops across the hall to the
 * corridor's mouth and dives, its mound running on up the corridor: the reason for the hole they fell through, and a way to follow. Not a
 * film: the hero walks all through it, and may be looking the other way. The mole is a staged unit on the hero's side that nobody can touch.
 */
export const PEEK = { at: 0.6, hop: 1.3, sink: 0.45, run: 2.6, speed: 9 } as const

const stepPeek = (sim: Sim, u: UnderState, dt: number): void => {
  const k = u.peek
  if (k.done) return
  const L = UNDER_LAYOUT.peek
  const t = u.t - DROP_S - PEEK.at
  if (t < 0) return
  let m = k.id >= 0 ? sim.get(k.id) : undefined
  if (!m) {
    m = sim.addUnit({ kind: 'boreMole', team: 0, rank: 'npc', level: 1, x: L.from.x, z: L.from.z, r: 0.9, h: 1.7, s: plainStats({ hp: 1e6, dmg: 0, speed: 0 }), facing: -Math.PI / 2 })
    m.crowd = true
    m.truce = true
    k.id = m.id
    k.t = 0
    sim.emit({ t: 'fx', id: 'burst:rock', x: L.from.x - 1.5, z: L.from.z, r: 3.4, color: '#8a7a70', sfx: 'rockfall' })
    sim.emit({ t: 'fx', id: 'quake', x: L.from.x - 1.5, z: L.from.z, r: 5, color: '#8a7a70', sfx: 'wardenSlam' })
    sim.emit({ t: 'under', id: 'peek', n: 0, x: L.from.x, z: L.from.z })
  }
  k.t += dt
  const at = k.t
  if (at < PEEK.hop) {
    // Out of the wall in an arc, across the hall.
    const f = at / PEEK.hop
    m.x = m.px = L.from.x + (L.dive.x - L.from.x) * f
    m.z = m.pz = L.from.z + (L.dive.z - L.from.z) * f
    // Over the hall in an arc, the drill tipping toward the floor where it will go in.
    m.stunt = { lift: Math.sin(f * Math.PI) * 1.3, flip: 0, pitch: 1.32 * Math.max(0, (f - 0.55) / 0.45) }
    m.facing = Math.atan2(L.dive.x - L.from.x, L.dive.z - L.from.z)
    m.anim = 'walk'
    return
  }
  const a = at - PEEK.hop
  if (a < PEEK.sink) {
    // Into the floor.
    m.x = m.px = L.dive.x
    m.z = m.pz = L.dive.z
    m.stunt = { lift: -3.2 * (a / PEEK.sink), flip: 0, pitch: 1.32 }
    if (!k.hole) {
      // The drill bores it: a hole breaks open in the floor, cracks running out of it, and it stays three seconds.
      k.hole = true
      sim.emit({ t: 'fx', id: 'hole', x: m.x, z: m.z, r: MOLE.dive.holeR * 1.15, dur: MOLE.dive.hole, sfx: '-' })
      sim.emit({ t: 'fx', id: 'burst:rock', x: m.x, z: m.z, r: 2.6, color: '#8a7a70', sfx: 'rockfall' })
    }
    return
  }
  const r = a - PEEK.sink
  if (r < PEEK.run) {
    // The mound runs up the corridor, rock bursting over it, and goes.
    m.stunt = { lift: -3.2, flip: 0 }
    const f = Math.min(1, (r * PEEK.speed) / Math.max(1, Math.abs(L.dive.z - L.trail.z)))
    m.x = m.px = L.dive.x + (L.trail.x - L.dive.x) * f
    m.z = m.pz = L.dive.z + (L.trail.z - L.dive.z) * f
    k.mound -= dt
    if (k.mound <= 0) { k.mound = 0.11; sim.emit({ t: 'fx', id: 'mound', x: m.x, z: m.z, r: 0.9, dur: 1.0, sfx: '-' }) }
    return
  }
  despawn(sim, m)
  k.done = true
}

/**
 * Where the world map's chevrons lead on the Undercroft's way (#251), so nobody is left alone in the dark: the front car of the waiting
 * train, then the stash's chests that are still shut, then the arena's door. Null: nothing to point at (the ride, the fight).
 */
export const underTarget = (sim: Sim): { x: number; z: number } | null => {
  const u = sim.under
  if (!u || u.cart.on || u.phase === 'done' || u.phase === 'warden' || u.phase === 'cart' && u.cart.stage !== 'done') return null
  const h = sim.hero.unit
  const L = UNDER_LAYOUT
  if (u.cart.stage === 'wait') return { x: carPose(u.cart.route, TRAIN_Z, 0, 0).x, z: TRAIN_Z }
  if (u.phase === 'stash' || u.cart.stage === 'done' || u.cart.stage === 'alight') {
    let best: { x: number; z: number } | null = null
    let bd = Infinity
    for (const c of sim.chests) {
      if (c.state === 'open' || c.tier === 'wood') continue
      const d = Math.hypot(c.sx - h.x, c.sz - h.z)
      if (d < bd) { bd = d; best = { x: c.sx, z: c.sz } }
    }
    if (best) return best
    return { x: L.exit.x, z: (ROOMS.warden.j1 + 2) * CELL }
  }
  return null
}

export const underOver = (sim: Sim): boolean => !!sim.under && sim.under.phase === 'done'

const hurt = (sim: Sim, share: number): void => {
  const h = sim.hero.unit
  dealDamage(sim, null, h, h.s.maxHp * share, { type: 'true', canCrit: false, echo: true })
}

const smooth = (k: number): number => k * k * (3 - 2 * k)
const clamp01 = (k: number): number => (k < 0 ? 0 : k > 1 ? 1 : k)

/** The seat of teacher `k` (two to a car, in the cars behind the hero's): where he stands, as the train runs. */
const seatOf = (u: UnderState, k: number): { x: number; z: number; yaw: number; lean: number } => {
  const c = u.cart
  const p = carPose(c.route, c.z, 1 + (k >> 1), c.speed / CART_SPEED)
  return { x: p.x + (k % 2 ? 0.34 : -0.34), z: p.z, yaw: p.yaw, lean: p.lean }
}

/**
 * The parked train is a thing to walk round, not through: the cells under its cars (the waiting train; the train where it stopped) are
 * solid while it stands, so the hero, the teachers and their paths go round it. Only the cells whose middle lies under a car (a little
 * wider than the car) are taken, so nobody standing beside it is caught inside a cell.
 */
const parkTrain = (sim: Sim, z: number, on: boolean): void => {
  const c = sim.under!.cart
  for (let j = 0; j <= CARS_BEHIND; j++) {
    const p = carPose(c.route, z, j, 0)
    for (let i = Math.floor((p.x - 1.4) / CELL); i <= Math.floor((p.x + 1.4) / CELL); i++) {
      for (let k = Math.floor((p.z - 1.6) / CELL); k <= Math.floor((p.z + 1.6) / CELL); k++) {
        const cx = (i + 0.5) * CELL
        const cz = (k + 0.5) * CELL
        if (Math.abs(cx - p.x) <= 0.95 && Math.abs(cz - p.z) <= 1.25) setCellBit(sim.grid, i, k, SOLID_LOW, on)
      }
    }
  }
}

/** The hero stands by the front car and may climb in now. */
export const canRide = (sim: Sim): boolean => !!sim.under && sim.under.cart.ready && sim.hero.unit.alive

/** Climb into the front car (the Ride button); the freed teachers hop into the cars behind. */
export const boardCart = (sim: Sim): boolean => {
  const u = sim.under
  if (!u || !canRide(sim)) return false
  const c = u.cart
  const h = sim.hero.unit
  parkTrain(sim, TRAIN_Z, false)
  c.stage = 'board'
  c.t = 0
  c.on = true
  c.ready = false
  c.from = { x: h.x, z: h.z }
  layBlocks(sim)
  u.phase = 'cart'
  h.hasGoal = false
  stop(h)
  sim.hero.order = { kind: 'none', targetId: 0, x: h.x, z: h.z }
  u.teachers.forEach((id, k) => { const t = sim.get(id); if (t) { u.tFrom[k] = { x: t.x, z: t.z }; stop(t) } })
  say(sim, 'cart')
  sim.emit({ t: 'under', id: 'board', n: 0, x: h.x, z: h.z })
  return true
}

/**
 * A lean toward one side (-1 left, +1 right): the next crossover is asked for the lane that way, one lane at a time. The keys' A / D,
 * the stick, a tap on one side of the cart and a drag to one side all end here, so no way of playing is left out of the ride.
 */
export const cartLean = (sim: Sim, dir: number): boolean => {
  const c = sim.under?.cart
  if (!c || c.stage !== 'ride' || dir === 0) return false
  c.want = Math.max(0, Math.min(2, c.want + (dir > 0 ? 1 : -1)))
  return true
}

/**
 * The hop lesson's moment (#playtest-weakspots #6): the train rolls, the hop is ready, and the next thing on the rails in the hero's
 * own lane is just ahead, close enough that a hop now carries him over it.
 */
export const hopLessonDue = (sim: Sim): boolean => {
  const c = sim.under?.cart
  if (!c || c.stage !== 'ride' || c.air > 0 || c.hopCd > 0 || c.grace > 0) return false
  const hu = sim.hero.unit
  for (const o of c.obstacles) {
    if (o.hit || Math.abs(hu.x - o.x) > 1.0) continue
    const d = hu.z - o.z - (o.len / 2 + 0.3)
    if (d > 0 && d <= HOP_LESSON_AHEAD) return true
  }
  return false
}

/** The hop (the dodge key on the cart): the whole train lifts for a moment, over a barrel or a gap. */
export const cartHop = (sim: Sim): boolean => {
  const c = sim.under?.cart
  if (!c || c.stage !== 'ride' || c.air > 0 || c.hopCd > 0) return false
  c.air = HOP_S
  c.hopCd = HOP_GAP
  sim.emit({ t: 'under', id: 'hop', n: 0, x: LANE_X, z: c.z })
  return true
}

/** A teacher's share of a fight (on foot, never the warden's): true while it is fighting (walking up to a foe or striking it). */
const teacherFight = (sim: Sim, t: Unit, k: number, dt: number): boolean => {
  const h = sim.hero.unit
  // A blow under way finishes where it stands.
  if (t.action) return true
  if (!h.alive || h.noFight) { t.targetId = 0; return false }
  const fair = (e: Unit | undefined): e is Unit => !!e && e.alive && e.team === 1 && e.awake && e.rank !== 'npc' && e.rank !== 'boss' && !outOfReach(e)
  let foe: Unit | undefined = sim.live(t.targetId)
  if (!fair(foe) || Math.hypot(foe.x - h.x, foe.z - h.z) > TEACHER_ENGAGE_R + 3) foe = undefined
  if (!foe) {
    let bd = TEACHER_ENGAGE_R
    for (const e of sim.units) {
      if (!fair(e)) continue
      const d = Math.hypot(e.x - h.x, e.z - h.z)
      if (d < bd) { bd = d; foe = e }
    }
  }
  if (!foe) { t.targetId = 0; return false }
  t.targetId = foe.id
  t.s.baseDmg = h.s.baseDmg * TEACHER_SHARE
  if (inAttackRange(sim, t, foe)) {
    stop(t)
    face(t, foe.x, foe.z)
    startAttack(sim, t, foe, t.s.atkStyle === 'melee' ? 0.3 : 0.25)
    if (!t.action) t.anim = 'idle'
    return true
  }
  // Up to it: a fighter to its own place on a ring round the foe, a caster to a few steps short of it.
  const a = k * 1.7 + 0.6
  const ring = t.s.atkStyle === 'melee' ? foe.r + t.r + 0.3 : t.s.atkRange * 0.7
  followStep(sim, t, k, dt, { x: foe.x + Math.cos(a) * ring, z: foe.z + Math.sin(a) * ring }, foe)
  return true
}

/** The teachers follow the hero: behind him on foot, hopping into the cars when the train is boarded, out of them when it stops. */
const stepTeachers = (sim: Sim, dt: number): void => {
  const u = sim.under!
  const h = sim.hero.unit
  const c = u.cart
  u.teachers.forEach((id, k) => {
    const t = sim.get(id)
    if (!t) return
    if (c.stage === 'board' || c.stage === 'ride' || c.stage === 'alight') {
      const seat = seatOf(u, k)
      const lift = 0.5 + (c.stage === 'ride' && c.air > 0 ? Math.sin(Math.PI * (1 - c.air / HOP_S)) * 0.7 : 0)
      t.facing = Math.PI
      stop(t)
      resetFollower(t)
      if (c.stage === 'board') {
        // Each hops in after the one before, in an arc over the car's side.
        const p = clamp01((c.t - 0.12 - k * 0.14) / 0.62)
        const from = u.tFrom[k]!
        t.x = from.x + (seat.x - from.x) * smooth(p)
        t.z = from.z + (seat.z - from.z) * smooth(p)
        t.stunt = { lift: lift * smooth(p) + Math.sin(Math.PI * p) * 1.15, flip: 0, lean: 0 }
        t.anim = p > 0 && p < 1 ? 'cast' : 'idle'
      } else if (c.stage === 'ride') {
        t.x = seat.x
        t.z = seat.z
        t.stunt = { lift, flip: 0, lean: -seat.lean * 0.9 }
        t.anim = 'idle'
      } else {
        // The train has stopped: out over the side onto the platform, left and right.
        const p = clamp01((c.t - 0.1 - k * 0.12) / 0.55)
        const out = { x: LANE_X + (k % 2 ? 3.5 : -3.5), z: seat.z - 0.5 }
        t.x = seat.x + (out.x - seat.x) * smooth(p)
        t.z = seat.z + (out.z - seat.z) * smooth(p)
        t.stunt = p >= 1 ? undefined : { lift: 0.5 * (1 - p) + Math.sin(Math.PI * p) * 1.0, flip: 0, lean: 0 }
        t.anim = p > 0 && p < 1 ? 'cast' : 'idle'
      }
      return
    }
    if (t.stunt && u.arrive >= DROP_S) t.stunt = undefined
    // On foot: each in a place of their own (never one line), setting off and slowing to a stand like people (`party.ts`), and
    // chipping in when a foe comes near him. While the warden fights they wait back in the rails' room, out of the picture: his fight.
    if (u.phase === 'warden') { t.targetId = 0; followStep(sim, t, k, dt, teacherWait(k), h); return }
    if (teacherFight(sim, t, k, dt)) return
    followStep(sim, t, k, dt)
  })
}

/** The hero rides in the front car: held to where the car is, in the car's height and lean. */
/**
 * (The riders' `px`/`pz` are NOT set to where they now are: the view draws a body between its last step and this one, and a body held
 * to its step stutters beside a camera that moves smoothly. Their pose stays idle whatever their speed.)
 */
const seatHero = (sim: Sim): void => {
  const c = sim.under!.cart
  const hu = sim.hero.unit
  const p = carPose(c.route, c.z, 0, c.speed / CART_SPEED)
  hu.x = p.x
  hu.z = c.z
  hu.vx = hu.vz = 0
  hu.facing = Math.PI
  c.lean = p.lean
  c.lift = 0.5 + (c.air > 0 ? Math.sin(Math.PI * (1 - c.air / HOP_S)) * 0.7 : 0)
  hu.stunt = { lift: c.lift, flip: 0, lean: -p.lean * 0.9 }
}

const stepCart = (sim: Sim, dt: number): void => {
  const u = sim.under!
  const c = u.cart
  const h = sim.hero
  const hu = h.unit
  c.t += dt
  hu.noFight = true
  h.order = { kind: 'none', targetId: 0, x: hu.x, z: hu.z }
  if (c.stage === 'board') {
    // He climbs in over the car's side; the others after him; then the train rolls.
    const p = clamp01(c.t / (BOARD_S * 0.7))
    const seat = carPose(c.route, c.z, 0, 0)
    hu.x = c.from.x + (seat.x - c.from.x) * smooth(p)
    hu.z = c.from.z + (seat.z - c.from.z) * smooth(p)
    hu.facing = Math.PI
    hu.stunt = { lift: 0.5 * smooth(p) + Math.sin(Math.PI * p) * 1.1, flip: 0, lean: 0 }
    hu.anim = p > 0 && p < 1 ? 'cast' : 'idle'
    if (c.t >= BOARD_S) {
      c.stage = 'ride'
      c.t = 0
      c.speed = 0.8
      sim.emit({ t: 'under', id: 'cartStart', n: 0, x: hu.x, z: hu.z })
    }
    return
  }
  if (c.stage === 'alight') {
    // Out over the side onto the platform; the cars stand where they stopped.
    const p = clamp01((c.t - 0.05) / (ALIGHT_S * 0.7))
    const seat = carPose(c.route, c.z, 0, 0)
    const to = { x: seat.x + 3.3, z: STOP_Z - 1.8 }
    hu.x = seat.x + (to.x - seat.x) * smooth(p)
    hu.z = seat.z + (to.z - seat.z) * smooth(p)
    hu.stunt = p >= 1 ? undefined : { lift: 0.5 * (1 - p) + Math.sin(Math.PI * p) * 1.0, flip: 0, lean: 0 }
    hu.anim = p > 0 && p < 1 ? 'cast' : 'idle'
    if (c.t >= ALIGHT_S) {
      c.stage = 'done'
      c.on = false
      c.done = true
      parkTrain(sim, c.z, true)
      layBlocks(sim)
      hu.noFight = false
      hu.stunt = undefined
      u.phase = 'stash'
      if (c.hits + c.falls === 0) say(sim, 'clean')
      sim.emit({ t: 'under', id: 'cartEnd', n: 1, x: hu.x, z: hu.z })
    }
    return
  }
  // Riding. A hurt rider slows, then the train speeds up again; at the end the brakes bite.
  c.grace = Math.max(0, c.grace - dt)
  c.hopCd = Math.max(0, c.hopCd - dt)
  const wasAir = c.air > 0
  c.air = Math.max(0, c.air - dt)
  if (wasAir && c.air === 0) sim.emit({ t: 'under', id: 'hopLand', n: 0, x: hu.x, z: hu.z })
  const left = c.z - STOP_Z
  const target = c.z < BRAKE_Z ? Math.max(1.6, CART_SPEED * Math.min(1, left / (BRAKE_Z - STOP_Z))) : CART_SPEED
  c.speed += (target - c.speed) * Math.min(1, dt * (c.z < BRAKE_Z ? 5 : CART_ACCEL * 0.5))
  c.z -= c.speed * dt
  // The lean: a press to one side asks the next crossover for the lane that way (one lane a crossover).
  const sx = h.stickX
  if (Math.abs(sx) < 0.3) c.leanLatch = false
  else if (!c.leanLatch) {
    c.leanLatch = true
    cartLean(sim, sx)
  }
  // The points are thrown as the car reaches a crossover.
  for (let k = 0; k < SEGMENTS; k++) {
    if (c.route[k]! >= 0 || c.z > xoverStart(k)) continue
    const from = k === 0 ? 1 : c.route[k - 1]!
    const to = from + Math.sign(c.want - from)
    c.route[k] = to
    if (to !== from) sim.emit({ t: 'under', id: 'switch', n: to, x: LANE_X + LANE_OFFS[to]!, z: c.z })
  }
  // "Barrel ahead!": the next crossover still to be thrown would lead the train (by the lean asked for now) into a lane with a
  // barrel in it. Called once a stretch, as soon as that crossover is `BARREL_WARN_M` off.
  for (let k = 0; k < SEGMENTS; k++) {
    if (c.route[k]! >= 0) continue
    if (!c.warned[k] && c.z - xoverStart(k) <= BARREL_WARN_M) {
      const from = k === 0 ? 1 : c.route[k - 1]!
      const to = from + Math.sign(c.want - from)
      if (STRETCHES[k]!.some(o => o.lane === to) && say(sim, 'barrel')) c.warned[k] = true
    }
    break
  }
  seatHero(sim)
  if (hu.anim !== 'cast') hu.anim = 'idle'
  for (const o of c.obstacles) {
    if (o.hit) continue
    const dz = Math.abs(hu.z - o.z)
    if (dz > o.len / 2 + 0.3) { if (hu.z < o.z - o.len) o.hit = true; continue }
    if (Math.abs(hu.x - o.x) > 1.0) continue
    if (c.air > 0 || c.grace > 0) continue
    o.hit = true
    c.grace = CART_GRACE
    c.speed *= CART_STUMBLE
    say(sim, 'hit')
    // The first knocks are a lesson, not a wound (#playtest-weakspots #6).
    const free = c.hits + c.falls < FREE_HITS
    if (o.kind === 'barrel') { c.hits++; if (!free) hurt(sim, BARREL_HIT); sim.emit({ t: 'under', id: 'barrel', n: c.hits, x: o.x, z: o.z }) }
    else { c.falls++; if (!free) hurt(sim, GAP_HIT); sim.emit({ t: 'under', id: 'gap', n: c.falls, x: hu.x, z: o.z }) }
  }
  grabPurses(sim, true)
  if (c.z <= STOP_Z + 0.05 || (c.z < BRAKE_Z && c.speed < 1.7 && left < 1)) {
    c.stage = 'alight'
    c.t = 0
    c.speed = 0
    c.z = Math.max(c.z, STOP_Z)
    c.air = 0
    sim.emit({ t: 'under', id: 'cartEnd', n: 0, x: hu.x, z: hu.z })
  }
}

export const stepUndercroft = (sim: Sim, dt: number): void => {
  const u = sim.under
  if (!u || u.phase === 'done') {
    if (u && sim.hero) sim.hero.unit.noFight = false
    return
  }
  const h = sim.hero.unit
  u.t += dt
  const L = UNDER_LAYOUT
  // The fall in: he drops from the hole above and lands in a cloud of dust, the teachers after him.
  if (u.arrive < DROP_S) {
    const wasAir = u.arrive === 0
    u.arrive += dt
    const k = Math.min(1, u.arrive / DROP_S)
    const lift = DROP_H * (1 - k * k)
    h.stunt = k < 1 ? { lift, flip: 0 } : undefined
    u.teachers.forEach((id, i) => { const t = sim.get(id); if (t) t.stunt = k < 1 ? { lift: Math.max(0, DROP_H * (1 - Math.min(1, k * 1.1 - i * 0.04) ** 2)), flip: 0 } : undefined })
    h.noFight = true
    if (wasAir) sim.emit({ t: 'under', id: 'drop', n: 0, x: h.x, z: h.z })
    if (k >= 1) sim.emit({ t: 'under', id: 'land', n: 0, x: h.x, z: h.z })
    return
  }
  if (u.t < DROP_S + 2.5 && u.phase === 'corridor') say(sim, 'arrive')
  stepPeek(sim, u, dt)
  const c = u.cart
  h.noFight = c.on
  // The braziers catch as he passes.
  for (const b of u.braziers) {
    if (!b.lit && Math.hypot(b.x - h.x, b.z - h.z) < BRAZIER_R) {
      b.lit = true
      b.at = u.t
      const q = u.braziers.indexOf(b)
      sim.emit({ t: 'under', id: 'brazier', n: q, x: b.x, z: b.z })
      // Its chalk picture fades up in the light; a teacher reads it (a later brazier's picture takes the place of one not yet read).
      u.chalk = { q, at: u.t }
    }
  }
  stepChalk(sim, u)
  if (!c.on) grabPurses(sim, false)
  // The bats stir as he walks by: a flight each, from behind him, across the picture and away.
  if (u.phase === 'corridor') {
    L.bats.forEach((z, i) => {
      if (u.bats[i] || h.z > z) return
      u.bats[i] = true
      sim.emit({ t: 'under', id: 'bats', n: i, x: h.x, z: h.z })
    })
  }
  // The digging above (#254): a thump as he passes each mark, on foot or on the cart; nothing more in the stash.
  if (u.phase === 'corridor' || u.phase === 'cart') {
    THUMPS.forEach((z, i) => {
      if (!u.thumps || u.thumps[i] || h.z > z) return
      u.thumps[i] = true
      sim.emit({ t: 'under', id: 'thump', n: i, x: h.x, z: h.z })
    })
  }
  // The rails' room: the train waits at its station; the Ride button shows when he stands by the front car.
  if (u.phase === 'corridor') {
    c.station = h.z < TRAIN_Z + 14
    c.ready = c.stage === 'wait' && h.alive && Math.hypot(h.x - carPose(c.route, TRAIN_Z, 0, 0).x, h.z - TRAIN_Z) < RIDE_R
  } else c.ready = false
  // On foot down the rails (he never took the train; owner, 2026-12-14: the goal never moved on): the stash is the stash however
  // he came to it. The train stays at its station.
  if (u.phase === 'corridor' && !c.on && h.alive && h.z < (ROOMS.stash.j1 + 1) * CELL) u.phase = 'stash'
  // The rooms' lamps: there is no light down there but fire, so each room he comes into has its stands catch, one after the other.
  const reached = (room: UnderLampRoom): boolean => (room === 'station' ? c.station || u.phase !== 'corridor' : room === 'stash' ? u.phase === 'stash' || u.phase === 'warden' : u.phase === 'warden')
  if (u.t - (u.lampAt ?? -Infinity) >= LAMP_GAP_S) {
    const k = u.lamps.findIndex(b => !b.lit && reached(b.room))
    if (k >= 0) {
      const b = u.lamps[k]!
      b.lit = true
      b.at = u.lampAt = u.t
      sim.emit({ t: 'under', id: 'brazier', n: u.braziers.length + k, x: b.x, z: b.z })
    }
  }
  // The train first, then the teachers in it: they stand where the cars are this very step.
  if (c.on) stepCart(sim, dt)
  stepTeachers(sim, dt)
  if (u.phase === 'stash') {
    // The chests open as in any zone; the plate is a trick of the sim's (`tricks.ts`).
    u.stash.opened = sim.chests.filter(ch => ch.state === 'open' && ch.tier !== 'wood').length
    // Every chest of the stash plundered: its owners come back for it, in through the way he came.
    if (u.stash.opened >= STASH_CHESTS && u.stash.thieves.length === 0) sendThieves(sim)
    if (h.z < (ROOMS.warden.j1 + 1) * CELL) {
      u.phase = 'warden'
      const w = spawnEnemy(sim, 'boreMole', L.warden.x, L.warden.z, -1)
      if (w) {
        w.awake = true
        w.targetId = sim.hero.unit.id
        u.warden = w.id
        sim.emit({ t: 'under', id: 'warden', n: 0, x: w.x, z: w.z })
      }
    }
  }
  if (u.phase === 'warden') {
    const w = sim.get(u.warden)
    if (u.won < 0 && (!w || !w.alive)) { u.won = 0; say(sim, 'won'); sim.emit({ t: 'under', id: 'won', n: 0, x: L.exit.x, z: L.exit.z }) }
    if (u.won >= 0) {
      u.won += dt
      if (u.won >= 3) { u.outcome = 'won'; u.phase = 'done'; u.t = 0 }
    }
  }
}
