import { SOLID_LOW, SOLID_SEALED, setCellBit } from './grid'
import { rngState, setRngState } from './rng'
import type { Unit } from './types'
import type {
  BranchState, ChestState, DoorState, GroupState, HeroState, PlateState, PuzzleState, Sim, WaveState
} from './world'
import type { HerbState, PieceState } from './herbs'
import type { OreState } from './ores'
import type { CageKeyState, CaptiveState } from './cages'
import type { RebelState } from './rebels'
import { settleRide, type RideState } from './hollowsRide'
import type { CaravanState } from './caravan'
import type { GateState } from './gate'
import type { CampState } from './camp'
import type { TrickState } from './tricks'
import type { CartState, PurseState } from './corridor'
import type { BoatState } from './riverBoat'
import type { BearState } from './bear'
import type { GnomeState } from './gnomeMine'
import type { BookState } from './herbs'
import type { FallenState } from './fallen'
import type { DogState } from './dog'
import type { DigState } from './digging'
import type { MuleState } from './roadStory'
import { frenzyOf, setFrenzyOf, type FrenzyState } from './frenzy'

/**
 * ─── A zone visit, saved mid-fight (manual save slots) ──────────────────────
 *
 * A saved game puts the player back exactly where they stood: the hero's spot,
 * health, mana, potions and cooldowns, every enemy still standing (where it
 * is, its health, whether it has noticed the hero), the chests opened and
 * shut, the herbs picked, the doors and plates, the escort's cart, the dice.
 *
 * A visit is generated deterministically from its setup (`zoneGen.ts`,
 * `director.ts`: the seed and the profile), so a snapshot does not carry the
 * world — only what has CHANGED since the visit began:
 *
 *   • `captureBaseline` records the units as the visit was generated;
 *   • `snapshotSim` stores, per generated unit, only the fields that differ
 *     from that baseline (an untouched sleeping pack costs nothing), the
 *     units gone (killed), the units born since (summons, waves) in full, and
 *     the small feature lists (chests, herbs, doors…) whole;
 *   • `restoreSim` regenerates the same visit, checks it IS the same visit
 *     (the baseline signature), and lays the snapshot over it.
 *
 * What is in flight when the game is saved — projectiles, ground fields, a
 * telegraphed strike, a skill's delayed second hit — is not kept: those are
 * closures or a second's worth of effect, and saving happens from the pause
 * menu.
 */

export const SNAPSHOT_VERSION = 1

const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T

/** The units of a freshly generated visit, field by field (as JSON). */
export interface SimBaseline {
  units: Map<number, Record<string, string>>
  /** Which units the visit was generated with: a save only restores onto
   *  the same visit (same ids, same kinds). */
  sig: string
}

export interface UnitDelta {
  id: number
  /** Fields that differ from the baseline. */
  d: Record<string, unknown>
  /** Fields the unit no longer has. */
  x?: string[]
}

export interface SimSnapshot {
  v: number
  sig: string
  time: number
  rng: number
  core: { nextId: number; dangerN: number }
  /** Generated units no longer there (killed and swept). */
  removed: number[]
  changed: UnitDelta[]
  /** Units born during the visit (summons, waves, spirits), whole. */
  added: Unit[]
  hero: Omit<HeroState, 'unit'> & { unit: number }
  groups: GroupState[]
  sideGroups: GroupState[]
  branches: BranchState[]
  groupsDone: number
  chests: ChestState[]
  herbs: HerbState[]
  /** The outcrops (#99); a save from before ore has none. */
  ores?: OreState[]
  /** A cage's key (#100). */
  cageKey?: CageKeyState | null
  /** The King's key to his prisoners' cage (#269). */
  kingKey?: CageKeyState | null
  throne?: { x: number; z: number; broken: boolean; told?: boolean } | null
  /** The first visit's palisade gate (#194). */
  gate?: GateState | null
  captives?: CaptiveState[]
  /** The Hollows' chain gang (#205). */
  rebels?: RebelState | null
  /** The first visit's camp (#156). */
  camp?: CampState | null
  /** The stretched first level's road: the purse (taken or not) and the cart (shut, sliding, aside). */
  purses?: PurseState[]
  cart?: CartState | null
  /** The first level's river boat (`riverBoat.ts`). */
  boat?: BoatState | null
  /** The first level's optional bear (`bear.ts`). */
  bear?: BearState | null
  /** The first level's gnomes at their ore (#294, `gnomeMine.ts`). */
  gnomes?: GnomeState | null
  /** The first level's skill book (`herbs.ts`). */
  books?: BookState[]
  /** Before the second book (2026-12-16): the one book, or none. */
  book?: BookState | null
  /** The robbed caravan's dying guard (#255): waiting, his last words, or fallen back. */
  fallen?: FallenState | null
  /** The first level's stray dog (`dog.ts`). */
  dog?: DogState | null
  /** The ground giving under the first level's road (#254): where, and whether it has. */
  dig?: DigState | null
  /** The caravan's mule (#254): whether it has brayed. */
  mule?: MuleState | null
  /** The first level's signpost (#277). */
  roadSign?: { x: number; z: number } | null
  /** The Hollows' cart run to the King (#playtest-weakspots): waiting, or where it stopped. */
  ride?: RideState | null
  /** The Hollows' set fights (the cook's pot, the lane, the gallery, the false floor): what has been told, cut or fallen. */
  tricks?: TrickState | null
  /** The ground that is laid for the whole visit (the Brood Mother's webs, an invaded zone's scars), in the order it was laid: where its next tick stands. */
  ground?: Array<{ t: number; next: number }>
  /** The frenzy clocks of the bosses, elites and champions (`frenzy.ts`), by unit. */
  frenzy?: Array<[number, FrenzyState]>
  pieces: PieceState[]
  caravan: CaravanState | null
  plates: PlateState[]
  puzzle: PuzzleState | null
  doors: DoorState[]
  specialOpened: string[]
  wave: WaveState
  owned: string[]
  ended: Sim['ended']
  endedT: number
  endReady: boolean
  leaving: boolean
  leaveAt: number
  leaveOpened: boolean
}

