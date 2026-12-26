import type { ClassId, PrestigeId } from './skills'
import type { ItemSlot, ZoneId } from './items'
import { overrunFlag } from './breaking'

/**
 * ─── The world (GDD §3.1, §6.2) ──────────────────────────────────────────────
 *
 * The twelve combat zones of the tier table, three towns, the colosseum, and
 * the map that joins them. A node opens when ANY node it is linked to has been
 * cleared (or, for a town, visited). Recommended levels are shown, never
 * enforced: a level-3 hero may walk into the Ashen Crags, and will meet
 * level-11 fire elementals there.
 */

/** The look, the props and the music of a place. */
export type ThemeId =
  | 'plains' | 'cave' | 'forest' | 'farm' | 'ash' | 'mine' | 'snow' | 'temple' | 'void' | 'peak' | 'fortress' | 'rift'
  | 'town' | 'ruin' | 'arena'

export interface PackEntry {
  kind: string
  /** Relative weight in the zone's ordinary packs. */
  w: number
}

export interface ZoneDef {
  id: ZoneId
  theme: ThemeId
  /** Enemy level band. The visit's level is the hero's, clamped into it. */
  min: number
  max: number
  /** Clearings after the safe one the hero starts in. */
  sections: number
  /** Enemies per ordinary pack. */
  pack: [number, number]
  kinds: PackEntry[]
  /** The pack that ends the zone: its leader and who stands with it. */
  finale: { leader: string; with: string[] }
  /** A side clearing with a secret chest. */
  secret?: boolean
  /** An elite that leads the pack half-way along the road: an old boss's
   *  fight, kept as a mini-boss (#74, D85). */
  midBoss?: string
  /** A boss that holds its own arena on the main road just before the finale (the Brood Mother, #241): not a side way, and a web trail leads to it from the entry. */
  miniBoss?: string
  /** The invaded version of the zone (the afterplay, `data/invasion.ts`):
   *  its ruins, scars and pylons are laid, its champion is this. */
  invaded?: boolean
  champion?: string
}

export const ZONES: Readonly<Record<ZoneId, ZoneDef>> = {
  plains: {
    id: 'plains', theme: 'plains', min: 1, max: 3, sections: 3, pack: [2, 3],
    kinds: [{ kind: 'goblin', w: 5 }, { kind: 'goblinSlinger', w: 2 }, { kind: 'wolf', w: 2 }, { kind: 'bandit', w: 2 }],
    finale: { leader: 'banditChief', with: ['bandit', 'goblinSlinger'] }
  },
  hollows: {
    // Six clearings (four until the owner asked for the Hollows to be longer again: "so the player can actually level up by killing
    // everything"): five camps on the way, then the King's cart.
    id: 'hollows', theme: 'cave', min: 3, max: 5, sections: 6, pack: [3, 4],
    kinds: [{ kind: 'goblin', w: 5 }, { kind: 'goblinSlinger', w: 3 }, { kind: 'wolf', w: 2 }, { kind: 'goblinShaman', w: 2 }, { kind: 'bombGoblin', w: 2 }, { kind: 'shieldBrute', w: 1.5 }],
    finale: { leader: 'tusker', with: ['goblin', 'goblinSlinger'] }
  },
  woods: {
    id: 'woods', theme: 'forest', min: 6, max: 8, sections: 5, pack: [3, 4],
    kinds: [{ kind: 'spider', w: 4 }, { kind: 'treant', w: 2 }, { kind: 'wolf', w: 2 }, { kind: 'bandit', w: 2 }],
    finale: { leader: 'elderTreant', with: ['spider', 'spider', 'treant'] },
    midBoss: 'goblinTyrant',
    miniBoss: 'broodMother'
  },
  outskirts: {
    id: 'outskirts', theme: 'farm', min: 8, max: 10, sections: 4, pack: [3, 4],
    kinds: [{ kind: 'bandit', w: 4 }, { kind: 'banditArcher', w: 3 }, { kind: 'outlawCaptain', w: 1 }, { kind: 'spider', w: 1 }],
    finale: { leader: 'warlord', with: ['banditArcher', 'banditArcher', 'bandit'] }
  },
  crags: {
    id: 'crags', theme: 'ash', min: 11, max: 13, sections: 4, pack: [3, 4],
    kinds: [{ kind: 'fireElemental', w: 4 }, { kind: 'cultist', w: 3 }, { kind: 'ironGolem', w: 2 }],
    finale: { leader: 'emberLord', with: ['fireElemental', 'cultist', 'cultist'] }
  },
  mines: {
    id: 'mines', theme: 'mine', min: 13, max: 15, sections: 5, pack: [3, 4],
    kinds: [{ kind: 'ironGolem', w: 3 }, { kind: 'cultist', w: 3 }, { kind: 'spider', w: 2 }, { kind: 'fireElemental', w: 2 }],
    finale: { leader: 'ironColossus', with: ['cultist', 'cultist'] }
  },
  tundra: {
    id: 'tundra', theme: 'snow', min: 16, max: 19, sections: 4, pack: [3, 4],
    kinds: [{ kind: 'frostGiant', w: 3 }, { kind: 'wolf', w: 3 }, { kind: 'necromancer', w: 2 }, { kind: 'skeleton', w: 2 }],
    finale: { leader: 'frostJarl', with: ['frostGiant', 'wolf', 'wolf'] }
  },
  temple: {
    id: 'temple', theme: 'temple', min: 17, max: 20, sections: 4, pack: [3, 5],
    kinds: [{ kind: 'naga', w: 5 }, { kind: 'necromancer', w: 2 }, { kind: 'skeleton', w: 3 }, { kind: 'cultist', w: 1 }],
    finale: { leader: 'nagaOracle', with: ['naga', 'naga'] },
    midBoss: 'frostThane'
  },
  citadel: {
    id: 'citadel', theme: 'void', min: 21, max: 23, sections: 5, pack: [3, 5],
    kinds: [{ kind: 'voidStalker', w: 4 }, { kind: 'highDemon', w: 3 }, { kind: 'cultist', w: 2 }, { kind: 'necromancer', w: 1 }],
    finale: { leader: 'voidWarden', with: ['voidStalker', 'voidStalker', 'highDemon'] },
    midBoss: 'voidDrake'
  },
  peak: {
    id: 'peak', theme: 'peak', min: 24, max: 25, sections: 4, pack: [3, 4],
    kinds: [{ kind: 'wyvern', w: 4 }, { kind: 'highDemon', w: 2 }, { kind: 'fireElemental', w: 2 }, { kind: 'voidStalker', w: 1 }],
    finale: { leader: 'voidDragon', with: [] }
  },
  fortress: {
    id: 'fortress', theme: 'fortress', min: 26, max: 30, sections: 5, pack: [4, 5], secret: true,
    kinds: [{ kind: 'highDemon', w: 3 }, { kind: 'imp', w: 4 }, { kind: 'doomKnight', w: 1 }, { kind: 'necromancer', w: 2 }, { kind: 'voidStalker', w: 2 }],
    finale: { leader: 'archDemon', with: ['doomKnight'] }
  },
  rift: {
    id: 'rift', theme: 'rift', min: 30, max: 30, sections: 3, pack: [4, 6],
    kinds: [{ kind: 'voidling', w: 5 }, { kind: 'voidStalker', w: 3 }, { kind: 'doomKnight', w: 1 }, { kind: 'highDemon', w: 2 }],
    finale: { leader: 'voidLord', with: [] },
    midBoss: 'pitLord'
  }
}

export const ZONE_IDS = Object.keys(ZONES) as ZoneId[]

/**
 * The Frostlands and the Sunken Temple before the demon king falls: by then the hero has a power spike (epic and heroic gear
 * is in reach) and the plain level band crushed them. Their foes hold and hit this many times more in the campaign.
 */
export const CAMPAIGN_HARDER: Readonly<Partial<Record<ZoneId, { hp: number; dmg: number }>>> = {
  tundra: { hp: 1.45, dmg: 1.3 },
  temple: { hp: 1.55, dmg: 1.35 }
}

// ─── What a visit can hold beside its packs (roadmap #54–#59) ────────────────

/** What fills a zone's rivers and ponds. All of them are walked AROUND; the
 *  look and the warning differ (lava glows, snow water is rimmed with ice). */
export type LiquidId = 'water' | 'ice' | 'lava' | 'pool' | 'void'

/**
 * The limits a visit's seed chooses inside, so the woods are not the same wood
 * twice and still stay the woods: every number is a chance per visit (0..1)
 * unless it says otherwise.
 */
