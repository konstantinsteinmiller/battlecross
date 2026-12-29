import { WALK_ATTACK } from './flags'
import { mulberry32, type Rng } from './rng'
import { createGrid, nearestOpen, type Grid } from './grid'
import type { HeroBuild } from './stats'
import type { ChestTier, LootKind } from '../data/loot'
import type { BranchPlan, ChestRole } from './zoneFeatures'
import type { HerbState, PieceState } from './herbs'
import type { OreState } from './ores'
import type { CageKeyState, CaptiveState } from './cages'
import type { CampState } from './camp'
import type { SpareState } from './spare'
import type { ExitLight } from './exitLight'
import type { ExitGateState } from './exitGate'
import type { AssaultState } from './assault'
import type { TrickState } from './tricks'
import type { MimicState } from './mimic'
import type { UnderState } from './undercroft'
import type { RideState } from './hollowsRide'
import type { RebelState } from './rebels'
import type { CelebrationState } from './celebrate'
import type { DescentState } from './descent'
import type { ChaseState } from './chase'
import type { GateState } from './gate'
import type { CartState, PurseState } from './corridor'
import type { BoatState } from './riverBoat'
import type { BearState } from './bear'
import type { GnomeState } from './gnomeMine'
import type { BookState } from './herbs'
import type { GorgeState } from './gorge'
import type { GraceState } from './grace'
import type { FallenState } from './fallen'
import type { DogState } from './dog'
import type { ShamanState } from './shaman'
import type { DigState } from './digging'
import type { MuleState } from './roadStory'
import type { CaravanState } from './caravan'
import type {
  Action, Danger, Field, Projectile, SimEvent, Status, StatusId, Team, TempWall, Unit, UnitStats, Rank
} from './types'

/**
 * ─── The simulation world ────────────────────────────────────────────────────
 *
 * One `Sim` is one zone visit: the grid, every unit on it, the projectiles and
 * ground fields in flight, and the hero's own state (loadout, cooldowns, heat,
 * the rewind history). It advances in fixed steps (`step.ts`) and reports what
 * happened as `events`, which the view drains to draw, shake and play sounds.
 *
 * Nothing here imports three.js or Vue.
 */

/** What the hero is trying to do. */
export interface Order {
  /** `chest`: walk up to a chest and open it (`targetId` is the chest's id). */
  kind: 'none' | 'move' | 'attack' | 'interact' | 'chest' | 'mine'
  targetId: number
  x: number
  z: number
}

/** A cast waiting for the hero to walk into range. */
export interface QueuedCast {
  slot: number
  targetId: number
  x: number
  z: number
  /** The player aimed it (a drag): the point is kept even if a target moves. */
  aimed: boolean
}

export interface HeroSample {
  t: number
  x: number
  z: number
  hp: number
  mana: number
}

export interface HeroState {
  unit: Unit
  build: HeroBuild
  /** The six active slots (skill ids, '' = empty). */
  skills: string[]
  cd: number[]
  cdMax: number[]
  /** Heat gauge 0..100 and seconds of overheat lock-out left. */
  heat: number
  overheatT: number
  usesHeat: boolean
  potions: number
  potionsMax: number
  potionCd: number
  /** Mana potions: a carried stock (kept between visits), its cap and its own cooldown. */
  manaPotions: number
  manaPotionsMax: number
  manaPotionCd: number
  /** Elixirs carried (roadmap #87): how many of each, the one the third flask
   *  pours, and its cooldown (shared by every elixir). */
  elixirs: Record<string, number>
  elixirPick: string
  elixirCd: number
  /** Seconds until the dodge roll is back. */
  rollCd: number
  order: Order
  queued: QueuedCast | null
  /** The stick / keys this step, in world space (x right, z down-screen). */
  stickX: number
  stickZ: number
  /** Position, health and mana over the last seconds (Chrono Rewind). */
  history: HeroSample[]
  historyT: number
  /** The run's tally (the result screen). */
  xp: number
  gold: number
  kills: number
  items: string[]
  /** Chests opened this visit, and the chest being opened now (-1: none). */
  chests: number
  opening: number
  /** The outcrop being mined now (-1: none, roadmap #99). */
  mining: number
  /** Damage the hero has dealt and taken (balance tests, the result screen). */
  dealt: number
  taken: number
  /** Health actually lost: each blow counts no more than the health it found
   *  (an overkill is not counted twice); healing does not pay it back. The
   *  careful clear reads it (#113). */
  lost: number
  /** Minion damage multiplier (Charisma + Sovereign's Signet). */
  minionMul: number
  /** Level at the start of the visit and now (XP is banked live). */
  level: number
  xpInto: number
  /** Seconds of double kill XP left (roadmap #9): drains with fight time. */
  rested: number
  /** Kills by enemy kind (the faction contracts count them, roadmap #15). */
  killKinds: Record<string, number>
  /** Times the hero fell and got up again (Second wind; the Dragoon's trial, afterplay §10). */
  falls?: number
  /** What felled the hero last (the play stats, #Analytics-1): its class and the killer's kind ('' for a hazard). */
  downBy?: { cause: 'boss' | 'elite' | 'foe' | 'hazard'; kind: string }
  /** Herbs picked this visit, by plant (roadmap #88). */
  herbs: Record<string, number>
  /** Ore mined this visit, nuggets by metal (roadmap #99). */
  ores: Record<string, number>
  /** Treasure map pieces picked up this visit (roadmap #89). */
  pieces: string[]
}

