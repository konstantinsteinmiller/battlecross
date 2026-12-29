import type { DamageType, Rank, StatusId } from '../sim/types'
import { ALT_GNOMES } from './altTutorial'
import { KING_HP_MUL, REBEL_DMG, REBEL_HP } from './rebellion'

/**
 * ─── The bestiary (GDD §6.2) ─────────────────────────────────────────────────
 *
 * Every monster type the tier table names, as data: how tough it is relative
 * to a "normal enemy of its level" (`sim/stats.ts` holds the level curves),
 * how it moves and strikes, and its abilities. An ability is one of a small
 * set of behaviours (`sim/abilities.ts`) with numbers; every one that is more
 * than a plain swing shows a ground telegraph for its wind-up, so damage is
 * always something the player could have walked out of.
 */

export type AbilityKind =
  /** A circle around the caster. */
  | 'slam'
  /** A circle on the target's position at cast time. */
  | 'smash'
  /** A cone toward the target. */
  | 'cone'
  /** A straight dash through a line. */
  | 'charge'
  /** A beam down a line. */
  | 'line'
  /** A fast straight projectile. */
  | 'shot'
  /** Several projectiles in a fan. */
  | 'volley'
  /** An arcing projectile that lands in a circle. */
  | 'lob'
  /** Several circles scattered around the target. */
  | 'barrage'
  /** A jump onto the target's position. */
  | 'leap'
  /** A step through shadow to behind the target, then a strike. */
  | 'blink'
  /** A circle on the target's position that stays under a rain of arrows: several hits, one after another (#136). */
  | 'rain'
  /** Spears thrown one after another down a lane (#136). */
  | 'spears'
  | 'summon'
  | 'heal'
  | 'enrage'
  /** Roots out of the ground under the target's spot: a light blow and the target held for the status's seconds, one root on him at a time (#242). */
  | 'root'
  /** Several roots thrown forward from the caster's arms in a fan, each its own lane and its own blow (#242). */
  | 'rootLine'
  /** A spider's jump onto the target, with no warning on the ground (#241). */
  | 'lunge'

export interface AbilityDef {
  kind: AbilityKind
  /** Cooldown and the cooldown it starts the fight on. */
  cd: number
  first?: number
  /** Used when the target is within this many metres (and beyond `min`). */
  range: number
  min?: number
  windup: number
  recover: number
  /** Damage as a multiple of the unit's base hit. */
  dmg?: number
  type?: DamageType
  /** Circle radius / cone and line length. */
  r?: number
  /** Cone half-angle in degrees, or line half-width in metres. */
  w?: number
  count?: number
  /** Kind to summon. */
  spawn?: string
  /** The most of its summons alive at once (default six). */
  max?: number
  status?: { id: StatusId; dur: number; v: number; type?: DamageType }
  /** Only while health is at or below this fraction. */
  below?: number
  /** Only from this boss phase on (0 = always). */
  phase?: number
  /** Attack pose index for the rig. */
  pose?: number
  /** Projectile / effect look. */
  fx?: string
  color?: string
  /** A CHARGED attack (#147): a long wind-up under a dark-red-to-violet preview, and a blow worth `pct` of the target's whole health. */
  charged?: boolean
  /** Share of the target's max health the blow takes (true damage: nothing but a dodge or a shield softens it). */
  pct?: number
  /** Rain / spears: how many hits (waves of arrows, spears in the lane), and the seconds between them. */
  hits?: number
  gap?: number
  /** A beat the caster shouts at the start of the wind-up (`data/dialogs/bosses`), the first time only. */
  bark?: string
  /** Leaves burning (fire) or freezing (frost) ground where it lands (the hellhounds' leap, afterplay §6). */
  patch?: 'fire' | 'frost'
  /** Only a champion, an elite or a boss uses it (the stronger version of a plain unit's attack). */
  champ?: boolean
  /** The caster stands dazed this many seconds after the blow, taking more damage (the cyclops brute's slam). */
  daze?: number
}

/** A creature that wears itself out (#136): after `life` seconds it is gone, losing `pct` of its health every `every` seconds. */
export interface Fleeting { life: number; every: number; pct: number }

export interface EnemyDef {
  id: string
  rank: Rank
  /** Rig family and look (see `gfx/rigs`). */
  rig: string
  look?: string
  scale: number
  /** Collision radius and height in metres (after scale). */
  r: number
  h: number
  /** Multiples of the level's baseline health and hit. */
  hp: number
  dmg: number
  /** Armour per level, and elemental resistance. */
  armor: number
  resist?: number
  speed: number
  /** The basic attack. */
  style: 'melee' | 'ranged' | 'magic'
  type: DamageType
  range: number
  interval: number
  windup: number
  heavy?: boolean
  /** Basic projectile look. */
  shotFx?: string
  /** How far it notices the hero from. */
  aggro: number
  /** Ranged units try to keep this distance. */
  keep?: number
  /** XP and gold multiple of a normal kill. */
  reward: number
  abilities: AbilityDef[]
  /** Signature colour (death burst, health-bar accent). */
  color: string
  /** Bursts on death, hurting anything near. */
  deathBlast?: { r: number; dmg: number; type: DamageType }
  /** Bosses turn to phase 2 at this health fraction. */
  phase2?: number
  /** A scripted fight (#74, `sim/bosses`): the script runs its phases and signature moves. */
  script?: string
  /** A helper that burns out: it loses a share of its health on a beat and dies when its time is up. */
  fleeting?: Fleeting
  /** Falls to this many blows, whatever each deals (a blow takes that share of its health; damage over time only nibbles). */
  blows?: number
  /** Drops no item of its own (gold and XP still): its reward is a chest beside it (the den bear's golden chest, owner 2026-12-20). */
  noItem?: boolean
  /** A mount's rider (a look in `gfx/rigs/looks`), drawn in its saddle until it leaps off. */
  rider?: string
  /** A branch boss (roadmap #70): guards the end of a side way. It shows a
   *  boss plate and wakes the boss music, but drops what a zone's mobs drop,
   *  never the finale's promised piece; its prize is the chest it guards. */
  branch?: boolean
  /** Sleeps as a statue (afterplay §6): its pack waking leaves it be; only the hero within its `aggro`, or a blow, wakes it. */
  statue?: boolean
  /** Runs from a foe closer than this many metres (the harpy). */
  skittish?: number
  /** Dives out of reach, untargetable and unhurt, for `dur` seconds every `every` (the sea-demon). */
  submerge?: { every: number; dur: number }
  /** Splits into `count` of itself on death, once; each piece has `hp` of its health (the hydra spawn). */
  split?: { count: number; hp: number }
}

const D = (e: EnemyDef): EnemyDef => e

/** The treants' root (#242): roots break out of the ground at the spot the hero stood on and hold him three seconds; a light blow. */
export const ROOT_HOLD: AbilityDef = {
  kind: 'root', cd: 8, first: 2.5, range: 9, min: 2.2, windup: 0.9, recover: 0.5, dmg: 0.35, r: 1.5, type: 'poison',
  status: { id: 'slow', dur: 3, v: 1 }, fx: 'roots', color: '#6b8f3a'
}
/** The stronger version, for a champion, an elite or a boss treant: five roots thrown forward from its arms in a fan, each its own blow. */
export const ROOT_LINE: AbilityDef = {
  kind: 'rootLine', cd: 11, first: 5, range: 11, min: 1.5, windup: 1.3, recover: 0.7, dmg: 0.8, r: 11, w: 24, count: 5, hits: 5, type: 'physical', color: '#8a6a3a'
}

/** The whistle's gnomes (#136): five seconds to live, a tenth of their health gone every half second. */
export const GNOME_FLEETING: Fleeting = { life: 5, every: 0.5, pct: 0.1 }

/** Rank multipliers for XP and gold (the def's own `reward` multiplies these). */
export const RANK_REWARD: Record<Rank, number> = {
  hero: 0, minion: 0, turret: 0, npc: 0, weak: 0.5, normal: 1, elite: 3.5, boss: 14
}

