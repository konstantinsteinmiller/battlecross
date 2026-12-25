import {
  ARROW_S, BANDIT_ARROWS, BANDIT_SPEED, BOW_RANGE, BRAKE, CHASE_FOES, DRAW_S, FADE_S, FOLLOW_S, GROUND_FLOOR, PULL_S, HOP_AT, HOP_LINE, HOP_S, INTRO_GAIN,
  JUMP_OFF_S, LATER_IN_S, LATER_OUT_S, LATER_S, LEADER_ARROWS, LEADER_SPEED, LEADER_STRIKE_S, LOOK_BACK_AT, MULE_HITS, REWARD_AT, RIDE_OFF_S,
  SHOUT_AT, SKIP_AFTER, STRIKE_S, THANKS_LINE, THANKS_S, THANKS_SAY_AT, WAGON_SPEED, WON_BEAT_S
} from '../data/woodsChase'
import { face, stop } from './actors'
import { WAGON_RUN, WAGON_Z0, chaseRoadX } from './chaseMap'
import { kill } from './combat'
import { CELL, SOLID_LOW, setCellBit } from './grid'
import { spawnEnemy } from './spawn'
import { plainStats } from './stats'
import type { Unit } from './types'
import type { Sim } from './world'

/**
 * ─── The wagon chase, as the sim plays it (roadmap #260, `data/woodsChase.ts`) ──
 *
 * Phases:
 *   intro    the wagon comes up the road, the trader shouts, the hero looks back and leaps aboard (nothing the player does counts)
 *   shoot    the hero rides the wagon's bed with a bow: a tapped bandit is shot at until it falls
 *   stop     the mule is down (or the road ran out): the wagon brakes, the hero jumps off
 *   ground   the rest is fought on foot, as any fight
 *   won      every bandit down: a beat, then the black card
 *   later    "…later": under the black the trader and the hero are put face to face by the stopped wagon
 *   thanks   his thanks, his coins, and the fade to the woods
 *   leaving  a skip: the hero leaps off, the wagon and the bandits run on out of the picture, and the black
 *   done     the woods load
 *
 * The wagon, the trader and (while aboard) the hero are carried: their places are a function of the wagon's distance up the road.
 * The bandits are scripted until the fight on foot, when they are ordinary foes. A test steps it and reads it.
 */

export type ChasePhase = 'intro' | 'shoot' | 'stop' | 'ground' | 'won' | 'later' | 'thanks' | 'leaving' | 'done'

export interface ChaseFoe {
  id: number
  leader: boolean
  /** Arrows it has taken. */
  hits: number
  /** Which side of the mule it runs for (-1 west, 1 east), and its sway's phase. */
  side: number
  sway: number
  /** Seconds to its next blow at the mule (it is beside it when it is counting). */
  strikeT: number
  at: boolean
  /** Seconds since it fell (-1: up); it tumbles, then it is dead. */
  downT: number
}

export interface ChaseArrow {
  x: number
  z: number
  /** The bandit it flies at. */
  to: number
  t: number
}

export interface ChaseState {
  phase: ChasePhase
  /** Seconds in the phase, and since the start. */
  t: number
  clock: number
  outcome: '' | 'won' | 'skipped'
  wagon: number
  trader: number
  /** Metres the wagon has come up the road, and its speed. */
  s: number
  speed: number
  foes: ChaseFoe[]
  /** The bandit the bow is on (0: none), and the seconds to its next arrow. */
  target: number
  drawT: number
  /** An arrow is on the string, drawing (#261): the hero's attack clip is playing up to its loose. */
  drawing: boolean
  arrows: ChaseArrow[]
  muleHits: number
  muleDown: boolean
  kills: number
  /** The hero holds the bow (he is aboard). */
  bow: boolean
  /** Where a leap began (on or off the wagon). */
  from: { x: number; z: number }
  /** Where a leap off lands. */
  land: { x: number; z: number }
  said: Record<string, boolean>
  rewarded: boolean
  /** A line is still being said (the view sets it: a bubble up or one waiting): the thanks does not fade to the woods under it. */
  voice?: boolean
}

