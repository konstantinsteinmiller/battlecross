import type { Attr, AttrBlock } from '../data/attributes'
import type { Mods } from '../data/mods'

/**
 * ─── Simulation types ────────────────────────────────────────────────────────
 *
 * Plain data. The sim is framework-free (no three.js, no Vue, no DOM), so it
 * runs unchanged in the game, in Vitest and in a Node balance script. The view
 * reads units and drains `events`; it never writes back.
 */

/** 0 = the hero's side (hero, minions, turrets), 1 = everything hostile. */
export type Team = 0 | 1

export type DamageType =
  | 'physical' | 'pierce'
  | 'fire' | 'frost' | 'holy' | 'poison' | 'acid' | 'temporal' | 'beam' | 'shadow' | 'blood'
  /** Ignores armour and resistance (reflected damage, delayed Time Distort). */
  | 'true'

export const isPhysical = (t: DamageType): boolean => t === 'physical' || t === 'pierce'

export type Rank = 'hero' | 'minion' | 'turret' | 'npc' | 'weak' | 'normal' | 'elite' | 'boss'

export interface UnitStats {
  maxHp: number
  maxMana: number
  hpRegen: number
  manaRegen: number
  armor: number
  /** Elemental resistance, 0..0.7. */
  resist: number
  block: number
  dodge: number
  /** Flat share taken off all / physical damage. */
  damageReduction: number
  physReduction: number
  /** Share taken off stun-like durations. */
  stunResist: number
  /** Effective attribute totals (the hero's; zero for everything else). */
  power: AttrBlock
  /** What a "100 %" hit of this unit deals when it has no attributes. */
  baseDmg: number
  critChance: number
  critMult: number
  spellCrit: number
  /** Attack / cast speed multiplier (1 = the weapon's own interval). */
  attackSpeed: number
  /** Metres per second. */
  moveSpeed: number
  cdr: number
  lifesteal: number
  physLifesteal: number
  damageMul: number
  manaDiscount: number
  // The basic attack
  atkScale: Attr
  atkStyle: 'melee' | 'ranged' | 'magic'
  atkType: DamageType
  atkRange: number
  atkInterval: number
  atkHeavy: boolean
  /** Chance of an off-hand follow-up strike. */
  dual: number
  /** The summed modifier bag (unique item and passive effects). */
  mods: Mods
}

// ─── Statuses ────────────────────────────────────────────────────────────────

export type StatusId =
  // Control (the unit cannot act)
  | 'stun' | 'knockup' | 'knockdown' | 'stasis' | 'petrify' | 'frozen' | 'fear'
  // Impairment
  | 'slow' | 'confuse' | 'taunt' | 'armorShred' | 'weaken' | 'vulnerable'
  // Damage over time
  | 'burn' | 'poison' | 'bleed' | 'delayed'
  // Good
  | 'haste' | 'attackSpeed' | 'damageUp' | 'defenseUp' | 'regen' | 'lifestealUp' | 'invulnerable' | 'unkillable'
  | 'stealth' | 'reflect' | 'envenom' | 'exosuit' | 'focus' | 'accelerate' | 'overheat' | 'enrage' | 'frenzy' | 'ambush'
  // The alchemist's elixirs (`data/elixirs.ts`): each its own, so it adds to a skill's buff
  | 'elixirMight' | 'elixirIron' | 'elixirSwift' | 'elixirMind' | 'elixirVigor' | 'elixirShadow'
  // The Iron Monk's chi (#95): beads built by strikes, spent by finishers
  | 'chi'

export interface Status {
  id: StatusId
  /** Seconds left. */
  t: number
  /** The duration it was applied with (for the HUD ring). */
  dur: number
  /** Magnitude: a fraction (slow 0.4), a DPS (burn), a count (poison stacks). */
  v: number
  /** Stack count for the stacking ones (poison, accelerate). */
  n: number
  /** Who applied it (unit id; 0 = the world). */
  src: number
  /** A DoT's damage type. */
  type?: DamageType
  /** Seconds until the next damage tick. */
  tick?: number
}

/** A status the unit cannot act under. */
export const HARD_CC: ReadonlySet<StatusId> = new Set<StatusId>(['stun', 'knockup', 'knockdown', 'stasis', 'petrify', 'frozen', 'fear'])

// ─── Units ───────────────────────────────────────────────────────────────────