const BASE_ENEMIES: readonly EnemyDef[] = [
  // ── Tier 1: Sunford Plains, Goblin Hollows ───────────────────────────────
  D({
    id: 'goblin', rank: 'normal', rig: 'humanoid', look: 'goblin', scale: 0.82, r: 0.42, h: 1.15,
    hp: 0.8, dmg: 0.9, armor: 0.6, speed: 3.6, style: 'melee', type: 'physical', range: 1.7, interval: 1.25, windup: 0.32,
    aggro: 8.5, reward: 0.85, color: '#7bc74d', abilities: []
  }),
  // The Hollows' overseer (#208): the gang's guard, 1.5x a goblin, in his own coat.
  D({
    id: 'goblinOverseer', rank: 'normal', rig: 'humanoid', look: 'goblinOverseer', scale: 1.23, r: 0.6, h: 1.7,
    hp: 1.6, dmg: 1.15, armor: 1.0, speed: 3.4, style: 'melee', type: 'physical', range: 2.0, interval: 1.3, windup: 0.4,
    aggro: 9, reward: 1.4, color: '#a02a24', abilities: []
  }),
  // The first level's gnomes' overseer (owner, 2026-12-16, #294; `sim/gnomeMine.ts`): the Hollows' overseer's coat and hammer on the
  // first level, across the river from the landing. He falls to five blows whatever they deal ("4-5 hits should be enough").
  D({
    id: 'gnomeOverseer', rank: 'normal', rig: 'humanoid', look: 'goblinOverseer', scale: 1.1, r: 0.55, h: 1.55,
    hp: 1.4, dmg: 0.8, armor: 0.6, speed: 3.3, style: 'melee', type: 'physical', range: 1.9, interval: 1.4, windup: 0.42,
    aggro: 8, reward: 1.2, color: '#a02a24', blows: ALT_GNOMES.blows, abilities: []
  }),
  D({
    id: 'goblinSlinger', rank: 'normal', rig: 'humanoid', look: 'goblinSlinger', scale: 0.8, r: 0.4, h: 1.1,
    hp: 0.6, dmg: 0.85, armor: 0.3, speed: 3.2, style: 'ranged', type: 'pierce', range: 8, interval: 1.9, windup: 0.45,
    shotFx: 'rock', aggro: 10, keep: 6, reward: 0.9, color: '#9bd45a', abilities: []
  }),
  // #EXT-3: three kinds before the King. The shaman mends the pack (kill it first); the bomb goblin runs at the hero and
  // bursts (a dodge-roll test); the shield brute turns blows from the front until a bash (or any stun) opens its guard.
  D({
    id: 'goblinShaman', rank: 'normal', rig: 'humanoid', look: 'goblinShaman', scale: 0.86, r: 0.42, h: 1.2,
    hp: 0.7, dmg: 0.7, armor: 0.3, speed: 3.1, style: 'magic', type: 'poison', range: 7, interval: 2.2, windup: 0.5,
    shotFx: 'venom', aggro: 10, keep: 6, reward: 1.2, color: '#7dff8a',
    abilities: [{ kind: 'heal', cd: 5, first: 2.5, range: 10, windup: 0.8, recover: 0.4, dmg: 2.4 }]
  }),
  D({
    id: 'bombGoblin', rank: 'normal', rig: 'humanoid', look: 'bombGoblin', scale: 0.8, r: 0.4, h: 1.1,
    hp: 0.45, dmg: 0.5, armor: 0, speed: 5.2, style: 'melee', type: 'physical', range: 1.4, interval: 1.6, windup: 0.3,
    aggro: 11, reward: 1, color: '#ff8a2a', deathBlast: { r: 2.6, dmg: 2.2, type: 'fire' },
    abilities: [{ kind: 'slam', cd: 4, first: 0.5, range: 2.4, windup: 0.65, recover: 0.3, dmg: 2.2, r: 2.6, type: 'fire', fx: 'bomb' }]
  }),
  D({
    id: 'shieldBrute', rank: 'normal', rig: 'humanoid', look: 'shieldBrute', scale: 1.15, r: 0.55, h: 1.6,
    hp: 1.7, dmg: 1.1, armor: 1.4, speed: 3.0, style: 'melee', type: 'physical', range: 1.9, interval: 1.5, windup: 0.45, heavy: true,
    aggro: 9, reward: 1.6, color: '#9aa4b8', abilities: []
  }),
  // #225: a chest that bites. A champion: quick, leaps at the hero, and pays its chest's loot when it falls.
  D({
    id: 'mimic', rank: 'elite', rig: 'mimic', look: 'mimic', scale: 1.4, r: 0.8, h: 1.3,
    hp: 3.8, dmg: 1.5, armor: 1.4, speed: 4.4, style: 'melee', type: 'physical', range: 1.9, interval: 0.9, windup: 0.28,
    aggro: 30, reward: 0.4, color: '#c9a24a',
    // Its charged attack is the three bounces of `sim/bosses/mimic.ts`.
    script: 'mimic', abilities: []
  }),
  D({
    id: 'bandit', rank: 'normal', rig: 'humanoid', look: 'bandit', scale: 1, r: 0.46, h: 1.4,
    hp: 1.05, dmg: 1, armor: 1.2, speed: 3.4, style: 'melee', type: 'physical', range: 1.9, interval: 1.3, windup: 0.36,
    aggro: 9, reward: 1, color: '#c96a4a',
    abilities: [{ kind: 'cone', cd: 7, first: 3, range: 2.6, windup: 0.6, recover: 0.45, dmg: 1.5, r: 3, w: 50, pose: 1 }]
  }),
  // The ambush's raiders (#218, the stretched tutorial level): a bandit that also rushes down a lane, so the dodge roll is learned on the first fight.
  D({
    id: 'banditRaider', rank: 'normal', rig: 'humanoid', look: 'bandit', scale: 1.04, r: 0.48, h: 1.45,
    hp: 1.1, dmg: 1, armor: 1.2, speed: 3.4, style: 'melee', type: 'physical', range: 1.9, interval: 1.3, windup: 0.36,
    aggro: 9, reward: 1, color: '#c96a4a',
    abilities: [
      { kind: 'charge', cd: 10, first: 1.8, range: 9, min: 3.5, windup: 0.85, recover: 0.7, dmg: 1.3, r: 8, w: 0.9 },
      { kind: 'cone', cd: 7, first: 4.5, range: 2.6, windup: 0.6, recover: 0.45, dmg: 1.5, r: 3, w: 50, pose: 1 }
    ]
  }),
  D({
    id: 'banditArcher', rank: 'normal', rig: 'humanoid', look: 'banditArcher', scale: 1, r: 0.44, h: 1.4,
    hp: 0.75, dmg: 1.05, armor: 0.6, speed: 3.1, style: 'ranged', type: 'pierce', range: 9.5, interval: 2, windup: 0.5,
    shotFx: 'arrow', aggro: 11, keep: 7, reward: 1, color: '#d98a5a',
    abilities: [{ kind: 'volley', cd: 9, first: 5, range: 10, min: 3, windup: 0.8, recover: 0.5, dmg: 0.7, count: 3, w: 16, fx: 'arrow', pose: 1 }]
  }),
  D({
    id: 'wolf', rank: 'normal', rig: 'beast', look: 'wolf', scale: 1, r: 0.48, h: 0.95,
    hp: 0.7, dmg: 0.95, armor: 0.3, speed: 5.1, style: 'melee', type: 'physical', range: 1.7, interval: 1.05, windup: 0.26,
    aggro: 10, reward: 0.9, color: '#9aa4b8',
    abilities: [{ kind: 'leap', cd: 6, first: 0.4, range: 7, min: 3, windup: 0.5, recover: 0.4, dmg: 1.3, r: 1.5 }]
  }),
  // The stretched first level's den (after the trapdoor and the cart): a pair of wolves, the sire a shade darker, and two pups. Every
  // wolf pounces the moment it has the hero in reach; a pup does not (a third of a wolf's health, a nip, no leap).
  D({
    id: 'wolfSire', rank: 'normal', rig: 'beast', look: 'wolfSire', scale: 1.05, r: 0.5, h: 0.98,
    hp: 0.7, dmg: 0.95, armor: 0.3, speed: 5.1, style: 'melee', type: 'physical', range: 1.7, interval: 1.05, windup: 0.26,
    aggro: 10, reward: 0.9, color: '#6a7286',
    abilities: [{ kind: 'leap', cd: 6, first: 0.4, range: 7, min: 3, windup: 0.5, recover: 0.4, dmg: 1.3, r: 1.5 }]
  }),
  D({
    id: 'wolfPup', rank: 'weak', rig: 'beast', look: 'pup', scale: 0.6, r: 0.3, h: 0.6,
    hp: 0.23, dmg: 0.5, armor: 0, speed: 5.4, style: 'melee', type: 'physical', range: 1.2, interval: 1.2, windup: 0.3,
    aggro: 9, reward: 0.7, color: '#b4bccb', abilities: []
  }),
  // The first level's mini-boss (owner, 2026-12-12; `sim/shaman.ts`): a goblin shaman that jumps out of the tall grass before the
  // trapdoor. It keeps its distance and throws fireballs, calls two gnomes to its side (one blow fells each), and falls to eight
  // blows itself, whatever they deal (six until 2026-12-15: the owner found it a bit weak, "about 25 % more"). No other place holds it.
  D({
    id: 'grassShaman', rank: 'elite', rig: 'humanoid', look: 'grassShaman', scale: 1.02, r: 0.46, h: 1.4,
    hp: 1.6, dmg: 0.42, armor: 0, speed: 3.2, style: 'magic', type: 'fire', range: 8, interval: 2.3, windup: 0.6,
    shotFx: 'ember', aggro: 12, keep: 5, reward: 1.6, color: '#ff8a3a', blows: 8,
    abilities: [{ kind: 'summon', cd: 13, first: 1.6, range: 20, windup: 0.9, recover: 0.5, spawn: 'shamanGnome', count: 2, max: 2 }]
  }),
  D({
    id: 'shamanGnome', rank: 'weak', rig: 'humanoid', look: 'gnome', scale: 0.6, r: 0.3, h: 0.85,
    hp: 0.3, dmg: 0.22, armor: 0, speed: 4.0, style: 'melee', type: 'physical', range: 1.3, interval: 1.3, windup: 0.35,
    aggro: 14, reward: 0, color: '#d8604a', abilities: [], blows: 1
  }),
  // The whistle's helpers (#136): small, quick, nearly harmless, and gone in five seconds.
  D({
    id: 'gnome', rank: 'weak', rig: 'humanoid', look: 'gnome', scale: 0.6, r: 0.3, h: 0.85,
    hp: 0.5, dmg: 0.3, armor: 0, speed: 4.2, style: 'melee', type: 'physical', range: 1.3, interval: 1.1, windup: 0.3,
    aggro: 14, reward: 0, color: '#d8604a', abilities: [], fleeting: GNOME_FLEETING
  }),
  D({
    id: 'banditChief', rank: 'elite', rig: 'humanoid', look: 'banditChief', scale: 1.22, r: 0.58, h: 1.7,
    hp: 2.6, dmg: 1.25, armor: 2, speed: 3.3, style: 'melee', type: 'physical', range: 2.2, interval: 1.4, windup: 0.42, heavy: true,
    aggro: 10, reward: 1, color: '#e0563a',
    abilities: [
      // The first boss's show (#136): a whistle for gnome helpers, a rain of arrows on the spot you stand on, spears thrown down a lane.
      { kind: 'summon', cd: 22, first: 3, range: 20, windup: 0.9, recover: 0.5, spawn: 'gnome', count: 3, max: 4, pose: 1, bark: 'whistle' },
      { kind: 'rain', cd: 12, first: 6, range: 11, windup: 1.1, recover: 0.6, dmg: 0.35, r: 3, hits: 4, gap: 0.5, fx: 'arrow', type: 'pierce', pose: 1 },
      { kind: 'spears', cd: 10, first: 9, range: 10, min: 3, windup: 0.9, recover: 0.6, dmg: 0.6, r: 10, w: 0.9, hits: 3, gap: 0.3, fx: 'spear', type: 'pierce', pose: 1 },
      { kind: 'cone', cd: 6, first: 2.5, range: 3, windup: 0.7, recover: 0.5, dmg: 1.7, r: 3.4, w: 55, pose: 1 },
      { kind: 'charge', cd: 11, first: 6, range: 9, min: 3.5, windup: 0.8, recover: 0.7, dmg: 1.9, r: 8, w: 0.9, status: { id: 'knockdown', dur: 0.8, v: 1 } }
    ]
  }),
  // The Goblin King's fight (#74, `sim/bosses/tusker.ts`): first on Tusker, his
  // war boar; at half the boar's health he leaps off and fights on foot.
  D({
    id: 'tusker', rank: 'boss', rig: 'beast', look: 'boar', rider: 'goblinKing', scale: 1.55, r: 1.05, h: 2.2,
    hp: 7.5 * KING_HP_MUL, dmg: 1, armor: 2.4, speed: 3.3, style: 'melee', type: 'physical', range: 2.6, interval: 1.5, windup: 0.55, heavy: true,
    aggro: 14, reward: 0.5, color: '#8a5a3a', script: 'tusker',
    abilities: [
      // The King throws his bombs from the saddle.
      { kind: 'barrage', cd: 9, first: 5, range: 13, windup: 0.8, recover: 0.5, dmg: 1.3, r: 2, count: 3, fx: 'bomb', type: 'fire' }
    ]
  }),
  // The Undercroft corridor's moles (#EXT-1): a pair of small, slow biters digging up on the long walk, there to break up the
  // quiet, not to threaten anyone: a few hits of the weapon and they are gone.
  D({
    id: 'cragMole', rank: 'weak', rig: 'beast', look: 'mole', scale: 0.7, r: 0.36, h: 0.55,
    hp: 0.45, dmg: 0.22, armor: 0, speed: 3.1, style: 'melee', type: 'physical', range: 1.2, interval: 1.5, windup: 0.4,
    aggro: 9, reward: 0.3, color: '#8a6e58', abilities: []
  }),
  // The first level's stray rat (owner, 2026-12-15): something to swing at on the road between the dummy and the two goblins,
  // nearer the first chest so it is seen. Two blows of the first sword (55 × 0.5 = 27.5 health against 18.8 a blow); it nips, no more.
  D({
    id: 'strayRat', rank: 'weak', rig: 'beast', look: 'rat', scale: 0.85, r: 0.34, h: 0.45,
    hp: 0.5, dmg: 0.25, armor: 0, speed: 3.4, style: 'melee', type: 'physical', range: 1.1, interval: 1.3, windup: 0.35,
    aggro: 6, reward: 0.35, color: '#7c6e62', abilities: []
  }),
  // The first level's optional bear (owner, 2026-12-16; `sim/bear.ts`): a she-bear asleep in her den across the river from the
  // landing, her cub beside her. A mini-boss off the road: she falls to twelve blows whatever they deal (the shaman takes eight),
  // rears and slams the ground in front of her (it knocks the hero down), and charges down a lane. Her cub falls to one blow, and
  // killing it while she lives sends her into a rage (`ALT_BEAR.rageS`).
  D({
    id: 'denBear', rank: 'elite', rig: 'beast', look: 'brownBear', scale: 1.45, r: 0.8, h: 1.6,
    hp: 2.2, dmg: 1.05, armor: 1, speed: 3.7, style: 'melee', type: 'physical', range: 2.2, interval: 1.6, windup: 0.5, heavy: true,
    // No item of her own (owner, 2026-12-20: "the bear mama should not drop an item itself, the golden chest is already a good
    // reward with an uncommon item").
    aggro: 9, reward: 2.4, color: '#7a4a2a', blows: 12, noItem: true,
    abilities: [
      { kind: 'slam', cd: 7, first: 2.5, range: 2.8, windup: 0.9, recover: 0.6, dmg: 1.5, r: 3.2, status: { id: 'knockdown', dur: 0.6, v: 1 } },
      { kind: 'charge', cd: 12, first: 6, range: 9, min: 3.5, windup: 0.9, recover: 0.8, dmg: 1.4, r: 8, w: 1.1, status: { id: 'knockdown', dur: 0.7, v: 1 } }
    ]
  }),
  D({
    id: 'bearCub', rank: 'weak', rig: 'beast', look: 'bearCub', scale: 0.62, r: 0.36, h: 0.62,
    hp: 0.3, dmg: 0.25, armor: 0, speed: 4.2, style: 'melee', type: 'physical', range: 1.2, interval: 1.3, windup: 0.35,
    aggro: 6, reward: 0.4, color: '#9a6a40', abilities: [], blows: 1
  }),
  // The Smugglers' Undercroft's boss (#EXT-1, #251, `sim/bosses/boreMole.ts`): a mole with a drill on its forehead and razor claws. It fires drills in
  // a cone at the hero, dives and comes up under him, and slams the ground into a stone cage with the dive to follow.
  D({
    id: 'boreMole', rank: 'boss', rig: 'beast', look: 'boreMole', scale: 2.3, r: 0.95, h: 1.7,
    hp: 5 * KING_HP_MUL, dmg: 1.2, armor: 2, speed: 3.6, style: 'melee', type: 'physical', range: 2.6, interval: 1.4, windup: 0.5, heavy: true,
    aggro: 30, reward: 1, color: '#9a8aa0', script: 'boreMole', abilities: []
  }),
  D({
    id: 'goblinKing', rank: 'boss', rig: 'humanoid', look: 'goblinKing', scale: 1.6, r: 0.85, h: 2.2,
    hp: 6.5 * KING_HP_MUL, dmg: 1.15, armor: 2.2, speed: 3.6, style: 'melee', type: 'physical', range: 2.7, interval: 1.4, windup: 0.45, heavy: true,
    aggro: 20, reward: 1, color: '#58c23f', script: 'kingAfoot',
    abilities: [
      // The club spin.
      { kind: 'slam', cd: 7, first: 3, range: 3.4, windup: 0.85, recover: 0.6, dmg: 1.8, r: 3.8, pose: 1, status: { id: 'knockdown', dur: 0.7, v: 1 } },
      // A ring of bombs round the hero.
      { kind: 'barrage', cd: 11, first: 6, range: 12, windup: 0.8, recover: 0.6, dmg: 1.3, r: 1.8, count: 6, fx: 'bomb', type: 'fire' },
      { kind: 'enrage', cd: 30, first: 0, range: 20, windup: 0.8, recover: 0.3, phase: 2 }
    ]
  }),
  D({
    id: 'tuskerCameo', rank: 'elite', rig: 'beast', look: 'boar', scale: 1.55, r: 1.05, h: 2.2,
    hp: 40, dmg: 1.1, armor: 3, speed: 3.3, style: 'melee', type: 'physical', range: 2.6, interval: 1.5, windup: 0.55, heavy: true,
    aggro: 30, reward: 0, color: '#8a5a3a', script: 'tuskerCameo', abilities: []
  }),
  // The old Goblin King's fight, kept (#74, D85): a mini-boss mid-way through a
  // later zone, an elite in a war-paint look of its own.
  D({
    id: 'goblinTyrant', rank: 'elite', rig: 'humanoid', look: 'goblinTyrant', scale: 1.35, r: 0.75, h: 1.9,
    hp: 3.2, dmg: 1, armor: 2, speed: 2.9, style: 'melee', type: 'physical', range: 2.6, interval: 1.6, windup: 0.5, heavy: true,
    aggro: 11, reward: 1.2, color: '#9a4ad0',
    abilities: [
      { kind: 'slam', cd: 9, first: 3, range: 3.4, windup: 0.9, recover: 0.6, dmg: 1.6, r: 3.6, pose: 1, status: { id: 'knockdown', dur: 0.6, v: 1 } },
      { kind: 'barrage', cd: 13, first: 7, range: 12, windup: 0.8, recover: 0.6, dmg: 1.1, r: 1.8, count: 3, fx: 'bomb', type: 'fire' },
      { kind: 'summon', cd: 20, first: 10, range: 20, windup: 0.9, recover: 0.5, spawn: 'goblin', count: 2 },
      { kind: 'enrage', cd: 30, first: 8, range: 20, windup: 0.8, recover: 0.3, below: 0.5 }
    ]
  }),

  // ── Tier 2: Whispering Woods, Oakhaven Outskirts ─────────────────────────
  D({
    id: 'treant', rank: 'normal', rig: 'treant', look: 'treant', scale: 1.15, r: 0.66, h: 1.9,
    hp: 1.7, dmg: 1.2, armor: 2.6, speed: 2.3, style: 'melee', type: 'physical', range: 2.3, interval: 1.8, windup: 0.55, heavy: true,
    aggro: 8, reward: 1.25, color: '#5f9b4a',
    abilities: [
      { kind: 'smash', cd: 9, first: 4, range: 8, min: 2.5, windup: 1, recover: 0.5, dmg: 1.2, r: 2.4, type: 'poison', status: { id: 'slow', dur: 2.5, v: 0.5 }, fx: 'roots' },
      ROOT_HOLD,
      { ...ROOT_LINE, champ: true }
    ]
  }),
  D({
    id: 'spider', rank: 'normal', rig: 'spider', look: 'spider', scale: 0.95, r: 0.52, h: 0.8,
    hp: 0.75, dmg: 0.9, armor: 0.5, speed: 4.6, style: 'melee', type: 'physical', range: 1.7, interval: 1.1, windup: 0.28,
    aggro: 9.5, reward: 0.95, color: '#8a5fd0',
    abilities: [
      { kind: 'shot', cd: 8, first: 2, range: 8, min: 2.5, windup: 0.5, recover: 0.4, dmg: 0.5, type: 'poison', fx: 'web', status: { id: 'slow', dur: 3, v: 0.55 } }
    ]
  }),
  D({
    id: 'broodSpider', rank: 'elite', rig: 'spider', look: 'brood', scale: 1.55, r: 0.85, h: 1.2,
    hp: 2.8, dmg: 1.2, armor: 1.4, speed: 3.8, style: 'melee', type: 'physical', range: 2.2, interval: 1.3, windup: 0.36,
    aggro: 11, reward: 1, color: '#a65fe6',
    abilities: [
      { kind: 'lob', cd: 7, first: 3, range: 10, min: 2, windup: 0.7, recover: 0.4, dmg: 1.1, r: 2.4, type: 'poison', fx: 'venom', status: { id: 'poison', dur: 4, v: 0.25, type: 'poison' } },
      { kind: 'summon', cd: 16, first: 8, range: 20, windup: 0.8, recover: 0.5, spawn: 'spider', count: 2 }
    ]
  }),
  D({
    id: 'outlawCaptain', rank: 'elite', rig: 'humanoid', look: 'captain', scale: 1.18, r: 0.56, h: 1.65,
    hp: 2.5, dmg: 1.2, armor: 2.4, speed: 3.5, style: 'melee', type: 'physical', range: 2.1, interval: 1.25, windup: 0.38,
    aggro: 10, reward: 1, color: '#c9483a',
    abilities: [
      { kind: 'charge', cd: 9, first: 3, range: 9, min: 3.5, windup: 0.7, recover: 0.6, dmg: 1.7, r: 8, w: 0.9 },
      { kind: 'enrage', cd: 20, first: 8, range: 12, windup: 0.6, recover: 0.3 }
    ]
  }),
  D({
    id: 'elderTreant', rank: 'elite', rig: 'treant', look: 'elder', scale: 1.7, r: 0.95, h: 2.7,
    hp: 3.4, dmg: 1.35, armor: 3.4, speed: 2.1, style: 'melee', type: 'physical', range: 2.9, interval: 1.9, windup: 0.6, heavy: true,
    aggro: 10, reward: 1.2, color: '#4f8f3a', script: 'grove',
    abilities: [
      { kind: 'slam', cd: 8, first: 3, range: 3.6, windup: 1, recover: 0.6, dmg: 1.8, r: 4.2, status: { id: 'knockdown', dur: 0.8, v: 1 } },
      { kind: 'barrage', cd: 11, first: 6, range: 12, windup: 0.9, recover: 0.5, dmg: 1.1, r: 2.1, count: 4, type: 'poison', fx: 'roots', status: { id: 'slow', dur: 2.5, v: 0.5 } },
      ROOT_HOLD,
      ROOT_LINE
    ]
  }),
  D({
    // Mends the Elder Treant by a green beam while it lives (`sim/bosses/grove.ts`, #171): small, soft, and stays back.
    id: 'groveShaman', rank: 'weak', rig: 'treant', look: 'blight', scale: 0.8, r: 0.5, h: 1.5,
    hp: 1.4, dmg: 0.6, armor: 0.5, speed: 3.4, style: 'ranged', type: 'poison', range: 9, interval: 2.2, windup: 0.5,
    aggro: 14, keep: 8, reward: 0.8, color: '#6fe06a', abilities: []
  }),
  D({
    id: 'warlord', rank: 'boss', rig: 'humanoid', look: 'warlord', scale: 1.5, r: 0.78, h: 2.05,
    hp: 11, dmg: 1.25, armor: 3, speed: 3.4, style: 'melee', type: 'physical', range: 2.6, interval: 1.35, windup: 0.42, heavy: true,
    aggro: 14, reward: 1, color: '#d4402c', phase2: 0.45,
    abilities: [
      { kind: 'cone', cd: 6, first: 2, range: 3.2, windup: 0.7, recover: 0.5, dmg: 1.7, r: 3.8, w: 60, pose: 1 },
      { kind: 'charge', cd: 10, first: 5, range: 11, min: 3.5, windup: 0.75, recover: 0.6, dmg: 2, r: 10, w: 1.1, status: { id: 'knockdown', dur: 0.8, v: 1 } },
      { kind: 'summon', cd: 20, first: 12, range: 20, windup: 0.8, recover: 0.5, spawn: 'banditArcher', count: 2 },
      { kind: 'barrage', cd: 9, first: 4, range: 14, windup: 0.8, recover: 0.5, dmg: 1.4, r: 2.2, count: 5, fx: 'bomb', type: 'fire', phase: 2 },
      { kind: 'enrage', cd: 40, first: 0, range: 20, windup: 0.7, recover: 0.3, phase: 2 }
    ]
  }),

  // ── Tier 3: Ashen Crags, Ironhold Mines ──────────────────────────────────
  D({
    id: 'fireElemental', rank: 'normal', rig: 'elemental', look: 'fire', scale: 1, r: 0.5, h: 1.5,
    hp: 0.85, dmg: 1.1, armor: 0.4, resist: 0.4, speed: 3.3, style: 'magic', type: 'fire', range: 8.5, interval: 1.8, windup: 0.45,
    shotFx: 'ember', aggro: 10, keep: 5.5, reward: 1.1, color: '#ff7a2a',
    deathBlast: { r: 2.4, dmg: 0.9, type: 'fire' },
    abilities: [{ kind: 'lob', cd: 8, first: 3, range: 10, min: 2, windup: 0.7, recover: 0.4, dmg: 1.2, r: 2.3, type: 'fire', fx: 'ember', status: { id: 'burn', dur: 3, v: 0.2, type: 'fire' } }]
  }),
  D({
    id: 'ironGolem', rank: 'normal', rig: 'golem', look: 'iron', scale: 1.25, r: 0.72, h: 2,
    hp: 2.2, dmg: 1.3, armor: 5, speed: 2.4, style: 'melee', type: 'physical', range: 2.4, interval: 1.9, windup: 0.6, heavy: true,
    aggro: 8.5, reward: 1.5, color: '#9aa7bd',
    abilities: [{ kind: 'slam', cd: 8, first: 3.5, range: 3, windup: 0.95, recover: 0.6, dmg: 1.7, r: 3.4, status: { id: 'stun', dur: 0.8, v: 1 } }]
  }),
  D({
    id: 'cultist', rank: 'normal', rig: 'humanoid', look: 'cultist', scale: 1, r: 0.44, h: 1.45,
    hp: 0.8, dmg: 1.1, armor: 0.5, resist: 0.2, speed: 3, style: 'magic', type: 'shadow', range: 9, interval: 2, windup: 0.5,
    shotFx: 'shadow', aggro: 10.5, keep: 6.5, reward: 1.1, color: '#b04adf',
    abilities: [{ kind: 'heal', cd: 9, first: 4, range: 9, windup: 0.9, recover: 0.4, dmg: 2.2 }]
  }),
  D({
    id: 'emberLord', rank: 'elite', rig: 'elemental', look: 'emberLord', scale: 1.7, r: 0.9, h: 2.5,
    hp: 3.2, dmg: 1.3, armor: 1.5, resist: 0.5, speed: 3, style: 'magic', type: 'fire', range: 9, interval: 1.7, windup: 0.5,
    shotFx: 'ember', aggro: 12, keep: 5, reward: 1.2, color: '#ff5a1a',
    deathBlast: { r: 3.5, dmg: 1.4, type: 'fire' },
    abilities: [
      { kind: 'cone', cd: 7, first: 2.5, range: 6, windup: 0.9, recover: 0.5, dmg: 1.6, r: 6.5, w: 32, type: 'fire', fx: 'breath', status: { id: 'burn', dur: 3, v: 0.2, type: 'fire' } },
      { kind: 'barrage', cd: 10, first: 6, range: 13, windup: 0.8, recover: 0.5, dmg: 1.2, r: 2.2, count: 5, type: 'fire', fx: 'ember' },
      { kind: 'summon', cd: 22, first: 12, range: 20, windup: 0.9, recover: 0.5, spawn: 'fireElemental', count: 2 }
    ]
  }),
  D({
    id: 'ironColossus', rank: 'boss', rig: 'golem', look: 'colossus', scale: 2.1, r: 1.25, h: 3.3,
    hp: 12, dmg: 1.35, armor: 7, speed: 2.5, style: 'melee', type: 'physical', range: 3.6, interval: 1.9, windup: 0.6, heavy: true,
    aggro: 16, reward: 1, color: '#b8c4d9', phase2: 0.5,
    abilities: [
      { kind: 'slam', cd: 8, first: 3, range: 4.5, windup: 1, recover: 0.7, dmg: 2, r: 5.2, status: { id: 'stun', dur: 0.9, v: 1 } },
      { kind: 'charge', cd: 12, first: 6, range: 13, min: 4, windup: 0.9, recover: 0.8, dmg: 2.1, r: 12, w: 1.6, status: { id: 'knockdown', dur: 0.9, v: 1 } },
      { kind: 'line', cd: 10, first: 8, range: 14, windup: 1, recover: 0.6, dmg: 1.8, r: 14, w: 1.1, type: 'beam', fx: 'beam' },
      { kind: 'barrage', cd: 9, first: 4, range: 14, windup: 0.8, recover: 0.5, dmg: 1.3, r: 2.4, count: 6, fx: 'rock', phase: 2 },
      { kind: 'summon', cd: 26, first: 2, range: 20, windup: 0.9, recover: 0.5, spawn: 'ironGolem', count: 1, phase: 2 }
    ]
  }),

  // ── Tier 4: Frostbite Tundra, Sunken Temple ──────────────────────────────
  D({
    id: 'frostGiant', rank: 'normal', rig: 'humanoid', look: 'frostGiant', scale: 1.6, r: 0.8, h: 2.3,
    hp: 2.3, dmg: 1.35, armor: 2.6, resist: 0.25, speed: 2.8, style: 'melee', type: 'physical', range: 2.7, interval: 1.8, windup: 0.55, heavy: true,
    aggro: 10, reward: 1.6, color: '#8fd6ff',
    abilities: [
      { kind: 'cone', cd: 9, first: 4, range: 5.5, windup: 0.9, recover: 0.5, dmg: 1.3, r: 6, w: 34, type: 'frost', fx: 'breath', status: { id: 'slow', dur: 3, v: 0.5 } },
      { kind: 'slam', cd: 11, first: 7, range: 3.2, windup: 0.9, recover: 0.6, dmg: 1.7, r: 3.8, status: { id: 'knockdown', dur: 0.8, v: 1 } }
    ]
  }),
  D({
    id: 'naga', rank: 'normal', rig: 'naga', look: 'naga', scale: 1.05, r: 0.5, h: 1.6,
    hp: 1.1, dmg: 1.1, armor: 1.4, resist: 0.2, speed: 3.6, style: 'melee', type: 'physical', range: 2.3, interval: 1.2, windup: 0.34,
    aggro: 10, reward: 1.15, color: '#3fc7b0',
    abilities: [
      { kind: 'volley', cd: 8, first: 3, range: 9, min: 2.6, windup: 0.6, recover: 0.4, dmg: 0.7, count: 3, w: 14, type: 'frost', fx: 'water' }
    ]
  }),
  D({
    id: 'skeleton', rank: 'weak', rig: 'humanoid', look: 'skeleton', scale: 0.95, r: 0.42, h: 1.35,
    hp: 0.45, dmg: 0.8, armor: 0.3, speed: 3.5, style: 'melee', type: 'physical', range: 1.8, interval: 1.2, windup: 0.3,
    aggro: 12, reward: 0.6, color: '#e8e2cf', abilities: []
  }),
  D({
    id: 'necromancer', rank: 'normal', rig: 'humanoid', look: 'necromancer', scale: 1.05, r: 0.46, h: 1.55,
    hp: 1, dmg: 1.15, armor: 0.6, resist: 0.3, speed: 2.9, style: 'magic', type: 'shadow', range: 9.5, interval: 2, windup: 0.5,
    shotFx: 'shadow', aggro: 11, keep: 7, reward: 1.4, color: '#7d5fe0',
    abilities: [
      // Four raised dead at most (D88): a pack of them must not outpace a knight.
      { kind: 'summon', cd: 11, first: 2, range: 14, windup: 0.9, recover: 0.4, spawn: 'skeleton', count: 2, max: 4 },
      { kind: 'smash', cd: 9, first: 6, range: 10, windup: 0.9, recover: 0.4, dmg: 1.4, r: 2.4, type: 'shadow', fx: 'curse', status: { id: 'weaken', dur: 4, v: 0.25 } }
    ]
  }),
  D({
    id: 'frostJarl', rank: 'boss', rig: 'humanoid', look: 'frostJarl', scale: 2.15, r: 1.15, h: 3.2,
    hp: 12, dmg: 1.35, armor: 4, resist: 0.3, speed: 2.9, style: 'melee', type: 'physical', range: 3.6, interval: 1.7, windup: 0.5, heavy: true,
    aggro: 16, reward: 1, color: '#6fc8ff', script: 'shatterlake',
    abilities: [
      // The frost breath, close in (the script has the hammer, the charge, the glacier).
      { kind: 'cone', cd: 8, first: 4, range: 6, windup: 0.9, recover: 0.5, dmg: 1.4, r: 7, w: 34, type: 'frost', fx: 'breath', status: { id: 'slow', dur: 3, v: 0.5 } }
    ]
  }),
  // The old Frost Jarl's fight, kept (#74, D85): a thane mid-way through a later zone, an elite.
  D({
    id: 'frostThane', rank: 'elite', rig: 'humanoid', look: 'frostThane', scale: 1.4, r: 0.75, h: 2.1,
    hp: 3.6, dmg: 1.05, armor: 2.6, resist: 0.25, speed: 2.9, style: 'melee', type: 'physical', range: 2.8, interval: 1.7, windup: 0.5, heavy: true,
    aggro: 12, reward: 1.2, color: '#4fa8d8',
    abilities: [
      { kind: 'cone', cd: 8, first: 3, range: 5.5, windup: 0.9, recover: 0.5, dmg: 1.3, r: 6, w: 34, type: 'frost', fx: 'breath', status: { id: 'slow', dur: 2.5, v: 0.5 } },
      { kind: 'leap', cd: 11, first: 6, range: 10, min: 4, windup: 0.9, recover: 0.7, dmg: 1.6, r: 3.4, status: { id: 'knockdown', dur: 0.7, v: 1 } },
      { kind: 'barrage', cd: 10, first: 4, range: 12, windup: 0.8, recover: 0.5, dmg: 1.1, r: 2, count: 4, type: 'frost', fx: 'icicle', status: { id: 'slow', dur: 2, v: 0.4 } },
      { kind: 'slam', cd: 16, first: 6, range: 8, windup: 1.2, recover: 0.7, dmg: 1.4, r: 5, type: 'frost', status: { id: 'frozen', dur: 0.9, v: 1 }, below: 0.5 },
      { kind: 'summon', cd: 28, first: 10, range: 20, windup: 0.9, recover: 0.5, spawn: 'frostGiant', count: 1, below: 0.5 }
    ]
  }),
  D({
    id: 'nagaOracle', rank: 'elite', rig: 'naga', look: 'oracle', scale: 1.6, r: 0.82, h: 2.4,
    hp: 4.2, dmg: 1.3, armor: 2, resist: 0.4, speed: 3.4, style: 'magic', type: 'frost', range: 10, interval: 1.6, windup: 0.45,
    shotFx: 'water', aggro: 13, keep: 5.5, reward: 1.6, color: '#2fe0c0', phase2: 0.5,
    abilities: [
      { kind: 'volley', cd: 6, first: 2, range: 11, windup: 0.6, recover: 0.4, dmg: 0.8, count: 5, w: 14, type: 'frost', fx: 'water' },
      { kind: 'barrage', cd: 10, first: 5, range: 13, windup: 0.8, recover: 0.5, dmg: 1.3, r: 2.3, count: 5, type: 'frost', fx: 'geyser', status: { id: 'knockup', dur: 0.7, v: 1 } },
      { kind: 'summon', cd: 20, first: 9, range: 20, windup: 0.9, recover: 0.5, spawn: 'naga', count: 2 },
      { kind: 'heal', cd: 16, first: 0, range: 20, windup: 1.1, recover: 0.5, dmg: 4, below: 0.5 }
    ]
  }),

  // ── Tier 5: Citadel of the Void, Dragon's Peak ───────────────────────────
  D({
    id: 'voidStalker', rank: 'normal', rig: 'beast', look: 'stalker', scale: 1.15, r: 0.55, h: 1.1,
    hp: 1.05, dmg: 1.25, armor: 1.2, resist: 0.3, speed: 4.8, style: 'melee', type: 'shadow', range: 1.9, interval: 1, windup: 0.26,
    aggro: 11, reward: 1.2, color: '#8a4af0',
    abilities: [{ kind: 'blink', cd: 7, first: 2, range: 10, min: 3, windup: 0.45, recover: 0.4, dmg: 1.6, type: 'shadow' }]
  }),
  D({
    id: 'wyvern', rank: 'normal', rig: 'wyvern', look: 'wyvern', scale: 1.1, r: 0.7, h: 1.9,
    hp: 1.4, dmg: 1.2, armor: 1.8, resist: 0.3, speed: 4.2, style: 'magic', type: 'fire', range: 8.5, interval: 1.9, windup: 0.5,
    shotFx: 'ember', aggro: 12, keep: 5, reward: 1.5, color: '#e0703a',
    abilities: [
      { kind: 'charge', cd: 8, first: 3, range: 11, min: 4, windup: 0.7, recover: 0.6, dmg: 1.6, r: 10, w: 1.2 },
      { kind: 'cone', cd: 10, first: 6, range: 5.5, windup: 0.8, recover: 0.5, dmg: 1.4, r: 6, w: 30, type: 'fire', fx: 'breath', status: { id: 'burn', dur: 3, v: 0.2, type: 'fire' } }
    ]
  }),
  D({
    id: 'highDemon', rank: 'normal', rig: 'humanoid', look: 'demon', scale: 1.35, r: 0.62, h: 1.95,
    hp: 1.7, dmg: 1.3, armor: 2.4, resist: 0.35, speed: 3.4, style: 'melee', type: 'physical', range: 2.3, interval: 1.4, windup: 0.4, heavy: true,
    aggro: 10.5, reward: 1.5, color: '#e0364a',
    abilities: [
      { kind: 'slam', cd: 9, first: 4, range: 3, windup: 0.85, recover: 0.5, dmg: 1.6, r: 3.6, type: 'fire', status: { id: 'burn', dur: 3, v: 0.2, type: 'fire' } },
      { kind: 'lob', cd: 7, first: 2, range: 10, min: 3, windup: 0.6, recover: 0.4, dmg: 1.2, r: 2.2, type: 'fire', fx: 'ember' }
    ]
  }),
  D({
    id: 'voidWarden', rank: 'elite', rig: 'humanoid', look: 'warden', scale: 1.55, r: 0.78, h: 2.25,
    hp: 3.6, dmg: 1.35, armor: 3.2, resist: 0.4, speed: 3.3, style: 'melee', type: 'shadow', range: 2.7, interval: 1.4, windup: 0.42, heavy: true,
    aggro: 12, reward: 1.4, color: '#a45cff',
    abilities: [
      { kind: 'blink', cd: 8, first: 3, range: 11, min: 3.5, windup: 0.5, recover: 0.5, dmg: 1.8, type: 'shadow' },
      { kind: 'slam', cd: 9, first: 5, range: 3.4, windup: 0.9, recover: 0.6, dmg: 1.8, r: 4.4, type: 'shadow', status: { id: 'weaken', dur: 4, v: 0.25 } },
      { kind: 'barrage', cd: 11, first: 7, range: 13, windup: 0.8, recover: 0.5, dmg: 1.3, r: 2.3, count: 5, type: 'shadow', fx: 'curse' },
      { kind: 'summon', cd: 22, first: 11, range: 20, windup: 0.9, recover: 0.5, spawn: 'voidStalker', count: 2 }
    ]
  }),
  D({
    // Skyfire (#74, `sim/bosses/skyfire.ts`): a sweeping breath, a flight of strafing runs, a crash landing.
    id: 'voidDragon', rank: 'boss', rig: 'dragon', look: 'void', scale: 1.9, r: 1.6, h: 3.4,
    hp: 14, dmg: 1.4, armor: 5, resist: 0.45, speed: 3.1, style: 'melee', type: 'physical', range: 4.2, interval: 1.7, windup: 0.5, heavy: true,
    aggro: 18, reward: 1, color: '#9a4aff', script: 'skyfire',
    abilities: [
      // The stomp.
      { kind: 'slam', cd: 9, first: 5, range: 5, windup: 0.9, recover: 0.6, dmg: 1.8, r: 6, status: { id: 'knockdown', dur: 0.9, v: 1 }, pose: 1 }
    ]
  }),
  // The old Void Dragon's fight, kept (#74, D85): a drake mid-way through a later zone, an elite.
  D({
    id: 'voidDrake', rank: 'elite', rig: 'dragon', look: 'drake', scale: 1.3, r: 1.15, h: 2.4,
    hp: 3.8, dmg: 1.1, armor: 3.5, resist: 0.35, speed: 3.1, style: 'melee', type: 'physical', range: 3.4, interval: 1.7, windup: 0.5, heavy: true,
    aggro: 12, reward: 1.2, color: '#3fd0c0',
    abilities: [
      { kind: 'cone', cd: 8, first: 3, range: 7, windup: 1, recover: 0.6, dmg: 1.5, r: 7, w: 30, type: 'shadow', fx: 'breath', status: { id: 'burn', dur: 3, v: 0.18, type: 'shadow' } },
      { kind: 'slam', cd: 10, first: 5, range: 4, windup: 0.9, recover: 0.6, dmg: 1.5, r: 4.5, status: { id: 'knockdown', dur: 0.7, v: 1 }, pose: 1 },
      { kind: 'charge', cd: 13, first: 8, range: 12, min: 5, windup: 0.9, recover: 0.8, dmg: 1.7, r: 10, w: 1.6 },
      { kind: 'barrage', cd: 11, first: 4, range: 14, windup: 0.8, recover: 0.5, dmg: 1.1, r: 2.2, count: 4, type: 'shadow', fx: 'meteor', below: 0.5 },
      { kind: 'summon', cd: 26, first: 8, range: 20, windup: 0.9, recover: 0.5, spawn: 'wyvern', count: 1, below: 0.5 },
      { kind: 'enrage', cd: 45, first: 10, range: 20, windup: 0.8, recover: 0.3, below: 0.4 }
    ]
  }),

  // ── Tier 6: Dread Fortress, the Void Rift ────────────────────────────────
  D({
    id: 'doomKnight', rank: 'elite', rig: 'humanoid', look: 'doomKnight', scale: 1.4, r: 0.66, h: 2.05,
    hp: 3, dmg: 1.4, armor: 6, resist: 0.3, speed: 3.2, style: 'melee', type: 'physical', range: 2.5, interval: 1.4, windup: 0.42, heavy: true,
    aggro: 11, reward: 1.2, color: '#c0364a',
    abilities: [
      { kind: 'cone', cd: 6, first: 2.5, range: 3.2, windup: 0.7, recover: 0.5, dmg: 1.8, r: 3.9, w: 60, pose: 1 },
      { kind: 'charge', cd: 10, first: 5, range: 11, min: 3.5, windup: 0.75, recover: 0.6, dmg: 2, r: 10, w: 1.1, status: { id: 'knockdown', dur: 0.8, v: 1 } },
      { kind: 'enrage', cd: 25, first: 10, range: 14, windup: 0.6, recover: 0.3 }
    ]
  }),
  D({
    id: 'imp', rank: 'weak', rig: 'humanoid', look: 'imp', scale: 0.72, r: 0.38, h: 1,
    hp: 0.5, dmg: 0.9, armor: 0.4, resist: 0.3, speed: 4.4, style: 'magic', type: 'fire', range: 7.5, interval: 1.7, windup: 0.4,
    shotFx: 'ember', aggro: 12, keep: 5, reward: 0.6, color: '#ff5a3a', abilities: []
  }),
  D({
    id: 'archDemon', rank: 'boss', rig: 'humanoid', look: 'archDemon', scale: 2.3, r: 1.3, h: 3.5,
    hp: 13, dmg: 1.35, armor: 6, resist: 0.45, speed: 3.2, style: 'melee', type: 'physical', range: 4, interval: 1.6, windup: 0.48, heavy: true,
    aggro: 18, reward: 1, color: '#ff2a3f', script: 'hellgate',
    abilities: [
      // The cleave, close in (the script has the wave, the pillars, the dive, the gate).
      { kind: 'cone', cd: 6, first: 2.5, range: 5, windup: 0.8, recover: 0.5, dmg: 1.8, r: 5.6, w: 62, pose: 1 }
    ]
  }),
  // The old Arch-Demon's fight, kept (#74, D85): a pit lord mid-way through a later zone, an elite.
  D({
    id: 'pitLord', rank: 'elite', rig: 'humanoid', look: 'pitLord', scale: 1.45, r: 0.8, h: 2.2,
    hp: 3.8, dmg: 1.1, armor: 3.5, resist: 0.35, speed: 3.1, style: 'melee', type: 'physical', range: 2.9, interval: 1.6, windup: 0.48, heavy: true,
    aggro: 12, reward: 1.2, color: '#e0582a',
    abilities: [
      { kind: 'cone', cd: 7, first: 2.5, range: 4.2, windup: 0.8, recover: 0.5, dmg: 1.5, r: 4.6, w: 60, pose: 1 },
      { kind: 'slam', cd: 10, first: 5, range: 4, windup: 1, recover: 0.6, dmg: 1.5, r: 4.6, type: 'fire', status: { id: 'burn', dur: 3, v: 0.18, type: 'fire' } },
      { kind: 'line', cd: 11, first: 7, range: 13, windup: 1, recover: 0.6, dmg: 1.6, r: 13, w: 1.2, type: 'fire', fx: 'beam' },
      { kind: 'leap', cd: 13, first: 9, range: 11, min: 5, windup: 0.9, recover: 0.7, dmg: 1.6, r: 3.6, status: { id: 'knockdown', dur: 0.7, v: 1 } },
      { kind: 'barrage', cd: 10, first: 4, range: 13, windup: 0.8, recover: 0.5, dmg: 1.1, r: 2.2, count: 4, type: 'fire', fx: 'meteor', below: 0.5 },
      { kind: 'summon', cd: 24, first: 6, range: 20, windup: 0.9, recover: 0.5, spawn: 'imp', count: 2, below: 0.5 },
      { kind: 'enrage', cd: 45, first: 0, range: 20, windup: 0.8, recover: 0.3, below: 0.4 }
    ]
  }),
  D({
    id: 'voidling', rank: 'weak', rig: 'elemental', look: 'void', scale: 0.8, r: 0.42, h: 1.1,
    hp: 0.5, dmg: 0.95, armor: 0.4, resist: 0.4, speed: 4.2, style: 'melee', type: 'shadow', range: 1.7, interval: 1.1, windup: 0.28,
    aggro: 14, reward: 0.6, color: '#b06aff',
    deathBlast: { r: 2, dmg: 0.8, type: 'shadow' }, abilities: []
  }),
  D({
    id: 'voidLord', rank: 'boss', rig: 'voidlord', look: 'voidLord', scale: 2.5, r: 1.5, h: 4,
    hp: 16, dmg: 1.4, armor: 7, resist: 0.5, speed: 3, style: 'magic', type: 'shadow', range: 10, interval: 1.5, windup: 0.45,
    shotFx: 'shadow', aggro: 20, keep: 5, reward: 1.6, color: '#c44aff', phase2: 0.6,
    abilities: [
      { kind: 'volley', cd: 5, first: 2, range: 13, windup: 0.6, recover: 0.4, dmg: 0.85, count: 7, w: 12, type: 'shadow', fx: 'shadow' },
      { kind: 'slam', cd: 9, first: 5, range: 6, windup: 1, recover: 0.6, dmg: 1.9, r: 7, type: 'shadow', status: { id: 'knockdown', dur: 0.9, v: 1 } },
      { kind: 'line', cd: 8, first: 6, range: 18, windup: 0.9, recover: 0.5, dmg: 2, r: 18, w: 1.5, type: 'beam', fx: 'beam' },
      { kind: 'barrage', cd: 7, first: 3, range: 18, windup: 0.8, recover: 0.5, dmg: 1.5, r: 2.7, count: 9, type: 'shadow', fx: 'meteor' },
      { kind: 'blink', cd: 11, first: 8, range: 14, min: 4, windup: 0.5, recover: 0.5, dmg: 2, type: 'shadow' },
      { kind: 'summon', cd: 16, first: 4, range: 20, windup: 0.9, recover: 0.5, spawn: 'voidling', count: 4 },
      { kind: 'slam', cd: 18, first: 1, range: 20, windup: 1.6, recover: 0.8, dmg: 2.2, r: 11, type: 'shadow', phase: 2 },
      { kind: 'enrage', cd: 40, first: 0, range: 20, windup: 0.8, recover: 0.3, phase: 2 }
    ]
  }),

  // ── The Breaking (afterplay §6, phase 4): the invasion's own hordes ──────
  // Placeholder looks (recoloured variants of the rigs above) until painted.
  D({
    id: 'hellhound', rank: 'normal', rig: 'beast', look: 'hellhound', scale: 1.05, r: 0.5, h: 1,
    hp: 0.8, dmg: 1, armor: 0.6, resist: 0.3, speed: 5, style: 'melee', type: 'fire', range: 1.7, interval: 1.05, windup: 0.26,
    aggro: 10, reward: 1, color: '#ff5a1a',
    abilities: [{ kind: 'leap', cd: 6.5, first: 1.5, range: 7, min: 3, windup: 0.55, recover: 0.4, dmg: 1.3, r: 1.6, type: 'fire', patch: 'fire' }]
  }),
  D({
    id: 'frostHellhound', rank: 'normal', rig: 'beast', look: 'frostHound', scale: 1.05, r: 0.5, h: 1,
    hp: 0.85, dmg: 1, armor: 0.7, resist: 0.3, speed: 5, style: 'melee', type: 'frost', range: 1.7, interval: 1.05, windup: 0.26,
    aggro: 10, reward: 1, color: '#5fb8ff',
    abilities: [{ kind: 'leap', cd: 6.5, first: 1.5, range: 7, min: 3, windup: 0.55, recover: 0.4, dmg: 1.2, r: 1.6, type: 'frost', patch: 'frost', status: { id: 'slow', dur: 2, v: 0.4 } }]
  }),
  D({
    // A statue until the hero is within four metres; then the stone wakes with a stunning slam.
    id: 'gargoyle', rank: 'normal', rig: 'golem', look: 'gargoyle', scale: 1.05, r: 0.6, h: 1.7, statue: true,
    hp: 1.8, dmg: 1.2, armor: 4.5, resist: 0.2, speed: 3, style: 'melee', type: 'physical', range: 2.2, interval: 1.6, windup: 0.5, heavy: true,
    aggro: 4, reward: 1.3, color: '#8a8a9a',
    abilities: [{ kind: 'slam', cd: 9, first: 0.4, range: 3, windup: 0.9, recover: 0.6, dmg: 1.5, r: 3.2, status: { id: 'stun', dur: 0.8, v: 1 } }]
  }),
  D({
    id: 'harpy', rank: 'normal', rig: 'wyvern', look: 'harpy', scale: 0.72, r: 0.5, h: 1.5, skittish: 2.6,
    hp: 0.75, dmg: 1, armor: 0.6, resist: 0.2, speed: 3.6, style: 'ranged', type: 'pierce', range: 9, interval: 1.9, windup: 0.45,
    shotFx: 'arrow', aggro: 11, keep: 6.5, reward: 1, color: '#c87ad8',
    abilities: [{ kind: 'volley', cd: 7, first: 2.5, range: 10, min: 2.5, windup: 0.7, recover: 0.4, dmg: 0.7, count: 4, w: 14, fx: 'arrow' }]
  }),
  D({
    id: 'corruptedTreant', rank: 'normal', rig: 'treant', look: 'blight', scale: 1.15, r: 0.66, h: 1.9,
    hp: 1.7, dmg: 1.2, armor: 2.6, resist: 0.2, speed: 2.4, style: 'melee', type: 'physical', range: 2.3, interval: 1.8, windup: 0.55, heavy: true,
    aggro: 8.5, reward: 1.3, color: '#8a4a9a',
    abilities: [
      { kind: 'smash', cd: 9, first: 4, range: 8, min: 2.5, windup: 1, recover: 0.5, dmg: 1.2, r: 2.4, type: 'poison', fx: 'roots', status: { id: 'poison', dur: 4, v: 0.22, type: 'poison' } },
      ROOT_HOLD,
      { ...ROOT_LINE, champ: true }
    ]
  }),
  D({
    // Hit and run: it keeps its distance with the bow and rides through the hero.
    id: 'centaurRaider', rank: 'normal', rig: 'beast', look: 'centaur', rider: 'centaurRaider', scale: 1.3, r: 0.55, h: 1.6,
    hp: 1.1, dmg: 1.05, armor: 1.4, speed: 4.4, style: 'ranged', type: 'pierce', range: 9, interval: 1.8, windup: 0.45,
    shotFx: 'arrow', aggro: 11, keep: 6.5, reward: 1.2, color: '#c98a4a',
    abilities: [
      { kind: 'charge', cd: 9, first: 3, range: 10, min: 3.5, windup: 0.75, recover: 0.6, dmg: 1.6, r: 9, w: 1, status: { id: 'knockdown', dur: 0.6, v: 1 } },
      { kind: 'volley', cd: 8, first: 5, range: 10, min: 3, windup: 0.7, recover: 0.5, dmg: 0.7, count: 3, w: 16, fx: 'arrow', pose: 1 }
    ]
  }),
  D({
    // Its slam leaves it reeling: the window to hit it hard.
    id: 'cyclopsBrute', rank: 'normal', rig: 'humanoid', look: 'cyclopsBrute', scale: 1.45, r: 0.75, h: 2.15,
    hp: 2.3, dmg: 1.35, armor: 2.6, speed: 2.8, style: 'melee', type: 'physical', range: 2.6, interval: 1.8, windup: 0.55, heavy: true,
    aggro: 10, reward: 1.6, color: '#c9a07a',
    abilities: [{ kind: 'slam', cd: 9, first: 3.5, range: 3, windup: 1, recover: 0.4, dmg: 1.8, r: 3.6, pose: 1, daze: 1.8, status: { id: 'knockdown', dur: 0.7, v: 1 } }]
  }),
  D({
    id: 'demonMiner', rank: 'normal', rig: 'humanoid', look: 'demonMiner', scale: 0.85, r: 0.44, h: 1.2,
    hp: 0.9, dmg: 1, armor: 1.2, resist: 0.25, speed: 3.2, style: 'ranged', type: 'physical', range: 8, interval: 1.9, windup: 0.45,
    shotFx: 'rock', aggro: 10, keep: 6, reward: 1.1, color: '#e0703a',
    abilities: [{ kind: 'barrage', cd: 9, first: 3, range: 11, windup: 0.8, recover: 0.5, dmg: 1.2, r: 1.9, count: 3, fx: 'bomb', type: 'fire', pose: 1 }]
  }),
  D({
    id: 'sphinxAcolyte', rank: 'normal', rig: 'beast', look: 'acolyte', scale: 1.05, r: 0.5, h: 1,
    hp: 1, dmg: 1.15, armor: 1.2, resist: 0.3, speed: 4.2, style: 'melee', type: 'physical', range: 1.9, interval: 1.15, windup: 0.3,
    aggro: 10.5, reward: 1.2, color: '#e0c060',
    abilities: [
      { kind: 'cone', cd: 8, first: 3, range: 4.5, windup: 0.8, recover: 0.5, dmg: 1.3, r: 5, w: 32, fx: 'breath', color: '#e8cc7a', status: { id: 'slow', dur: 2, v: 0.4 } },
      { kind: 'blink', cd: 8, first: 5, range: 5.5, min: 2.5, windup: 0.45, recover: 0.4, dmg: 1.4 }
    ]
  }),
  D({
    id: 'seaDemon', rank: 'normal', rig: 'naga', look: 'seaDemon', scale: 1.05, r: 0.5, h: 1.6, submerge: { every: 9, dur: 2 },
    hp: 1.15, dmg: 1.15, armor: 1.4, resist: 0.3, speed: 3.6, style: 'melee', type: 'physical', range: 2.3, interval: 1.2, windup: 0.34,
    aggro: 10, reward: 1.25, color: '#2a8a9a',
    abilities: [{ kind: 'volley', cd: 7, first: 2.5, range: 9, min: 2.6, windup: 0.6, recover: 0.4, dmg: 0.75, count: 3, w: 14, type: 'frost', fx: 'water' }]
  }),
  D({
    id: 'drakeHatchling', rank: 'normal', rig: 'wyvern', look: 'hatchling', scale: 0.8, r: 0.55, h: 1.5,
    hp: 0.9, dmg: 0.95, armor: 1.4, resist: 0.3, speed: 3.8, style: 'melee', type: 'physical', range: 2, interval: 1.3, windup: 0.32,
    aggro: 10, reward: 1, color: '#e08a3a',
    abilities: [{ kind: 'cone', cd: 8, first: 2.5, range: 4.5, windup: 0.8, recover: 0.5, dmg: 1, r: 5, w: 28, type: 'fire', fx: 'breath', status: { id: 'burn', dur: 2.5, v: 0.15, type: 'fire' } }]
  }),
  D({
    // Two heads, two spits; cut down, it splits once into two smaller spawn.
    id: 'hydraSpawn', rank: 'normal', rig: 'naga', look: 'hydraSpawn', scale: 1.05, r: 0.55, h: 1.6, split: { count: 2, hp: 0.4 },
    hp: 1.3, dmg: 1.1, armor: 1.6, resist: 0.3, speed: 3.2, style: 'magic', type: 'poison', range: 8, interval: 1.9, windup: 0.45,
    shotFx: 'venom', aggro: 10, keep: 5, reward: 1.3, color: '#5ac04a',
    abilities: [
      { kind: 'lob', cd: 7, first: 2, range: 10, min: 2, windup: 0.7, recover: 0.4, dmg: 1.1, r: 2.2, type: 'poison', fx: 'venom', status: { id: 'poison', dur: 4, v: 0.2, type: 'poison' } },
      { kind: 'lob', cd: 7, first: 5.5, range: 10, min: 2, windup: 0.7, recover: 0.4, dmg: 1.1, r: 2.2, type: 'fire', fx: 'ember', status: { id: 'burn', dur: 3, v: 0.18, type: 'fire' } }
    ]
  }),

  // ── The Breaking's bosses I (afterplay §5.1-5.3, phase 5) ────────────────
  // Each on its script (`sim/bosses/`), each teaching one thing; placeholder
  // looks on the existing rigs until painted.
  D({
    // Three heads, three moves, each head glowing its colour first (`sim/bosses/chimera.ts`).
    id: 'chimera', rank: 'boss', rig: 'beast', look: 'chimera', scale: 2.3, r: 1.05, h: 2.3,
    hp: 12, dmg: 1.3, armor: 3, resist: 0.3, speed: 3.8, style: 'melee', type: 'physical', range: 2.8, interval: 1.4, windup: 0.45, heavy: true,
    aggro: 16, reward: 1, color: '#ff9a3a', script: 'chimera', abilities: []
  }),
  D({
    // The chimera's serpent tail, cut off at 30 %: a weak snake that fights on.
    id: 'chimeraTail', rank: 'weak', rig: 'naga', look: 'viper', scale: 0.9, r: 0.45, h: 1.2,
    hp: 0.9, dmg: 0.9, armor: 1, resist: 0.3, speed: 3.6, style: 'melee', type: 'poison', range: 1.9, interval: 1.2, windup: 0.32,
    aggro: 14, reward: 0.4, color: '#6ad84a', abilities: []
  }),
  D({
    // Keeps its distance and shoots; tramples whoever closes in (`sim/bosses/centaur.ts`).
    id: 'centaurWarchief', rank: 'boss', rig: 'beast', look: 'centaur', rider: 'centaurWarchief', scale: 2.1, r: 1, h: 2.6,
    hp: 11, dmg: 1.25, armor: 2.6, resist: 0.25, speed: 4.6, style: 'ranged', type: 'pierce', range: 12, interval: 1.6, windup: 0.42,
    shotFx: 'arrow', aggro: 16, keep: 10, reward: 1, color: '#e0a04a', script: 'centaur',
    abilities: [
      { kind: 'volley', cd: 6, first: 2, range: 13, min: 3, windup: 0.7, recover: 0.4, dmg: 0.6, count: 5, w: 18, fx: 'arrow', pose: 1 },
      { kind: 'rain', cd: 11, first: 5, range: 13, windup: 1.1, recover: 0.6, dmg: 0.3, r: 3, hits: 4, gap: 0.5, fx: 'arrow', type: 'pierce', pose: 1 }
    ]
  }),
  D({
    // Armoured all over but the eye, which only a miss opens (`sim/bosses/cyclops.ts`).
    id: 'cyclops', rank: 'boss', rig: 'golem', look: 'cyclops', scale: 2.2, r: 1.2, h: 3.4,
    hp: 6, dmg: 1.4, armor: 4, resist: 0.3, speed: 2.7, style: 'melee', type: 'physical', range: 3.4, interval: 1.8, windup: 0.55, heavy: true,
    aggro: 16, reward: 1, color: '#e0b04a', script: 'cyclops', abilities: []
  }),

  // ── The Breaking's bosses II (afterplay §5.4-5.7, phase 7) ───────────────
  D({
    // Claws and sand; at 60 % and 30 % a riddle of coloured plates (`sim/bosses/sphinx.ts`).
    id: 'sphinx', rank: 'boss', rig: 'beast', look: 'sphinx', scale: 2.2, r: 1.05, h: 2.3,
    hp: 9, dmg: 1.3, armor: 2.6, resist: 0.35, speed: 3.6, style: 'melee', type: 'physical', range: 2.8, interval: 1.4, windup: 0.45, heavy: true,
    aggro: 16, reward: 1, color: '#e8c060', script: 'sphinx', abilities: []
  }),
  D({
    // Under the flood but for its bites; it moves beneath the water, not over it (`sim/bosses/leviathan.ts`).
    id: 'leviathan', rank: 'boss', rig: 'naga', look: 'leviathan', scale: 2.8, r: 1.3, h: 3.6,
    hp: 7, dmg: 1.35, armor: 3, resist: 0.3, speed: 0.8, style: 'melee', type: 'physical', range: 3.4, interval: 1.5, windup: 0.45, heavy: true,
    aggro: 16, reward: 1, color: '#3a8ac8', script: 'leviathan', abilities: []
  }),
  D({
    // Its heads take every blow; a stump grows two unless seared (`sim/bosses/hydra.ts`).
    id: 'hydra', rank: 'boss', rig: 'dragon', look: 'hydra', scale: 1.9, r: 1.4, h: 2.8,
    hp: 6, dmg: 1.3, armor: 3, resist: 0.3, speed: 2.4, style: 'melee', type: 'poison', range: 3.2, interval: 1.6, windup: 0.5, heavy: true,
    aggro: 16, reward: 1, color: '#5ac04a', script: 'hydra', abilities: []
  }),
  D({
    // The final fight: ground, sky behind rune stones, a void ring, the rift's pull (`sim/bosses/elderDragon.ts`).
    id: 'elderDragon', rank: 'boss', rig: 'dragon', look: 'elderDragon', scale: 2.6, r: 1.6, h: 3.4,
    hp: 12, dmg: 1.4, armor: 3.2, resist: 0.35, speed: 3, style: 'melee', type: 'physical', range: 3.6, interval: 1.6, windup: 0.5, heavy: true,
    aggro: 16, reward: 1, color: '#ff6a3a', script: 'elderDragon', abilities: []
  }),

  // ── Hostile townsfolk and faction ambushers (quest consequences) ──────────
  D({
    id: 'orderGuard', rank: 'normal', rig: 'humanoid', look: 'orderGuard', scale: 1.05, r: 0.48, h: 1.5,
    hp: 1.4, dmg: 1.05, armor: 3.2, speed: 3.2, style: 'melee', type: 'physical', range: 2, interval: 1.3, windup: 0.36,
    aggro: 10, reward: 1.1, color: '#ffd84a',
    abilities: [{ kind: 'cone', cd: 8, first: 3, range: 2.6, windup: 0.6, recover: 0.45, dmg: 1.5, r: 3, w: 50, pose: 1, status: { id: 'stun', dur: 0.7, v: 1 } }]
  }),
  D({
    id: 'syndicateBlade', rank: 'normal', rig: 'humanoid', look: 'syndicate', scale: 1, r: 0.44, h: 1.42,
    hp: 0.95, dmg: 1.2, armor: 1, speed: 4.2, style: 'melee', type: 'physical', range: 1.9, interval: 0.95, windup: 0.26,
    aggro: 10, reward: 1.1, color: '#8a5fd0',
    abilities: [{ kind: 'blink', cd: 8, first: 2.5, range: 9, min: 3, windup: 0.4, recover: 0.4, dmg: 1.6, status: { id: 'poison', dur: 4, v: 0.2, type: 'poison' } }]
  }),

  // ── Branch bosses (roadmap #70): each guards the end of a side way ───────
  // Built from the zones' own kinds on a boss template: a boss's health, a
  // phase, a summons or a signature blow. `reward` keeps one worth about two
  // elites; `branch` keeps the finale's promised drops for the finale.
  D({
    id: 'goblinWarchief', rank: 'boss', branch: true, rig: 'humanoid', look: 'goblinWarchief', scale: 1.55, r: 0.8, h: 2,
    hp: 4.2, dmg: 1.05, armor: 1.8, speed: 3.1, style: 'melee', type: 'physical', range: 2.5, interval: 1.45, windup: 0.46, heavy: true,
    aggro: 10, reward: 0.45, color: '#6fbf3f', phase2: 0.5,
    abilities: [
      { kind: 'slam', cd: 8, first: 3, range: 3.2, windup: 0.85, recover: 0.6, dmg: 1.7, r: 3.4, pose: 1, status: { id: 'knockdown', dur: 0.6, v: 1 } },
      { kind: 'summon', cd: 22, first: 10, range: 20, windup: 0.8, recover: 0.5, spawn: 'goblin', count: 2 },
      { kind: 'enrage', cd: 30, first: 0, range: 20, windup: 0.7, recover: 0.3, phase: 2 }
    ]
  }),
  D({
    id: 'thornfather', rank: 'boss', branch: true, rig: 'treant', look: 'thorn', scale: 1.85, r: 1, h: 3,
    hp: 5, dmg: 1.25, armor: 3, speed: 2.1, style: 'melee', type: 'physical', range: 2.9, interval: 1.9, windup: 0.6, heavy: true,
    aggro: 10, reward: 0.45, color: '#4f8f3a', phase2: 0.5,
    abilities: [
      { kind: 'slam', cd: 8, first: 3, range: 3.6, windup: 1, recover: 0.6, dmg: 1.7, r: 4, status: { id: 'knockdown', dur: 0.7, v: 1 } },
      { kind: 'barrage', cd: 10, first: 5, range: 12, windup: 0.9, recover: 0.5, dmg: 1.1, r: 2, count: 4, type: 'poison', fx: 'roots', status: { id: 'slow', dur: 2.5, v: 0.5 }, phase: 2 },
      ROOT_HOLD,
      ROOT_LINE
    ]
  }),
  D({
    // What crawls out of the ground for the Brood Mother (`sim/bosses/brood.ts`, #241): small, quick, and its jump has no warning.
    id: 'broodling', rank: 'weak', rig: 'spider', look: 'spider', scale: 0.62, r: 0.38, h: 0.55,
    hp: 0.4, dmg: 0.5, armor: 0.3, speed: 4.8, style: 'melee', type: 'physical', range: 1.4, interval: 1.4, windup: 0.3,
    aggro: 30, reward: 0.15, color: '#b07ae8',
    abilities: [{ kind: 'lunge', cd: 3.2, first: 0.8, range: 6, min: 1.4, windup: 0.22, recover: 0.5, dmg: 0.5, pct: 0.03, type: 'physical' }]
  }),
  D({
    id: 'broodMother', rank: 'boss', branch: true, rig: 'spider', look: 'mother', scale: 2, r: 1.1, h: 1.6,
    hp: 4.4, dmg: 1.15, armor: 1.6, speed: 3.5, style: 'melee', type: 'physical', range: 2.4, interval: 1.3, windup: 0.38,
    aggro: 11, reward: 0.45, color: '#a65fe6', phase2: 0.5, script: 'brood',
    abilities: [
      // Her brood is the script's (`sim/bosses/brood.ts`): spiderlings out of the ground, not the spider kind's plain summons.
      { kind: 'lob', cd: 6, first: 2.5, range: 10, min: 2, windup: 0.7, recover: 0.4, dmg: 1.1, r: 2.4, type: 'poison', fx: 'venom', status: { id: 'poison', dur: 4, v: 0.25, type: 'poison' } }
    ]
  }),
  D({
    id: 'banditBaron', rank: 'boss', branch: true, rig: 'humanoid', look: 'banditBaron', scale: 1.45, r: 0.7, h: 2,
    hp: 4.8, dmg: 1.25, armor: 2.6, speed: 3.4, style: 'melee', type: 'physical', range: 2.4, interval: 1.35, windup: 0.42, heavy: true,
    aggro: 10, reward: 0.45, color: '#e0563a', phase2: 0.5,
    abilities: [
      { kind: 'cone', cd: 6, first: 2.5, range: 3, windup: 0.7, recover: 0.5, dmg: 1.7, r: 3.6, w: 55, pose: 1 },
      { kind: 'charge', cd: 10, first: 5, range: 9, min: 3.5, windup: 0.8, recover: 0.7, dmg: 1.9, r: 8, w: 0.9, status: { id: 'knockdown', dur: 0.8, v: 1 } },
      { kind: 'summon', cd: 20, first: 10, range: 20, windup: 0.8, recover: 0.5, spawn: 'banditArcher', count: 2, phase: 2 }
    ]
  }),
  D({
    id: 'cinderGolem', rank: 'boss', branch: true, rig: 'golem', look: 'cinder', scale: 1.8, r: 1, h: 2.9,
    hp: 5.2, dmg: 1.3, armor: 5, resist: 0.3, speed: 2.3, style: 'melee', type: 'fire', range: 2.6, interval: 1.9, windup: 0.6, heavy: true,
    aggro: 9, reward: 0.45, color: '#ff7a2a', phase2: 0.5,
    abilities: [
      { kind: 'slam', cd: 8, first: 3, range: 3.4, windup: 0.95, recover: 0.6, dmg: 1.7, r: 3.8, type: 'fire', status: { id: 'burn', dur: 3, v: 0.2, type: 'fire' } },
      { kind: 'barrage', cd: 10, first: 5, range: 12, windup: 0.8, recover: 0.5, dmg: 1.1, r: 2, count: 4, fx: 'ember', type: 'fire', phase: 2 }
    ]
  }),
  D({
    id: 'frostHowler', rank: 'boss', branch: true, rig: 'beast', look: 'howler', scale: 1.9, r: 0.9, h: 1.7,
    hp: 4.4, dmg: 1.2, armor: 1.4, speed: 4.6, style: 'melee', type: 'frost', range: 2.2, interval: 1.1, windup: 0.3,
    aggro: 11, reward: 0.45, color: '#9fdcff', phase2: 0.5,
    abilities: [
      { kind: 'leap', cd: 6, first: 1.5, range: 8, min: 3, windup: 0.55, recover: 0.4, dmg: 1.4, r: 2, type: 'frost' },
      { kind: 'cone', cd: 8, first: 4, range: 5, windup: 0.8, recover: 0.5, dmg: 1.3, r: 5.5, w: 34, type: 'frost', status: { id: 'slow', dur: 2.5, v: 0.5 } },
      { kind: 'summon', cd: 18, first: 2, range: 20, windup: 0.8, recover: 0.5, spawn: 'wolf', count: 2, phase: 2 }
    ]
  }),
  D({
    id: 'tideSerpent', rank: 'boss', branch: true, rig: 'naga', look: 'serpent', scale: 1.6, r: 0.8, h: 2.4,
    hp: 4.6, dmg: 1.2, armor: 1.6, resist: 0.3, speed: 3, style: 'magic', type: 'frost', range: 8.5, interval: 1.7, windup: 0.45,
    aggro: 11, keep: 5, reward: 0.45, color: '#3fd8c8', phase2: 0.5,
    abilities: [
      { kind: 'line', cd: 7, first: 3, range: 10, windup: 0.8, recover: 0.5, dmg: 1.5, r: 10, w: 1, type: 'frost', status: { id: 'slow', dur: 2, v: 0.5 } },
      { kind: 'barrage', cd: 10, first: 5, range: 13, windup: 0.8, recover: 0.5, dmg: 1.2, r: 2.2, count: 4, type: 'frost', phase: 2 }
    ]
  }),
  D({
    id: 'riftKnight', rank: 'boss', branch: true, rig: 'humanoid', look: 'riftKnight', scale: 1.6, r: 0.75, h: 2.3,
    hp: 5, dmg: 1.3, armor: 3, speed: 3.3, style: 'melee', type: 'shadow', range: 2.5, interval: 1.35, windup: 0.42, heavy: true,
    aggro: 10, reward: 0.45, color: '#b06aff', phase2: 0.5,
    abilities: [
      { kind: 'charge', cd: 9, first: 4, range: 10, min: 3.5, windup: 0.75, recover: 0.6, dmg: 1.9, r: 9, w: 1.1, type: 'shadow', status: { id: 'knockdown', dur: 0.8, v: 1 } },
      { kind: 'slam', cd: 8, first: 3, range: 3.2, windup: 0.85, recover: 0.6, dmg: 1.7, r: 3.8, type: 'shadow' },
      { kind: 'enrage', cd: 30, first: 0, range: 20, windup: 0.7, recover: 0.3, phase: 2 }
    ]
  }),
  D({
    id: 'wyvernMatriarch', rank: 'boss', branch: true, rig: 'wyvern', look: 'matriarch', scale: 1.7, r: 1.05, h: 2.8,
    hp: 4.8, dmg: 1.25, armor: 1.8, speed: 3.6, style: 'melee', type: 'physical', range: 2.6, interval: 1.4, windup: 0.4,
    aggro: 11, reward: 0.45, color: '#ff8a4a', phase2: 0.5,
    abilities: [
      { kind: 'cone', cd: 8, first: 3, range: 5.5, windup: 0.8, recover: 0.5, dmg: 1.4, r: 6, w: 30, type: 'fire', status: { id: 'burn', dur: 3, v: 0.2, type: 'fire' } },
      { kind: 'leap', cd: 9, first: 5, range: 10, min: 4, windup: 0.8, recover: 0.6, dmg: 1.6, r: 3.2 },
      { kind: 'summon', cd: 20, first: 2, range: 20, windup: 0.8, recover: 0.5, spawn: 'wyvern', count: 1, phase: 2 }
    ]
  })
]