export interface ZoneFeatures {
  /** null: a dry zone (no river, no pond). */
  liquid: LiquidId | null
  /** A river across the road, bridged where the road meets it. */
  river: number
  /** Ponds inside the clearings: the most a visit has, and the chance of each. */
  ponds: number
  pond: number
  /** A side lagoon with a chest on its islet, reached over stepping stones. */
  lagoon: number
  /** A winding passage to a cave chamber. */
  cave: number
  /** Pressure plates of the zone's puzzle (0: this zone has none) and the
   *  chance a visit holds it. */
  plates: 0 | 3 | 4
  puzzle: number
  /** A side corner with one guard and a chest. */
  corner: number
  /** The optional champion: an elite several levels above the zone. */
  champion: number
  championKind: string
  championLevels: [number, number]
  /** Side chests per visit, the finale's chest not counted. */
  chests: [number, number]
}

export const ZONE_FEATURES: Readonly<Record<ZoneId, ZoneFeatures>> = {
  plains: { liquid: 'water', river: 0.55, ponds: 2, pond: 0.5, lagoon: 0.3, cave: 0.25, plates: 0, puzzle: 0, corner: 0.5, champion: 0.06, championKind: 'banditChief', championLevels: [3, 4], chests: [1, 2] },
  hollows: { liquid: 'pool', river: 0, ponds: 1, pond: 0.5, lagoon: 0.3, cave: 0.45, plates: 3, puzzle: 0.85, corner: 0.5, champion: 0.08, championKind: 'banditChief', championLevels: [3, 4], chests: [1, 3] },
  woods: { liquid: 'water', river: 0.7, ponds: 2, pond: 0.5, lagoon: 0.4, cave: 0.4, plates: 3, puzzle: 0.8, corner: 0.55, champion: 0.1, championKind: 'broodSpider', championLevels: [3, 5], chests: [2, 3] },
  outskirts: { liquid: 'water', river: 0.6, ponds: 2, pond: 0.45, lagoon: 0.3, cave: 0.2, plates: 0, puzzle: 0, corner: 0.6, champion: 0.1, championKind: 'broodSpider', championLevels: [3, 5], chests: [1, 3] },
  crags: { liquid: 'lava', river: 0, ponds: 2, pond: 0.5, lagoon: 0.25, cave: 0.4, plates: 3, puzzle: 0.75, corner: 0.5, champion: 0.1, championKind: 'outlawCaptain', championLevels: [3, 5], chests: [1, 3] },
  mines: { liquid: 'pool', river: 0, ponds: 1, pond: 0.4, lagoon: 0.25, cave: 0.5, plates: 4, puzzle: 0.85, corner: 0.5, champion: 0.1, championKind: 'emberLord', championLevels: [3, 5], chests: [2, 3] },
  tundra: { liquid: 'ice', river: 0.6, ponds: 2, pond: 0.5, lagoon: 0.35, cave: 0.35, plates: 0, puzzle: 0, corner: 0.55, champion: 0.12, championKind: 'doomKnight', championLevels: [3, 4], chests: [1, 3] },
  temple: { liquid: 'water', river: 0.5, ponds: 2, pond: 0.6, lagoon: 0.5, cave: 0.2, plates: 4, puzzle: 0.95, corner: 0.5, champion: 0.12, championKind: 'voidWarden', championLevels: [3, 4], chests: [2, 3] },
  citadel: { liquid: 'void', river: 0, ponds: 2, pond: 0.45, lagoon: 0.3, cave: 0.25, plates: 4, puzzle: 0.75, corner: 0.5, champion: 0.12, championKind: 'doomKnight', championLevels: [3, 4], chests: [2, 3] },
  peak: { liquid: 'lava', river: 0.5, ponds: 2, pond: 0.5, lagoon: 0.2, cave: 0.45, plates: 0, puzzle: 0, corner: 0.5, champion: 0.14, championKind: 'voidWarden', championLevels: [3, 4], chests: [1, 3] },
  fortress: { liquid: 'lava', river: 0, ponds: 1, pond: 0.4, lagoon: 0, cave: 0.3, plates: 4, puzzle: 0.75, corner: 0.5, champion: 0.14, championKind: 'voidWarden', championLevels: [2, 3], chests: [2, 3] },
  // The Rift's only rock is the wall behind its ledge, which its loop and
  // its branch boss take: no champion's knoll fits beside them (#120).
  rift: { liquid: 'void', river: 0, ponds: 2, pond: 0.5, lagoon: 0.2, cave: 0.2, plates: 0, puzzle: 0, corner: 0.4, champion: 0, championKind: 'doomKnight', championLevels: [2, 3], chests: [1, 2] }
}

/** Waves the colosseum throws before it pays out. */
export const ARENA_WAVES = 8

// ─── The lie of the land (roadmap #57) ───────────────────────────────────────

/**
 * How a zone's ground rises and falls. Heights are cosmetic for the fight
 * (no high-ground bonus, no fall damage); only a ledge's cliff edge changes
 * where a body can walk, and every ledge has a ramp.
 */
export interface ZoneRelief {
  /** Rolling ground everywhere, metres either way: nothing is dead flat. */
  roll: number
  /** Hills and dips across a clearing's outer ring and between clearings
   *  (metres either way); a fight's centre stays moderate. */
  swell: number
  /** How far the road rises or falls from one clearing to the next (metres),
   *  and which way: `up` climbs to the finale, `down` delves, `mixed` both. */
  climb: [number, number]
  trend: 'up' | 'down' | 'mixed'
  /** A ledge in a clearing (a cliff edge with a ramp): the chance per visit,
   *  the most a visit has, and its height in metres. */
  ledge: number
  ledges: number
  step: [number, number]
  /** A raised dais the finale stands on (chance per visit). */
  dais: number
  /** Built terraces: cliffs of dressed stone and ramps of steps. */
  stairs?: boolean
}

export const ZONE_RELIEF: Readonly<Record<ZoneId, ZoneRelief>> = {
  plains: { roll: 0.32, swell: 0.95, climb: [0.2, 0.7], trend: 'mixed', ledge: 0.45, ledges: 1, step: [1.0, 1.3], dais: 0 },
  hollows: { roll: 0.26, swell: 0.6, climb: [0.4, 1.0], trend: 'down', ledge: 0.55, ledges: 2, step: [1.1, 1.5], dais: 0.3 },
  woods: { roll: 0.32, swell: 1.0, climb: [0.3, 0.9], trend: 'mixed', ledge: 0.65, ledges: 1, step: [1.1, 1.4], dais: 0 },
  outskirts: { roll: 0.3, swell: 0.85, climb: [0.2, 0.6], trend: 'mixed', ledge: 0.45, ledges: 1, step: [1.0, 1.3], dais: 0.2 },
  crags: { roll: 0.26, swell: 0.5, climb: [0.1, 0.3], trend: 'mixed', ledge: 0.65, ledges: 2, step: [1.3, 1.7], dais: 0.4 },
  mines: { roll: 0.16, swell: 0.45, climb: [0.5, 1.1], trend: 'down', ledge: 0.7, ledges: 2, step: [1.2, 1.6], dais: 0.3, stairs: true },
  tundra: { roll: 0.46, swell: 1.15, climb: [0.2, 0.8], trend: 'mixed', ledge: 0.5, ledges: 1, step: [1.1, 1.4], dais: 0.3 },
  temple: { roll: 0.1, swell: 0.35, climb: [0.4, 0.9], trend: 'up', ledge: 0.6, ledges: 2, step: [1.1, 1.4], dais: 0.7, stairs: true },
  citadel: { roll: 0.16, swell: 0.45, climb: [0.4, 1.0], trend: 'up', ledge: 0.6, ledges: 2, step: [1.2, 1.5], dais: 0.6, stairs: true },
  // The Peak climbs by its path round the mountain: no ledge steps a shelf up (#120).
  peak: { roll: 0.3, swell: 1.05, climb: [0.9, 1.5], trend: 'up', ledge: 0, ledges: 2, step: [1.4, 1.8], dais: 0.5 },
  fortress: { roll: 0.1, swell: 0.3, climb: [0.5, 1.0], trend: 'up', ledge: 0.7, ledges: 2, step: [1.2, 1.5], dais: 0.8, stairs: true },
  rift: { roll: 0.22, swell: 0.5, climb: [0.1, 0.3], trend: 'mixed', ledge: 0.6, ledges: 1, step: [1.2, 1.6], dais: 0.5 }
}

// ─── Branching ways and their bosses (roadmap #70) ───────────────────────────