/** Where the wagon's parts are, metres along its length from the bed's middle (forward +), and their height (m). */
const HERO_SEAT = -0.95
const TRADER_SEAT = 0.7
export const MULE_AT = 1.85
const FLANK = 1.0
/** The hero's soles on the bed's planks (#261: they were 11 cm into them). */
const SEAT_LIFT = 0.78
/** The trader on the bench (#261): his hips on its plank, his legs over its front (the rig lowers bent legs' hips by 0.15). */
const BENCH_LIFT = 0.95
/** How long a falling bandit tumbles before he lies still. */
export const TUMBLE_S = 0.85

const ease = (k: number): number => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
const clamp01 = (k: number): number => (k < 0 ? 0 : k > 1 ? 1 : k)

const at = { x: 0, z: 0, yaw: 0 }
/** The wagon's bed middle `s` metres up the road, and the way it faces there (as `unit.facing`). */
export const wagonAt = (s: number, out: { x: number; z: number; yaw: number } = at): { x: number; z: number; yaw: number } => {
  const z = WAGON_Z0 - s
  out.x = chaseRoadX(z)
  out.z = z
  const ahead = chaseRoadX(z - 0.6)
  out.yaw = Math.atan2(ahead - out.x, -0.6)
  return out
}
/** A point on the wagon: `along` metres forward of the bed's middle, `across` metres to its right. */
const onWagon = (s: number, along: number, across: number): { x: number; z: number } => {
  const p = wagonAt(s, { x: 0, z: 0, yaw: 0 })
  const fx = Math.sin(p.yaw)
  const fz = Math.cos(p.yaw)
  return { x: p.x + fx * along - fz * across, z: p.z + fz * along + fx * across }
}

const arrowsFor = (f: ChaseFoe): number => (f.leader ? LEADER_ARROWS : BANDIT_ARROWS)
const standing = (sim: Sim, f: ChaseFoe): Unit | null => {
  const u = sim.get(f.id)
  return u && u.alive && f.downT < 0 ? u : null
}

export const armChase = (sim: Sim): void => {
  const hero = sim.hero.unit
  const w0 = wagonAt(0, { x: 0, z: 0, yaw: 0 })
  const wagon = sim.addUnit({ kind: 'traderWagon', team: 0, rank: 'npc', level: 1, x: w0.x, z: w0.z, r: 0.9, h: 1.6, s: plainStats({ hp: 1000, dmg: 0, speed: WAGON_SPEED }), facing: w0.yaw })
  wagon.rooted = true
  wagon.carried = true
  const ts = onWagon(0, TRADER_SEAT, 0)
  const trader = sim.addUnit({ kind: 'woodsTrader', team: 0, rank: 'npc', level: 1, x: ts.x, z: ts.z, r: 0.32, h: 1.45, s: plainStats({ hp: 1000, dmg: 0, speed: 3 }), facing: w0.yaw })
  trader.carried = true
  trader.stunt = { lift: BENCH_LIFT, flip: 0, lean: 0 }
  trader.seated = true
  const foes: ChaseFoe[] = CHASE_FOES.map((d, k) => {
    const z = w0.z + d.back
    const x = chaseRoadX(z) + d.side
    const u = spawnEnemy(sim, d.kind, x, z)!
    u.scripted = true
    u.awake = false
    u.facing = w0.yaw
    return { id: u.id, leader: d.leader, hits: 0, side: d.side < 0 ? -1 : 1, sway: k * 1.7, strikeT: 0.4 + k * 0.3, at: false, downT: -1 }
  })
  face(hero, w0.x, w0.z)
  sim.chase = {
    phase: 'intro', t: 0, clock: 0, outcome: '', wagon: wagon.id, trader: trader.id, s: 0, speed: WAGON_SPEED, foes, target: 0, drawT: 0, drawing: false, arrows: [],
    muleHits: 0, muleDown: false, kills: 0, bow: false, from: { x: hero.x, z: hero.z }, land: { x: hero.x, z: hero.z }, said: {}, rewarded: false
  }
}