// ─── Charged attacks (#147) ─────────────────────────────────────────────────

/** Share of the hero's health a boss's / an elite's charged blow takes (a margin over the 50 % / 35 % floor). */
export const CHARGED_PCT = { boss: 0.55, elite: 0.4 } as const
/** The floors the design promises. */
export const CHARGED_FLOOR = { boss: 0.5, elite: 0.35 } as const
/** An elite's charged area is this much of a boss's (about 40 % smaller). */
export const CHARGED_ELITE_AREA = 0.6
/** A charged attack comes this many times as seldom as the unit's normal specials. */
export const CHARGED_RARITY = 3
/** The preview's colours, dark red at the caster to violet at the far edge (read by `gfx/telegraphs`). */
export const CHARGED_TELE = { near: [0.5, 0, 0.12], far: [0.55, 0.12, 0.95], rim: [0.85, 0.55, 1], dark: [0.12, 0, 0.2] } as const
const CHARGED_HALF_ANGLE = 50
const CHARGED_COLOR = '#b04cff'

/** Ground area of a cone ability (m²). */
export const coneArea = (a: AbilityDef): number => 0.5 * (a.r ?? 0) ** 2 * 2 * ((a.w ?? 30) * Math.PI / 180)

const SPECIAL_KINDS: ReadonlySet<AbilityKind> = new Set<AbilityKind>(['slam', 'smash', 'cone', 'line', 'charge', 'shot', 'volley', 'lob', 'barrage', 'leap', 'blink'])