/** How a zone's side ways run: open ground, a worn trail, a narrow tunnel,
 *  a switchback climb, or built stairs. */
export type BranchStyle = 'wide' | 'trail' | 'tunnel' | 'switchback' | 'stairs'

/**
 * A zone is a small graph: the main road from the start to the finale, ways
 * that fork off it and rejoin it further on (another route, through other
 * ground, past a pack of its own), and dead-end ways to an arena where a
 * branch boss guards a better chest. Counts are per visit, the seed picks
 * inside them.
 */
export interface ZoneBranches {
  /** Ways that fork and rejoin. */
  bypasses: [number, number]
  /** Dead-end ways to a branch boss. */
  bosses: [number, number]
  /** Who guards a branch arena. */
  bossKinds: string[]
  style: BranchStyle
  /** Half the width of a branch way (cells). */
  half: number
}

/**
 * ─── A zone's layout (#103, #120) ───────────────────────────────────────────
 *
 * Every place is laid out the way the place itself is, not as a variation of
 * one wandering chain of clearings:
 *
 *   chain     Sunford Plains: round meadows joined by a wandering road;
 *   camp      Goblin Hollows: the chain, lived in — the goblins' beds, fires,
 *             banners and tents in every hollow (`sim/dressing.ts`);
 *   glades    Whisperwood: glades in deep forest joined by narrow winding
 *             trails, an old giant of a tree and fallen trunks in each;
 *   field     the Oakhaven Outskirts: wheat fields crossed by paths, the
 *             bandits standing in the wheat, a windmill or two;
 *   strips    the Ashen Crags: tongues of half-cooled lava side by side, hot
 *             lava between them, stepping stones from one to the next;
 *   galleries the Deep Mines: galleries joined by timbered, railed drifts;
 *   ring      Frostbite Tundra: the road round a frozen lake, floes on it;
 *   rooms     the Sunken Temple: column-lined chambers of a ruined temple,
 *             one pack in each, joined by straight passages;
 *   courts    the Void Citadel: walled courts one above the next, a gate and
 *             its towers between each two;
 *   spiral    Dragon's Peak: one path round the mountain and up it, the
 *             dragon on the summit in its middle;
 *   castle    the Dread Fortress: barbican, gatehouse, bailey, inner ward, keep;
 *   islands   the Rift: islands in the void, a bridge from each to the next.
 *
 * Every shape still runs from the start at the bottom of the map to the
 * finale, so the features, the branches, the relief and the packs are laid
 * over it as on any zone (`sim/layouts.ts` lays the shapes of their own).
 */
export type ZoneShape = 'chain' | 'camp' | 'glades' | 'field' | 'strips' | 'galleries' | 'ring' | 'rooms' | 'courts' | 'spiral' | 'castle' | 'islands'
export const ZONE_SHAPE: Readonly<Record<ZoneId, ZoneShape>> = {
  plains: 'chain',
  hollows: 'camp',
  woods: 'glades',
  outskirts: 'field',
  crags: 'strips',
  mines: 'galleries',
  tundra: 'ring',
  temple: 'rooms',
  citadel: 'courts',
  peak: 'spiral',
  fortress: 'castle',
  rift: 'islands'
}

export const ZONE_BRANCHES: Readonly<Record<ZoneId, ZoneBranches>> = {
  plains: { bypasses: [1, 2], bosses: [1, 1], bossKinds: ['goblinWarchief'], style: 'wide', half: 2 },
  // Two or three goblin warchiefs in the side pockets (one or two, warchief or Brood Mother, until the owner asked for more goblin camps),
  // each a camp the chevrons lead to before the King.
  hollows: { bypasses: [1, 2], bosses: [2, 3], bossKinds: ['goblinWarchief'], style: 'tunnel', half: 1.15 },
  woods: { bypasses: [1, 2], bosses: [1, 2], bossKinds: ['thornfather', 'banditBaron'], style: 'trail', half: 1.5 },
  outskirts: { bypasses: [1, 2], bosses: [1, 2], bossKinds: ['banditBaron'], style: 'wide', half: 1.8 },
  crags: { bypasses: [1, 2], bosses: [1, 2], bossKinds: ['cinderGolem'], style: 'trail', half: 1.4 },
  mines: { bypasses: [2, 2], bosses: [1, 2], bossKinds: ['cinderGolem', 'broodMother'], style: 'tunnel', half: 1.1 },
  tundra: { bypasses: [1, 2], bosses: [1, 2], bossKinds: ['frostHowler'], style: 'wide', half: 1.7 },
  temple: { bypasses: [1, 2], bosses: [1, 2], bossKinds: ['tideSerpent'], style: 'stairs', half: 1.4 },
  citadel: { bypasses: [1, 2], bosses: [1, 2], bossKinds: ['riftKnight'], style: 'stairs', half: 1.4 },
  peak: { bypasses: [1, 1], bosses: [1, 2], bossKinds: ['wyvernMatriarch'], style: 'switchback', half: 1.3 },
  fortress: { bypasses: [1, 2], bosses: [2, 2], bossKinds: ['riftKnight'], style: 'stairs', half: 1.5 },
  rift: { bypasses: [1, 1], bosses: [1, 1], bossKinds: ['riftKnight'], style: 'trail', half: 1.5 }
}

// ─── Towns ───────────────────────────────────────────────────────────────────

export type TownId = 'sunford' | 'oakhaven' | 'ironhold' | 'silverbridge' | 'bastion'

export type NpcRole = 'shop' | 'trainer' | 'quest' | 'healer' | 'alchemist' | 'gambler' | 'talk'

/**
 * Where a townsperson spends the day (roadmap #41, #42):
 *   inside  in their house, at work in a furnished room the hero walks into;
 *   porch   just in front of their house (a smith at the anvil before the forge);
 *   yard    in the fenced yard beside their house (a training ground);
 *   street  out in the square or the street, with no house of their own.
 */
export type NpcPlace = 'inside' | 'porch' | 'yard' | 'street'

/** The kinds of house a town is built from (`gfx/houses.ts` draws each, and a
 *  ruin of each). */
export type HouseKind = 'cottage' | 'townhouse' | 'workshop' | 'tavern' | 'hall' | 'chapel'

/** What a townsperson does with the day (their routine, `sim/townLife.ts`). */
export type TownJob =
  | 'smith' | 'merchant' | 'elder' | 'healer' | 'scholar' | 'knight' | 'rogue' | 'noble' | 'alchemist' | 'tinker'
  | 'geo' | 'captain' | 'fence' | 'boss' | 'guard' | 'squire' | 'villager' | 'farmer' | 'child' | 'drinker' | 'survivor' | 'thug'
  | 'miner' | 'keeper' | 'bard'

/** A town's character: what its houses are made of and how they are dressed. */
export type TownStyle = 'rural' | 'mercantile' | 'mountain'

export interface NpcDef {
  id: string
  role: NpcRole
  /** Rig look (see `gfx/rigs/humanoid.ts`). */
  look: string
  /**
   * Where they are, in the town's own 0..1 square: the door of their house
   * (inside, porch, yard), or the spot they keep to (street). People who share
   * a spot never stand in the same world state, and share a house.
   */
  at: [number, number]
  /** Where they spend the day (default: in the street). */
  place?: NpcPlace
  /** The house built for them (default: by role and place). */
  house?: HouseKind
  /** Their routine (default: by look and role). */
  job?: TownJob
  /** Trainers: the class they teach. */
  cls?: ClassId
  /** A trainer of several classes (the Mysterious Wanderer, afterplay §10): those whose trial is passed. */
  classes?: readonly PrestigeId[]
  /** Shops: what they stock (`only`: exactly these pieces, and no rare shelf: Weapony Landfill, #256). */
  stock?: { slots: ItemSlot[]; tiers: number[]; only?: readonly string[] }
  /** Shops: a share off every price (0.4: forty percent), shown struck through on the shelf. */
  discount?: number
  /** Quest givers: the quest id. */
  quest?: string
  /** Gamblers (roadmap #91, #92): the game at their table. */
  game?: 'memory' | 'items' | 'cups' | 'whack' | 'ring' | 'arm'
  /** A secret trader or master (roadmap #86): no sign, no shop or lessons
   *  until this world flag is set (their errand handed in); a townsperson to
   *  talk to till then. */
  secret?: string
  /** Shown only while every flag in `needs` is set and none in `not`. */
  needs?: string[]
  not?: string[]
}

