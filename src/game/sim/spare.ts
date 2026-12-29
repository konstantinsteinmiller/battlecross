import { moveSpeedOf } from './combat'
import { setGoal, stop, walk } from './actors'
import { CELL } from './grid'
import { exitGateHasLane, exitGateSpot, type ExitGatePlan } from './exitGate'
import { mulberry32 } from './rng'
import { plainStats } from './stats'
import type { Unit } from './types'
import type { Sim } from './world'

/**
 * ─── A beaten boss lives to hear the answer (#321, #fix-1) ──────────────────
 *
 * Every decision of the story is put right where the boss was beaten. So the boss of a visit whose decision is still open does not
 * die: it goes down on one knee on the spot with its last health (`Unit.beaten`, posed in `gfx/rigs/anim.ts`), the decision's talk
 * opens over the scene, and then it gets up and runs out through the level's exit gate; a dragon flies off. Where the hero chose
 * to end it, it falls then.
 *
 * To everything else of the simulation the boss IS dead: the kill pays, the group is cleared, the keys fall. The one who kneels is
 * a figure of its own in the same place (nobody can hurt it, it stands in no fight), and the scene hands it the boss's drawn body.
 * The scene arms this (`armSpare`); a simulation that never does (the tests, the balance runs) plays as before.
 *
 * Two decisions need people who were not in the fight: Forgemaster Dorn, who followed the hero down to the Colossus, and the three
 * envoys at the Arch-Demon's door. They wait behind the exit gate and walk in as the boss goes down.
 */

export type SpareEnd = 'leave' | 'fly' | 'die' | 'stay'

interface SpareRule {
  /** Whoever kneels. */
  boss: string
  /** What becomes of it, by the hero's choice (`leave` where none is named). */
  ends?: Readonly<Record<string, SpareEnd>>
  /** Who walks in (looks); the first one speaks when `guestSpeaks`. */
  guests?: readonly string[]
  guestSpeaks?: true
}

export const SPARE: Readonly<Record<string, SpareRule>> = {
  banditChief: { boss: 'banditChief' },
  goblinKing: { boss: 'goblinKing', ends: { slay: 'die' } },
  siege: { boss: 'warlord' },
  // A machine: it kneels where it stopped, and drops when the core is broken.
  core: { boss: 'ironColossus', ends: { destroy: 'die', study: 'stay', sell: 'stay' }, guests: ['dwarf'], guestSpeaks: true },
  oracle: { boss: 'nagaOracle', ends: { slay: 'die' } },
  dragon: { boss: 'voidDragon', ends: { slay: 'die', pact: 'fly' } },
  // The Arch-Demon's end is the story's: whoever takes the throne, he does not get up again.
  throne: { boss: 'archDemon', ends: { order: 'die', syndicate: 'die', circle: 'die', shatter: 'die', claim: 'die' }, guests: ['ironOrderArmor', 'syndicateBoss', 'trainerAether'] }
}

export interface SpareState {
  quest: string
  /** Who kneels (0: still fighting). */
  unit: number
  phase: '' | 'kneel' | 'rise' | 'leave' | 'fly' | 'done'
  t: number
  end: SpareEnd
  guests: Array<{ unit: number; x: number; z: number; in: boolean }>
}

/** Seconds to go down, and to get up again. */
export const KNEEL_S = 0.7
export const RISE_S = 0.9
/** How fast it runs off (m/s), and how long it may take. */
const RUN = 4.4
const RUN_MAX_S = 11
/** The dragon: how fast it climbs and flies, and for how long it is seen. */
const CLIMB = 4.5
const FLIGHT = 6
const FLY_S = 4.2
const GUEST_SPEED = 3.4
const SALT = 0x5a4e1321

/** The visit's decision is open: its boss will be spared. */
export const armSpare = (sim: Sim, quest: string): void => {
  if (!SPARE[quest]) return
  sim.spare = { quest, unit: 0, phase: '', t: 0, end: 'leave', guests: [] }
  // A visit saved while it knelt: it is still there.
  const u = sim.units.find(q => q.alive && q.beaten)
  if (u) { sim.spare.unit = u.id; sim.spare.phase = 'kneel'; sim.spare.t = KNEEL_S }
}