const go = (c: ChaseState, phase: ChasePhase): void => {
  c.phase = phase
  c.t = 0
}

/** The wagon, the trader on his bench, and the hero on its bed while he is aboard, where the wagon is now. */
const carry = (sim: Sim, c: ChaseState, heroAboard: boolean): void => {
  const p = wagonAt(c.s, { x: 0, z: 0, yaw: 0 })
  const w = sim.get(c.wagon)
  if (w) {
    w.x = p.x
    w.z = p.z
    w.facing = p.yaw
    w.anim = c.speed > 0.3 ? 'walk' : c.muleDown ? 'stun' : 'idle'
  }
  const tr = sim.get(c.trader)
  if (tr && tr.carried) {
    const q = onWagon(c.s, TRADER_SEAT, 0)
    tr.x = q.x
    tr.z = q.z
    // Seated, he faces the road: a shout over his shoulder is a turn of the chest (`aim`), not of the bench.
    tr.facing = p.yaw
  }
  if (heroAboard) {
    const hu = sim.hero.unit
    const q = onWagon(c.s, HERO_SEAT, 0)
    hu.x = q.x
    hu.z = q.z
    hu.vx = hu.vz = 0
    hu.stunt = { lift: SEAT_LIFT, flip: 0, lean: 0 }
    // The bow's loose is a short pose, not a held one (a draw is the rig's clip, and ends with it).
    if (hu.anim === 'attack' && !hu.action && hu.animT > 0.45) hu.anim = 'idle'
  }
}

/** Where a bandit runs to: his side of the mule, with a sway while he is still far behind. */
const goalOf = (c: ChaseState, f: ChaseFoe): { x: number; z: number } => onWagon(c.s, MULE_AT - (f.leader ? 0.55 : 0), FLANK * f.side)

/** The bandits run after the wagon (scripted: in the opening, the shooting and a skip's ride-off). */
const runFoes = (sim: Sim, c: ChaseState, dt: number, gain: number | null): void => {
  for (const f of c.foes) {
    const u = sim.get(f.id)
    if (!u || !u.alive) continue
    if (f.downT >= 0) { tumble(sim, c, f, u, dt); continue }
    const g = goalOf(c, f)
    let dx = g.x - u.x
    let dz = g.z - u.z
    const d = Math.hypot(dx, dz)
    // The sway of a man running hard, which settles as he comes up to the mule.
    const far = clamp01((d - 3) / 6)
    const swayX = Math.sin(c.clock * 2.1 + f.sway) * 0.9 * far
    dx += swayX
    const speed = gain !== null ? c.speed + gain : (f.leader ? LEADER_SPEED : BANDIT_SPEED)
    const step = speed * dt
    const dd = Math.hypot(dx, dz) || 1
    if (d <= Math.max(0.12, c.speed * dt + 0.05)) {
      // Beside the mule: he keeps pace and beats at it.
      u.x = g.x
      u.z = g.z
      f.at = true
      face(u, onWagon(c.s, MULE_AT, 0).x, onWagon(c.s, MULE_AT, 0).z)
      if (u.anim !== 'attack' || u.animT > 0.5) { u.anim = c.speed > 0.3 ? 'walk' : 'idle' }
      continue
    }
    f.at = false
    const k = Math.min(1, step / dd)
    u.x += dx * k
    u.z += dz * k
    u.facing = Math.atan2(dx, dz)
    u.anim = 'walk'
  }
}

/** A bandit's fall: hurled forward by his own run, head over heels, then he lies there (and the kill is counted). */
const tumble = (sim: Sim, c: ChaseState, f: ChaseFoe, u: Unit, dt: number): void => {
  f.downT += dt
  const k = clamp01(f.downT / TUMBLE_S)
  const v = (f.leader ? LEADER_SPEED : BANDIT_SPEED) * (1 - k) * 0.9
  u.x += Math.sin(u.facing) * v * dt
  u.z += Math.cos(u.facing) * v * dt
  u.stunt = { lift: Math.sin(Math.PI * Math.min(1, k * 1.3)) * (f.leader ? 0.9 : 0.7), flip: ease(k), lean: 0 }
  u.anim = 'stun'
  if (k >= 1) {
    u.stunt = undefined
    sim.emit({ t: 'chase', id: 'landed', unit: u.id, x: u.x, z: u.z, leader: f.leader })
    kill(sim, u, sim.hero.unit)
  }
}