/** A boss or elite gets a charged cone ahead of its other abilities (the first one ready is the one used). */
export const chargedFor = (e: EnemyDef, rank: 'boss' | 'elite' = e.rank as 'boss' | 'elite'): AbilityDef => {
  const boss = rank === 'boss'
  const specials = e.abilities.filter(a => !a.charged && SPECIAL_KINDS.has(a.kind))
  const mean = specials.length ? specials.reduce((n, a) => n + a.cd, 0) / specials.length : 10
  const reach = Math.max(0, ...e.abilities.filter(a => !a.charged).map(a => (a.kind === 'cone' || a.kind === 'slam' || a.kind === 'smash' || a.kind === 'leap' ? a.r ?? 0 : 0)))
  // A boss's cone reaches well past its biggest normal area; an elite's has 40 % less ground in it.
  const bossR = Math.max(11, reach * 1.7)
  const r = Math.round((boss ? bossR : bossR * Math.sqrt(CHARGED_ELITE_AREA)) * 100) / 100
  const cd = Math.round(mean * CHARGED_RARITY * 10) / 10
  return {
    kind: 'cone', cd, first: Math.round(cd * 0.5 * 10) / 10, range: r * 0.75, windup: boss ? 2.1 : 1.65, recover: 0.9,
    dmg: 1, type: 'true', r, w: CHARGED_HALF_ANGLE, fx: 'breath', color: CHARGED_COLOR, pose: 2, charged: true, pct: boss ? CHARGED_PCT.boss : CHARGED_PCT.elite
  }
}