/** A townsperson with no part to play in the story: they make a town feel lived in. */
export interface TownFolkDef {
  id: string
  look: string
  job: TownJob
  /** Where they spend the day, in the town's 0..1 square. */
  at: [number, number]
  /** Kept on a weak device (the others are left out first). */
  lite?: boolean
  needs?: string[]
  not?: string[]
  /** Spends the day in the town's taproom (the keeper, the bard, a patron);
   *  out in the street, at `at`, when the town has no taproom to walk into. */
  inn?: boolean
}

/** A house that is nobody's in particular: a landmark of the town (its tavern). */
export interface TownHouseDef {
  kind: HouseKind
  /** Its door, in the town's 0..1 square. */
  at: [number, number]
  /** Its room is walked into: a tavern's taproom (needs a house four cells deep). */
  inside?: boolean
}

export interface TownDef {
  id: TownId
  /** The theme: a ruined town draws (and sounds) different. */
  theme: ThemeId
  style: TownStyle
  /** The world flag that leaves the town a ruin (its houses burnt, its people few). */
  fallen?: string
  /** Its width in cells (38: a village; the big town is wider, roadmap #86). */
  width?: number
  /** Where the town stands (#103): on a bridge over a river (a long deck with a
   *  row of houses each side of it), or inside a wall round its market. */
  site?: 'bridge' | 'walled'
  npcs: NpcDef[]
  houses: TownHouseDef[]
  folk: TownFolkDef[]
}

/**
 * World-state flags that change who is where (GDD §3.2). Written by quest
 * choices (`data/quests.ts`):
 *   oakhavenSaved / oakhavenFallen — the Siege's two ends;
 *   goblinPact — the Goblin King was spared and trades;
 *   coreOrder / coreCircle / coreSold — the Ironhold core's three fates;
 *   oracleFreed / oracleSlain; dragonPact / dragonSlain.
 */