/** A field that lasts the whole visit (a web, a scar): the plan lays it, so a save keeps only its clock. */
const permanent = (f: { active: boolean; dur: number }): boolean => f.active && f.dur >= 1e8

const signature = (units: readonly Unit[]): string => units.map(u => `${u.id}:${u.kind}`).join(',')

const fieldsOf = (u: Unit): Record<string, string> => {
  const r: Record<string, string> = {}
  for (const k of Object.keys(u)) {
    const v = (u as unknown as Record<string, unknown>)[k]
    if (v !== undefined) r[k] = JSON.stringify(v)
  }
  return r
}

/** Record the visit as generated. Call once, right after generation. */
export const captureBaseline = (sim: Sim): SimBaseline => {
  const units = new Map<number, Record<string, string>>()
  for (const u of sim.units) units.set(u.id, fieldsOf(u))
  return { units, sig: signature(sim.units) }
}


/** The visit as it stands now, against its baseline. */
export const snapshotSim = (sim: Sim, base: SimBaseline): SimSnapshot => {
  const dice = rngState(sim.rng)
  if (dice === null) throw new Error('snapshot: the fight\'s dice cannot be read')
  const present = new Set<number>()
  const changed: UnitDelta[] = []
  const added: Unit[] = []
  for (const u of sim.units) {
    present.add(u.id)
    const b = base.units.get(u.id)
    if (!b) { added.push(plain(u)); continue }
    const now = fieldsOf(u)
    const d: Record<string, unknown> = {}
    for (const k of Object.keys(now)) if (now[k] !== b[k]) d[k] = JSON.parse(now[k]!)
    const gone = Object.keys(b).filter(k => !(k in now))
    if (Object.keys(d).length || gone.length) changed.push(gone.length ? { id: u.id, d, x: gone } : { id: u.id, d })
  }
  const removed = [...base.units.keys()].filter(id => !present.has(id))
  const { unit, ...hero } = sim.hero
  return {
    v: SNAPSHOT_VERSION,
    sig: base.sig,
    time: sim.time,
    rng: dice,
    core: { nextId: sim.core().nextId, dangerN: sim.core().dangerN },
    removed,
    changed,
    added,
    hero: { ...plain(hero), unit: unit.id },
    groups: plain(sim.groups),
    sideGroups: plain(sim.sideGroups),
    branches: plain(sim.branches),
    groupsDone: sim.groupsDone,
    chests: plain(sim.chests),
    herbs: plain(sim.herbs),
    ores: plain(sim.ores),
    cageKey: plain(sim.cageKey),
    kingKey: plain(sim.kingKey),
    throne: plain(sim.throne),
    gate: plain(sim.gate),
    captives: plain(sim.captives),
    rebels: plain(sim.rebels),
    camp: plain(sim.camp),
    purses: plain(sim.purses),
    cart: plain(sim.cart),
    boat: plain(sim.boat),
    bear: plain(sim.bear),
    gnomes: plain(sim.gnomes),
    books: plain(sim.books),
    fallen: plain(sim.fallen),
    dog: plain(sim.dog),
    dig: plain(sim.dig),
    mule: plain(sim.mule),
    roadSign: plain(sim.roadSign),
    tricks: plain(sim.tricks),
    ride: plain(sim.ride),
    frenzy: sim.units.flatMap(u => { const f = frenzyOf(u); return f ? [[u.id, { ...f }] as [number, FrenzyState]] : [] }),
    ground: sim.fields.filter(permanent).map(f => ({ t: f.t, next: f.next })),
    pieces: plain(sim.pieces),
    caravan: plain(sim.caravan),
    plates: plain(sim.plates),
    puzzle: plain(sim.puzzle),
    doors: plain(sim.doors),
    specialOpened: [...sim.specialOpened],
    wave: plain(sim.wave),
    owned: [...sim.owned],
    ended: sim.ended,
    endedT: sim.endedT,
    endReady: sim.endReady,
    leaving: sim.leaving,
    leaveAt: sim.leaveAt,
    leaveOpened: sim.leaveOpened
  }
}