/** One encounter: a pack of enemies that wakes together. */
export interface GroupState {
  id: number
  x: number
  z: number
  /** Unit ids. */
  members: number[]
  awake: boolean
  cleared: boolean
  /** The pack that ends the zone (its boss or elite). */
  finale: boolean
  /** The finale's boss has stood in it (`stepRout`): once none is left, the rest of the pack flees. */
  hadBoss?: boolean
  /** Its pack has been sent running. */
  routed?: boolean
  boss: string
  /** A side pack off the main chain: it never counts for the win or the HUD's
   *  pips, and it only notices a hero who walks right up to it. */
  optional?: boolean
  /** The over-levelled optional elite. */
  champion?: boolean
  /** A side pack that stands its post (the first level's archer behind the cart): it counts toward the level's full clear (`firstXp.ts`). */
  post?: boolean
  /** The two archers on the ledge over the first level's bridge (`gorge.ts`). */
  gorge?: boolean
  /** Metres it sees the hero at, at most (the tutorial's first pack: it wakes mid-screen, never under the HUD; #playtest-weakspots #3). */
  wakeR?: number
  /** It looks up for a hero it sees only if he can walk to it within this far (m): a pack seen across water (`PackPlan.walkWake`). */
  walkWake?: number
  /** The goblin shaman hidden in the grass (the stretched first level, `shaman.ts`): nobody stands here until it jumps out. */
  shaman?: ShamanState
  /** A pack lying in wait (the stretched tutorial's ambush, `ambush.ts`): nobody stands here until the trapdoor is sprung. */
  ambush?: { kinds: string[]; x: number; z: number; carts: Array<{ x: number; z: number }>; sprung: boolean; /** Sim time the hatch started to crack (-1: not yet). */ crackAt?: number; /** The cart on the left: it breaks to small pieces when the hatch gives way (its cells open to walk). */ smash?: { x: number; z: number; a: number; cells: number[] }; /** The wagon on the hatch's other side: it breaks up too (owner, 2026-12-12). */ smash2?: { x: number; z: number; a: number; cells: number[] }; /** The raiders are down: the way leads on past the hatch (the group's point was moved there). */ on?: boolean; /** The raider the pit is taking (a hero who rolled off the hatch in time, `ambush.ts` `stepPit`): his unit, the sim time he leapt, where from. */ pit?: { unit: number; at: number; x: number; z: number }; /** The wolves' pounce after the raiders (`ambush.ts`): when the last raider fell, each wolf's leap, and whether all have landed. */ wolves?: WolfPounce }
}

/** The wolves that pounce out of the trees once the hero has walked on past the beaten ambush (`ambush.ts`). */
export interface WolfPounce {
  t0: number
  snarled: boolean
  done: boolean
  pack: Array<{ id: number; at: number; x0: number; z0: number; x1: number; z1: number; up: boolean; down: boolean }>
}

/** Side groups are numbered from here, so a unit's `group` tells which list it is in. */
export const SIDE_GROUP = 1000

/** A way off the main road as the visit plays it (roadmap #70; `route.ts`). */
export interface BranchState {
  id: number
  kind: BranchPlan['kind']
  /** Main clearings: the fork and the rejoin (-1: a dead end). */
  from: number
  to: number
  /** Its clearing (metres) and the way's bends from the fork to its end. */
  x: number
  z: number
  way: ReadonlyArray<{ x: number; z: number }>
  /** The side group that holds it, and the chest it pays (-1: none). */
  group: number
  chest: number
  /** Its signpost by the road (null: none stands). */
  fork: { x: number; z: number } | null
}