export const TOWNS: Readonly<Record<TownId, TownDef>> = {
  // Rural and warm: thatch and timber, gardens, a tavern at the head of the square.
  sunford: {
    id: 'sunford', theme: 'town', style: 'rural', width: 35,
    npcs: [
      // Freed from the cages (#100): the disciple from the temple. (#167: the first town keeps only its
      // teachers, one smith and the elder; the peddler, the gamblers, the healer and the goblin trader live in Oakhaven.)
      { id: 'lightDisciple', role: 'trainer', look: 'lightDisciple', at: [0.86, 0.62], place: 'street', job: 'healer', cls: 'lightbringer', needs: ['freedLightDisciple'] },
      { id: 'sunfordSmith', role: 'shop', look: 'smith', at: [0.2, 0.48], place: 'porch', house: 'workshop', job: 'smith', stock: { slots: ['main', 'off', 'head', 'body', 'hands', 'feet'], tiers: [1] } },
      // The knight drills in his yard; the pyromancer keeps to her books.
      // Sold to the Syndicate on the first level (#286, `sim/chiefDeal.ts`): the four from the cage never teach in Sunford again (their
      // classes are taught in Silverbridge too).
      { id: 'trainerAegis', role: 'trainer', look: 'trainerAegis', at: [0.2, 0.15], place: 'yard', house: 'hall', cls: 'aegis', not: ['teachersSold'] },
      { id: 'trainerPyro', role: 'trainer', look: 'trainerPyro', at: [0.8, 0.15], place: 'inside', house: 'hall', cls: 'pyro', not: ['teachersSold'] },
      // Two more teachers for the first town (#106): a different main attribute
      // each (Strength, Intelligence, Dexterity, Strength + Intelligence).
      { id: 'sfShadow', role: 'trainer', look: 'sfShadow', at: [0.66, 0.48], place: 'inside', house: 'townhouse', cls: 'shadow' },
      { id: 'sfGeo', role: 'trainer', look: 'sfGeo', at: [0.3, 0.82], place: 'yard', house: 'cottage', cls: 'geo' },
      // Two of Silverbridge's masters keep a second school here (#121), so a
      // first build can lean on spirits or on bare hands: the same people,
      // their own words and voices (one id, one conversation, met once).
      { id: 'sbMasterSoulwarden', role: 'trainer', look: 'sbMasterSoulwarden', at: [0.5, 0.82], place: 'inside', house: 'hall', job: 'scholar', cls: 'soulwarden', not: ['teachersSold'] },
      // The teachers sold to the Syndicate: its blood doctor has her hall (#313); she teaches on in Silverbridge.
      { id: 'trainerBlood', role: 'trainer', look: 'trainerBlood', at: [0.5, 0.82], place: 'inside', house: 'hall', job: 'scholar', cls: 'blood', needs: ['teachersSold'] },
      // And the beast caller (owner, 2026-12-12): he is the one freed from the first level's cage, so he is found here too, out on the
      // street by the Soul Warden's hall (she keeps her house; nobody's place changed for him). Opening that cage finds his
      // class (`sim/camp.ts` CAMP_CAGE_FLAGS); a hero who left him in it has his test to pass first, as in Silverbridge.
      { id: 'sbMasterBeastcaller', role: 'trainer', look: 'sbMasterBeastcaller', at: [0.62, 0.66], place: 'street', job: 'farmer', cls: 'beastcaller', secret: 'foundBeastcaller', not: ['teachersSold'] },
      { id: 'sbMasterIronmonk', role: 'trainer', look: 'sbMasterIronmonk', at: [0.8, 0.82], place: 'inside', house: 'hall', job: 'knight', cls: 'ironmonk', not: ['teachersSold'] },
      { id: 'elderMara', role: 'quest', look: 'elder', at: [0.42, 0.36], place: 'street', job: 'elder', quest: 'goblinKing' }
    ],
    houses: [{ kind: 'tavern', at: [0.5, 0.15], inside: true }],
    folk: [
      // The taproom: the keeper behind the bar, patrons at the tables, a bard by the hearth.
      { id: 'innkeeper', look: 'villager', job: 'keeper', at: [0.5, 0.15], inn: true, lite: true },
      { id: 'patronA', look: 'farmer', job: 'drinker', at: [0.5, 0.15], inn: true, lite: true },
      { id: 'patronB', look: 'villagerF', job: 'drinker', at: [0.5, 0.15], inn: true },
      { id: 'patronC', look: 'squire', job: 'drinker', at: [0.5, 0.15], inn: true },
      { id: 'bard', look: 'peddler', job: 'bard', at: [0.5, 0.15], inn: true }
    ]
  },
  // Bigger and mercantile: two storeys, shop fronts, a fountain, the watch.
  oakhaven: {
    id: 'oakhaven', theme: 'town', style: 'mercantile', fallen: 'oakhavenFallen', site: 'walled',
    npcs: [
      // Freed from the cages (#100): the farmers from the woods, the disciple from the crags.
      { id: 'freedFarmers', role: 'talk', look: 'freedFarmers', at: [0.4, 0.86], place: 'street', job: 'farmer', needs: ['freedFarmers'] },
      { id: 'windDisciple', role: 'trainer', look: 'windDisciple', at: [0.62, 0.86], place: 'street', job: 'villager', cls: 'windrunner', needs: ['freedWindDisciple'] },
      { id: 'captainHale', role: 'quest', look: 'captain', at: [0.82, 0.15], place: 'yard', house: 'hall', job: 'captain', quest: 'siege', not: ['oakhavenFallen'] },
      // Defended: a prosperous trade hub with high-tier armourers.
      { id: 'oakArmorer', role: 'shop', look: 'oakArmorer', at: [0.12, 0.48], place: 'porch', house: 'workshop', job: 'smith', stock: { slots: ['head', 'body', 'hands', 'feet', 'off'], tiers: [2, 3] }, not: ['oakhavenFallen', 'oakhavenSaved'] },
      { id: 'oakMasterArmorer', role: 'shop', look: 'oakArmorer', at: [0.12, 0.48], place: 'porch', house: 'workshop', job: 'smith', stock: { slots: ['head', 'body', 'hands', 'feet', 'off'], tiers: [2, 3, 4, 5] }, needs: ['oakhavenSaved'] },
      { id: 'oakWeapons', role: 'shop', look: 'oakWeapons', at: [0.3, 0.48], place: 'inside', house: 'townhouse', job: 'merchant', stock: { slots: ['main'], tiers: [2, 3] }, not: ['oakhavenFallen'] },
      { id: 'trainerShadow', role: 'trainer', look: 'trainerShadow', at: [0.86, 0.48], place: 'inside', house: 'townhouse', cls: 'shadow' },
      { id: 'trainerSovereign', role: 'trainer', look: 'trainerSovereign', at: [0.5, 0.15], place: 'inside', house: 'hall', cls: 'sovereign', not: ['oakhavenFallen'] },
      // The item battle (#92): he plays on whatever becomes of the town.
      { id: 'oakGambler', role: 'gambler', look: 'oakGambler', at: [0.34, 0.74], place: 'street', job: 'merchant', game: 'items' },
      { id: 'oakHealer', role: 'healer', look: 'oakHealer', at: [0.18, 0.15], place: 'inside', house: 'chapel', not: ['oakhavenFallen'] },
      // Betrayed: a ruin with a black market, and the alchemist it shelters in
      // what was the healer's chapel.
      // Sunford's other townsfolk (#167): the first town keeps only its teachers, so its peddlers, its
      // gamblers, Sister Lune (who brews) and the goblin trader trade here.
      { id: 'sunfordPeddler', role: 'shop', look: 'peddler', at: [0.6, 0.8], place: 'street', job: 'merchant', stock: { slots: ['trinket'], tiers: [1, 2] } },
      { id: 'freedPeddler', role: 'shop', look: 'freedPeddler', at: [0.7, 0.8], place: 'street', job: 'merchant', stock: { slots: ['trinket', 'hands', 'feet'], tiers: [1, 2] }, needs: ['freedPeddler'] },
      { id: 'sunfordGambler', role: 'gambler', look: 'sunfordGambler', at: [0.88, 0.8], place: 'street', job: 'merchant', game: 'items' },
      { id: 'sunfordCups', role: 'gambler', look: 'sunfordCups', at: [0.2, 0.86], place: 'street', job: 'merchant', game: 'cups' },
      { id: 'sunfordHealer', role: 'healer', look: 'healer', at: [0.68, 0.48], place: 'inside', house: 'townhouse' },
      { id: 'goblinTrader', role: 'shop', look: 'goblinTrader', at: [0.5, 0.34], place: 'street', job: 'merchant', stock: { slots: ['trinket', 'off'], tiers: [2, 3] }, needs: ['goblinPact'] },
      { id: 'blackMarket', role: 'shop', look: 'fence', at: [0.36, 0.4], place: 'street', job: 'fence', stock: { slots: ['main', 'trinket'], tiers: [2, 3, 4] }, needs: ['oakhavenFallen'] },
      { id: 'trainerBlood', role: 'trainer', look: 'trainerBlood', at: [0.18, 0.15], place: 'inside', house: 'chapel', cls: 'blood', needs: ['oakhavenFallen'] },
      { id: 'syndicateBoss', role: 'talk', look: 'syndicateBoss', at: [0.6, 0.42], place: 'street', job: 'boss', needs: ['oakhavenFallen'] }
    ],
    houses: [{ kind: 'tavern', at: [0.78, 0.76], inside: true }],
    folk: [
      // The taproom. After the fall the keeper stays, with two who have nowhere else to go.
      { id: 'innkeeper', look: 'villager', job: 'keeper', at: [0.78, 0.76], inn: true, lite: true },
      { id: 'patronA', look: 'villager', job: 'drinker', at: [0.78, 0.76], inn: true, lite: true, not: ['oakhavenFallen'] },
      { id: 'patronB', look: 'merchantF', job: 'drinker', at: [0.78, 0.76], inn: true, not: ['oakhavenFallen'] },
      { id: 'patronC', look: 'townGuard', job: 'drinker', at: [0.78, 0.76], inn: true, not: ['oakhavenFallen'] },
      { id: 'bard', look: 'peddler', job: 'bard', at: [0.78, 0.76], inn: true, not: ['oakhavenFallen'] },
      { id: 'patronD', look: 'survivor', job: 'drinker', at: [0.78, 0.76], inn: true, lite: true, needs: ['oakhavenFallen'] },
      { id: 'patronE', look: 'villagerF', job: 'drinker', at: [0.78, 0.76], inn: true, needs: ['oakhavenFallen'] },
      { id: 'guardA', look: 'townGuard', job: 'squire', at: [0.88, 0.15], not: ['oakhavenFallen'] },
      { id: 'guardB', look: 'townGuard', job: 'guard', at: [0.5, 0.58], lite: true, not: ['oakhavenFallen'] },
      { id: 'merchantF', look: 'merchantF', job: 'villager', at: [0.42, 0.5], lite: true, not: ['oakhavenFallen'] },
      { id: 'drinker', look: 'villager', job: 'drinker', at: [0.72, 0.86], not: ['oakhavenFallen'] },
      { id: 'farmer', look: 'farmer', job: 'farmer', at: [0.9, 0.86], not: ['oakhavenFallen'] },
      { id: 'kidA', look: 'child', job: 'child', at: [0.44, 0.64], not: ['oakhavenFallen'] },
      { id: 'kidB', look: 'childF', job: 'child', at: [0.56, 0.64], not: ['oakhavenFallen'] },
      // What is left of the town huddles round a fire; the Syndicate's men watch.
      { id: 'survivorA', look: 'survivor', job: 'survivor', at: [0.54, 0.46], lite: true, needs: ['oakhavenFallen'] },
      { id: 'survivorB', look: 'villagerF', job: 'survivor', at: [0.66, 0.46], needs: ['oakhavenFallen'] },
      { id: 'thugA', look: 'syndicate', job: 'thug', at: [0.3, 0.52], lite: true, needs: ['oakhavenFallen'] },
      { id: 'thugB', look: 'syndicate', job: 'thug', at: [0.7, 0.28], needs: ['oakhavenFallen'] }
    ]
  },
  // Mountain stone and slate: forges everywhere, and dwarves at work in them.
  ironhold: {
    id: 'ironhold', theme: 'town', style: 'mountain',
    npcs: [
      // Freed from the tundra's cage (#100): a disciple of the frost.
      { id: 'frostDisciple', role: 'trainer', look: 'frostDisciple', at: [0.5, 0.62], place: 'street', job: 'knight', cls: 'frostwarden', needs: ['freedFrostDisciple'] },
      { id: 'forgemaster', role: 'quest', look: 'dwarf', at: [0.5, 0.15], place: 'porch', house: 'workshop', job: 'smith', quest: 'core' },
      { id: 'ironWeapons', role: 'shop', look: 'ironWeapons', at: [0.28, 0.48], place: 'porch', house: 'workshop', job: 'smith', stock: { slots: ['main', 'off'], tiers: [3, 4] }, not: ['coreCircle'] },
      // The Circle's study of the core arms the town with aether-works.
      { id: 'ironAetherWorks', role: 'shop', look: 'tinker', at: [0.28, 0.48], place: 'porch', house: 'workshop', job: 'tinker', stock: { slots: ['main', 'off'], tiers: [3, 4, 5] }, needs: ['coreCircle'] },
      { id: 'ironArmor', role: 'shop', look: 'ironArmor', at: [0.78, 0.48], place: 'porch', house: 'workshop', job: 'smith', stock: { slots: ['head', 'body', 'hands', 'feet', 'trinket'], tiers: [3, 4] }, not: ['coreOrder'] },
      // The Order's thanks: its own armourers move in.
      { id: 'ironOrderArmor', role: 'shop', look: 'ironOrderArmor', at: [0.78, 0.48], place: 'porch', house: 'workshop', job: 'smith', stock: { slots: ['head', 'body', 'hands', 'feet', 'trinket'], tiers: [3, 4, 5] }, needs: ['coreOrder'] },
      { id: 'trainerGeo', role: 'trainer', look: 'trainerGeo', at: [0.18, 0.15], place: 'yard', house: 'hall', cls: 'geo' },
      { id: 'trainerAether', role: 'trainer', look: 'trainerAether', at: [0.82, 0.15], place: 'inside', house: 'hall', cls: 'aether' },
      { id: 'ironHealer', role: 'healer', look: 'ironHealer', at: [0.08, 0.48], place: 'inside', house: 'chapel' },
      // Oakhaven's exiled lord teaches from here once his town has fallen.
      { id: 'exiledSovereign', role: 'trainer', look: 'trainerSovereign', at: [0.8, 0.76], place: 'porch', house: 'townhouse', cls: 'sovereign', needs: ['oakhavenFallen'] }
    ],
    houses: [{ kind: 'tavern', at: [0.22, 0.76] }],
    folk: [
      { id: 'guardA', look: 'dwarfGuard', job: 'squire', at: [0.26, 0.15] },
      { id: 'guardB', look: 'dwarfGuard', job: 'squire', at: [0.14, 0.15], lite: true },
      { id: 'minerA', look: 'miner', job: 'miner', at: [0.38, 0.86], lite: true },
      { id: 'minerB', look: 'miner', job: 'drinker', at: [0.2, 0.86] },
      { id: 'kidA', look: 'child', job: 'child', at: [0.56, 0.62] }
    ]
  },
  // The big river town on the old stone bridge (roadmap #86): a master of every
  // class teaches here, so pupils come from all over, and the river's trade
  // fills the street. The two masters of the hidden classes come once the hero
  // has met the class's own teacher out in the world (`foundFlag`).
  silverbridge: {
    id: 'silverbridge', theme: 'town', style: 'mercantile', width: 70, site: 'bridge',
    npcs: [
      // Freed from the Hollows' cage (#100): a herbalist with a favour to ask.
      { id: 'freedHerbalist', role: 'talk', look: 'freedHerbalist', at: [0.5, 0.62], place: 'street', job: 'alchemist', needs: ['freedHerbalist'] },
      // The masters' halls along the north street, one beside the other.
      { id: 'sbMasterAegis', role: 'trainer', look: 'sbMasterAegis', at: [0.063, 0.15], place: 'inside', house: 'hall', job: 'knight', cls: 'aegis' },
      { id: 'sbMasterPyro', role: 'trainer', look: 'sbMasterPyro', at: [0.19, 0.15], place: 'inside', house: 'hall', job: 'scholar', cls: 'pyro' },
      { id: 'sbMasterShadow', role: 'trainer', look: 'sbMasterShadow', at: [0.317, 0.15], place: 'inside', house: 'hall', job: 'rogue', cls: 'shadow' },
      { id: 'sbMasterSovereign', role: 'trainer', look: 'sbMasterSovereign', at: [0.444, 0.15], place: 'inside', house: 'hall', job: 'noble', cls: 'sovereign' },
      { id: 'sbMasterGeo', role: 'trainer', look: 'sbMasterGeo', at: [0.571, 0.15], place: 'inside', house: 'hall', job: 'geo', cls: 'geo' },
      { id: 'sbMasterAether', role: 'trainer', look: 'sbMasterAether', at: [0.698, 0.15], place: 'inside', house: 'hall', job: 'tinker', cls: 'aether' },
      { id: 'sbMasterChrono', role: 'trainer', look: 'sbMasterChrono', at: [0.825, 0.15], place: 'inside', house: 'hall', job: 'scholar', cls: 'chrono', needs: ['foundChrono'] },
      { id: 'sbMasterBlood', role: 'trainer', look: 'sbMasterBlood', at: [0.952, 0.15], place: 'inside', house: 'hall', job: 'alchemist', cls: 'blood', needs: ['foundBlood'] },
      // Shops and the chapel either side of the square.
      { id: 'sbHealer', role: 'healer', look: 'sbHealer', at: [0.1, 0.48], place: 'inside', house: 'chapel' },
      { id: 'sbArmorer', role: 'shop', look: 'sbArmorer', at: [0.3, 0.48], place: 'porch', house: 'workshop', job: 'smith', stock: { slots: ['head', 'body', 'hands', 'feet', 'off'], tiers: [2, 3, 4] } },
      // The secret masters (#86): faces in the street until their test is done.
      { id: 'sbMasterWindrunner', role: 'trainer', look: 'sbMasterWindrunner', at: [0.06, 0.62], place: 'street', job: 'villager', cls: 'windrunner', secret: 'foundWindrunner' },
      { id: 'sbMasterFrostwarden', role: 'trainer', look: 'sbMasterFrostwarden', at: [0.8, 0.66], place: 'street', job: 'knight', cls: 'frostwarden', secret: 'foundFrostwarden' },
      { id: 'sbMasterLightbringer', role: 'trainer', look: 'sbMasterLightbringer', at: [0.96, 0.62], place: 'street', job: 'healer', cls: 'lightbringer', secret: 'foundLightbringer' },
      { id: 'sbMasterBeastcaller', role: 'trainer', look: 'sbMasterBeastcaller', at: [0.44, 0.86], place: 'street', job: 'farmer', cls: 'beastcaller', secret: 'foundBeastcaller' },
      // The masters of #95's classes, in halls along the south street.
      { id: 'sbMasterElementalist', role: 'trainer', look: 'sbMasterElementalist', at: [0.06, 0.76], place: 'inside', house: 'hall', job: 'scholar', cls: 'elementalist' },
      { id: 'sbMasterSoulwarden', role: 'trainer', look: 'sbMasterSoulwarden', at: [0.42, 0.76], place: 'inside', house: 'hall', job: 'scholar', cls: 'soulwarden' },
      { id: 'sbMasterIronmonk', role: 'trainer', look: 'sbMasterIronmonk', at: [0.8, 0.76], place: 'inside', house: 'hall', job: 'knight', cls: 'ironmonk' },
      { id: 'sbMasterBard', role: 'trainer', look: 'sbMasterBard', at: [0.95, 0.76], place: 'inside', house: 'hall', job: 'bard', cls: 'bard' },
      // The memory stand (#91): cards on a cloth, an hourglass, a showman.
      { id: 'sbGambler', role: 'gambler', look: 'sbGambler', at: [0.28, 0.36], place: 'street', job: 'merchant', game: 'memory' },
      // The secret traders (#86, D108): no sign over them until their favour is done.
      { id: 'sbCollector', role: 'shop', look: 'sbCollector', at: [0.62, 0.76], place: 'inside', house: 'townhouse', job: 'merchant', secret: 'collectorOpen', stock: { slots: ['main', 'off', 'trinket'], tiers: [3, 4] } },
      { id: 'sbFence', role: 'shop', look: 'sbFence', at: [0.92, 0.84], place: 'street', job: 'fence', secret: 'mirelaOpen', stock: { slots: ['head', 'body', 'hands', 'feet'], tiers: [3, 4] } },
      // The alchemist (#87): brews the herbs the hero picks into elixirs.
      { id: 'sbAlchemist', role: 'alchemist', look: 'sbAlchemist', at: [0.9, 0.48], place: 'inside', house: 'townhouse', job: 'alchemist' },
      { id: 'sbWeapons', role: 'shop', look: 'sbWeapons', at: [0.75, 0.48], place: 'inside', house: 'townhouse', job: 'merchant', stock: { slots: ['main', 'off'], tiers: [2, 3, 4] } },
      { id: 'sbJeweler', role: 'shop', look: 'sbJeweler', at: [0.62, 0.38], place: 'street', job: 'merchant', stock: { slots: ['trinket'], tiers: [2, 3, 4] } },
      { id: 'mayorBrenna', role: 'talk', look: 'mayorBrenna', at: [0.42, 0.38], place: 'street', job: 'elder' }
    ],
    houses: [{ kind: 'tavern', at: [0.22, 0.76], inside: true }],
    folk: [
      { id: 'innkeeper', look: 'villager', job: 'keeper', at: [0.22, 0.76], inn: true, lite: true },
      { id: 'patronA', look: 'merchantF', job: 'drinker', at: [0.22, 0.76], inn: true, lite: true },
      { id: 'patronB', look: 'squire', job: 'drinker', at: [0.22, 0.76], inn: true },
      { id: 'patronC', look: 'villager', job: 'drinker', at: [0.22, 0.76], inn: true },
      { id: 'bard', look: 'peddler', job: 'bard', at: [0.22, 0.76], inn: true },
      // Pupils between their lessons, the watch, the market crowd.
      { id: 'pupilA', look: 'squire', job: 'squire', at: [0.13, 0.15], lite: true },
      { id: 'pupilB', look: 'villagerF', job: 'villager', at: [0.5, 0.26] },
      { id: 'pupilC', look: 'squire', job: 'squire', at: [0.76, 0.15] },
      { id: 'guardA', look: 'townGuard', job: 'guard', at: [0.5, 0.6], lite: true },
      { id: 'guardB', look: 'townGuard', job: 'guard', at: [0.9, 0.62] },
      { id: 'merchantF', look: 'merchantF', job: 'villager', at: [0.56, 0.5], lite: true },
      { id: 'peddlerA', look: 'peddler', job: 'merchant', at: [0.36, 0.56] },
      { id: 'drinker', look: 'villager', job: 'drinker', at: [0.3, 0.86] },
      { id: 'washer', look: 'villagerF', job: 'villager', at: [0.72, 0.86], lite: true },
      { id: 'kidA', look: 'child', job: 'child', at: [0.46, 0.64] },
      { id: 'kidB', look: 'childF', job: 'child', at: [0.54, 0.64] }
    ]
  },
  // The afterplay's fort (docs/gdd-afterplay.md §7): Bastion Crossing, an old
  // border fort on the Outskirts–Crags road, the last place with stone walls.
  // Oakhaven's wall kit; the east gate is the way to the map, the south road
  // the siege gate. Five quarters: the gate yard (the captain), the teachers'
  // ring (Sunford's teachers, each once rescued), the market row, the fair
  // corner, the infirmary and the inn. Somebody not yet rescued is not built.
  // The rescued keep their own ids (one person, one conversation, as the
  // masters who teach in two towns): their stock here is the fort's.
  bastion: {
    id: 'bastion', theme: 'town', style: 'mountain', site: 'walled', width: 60,
    npcs: [
      // The gate yard: Captain Hale, or Elder Mara in his stead when Oakhaven fell.
      { id: 'fortHale', role: 'talk', look: 'captain', at: [0.86, 0.15], place: 'yard', house: 'hall', job: 'captain', not: ['oakhavenFallen'] },
      { id: 'fortMara', role: 'talk', look: 'elder', at: [0.42, 0.36], place: 'street', job: 'elder' },
      { id: 'scoutWren', role: 'talk', look: 'scoutWren', at: [0.58, 0.36], place: 'street', job: 'guard' },
      // The teachers' ring.
      { id: 'trainerAegis', role: 'trainer', look: 'trainerAegis', at: [0.16, 0.15], place: 'yard', house: 'hall', cls: 'aegis', needs: ['rescuedAegis'] },
      { id: 'trainerPyro', role: 'trainer', look: 'trainerPyro', at: [0.5, 0.15], place: 'inside', house: 'hall', cls: 'pyro', needs: ['rescuedPyro'] },
      { id: 'sfShadow', role: 'trainer', look: 'sfShadow', at: [0.86, 0.48], place: 'inside', house: 'townhouse', cls: 'shadow', needs: ['rescuedShadow'] },
      { id: 'sfGeo', role: 'trainer', look: 'sfGeo', at: [0.3, 0.82], place: 'yard', house: 'cottage', cls: 'geo', needs: ['rescuedGeo'] },
      // The market row: Sunford's smith and peddler, stocked for the afterplay.
      { id: 'sunfordSmith', role: 'shop', look: 'smith', at: [0.12, 0.48], place: 'porch', house: 'workshop', job: 'smith', stock: { slots: ['main', 'off', 'head', 'body', 'hands', 'feet'], tiers: [4, 5] }, needs: ['rescuedTraders'] },
      { id: 'sunfordPeddler', role: 'shop', look: 'peddler', at: [0.34, 0.62], place: 'street', job: 'merchant', stock: { slots: ['trinket'], tiers: [4, 5] }, needs: ['rescuedTraders'] },
      // Oakhaven fallen: the Syndicate's fence trades from a cart by the gate.
      { id: 'blackMarket', role: 'shop', look: 'fence', at: [0.64, 0.4], place: 'street', job: 'fence', stock: { slots: ['main', 'trinket'], tiers: [3, 4, 5] }, needs: ['oakhavenFallen'] },
      // The fair corner.
      { id: 'sunfordGambler', role: 'gambler', look: 'sunfordGambler', at: [0.7, 0.62], place: 'street', job: 'merchant', game: 'items', needs: ['rescuedGamblers'] },
      { id: 'sunfordCups', role: 'gambler', look: 'sunfordCups', at: [0.8, 0.84], place: 'street', job: 'merchant', game: 'cups', needs: ['rescuedGamblers'] },
      // The fair games (§9): Pip's barrels, Old Bess's wooden hydra, the Forgemaster's apprentice at his table.
      { id: 'fairPip', role: 'gambler', look: 'fairPip', at: [0.92, 0.62], place: 'street', job: 'merchant', game: 'whack', needs: ['rescuedGamblers'] },
      { id: 'fairBess', role: 'gambler', look: 'fairBess', at: [0.62, 0.84], place: 'street', job: 'merchant', game: 'ring', needs: ['rescuedGamblers'] },
      { id: 'fairHob', role: 'gambler', look: 'fairHob', at: [0.94, 0.84], place: 'street', job: 'smith', game: 'arm', needs: ['rescuedGamblers'] },
      // The infirmary, and the herbalist the Wildwood gave back (B4).
      { id: 'sunfordHealer', role: 'healer', look: 'healer', at: [0.66, 0.15], place: 'inside', house: 'chapel', needs: ['rescuedHealer'] },
      { id: 'freedHerbalist', role: 'talk', look: 'freedHerbalist', at: [0.5, 0.62], place: 'street', job: 'alchemist', needs: ['rescuedHerbalist'] },
      // The Mysterious Wanderer (§10): by the inn's wall once a prestige trial is passed (`data/prestige.ts`, the derived `wandererCame`).
      { id: 'mysteriousWanderer', role: 'trainer', look: 'mysteriousWanderer', at: [0.08, 0.66], place: 'street', job: 'villager', cls: 'demonhunter', classes: ['demonhunter', 'dragoon', 'hexsmith', 'tidecaller'], needs: ['wandererCame'] }
    ],
    houses: [{ kind: 'tavern', at: [0.2, 0.76], inside: true }],
    folk: [
      { id: 'innkeeper', look: 'villager', job: 'keeper', at: [0.2, 0.76], inn: true, lite: true },
      { id: 'patronA', look: 'survivor', job: 'drinker', at: [0.2, 0.76], inn: true, lite: true },
      { id: 'patronB', look: 'townGuard', job: 'drinker', at: [0.2, 0.76], inn: true },
      { id: 'guardA', look: 'townGuard', job: 'squire', at: [0.94, 0.15], lite: true },
      { id: 'guardB', look: 'townGuard', job: 'guard', at: [0.5, 0.58] },
      { id: 'survivorA', look: 'survivor', job: 'survivor', at: [0.54, 0.46], lite: true },
      { id: 'survivorB', look: 'villagerF', job: 'survivor', at: [0.66, 0.46] },
      { id: 'kidA', look: 'child', job: 'child', at: [0.44, 0.64] }
    ]
  }
}