/** A draw not yet loosed is let down (its bandit fell, or ran out of range): the bow comes down, no arrow leaves it. */
const letDown = (c: ChaseState, hu: Unit): void => {
  c.drawing = false
  const a = hu.action
  if (a && a.id === 'attack' && a.t < a.hitAt) { hu.action = null; hu.anim = 'idle'; hu.animT = 0 }
}

/**
 * The bow: at the tapped bandit, an arrow every `DRAW_S`, none more than it takes to bring him down. Each arrow is drawn
 * (#261): a hand to the quiver, the nock, the pull to the cheek, the loose. The draw is the hero's own attack clip on the bow
 * (an action the sim only times: `done` from the start, so it lands no blow), and the arrow leaves the string on its loose.
 */
const shoot = (sim: Sim, c: ChaseState, dt: number): void => {
  const hu = sim.hero.unit
  const f = c.foes.find(q => q.id === c.target)
  const u = f ? standing(sim, f) : null
  if (!f || !u) { c.target = 0; letDown(c, hu); hu.facing = wagonAt(c.s).yaw + Math.PI; return }
  face(hu, u.x, u.z)
  const pending = c.arrows.filter(a => a.to === f.id).length
  if (Math.hypot(u.x - hu.x, u.z - hu.z) > BOW_RANGE || f.hits + pending >= arrowsFor(f)) { letDown(c, hu); return }
  c.drawT -= dt
  if (c.drawT <= 0) {
    // The loose: the draw that is on the string is this arrow (its clip lets go on the same beat).
    c.drawT = DRAW_S
    c.arrows.push({ x: hu.x, z: hu.z, to: f.id, t: 0 })
    c.drawing = false
    sim.emit({ t: 'chase', id: 'loose', unit: hu.id, x: hu.x, z: hu.z, tx: u.x, tz: u.z })
    if (f.hits + pending + 1 >= arrowsFor(f)) return
  }
  // The next draw begins `PULL_S` before its loose.
  if (!c.drawing && c.drawT <= PULL_S) {
    const pull = Math.max(0.05, c.drawT)
    c.drawing = true
    hu.action = { id: 'attack', t: 0, hitAt: pull, end: pull + FOLLOW_S, done: true, targetId: f.id, x: u.x, z: u.z, sx: hu.x, sz: hu.z, a: hu.facing, ability: -1, slot: -1 }
    hu.anim = 'attack'
    hu.animT = 0
  }
}

const flyArrows = (sim: Sim, c: ChaseState, dt: number): void => {
  for (let q = c.arrows.length - 1; q >= 0; q--) {
    const a = c.arrows[q]!
    a.t += dt
    if (a.t < ARROW_S) continue
    c.arrows.splice(q, 1)
    const f = c.foes.find(o => o.id === a.to)
    const u = f ? standing(sim, f) : null
    if (!f || !u) continue
    f.hits++
    const need = arrowsFor(f)
    u.hp = Math.max(1, u.s.maxHp * (1 - f.hits / need))
    u.flinch = 1
    sim.emit({ t: 'chase', id: 'hit', unit: u.id, x: u.x, z: u.z, leader: f.leader })
    if (f.hits >= need) {
      f.downT = 0
      f.at = false
      c.kills++
      if (c.target === f.id) c.target = 0
      sim.emit({ t: 'chase', id: 'down', unit: u.id, x: u.x, z: u.z, leader: f.leader })
    }
  }
}