/** One thing a chest holds, decided when the visit began. */
export interface LootDraw {
  kind: LootKind
  /** Gold: the pile. */
  gold: number
  /** Equipment: a roll 0..1 that picks the piece when the chest opens (so two
   *  chests never hand out the same new item), or a named piece. */
  u: number
  item: string
}

export interface ChestState {
  id: number
  x: number
  z: number
  /** Where the hero stands to open it. */
  sx: number
  sz: number
  tier: ChestTier
  role: ChestRole
  /** `hidden`: behind a door that has not opened. */
  state: 'hidden' | 'closed' | 'opening' | 'open'
  /** The door that hides it and the side group that guards it (-1: none). */
  door: number
  guard: number
  loot: LootDraw[]
  /** A one-time chest's save key ('' for a chest that refills each visit). */
  special: string
  /** Sim time it was opened at. */
  openedAt: number
  /** The first level's chest thief (#Event-Analysis round 3, `sim/thief.ts`): his run, while the chest is his (it is `hidden` then). */
  thief?: ThiefRun
}

/** The chest thief's run (`sim/thief.ts`), kept on the chest he takes so a saved visit keeps it. */
export interface ThiefRun {
  /** His unit. */
  id: number
  /** `hide` crouched behind the chest; `grab` up with it; `run` off with it; `cornered` stopped short of the trapdoor; `caught` down. */
  phase: 'hide' | 'grab' | 'run' | 'cornered' | 'caught'
  /** Seconds in the phase. */
  t: number
  /** Where he runs to. */
  x1: number
  z1: number
  /** How many times he has darted away from the hero while cornered. */
  darts: number
  /** Where he last stood (the chest falls there). */
  lx: number
  lz: number
}

export interface PlateState {
  id: number
  x: number
  z: number
  symbol: number
  /** Pressed in its turn: it stays lit. */
  lit: boolean
  /** The hero is standing on it. */
  down: boolean
}

export interface PuzzleState {
  /** Plate ids in order. */
  order: number[]
  /** How many of them have been pressed in turn. */
  step: number
  solved: boolean
  door: number
}

export interface DoorState {
  id: number
  cells: number[]
  x: number
  z: number
  open: boolean
}

export interface WaveState {
  n: number
  /** Waves fought to the last enemy (the colosseum's score, roadmap #10). */
  cleared: number
  /** Seconds until the next wave spawns (after the last one is dead). */
  rest: number
  alive: number
}

import type { ArenaMod } from '../arenaWeek'
import type { PressureState } from './pressure'
import type { SiegeState } from './siege'
import type { ArenaAct } from './arenaWaves'

export interface SimOptions {
  seed: number
  w: number
  h: number
  /** Enemy level of this visit. */
  level: number
  /** Health and damage multiplier from the difficulty setting. */
  difficulty: number
  mode: 'zone' | 'arena' | 'town'
  zone: string
}