// ─── The map ─────────────────────────────────────────────────────────────────

export type NodeId = ZoneId | TownId | 'arena'

export interface MapNode {
  id: NodeId
  kind: 'zone' | 'town' | 'arena'
  /** Position on the parchment, 0..1 (x right, y down). */
  at: [number, number]
  links: NodeId[]
  /** Needs these flags as well as a cleared neighbour. */
  needs?: string[]
  /** A hidden trainer found here once the zone is cleared, unless a flag moved them. */
  trainer?: { cls: ClassId; npc: string; needs?: string[]; not?: string[] }
  /** The major quest resolved by this zone's finale. */
  quest?: string
}

export const MAP: readonly MapNode[] = [
  { id: 'sunford', kind: 'town', at: [0.125, 0.735], links: ['plains', 'arena'] },
  { id: 'plains', kind: 'zone', at: [0.265, 0.625], links: ['sunford', 'hollows', 'woods'] },
  { id: 'hollows', kind: 'zone', at: [0.125, 0.455], links: ['plains', 'arena'], quest: 'goblinKing' },
  { id: 'arena', kind: 'arena', at: [0.315, 0.835], links: ['sunford', 'hollows'], needs: ['arenaOpen'] },
  { id: 'woods', kind: 'zone', at: [0.415, 0.525], links: ['plains', 'outskirts', 'crags', 'silverbridge'] },
  // The big town, over the river west of the woods (roadmap #86).
  { id: 'silverbridge', kind: 'town', at: [0.25, 0.3467], links: ['woods'] },
  { id: 'outskirts', kind: 'zone', at: [0.555, 0.67], links: ['woods', 'oakhaven', 'bastion'], quest: 'siege' },
  { id: 'oakhaven', kind: 'town', at: [0.695, 0.795], links: ['outskirts'] },
  // The afterplay's fort, on the road between the Outskirts and the Crags: on
  // the map once Scout Wren has told of it (B1).
  { id: 'bastion', kind: 'town', at: [0.6, 0.5], links: ['outskirts', 'crags'], needs: ['brk1'] },
  { id: 'crags', kind: 'zone', at: [0.5, 0.345], links: ['woods', 'mines', 'tundra', 'bastion'] },
  { id: 'mines', kind: 'zone', at: [0.345, 0.25], links: ['crags', 'ironhold'], quest: 'core' },
  { id: 'ironhold', kind: 'town', at: [0.2, 0.175], links: ['mines'] },
  { id: 'tundra', kind: 'zone', at: [0.66, 0.29], links: ['crags', 'temple', 'citadel'] },
  {
    id: 'temple', kind: 'zone', at: [0.815, 0.52], links: ['tundra', 'citadel'], quest: 'oracle',
    trainer: { cls: 'chrono', npc: 'trainerChrono', not: ['oracleSlain'] }
  },
  {
    id: 'citadel', kind: 'zone', at: [0.8, 0.235], links: ['tundra', 'temple', 'peak', 'fortress'],
    // The alchemist the Syndicate would have sheltered hides here instead —
    // and the oracle's keeper of hours, should the oracle have been slain.
    trainer: { cls: 'blood', npc: 'trainerBlood', not: ['oakhavenFallen', 'teachersSold'] }
  },
  { id: 'peak', kind: 'zone', at: [0.6, 0.112], links: ['citadel', 'fortress'], quest: 'dragon' },
  { id: 'fortress', kind: 'zone', at: [0.905, 0.12], links: ['citadel', 'peak', 'rift'], quest: 'throne' },
  { id: 'rift', kind: 'zone', at: [0.925, 0.37], links: ['fortress'], needs: ['throneDone'] }
]