/** A saved visit put back after its decision: whoever was on the way out is gone. */
export const clearSpare = (sim: Sim): void => {
  for (const u of sim.units.filter(q => q.beaten)) sim.dismiss(u)
}

/** The guests, behind the exit gate (in the open lane past its leaves, else in the way itself), or a few steps from the start. */
export const placeGuests = (sim: Sim, gate: ExitGatePlan | null | undefined): void => {
  const s = sim.spare
  const looks = s ? SPARE[s.quest]!.guests ?? [] : []
  if (!s || !looks.length) return
  const at = gate ? { x: gate.x, z: (exitGateHasLane(gate) ? gate.top - 0.5 : gate.top + 0.5) * CELL } : { x: sim.start.x, z: sim.start.z }
  looks.forEach((kind, i) => {
    const old = sim.units.find(u => u.alive && u.guest && u.kind === kind)
    let u = old
    if (!u) {
      const x = at.x + (i - (looks.length - 1) / 2) * 0.75
      sim.withStream(mulberry32((sim.seed ^ SALT ^ i) >>> 0), () => {
        u = sim.addUnit({ kind, team: 0, rank: 'npc', level: 1, x, z: at.z, r: 0.35, h: 1.45, s: plainStats({ hp: 1000, dmg: 0, speed: GUEST_SPEED }), facing: 0 })
      })
      u!.x = u!.px = x
      u!.z = u!.pz = at.z
      u!.guest = true
    }
    s.guests.push({ unit: u!.id, x: u!.x, z: u!.z, in: false })
  })
}

/** Is this the boss whose decision is open? */
export const isSpared = (sim: Sim, u: Unit): boolean =>
  !!sim.spare && !sim.spare.unit && u.team === 1 && !u.ownerId && u.kind === SPARE[sim.spare.quest]!.boss && !!sim.groups.find(g => g.id === u.group)?.finale

/** The boss has fallen: the one who kneels takes its place. Returns its id. */
export const spareBoss = (sim: Sim, dead: Unit): number => {
  const s = sim.spare!
  let u!: Unit
  sim.withStream(mulberry32((sim.seed ^ SALT ^ dead.id) >>> 0), () => {
    u = sim.addUnit({ kind: dead.kind, team: 0, rank: 'npc', level: dead.level, x: dead.x, z: dead.z, r: dead.r, h: dead.h, s: { ...dead.s }, facing: dead.facing })
  })
  u.x = u.px = dead.x
  u.z = u.pz = dead.z
  u.hp = 1
  u.variant = dead.variant
  u.rooted = true
  u.passable = true
  u.beaten = { k: 0 }
  s.unit = u.id
  s.phase = 'kneel'
  s.t = 0
  callGuests(sim, u)
  return u.id
}

/** They come in and stop round the beaten boss: a speaker beside the hero's way to it, envoys to its left and right. */
const callGuests = (sim: Sim, u: Unit): void => {
  const s = sim.spare!
  const h = sim.hero.unit
  const speaks = SPARE[s.quest]!.guestSpeaks
  const a = Math.atan2(h.x - u.x, h.z - u.z)
  s.guests.forEach((g, i) => {
    const turn = speaks ? 0.95 : [-1.4, 1.4, 1.95][i % 3]!
    const r = u.r + (speaks ? 1.6 : 2)
    g.x = u.x + Math.sin(a + turn) * r
    g.z = u.z + Math.cos(a + turn) * r
    g.in = true
  })
}

export const sparedUnit = (sim: Sim): Unit | null => (sim.spare?.unit ? sim.get(sim.spare.unit) ?? null : null)

/** Whoever puts the decision, for the talk's framing: the one who kneels, or the guest who speaks. */
export const spareSpeaker = (sim: Sim): Unit | null => {
  const s = sim.spare
  if (!s?.unit) return null
  return (SPARE[s.quest]!.guestSpeaks && sim.get(s.guests[0]?.unit ?? 0)) || sparedUnit(sim)
}