export class Sim {
  /** The fight's dice. */
  rng: Rng
  readonly seed: number
  readonly grid: Grid
  readonly level: number
  readonly difficulty: number
  readonly mode: 'zone' | 'arena' | 'town'
  readonly zone: string
  time = 0
  units: Unit[] = []
  private byId = new Map<number, Unit>()
  private nextId = 1
  projectiles: Projectile[] = []
  fields: Field[] = []
  walls: TempWall[] = []
  events: SimEvent[] = []
  /** The warnings on the ground now (kept from the `tele` events, gone once landed). */
  dangers: Danger[] = []
  private dangerN = 0
  hero!: HeroState
  /** The MAIN chain's packs. The last one's fall wins the visit. */
  groups: GroupState[] = []
  /** Optional packs (a chest's guard, a champion): ids from `SIDE_GROUP`. */
  sideGroups: GroupState[] = []
  /** The ways off the main road and what holds them (roadmap #70). */
  branches: BranchState[] = []
  groupsDone = 0
  chests: ChestState[] = []
  /** Herbs lying in the wild this visit (`herbs.ts`). */
  herbs: HerbState[] = []
  /** Ore outcrops this visit (`ores.ts`, roadmap #99). */
  ores: OreState[] = []
  /** A cage's key lying in the place (`cages.ts`, roadmap #100). */
  cageKey: CageKeyState | null = null
  /** The Goblin King's golden key to his prisoners' cage (`kingCage.ts`, #269): nowhere (`drop` -1) until he falls. */
  kingKey: CageKeyState | null = null
  /** "Rescue the prisoners" tapped in the King's hall: the walk to the key, then the cage (`kingCage.ts`). */
  kingAuto: { kind: '' | 'move' | 'chest' } | null = null
  /** The Goblin King's throne in his hall (#270): where it stands, and whether Tusker has smashed it. */
  throne: { x: number; z: number; broken: boolean; told?: boolean } | null = null
  /** The first visit's palisade gate and the key that opens it (`gate.ts`); null elsewhere. */
  gate: GateState | null = null
  /** The stretched first level's road after the ambush: the purse lying on it and the cart across it (`corridor.ts`). */
  purses: PurseState[] = []
  cart: CartState | null = null
  /** The skill books lying in the place (the first level's two, `herbs.ts`). */
  books: BookState[] = []
  /** The boat on the first level's river (`riverBoat.ts`). */
  boat: BoatState | null = null
  /** The first level's optional bear (`bear.ts`). */
  bear: BearState | null = null
  /** The first level's gnomes at their ore across the river (#294, `gnomeMine.ts`). */
  gnomes: GnomeState | null = null
  /** The first level's bridge under the archers' ledge (#279, `gorge.ts`). */
  gorge: GorgeState | null = null
  /** The guard with the sword in him on the way on out of the first fight's room (`fallen.ts` `stepGutted`): his unit, the sim
   *  time his sword tips over (-1: the first pack still stands), the clatters heard. */
  gutted: { unit: number; at: number; hits: number } | null = null
  /** The Goblin Hollows' three soft minutes (`grace.ts`), which begin once the hero is under 70 % of his health: null everywhere else. */
  grace: GraceState | null = null
  /** The robbed caravan's dying guard by the first chest (`fallen.ts`, #255); null elsewhere. */
  fallen: FallenState | null = null
  /** The stray dog of the first level (`dog.ts`); null elsewhere. */
  dog: DogState | null = null
  /** Where the ground gives under the first level's road (`digging.ts`, #254); null elsewhere. */
  dig: DigState | null = null
  /** The caravan's mule on the first level's road (#254): has it seen the hero yet. */
  mule: MuleState | null = null
  /** The first level's signpost by the landing (#277, `roadStory.ts`), from the plan. */
  roadSign: { x: number; z: number } | null = null
  /** The people in that cage, and once freed, on their way home (`cages.ts`). */
  captives: CaptiveState[] = []
  /** The first visit's camp of rescued teachers (`camp.ts`, roadmap #156); null elsewhere. */
  camp: CampState | null = null
  /** The boss of this visit is spared for its decision (`spare.ts`, #321); null: it dies like any other. */
  spare: SpareState | null = null
  /** The way out in the world (#268): a light the hero walks into to leave, once the place may be left (`exitLight.ts`). */
  exitLight: ExitLight | null = null
  /** The gate in the north rim of the boss's room (`exitGate.ts`): walking through it leaves a won place. */
  exitGate: ExitGateState | null = null
  /** The siege of the Hollows' gate before the first entry (roadmap #204, `assault.ts`); null elsewhere. */
  assault: AssaultState | null = null
  /** The Hollows' sections' tricks: the cook's stew pot and the boulder lane's lever (`tricks.ts`, roadmap #EXT-2); null elsewhere. */
  tricks: TrickState | null = null
  /** The chests that turned out to be mimics (`mimic.ts`, roadmap #225), and how many are still owed this visit. */
  mimics: MimicState[] = []
  /** The Smugglers' Undercroft under the first level (`undercroft.ts`, roadmap #EXT-1); null elsewhere. */
  under: UnderState | null = null
  /** The Hollows' cart run up to the King's hall (`hollowsRide.ts`); null elsewhere. */
  ride: RideState | null = null
  mimicLeft = 0
  /** The Hollows' chain gang of gnome diggers while the King lives (roadmap #205, `rebels.ts`); null elsewhere. */
  rebels: RebelState | null = null
  /** The celebration in the Hollows after the Goblin King's answer (roadmap #206, `celebrate.ts`); null elsewhere. */
  celebrate: CelebrationState | null = null
  /** The film between the first level and the Undercroft (roadmap #248, `descent.ts`); null elsewhere. */
  descent: DescentState | null = null
  /** The wagon chase at the edge of the Whispering Woods (roadmap #260, `chase.ts`); null elsewhere. */
  chase: ChaseState | null = null
  /** The treasure map's pieces lying in this zone (roadmap #89). */
  pieces: PieceState[] = []
  /** The caravan of an escort (roadmap #85, `caravan.ts`); null: none. */
  caravan: CaravanState | null = null
  plates: PlateState[] = []
  puzzle: PuzzleState | null = null
  doors: DoorState[] = []
  /** One-time chests opened this visit (their save keys). */
  specialOpened: string[] = []
  /** Balance measurements only: damage dealt to enemies, by skill ('basic', 'minion', 'dot'). Off unless set. */
  meter: Record<string, number> | null = null
  /** A won visit may close: the colosseum's purse is paid, or the hero chose
   *  to leave a zone and its beat has passed (`leaveVisit`). */
  endReady = false
  /** The hero pressed Leave (when, and whether the finale's chest was opened for him then). */
  leaving = false
  leaveAt = 0
  leaveOpened = false
  wave: WaveState = { n: 0, cleared: 0, rest: 0, alive: 0 }
  /** Enemy damage multiplier on top of the difficulty (the opening fight, `OPENING.dmg`). */
  enemyDmgMul = 1
  /** Enemy blows take a minimum share of the hero's health (#233, `dealDamage`). Switched on by the game (`ZoneMode`); the sim and its test harnesses measure the base tuning without it unless asked. */
  damageFloors = false
  /** Enemy health multiplier (the opening fight once the hero knows the road teacher's skill, `OPENING.skillHp`). */
  enemyHpMul = 1
  /** A boss's health and blows on top of the above (the Hollows' bosses until the King's first fall, `coach/kitEase.ts` `bossEase`). */
  bossHpMul = 1
  bossHitMul = 1
  /** Every enemy blow is scaled by this as it lands (the opening boss's mercy, #155, `coach/tutorialAid.ts`). */
  /** The hero swings on the run (VITE_APP_WALK_ATTACK, `flags.ts`). */
  walkAttack = WALK_ATTACK
  foeHitMul = 1
  /** The tutorial level (the plains until first cleared): no charged blow or charge on the hero takes more than this share of his health (0: no cap). */
  chargedCap = 0
  /** Enemy blows are scaled by this too: the tutorial level's frustration relief (`coach/tutorialAid.ts`, `stepRelief`). */
  reliefMul = 1
  /** Basic swings the hero's own move dropped before they landed (the relief reads it). */
  swingCancels = 0
  /** An invaded zone (the afterplay, `invasion.ts`): kills pay `xpMul`, and
   *  the demon pylons (unit ids) and their side group stand. */
  invaded = false
  xpMul = 1
  pylons: number[] = []
  pylonGroup = -1
  /** Adaptive pressure (#124, `pressure.ts`): null where it never applies. */
  pressure: PressureState | null = null
  /** XP is earned but the level-up waits for the result screen (the opening
   *  fight: a refill there would undo its tuning). */
  holdLevelUp = false
  /** The stretched first level's own XP plan (`firstXp.ts`): level 2 with the second raider, level 3 as the Chief's crew falls. */
  firstXp = false
  /** The goblin rush (#277, `rush.ts`): its slam has landed; its level-up is paid. */
  rushSlammed = false
  rushPaid = false
  /** The view is away from the fight, or about to be: the cut to the cages is owed or playing (`zoneMode`, each frame). The road
   *  teacher does not step in meanwhile. */
  cutAway = false
  /** The colosseum's weekly modifier (roadmap #10; '' everywhere else). */
  arenaMod: ArenaMod | '' = ''
  /** The colosseum wave's own scenario while it stands (`arenaWaves.ts`). */
  arenaAct: ArenaAct | null = null
  /** The colosseum's middle (set with the plan; the scenarios are drawn round it). */
  arenaCx = 0
  arenaCz = 0
  /** The Siege of Bastion (afterplay §8, `siege.ts`): its gate, waves and defences; null everywhere else. */
  siege: SiegeState | null = null
  /** Where waves spawn (arena) and where the zone's exit / chest stands. */
  spawnPoints: Array<[number, number]> = []
  /** Where the hero came in: the way a boss's mount leaves by (`sim/bosses`). */
  start = { x: 0, z: 0 }
  ended: '' | 'victory' | 'defeat' = ''
  /** Seconds since the outcome was decided (the mode waits out a beat). */
  endedT = 0
  /** Loot tables for this visit (set by the director). */
  /** `infernal` / `after`: an invaded visit's Infernal twins and its afterplay boss's pair (`relics.ts`). */
  dropTable: { mob: string[]; chest: string[]; boss: string[]; secret: string[]; infernal?: string[]; after?: string[] } = { mob: [], chest: [], boss: [], secret: [] }
  /** Items the hero already owns (drops prefer something new). */
  owned = new Set<string>()
  /** Extra hostile packs from quest consequences (kind ids). */
  ambushers: string[] = []
  /** Things due later in sim time: a meteor's landing, a second strike. */
  private timers: Array<{ t: number; fn: () => void }> = []