export const NODE_BY_ID: Readonly<Record<string, MapNode>> = Object.fromEntries(MAP.map(n => [n.id, n]))

/** A second hidden trainer: with the oracle slain, the Chrono-Weaver's last
 *  pupil is found in the Citadel instead of the temple. */
export const FALLBACK_TRAINERS: ReadonlyArray<{ node: NodeId; cls: ClassId; npc: string; needs: string[] }> = [
  { node: 'peak', cls: 'chrono', npc: 'trainerChrono', needs: ['oracleSlain'] }
]

/** The hidden trainer a cleared node holds for this world state, if any. */
export const hiddenTrainerOf = (node: NodeId, cleared: ReadonlySet<string>, flags: ReadonlySet<string>): { cls: ClassId; npc: string } | null => {
  if (!cleared.has(node)) return null
  const t = NODE_BY_ID[node]?.trainer
  if (t && (!t.needs || t.needs.every(f => flags.has(f))) && (!t.not || !t.not.some(f => flags.has(f)))) return { cls: t.cls, npc: t.npc }
  const fb = FALLBACK_TRAINERS.find(f => f.node === node && f.needs.every(x => flags.has(x)))
  return fb ? { cls: fb.cls, npc: fb.npc } : null
}

/** The flag a hidden class's teacher leaves once met: its master then teaches
 *  in Silverbridge too (`foundChrono`, `foundBlood`). */