/** The answer is given: up and away, or down for good. */
export const releaseSpared = (sim: Sim, choice: string): SpareEnd | '' => {
  const s = sim.spare
  const u = sparedUnit(sim)
  if (!s || !u || s.phase !== 'kneel') return ''
  s.end = SPARE[s.quest]!.ends?.[choice] ?? 'leave'
  s.t = 0
  if (s.end === 'die') {
    s.phase = 'done'
    u.beaten = undefined
    u.alive = false
    u.hp = 0
    u.deadT = 0
    u.anim = 'dead'
    u.animT = 0
    sim.emit({ t: 'death', unit: u.id, x: u.x, z: u.z, kind: u.kind, rank: 'boss', team: 1 })
  } else s.phase = s.end === 'stay' ? 'done' : 'rise'
  return s.end
}

const go = (sim: Sim, u: Unit, x: number, z: number, dt: number, speed: number): boolean => {
  if (!u.hasGoal) setGoal(sim, u, x, z)
  const on = walk(sim, u, dt, speed / Math.max(0.5, moveSpeedOf(u)))
  u.anim = on ? 'walk' : 'idle'
  return on
}

/** Straight on, whatever the grid says (through the gate, out of the picture). */
const glide = (u: Unit, dx: number, dz: number, dt: number, speed: number): void => {
  const l = Math.hypot(dx, dz) || 1
  u.x += (dx / l) * speed * dt
  u.z += (dz / l) * speed * dt
  u.facing = Math.atan2(dx, dz)
  u.anim = 'walk'
}

const stepGuests = (sim: Sim, s: SpareState, dt: number): void => {
  const boss = sparedUnit(sim)
  const gate = sim.exitGate
  for (const g of s.guests) {
    const u = sim.get(g.unit)
    if (!u || !g.in) continue
    // Out of the lane first: its ground is rock to the path finder.
    if (gate && u.z < gate.z) { glide(u, gate.x - u.x, gate.z + 0.3 - u.z, dt, GUEST_SPEED); continue }
    if (Math.hypot(g.x - u.x, g.z - u.z) > 0.35 && go(sim, u, g.x, g.z, dt, GUEST_SPEED)) continue
    g.in = false
    stop(u)
    u.anim = 'idle'
    if (boss) u.facing = Math.atan2(boss.x - u.x, boss.z - u.z)
  }
}

export const stepSpare = (sim: Sim, dt: number): void => {
  const s = sim.spare
  if (!s?.unit) return
  stepGuests(sim, s, dt)
  const u = sparedUnit(sim)
  if (!u || !u.alive || !u.beaten || s.phase === 'done') return
  s.t += dt
  if (s.phase === 'kneel') { u.beaten.k = Math.min(1, s.t / KNEEL_S); u.anim = 'idle'; return }
  if (s.phase === 'rise') {
    u.beaten.k = Math.max(0, 1 - s.t / RISE_S)
    if (s.t < RISE_S) return
    s.t = 0
    s.phase = s.end === 'fly' ? 'fly' : 'leave'
    u.rooted = false
    stop(u)
    return
  }
  const gate = sim.exitGate
  const out = gate ? exitGateSpot(gate) : sim.start
  if (s.phase === 'fly') {
    // Up off the ground, over the rim and away.
    const up = Math.min(1, s.t / 1.2)
    u.stunt = { lift: CLIMB * s.t * up, flip: 0 }
    glide(u, out.x - u.x, Math.min(-0.5, out.z - 14 - u.z), dt, FLIGHT * up)
    if (s.t > FLY_S) { s.phase = 'done'; sim.dismiss(u) }
    return
  }
  if (gate && u.z <= gate.z + 0.2 && Math.abs(u.x - gate.x) < CELL) {
    // Through the gate and on along the lane, out of the picture.
    glide(u, gate.x - u.x, -4, dt, RUN)
    if (u.z < gate.z - 4 * CELL || s.t > RUN_MAX_S) { s.phase = 'done'; sim.dismiss(u) }
    return
  }
  if (gate && Math.hypot(out.x - u.x, out.z - u.z) < 1.4) { glide(u, gate.x - u.x, gate.z - 1 - u.z, dt, RUN); return }
  const on = go(sim, u, out.x, gate ? gate.z - 0.1 : out.z, dt, RUN)
  if (s.t > RUN_MAX_S || (!on && !gate)) { s.phase = 'done'; sim.dismiss(u) }
}