/** The bandits beside the mule beat at it. */
const strike = (sim: Sim, c: ChaseState, dt: number): void => {
  for (const f of c.foes) {
    const u = standing(sim, f)
    if (!u || !f.at) continue
    f.strikeT -= dt
    if (f.strikeT > 0) continue
    f.strikeT = f.leader ? LEADER_STRIKE_S : STRIKE_S
    c.muleHits = Math.min(MULE_HITS, c.muleHits + 1)
    u.anim = 'attack'
    u.animT = 0
    const m = onWagon(c.s, MULE_AT, 0)
    sim.emit({ t: 'chase', id: 'strike', unit: u.id, x: m.x, z: m.z })
    if (c.muleHits >= MULE_HITS && !c.muleDown) {
      c.muleDown = true
      sim.emit({ t: 'chase', id: 'muleDown', unit: c.wagon, x: m.x, z: m.z })
    }
  }
}

/** The stopped wagon is a thing to walk round in the fight on foot. */
const parkWagon = (sim: Sim, c: ChaseState, on: boolean): void => {
  const p = wagonAt(c.s, { x: 0, z: 0, yaw: 0 })
  const fx = Math.sin(p.yaw)
  const fz = Math.cos(p.yaw)
  for (let i = Math.floor((p.x - 3) / CELL); i <= Math.floor((p.x + 3) / CELL); i++) {
    for (let j = Math.floor((p.z - 3) / CELL); j <= Math.floor((p.z + 3) / CELL); j++) {
      const dx = (i + 0.5) * CELL - p.x
      const dz = (j + 0.5) * CELL - p.z
      const along = dx * fx + dz * fz
      const across = dx * fz - dz * fx
      if (along >= -1.5 && along <= MULE_AT + 0.6 && Math.abs(across) <= 0.7) setCellBit(sim.grid, i, j, SOLID_LOW, on)
    }
  }
}

/** The bandits are foes like any others now: awake, after the hero. */
const unleash = (sim: Sim, c: ChaseState): void => {
  for (const f of c.foes) {
    const u = standing(sim, f)
    if (!u) continue
    u.scripted = false
    u.awake = true
    u.stunt = undefined
    stop(u)
  }
}

const leap = (sim: Sim, c: ChaseState, k: number, toX: number, toZ: number, fromLift: number, toLift: number): void => {
  const hu = sim.hero.unit
  const e = ease(k)
  hu.x = c.from.x + (toX - c.from.x) * e
  hu.z = c.from.z + (toZ - c.from.z) * e
  hu.vx = hu.vz = 0
  hu.stunt = k >= 1 && toLift === 0 ? undefined : { lift: fromLift + (toLift - fromLift) * e + Math.sin(Math.PI * k) * 1.1, flip: 0, lean: 0 }
  hu.anim = k > 0 && k < 1 ? 'cast' : 'idle'
}

/** Off the wagon's side, away from the most bandits, a couple of metres out. */
const landingSpot = (sim: Sim, c: ChaseState): { x: number; z: number } => {
  let west = 0
  for (const f of c.foes) if (standing(sim, f)) west += f.side < 0 ? 1 : -1
  return onWagon(c.s, HERO_SEAT - 0.4, west > 0 ? 2.2 : -2.2)
}

const hold = (sim: Sim): void => {
  const h = sim.hero
  h.order = { kind: 'none', targetId: 0, x: h.unit.x, z: h.unit.z }
  h.stickX = h.stickZ = 0
}