export const foundFlag = (cls: ClassId): string => 'found' + cls[0]!.toUpperCase() + cls.slice(1)

/** A town's people as the world's flags leave them. */
export const townNpcs = (town: TownId, flags: ReadonlySet<string>): NpcDef[] =>
  // An overrun town (the afterplay) has nobody left to trade with.
  flags.has(overrunFlag(town)) ? [] : TOWNS[town].npcs.filter(n => (!n.needs || n.needs.every(f => flags.has(f))) && !(n.not && n.not.some(f => flags.has(f))))

/** Is a node open, given the cleared nodes and the world flags? */
export const nodeOpen = (id: NodeId, cleared: ReadonlySet<string>, flags: ReadonlySet<string>): boolean => {
  const n = NODE_BY_ID[id]
  if (!n) return false
  if (n.needs && !n.needs.every(f => flags.has(f))) return false
  if (id === 'sunford' || id === 'plains') return true
  return n.links.some(l => cleared.has(l))
}

/**
 * May the hero walk to and enter a place at all (roadmap #72)? Only the story
 * locks hold (the colosseum opens with the Goblin King, the rift after the
 * throne): a place beyond the cleared road is under fog until walked into,
 * and too strong for a young hero, but it is his to try.
 */
export const nodeReachable = (id: NodeId, flags: ReadonlySet<string>): boolean => {
  const n = NODE_BY_ID[id]
  return !!n && (!n.needs || n.needs.every(f => flags.has(f)))
}

/**
 * How a zone's levels sit against the hero's (the map badge, roadmap #72):
 * below him, his match, a little above, well above (7+), or deadly (10+).
 */
export type LevelTier = 'low' | 'match' | 'above' | 'high' | 'deadly'
export const levelTier = (zone: ZoneDef, heroLevel: number): LevelTier => {
  if (heroLevel > zone.max) return 'low'
  const gap = zone.min - heroLevel
  return gap <= 0 ? 'match' : gap < 7 ? 'above' : gap < 10 ? 'high' : 'deadly'
}

/** The tiers in order (an enemy bar's badge carries the index, 1-based). */
export const LEVEL_TIERS: readonly LevelTier[] = ['low', 'match', 'above', 'high', 'deadly']

/** Each tier's badge: its ground and the number's colour (the map, the bars, the boss plate). */
export const LEVEL_TIER_COLORS: Readonly<Record<LevelTier, { bg: string; ink: string }>> = {
  low: { bg: '#b8f0a0', ink: '#1c3a14' },
  match: { bg: '#54c84a', ink: '#ffffff' },
  above: { bg: '#e07a1c', ink: '#fff4e0' },
  high: { bg: '#e0352b', ink: '#ffffff' },
  deadly: { bg: '#5a0d14', ink: '#ffd0c8' }
}

/**
 * How ONE enemy's level sits against the hero's (its bar's badge, roadmap
 * #77): well below (3+ under), his match (within a level or two), a little
 * above, well above (7+), deadly (10+). The same bands as the map's.
 */
export const unitLevelTier = (level: number, heroLevel: number): LevelTier => {
  const gap = level - heroLevel
  return gap <= -3 ? 'low' : gap <= 1 ? 'match' : gap < 7 ? 'above' : gap < 10 ? 'high' : 'deadly'
}

/** Danger skulls: how far above the hero a zone's enemies start. */
export const dangerOf = (zone: ZoneDef, heroLevel: number): 0 | 1 | 2 | 3 => {
  const gap = zone.min - heroLevel
  return gap <= 0 ? 0 : gap <= 2 ? 1 : gap <= 5 ? 2 : 3
}

/** The enemy level of a visit: the hero's own, held inside the zone's band. */
/**
 * The opening fight (the first visit of a new save, Sunford Plains): tuned so
 * the most naive way to play it — click an enemy, let the hero swing until it
 * falls, the next, never a skill or a potion — wins with 1 to 5 health left
 * (owner, 2026-10-04; `tests/game/openingBalance.test.ts`; re-fitted for the #109 health curve and, at 2.84, for the Bandit Chief's arrows, spears and gnomes, #136). Only that visit:
 * a replay of the plains is the zone as tabled.
 *
 *   pack   enemies in each pack after the first (the first is the goblin
 *          rush of #277, or the two goblins where the clearing has no room for it)
 *   dmg    enemy damage multiplier
 *   skillHp  enemy health multiplier once the hero knows the road teacher's
 *          free skill (Shadowstep): the foes still standing at that moment and
 *          every one born later (`boostOpeningFoes`); without the skill, 1.
 *          2.1 until #277: with the goblin rush in front, one slow player of
 *          twelve lost at 2.1; 2.0 wins all twelve, the median at 24 %. 1.9 since
 *          the palisade opens by itself (owner's batch of 2026-12-05): the walk
 *          to the silver key and back was the hero's rest before the Chief, and
 *          one run of twelve lost at 2.0 without it; 1.9 wins all twelve, the
 *          median at 28 %
/**
 * What a kill pays in each place of the campaign, against the formula (#250): a hero who clears the Goblin Hollows (after the
 * opening fight and the Undercroft, whose own XP stays as it is) was at level 10 when the Goblin King fell; one clear of a place should
 * leave him in the middle of its band, and a place must be replayed now and then for the next level. The Hollows pay 30 % less, the
 * Whispering Woods 20 % less, the outskirts and every place after them 30 % less, the demon king's fortress and the void rift 40 % less.
 * The afterplay's invaded zones and the siege have their own multipliers (`AFTER_XP_MUL`), untouched.
 */
export const ZONE_XP_MUL: Readonly<Partial<Record<ZoneId, number>>> = {
  hollows: 0.7, woods: 0.8, outskirts: 0.7, crags: 0.7, mines: 0.7, tundra: 0.7, temple: 0.7, citadel: 0.7, peak: 0.7, fortress: 0.6, rift: 0.6
}

export const OPENING = { pack: 4, dmg: 2.84, skillHp: 1.9, xpMul: 0.82 } as const

export const visitLevel = (zone: ZoneDef, heroLevel: number): number =>
  Math.max(zone.min, Math.min(zone.max, heroLevel))