  constructor(o: SimOptions) {
    this.rng = mulberry32(o.seed)
    this.seed = o.seed
    this.grid = createGrid(o.w, o.h)
    this.level = o.level
    this.difficulty = o.difficulty
    this.mode = o.mode
    this.zone = o.zone
  }

  /** What is acting right now (a skill's id, or `kind:ability`): every effect sent out names it, those due later too. View only. */
  cause = ''

  /** Run `fn` as `cause`. */
  as(cause: string, fn: () => void): void {
    const was = this.cause
    this.cause = cause
    try { fn() } finally { this.cause = was }
  }

  emit(e: SimEvent): void {
    if (e.t === 'fx' && this.cause && !e.by) e.by = this.cause
    if (this.events.length < 400) this.events.push(e)
    if (e.t === 'tele') {
      // Those that have landed go; this one stays until it lands.
      if (this.dangers.length > 24 || (this.dangers.length && this.dangers[0]!.at < this.time)) this.dangers = this.dangers.filter(d => d.at >= this.time)
      this.dangers.push({ tele: e.tele, x: e.tele.x, z: e.tele.z, a: e.tele.a, at: this.time + e.tele.dur, t0: this.time, n: ++this.dangerN })
    }
  }

  /** A shadow that follows its unit does so until it locks; a cone or a line turns toward it from where it starts. */
  stepDangers(): void {
    for (const d of this.dangers) {
      const f = d.tele.follow
      if (!f || this.time - d.t0 >= (d.tele.lock ?? 0)) continue
      const u = this.byId.get(f)
      if (!u || !u.alive) continue
      if (d.tele.shape === 'circle') { d.x = u.x; d.z = u.z } else d.a = Math.atan2(u.x - d.x, u.z - d.z)
    }
  }