/** What the unit is doing, as far as the view's animation cares. */
export type AnimState = 'idle' | 'walk' | 'attack' | 'cast' | 'hit' | 'stun' | 'dead' | 'channel' | 'spawn'

/** An action in progress: a basic swing or an ability, wind-up to release. */
export interface Action {
  /** 'attack' for the basic swing, else an ability / skill id. */
  id: string
  /** Seconds since it began, and when its effect lands. */
  t: number
  hitAt: number
  /** When the unit may act again. */
  end: number
  done: boolean
  targetId: number
  /** Aim point (ground skills, telegraphed slams). */
  x: number
  z: number
  /** Where the unit stood when it began (leaps travel from here). */
  sx: number
  sz: number
  /** Direction it was aimed in, radians. */
  a: number
  /** Index into the unit's ability list (-1: hero skill or basic attack). */
  ability: number
  /** Hero skill slot (-1: not one). */
  slot: number
}

export type AiState = 'idle' | 'chase' | 'act' | 'recover' | 'flee' | 'follow' | 'leash'

export interface Unit {
  id: number
  /** Enemy / minion kind id, or 'hero'. */
  kind: string
  team: Team
  rank: Rank
  level: number
  x: number
  z: number
  /** Position at the previous step (render interpolation). */
  px: number
  pz: number
  /** Velocity of the last step, m/s (animation, camera lead). */
  vx: number
  vz: number
  /** Heading, radians: 0 faces +Z (toward the camera), atan2(dx, dz). */
  facing: number
  /** Where the upper body points while a swing is made on the run (radians, as `facing`); the legs keep `facing`. */
  aim: number
  /** A basic swing is in flight while the unit runs: the view mixes the swing over the walk cycle (upper body) and turns the chest to `aim`. */
  walkAtk: boolean
  /** Collision radius and height (metres). */
  r: number
  h: number
  hp: number
  mana: number
  /** Damage-absorbing shield and its seconds left. */
  shield: number
  shieldT: number
  alive: boolean
  /** Seconds since death (the view fades the body, the sim removes it). */
  deadT: number
  /** Seconds left before a routed foe is gone (the finale's boss is down: `director.stepRout`). */
  routT?: number
  s: UnitStats
  statuses: Status[]
  // Orders and movement
  targetId: number
  hasGoal: boolean
  goalX: number
  goalZ: number
  path: number[]
  pathI: number
  repathT: number
  /** Basic-attack cooldown, seconds until the next swing may start. */
  attackCd: number
  action: Action | null
  /** Ability cooldowns (enemies, minions), by ability index. */
  cds: number[]
  // AI
  ai: AiState
  aiT: number
  homeX: number
  homeZ: number
  /** Encounter group (-1: none). Waking one member wakes the group. */
  group: number
  awake: boolean
  /** Summons: the owner's id, and seconds of life left (< 0: no limit). */
  ownerId: number
  life: number
  /** Knockback velocity, decaying. */
  kx: number
  kz: number
  // View hints
  anim: AnimState
  animT: number
  /** Which attack / cast pose (the ability's `pose`). */
  animStyle: number
  /** 1 when just hit, decaying: the flinch and the white flash. */
  flinch: number
  /** Counts attacks made (every Nth shot effects, combo poses). */
  swings: number
  /** Boss: the phase it is in. */
  phase: number
  /** NPCs: their role id (shop, trainer, quest giver). */
  npc?: string
  /** Fortitude / fatal-save style internal cooldowns, by name. */
  icd: Record<string, number>
  /** A shield brute's guard meter (#playtest-weakspots #7): the blows its shield has stopped in a row. */
  guard?: number
  /** An optional champion: an elite levels above the zone (its bar is framed). */
  champion?: boolean
  /** Stands where it was put whatever pushes it (a demon pylon): bodies walk round it. */
  rooted?: boolean
  /** On its haunches, 0…1 (a beast's rig: the stray dog by the cage and by the camp fire). */
  sit?: number
  /** Lying down, 0…1 (a beast's rig: the first level's she-bear and cub asleep in their den, `bear.ts`). */
  lie?: number
  /** A body that is only a body (the dead at the bear's corridor): it lies still, no breath; nothing picks it, it never moves. */
  corpse?: boolean
  /** Looks and shoots over what is merely shut (the cart across the road, a door): only rock and walls stop him (the cart's archer). */
  overDoors?: boolean
  /** Which look of a kind it wears (a mimic: the tier of the chest it hid in). */
  variant?: string
  /** One of the first level's goblin rush (#277, `rush.ts`): one blow fells it. */
  rush?: boolean
  /** The first level's chest thief (#Event-Analysis round 3, `thief.ts`): no fight of his own, so nothing counts him as one. */
  thief?: boolean
  /** Falls to this many blows, whatever each deals (the first level's shaman: six; its gnomes: one; `EnemyDef.blows`). */
  blows?: number
  /** One of the sky drake's wolves (the first level's strafe, owner's batch of 2026-12-05): it burns as its pack wakes. */
  doomed?: boolean
  /** Hands full (the siege's lever and ram): no swing, no cast, no auto-engage while it is set. */
  noFight?: boolean
  /** An NPC that moves in a crowd (the siege's storming party): it is a body like any other in the separation pass, not a fixed one. */
  crowd?: boolean
  /** The hero walks through it (Nettle, a shadow: after her card she stands beside him, and on the first level that is often the one
   *  gap out of the trapdoor's clearing; as a body she wedged him there, #Event-Analysis round 4). */
  passable?: boolean
  /** Its blows never finish a foe (the Undercroft's teachers): they leave it at 1 health, and the last blow is the hero's. */
  spares?: boolean
  /** Of the Breaking's hordes (an invaded zone, the afterplay): drawn tinted red. */
  infernal?: boolean
  /** A piece of a split (the hydra spawn's): it never splits again. */
  split?: boolean
  /** A scripted boss's state (`sim/bosses`): its phase, the move it is in, its height. */
  boss?: BossState
  /** Sim time until which a volley of its warnings is still being laid (a barrage's bombs come a beat apart): its pack's other bosses
   *  wait for it as for a warning on the ground (`bossTeleLive`). */
  volleyUntil?: number
  /** A staged jump (the intro's heroes, #188): metres off the ground, and a forward flip in turns (0..1). Drawn only; nothing in the sim reads them. */
  stunt?: { lift: number; flip: number; /** A roll of the body in radians (the mine cart's lean). */ lean?: number; /** A pitch of the body in radians (+: the nose down: the Bore Mole boring into the floor, -: coming up out of it). */ pitch?: number }
  /** In a conversation (the hero, roadmap #153, `sim/truce.ts`): nothing hurts or picks him. */
  truce?: boolean
  /** A scene's actor (#210's cameo): its poses run on the scene's own clock (`coach/cameo.ts`), the sim does not tick them. */
  staged?: boolean
  /** Moved by a scene's script (the wagon chase's bandits, #260): no AI of its own while it is set. */
  scripted?: boolean
  /** Carried by a vehicle (the chase's wagon, its trader, the hero aboard): held by its scene, shoved by nobody. */
  carried?: boolean
  /**
   * A caravan guard on the first level's road (#255, `sim/fallen.ts`): how he lies. `prone` face down (dead), `sit` sitting up
   * against his pain (dying), `back` fallen onto his back (gone quiet); `t` seconds in that pose, `wave` seconds into a wave of
   * his hand (-1: none), `talk` seconds into his last words (-1: none). Drawn only.
   */
  wounded?: { pose: 'prone' | 'sit' | 'back'; t: number; wave: number; talk: number; /** The guard with the sword in him: seconds since it began to tip over (-1: it stands). */ stir?: number }
  /** A boss beaten and spared (`sim/spare.ts`, #321): how far it is down on its knee (0 … 1). Drawn only. */
  beaten?: { k: number }
  /** Someone who walks in for a boss's decision (`sim/spare.ts`): Dorn, the envoys. */
  guest?: boolean
  /** Sitting on a bench (#261, the chase's trader on his wagon): the rig sits; a shout turns his chest toward `aim`. */
  seated?: boolean
}