export const stepChase = (sim: Sim, dt: number): void => {
  const c = sim.chase
  if (!c || c.phase === 'done') return
  c.t += dt
  c.clock += dt
  const hu = sim.hero.unit
  const aboard = c.phase === 'shoot' || c.phase === 'stop' || (c.phase === 'won' && c.bow) || (c.phase === 'intro' && c.clock >= HOP_AT + HOP_S)
  if (c.phase === 'intro' || aboard || c.phase === 'later' || c.phase === 'thanks' || (c.phase === 'leaving' && c.t < JUMP_OFF_S)) hold(sim)
  hu.noFight = c.phase !== 'ground'
  // The wagon rolls (it brakes once its mule is down, the road runs out, or the fight is won).
  const braking = c.phase === 'stop' || c.phase === 'ground' || c.phase === 'won' || c.phase === 'later' || c.phase === 'thanks'
  if (c.phase === 'leaving') c.speed += (WAGON_SPEED * 1.3 - c.speed) * Math.min(1, dt * 2)
  else if (braking) c.speed = Math.max(0, c.speed - BRAKE * dt)
  c.s += c.speed * dt
  if (c.phase !== 'leaving') c.s = Math.min(c.s, WAGON_RUN)

  if (c.phase === 'intro') {
    carry(sim, c, false)
    runFoes(sim, c, dt, INTRO_GAIN)
    const tr = sim.get(c.trader)
    if (c.clock >= SHOUT_AT && !c.said.shout) {
      c.said.shout = true
      sim.emit({ t: 'bark', unit: c.trader, key: HOP_LINE })
      sim.emit({ t: 'chase', id: 'shout', unit: c.trader, x: tr?.x ?? 0, z: tr?.z ?? 0 })
      if (tr) { tr.anim = 'cast'; tr.animT = 0; tr.aim = Math.atan2(hu.x - tr.x, hu.z - tr.z) }
    }
    if (tr && tr.anim === 'cast' && c.clock > SHOUT_AT + 0.9) tr.anim = 'idle'
    if (c.clock < HOP_AT) {
      // He watches the wagon come; then he looks back down the road, at the men running after it.
      const w = sim.get(c.wagon)!
      const lead = c.foes.map(f => sim.get(f.id)).find(u => !!u)
      if (c.clock >= LOOK_BACK_AT && lead) face(hu, lead.x, lead.z)
      else face(hu, w.x, w.z)
      hu.anim = 'idle'
      c.from = { x: hu.x, z: hu.z }
      return
    }
    if (!c.said.hop) { c.said.hop = true; hu.carried = true; sim.emit({ t: 'chase', id: 'hop', unit: hu.id, x: hu.x, z: hu.z }) }
    const k = clamp01((c.clock - HOP_AT) / HOP_S)
    const seat = onWagon(c.s, HERO_SEAT, 0)
    leap(sim, c, k, seat.x, seat.z, 0, SEAT_LIFT)
    hu.facing = wagonAt(c.s).yaw + Math.PI
    if (k >= 1) {
      c.bow = true
      go(c, 'shoot')
      sim.emit({ t: 'chase', id: 'aboard', unit: hu.id, x: hu.x, z: hu.z })
    }
    return
  }

  if (c.phase === 'shoot') {
    carry(sim, c, true)
    runFoes(sim, c, dt, null)
    shoot(sim, c, dt)
    flyArrows(sim, c, dt)
    strike(sim, c, dt)
    if (c.kills >= c.foes.length) { go(c, 'won'); return }
    if (c.muleDown || c.s >= WAGON_RUN) { go(c, 'stop'); c.target = 0; sim.emit({ t: 'chase', id: 'stop', unit: c.wagon, x: hu.x, z: hu.z }) }
    return
  }

  if (c.phase === 'stop') {
    carry(sim, c, true)
    runFoes(sim, c, dt, null)
    flyArrows(sim, c, dt)
    if (c.kills >= c.foes.length) { go(c, 'won'); return }
    if (c.speed > 0) return
    // Stood: he jumps off, away from the most of them, and they are foes like any other.
    c.bow = false
    c.arrows.length = 0
    c.from = { x: hu.x, z: hu.z }
    c.land = landingSpot(sim, c)
    go(c, 'ground')
    parkWagon(sim, c, true)
    return
  }

  if (c.phase === 'ground') {
    carry(sim, c, false)
    if (c.t <= JUMP_OFF_S + 0.05) {
      hold(sim)
      hu.noFight = true
      leap(sim, c, clamp01(c.t / JUMP_OFF_S), c.land.x, c.land.z, SEAT_LIFT, 0)
      if (c.t >= JUMP_OFF_S) {
        hu.stunt = undefined
        hu.carried = false
        hu.noFight = false
        unleash(sim, c)
        sim.emit({ t: 'chase', id: 'ground', unit: hu.id, x: hu.x, z: hu.z })
      }
      // The bandits close in while he jumps.
      for (const f of c.foes) { const u = standing(sim, f); if (u && f.at) { u.anim = 'idle' } }
      return
    }
    // A fall the wagon's stop caught half-way is finished.
    for (const f of c.foes) { const u = sim.get(f.id); if (u && u.alive && f.downT >= 0) tumble(sim, c, f, u, dt) }
    // A story scene: he is hurt, never felled.
    if (hu.alive && hu.hp < hu.s.maxHp * GROUND_FLOOR) hu.hp = hu.s.maxHp * GROUND_FLOOR
    for (const f of c.foes) {
      const u = sim.get(f.id)
      if (f.downT < 0 && u && !u.alive) { f.downT = TUMBLE_S; c.kills++; sim.emit({ t: 'chase', id: 'down', unit: u.id, x: u.x, z: u.z, leader: f.leader }) }
    }
    if (c.kills >= c.foes.length) go(c, 'won')
    return
  }

  if (c.phase === 'won') {
    carry(sim, c, c.bow)
    runFoes(sim, c, dt, null)
    flyArrows(sim, c, dt)
    if (c.t >= WON_BEAT_S) go(c, 'later')
    return
  }

  if (c.phase === 'later') {
    // Under the black: the wagon stands, the mule is up again, the trader climbs down to the hero.
    if (c.t >= LATER_IN_S && !c.said.staged) {
      c.said.staged = true
      c.speed = 0
      c.muleDown = false
      c.bow = false
      c.arrows.length = 0
      carry(sim, c, false)
      const tr = sim.get(c.trader)
      const front = onWagon(c.s, TRADER_SEAT + 0.2, 1.9)
      const meet = onWagon(c.s, TRADER_SEAT - 0.1, 3.9)
      if (tr) {
        tr.carried = false
        tr.seated = false
        tr.stunt = undefined
        tr.x = tr.px = front.x
        tr.z = tr.pz = front.z
        tr.anim = 'idle'
      }
      hu.carried = false
      hu.stunt = undefined
      hu.x = hu.px = meet.x
      hu.z = hu.pz = meet.z
      hu.anim = 'idle'
      if (tr) { face(tr, hu.x, hu.z); face(hu, tr.x, tr.z) }
      for (const f of c.foes) { const u = sim.get(f.id); if (u) { u.stunt = undefined; if (!u.alive) sim.dismiss(u) } }
      sim.emit({ t: 'chase', id: 'staged', unit: c.trader, x: hu.x, z: hu.z })
    }
    if (c.t >= LATER_S) go(c, 'thanks')
    return
  }

  if (c.phase === 'thanks') {
    // The trader is heard out (owner: the scene cut to the woods with his thanks still playing): the fade waits until his line is
    // said to its end or clicked away.
    if (c.said.thanks && c.voice && c.t > THANKS_S - FADE_S) c.t = THANKS_S - FADE_S
    carry(sim, c, false)
    const tr = sim.get(c.trader)
    if (c.t >= THANKS_SAY_AT && !c.said.thanks) {
      c.said.thanks = true
      sim.emit({ t: 'bark', unit: c.trader, key: THANKS_LINE })
      if (tr) { tr.anim = 'cast'; tr.animT = 0 }
    }
    if (tr && tr.anim === 'cast' && c.t > THANKS_SAY_AT + 1.1) tr.anim = 'idle'
    if (c.t >= REWARD_AT && !c.rewarded) {
      c.rewarded = true
      sim.emit({ t: 'chase', id: 'reward', unit: c.trader, x: tr?.x ?? hu.x, z: tr?.z ?? hu.z })
    }
    if (c.t >= THANKS_S) { go(c, 'done'); c.outcome = 'won' }
    return
  }

  if (c.phase === 'leaving') {
    // Off the side and away: the wagon and the men after it run on out of the picture.
    const w = sim.get(c.wagon)
    carry(sim, c, false)
    if (w) w.anim = c.muleDown ? 'stun' : 'walk'
    if (c.bow || c.t <= JUMP_OFF_S + 0.05) {
      if (c.bow) { c.bow = false; c.arrows.length = 0 }
      if (hu.carried) leap(sim, c, clamp01(c.t / JUMP_OFF_S), c.land.x, c.land.z, SEAT_LIFT, 0)
      if (c.t >= JUMP_OFF_S) { hu.carried = false; hu.stunt = undefined }
    }
    if (!c.muleDown) runFoes(sim, c, dt, null)
    if (c.t >= RIDE_OFF_S) { go(c, 'done'); c.outcome = 'skipped' }
  }
}