  /** Run `fn` after `sec` seconds of SIM time (it stops with a pause or hit-stop). */
  after(sec: number, fn: () => void): void {
    const cause = this.cause
    this.timers.push({ t: this.time + sec, fn: cause ? () => this.as(cause, fn) : fn })
  }

  runTimers(): void {
    const ts = this.timers
    for (let i = ts.length - 1; i >= 0; i--) {
      if (ts[i]!.t > this.time) continue
      const fn = ts[i]!.fn
      ts.splice(i, 1)
      fn()
    }
  }

  /**
   * Run `fn` with another stream as the world's dice, then put the fight's
   * own back untouched. What a visit holds beside its packs is set up this
   * way, so a seed's battles roll exactly as they would in the bare zone.
   */
  withStream(rng: Rng, fn: () => void): void {
    const keep = this.rng
    this.rng = rng
    try { fn() } finally { this.rng = keep }
  }

  /** Saved games (`snapshot.ts`): the private bookkeeping a visit needs to
   *  carry on from where it was saved. */
  core(): { nextId: number; dangerN: number; timers: number } {
    return { nextId: this.nextId, dangerN: this.dangerN, timers: this.timers.length }
  }

  /** Saved games: put the units and the bookkeeping back. Pending timers (a
   *  meteor still falling, a second strike due) are closures and do not
   *  survive a save; they are dropped. */
  restoreCore(c: { nextId: number; dangerN: number }, units: Unit[]): void {
    this.nextId = c.nextId
    this.dangerN = c.dangerN
    this.units = units
    this.byId.clear()
    for (const u of units) this.byId.set(u.id, u)
    this.timers.length = 0
  }