/**
 * A scripted boss (#74): the fights that are more than a list of abilities.
 * The script (`sim/bosses`) keeps it here; the view reads `mode` and `alt`.
 */
export interface BossState {
  /** Script id (`BOSS_SCRIPTS`). */
  script: string
  /** 1, 2, 3 …: the phase it has reached. */
  phase: number
  /**
   * What holds it outside an action:
   *   ''        free (the script picks moves, or the generic AI fights)
   *   'charge'  running down a lane until it hits someone or a wall
   *   'dazed'   stunned after running into a wall (stars; takes more damage)
   *   'air'     in the air (out of reach; flight passes, a landing)
   *   'exit'    leaving the field through the way in, never to come back
   *   'gone'    left: no body, no loot, not counted
   */
  mode: '' | 'charge' | 'dazed' | 'air' | 'exit' | 'gone'
  /** Seconds in the current mode. */
  modeT: number
  /** A stage inside the mode (a flight: 'rise', 'move', 'warn', 'pass', 'climb', 'land'). */
  sub: string
  /** Where a stage is headed (a flight's next lane). */
  goalX: number
  goalZ: number
  /** A run's direction (unit vector) and speed (m/s). */
  dx: number
  dz: number
  speed: number
  /** Metres a run may still go. */
  left: number
  /** Height above the ground, metres (> AIR_REACH: out of reach). */
  alt: number
  /** The unit carried along by a charge (0: none). */
  carry: number
  /** Seconds until the script's next special move. */
  next: number
  /** A counter the script keeps (passes left, waves, …). */
  n: number
  /** One-off marks (a phase's spectacle happened, a horn was blown). */
  marks: string[]
  /** The script's own move timers, seconds left (counted down each step). */
  cd: Record<string, number>
  /** What reaches it of a blow (1: all; the cyclops's closed eye: a fifth). */
  guard: number
}