/**
 * Lay a snapshot over a freshly generated visit. Returns false — and changes
 * nothing — when the snapshot is not of this visit (another version, another
 * seed, a game update that generates the zone differently).
 */
export const restoreSim = (sim: Sim, base: SimBaseline, s: SimSnapshot): boolean => {
  if (!s || s.v !== SNAPSHOT_VERSION || s.sig !== base.sig) return false
  const byId = new Map(sim.units.map(u => [u.id, u]))
  if (s.changed.some(c => !byId.has(c.id)) || !(byId.has(s.hero.unit) || s.added.some(a => a.id === s.hero.unit))) return false

  const removed = new Set(s.removed)
  const units: Unit[] = []
  for (const u of sim.units) if (!removed.has(u.id)) units.push(u)
  for (const c of s.changed) {
    const u = byId.get(c.id)! as unknown as Record<string, unknown>
    Object.assign(u, plain(c.d))
    for (const k of c.x ?? []) delete u[k]
  }
  for (const a of s.added) units.push(plain(a))
  sim.restoreCore(s.core, units)
  setRngState(sim.rng, s.rng)
  sim.time = s.time

  const { unit, ...hero } = plain(s.hero)
  Object.assign(sim.hero, hero, { unit: sim.get(unit)! })

  sim.groups = plain(s.groups)
  sim.sideGroups = plain(s.sideGroups)
  sim.branches = plain(s.branches)
  sim.groupsDone = s.groupsDone
  sim.chests = plain(s.chests)
  sim.herbs = plain(s.herbs)
  if (s.ores) sim.ores = plain(s.ores)
  if (s.cageKey !== undefined) sim.cageKey = plain(s.cageKey)
  if (s.kingKey !== undefined) sim.kingKey = plain(s.kingKey)
  if (s.throne !== undefined) sim.throne = plain(s.throne)
  if (s.gate !== undefined) sim.gate = plain(s.gate)
  if (s.captives) sim.captives = plain(s.captives)
  if (s.rebels !== undefined) sim.rebels = plain(s.rebels)
  if (s.camp !== undefined) sim.camp = plain(s.camp)
  if (s.purses) sim.purses = plain(s.purses)
  if (s.cart !== undefined) sim.cart = plain(s.cart)
  if (s.boat !== undefined) sim.boat = plain(s.boat)
  if (s.bear !== undefined) sim.bear = plain(s.bear)
  if (s.gnomes !== undefined) sim.gnomes = plain(s.gnomes)
  if (s.books !== undefined) sim.books = plain(s.books)
  else if (s.book !== undefined) {
    // A save from before the second book: the ledge's as it was, the boss floor's as the plan laid it.
    const old = s.book ? plain(s.book) : null
    sim.books = sim.books.map(b => (old && b.skill === old.skill ? old : b))
  }
  if (s.fallen !== undefined) sim.fallen = plain(s.fallen)
  if (s.dog !== undefined) sim.dog = plain(s.dog)
  if (s.dig !== undefined) sim.dig = plain(s.dig)
  if (s.mule !== undefined) sim.mule = plain(s.mule)
  if (s.roadSign !== undefined) sim.roadSign = plain(s.roadSign)
  if (s.tricks !== undefined) sim.tricks = plain(s.tricks)
  if (s.ride !== undefined) { sim.ride = plain(s.ride); settleRide(sim) }
  for (const [id, f] of s.frenzy ?? []) { const u = sim.get(id); if (u) setFrenzyOf(u, { ...f }) }
  if (s.ground) {
    const laid = sim.fields.filter(permanent)
    s.ground.forEach((g, i) => { if (laid[i]) { laid[i]!.t = g.t; laid[i]!.next = g.next } })
  }
  sim.pieces = plain(s.pieces)
  sim.caravan = plain(s.caravan)
  sim.plates = plain(s.plates)
  sim.puzzle = plain(s.puzzle)
  // A door that was open lets the ground through again (the fresh grid has it sealed).
  sim.doors = plain(s.doors)
  const g = sim.grid
  for (const d of sim.doors) {
    if (!d.open) continue
    for (const k of d.cells) {
      const i = k % g.w
      setCellBit(g, i, (k - i) / g.w, SOLID_SEALED, false)
    }
  }
  // A thorn hedge that was up is up again (the shaman's room, `shaman.ts`).
  for (const gr of sim.groups) for (const q of gr.shaman?.hedges ?? []) if (q.shut) for (const k of q.cells) setCellBit(g, k % g.w, Math.floor(k / g.w), SOLID_LOW, true)
  sim.specialOpened = [...s.specialOpened]
  sim.wave = plain(s.wave)
  sim.owned = new Set(s.owned)
  sim.ended = s.ended
  sim.endedT = s.endedT
  sim.endReady = s.endReady
  sim.leaving = s.leaving
  sim.leaveAt = s.leaveAt
  sim.leaveOpened = s.leaveOpened
  // Nothing in flight survives a save: the regenerated visit has none (no
  // projectile, field, wall or warning yet), so there is nothing to clear
  // but the generation's own events.
  sim.events.length = 0
  return true
}