  /** A unit's encounter group, main or side. */
  groupById(id: number): GroupState | undefined {
    return id >= SIDE_GROUP ? this.sideGroups[id - SIDE_GROUP] : id >= 0 ? this.groups[id] : undefined
  }

  get(id: number): Unit | undefined {
    return id > 0 ? this.byId.get(id) : undefined
  }

  /** A living unit by id, or undefined. */
  live(id: number): Unit | undefined {
    const u = id > 0 ? this.byId.get(id) : undefined
    return u && u.alive ? u : undefined
  }

  addUnit(o: {
    kind: string; team: Team; rank: Rank; level: number; x: number; z: number; r: number; h: number; s: UnitStats
    facing?: number; ownerId?: number; life?: number; group?: number; npc?: string; abilityCount?: number
  }): Unit {
    const p: [number, number] = [o.x, o.z]
    nearestOpen(this.grid, o.x, o.z, p)
    const u: Unit = {
      id: this.nextId++,
      kind: o.kind,
      team: o.team,
      rank: o.rank,
      level: o.level,
      x: p[0], z: p[1], px: p[0], pz: p[1], vx: 0, vz: 0,
      facing: o.facing ?? 0,
      r: o.r,
      h: o.h,
      hp: o.s.maxHp,
      mana: o.s.maxMana,
      shield: 0,
      shieldT: 0,
      alive: true,
      deadT: 0,
      s: o.s,
      statuses: [],
      targetId: 0,
      hasGoal: false,
      goalX: p[0],
      goalZ: p[1],
      path: [],
      pathI: 0,
      repathT: 0,
      attackCd: 0.2 + this.rng() * 0.5,
      aim: o.facing ?? 0,
      walkAtk: false,
      action: null,
      cds: new Array<number>(o.abilityCount ?? 0).fill(0),
      ai: 'idle',
      aiT: 0,
      homeX: p[0],
      homeZ: p[1],
      group: o.group ?? -1,
      awake: o.team === 0,
      ownerId: o.ownerId ?? 0,
      life: o.life ?? -1,
      kx: 0,
      kz: 0,
      anim: 'idle',
      animT: this.rng() * 3,
      animStyle: 0,
      flinch: 0,
      swings: 0,
      phase: 1,
      npc: o.npc,
      icd: {}
    }
    this.units.push(u)
    this.byId.set(u.id, u)
    this.emit({ t: 'spawn', unit: u.id })
    return u
  }

  /** Take a unit out of the world at once, alive (a freed captive gone home). */
  dismiss(u: Unit): void {
    const i = this.units.indexOf(u)
    if (i >= 0) this.units.splice(i, 1)
    this.byId.delete(u.id)
  }