// ─── Projectiles and ground fields ───────────────────────────────────────────

export interface Projectile {
  active: boolean
  /** Flies over what is merely shut (`Unit.overDoors`). */
  over?: boolean
  /** Visual id (the view picks the mesh / trail by it). */
  fx: string
  team: Team
  srcId: number
  x: number
  z: number
  y: number
  vx: number
  vz: number
  /** Homing target (0: flies straight). */
  targetId: number
  speed: number
  r: number
  life: number
  dmg: number
  type: DamageType
  crit: boolean
  /** Explodes with this radius on impact (0: single target). */
  aoe: number
  /** Extra enemies it may pass through. */
  pierce: number
  /** Unit ids already hit (piercing shots hit each once). */
  hit: number[]
  /** Status applied on hit. */
  status?: { id: StatusId; dur: number; v: number; type?: DamageType }
  /** An arcing lob: flight time and total time, landing at (tx, tz). */
  lob: number
  lobT: number
  tx: number
  tz: number
  /** Skill id that fired it (hooks: Pyromaniac, burns). */
  skill: string
  /** A basic weapon shot: the hero's on-hit effects apply. */
  basic: boolean
  /** A spell (spell crit, Pyromaniac). */
  spell: boolean
  heavy: boolean
  color: string
}

/** A lingering area on the ground: a fire pillar, a banner, a crucible. */
export interface Field {
  active: boolean
  fx: string
  team: Team
  srcId: number
  x: number
  z: number
  r: number
  t: number
  dur: number
  /** Seconds between ticks and until the next one. */
  every: number
  next: number
  /** Damage per tick to the other team (0: none). */
  dmg: number
  type: DamageType
  /** What it does besides damage (handled in `fields.ts`). */
  kind: 'damage' | 'haste' | 'banner' | 'crucible' | 'beam' | 'burnGround' | 'poison' | 'heal' | 'web'
  v: number
  skill: string
  color: string
}

/** A temporary wall of solid cells (Earth Barrier, Tectonic rubble). */
export interface TempWall {
  cells: number[]
  t: number
  dur: number
  fx: string
}

/** A warning still on the ground, as the sim keeps it for those who read it
 *  (the reference player's dodge): where it lands and when. */
export interface Danger {
  tele: Telegraph
  /** Where it is now (a shadow that follows a unit moves until it locks), and which way it points now (a cone or a line that
   *  follows turns toward its unit from its own start instead). */
  x: number
  z: number
  a: number
  /** Sim time it lands at, and was raised at; a running number to tell one from another. */
  at: number
  t0: number
  n: number
}