/** A tap on a bandit while aboard: the bow is on him (a new tap moves it). True when it took. */
export const chaseTap = (sim: Sim, unitId: number): boolean => {
  const c = sim.chase
  if (!c || c.phase !== 'shoot') return false
  const f = c.foes.find(q => q.id === unitId)
  if (!f || !standing(sim, f)) return false
  if (c.target !== unitId) {
    c.target = unitId
    // A first arrow comes a little quicker than the steady rate: the tap is answered.
    c.drawT = Math.min(c.drawT > 0 ? c.drawT : DRAW_S, DRAW_S * 0.75)
  }
  return true
}

/** The bandit the bow is on (the last one tapped, while he lives and the hero shoots), or undefined: the ring on the ground and the crosshair both read this. */
export const chaseMark = (sim: Sim): Unit | undefined => (sim.chase?.phase === 'shoot' ? sim.live(sim.chase.target) : undefined)

/** The bandit the bow is on, or the nearest standing bandit to a ground point (a tap that fell a little short of one). */
export const chaseFoeNear = (sim: Sim, x: number, z: number, r: number): number => {
  const c = sim.chase
  if (!c) return 0
  let best = 0
  let bd = r
  for (const f of c.foes) {
    const u = standing(sim, f)
    if (!u) continue
    const d = Math.hypot(u.x - x, u.z - z)
    if (d < bd) { bd = d; best = u.id }
  }
  return best
}