  /** Drop units that have been dead long enough for their fade to finish. */
  sweep(): void {
    let w = 0
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i]!
      if (!u.alive && u.deadT > 3 && u.rank !== 'hero') {
        this.byId.delete(u.id)
        continue
      }
      this.units[w++] = u
    }
    this.units.length = w
  }

  // ─── Queries ─────────────────────────────────────────────────────────────

  /** The nearest living unit of `team` to a point within `maxDist`, visible
   *  (not stealthed) to the asker. */
  nearest(team: Team, x: number, z: number, maxDist: number, skipId = 0): Unit | undefined {
    let best: Unit | undefined
    let bd = maxDist * maxDist
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i]!
      if (!u.alive || u.team !== team || u.id === skipId || u.rank === 'npc' || outOfReach(u)) continue
      if (hasStatus(u, 'stealth')) continue
      const d = (u.x - x) * (u.x - x) + (u.z - z) * (u.z - z)
      if (d < bd) { bd = d; best = u }
    }
    return best
  }

  /** Every living unit of `team` whose body touches the circle. */
  inCircle(team: Team, x: number, z: number, r: number, out: Unit[]): Unit[] {
    out.length = 0
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i]!
      if (!u.alive || u.team !== team || u.rank === 'npc' || outOfReach(u)) continue
      const rr = r + u.r
      if ((u.x - x) * (u.x - x) + (u.z - z) * (u.z - z) <= rr * rr) out.push(u)
    }
    return out
  }

  /** Every living unit of `team` inside a cone from (x, z) along angle `a`. */
  inCone(team: Team, x: number, z: number, a: number, len: number, half: number, out: Unit[]): Unit[] {
    out.length = 0
    const dx = Math.sin(a)
    const dz = Math.cos(a)
    const cos = Math.cos(half)
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i]!
      if (!u.alive || u.team !== team || u.rank === 'npc' || outOfReach(u)) continue
      const ux = u.x - x
      const uz = u.z - z
      const d = Math.hypot(ux, uz)
      if (d > len + u.r) continue
      // A body right on top of the apex is in the cone whatever its bearing.
      if (d < u.r + 0.2 || (ux * dx + uz * dz) / d >= cos) out.push(u)
    }
    return out
  }

  /** Every living unit of `team` within `half` metres of a segment. */
  inLine(team: Team, x: number, z: number, a: number, len: number, half: number, out: Unit[]): Unit[] {
    out.length = 0
    const dx = Math.sin(a)
    const dz = Math.cos(a)
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i]!
      if (!u.alive || u.team !== team || u.rank === 'npc' || outOfReach(u)) continue
      const ux = u.x - x
      const uz = u.z - z
      const along = ux * dx + uz * dz
      if (along < -u.r || along > len + u.r) continue
      const side = Math.abs(ux * dz - uz * dx)
      if (side <= half + u.r) out.push(u)
    }
    return out
  }

  /** The unit under a ground point (taps): the nearest whose padded body
   *  covers it. `pad` forgives a fat finger. */
  pick(team: Team | -1, x: number, z: number, pad: number): Unit | undefined {
    let best: Unit | undefined
    let bd = Infinity
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i]!
      if (!u.alive || (team !== -1 && u.team !== team)) continue
      if (u.rank === 'hero' || outOfReach(u)) continue
      // Someone still behind the bars is the cage's to answer (a tap opens it).
      if (u.rank === 'npc' && this.captives.some(p => p.unit === u.id && p.phase === 'caged')) continue
      const d = Math.hypot(u.x - x, u.z - z)
      if (d <= u.r + pad && d < bd) { bd = d; best = u }
    }
    return best
  }

  countAlive(team: Team, kind?: string, ownerId?: number): number {
    let n = 0
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i]!
      if (u.alive && u.team === team && (!kind || u.kind === kind) && (ownerId === undefined || u.ownerId === ownerId)) n++
    }
    return n
  }
}

// ─── Status helpers (read side; `combat.ts` owns the write side) ────────────

/** How high (metres) a boss must be before nothing on the ground reaches it. */
export const AIR_REACH = 1.2
/** A boss sunk this far into the ground (the Bore Mole's dive) cannot be touched. */
export const UNDER_REACH = -0.6

/** Out of everyone's reach: a boss in the air, or one that has left the field
 *  (`sim/bosses`), or the hero in a conversation (`sim/truce.ts`). */
export const outOfReach = (u: Unit): boolean => !!u.truce || (!!u.boss && (u.boss.alt > AIR_REACH || u.boss.alt < UNDER_REACH || u.boss.mode === 'gone'))

export const findStatus = (u: Unit, id: StatusId): Status | undefined => {
  const st = u.statuses
  for (let i = 0; i < st.length; i++) if (st[i]!.id === id) return st[i]
  return undefined
}

export const hasStatus = (u: Unit, id: StatusId): boolean => findStatus(u, id) !== undefined

/** The magnitude of a status, or 0 when the unit does not have it. */
export const statusV = (u: Unit, id: StatusId): number => findStatus(u, id)?.v ?? 0

export const newAction = (u: Unit, id: string, hitAt: number, end: number, targetId: number, x: number, z: number, ability = -1, slot = -1): Action => ({
  id, t: 0, hitAt, end, done: false, targetId, x, z, sx: u.x, sz: u.z, a: Math.atan2(x - u.x, z - u.z), ability, slot
})

/**
 * A won zone is at peace with what is left of its MAIN chain: those enemies
 * stand idle and nobody hurts them or is hurt by them. Side packs (a chest's
 * guard, a champion) stay optional fights to the end.
 */
export const atPeace = (sim: Sim, u: Unit): boolean =>
  sim.ended === 'victory' && sim.mode === 'zone' && u.team === 1 && u.group < SIDE_GROUP

export const dist = (a: Unit, b: Unit): number => Math.hypot(a.x - b.x, a.z - b.z)

/** Heading from (ax, az) toward (bx, bz): 0 faces +Z. */
export const angleTo = (ax: number, az: number, bx: number, bz: number): number => Math.atan2(bx - ax, bz - az)