/** A warning the view draws on the ground before an attack lands. */
export interface Telegraph {
  /** `frame`: a square with its inside cut out, for a wall that rises (the Bore Mole's cage): the blow is the band, not what it shuts in. */
  shape: 'circle' | 'cone' | 'line' | 'frame'
  x: number
  z: number
  /** Radius (circle, cone), length (line), or half the outer width (frame). */
  r: number
  /** Cone half-angle (radians), line half-width (metres), or the band's thickness (frame, metres). */
  w: number
  /** Direction for cones and lines. */
  a: number
  dur: number
  team: Team
  /** The unit winding it up (0 / absent: nobody). The view withdraws the
   *  warning when that unit dies, or, for the first `wind` seconds, when it
   *  loses the action it began with (a stun, a knockdown). View only. */
  src?: number
  wind?: number
  /** A boss's / elite's charged attack (#147): drawn dark red to violet. */
  charged?: boolean
  /** A shadow that tracks this unit until `lock` seconds in, then stays (a dive's warning); a cone or a line turns toward it from its own start instead. View only. */
  follow?: number
  lock?: number
}

// ─── Events (sim → view) ─────────────────────────────────────────────────────

export type SimEvent =
  /** `dot`: a tick of damage over time (a small effect, no hit-stop). */
  | { t: 'hit'; src: number; tgt: number; x: number; z: number; h: number; amount: number; crit: boolean; type: DamageType; heavy: boolean; toHero: boolean; killed: boolean; dot: boolean
    /** The skill it came from ('' for an attack, an ability, a reflection). */
    skill?: string }
  | { t: 'miss'; tgt: number; x: number; z: number; h: number; why: 'dodge' | 'block' | 'immune' | 'guardBreak' }
  | { t: 'heal'; tgt: number; x: number; z: number; h: number; amount: number }
  | { t: 'mana'; tgt: number; x: number; z: number; h: number; amount: number }
  | { t: 'status'; tgt: number; id: StatusId; x: number; z: number; h: number }
  | { t: 'swing'; src: number; style: 'melee' | 'ranged' | 'magic'; heavy: boolean }
  | { t: 'cast'; src: number; skill: string; x: number; z: number; tx: number; tz: number; sfx?: string }
  /** A one-shot visual: `id` names the effect, the rest place it (`foe`: an enemy's field that harms the hero, so it shows its teeth). */
  | { t: 'fx'; id: string; x: number; z: number; x2?: number; z2?: number; r?: number; dur?: number; a?: number; color?: string; unit?: number; sfx?: string; foe?: boolean
    /** What it comes from, so the view can draw THAT and not just its kind (#322): a skill's id, or `kind:ability` of the enemy. Filled in by `Sim.emit`. */
    by?: string; /** An elite's or a boss's charged blow (the picture alone). */ charged?: true }
  /** A boss attack's recorded sound (#249, `tools/boss-sfx-lab`), by attack id: wind-ups and blows that have no visual of their own. */
  | { t: 'bossSfx'; id: string; x: number; z: number }
  | { t: 'tele'; tele: Telegraph }
  /** `spared`: the one who kneels in its place (`sim/spare.ts`): no body falls, the drawn figure is handed over. */
  | { t: 'death'; unit: number; x: number; z: number; kind: string; rank: Rank; team: Team; spared?: number }
  | { t: 'spawn'; unit: number }
  | { t: 'wall'; cells: number[]; on: boolean; fx: string }
  /** `chest`: out of this chest (the picture pays a chest's finds out one after another: `zoneMode.ts` `payouts`); `slot`: the picture's own, which of the chest's finds this is (0, 1, …), set as it is paid out. */
  | { t: 'loot'; x: number; z: number; gold: number; item: string; chest?: number; slot?: number }
  /** A chest changes state: revealed by its door, being opened, open, or left
   *  closed again (the hero was called away). `locked`: it was asked for while
   *  its guard lives or the finale stands. */
  | { t: 'chest'; id: number; x: number; z: number; state: 'reveal' | 'opening' | 'open' | 'closed' | 'locked'; why?: 'guard' | 'finale' | 'key' }
  /** A cage's key picked up (#100). */
  | { t: 'cageKey'; x: number; z: number; gate?: boolean; king?: boolean; to?: { x: number; z: number } }
  /** The boss let the camp's key fall (#182). */
  | { t: 'cageKeyDrop'; x: number; z: number; gate?: boolean; king?: boolean }
  /** Something from a chest that is not gold or gear: a health potion for the
   *  belt, a full belt's potion drunk on the spot, a mana potion for the stock. */
  | { t: 'pickup'; what: 'potion' | 'heal' | 'mana'; x: number; z: number; chest?: number; slot?: number }
  /** A ladder milestone reached in the colosseum (#117): its mythic, and whether it is new. */
  | { t: 'milestone'; wave: number; item: string; fresh: boolean }
  /** An invaded zone's last demon pylon fell: its chest paid out here (`invasion.ts`). */
  | { t: 'pylonsDown'; x: number; z: number }
  /** A herb walked over and picked (roadmap #88). */
  | { t: 'herb'; id: number; kind: string; x: number; z: number }
  /** An outcrop (roadmap #99): mining starts, is refused (enemies near), or
   *  ends with `n` nuggets. */
  | { t: 'mine'; id: number; kind: string; x: number; z: number; state: 'start' | 'busy' | 'done'; n: number; /** A scene piece's swing, not the hero's: knocked quietly, heard only near. */ soft?: boolean }
  | { t: 'piece'; id: string; x: number; z: number }
  /** A boss lets his scrap of the treasure map fall where he lay (#203). */
  | { t: 'pieceDrop'; id: string; x: number; z: number }
  /** The escort's caravan rolls, waits for the hero, holds, arrives or is lost (#85). */
  | { t: 'caravan'; phase: 'rolling' | 'waiting' | 'held' | 'arrived' | 'lost'; x: number; z: number }
  /** A pressure plate is stepped on: in its turn (`ok`), or out of turn (the
   *  puzzle resets). `step` plates are lit afterwards. */
  | { t: 'plate'; id: number; x: number; z: number; ok: boolean; step: number; solved: boolean }
  /** A hidden passage opens for the rest of the visit. */
  | { t: 'door'; id: number; cells: number[]; x: number; z: number }
  /** A purse of coins lying on the road was picked up (`corridor.ts`). */
  | { t: 'purse'; x: number; z: number; gold: number }
  /** The cart across the road starts to slide aside, and has slid. */
  | { t: 'cart'; id: 'move' | 'open'; x: number; z: number }
  /** The first level's river boat sets off down the river, or breaks on the bridge (`riverBoat.ts`). */
  | { t: 'boat'; id: 'drift' | 'wreck'; x: number; z: number }
  | { t: 'bear'; id: 'seen' | 'way' | 'wake' | 'rage' | 'down'; x: number; z: number }
  /** The first level's gnomes at their ore (#294): seen from the bank, the bridge crossed, the overseer woke, he fell (they are free),
   *  a vein they mined spent (`ore`: its rock), a heap of their nuggets picked up (`kind`, `n`). */
  | { t: 'gnomes'; id: 'seen' | 'bridge' | 'fight' | 'free' | 'ore' | 'spent'; x: number; z: number; ore?: number; kind?: string; n?: number }
  /** A skill book picked up (the first level's, `herbs.ts`): its card comes up (`ZoneCallbacks.onSkillBook`). */
  | { t: 'book'; skill: string; x: number; z: number }
  /** The first level's bridge under the archers' ledge (#279, `gorge.ts`): the scene begins, a draw, its line locks, the arrows fly
   *  (`n`: which volley), how the volley ended (he was hit, he rolled, it simply missed), how the archers were let go (he stepped up
   *  through the shadows, climbed the ramp, struck one from below), and both of them down. */
  | { t: 'grace'; id: 'begin' | 'end' }
  | { t: 'gorge'; id: 'begin' | 'draw' | 'lock' | 'loose' | 'hit' | 'roll' | 'clear' | 'step' | 'climb' | 'struck' | 'out'; x: number; z: number; n?: number }
  /** The ambush's trapdoor gives way under the hero; the raiders (`ids`) jump out of their wagons. */
  | { t: 'trapSprung'; x: number; z: number; ids: number[] }
  /** The wolves after the ambush's raiders (`ambush.ts`): a snarl from the trees, a leap, a landing. */
  | { t: 'pounce'; id: 'snarl' | 'leap' | 'land'; unit: number; x: number; z: number }
  /** The first level's chest thief (`thief.ts`): up with the chest, or darting away from the hero. */
  | { t: 'thief'; id: 'grab' | 'dart'; unit: number; x: number; z: number }
  /** The first level's goblin shaman (`shaman.ts`): out of the grass, down on its feet (the hedges are up), beaten (they wither). */
  | { t: 'dog'; id: 'come' | 'met' | 'lead' | 'guide' | 'sit' | 'camp'; unit: number; x: number; z: number }
  | { t: 'shaman'; id: 'leap' | 'land' | 'down'; unit: number; x: number; z: number }
  /** The hatch starts to crack under the hero's feet: the dodge roll is the way out (`dodge` = the way, a unit vector). */
  | { t: 'trapCrack'; x: number; z: number; dx: number; dz: number }
  | { t: 'xp'; amount: number }
  | { t: 'levelUp'; level: number }
  | { t: 'awake'; group: number; boss: string }
  | { t: 'groupDone'; done: number; total: number }
  | { t: 'wave'; n: number }
  | { t: 'bossPhase'; unit: number; phase: number }
  /** A boss shouts a line at a beat of its fight (an i18n key = its recording). */
  | { t: 'bark'; unit: number; key: string }
  /** The Hollows' besieged gate (#204): an arrow, a lever pulled, a stone thrown or landing, the ram rolling or striking, a tower falling, the breach. */
  | { t: 'chase'; id: 'shout' | 'hop' | 'aboard' | 'loose' | 'hit' | 'down' | 'landed' | 'strike' | 'muleDown' | 'stop' | 'ground' | 'skip' | 'staged' | 'reward'; unit: number; x: number; z: number; tx?: number; tz?: number; leader?: boolean }
  | { t: 'assault'; id: 'arrow' | 'pull' | 'stone' | 'impact' | 'roll' | 'ram' | 'tower' | 'breach' | 'sally' | 'held'; n: number; x: number; z: number; tx?: number; tz?: number }
  /** The gnome rebellion (#205): a chain snaps, a gnome runs or stabs, the overseers still guard the gang. */
  /** The Goblin King's mount (#EXT-4): 'beams' when the rotten pillars stand and the first charge winds up, 'crash' when Tusker rams one. */
  /** The Hollows' section tricks (#EXT-2): the stew pot steams ('pot') or goes out ('potOut'), the lever is pulled, a boulder hits. */
  | { t: 'trick'; id: 'pot' | 'potOut' | 'lever' | 'boulderHit' | 'potHint' | 'leverHint' | 'galleryHint' | 'galleryDown' | 'galleryLand' | 'trapCrack' | 'trapFall'; x: number; z: number }
  /** A chest comes alive ('wake') or its mimic falls ('fall') (#225). */
  | { t: 'mimic'; id: 'wake' | 'fall'; chest: number; unit: number; x: number; z: number; tier?: string }
  /** The Undercroft's beats (#EXT-1): a brazier catches, the cart starts, a barrel or a rail gap hits, the cart ends, the warden wakes, he falls. */
  | { t: 'descent'; id: 'quake' | 'crack' | 'open' | 'fall'; n: number; x: number; z: number }
  /** The Hollows' cart run (`hollowsRide.ts`): bat flights (n: which), the crate's warning, its coming into sight, the jump pressed
   *  (brace), the leap, the landing, the crate knocked off the rails (clear) or gone up with the cart (blow), and the hero down after it. */
  | { t: 'ride'; id: 'bats' | 'warn' | 'sight' | 'brace' | 'leap' | 'land' | 'clear' | 'blow' | 'thrown'; n: number; x: number; z: number }
  | { t: 'under'; id: 'brazier' | 'board' | 'cartStart' | 'switch' | 'hop' | 'hopLand' | 'bats' | 'peek' | 'barrel' | 'gap' | 'cartEnd' | 'warden' | 'won' | 'drop' | 'land' | 'thump' | 'loot'; n: number; x: number; z: number }
  | { t: 'tusker'; id: 'beams' | 'crash' | 'throne' | 'lore' | 'ruin'; x: number; z: number }
  | { t: 'rebel'; id: 'snap' | 'flee' | 'stab' | 'guarded'; n: number; x: number; z: number }
  | { t: 'overheat'; on: boolean }
  /** A press refused; `slot`: the skill slot it was (its button shakes). */
  | { t: 'denied'; why: 'mana' | 'cooldown' | 'range' | 'target' | 'locked' | 'hp'; slot?: number }
  /** A potion is drunk: the health one, or (`mana`) a mana potion. */
  | { t: 'potion'; mana?: boolean; elixir?: boolean }
  /** Adaptive pressure stepped (#124): up or down, and its skull pips now. */
  | { t: 'pressure'; up: boolean; pips: number }
  | { t: 'victory' }
  /** The finale's boss is down and the rest of its pack runs. */
  | { t: 'rout'; n: number; x: number; z: number }
  | { t: 'defeat' }

export type { Attr, Mods }