/** Half the bandits are down: the skip shows (never before). */
export const canSkipChase = (sim: Sim): boolean => {
  const c = sim.chase
  return !!c && c.kills >= SKIP_AFTER && (c.phase === 'shoot' || c.phase === 'stop' || c.phase === 'ground')
}

/** The skip: no reward; the hero leaps off and the wagon runs on with the bandits after it (on foot: straight to the black). */
export const skipChase = (sim: Sim): boolean => {
  const c = sim.chase
  if (!c || !canSkipChase(sim)) return false
  const hu = sim.hero.unit
  const aboard = c.phase !== 'ground' || c.t < JUMP_OFF_S
  c.target = 0
  c.from = { x: hu.x, z: hu.z }
  c.land = aboard ? landingSpot(sim, c) : { x: hu.x, z: hu.z }
  if (c.phase === 'ground') {
    go(c, 'leaving')
    c.t = Math.max(0, RIDE_OFF_S - FADE_S)
    hu.noFight = true
    return true
  }
  go(c, 'leaving')
  if (!c.muleDown && c.speed < WAGON_SPEED) c.speed = WAGON_SPEED
  sim.emit({ t: 'chase', id: 'skip', unit: hu.id, x: hu.x, z: hu.z })
  return true
}

/** How black the picture is (0..1): the "…later" card, the fades to the woods. */
export const chaseVeil = (c: ChaseState | null): number => {
  if (!c) return 0
  if (c.phase === 'later') return c.t < LATER_IN_S ? ease(c.t / LATER_IN_S) : c.t > LATER_S - LATER_OUT_S ? 1 - ease((c.t - (LATER_S - LATER_OUT_S)) / LATER_OUT_S) : 1
  if (c.phase === 'thanks') return ease((c.t - (THANKS_S - FADE_S)) / FADE_S)
  if (c.phase === 'leaving') return ease((c.t - (RIDE_OFF_S - FADE_S)) / FADE_S)
  if (c.phase === 'done') return 1
  return 0
}