const withCharged = (e: EnemyDef): EnemyDef =>
  (e.rank !== 'boss' && e.rank !== 'elite') || e.script === 'tuskerCameo' ? e : { ...e, abilities: [chargedFor(e), ...e.abilities] }

export const ENEMIES: readonly EnemyDef[] = BASE_ENEMIES.map(withCharged)

export const ENEMY_BY_ID: Readonly<Record<string, EnemyDef>> = Object.fromEntries(ENEMIES.map(e => [e.id, e]))

/** The hero's summons (Grand Sovereign) and machines (Aether-Tech). Their
 *  numbers come from the hero at the moment they are summoned. */
export interface MinionDef {
  id: string
  rig: string
  look: string
  scale: number
  r: number
  h: number
  style: 'melee' | 'ranged' | 'magic'
  type: DamageType
  range: number
  interval: number
  speed: number
  /** Share of the hero's max health. */
  hp: number
  /** Share of the hero's basic hit, before Charisma. */
  dmg: number
  shotFx?: string
  /** Royal Guards hold the enemy's attention. */
  taunts?: boolean
  color: string
}

export const MINIONS: Readonly<Record<string, MinionDef>> = {
  guard: { id: 'guard', rig: 'humanoid', look: 'royalGuard', scale: 0.92, r: 0.44, h: 1.35, style: 'melee', type: 'physical', range: 1.9, interval: 1.1, speed: 4.4, hp: 0.6, dmg: 0.5, taunts: true, color: '#ffd84a' },
  archer: { id: 'archer', rig: 'humanoid', look: 'royalArcher', scale: 0.9, r: 0.42, h: 1.3, style: 'ranged', type: 'pierce', range: 9, interval: 1.2, speed: 4.2, hp: 0.35, dmg: 0.55, shotFx: 'arrow', color: '#ffb04a' },
  mage: { id: 'mage', rig: 'humanoid', look: 'royalMage', scale: 0.9, r: 0.42, h: 1.3, style: 'magic', type: 'holy', range: 9, interval: 1.6, speed: 4, hp: 0.35, dmg: 0.9, shotFx: 'holy', color: '#8fd6ff' },
  turret: { id: 'turret', rig: 'turret', look: 'gatling', scale: 1, r: 0.5, h: 1.1, style: 'ranged', type: 'pierce', range: 10, interval: 0.5, speed: 0, hp: 0.4, dmg: 0.45, shotFx: 'bullet', color: '#4ff0c8' },
  // The Beastcaller's companions (#86).
  packWolf: { id: 'packWolf', rig: 'beast', look: 'spiritWolf', scale: 0.85, r: 0.44, h: 0.9, style: 'melee', type: 'physical', range: 1.7, interval: 0.8, speed: 5.4, hp: 0.35, dmg: 0.45, color: '#7fe08a' },
  packBear: { id: 'packBear', rig: 'beast', look: 'spiritBear', scale: 1.3, r: 0.72, h: 1.6, style: 'melee', type: 'physical', range: 2, interval: 1.4, speed: 4.2, hp: 1.1, dmg: 0.7, taunts: true, color: '#d8a860' },
  packHawk: { id: 'packHawk', rig: 'wyvern', look: 'spiritHawk', scale: 0.45, r: 0.35, h: 1.8, style: 'ranged', type: 'pierce', range: 8, interval: 1, speed: 6.5, hp: 0.25, dmg: 0.55, shotFx: 'arrow', color: '#f0d890' },
  // The first level's stray dog (`sim/dog.ts`): a brown wolf's body, a friend's eyes. It never fights (an `npc`); the numbers are a body's only.
  strayDog: { id: 'strayDog', rig: 'beast', look: 'dog', scale: 0.74, r: 0.36, h: 0.8, style: 'melee', type: 'physical', range: 1.5, interval: 1, speed: 6.4, hp: 0.3, dmg: 0, color: '#c8905a' },
  // A digger freed from the Hollows' chain gang (#205): small, frail (it cannot be killed, `sim/rebelHurt.ts`) and quick to run.
  rebelGnome: { id: 'rebelGnome', rig: 'humanoid', look: 'rebelGnome', scale: 0.6, r: 0.3, h: 0.85, style: 'melee', type: 'physical', range: 1.3, interval: 1.1, speed: 4.2, hp: REBEL_HP, dmg: REBEL_DMG, color: '#c9a24a' },
  // The Grand Sovereign's champion (#95): a giant of the royal guard.
  knightChampion: { id: 'knightChampion', rig: 'humanoid', look: 'royalGuard', scale: 1.3, r: 0.6, h: 1.85, style: 'melee', type: 'physical', range: 2.2, interval: 1.3, speed: 4.6, hp: 1.5, dmg: 1.4, taunts: true, color: '#ffe27a' },
  // The Blood Alchemist's homunculus (#95): a bubbly drop of essence that draws the blows.
  homunculus: { id: 'homunculus', rig: 'elemental', look: 'essence', scale: 0.55, r: 0.4, h: 1, style: 'melee', type: 'blood', range: 1.8, interval: 0.9, speed: 4.8, hp: 0.5, dmg: 0.6, taunts: true, color: '#ff4a6a' },
  rocketTurret: { id: 'rocketTurret', rig: 'turret', look: 'rocket', scale: 1, r: 0.5, h: 1.1, style: 'ranged', type: 'fire', range: 11, interval: 1, speed: 0, hp: 0.4, dmg: 0.9, shotFx: 'rocket', color: '#ff8a4a' },
  // The Void Dragon, bound by the pact struck on its peak (quest `dragon`).
  dragonAlly: { id: 'dragonAlly', rig: 'dragon', look: 'ally', scale: 1.1, r: 1.1, h: 2.2, style: 'magic', type: 'shadow', range: 8, interval: 1.6, speed: 4.6, hp: 2.2, dmg: 1.6, shotFx: 'shadow', color: '#9a4aff' }
}
