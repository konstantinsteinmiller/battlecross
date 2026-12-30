import type { ZoneDef } from '../data/zones'
import { ENEMY_BY_ID } from '../data/enemies'
import { CELL, SOLID_LOW, SOLID_ROUND, SOLID_SEALED, SOLID_TERRAIN, type Grid } from './grid'
import { mulberry32, type Rng } from './rng'
import {
  K_BLOCK, K_BRIDGE, K_CLIFF, K_FORD, K_GROUND, K_RAMP, K_WATER, addFeatures, noFeatures,
  type CavePlan, type ChestPlan, type CrossingPlan, type DoorPlan, type OptionalPackPlan, type PlatePlan, type PuzzlePlan,
  type RiverPlan, type SignPlan, type LedgePlan, type DaisPlan, type LobePlan, type BranchPlan, type ForkPlan
} from './zoneFeatures'
import { ZONE_BRANCHES, ZONE_RELIEF, ZONE_SHAPE, type LiquidId, type ZoneShape } from '../data/zones'
import { buildRelief } from './relief'
import type { TownPlan } from './town'
import { placeHerbs, placePieces, placeTreasure, type HerbPlan, type PiecePlan } from './herbs'
import { placeOres, type OrePlan } from './ores'
import { placeCage } from './cages'
import { placeKingCage } from './kingCage'
import { placeRebels, type RebelSite } from './rebelSite'
import { CAMP_ROOM, dressCamp, placeCamp, type CampPlan } from './camp'
import { placeGate, type GatePlan } from './gate'
import { ALT_BEAR, ALT_GNOMES, ALT_BOAT, ALT_BOOK, ALT_CAMP, ALT_CAMP_BOOK, ALT_DEN_PACK_UP, ALT_GOBLINS_UP, ALT_RAT, altRiverBanks, ALT_AMBUSH_KINDS, ALT_AMBUSH_SECTION, ALT_DEN_SECTION, ALT_DOOMED, ALT_H, ALT_KEY_WALK_M, ALT_LEDGE, ALT_PACKS, ALT_PONDS, ALT_RIVER, ALT_ROOMS, ALT_SECTIONS, ALT_SHAMAN_SECTION, ALT_VISTAS, ALT_W, CART_NOOK_CELLS, PURSE_GOLD } from '../data/altTutorial'
import type { CartPlan, PursePlan } from './corridor'
import type { BoatPlan } from './riverBoat'
import type { BearPlan } from './bear'
import { gnomePlanOf, OVERSEER_KIND, type GnomePlan } from './gnomeMine'
import type { BookPlan } from './herbs'
import { buildWall } from './ambush'
import { CART_ARCHER } from '../data/altTutorial'
import { EXIT_GATE_STYLE, planExitGate, type ExitGatePlan } from './exitGate'
import { planHedges, planShamanRoom, type ShamanPlan } from './shaman'
import type { DigPlan } from './digging'
import { placeFallen, type FallenPlan } from './fallen'
import { placeRoadStory, type RoadStoryPlan } from './roadStory'
import { rushSpots } from './rush'
import { LAID_SHAPES, STRETCHED_LAID, carveDisc, shapeStretch, carveLine, carveRect, layOut, layoutHeight, wallFace, type Chamber, type Fixture, type Guide, type Laid } from './layouts'
import { dressPlace, makeDresser, type DressPlan } from './dressing'
import { widenWays, type Target } from './widen'
import { INVASION } from '../data/invasion'
import type { RidePlan } from './hollowsRide'
import { appetizerPacks, siteOnRoad, type StretchSite } from './stretches'
import { planGorge, type GorgePlan } from './gorge'

/**
 * ─── Zone layouts ────────────────────────────────────────────────────────────
 *
 * A zone is a chain of clearings joined by short passes, cut out of solid
 * terrain (trees, rock, walls — the theme decides what the solid cells look
 * like). The hero starts in the first clearing, which is always empty; each
 * later one holds a pack, and the last holds the zone's finale. Seeded: the
 * same seed is the same zone, so a layout can be tested and a bug replayed.
 *
 * Over that chain a second, separately seeded pass lays what makes a visit
 * more than its fights (`zoneFeatures.ts`): chests, optional corners, a plate
 * puzzle, water, caves.
 *
 * Pure: it returns a plan (which cells are solid, where things stand). The sim
 * spawns from it and the view builds meshes from it.
 */

export interface Clearing {
  /** Centre in metres, and radius in metres. */
  x: number
  z: number
  r: number
  role: 'start' | 'pack' | 'finale' | 'secret'
}

export interface PackPlan {
  x: number
  z: number
  r: number
  kinds: string[]
  finale: boolean
  /** The finale's leader kind ('' for an ordinary pack). */
  boss: string
  /** Which of `kinds` is the caravan guard who went over to the raiders (#259, the stretched first level's palisade): his index. */
  turncoat?: number
  /** The pack looks up only for a hero who can walk to it within this far (m; `GroupState.walkWake`): the first level's four
   *  with the key, who stand in sight of the long road across a pond. */
  walkWake?: number
  /** The last this many of the pack are the sky drake's to burn as it wakes (the stretched first level's wolves, `ALT_DOOMED`). */
  doomed?: number
  /** The goblin shaman hidden in the tall grass (the stretched first level, `shaman.ts`): its patch, its landing, the two hedges. */
  shaman?: ShamanPlan
  /** The goblin rush (#277, `rush.ts`): where each of `kinds` crouches in the tall grass. */
  rush?: Array<{ x: number; z: number }>
  /** A pack lying in wait under a trapdoor (the stretched tutorial, `ambush.ts`): its kinds, the trapdoor, the wagons it hides in. */
  ambush?: { kinds: string[]; x: number; z: number; carts: Array<{ x: number; z: number }>; smash?: { x: number; z: number; a: number; cells: number[] }; smash2?: { x: number; z: number; a: number; cells: number[] } }
}

export interface BuildingPlan {
  x: number
  z: number
  /** Footprint in metres. */
  w: number
  d: number
  style: number
}

export interface NpcPlan {
  id: string
  look: string
  x: number
  z: number
  facing: number
}

export interface ZonePlan {
  seed: number
  /** Webs on the road to the mini-boss's arena: small patches that slow the hero (`WEB_TRAIL_SLOW`, #241). */
  webs?: Array<{ x: number; z: number; r: number }>
  w: number
  h: number
  /** 1 = solid terrain. */
  solid: Uint8Array
  /** 1 = a worn trail (the passes and the way through each clearing). */
  trail: Uint8Array
  /** What stands on each cell (`K_*` in `zoneFeatures.ts`): water, a bridge,
   *  stepping stones, a level prop, a pressure plate. */
  kind: Uint8Array
  /** 1 = inside a cave (the ground and the walls change their look). */
  cave: Uint8Array
  /** Door id + 1 of the hidden pocket the cell belongs to (0: none). Sealed
   *  cells are rock until their door opens. */
  sealed: Uint8Array
  /** 1 = opened by a side feature (a corner, an alcove, a cave): a small
   *  place the view must not hide behind tall scenery. */
  side: Uint8Array
  /** The ground's height at every grid CORNER, (w + 1) × (h + 1) of them
   *  (`sim/ground.ts` reads it). Cosmetic, except that a ledge's cliff edge is
   *  a `K_CLIFF` cell nobody walks across. */
  height: Float32Array
  clearings: Clearing[]
  start: { x: number; z: number }
  /** The MAIN chain's packs: one per clearing, the finale last. */
  packs: PackPlan[]
  /** Where the finale's chest and the secret chest stand (both are also in `chests`). */
  chest: { x: number; z: number } | null
  secret: { x: number; z: number } | null
  /** What fills the rivers and ponds (null: a dry place). */
  liquid: LiquidId | null
  /** Every chest of the visit, the finale's first. */
  chests: ChestPlan[]
  plates: PlatePlan[]
  puzzle: PuzzlePlan | null
  /** The first visit: where its rune stone would stand (#273: no puzzle any more; what stood by it still does). */
  stoneSpot?: { x: number; z: number }
  doors: DoorPlan[]
  /** Side packs off the main chain: they never count for the win. */
  optionalPacks: OptionalPackPlan[]
  caves: CavePlan[]
  rivers: RiverPlan[]
  ponds: Array<{ x: number; z: number; r: number }>
  crossings: CrossingPlan[]
  signs: SignPlan[]
  /** Ledges (a cliff edge with a ramp), the finale's dais, and the side places
   *  the relief lifts or sinks. */
  ledges: LedgePlan[]
  dais: DaisPlan | null
  lobes: LobePlan[]
  /** The ways off the main road (roadmap #70) and the signposts at their forks. */
  branches: BranchPlan[]
  forks: ForkPlan[]
  buildings: BuildingPlan[]
  npcs: NpcPlan[]
  /** A town's houses, props, places and people (`town.ts`); absent elsewhere. */
  town?: TownPlan
  /** Where arena waves come in. */
  gates: Array<[number, number]>
  /** The first visit of a new save: where the straw training dummy stands,
   *  by the road in the opening clearing (`coach/dummy.ts`). */
  dummy?: { x: number; z: number }
  /** Herbs growing in the wild this visit (roadmap #88), walked over to pick. */
  herbs?: HerbPlan[]
  /** Ore outcrops against the stone (roadmap #99). */
  ores?: OrePlan[]
  /** A cage's key lying in the place (roadmap #100); the cage is a chest. */
  cageKey?: { x: number; z: number }
  /** The Goblin King's prisoners' cage (#269): where his key falls should his body not be found (the cage is a chest). */
  kingKey?: { x: number; z: number }
  /** The Hollows' chain gang of gnome diggers while the King lives (#205, `rebelSite.ts`). */
  rebels?: RebelSite
  /** The first visit's palisade gate before the boss and the pack that keeps its key (`gate.ts`). */
  gate?: GatePlan
  /** The way out through the north rim of the boss's room and the gate at its mouth (`exitGate.ts`); absent where the rim is too thick. */
  exitGate?: ExitGatePlan
  /** The stretched first level's road after the ambush: the purse lying on it and the cart across it (`corridor.ts`). */
  purses?: PursePlan[]
  cart?: CartPlan
  /** The boat on the first level's river (`riverBoat.ts`). */
  boat?: BoatPlan
  /** Skill books lying in the place (the first level's two, `herbs.ts`). */
  books?: BookPlan[]
  /** The first level's optional bear: her den and the dead at its corridor's mouth (`bear.ts`). */
  bear?: BearPlan
  /** The first level's gnomes at their ore across the river, and their overseer (#294, `gnomeMine.ts`). */
  gnomes?: GnomePlan
  /** The robbed caravan's guards along that road (#255, `fallen.ts`): two dead, one dying by the first chest. */
  fallen?: FallenPlan
  /** Something digging under that road (#254, `digging.ts`): a line of mounds toward the camp, and where the ground gives. */
  dig?: DigPlan
  /** The rest of that road's story (#254, `roadStory.ts`): the mule that stayed (the signs and the livery are dressing). */
  story?: RoadStoryPlan
  /** The stretched first level's bridge under the archers' ledge (#279, `gorge.ts`). */
  gorge?: GorgePlan
  /** Where the view leans toward what is to come (`ALT_VISTAS`, metres): the camera's alone. */
  vistas?: Array<{ x: number; z: number; r: number; dx: number; dz: number; zoom: number }>
  /** The treasure map's pieces lying here (roadmap #89). */
  pieces?: PiecePlan[]
  /** The first visit's camp of rescued teachers past the finale (roadmap #156); its cage is a chest. */
  camp?: CampPlan
  /** An escort (roadmap #85): the caravan's road, x, z pairs from start to end. */
  caravan?: { path: number[] }
  /** A field's standing crop (the field layout, #103): 1 where wheat grows.
   *  The view's alone: the cells are open ground for everything else. */
  crop?: Uint8Array
  /** The place's set pieces (#120): beds, fires, mills, columns, timbers… */
  dressing?: DressPlan[]
  /** Rock that is a built wall (#120): 1 dressed stone, 2 a crumbling ruin. */
  masonry?: Uint8Array
  /** An invaded zone (the afterplay, `sim/invasion.ts`): a demon pylon in each section. */
  pylons?: Array<{ x: number; z: number }>
  /** The Hollows' cart run from the last camp up to the King's hall (`hollowsRide.ts`). */
  ride?: RidePlan
}

/** The main chain's width (cells): the road wanders inside it. */
const W = 40
/**
 * Cells every section's step grows by (#playtest-weakspots): the clearings used to nearly touch, so a level was one fight after the
 * next. With the stretch a short way runs between them, wide enough to fight in, and a small pack stands on it (`stretches.ts`).
 * About a quarter more ground per zone. Not on the first visit (its fights were tuned on its own spacing) nor on a bare chain.
 */
export const STRETCH = 4
/** A stretch's way: its half width (cells), how far it bends out of the straight line, and the room round its small pack. */
const STRETCH_HALF = 2.1
const STRETCH_BEND: [number, number] = [2.5, 4.5]
const STRETCH_ROOM = 2.6
/** The Hollows' cart run (cells): the rails' length, the walk from the stop to the King's hall, the rows the map grows by for them. */
export const RIDE_LEN = 64
export const RIDE_WALK = 7
const RIDE_ROWS = 67
/** The tunnel's half width (cells): the cart's track and a walk beside it. */
const RIDE_HALF = 1.6
const STRETCH_SALT = 0x3b9d1e57
/** Horde packs (#169): size multiplier, extra heads by the last pack, and the elites a late pack may hold. */
const HORDE_SIZE = 1.4
const HORDE_LATE = 2
const HORDE_ELITES = 1
/** The streams a layout and its set pieces draw from (#120). */
const LAYOUT_SALT = 0x2c71e3b5
const DRESS_SALT = 0x4d17a9c3
const PYLON_SALT = 0x71c3a5e9
/** Rock either side of the chain where the branches run (roadmap #70): the
 *  chain is laid exactly as in a 40-wide zone, then set this far in. */
export const BRANCH_MARGIN = 10
/**
 * The Goblin Hollows' entrance hall (owner, 2026-12-14): the way in is a hall of its own, this many rows longer than the start
 * clearing it leads up into and `HOLLOWS_HALL_R` cells to either side, so the hero walks past the weapon trader and the Windrunner's
 * master (`coach/weapony.ts`, `coach/hollowsTeacher.ts`) before the first camp. The rows are added at the bottom of the map and cut
 * on a stream of their own: everything above stands where it stood. The campaign's Hollows only: an invaded visit has nobody at
 * its way in and keeps the short one.
 */
export const HOLLOWS_HALL_ROWS = 9
export const HOLLOWS_HALL_R = 5
const HALL_SALT = 0x4a11c0de
/** The first level's bear's den (`ALT_BEAR`): its rock's own stream. */
const BEAR_SALT = 0x6be42d0d

/**
 * The training dummy's spot: in the opening clearing, off to one side of the
 * road a few steps from the hero's spawn, on open ground, clear of the tutorial chest and
 * far enough from the first pack that hitting it never wakes them.
 */
const placeDummy = (solid: Uint8Array, h: number, cs: Array<{ i: number; j: number }>, chests: ReadonlyArray<{ x: number; z: number }>, pack: { x: number; z: number }): { x: number; z: number } | undefined => {
  const s = cs[0]!
  const n = cs[1]!
  const l = Math.hypot(n.i - s.i, n.j - s.j) || 1
  const ai = (n.i - s.i) / l
  const aj = (n.j - s.j) / l
  let best: { x: number; z: number } | undefined
  let bestD = -1
  // A few steps' walk from the hero's spawn (the walk is the first lesson),
  // a little up the road and to one side: in view both on an upright phone
  // (which shows barely two metres either side of him) and on a wide screen
  // (whose bottom edge is the skill bar). The farther side from the chest
  // wins, so the two are separate stops.
  for (const [off, along] of [[1.4, 1.8], [1.9, 1.2], [1.1, 2.1], [2.2, 0.6], [2.3, -0.3], [1.7, -1.7]] as const) {
    for (const side of [off, -off]) {
      const i = Math.round(s.i + ai * along - aj * side)
      const j = Math.round(s.j + aj * along + ai * side)
      if (i < 3 || j < 3 || i >= W - 3 || j >= h - 3) continue
      let open = true
      for (let dj = -1; dj <= 1 && open; dj++) for (let di = -1; di <= 1; di++) if (solid[(j + dj) * W + i + di]) { open = false; break }
      if (!open) continue
      const x = (i + 0.5) * CELL
      const z = (j + 0.5) * CELL
      // Far enough that walking up to it is a step of its own.
      if (Math.hypot((s.i + 0.5) * CELL - x, (s.j + 0.5) * CELL - z) < 3.3) continue
      if (Math.hypot(pack.x - x, pack.z - z) < 14) continue
      let near = 1e9
      for (const c of chests) near = Math.min(near, Math.hypot(c.x - x, c.z - z))
      if (near < 2.6) continue
      if (near > bestD) { bestD = near; best = { x, z } }
    }
    if (best) return best
  }
  return best
}

/**
 * Write a plan into a walk grid: terrain, water and level props (walked
 * around, seen over) and the sealed pockets (`doorsOpen`: as if every door had
 * opened). The sim's grid is this with the doors shut. A level prop that is
 * not a set piece (a chest, a post, an ore rock) stops a body by its round
 * footprint (`SOLID_ROUND`); a set piece covers its cells and stops by them,
 * and so do a cage (its bars stand at the cell's corners) and the carved
 * hint stone (three cells wide: `hintCells`).
 */
export const fillGrid = (g: Grid, plan: ZonePlan, doorsOpen = false): Grid => {
  const round = new Uint8Array(plan.solid.length)
  const at = (p: { x: number; z: number }): void => { round[Math.floor(p.z / CELL) * plan.w + Math.floor(p.x / CELL)] = 1 }
  for (const c of plan.chests) if (c.role !== 'cage') at(c)
  plan.signs.forEach(at)
  plan.forks.forEach(at)
  plan.ores?.forEach(at)
  for (const d of plan.dressing ?? []) for (const k of d.cells) round[k] = 0
  for (let k = 0; k < plan.solid.length; k++) {
    let v = plan.solid[k]! ? SOLID_TERRAIN : 0
    const kd = plan.kind[k]!
    if (kd === K_WATER || kd === K_BLOCK || kd === K_CLIFF) v |= SOLID_LOW
    if (kd === K_BLOCK && round[k]) v |= SOLID_ROUND
    if (plan.sealed[k]! && !doorsOpen) v |= SOLID_SEALED
    g.solid[k] = v
  }
  return g
}

/** Every place one goes to in a plan (`widen.ts`): packs, chests (where one
 *  stands to open them), plates, caves, posts, herbs, ore, map pieces, a key. */
export const waysTo = (p: Pick<ZonePlan, 'packs' | 'optionalPacks' | 'chests' | 'plates' | 'puzzle' | 'caves' | 'signs' | 'forks' | 'herbs' | 'ores' | 'pieces' | 'cageKey'>): Target[] => [
  ...p.packs, ...p.optionalPacks, ...p.chests.map(c => ({ x: c.sx, z: c.sz })), ...p.plates,
  ...(p.puzzle ? [p.puzzle.hint] : []),
  ...p.caves.flatMap(c => [c.mouth, c]),
  ...p.signs, ...p.forks,
  ...(p.herbs ?? []), ...(p.ores ?? []).map(o => ({ x: o.sx, z: o.sz })), ...(p.pieces ?? []),
  ...(p.cageKey ? [p.cageKey] : [])
]

/**
 * One trick per section of the Hollows (#EXT-2), by position in the pack: the cook's camp (a shaman mends the pack: kill it first),
 * the lane (bomb goblins run down it at the hero: dodge-roll them), the slinger gallery (slingers behind a shield brute: bash its
 * guard open, then reach the gallery).
 */
const HOLLOWS_TRICKS: Record<number, Array<[number, string]>> = {
  1: [[0, 'goblinShaman']],
  2: [[0, 'bombGoblin'], [1, 'bombGoblin']],
  3: [[0, 'shieldBrute'], [1, 'goblinSlinger'], [2, 'goblinSlinger']]
}

const weighted = (rng: Rng, kinds: ZoneDef['kinds']): string => {
  let total = 0
  for (const k of kinds) total += k.w
  let r = rng() * total
  for (const k of kinds) {
    r -= k.w
    if (r <= 0) return k.kind
  }
  return kinds[0]!.kind
}

export interface ZoneGenOpts {
  /** The very first visit: a soft opening pack close to the start. */
  tutorial?: boolean
  /** The stretched first level (`data/altTutorial.ts`). */
  alt?: boolean
  /** The opening fight's pack size after its first pack (`OPENING.pack`). */
  openingPack?: number
  /** A hostile faction's ambush pack (unit kind). */
  ambush?: string | null
  /** Extra enemies per pack (a quest left the zone infested). */
  extra?: number
  /** No water, caves, corners or side chests: the chain alone (measurements). */
  bare?: boolean
  /** False: the zone as one road, without its branches or the rock they run
   *  through (the perf A/B arm of roadmap #70). */
  branches?: boolean
  /** The treasure map's pieces still lying in this zone (roadmap #89). */
  pieces?: readonly string[]
  /** The map is whole: the buried chest is here under its X. */
  treasure?: boolean
  /** Somebody is held here in a cage (roadmap #100). */
  cage?: boolean
  /** The Goblin King holds two of Silverbridge's masters in a cage in his hall (#269), until they are freed. */
  kingCage?: boolean
  /** The Hollows' chain gang of gnome diggers (#205): laid while the Goblin King lives. */
  rebels?: boolean
}

/** How far from the start the Whispering Woods' first ore rock (Brann's) may stand, in metres. */
export const WOODS_ROCK_REACH = 32

/**
 * Cut a nook (cells, radius `NOOK_R`) into the rock beside a pack's clearing for the chain gang, where every open cell near it
 * belongs to that clearing: it opens onto no other way. False when the rock round the clearing is too thin everywhere.
 */
const NOOK_R = 2.8
const gangNook = (pack: { x: number; z: number; r: number }, g: { w: number; h: number; solid: Uint8Array; kind: Uint8Array; sealed: Uint8Array; trail: Uint8Array }, seed: number): boolean => {
  const ci = pack.x / CELL
  const cj = pack.z / CELL
  const pr = pack.r / CELL
  const rng = mulberry32((seed ^ 0x51ed270b) >>> 0)
  const a0 = rng() * Math.PI * 2
  for (let q = 0; q < 48; q++) {
    // Two rings of tries: well into the rock first, then overlapping the clearing more.
    const a = a0 + ((q % 24) * Math.PI * 2) / 24
    const out = q < 24 ? NOOK_R - 0.5 : NOOK_R - 1.5
    const ni = Math.round(ci + Math.cos(a) * (pr + out))
    const nj = Math.round(cj + Math.sin(a) * (pr + out))
    // A wall of rock a cell and a half thick round it.
    const R = NOOK_R + 1.5
    let ok = ni - R > 3 && nj - R > 3 && ni + R < g.w - 3 && nj + R < g.h - 3
    for (let dj = -Math.ceil(R); ok && dj <= Math.ceil(R); dj++) {
      for (let di = -Math.ceil(R); di <= Math.ceil(R); di++) {
        if (Math.hypot(di, dj) > R) continue
        const k = (nj + dj) * g.w + ni + di
        // The nook itself is plain ground (no pad, water or door in it); round it, only what the clearing holds.
        if (g.sealed[k] || (Math.hypot(di, dj) <= NOOK_R + 0.6 && !g.solid[k] && g.kind[k] !== K_GROUND)) { ok = false; break }
        // Open ground near the nook is the clearing's own, or the nook would open a way through the rock.
        if (!g.solid[k] && Math.hypot(ni + di + 0.5 - ci, nj + dj + 0.5 - cj) > pr + 1.2) { ok = false; break }
      }
    }
    if (!ok) continue
    carveDisc(g.solid, g.w, g.h, ni, nj, NOOK_R, rng)
    // And the way in from the clearing.
    carveLine(g.solid, new Uint8Array(g.w * g.h), g.w, g.h, Math.floor(ci), Math.floor(cj), ni, nj, 1.6)
    return true
  }
  return false
}

export const generateZone = (def: ZoneDef, seed: number, o: ZoneGenOpts = {}): ZonePlan => {
  const steps = zoneSteps(def, seed, o)
  for (;;) { const s = steps.next(); if (s.done) return s.value }
}

/** The same map, a step at a time: over a second of work on a weak phone, made beside a picture that is on screen (`mapAhead`). */
export function* zoneSteps (def: ZoneDef, seed: number, o: ZoneGenOpts = {}): Generator<void, ZonePlan, void> {
  const rng = mulberry32(seed)
  const boss = ENEMY_BY_ID[def.finale.leader]?.rank === 'boss'
  const n = o.alt && o.tutorial ? ALT_SECTIONS : def.sections
  /** The main road holds a mini-boss's arena just before the finale (#241). */
  const hasMini = !!def.miniBoss && !o.tutorial && !o.bare && n >= 3
  const step = 11
  // The stretched first level is laid by hand (`ALT_ROOMS`, owner 2026-12-13): its own size, its rooms where the table has them,
  // a river with a bridge between the first fight and the second, ponds between rooms that are still to come.
  const altFirst = !!(o.alt && o.tutorial)
  // The place's own layout (#103, #120); the first visit and a bare chain are always the chain.
  const shape: ZoneShape = o.tutorial || o.bare ? 'chain' : ZONE_SHAPE[def.id] ?? 'chain'
  // The stretches between the clearings (#playtest-weakspots); the Hollows' cart run up to the boss's hall (the invaded Hollows keep it:
  // an invaded zone is the campaign's layout).
  const stretch = o.tutorial || o.alt || o.bare ? 0 : STRETCH
  const ride = def.id === 'hollows' && shape === 'camp' && !o.tutorial && !o.alt && !o.bare && n >= 2
  const rideRows = ride ? RIDE_ROWS : 0
  // The first visit has room above its finale for the rescued teachers' camp (#156).
  // The mini-boss's wider glade (#241) takes a few rows more.
  const miniRows = hasMini ? 3 : 0
  const chainH = altFirst ? ALT_H : layoutHeight(shape, n, boss, stretch) + miniRows + rideRows
  const hallRows = def.id === 'hollows' && !def.invaded && shape === 'camp' && !o.tutorial && !o.alt && !o.bare ? HOLLOWS_HALL_ROWS : 0
  const h = chainH + (o.tutorial && !o.bare ? CAMP_ROOM : 0) + hallRows
  // A zone with branches has rock either side of its chain for them to run
  // through; the tutorial's single road and the bare chain do not.
  const M = o.tutorial || o.bare || o.branches === false ? 0 : BRANCH_MARGIN
  const Wd = altFirst ? ALT_W : W + 2 * M
  const solid = new Uint8Array(Wd * h).fill(1)
  const trail = new Uint8Array(Wd * h)

  // Centres, from the bottom of the map (near the camera) upward, drawn in
  // the chain's own 40 columns and then set in by the margin.
  let cs: Array<{ i: number; j: number; r: number }> = []
  /** Each clearing's room, where it is one (a temple's chamber, a gallery, a court). */
  let chambers: Array<Chamber | null> = []
  /** What the layout builds in, the liquid it lies in, its crossings and walls (`layouts.ts`). */
  let laid: Laid | null = null
  const fixtures: Fixture[] = []
  const guides: Guide[] = []
  /** Rock drawn as built wall: 1 dressed, 2 a ruin. */
  const masonry = new Uint8Array(Wd * h)
  /** Where each stretch's small pack stands (cells), and the cart run's tunnel (its column and its first and last rows). */
  const sites: StretchSite[] = []
  let rideCells: { ti: number; j0: number; j1: number } | null = null
  // The layout's own stream: what it adds draws nothing from the plan's.
  const lrng = mulberry32((seed ^ LAYOUT_SALT) >>> 0)
  if (altFirst) {
    cs = ALT_ROOMS.map(q => ({ i: q.i, j: q.j, r: q.r }))
    for (const c of cs) { chambers.push(null); carveDisc(solid, Wd, h, c.i, c.j, c.r, rng) }
    const way = (a: number, b: number): void => carveLine(solid, trail, Wd, h, cs[a]!.i, cs[a]!.j, cs[b]!.i, cs[b]!.j, 1.7)
    way(0, 1)
    // Over the bridge: north out of the goblins' room up the bridge's two columns, up the four-cell way under the ledge, on to the shaman.
    const bi = ALT_RIVER.bridge + 0.5
    const L = ALT_LEDGE
    carveLine(solid, trail, Wd, h, cs[1]!.i, cs[1]!.j, bi, ALT_RIVER.j + 3, 1.7)
    carveLine(solid, trail, Wd, h, bi, ALT_RIVER.j + 3, bi, L.road.j0, 1.7)
    carveLine(solid, trail, Wd, h, bi, L.road.j0, cs[2]!.i, cs[2]!.j, 1.7)
    carveRect(solid, Wd, h, L.road.i0, L.road.j0, L.road.i1, L.road.j1)
    // The ledge's top, its edge and its ramp are open ground (what kind of ground is set once the plan has its kinds, below).
    carveRect(solid, Wd, h, L.cliff.i, L.ramp.j0, L.top.i1, L.top.j1 + 1)
    // The river's south bank, from the landing to the goblins' room: one open field along the water.
    carveRect(solid, Wd, h, ALT_RIVER.bank.i0, ALT_RIVER.bank.j0, ALT_RIVER.bank.i1, ALT_RIVER.bank.j1)
    for (let k = 3; k <= n; k++) way(k - 1, k)
    // The bear's den (owner, 2026-12-16): a corridor south out of the four-with-the-key's room, and the den at its end on the river's
    // north bank, its floor running down to the water (on a stream of its own, and off the road: no trail).
    const B = ALT_BEAR
    const offRoad = new Uint8Array(Wd * h)
    for (let s = 1; s < B.way.length; s++) carveLine(solid, offRoad, Wd, h, B.way[s - 1]![0], B.way[s - 1]![1], B.way[s]![0], B.way[s]![1], B.half)
    const last = B.way[B.way.length - 1]!
    carveLine(solid, offRoad, Wd, h, last[0], last[1], B.den.i, B.den.j, B.half)
    carveDisc(solid, Wd, h, B.den.i, B.den.j, B.den.r, mulberry32((seed ^ BEAR_SALT) >>> 0))
    carveRect(solid, Wd, h, B.floor.i0, B.floor.j0, B.floor.i1, B.floor.j1)
    // …and the niche in its east wall where its ore rock stands (2026-12-17).
    carveRect(solid, Wd, h, B.nook.i0, B.nook.j0, B.nook.i1, B.nook.j1)
    // The gnomes' pocket (#294): on the north bank north of the landing, east of the den and walled off from it, its floor running
    // down to the water where their little bridge lands.
    const G = ALT_GNOMES
    carveRect(solid, Wd, h, G.pocket.i0, G.pocket.j0, G.pocket.i1, G.pocket.j1)
  } else if (LAID_SHAPES.has(shape)) {
    laid = layOut({ shape, rng, lrng, n, boss, stretch: shapeStretch(shape, stretch), W, M, w: Wd, h, solid, trail })
    cs = laid.cs
    chambers = laid.chambers
    fixtures.push(...laid.fixtures)
    guides.push(...laid.guides)
    for (const k of laid.masonry) masonry[k] = 1
  } else {
    /** A room's half-size (the rooms layout): its clearing's r is the larger. */
    const rooms: Array<{ hw: number; hh: number }> = []
    let ci = W / 2 + Math.round((rng() - 0.5) * 6)
    let cj = h - 8 - hallRows
    // A temple is entered on its axis: the halls line up above the entrance,
    // their corridors running straight up (a long sideways leg would cross the
    // rock the side ways run through).
    if (shape === 'rooms') ci = W / 2
    // The tundra's road starts below its lake.
    if (shape === 'ring') ci = W / 2 - 8
    cs.push({ i: ci + M, j: cj, r: 4.2 })
    rooms.push({ hw: 4, hh: 3.5 })
    for (let k = 1; k <= n; k++) {
      const last = k === n
      if (shape === 'ring') {
        // Round the frozen lake: up its right shore, and over its head to the end.
        const r = last ? (boss ? 7.4 : 6.4) : 4.4 + rng() * 1
        cj -= step + stretch + (last && boss ? 2 : 0) + Math.round(rng() * 1.5)
        ci = last ? W / 2 - 7 : W - Math.ceil(r) - 5 - Math.round(rng() * 2)
        cs.push({ i: ci + M, j: cj, r })
      } else if (shape === 'field') {
        // Wide fields of wheat, to one side and the other: the path zig-zags
        // from field to field.
        const r = last ? (boss ? 7.4 : 6.6) : 5.6 + rng() * 1.2
        cj -= step + stretch + (last && boss ? 2 : 0) + Math.round(rng() * 1.5)
        const sideI = k % 2 ? W / 2 + 5 : W / 2 - 5
        ci = Math.max(Math.ceil(r) + 3, Math.min(W - Math.ceil(r) - 4, last ? W / 2 : sideI + Math.round((rng() - 0.5) * 4)))
        cs.push({ i: ci + M, j: cj, r })
      } else if (shape === 'rooms') {
        // Halls to one side and the other of the middle, the last the great hall.
        const hw = last ? (boss ? 8 : 7) : 4.5 + Math.round(rng() * 2)
        const hh = last ? (boss ? 6.5 : 5.5) : 3.5 + Math.round(rng() * 1.5)
        cj -= step + stretch + (last && boss ? 2 : 0) + Math.round(rng() * 1.5)
        const sideI = k % 2 ? W / 2 + 2 : W / 2 - 2
        ci = Math.max(hw + 3, Math.min(W - hw - 4, last ? W / 2 : sideI + Math.round((rng() - 0.5) * 2)))
        cs.push({ i: ci + M, j: cj, r: Math.max(hw, hh) })
        rooms.push({ hw, hh })
      } else {
        // The mini-boss's arena (#241) is a wider glade than the road's others.
        const wide = hasMini && k === n - 1
        const r = last ? (boss ? 7.4 : 6.4) : wide ? (rng(), 7) : 4.6 + rng() * 1.4
        cj -= step + stretch + (last && boss ? 2 : 0) + (wide ? 2 : 0) + Math.round(rng() * 1.5)
        const wob = Math.round((rng() - 0.5) * 16)
        ci = Math.max(Math.ceil(r) + 3, Math.min(W - Math.ceil(r) - 4, ci + (last && ride ? Math.round(wob / 4) : wob)))
        // The King's hall stands at the top of the cart's tunnel, a short walk past its stop.
        if (last && ride) {
          const p = cs[k - 1]!
          cj = Math.floor(p.j - p.r * 0.75) - RIDE_LEN - RIDE_WALK - Math.ceil(r)
        }
        cs.push({ i: ci + M, j: cj, r })
      }
    }
    for (let k = 0; k < cs.length; k++) {
      const c = cs[k]!
      if (shape === 'rooms' && k > 0) {
        // A chamber of the ruined temple: a rectangle, entered through the
        // passage's doorway; and the way from the last one, straight up and
        // then across.
        const { hw, hh } = rooms[k]!
        const room = { i0: Math.round(c.i - hw), j0: Math.round(c.j - hh), i1: Math.round(c.i + hw), j1: Math.round(c.j + hh) }
        carveRect(solid, Wd, h, room.i0, room.j0, room.i1, room.j1)
        chambers.push(room)
        const p = cs[k - 1]!
        const ch = stretch ? 1.8 : 1.2
        carveLine(solid, trail, Wd, h, p.i, p.j, p.i, c.j, ch)
        carveLine(solid, trail, Wd, h, p.i, c.j, c.i, c.j, ch)
        // The stretch's small pack stands in the corridor between the two halls, in a widening of it.
        if (stretch) {
          const sj = Math.round(((p.j - rooms[k - 1]!.hh) + (c.j + hh)) / 2)
          carveRect(solid, Wd, h, p.i - 2, sj - 2, p.i + 2, sj + 2)
          sites.push({ i: p.i, j: sj, k })
        }
        // A colonnade a step in from the walls, a column every other cell, a
        // few of them fallen to stumps (the doorways keep clear: `dressing.ts`).
        const at = (i: number, j: number): void => { fixtures.push({ kind: lrng() < 0.22 ? 'brokenColumn' : 'column', i, j, a: 0 }) }
        for (let i = room.i0 + 1; i <= room.i1 - 1; i += 2) { at(i, room.j0 + 1); at(i, room.j1 - 1) }
        for (let j = room.j0 + 3; j <= room.j1 - 3; j += 2) { at(room.i0 + 1, j); at(room.i1 - 1, j) }
      } else {
        chambers.push(null)
        carveDisc(solid, Wd, h, c.i, c.j, c.r, rng)
        // The field's lanes are wider than a pass; the woods' trails narrower. A stretch's way is wide enough to fight in.
        const half = shape === 'field' ? 2.4 : stretch ? (shape === 'glades' ? 1.9 : STRETCH_HALF) : shape === 'glades' ? 1.3 : 1.7
        if (k > 0 && k === n && ride) {
          // The Hollows' cart run: a straight tunnel up from the last camp, the rails down its middle, a landing at its stop, and the
          // short walk on to the King's hall.
          const p = cs[k - 1]!
          const ti = p.i
          const j0 = Math.floor(p.j - p.r * 0.75)
          const j1 = j0 - RIDE_LEN
          carveLine(solid, trail, Wd, h, ti, j0, ti, j1, RIDE_HALF)
          for (let j = j1; j <= j0; j++) for (let di = -1; di <= 1; di++) trail[j * Wd + ti + di] = 1
          carveDisc(solid, Wd, h, ti, j1 - 1, 2.6, lrng)
          carveLine(solid, trail, Wd, h, ti, j1 - 1, c.i, c.j, 1.7)
          rideCells = { ti, j0, j1 }
        } else if (k > 0 && shape === 'glades') {
          // A trail through deep forest: it winds, out to one side and back.
          const p = cs[k - 1]!
          const dx = c.i - p.i
          const dz = c.j - p.j
          const l = Math.hypot(dx, dz) || 1
          const bend = (lrng() < 0.5 ? -1 : 1) * (3 + lrng() * 2.5)
          const pts: Array<[number, number]> = []
          for (let s = 0; s <= 12; s++) {
            const t = s / 12
            const off = bend * Math.sin(t * Math.PI) + 1.2 * Math.sin(t * Math.PI * 3)
            pts.push([p.i + dx * t - (dz / l) * off, p.j + dz * t + (dx / l) * off])
          }
          for (let s = 1; s < pts.length; s++) carveLine(solid, trail, Wd, h, pts[s - 1]![0], pts[s - 1]![1], pts[s]![0], pts[s]![1], half)
          if (stretch) {
            const [si, sj] = pts[6]!
            carveDisc(solid, Wd, h, Math.round(si), Math.round(sj), STRETCH_ROOM - 0.2, lrng)
            sites.push({ i: Math.round(si), j: Math.round(sj), k })
          }
        } else if (k > 0 && stretch && (shape === 'chain' || shape === 'camp')) {
          // A stretch: the way bends out to one side and back, and in the bend a small pack waits in a widening of its own.
          const p = cs[k - 1]!
          const dx = c.i - p.i
          const dz = c.j - p.j
          const l = Math.hypot(dx, dz) || 1
          let bend = (lrng() < 0.5 ? -1 : 1) * (STRETCH_BEND[0] + lrng() * (STRETCH_BEND[1] - STRETCH_BEND[0]))
          // Not out past the chain's own columns.
          const ai = (p.i + c.i) / 2 - (dz / l) * bend
          if (ai < M + 5 || ai > M + W - 6) bend = -bend
          const pts: Array<[number, number]> = []
          for (let s = 0; s <= 10; s++) {
            const t = s / 10
            const off = bend * Math.sin(t * Math.PI)
            pts.push([p.i + dx * t - (dz / l) * off, p.j + dz * t + (dx / l) * off])
          }
          for (let s = 1; s < pts.length; s++) carveLine(solid, trail, Wd, h, pts[s - 1]![0], pts[s - 1]![1], pts[s]![0], pts[s]![1], half)
          const [si, sj] = pts[5]!
          carveDisc(solid, Wd, h, Math.round(si), Math.round(sj), STRETCH_ROOM, lrng)
          sites.push({ i: Math.round(si), j: Math.round(sj), k })
        } else if (k > 0) {
          carveLine(solid, trail, Wd, h, cs[k - 1]!.i, cs[k - 1]!.j, c.i, c.j, half)
          if (stretch) sites.push({ i: Math.round((cs[k - 1]!.i + c.i) / 2), j: Math.round((cs[k - 1]!.j + c.j) / 2), k })
        }
      }
    }
  }
  // A laid shape's small packs stand on its own road, half-way between two clearings (no room is cut for them).
  if (laid && stretch && STRETCHED_LAID.has(shape)) for (let k = 1; k <= n; k++) { const q = siteOnRoad(cs, k, Wd, h, solid, trail, laid.water); if (q) sites.push({ ...q, k }) }
  // The temple's chambers stand in crumbling walls.
  if (shape === 'rooms') for (const k of wallFace(solid, Wd, h, chambers)) masonry[k] = 2
  // The first visit's chain keeps the edge it had before the camp's rows were
  // added above it (#156): the boss's floor is the floor the opening fight was
  // tuned on; only the camp's own way opens it up (`carveCamp`).
  if (o.tutorial && !o.bare) solid.fill(1, 0, (CAMP_ROOM + 2) * Wd)
  // The Hollows' entrance hall: down from the start clearing to where the hero comes in.
  let hallStart: { i: number; j: number } | null = null
  if (hallRows) {
    const c = cs[0]!
    const hr = mulberry32((seed ^ HALL_SALT) >>> 0)
    carveDisc(solid, Wd, h, c.i, c.j, HOLLOWS_HALL_R, hr)
    carveDisc(solid, Wd, h, c.i, c.j + Math.round(hallRows / 2), HOLLOWS_HALL_R, hr)
    carveDisc(solid, Wd, h, c.i, c.j + hallRows, HOLLOWS_HALL_R - 0.6, hr)
    // …and never narrower than nine cells between them.
    carveRect(solid, Wd, h, c.i - 4, c.j + 1, c.i + 4, c.j + hallRows)
    carveLine(solid, trail, Wd, h, c.i, c.j + hallRows, c.i, c.j, 1.7)
    hallStart = { i: c.i, j: c.j + hallRows }
  }
  const startCell = hallStart ?? { i: cs[0]!.i, j: cs[0]!.j }

  // A side pocket for a secret chest, off one of the middle clearings.
  let secret: { x: number; z: number } | null = null
  let secretSlot: { k: number; side: number } | null = null
  const secretCells: number[] = []
  // The road as it runs before the secret's own path is cut.
  const road = trail.slice()
  const clearings: Clearing[] = cs.map((c, k) => ({
    x: (c.i + 0.5) * CELL, z: (c.j + 0.5) * CELL, r: c.r * CELL,
    role: k === 0 ? 'start' : k === n ? 'finale' : 'pack'
  }))
  if (def.secret && n >= 3) {
    const fromK = laid?.secretFrom ?? Math.max(1, Math.floor(n / 2))
    const from = cs[fromK]!
    const side = from.i - M > W / 2 ? -1 : 1
    const si = M + Math.max(6, Math.min(W - 7, from.i - M + side * 10))
    const sj = from.j - 2
    const rock = solid.slice()
    carveDisc(solid, Wd, h, si, sj, 2.6, rng)
    carveLine(solid, trail, Wd, h, from.i, from.j, si, sj, 1.1)
    // A small place off the road: the view keeps the scenery in front of it low.
    for (let k = 0; k < rock.length; k++) if (rock[k] && !solid[k]) secretCells.push(k)
    secret = { x: (si + 0.5) * CELL, z: (sj + 0.5) * CELL }
    secretSlot = { k: fromK, side }
    clearings.push({ x: secret.x, z: secret.z, r: 2.6 * CELL, role: 'secret' })
  }

  // Boulders and stumps inside the clearings: cover to fight round, never on
  // the trail and never in the middle. (A temple's chambers have their
  // columns; a built place has none.)
  const liquidAt = new Uint8Array(Wd * h)
  if (laid) for (const k of laid.water) liquidAt[k] = 1
  for (let k = 1; k < cs.length && shape !== 'rooms' && (!laid || laid.boulders); k++) {
    const c = cs[k]!
    const count = 2 + Math.floor(rng() * 3)
    for (let q = 0; q < count; q++) {
      const a = rng() * Math.PI * 2
      const d = c.r * (0.5 + rng() * 0.3)
      const i = Math.round(c.i + Math.cos(a) * d)
      const j = Math.round(c.j + Math.sin(a) * d)
      if (i < 3 || j < 3 || i >= Wd - 3 || j >= h - 3) continue
      let nearTrail = false
      for (let dj = -2; dj <= 2 && !nearTrail; dj++) {
        for (let di = -2; di <= 2; di++) if (trail[(j + dj) * Wd + i + di]) { nearTrail = true; break }
      }
      // Never in the lava or the void a layout opened round its ways.
      if (!nearTrail && !liquidAt[j * Wd + i]) solid[j * Wd + i] = 1
    }
  }

  // Packs.
  const packs: PackPlan[] = []
  for (let k = 1; k <= n; k++) {
    const c = clearings[k]!
    const last = k === n
    if (last) {
      packs.push({ x: c.x, z: c.z, r: c.r, kinds: [def.finale.leader, ...def.finale.with], finale: true, boss: def.finale.leader })
      continue
    }
    let size = def.pack[0] + Math.floor(rng() * (def.pack[1] - def.pack[0] + 1)) + (o.extra ?? 0)
    const kinds: string[] = []
    if (o.alt && o.tutorial && k === ALT_AMBUSH_SECTION) {
      // The ambush: nobody stands here yet. The raiders wait in the wagons (set down after the dressing, below).
      packs.push({ x: c.x, z: c.z, r: c.r, kinds: [], finale: false, boss: '', ambush: { kinds: [...ALT_AMBUSH_KINDS], x: c.x, z: c.z, carts: [] } })
      continue
    }
    if (o.alt && o.tutorial && k === ALT_SHAMAN_SECTION) {
      // The goblin shaman: nobody stands here either. It jumps out of the tall grass (`shaman.ts`; the room is laid out below).
      packs.push({ x: c.x, z: c.z, r: c.r, kinds: [], finale: false, boss: '', shaman: { hide: { x: c.x, z: c.z }, land: { x: c.x, z: c.z }, hedges: [] } })
      continue
    }
    if (o.alt && o.tutorial && ALT_PACKS[k]) {
      // The wolves lie at the den's far (north) end (owner, 2026-12-16): out of sight of the cart's archer, so the drake's strafe
      // and their charge come after that fight, not into it.
      // The two goblins stand north in their room, on the way to the bridge (owner, 2026-12-17: the dog led round them; now nobody
      // gets past them to the bridge).
      const up = k === ALT_DEN_SECTION ? ALT_DEN_PACK_UP * CELL : k === 1 ? ALT_GOBLINS_UP * CELL : 0
      packs.push({ x: c.x, z: c.z - up, r: c.r, kinds: [...ALT_PACKS[k]!], finale: false, boss: '', ...(ALT_DOOMED[k] ? { doomed: ALT_DOOMED[k] } : {}) })
      continue
    }
    if (hasMini && k === n - 1) {
      // The Brood Mother's arena: she is alone in it; her brood comes out of the ground.
      packs.push({ x: c.x, z: c.z - c.r * 0.15, r: c.r, kinds: [def.miniBoss!], finale: false, boss: '' })
      continue
    }
    if (o.tutorial && k === 1) {
      // Two plain goblins: something to learn the controls on. (The level proper turns them into the rush, #277: below.)
      kinds.push(def.kinds[0]!.kind, def.kinds[0]!.kind)
      size = 0
    } else if (o.tutorial && o.openingPack) size = o.openingPack
    let elites = 0
    // The horde (#169): the invaded zones, the Demon King's fortress and the rift are a power
    // fantasy — packs of about twice the size, with more elites in them the further on.
    const horde = !o.tutorial && (def.invaded || def.id === 'fortress' || def.id === 'rift')
    if (horde) size = Math.round(size * (def.id === 'fortress' && def.invaded ? 1 : HORDE_SIZE)) + (def.id === 'fortress' && def.invaded ? 0 : Math.floor((k / n) * HORDE_LATE))
    let eliteCap = horde ? 1 + Math.floor((k / n) * HORDE_ELITES) : 1
    // Half-way along the road, an old boss leads the pack (D85).
    if (def.midBoss && !o.tutorial && k === Math.ceil(n / 2)) {
      kinds.push(def.midBoss)
      elites = 1
      eliteCap = 1
      size = Math.max(1, size - 1)
    }
    for (let q = 0; q < size; q++) {
      let kind = weighted(rng, def.kinds)
      if (ENEMY_BY_ID[kind]?.rank === 'elite') {
        if (elites >= eliteCap) kind = def.kinds[0]!.kind
        else elites++
      }
      kinds.push(kind)
    }
    // The Hollows' three set fights (#EXT-2/#EXT-3): each section has its own trick, set by who stands in the pack.
    if (def.id === 'hollows' && !def.invaded && !o.tutorial && !o.bare && !o.alt && HOLLOWS_TRICKS[k]) for (const [at, kind] of HOLLOWS_TRICKS[k]!) if (kinds.length > at) kinds[at] = kind
    // The stretched first level's four with the key (#259): one of them is the fourth caravan guard, gone over to the raiders. He
    // takes a bandit's place (the first bandit, or the first of the four), in his guard's coat under a bandit's bandana.
    let turncoat: number | undefined
    if (o.alt && o.tutorial && !o.bare && k === n - 1 && kinds.length) {
      turncoat = Math.max(0, kinds.indexOf('bandit'))
      kinds[turncoat] = 'bandit'
    }
    packs.push({ x: c.x, z: c.z, r: c.r, kinds, finale: false, boss: '', ...(turncoat !== undefined ? { turncoat } : {}) })
  }
  // The first level's opening pack stands a little further up its clearing: it sees the hero later, so the cry for help and the
  // view of the cages come before the fight, not into it.
  // (The stretched first level's two goblins stand a little toward the way in instead: they see the hero as he comes up to their
  // room, owner 2026-12-12.)
  if (altFirst && packs[0] && !packs[0].ambush) {
    const d = Math.min(2.4, packs[0].r * 0.3)
    const l = Math.hypot(clearings[0]!.x - packs[0].x, clearings[0]!.z - packs[0].z) || 1
    packs[0].x += ((clearings[0]!.x - packs[0].x) / l) * d
    packs[0].z += ((clearings[0]!.z - packs[0].z) / l) * d
  } else if (o.tutorial && packs[0] && !packs[0].ambush) packs[0].z -= Math.min(3, packs[0].r * 0.4)
  // A hostile faction lies in wait in one of the middle clearings.
  if (o.ambush && packs.length >= 2) {
    const p = packs[Math.floor(rng() * (packs.length - 1))]!
    p.kinds.push(o.ambush, o.ambush)
  }

  // A secret is not signposted: no worn path leads to it.
  trail.set(road)

  // The tundra's frozen lake (the ring layout): an oval in the middle-left
  // between the first clearing and the last, which the road curves round.
  const lakeCells: number[] = []
  let lake: { x: number; z: number; r: number } | null = null
  if (shape === 'ring' && n >= 3) {
    const lj = (cs[1]!.j + cs[n - 1]!.j) / 2
    const li = M + W / 2 - 8
    const ry = Math.max(5, (cs[1]!.j - cs[n - 1]!.j) / 2 + 1)
    const rx = 7
    for (let j = Math.floor(lj - ry); j <= Math.ceil(lj + ry); j++) {
      for (let i = Math.floor(li - rx); i <= Math.ceil(li + rx); i++) {
        if (i < 3 || j < 3 || i >= Wd - 3 || j >= h - 3) continue
        const e = ((i - li) / rx) ** 2 + ((j - lj) / ry) ** 2
        if (e > 1) continue
        const k = j * Wd + i
        // Two cells of shore from the road and every clearing.
        let near = false
        for (const c of cs) if (Math.hypot(i - c.i, j - c.j) <= c.r + 2) { near = true; break }
        for (let dj = -2; dj <= 2 && !near; dj++) for (let di = -2; di <= 2; di++) if (trail[(j + dj) * Wd + i + di]) { near = true; break }
        if (near) continue
        lakeCells.push(k)
        solid[k] = 0
      }
    }
    lake = { x: (li + 0.5) * CELL, z: (lj + 0.5) * CELL, r: Math.max(rx, ry) * CELL }
  }

  // A trail of webs along the road from the entry to the mini-boss's arena: slow, small, a little off the line, so that whoever
  // follows them finds out what spun them (#241).
  const webs: Array<{ x: number; z: number; r: number }> = []
  if (hasMini) {
    const a0 = cs[0]!
    const a1 = cs[n - 1]!
    // Not on the spot the hero starts on, nor in the arena itself (the clearings nearly touch: most of the road lies inside them).
    const out = (i: number, j: number): boolean => Math.hypot(i - a0.i, j - a0.j) < a0.r * 0.8 || Math.hypot(i - a1.i, j - a1.j) < a1.r + 1
    let flip = 1
    for (let j = Math.floor(a0.j) - 4; j > a1.j + 8; j -= 4) {
      // The road's cell nearest the middle of this band, off the clearings.
      let best = -1
      let bd = 1e9
      for (let jj = j; jj > j - 3; jj--) for (let i = 3; i < Wd - 3; i++) {
        if (!road[jj * Wd + i] || solid[jj * Wd + i] || out(i, jj)) continue
        const d = Math.abs(i - (a0.i + (a1.i - a0.i) * ((a0.j - jj) / Math.max(1, a0.j - a1.j))))
        if (d < bd) { bd = d; best = jj * Wd + i }
      }
      if (best < 0) continue
      const bi = best % Wd
      const bj = (best - bi) / Wd
      const oi = bi + flip
      flip = -flip
      webs.push({ x: ((solid[bj * Wd + oi] ? bi : oi) + 0.5) * CELL, z: (bj + 0.5) * CELL, r: 1.3 })
    }
  }

  const fin = clearings[n]!
  // The reward chest waits behind the finale.
  const chest = { x: fin.x, z: fin.z - fin.r * 0.55 }
  const kind = new Uint8Array(Wd * h)
  for (const k of lakeCells) kind[k] = K_WATER
  // The lava round the Crags' tongues, the void round the Rift's islands, and their crossings.
  if (laid) {
    for (const k of laid.water) kind[k] = K_WATER
    for (const cr of laid.crossings) for (const k of cr.cells) kind[k] = cr.kind === 'bridge' ? K_BRIDGE : K_FORD
  }
  // The stretched first level's river (#279): from edge to edge, bridged where the road crosses it; a row wider under the ledge, whose
  // south face stands over it. Then the ledge: its west edge and its south edge are cliff, the ramp at its north end is the way up.
  let altRiver: RiverPlan | null = null
  let altBridge: CrossingPlan | null = null
  let altLedge: LedgePlan | null = null
  let altBear: BearPlan | null = null
  let altGnomeBridge: CrossingPlan | null = null
  if (altFirst) {
    const R = ALT_RIVER
    const L = ALT_LEDGE
    const wet = (i: number, j: number): void => { const k = j * Wd + i; solid[k] = 0; trail[k] = 0; kind[k] = K_WATER }
    for (let i = 2; i < Wd - 2; i++) {
      // Its banks wander (owner, 2026-12-15: the river was "insanely perfectly laid out"): `altRiverBanks` gives each column's south
      // edge (a spit of land into it, or a bay into the bank) and, west of the road, its north edge. Straight where the bridge, the
      // way under the ledge and the ledge's own cliff need it.
      const { north, south } = altRiverBanks(i)
      for (let dj = -R.half - Math.max(0, north); dj <= R.half + Math.max(0, south); dj++) {
        // A spit: the bank's own ground runs out into the water there.
        if (south < 0 && dj === R.half) { const k = (R.j + dj) * Wd + i; solid[k] = 0; trail[k] = 0; kind[k] = K_GROUND; continue }
        wet(i, R.j + dj)
      }
      // East of the cliff the river is a row wider under the north bank; a bay takes one more, a spit leaves that row ground.
      if (i >= L.cliff.i && north >= 0) wet(i, R.j - R.half - 1 - Math.max(0, north))
    }
    const cells: number[] = []
    for (let j = R.j - R.half; j <= R.j + R.half; j++) for (let i = R.bridge; i <= R.bridge + 1; i++) { const k = j * Wd + i; kind[k] = K_BRIDGE; trail[k] = 1; cells.push(k) }
    // The gnomes' little bridge (#294), two columns over the river's four wet rows there (the row under the north bank is water east
    // of the ledge's cliff).
    const gb: number[] = []
    for (let j = R.j - R.half - 1; j <= R.j + R.half; j++) for (let i = ALT_GNOMES.bridge; i <= ALT_GNOMES.bridge + 1; i++) { const k = j * Wd + i; solid[k] = 0; kind[k] = K_BRIDGE; gb.push(k) }
    altGnomeBridge = { kind: 'bridge', cells: gb, x: (ALT_GNOMES.bridge + 1) * CELL, z: (R.j + 0.5) * CELL, i0: ALT_GNOMES.bridge, i1: ALT_GNOMES.bridge + 1, j0: R.j - R.half - 1, j1: R.j + R.half }
    altRiver = { j0: R.j, amp: 0, fq: 0, ph: 0, half: R.half }
    altBridge = { kind: 'bridge', cells, x: (R.bridge + 1) * CELL, z: (R.j + 0.5) * CELL, i0: R.bridge, i1: R.bridge + 1, j0: R.j - R.half, j1: R.j + R.half }
    for (let j = L.cliff.j0; j <= L.cliff.j1; j++) { const k = j * Wd + L.cliff.i; solid[k] = 0; trail[k] = 0; kind[k] = K_CLIFF }
    for (let i = L.cliff.i + 1; i <= L.top.i1 + 1; i++) { const k = (L.top.j1 + 1) * Wd + i; solid[k] = 0; kind[k] = K_CLIFF }
    for (let j = L.ramp.j0; j <= L.ramp.j1; j++) for (let di = -1; di <= 1; di++) { const k = j * Wd + L.cliff.i + di; solid[k] = 0; kind[k] = K_RAMP }
    // (The edge's own cell is the ledge's origin: the ground is higher east of it; the ramp crosses it `t0` up the screen from there.)
    const oj = L.cliff.j0
    altLedge = {
      x: (L.cliff.i + 0.5) * CELL, z: (oj + 0.5) * CELL, r: 5.2 * CELL, ux: 1, uz: 0, d0: 0, t0: ((L.ramp.j0 + L.ramp.j1) / 2 - oj) * CELL,
      half: 1.55 * CELL, run: 1.7 * CELL, step: L.step, probe: Math.round(L.archers[1]) * Wd + Math.round(L.archers[0]), bank: true
    }
  }
  const cave = new Uint8Array(Wd * h)
  const sealed = new Uint8Array(Wd * h)
  const side = new Uint8Array(Wd * h)
  for (const k of secretCells) if (!solid[k]) side[k] = 1
  yield
  const features = addFeatures({ def, seed, w: Wd, h, solid, trail, kind, cave, sealed, side, cs, chest, secret, secretSlot, tutorial: !!o.tutorial, ...(o.alt && o.tutorial ? { stretched: true, den: ALT_DEN_SECTION } : {}), bare: !!o.bare, branches: M > 0, ...(laid?.loopSites.length ? { loopSites: laid.loopSites } : {}) })
  if (lake) features.ponds.push(lake)
  if (laid) features.crossings.unshift(...laid.crossings)
  if (altRiver && altBridge && altLedge) {
    // The four with the key look up only for a hero who can walk to them (they are seen across the pond from the long road).
    const keyPack = packs[ALT_SECTIONS - 2]
    if (keyPack) keyPack.walkWake = ALT_KEY_WALK_M
    features.rivers.push(altRiver)
    features.crossings.push(altBridge)
    features.ledges.push(altLedge)
    // The two archers on the ledge: a side pack at its post, held and loosed by the bridge's own scene (`gorge.ts`).
    features.optionalPacks.push({ x: ALT_LEDGE.archers[0] * CELL, z: ALT_LEDGE.archers[1] * CELL, r: 2, kinds: [CART_ARCHER.kind, CART_ARCHER.kind], levelOffset: 0, champion: false, post: true, gorge: true })
    // The stray rat on the road west (owner, 2026-12-15): a side pack of one, never a camp of the level's count.
    features.optionalPacks.push({ x: ALT_RAT.i * CELL, z: ALT_RAT.j * CELL, r: 0.5, kinds: ['strayRat'], levelOffset: 0, champion: false })
    // The sleeping bear and her cub in their den across the river (owner, 2026-12-16): a side pack that looks up only for a hero
    // who can walk to it; her golden chest behind her (`ALT_BEAR`).
    const B = ALT_BEAR
    features.optionalPacks.push({ x: B.bear.i * CELL, z: B.bear.j * CELL, r: 2, kinds: ['denBear', 'bearCub'], levelOffset: B.level, champion: false, walkWake: B.walkWake, bear: true })
    for (const [di, dj] of B.chest) {
      const ci = B.den.i + di
      const cj = B.den.j + dj
      const k = cj * Wd + ci
      // On the bank it is opened from the den's side (north): the water is south of it.
      const fk = k - Wd
      if (solid[k] || kind[k] !== K_GROUND || solid[fk] || kind[fk] !== K_GROUND) continue
      kind[k] = K_BLOCK
      features.chests.push({ id: features.chests.length, x: (ci + 0.5) * CELL, z: (cj + 0.5) * CELL, tier: 'gold', role: 'bear', sx: (ci + 0.5) * CELL, sz: (cj - 0.5) * CELL, door: -1, guard: -1 })
      break
    }
    // The gnomes' overseer (#294): a side pack of one that looks up only for a hero who can walk to him, and their bridge.
    if (altGnomeBridge) features.crossings.push(altGnomeBridge)
    features.optionalPacks.push({ x: ALT_GNOMES.overseer.i * CELL, z: ALT_GNOMES.overseer.j * CELL, r: 0.5, kinds: [OVERSEER_KIND], levelOffset: 0, champion: false, walkWake: ALT_GNOMES.walkWake })
    for (const r of ALT_GNOMES.rocks) kind[r.j * Wd + r.i] = K_BLOCK
    // The way down to her (2026-12-17): three rats at the dead (side packs of one), the ore rock in its niche, the signpost with
    // a skull at the corridor's mouth (a fork of no branch: nothing to open, only a warning).
    for (const r of B.rats) features.optionalPacks.push({ x: r.i * CELL, z: r.j * CELL, r: 0.3, kinds: ['strayRat'], levelOffset: 0, champion: false })
    kind[B.ore.j * Wd + B.ore.i] = K_BLOCK
    features.forks.push({ x: (B.sign.i + 0.5) * CELL, z: (B.sign.j + 0.5) * CELL, a: B.sign.a, branch: -1, boss: true })
    altBear = { rats: B.rats.map(r => { const c = B.corpses[r.on]!; return { x: r.i * CELL, z: r.j * CELL, cx: c.i * CELL, cz: c.j * CELL } }), corpses: B.corpses.map(q => ({ kind: q.kind, x: q.i * CELL, z: q.j * CELL, a: q.a })), x: B.den.i * CELL, z: B.den.j * CELL, r: B.den.r * CELL, way: { x: B.way[1]![0] * CELL, z: B.way[1]![1] * CELL } }
  }
  yield
  // The stretches' small packs (#playtest-weakspots): side packs, so they never count toward the win.
  if (sites.length) features.optionalPacks.push(...appetizerPacks(def, sites, { w: Wd, solid, kind, sealed }, [...features.optionalPacks, ...features.plates, ...features.chests], mulberry32((seed ^ STRETCH_SALT) >>> 0)))
  // The first visit's camp (#156, #182): on the boss's floor, its cage (right of the boss) a chest.
  const finalePack = packs.find(q => q.finale)
  const campCut = o.tutorial && !o.bare && finalePack ? placeCamp({ w: Wd, h, solid, trail, kind, sealed, boss: { x: finalePack.x, z: finalePack.z } }) : null
  if (campCut) features.chests.push({ id: features.chests.length, ...campCut.chest })
  // The chain gangs (#205, #215), on a stream of their own and BEFORE the set pieces (which would crowd the clearing). The big one
  // (five) beside the first camp, near the way in, its overseer in that camp; the small one (two) beside the last camp, the room
  // before the cart runs up to the King (owner). A clearing walled close round may have no room for a gang (its neighbours no longer
  // overlap it, #playtest-weakspots): then a nook is cut into the rock beside it, where the rock is thick enough that it opens onto
  // nothing else; and failing that the gang stands by another camp. The set pieces and the finds keep clear of both.
  const camps = packs.filter(q => !q.finale)
  const gangOn = o.rebels && !o.tutorial && !o.bare && camps.length > 0
  const gangSpots = { seed, w: Wd, h, solid, sealed, trail, kind, start: { x: (startCell.i + 0.5) * CELL, z: (startCell.j + 0.5) * CELL }, chests: features.chests }
  const gangAvoid = [...features.plates, ...features.caves.flatMap(c => [c, c.mouth]), ...(features.puzzle ? [features.puzzle.hint] : [])]
  const gangBy = (order: typeof camps, second?: { x: number; z: number; apart: number }): { site: RebelSite; pack: typeof camps[number] } | null => {
    for (const q of order) {
      let site = placeRebels(gangSpots, q, gangAvoid, second)
      if (!site && gangNook(q, { w: Wd, h, solid, kind, sealed, trail }, seed)) site = placeRebels(gangSpots, q, gangAvoid, second)
      if (site) return { site, pack: q }
    }
    return null
  }
  const big = gangOn ? gangBy(camps) : null
  let rebels: RebelSite | null = big?.site ?? null
  // (The first camp either way, gnomes or not: a visit with the gang and one without hold the same packs.)
  const gangPack = big?.pack ?? camps[0]
  // The gang's overseer: one goblin of its camp is bigger and in his own coat (#208). In the campaign's Hollows (a goblin roster; not
  // the invaded one) a camp without a plain goblin gets him as one more foe, so the gnomes always have their overseer and the camp
  // keeps its section's trick (the cook is the shaman, the bombers, the brutes: `sim/tricks.ts`); the same with the gang or without.
  if (def.id === 'hollows' && !o.tutorial && !o.bare && gangPack && !gangPack.finale && !gangPack.kinds.includes('goblinOverseer')) {
    const q = gangPack.kinds.indexOf('goblin')
    if (q >= 0) gangPack.kinds[q] = 'goblinOverseer'
    else if (def.kinds.some(e => e.kind === 'goblin')) gangPack.kinds.push('goblinOverseer')
  }
  if (rebels && big) {
    const rest = camps.filter(q => q !== big.pack).reverse()
    const more = gangBy(rest, { x: rebels.x, z: rebels.z, apart: 9 })
    if (more) rebels.more = more.site
  }
  const gangKeep = rebels ? [{ x: rebels.x, z: rebels.z }, ...(rebels.more ? [{ x: rebels.more.x, z: rebels.more.z }] : [])] : []
  // The place's set pieces (#120), on their own stream, before the relief
  // (each blocking one stands on a level pad) and before the herbs and the
  // ore (which keep off them). Clear of every place one goes to.
  const keep: Array<{ x: number; z: number; r: number; pack?: boolean }> = []
  for (const ch of features.chests) keep.push({ x: ch.x, z: ch.z, r: 2.4 }, { x: ch.sx, z: ch.sz, r: 1.6 })
  for (const p of features.plates) keep.push({ x: p.x, z: p.z, r: 1.6 })
  if (features.puzzle) keep.push({ x: features.puzzle.hint.x, z: features.puzzle.hint.z, r: 2 })
  for (const p of packs) keep.push({ x: p.x, z: p.z, r: p.finale ? 3 : 2.3, pack: true })
  // The trapdoor's pit (`TRAP_HOLE_R`) closes its ground when it opens: no wagon's cell may stand in it (a wagon is a pack's piece, but not here).
  if (rebels) keep.push({ x: rebels.x, z: rebels.z, r: 4.6 })
  if (rebels?.more) keep.push({ x: rebels.more.x, z: rebels.more.z, r: 4.6 })
  for (const p of features.optionalPacks) keep.push({ x: p.x, z: p.z, r: 2.3, pack: true })
  for (const cv of features.caves) keep.push({ x: cv.mouth.x, z: cv.mouth.z, r: 2 })
  for (const f2 of [...features.forks, ...features.signs]) keep.push({ x: f2.x, z: f2.z, r: 1.4 })
  // The cart's rails, and the landing at their stop.
  if (rideCells) for (let j = rideCells.j1 - 3; j <= rideCells.j0 + 1; j++) keep.push({ x: (rideCells.ti + 0.5) * CELL, z: (j + 0.5) * CELL, r: 2.2 })
  // A way off the road is a second route: a piece across it would cut the
  // loop and still leave every cell reachable by the road, so it keeps clear.
  for (const br of features.branches) {
    for (let q = 1; q < br.way.length; q++) {
      const a = br.way[q - 1]!
      const b = br.way[q]!
      const steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / CELL)
      for (let s = 0; s <= steps; s++) keep.push({ x: a.x + ((b.x - a.x) * s) / steps, z: a.z + ((b.z - a.z) * s) / steps, r: ZONE_BRANCHES[def.id].half + 1.5 })
    }
  }
  yield
  const dresser = makeDresser({ w: Wd, h, solid, trail, kind, sealed, side, start: startCell, keep, chests: features.chests })
  const invasion = def.invaded ? { ruins: INVASION[def.id].ruins, scars: INVASION[def.id].scars } : undefined
  if (!o.tutorial && !o.bare) dressPlace(dresser, { shape, rng: mulberry32((seed ^ DRESS_SALT) >>> 0), w: Wd, kind, cs, chambers, fixtures, ...(invasion ? { invasion } : {}) })
  // Cover on the way under the ledge (#279): two stacks of crates off the robbed wagons (`gorge.ts` reads them from the plan).
  const altCrates: Array<{ x: number; z: number }> = []
  // (Stood by hand: they stand IN the way, which is four cells wide there, where the dresser stands nothing.)
  if (altFirst) {
    // The camp by the landing (owner, 2026-12-15): ground opened south of it (counted with the crates, below), then the tent and the
    // fire stood there.
    for (let j = startCell.j + 1; j <= Math.min(h - 4, startCell.j + 4); j++) {
      for (let i = startCell.i - 3; i <= startCell.i + 5; i++) {
        const k = j * Wd + i
        if (solid[k]) { solid[k] = 0; kind[k] = K_GROUND }
      }
    }
    for (const [ci, cj] of ALT_LEDGE.crates) {
      const k = cj * Wd + ci
      if (solid[k] || kind[k] !== K_GROUND) continue
      kind[k] = K_BLOCK
      const at = { x: (ci + 0.5) * CELL, z: (cj + 0.5) * CELL }
      dresser.pieces.push({ kind: 'crates', ...at, a: 0, cells: [k] })
      altCrates.push(at)
    }
    dresser.settle()
    for (const p of ALT_CAMP) {
      for (const [di, dj] of p.at) if (dresser.stand(p.kind, startCell.i + di, startCell.j + dj, p.a, { clear: 0 })) break
    }
  }
  yield
  // (Before the camp: its room reshapes the ground the dresser has counted.)
  // (The stretched first level's ambush has its wall of wagons across the clearing after the ways are widened: see below.)
  // The long road after the ambush (stretched tutorial): where it runs, its wheels (alternately at one side and the other, a way two cells
  // wide kept between them), the purse between the first two, the cart across it near the three goblins' clearing.
  const altRoad = o.alt && o.tutorial && cs.length > ALT_AMBUSH_SECTION + 1
    ? { i: cs[ALT_AMBUSH_SECTION]!.i, top: Math.ceil(cs[ALT_AMBUSH_SECTION + 1]!.j + cs[ALT_AMBUSH_SECTION + 1]!.r), bottom: Math.floor(cs[ALT_AMBUSH_SECTION]!.j - cs[ALT_AMBUSH_SECTION]!.r) }
    : null
  const altPurses: PursePlan[] = []
  // The boat on the river (owner, 2026-12-15): in from past the east edge on the river's middle line, its bow to the bridge's east
  // side; what it carried on the bank east of the bridge's south end, picked up once it has broken there.
  const altBoat: BoatPlan | null = altFirst
    ? { x0: (Wd + 1) * CELL, z: (ALT_RIVER.j + 0.5) * CELL, x1: (ALT_RIVER.bridge + 2) * CELL + ALT_BOAT.half }
    : null
  const NOOK_BUFFER = 2
  if (altRoad) {
    const rb = altRoad.top + 2
    const rows = [rb + 4, rb + 7, rb + 10].filter(j => j <= altRoad.bottom - 2)
    rows.forEach((j, q) => { dresser.stand('wheelHeap', altRoad.i + (q % 2 ? 1 : -1), j, ((q * 1.3) % 3) - 1.5, { clear: 0 }) })
    altPurses.push({ x: (altRoad.i + 0.5) * CELL, z: (rb + 5.5 + 0.5) * CELL, gold: PURSE_GOLD })
    // An archer stands at his post just behind the cart (owner, 2026-12-12: someone to walk up to the cart for). A side pack of one:
    // he never counts toward the road, never leaves his post, and looses his first arrow as the cart begins to slide (`corridor.ts`).
    features.optionalPacks.push({ x: (altRoad.i + 0.5) * CELL + CART_ARCHER.side, z: (rb + 1) * CELL - CART_ARCHER.up, r: 2, kinds: [CART_ARCHER.kind], levelOffset: 0, champion: false, post: true })
  }
  // The goblin rush (#277, `rush.ts`): the first pack crouches in tall grass round the far rim of its clearing.
  // (Not on the stretched first level, owner 2026-12-12: its first fight is the two goblins by the carved stone again.)
  const rushPack = o.tutorial && !o.alt && !o.bare && packs[0] && !packs[0].ambush && !packs[0].finale ? packs[0] : null
  if (rushPack) {
    const startAt = { x: (cs[0]!.i + 0.5) * CELL, z: (cs[0]!.j + 0.5) * CELL }
    // Not over where the rune stone stood: the speared guard lies there in sight (`fallen.ts`), not hidden in the grass.
    const stone = features.stoneSpot
    const clearOfStone = (i: number, j: number): boolean => !stone || Math.hypot((i + 0.5) * CELL - stone.x, (j + 0.5) * CELL - stone.z) > 3.2
    const spots = rushSpots(rushPack, (i, j) => i > 0 && j > 0 && i < Wd - 1 && j < h - 1 && !solid[j * Wd + i] && !sealed[j * Wd + i] && clearOfStone(i, j), startAt)
    if (spots.length >= 4) {
      rushPack.kinds = spots.map(() => def.kinds[0]!.kind)
      rushPack.rush = spots
      const grng = mulberry32((seed ^ 0x6a55e1) >>> 0)
      for (const s of spots) {
        dresser.lay('tallGrass', s.x, s.z, grng() * Math.PI * 2)
        // A second clump beside each, so the goblin is hidden in a patch, not behind one tuft.
        const a = grng() * Math.PI * 2
        dresser.lay('tallGrass', s.x + Math.cos(a) * 0.9, s.z + Math.sin(a) * 0.9, grng() * Math.PI * 2)
      }
    }
  }
  // The shaman's room (the stretched first level, `shaman.ts`): its tall grass, and the patch the shaman hides in.
  const shamanPack = o.alt && o.tutorial && !o.bare ? packs.find(q => q.shaman) : undefined
  const shamanCtx = shamanPack && cs.length > ALT_SHAMAN_SECTION + 1
    ? { seed, w: Wd, h, solid, kind, sealed, trail, room: cs[ALT_SHAMAN_SECTION]!, from: cs[ALT_SHAMAN_SECTION - 1]!, to: cs[ALT_SHAMAN_SECTION + 1]! }
    : null
  if (shamanPack && shamanCtx) shamanPack.shaman = planShamanRoom(shamanCtx, dresser)
  const shamanRoom = shamanPack?.shaman?.room
  const camp = campCut ? dressCamp(dresser, { w: Wd, h, solid, kind, sealed, ...campCut }) : null
  yield
  for (const k of secretCells) masonry[k] = 0
  // The secret's pocket is a side place too: it lies a little above its clearing.
  const lobes = features.lobes.slice()
  if (secret && secretSlot) lobes.push({ x: secret.x, z: secret.z, r: 2.6 * CELL, k: secretSlot.k, lift: 0.35 })
  // The Peak's summit stands above every shelf and every way off the road.
  if (shape === 'spiral') lobes.push({ x: fin.x, z: fin.z, r: fin.r, k: n, lift: 1.2 })
  const start = { x: (startCell.i + 0.5) * CELL, z: (startCell.j + 0.5) * CELL }
  // Herbs (#88), on their own stream: nothing above moves for them.
  // Not on the very first visit (one thing at a time) nor on a bare chain.
  const spots = { seed, w: Wd, h, solid, sealed, trail, kind, start, chests: features.chests }
  // The first visit holds a little of the rest of the world (#178): two plants, one piece of the treasure map
  // (the plains' own, while it lies there) and a first ore node, each on its own stream so the opening's dice
  // fall as they did, and all of them clear of the camp.
  const cx0 = (i: number): number => (i + 0.5) * CELL
  // The camp's whole round of ground (its fire and caravan are set down there): a ring of points, not one.
  const campAvoid: Array<{ x: number; z: number }> = []
  if (campCut) {
    campAvoid.push(campCut.key, campCut.chest)
    for (let dj = -9; dj <= 9; dj += 2) for (let di = -9; di <= 9; di += 2) if (Math.hypot(di, dj) <= 9) campAvoid.push({ x: cx0(campCut.bi + di), z: cx0(campCut.bj + dj) })
  }
  // The gnomes' pocket (#294) holds their rocks and what they leave: no herb, piece or ore of the visit's own in it.
  if (altFirst) {
    const P = ALT_GNOMES.pocket
    for (let j = P.j0; j <= P.j1; j += 2) for (let i = P.i0; i <= P.i1; i += 2) campAvoid.push({ x: cx0(i), z: cx0(j) })
  }
  const herbs = o.bare ? [] : placeHerbs(spots, def.id, o.tutorial ? 2 : undefined, o.tutorial ? campAvoid : gangKeep)
  // The flower on the way down to the bear (2026-12-17), laid by hand.
  if (altBear && !o.bare) herbs.push({ x: cx0(ALT_BEAR.herb.i), z: cx0(ALT_BEAR.herb.j), kind: ALT_BEAR.herb.kind })
  // The treasure map (#89), after the herbs and on streams of their own too.
  const pieces = o.bare ? [] : placePieces(spots, o.pieces ?? [], [...herbs, ...campAvoid, ...gangKeep])
  // The plains' piece, while it lies on the first level, is the gnomes' to leave (#294): where their overseer stood, once he is down.
  if (altFirst && pieces[0]) pieces[0] = { ...pieces[0], x: ALT_GNOMES.piece.i * CELL, z: ALT_GNOMES.piece.j * CELL, gnomes: true }
  yield
  const end = clearings.find(c => c.role === 'finale') ?? clearings[clearings.length - 1]!
  const x = o.treasure && !o.tutorial && !o.bare ? placeTreasure({ ...spots, end: { x: end.x, z: end.z } }, [...herbs, ...pieces, ...gangKeep]) : null
  // Ore (#99), last of all and on its own stream: against the stone, off the
  // herbs, the pieces and the treasure, and (a solid rock) clear of every
  // place one goes to: a cave and its mouth, a plate, the hint stone, a pack.
  const named = [
    ...features.caves.flatMap(c => [c, c.mouth]), ...features.plates, ...features.optionalPacks,
    ...(features.puzzle ? [features.puzzle.hint] : []),
    // The top of a ledge is reached by its ramp: no ore stands on either.
    ...features.ledges.flatMap(l => [{ x: l.x, z: l.z }, { x: ((l.probe % Wd) + 0.5) * CELL, z: (Math.floor(l.probe / Wd) + 0.5) * CELL }])
  ]
  const oreAvoid = [...herbs, ...pieces, ...campAvoid, ...gangKeep, ...(x ? [x] : []), ...named]
  // The Whispering Woods open with Brann at an ore rock in the start clearing (`coach/woodsFolk.ts`): that rock first, within reach
  // of the start (no rock near enough, no Brann), then the visit's own outcrops clear of it.
  const brannRock = def.id === 'woods' && !o.tutorial && !o.alt && !o.bare
    ? placeOres({ ...spots, cave }, def.min, oreAvoid, 1, undefined, WOODS_ROCK_REACH)
    : []
  // The first level's gnomes' rocks (#294), laid by hand, last: theirs to mine, never the hero's.
  const gnomeOres: OrePlan[] = altFirst && !o.bare
    ? ALT_GNOMES.rocks.map(r => ({ x: cx0(r.i), z: cx0(r.j), kind: r.kind, sx: cx0(r.gi), sz: cx0(r.gj), gnome: true }))
    : []
  // The ore rock in its niche on the way down to the bear (2026-12-17): the hero's to mine (before the gnomes', whose places count from the end).
  const bearOre: OrePlan[] = altBear && !o.bare ? [{ x: cx0(ALT_BEAR.ore.i), z: cx0(ALT_BEAR.ore.j), kind: ALT_BEAR.ore.kind, sx: cx0(ALT_BEAR.ore.gi), sz: cx0(ALT_BEAR.ore.gj) }] : []
  const ores = o.bare ? [] : [...brannRock, ...placeOres({ ...spots, cave }, def.min, [...oreAvoid, ...brannRock, ...bearOre], o.tutorial ? 1 : undefined, o.tutorial ? features.puzzle?.hint ?? features.stoneSpot : undefined, undefined, brannRock.length), ...bearOre, ...gnomeOres]
  const altGnomes = gnomeOres.length && altGnomeBridge
    ? gnomePlanOf(gnomeOres.map((_, k) => ores.length - gnomeOres.length + k), (ALT_RIVER.j + ALT_RIVER.half + 1) * CELL)
    : null
  if (x) {
    // Its cell is its own, like any chest's (it stood on open ground with
    // nothing to stop a body walking into it).
    kind[Math.floor(x.z / CELL) * Wd + Math.floor(x.x / CELL)] = K_BLOCK
    features.chests.push({ id: features.chests.length, x: x.x, z: x.z, tier: 'gold', role: 'treasure', sx: x.x, sz: x.z + CELL, door: -1, guard: -1 })
  }
  // A cage (#100), last of all and on its own stream.
  const cage = o.cage && !o.tutorial && !o.bare ? placeCage(spots, [...herbs, ...pieces, ...ores, ...gangKeep, ...(x ? [x] : [])], def.id === 'temple' && finalePack ? { x: finalePack.x, z: finalePack.z } : undefined) : null
  if (cage) features.chests.push({ id: features.chests.length, ...cage.chest })
  // The Goblin King's prisoners (#269), by his floor; after everything else, so no other piece moves for it.
  const king = o.kingCage && !o.tutorial && !o.bare && finalePack
    ? placeKingCage(spots, finalePack, [...herbs, ...pieces, ...ores, ...gangKeep, ...(x ? [x] : []), ...(cage ? [cage.key] : [])])
    : null
  if (king) features.chests.push({ id: features.chests.length, ...king.chest })
  yield
  // A way two cells across from the start to every place one goes to, cut
  // through the rock where the layout left only a gap (`widen.ts`).
  // It runs before the relief is raised: a cliff it turns to ramp is ramp in the ground too.
  const cageKey = cage?.key ?? campCut?.key
  // The rock between the bear's den and the gnomes' pocket (#294) stays: each is reached its own way (the den by its corridor, the
  // pocket by its bridge), and a way cut between them would be a short cut into her den. (Kept as an ore keeps its stone.)
  const keepWall: number[] = []
  if (altFirst) for (let j = ALT_GNOMES.pocket.j0 - 2; j <= ALT_GNOMES.pocket.j1; j++) keepWall.push(j * Wd + ALT_GNOMES.pocket.i0 - 2)
  widenWays({ w: Wd, h, solid, kind, sealed, masonry, doors: features.doors, pieces: dresser.pieces, crossings: features.crossings, anchored: [...ores.map(q => Math.floor(q.z / CELL) * Wd + Math.floor(q.x / CELL)), ...keepWall] }, start,
    [...waysTo({ ...features, packs, herbs, pieces, ores, ...(cageKey ? { cageKey } : {}) }), ...(camp ? camp.spots : []), ...(rebels ? [{ x: rebels.x, z: rebels.z }] : [])])
  yield
  // The shaman's two thorn hedges, across the corridors in and on (after the widening: a way cut beside one would lead round it).
  if (shamanPack?.shaman && shamanCtx) {
    shamanPack.shaman.hedges = planHedges(shamanCtx, k => !!solid[k] || kind[k] === K_WATER || kind[k] === K_BLOCK || kind[k] === K_CLIFF || !!sealed[k])
  }
  let smashPiece: DressPlan | undefined
  let smashPiece2: DressPlan | undefined
  // The stretched first level's ambush: the clearing is shut across by a wall of wagons from rock to rock with the hatch for its gap, so that
  // the only way on is over it (`buildWall`); the broken cart beside the gap is the way on once the hatch has given way.
  if (o.alt && o.tutorial && cs.length > ALT_AMBUSH_SECTION + 1) {
    const q = packs.find(v => v.ambush)
    const a0 = cs[ALT_AMBUSH_SECTION - 1]!
    const a1 = cs[ALT_AMBUSH_SECTION + 1]!
    if (q?.ambush) {
      const sctx = { w: Wd, h, solid, kind, sealed, from: { i: Math.floor(a0.i), j: Math.floor(a0.j) }, to: { i: Math.floor(a1.i), j: Math.floor(a1.j) } }
      // The hatch's four cells meet at a corner: the corners nearest the clearing's middle, nearest first.
      const ci = q.x / CELL
      const cj = q.z / CELL
      const corners: Array<[number, number]> = []
      for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) corners.push([Math.round(ci) + di, Math.round(cj) + dj])
      corners.sort((x, y) => Math.hypot(x[0] - ci, x[1] - cj) - Math.hypot(y[0] - ci, y[1] - cj))
      for (const [hi, hj] of corners) {
        const wall = buildWall(dresser.pieces, sctx, hi, hj, CELL)
        if (!wall) continue
        q.ambush.x = hi * CELL
        q.ambush.z = hj * CELL
        q.ambush.carts = wall.carts
        smashPiece = wall.smash
        smashPiece2 = wall.smash2
        break
      }
    }
  }
  // The first visit (#194): a wooden palisade across the road walls the boss's floor off from the pack before it. Cut after the
  // ways are widened (a widening beside it would open a way round).
  let gate: GatePlan | undefined
  if (campCut && finalePack && packs.length >= 2) {
    const cut = placeGate({ w: Wd, h, solid, sealed, kind }, features.doors.length, { x: finalePack.x, z: finalePack.z, r: clearings[n]!.r }, { x: packs[packs.length - 2]!.x, z: packs[packs.length - 2]!.z, r: clearings[n - 1]!.r })
    if (cut) { features.doors.push(cut.door); gate = { door: cut.door.id, fence: cut.fence, pack: packs.length - 2, x: cut.door.x, z: cut.door.z } }
  }
  // The cart across that road, and the niche it slides into (cut after the ways were widened, so nothing widens round it): the road is three
  // cells wide there with rock either side; the niche lies beside the cart's left cells, shut in by rock above and below, so there is
  // no way round the cart into it, and nothing grows in it for the cart to clip. The cart's cells and the niche's are doors.
  let cart: CartPlan | undefined
  if (altRoad) {
    const { i } = altRoad
    const rb = altRoad.top + 2
    const cartCells: number[] = []
    const nookCells: number[] = []
    // The road is three columns wide here; rock beyond on the right and round the niche. The niche is two rows for the cart and two more
    // south of them, kept bare (the trees of the rock south of it would hang their crowns over the cart, seen from the south).
    for (let j = rb - 1; j <= rb + 2 + NOOK_BUFFER; j++) {
      for (let di = -(2 + CART_NOOK_CELLS); di <= -2; di++) solid[j * Wd + i + di] = 1
      solid[j * Wd + i + 2] = 1
    }
    for (let j = rb; j <= rb + 1; j++) for (let di = -1; di <= 1; di++) cartCells.push(j * Wd + i + di)
    for (let j = rb; j <= rb + 1 + NOOK_BUFFER; j++) {
      for (let q = 2; q <= 1 + CART_NOOK_CELLS; q++) { solid[j * Wd + i - q] = 0; nookCells.push(j * Wd + i - q) }
    }
    const cartId = features.doors.length
    const cx = (i + 0.5) * CELL
    features.doors.push({ id: cartId, cells: cartCells, x: cx, z: (rb + 1) * CELL, style: 'cart' })
    features.doors.push({ id: cartId + 1, cells: nookCells, x: cx - 3 * CELL, z: (rb + 1) * CELL, style: 'nook' })
    for (const k of cartCells) sealed[k] = cartId + 1
    for (const k of nookCells) sealed[k] = cartId + 2
    cart = { door: cartId, nook: cartId + 1, x: cx, z: (rb + 1) * CELL, a: Math.PI / 2, tx: cx - 3 * CELL }
  }
  yield
  // The stretched first level's ponds (`ALT_PONDS`): the ground between two rooms becomes water, which is seen over. After every
  // cut and every widening (water is no way round anything); never a door's cell, a wall or anything built.
  if (altFirst) {
    // (What stands or lies on open ground in a box keeps its cell and the cells round it dry.)
    const dry = [...herbs, ...pieces, ...ores, ...ores.map(q => ({ x: q.sx, z: q.sz })), ...features.chests.flatMap(q => [{ x: q.x, z: q.z }, { x: q.sx, z: q.sz }]), ...features.plates, ...dresser.pieces, ...(camp ? [camp.fire, ...camp.spots] : [])]
    for (const p of ALT_PONDS) {
      let n0 = 0
      let sx = 0
      let sz = 0
      for (let j = p.j0; j <= p.j1; j++) for (let i = p.i0; i <= p.i1; i++) {
        const k = j * Wd + i
        if (sealed[k] || masonry[k] || kind[k] !== K_GROUND) continue
        if (!solid[k] && dry.some(q => Math.abs(q.x / CELL - i - 0.5) < 1.5 && Math.abs(q.z / CELL - j - 0.5) < 1.5)) continue
        solid[k] = 0
        trail[k] = 0
        kind[k] = K_WATER
        n0++
        sx += i + 0.5
        sz += j + 0.5
      }
      if (n0) features.ponds.push({ x: (sx / n0) * CELL, z: (sz / n0) * CELL, r: (Math.max(p.i1 - p.i0, p.j1 - p.j0) + 1) * 0.5 * CELL })
    }
  }
  yield
  // The way out through the north rim of the boss's room, and the gate at its mouth (`exitGate.ts`). Last of the cuts: plain rock
  // nothing else uses, before the relief is raised (the way lies as flat as a road).
  const exitGate = o.bare ? null : planExitGate({ w: Wd, h, solid, kind, sealed, trail, cave, masonry }, cs[n]!,
    [...features.chests.flatMap(q => [{ x: q.x, z: q.z }, { x: q.sx, z: q.sz }]), ...(camp ? [camp.fire, ...camp.spots] : []), ...(cageKey ? [cageKey] : []), ...(king ? [king.key] : [])],
    EXIT_GATE_STYLE[def.theme])
  yield
  const height = buildRelief({
    seed, w: Wd, h, kind, trail, cs, lobes, ledges: features.ledges, dais: features.dais, rivers: features.rivers, crossings: features.crossings,
    relief: ZONE_RELIEF[def.id], tutorial: !!o.tutorial, guides
  })
  yield
  // The standing wheat (the field layout): the fields and the lanes between
  // them, off the paths; the side places (corners, caves, ways off the road)
  // stay bare, and so does water, a bridge, a chest's spot.
  let crop: Uint8Array | undefined
  if (shape === 'field') {
    crop = new Uint8Array(Wd * h)
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < Wd; i++) {
        const k = j * Wd + i
        if (solid[k] || road[k] || kind[k] !== K_GROUND || side[k] || cave[k] || sealed[k]) continue
        let inField = false
        for (const c of cs) if (Math.hypot(i - c.i, j - c.j) <= c.r + 0.5) { inField = true; break }
        if (!inField) {
          for (let q = 1; q < cs.length && !inField; q++) {
            const p = cs[q - 1]!
            const c = cs[q]!
            const L = Math.hypot(c.i - p.i, c.j - p.j) || 1
            const t = Math.max(0, Math.min(1, ((i - p.i) * (c.i - p.i) + (j - p.j) * (c.j - p.j)) / (L * L)))
            if (Math.hypot(i - (p.i + (c.i - p.i) * t), j - (p.j + (c.j - p.j) * t)) <= 2.9) inField = true
          }
        }
        if (inField) crop[k] = 1
      }
    }
  }
  const anyWall = masonry.some(v => v > 0)
  // The cart run: from the waiting cart's middle (two metres up the rails from their foot) to its stop; out onto the landing beside it.
  const ridePlan: RidePlan | undefined = rideCells
    ? {
        path: [(rideCells.ti + 0.5) * CELL, (rideCells.j0 + 0.5) * CELL - 1, (rideCells.ti + 0.5) * CELL, (rideCells.j1 + 0.5) * CELL],
        out: { x: (rideCells.ti + 0.5) * CELL + 1.6, z: (rideCells.j1 + 0.5) * CELL - 1.4 }
      }
    : undefined
  // An invaded zone's demon pylons (afterplay §3), last of all and on their
  // own stream: one in each section the hero fights through, on open ground
  // clear of everything else that stands or lies there.
  const pylons = def.invaded && !o.tutorial && !o.bare
    ? placePylons({ w: Wd, h, solid, trail: road, kind, sealed, cave, side, cs, packs },
      [...features.chests.flatMap(c => [{ x: c.x, z: c.z }, { x: c.sx, z: c.sz }]), ...features.plates, ...(features.puzzle ? [features.puzzle.hint] : []),
        ...features.caves.map(c => c.mouth), ...features.signs, ...features.forks, ...herbs, ...pieces, ...ores, ...ores.map(q => ({ x: q.sx, z: q.sz })),
        ...(x ? [x] : []), ...(cage ? [cage.key] : []), ...dresser.pieces],
      mulberry32((seed ^ PYLON_SALT) >>> 0))
    : []
  // A wagon the way-widening took down is no hiding place any more (the ambush keeps only those still standing).
  for (const p of packs) {
    if (!p.ambush) continue
    p.ambush.carts = p.ambush.carts.filter(c => dresser.pieces.some(q => q.kind === 'wagon' && q.x === c.x && q.z === c.z))
    // The cart on the left breaks up when the raiders jump out: its cells open and it lies about in small pieces.
    const left = p.ambush.carts.slice().sort((a, b) => a.x - b.x)[0]
    const chosen = smashPiece && p.ambush.carts.some(c => c.x === smashPiece!.x && c.z === smashPiece!.z) ? smashPiece : undefined
    const wp = chosen ?? (left ? dresser.pieces.find(q => q.kind === 'wagon' && q.x === left.x && q.z === left.z) : undefined)
    if (wp) p.ambush.smash = { x: wp.x, z: wp.z, a: wp.a, cells: [...wp.cells] }
    // …and the one on the hatch's other side with it (owner, 2026-12-12), where it still stands.
    const wp2 = smashPiece2 && wp && smashPiece2 !== wp && p.ambush.carts.some(c => c.x === smashPiece2!.x && c.z === smashPiece2!.z) ? smashPiece2 : undefined
    if (wp2) p.ambush.smash2 = { x: wp2.x, z: wp2.z, a: wp2.a, cells: [...wp2.cells] }
  }
  const dummy = o.tutorial ? features.firstDummy ?? placeDummy(solid, h, cs, features.chests, packs[0]!) : undefined
  // The second skill book (owner, 2026-12-16): hidden north-west of the broken-down caravan on the Chief's floor (`ALT_CAMP_BOOK`).
  let campBook: { x: number; z: number } | null = null
  if (altFirst && camp && !o.bare) {
    const near = (q: { x: number; z: number }): number => Math.hypot(q.x - camp.x, q.z - camp.z)
    const wagon = dresser.pieces.filter(q => q.kind === 'wagon').sort((a, b) => near(a) - near(b))[0]
    if (wagon) {
      const taken = new Set(dresser.pieces.flatMap(q => q.cells ?? []))
      const things = [...herbs, ...pieces, ...ores, ...features.chests]
      for (const [di, dj] of ALT_CAMP_BOOK.at) {
        const i = Math.floor(wagon.x / CELL + di)
        const j = Math.floor(wagon.z / CELL + dj)
        const k = j * Wd + i
        if (i < 3 || j < 3 || i >= Wd - 3 || j >= h - 3 || solid[k] || kind[k] !== K_GROUND || sealed[k] || taken.has(k)) continue
        const at = { x: (i + 0.5) * CELL, z: (j + 0.5) * CELL }
        if (things.some(q => Math.hypot(q.x - at.x, q.z - at.z) < 1.6)) continue
        campBook = at
        break
      }
    }
  }
  // Where the boat's supplies wash up: under the wreck, not on a flower.
  const lootAt = ALT_BOAT.loot.map(([i, j]) => ({ x: i * CELL, z: j * CELL }))
  const altLoot = altBoat ? lootAt.find(p => [...herbs, ...ores].every(q => Math.hypot(q.x - p.x, q.z - p.z) > 1.3)) ?? lootAt[0]! : null
  // The stretched first level's story (#255): the robbed caravan's guards, and what fell off its wagons along the road. Last of all
  // and on a stream of its own: nothing above moves for it, and nothing it lays blocks a cell.
  let fallen: FallenPlan | undefined
  let story: RoadStoryPlan | undefined
  const hatch = packs.find(p => p.ambush)?.ambush
  if (o.alt && o.tutorial && !o.bare && hatch && clearings.length > ALT_AMBUSH_SECTION + 2) {
    const tut = features.chests.find(q => q.role === 'tutorial')
    const at = (k: number): { x: number; z: number } => ({ x: clearings[k]!.x, z: clearings[k]!.z })
    const toGate = [{ x: hatch.x, z: hatch.z }]
    for (let k = ALT_AMBUSH_SECTION + 1; k < n; k++) toGate.push(at(k))
    if (gate) toGate.push({ x: gate.x, z: gate.z })
    const avoid: Array<{ x: number; z: number; r: number }> = [
      ...(dummy ? [{ ...dummy, r: 1.8 }] : []),
      // The gnomes' pocket and the bank where their bridge lands (#294).
      ...(altGnomes ? [{ x: altGnomes.overseer.x, z: altGnomes.overseer.z, r: 6 }, { x: altGnomes.south.x, z: altGnomes.south.z + CELL, r: 2.6 }] : []),
      // The shaman's room: its grass, and the two hedges.
      ...(shamanRoom ? [{ x: shamanRoom.x, z: shamanRoom.z, r: shamanRoom.r }] : []),
      ...features.plates.map(q => ({ x: q.x, z: q.z, r: 1.2 })),
      ...(features.puzzle ? [{ x: features.puzzle.hint.x, z: features.puzzle.hint.z, r: 2.6 }] : []),
      ...features.chests.filter(q => q !== tut).flatMap(q => [{ x: q.x, z: q.z, r: 1.4 }, { x: q.sx, z: q.sz, r: 1.0 }]),
      ...altPurses.map(q => ({ x: q.x, z: q.z, r: 1.0 })),
      // The boat's supplies by the bridge, and the skill book on the ledge.
      ...(altLoot ? [{ ...altLoot, r: 1.4 }] : []),
      ...(altFirst ? [{ x: ALT_BOOK.i * CELL, z: ALT_BOOK.j * CELL, r: 1.0 }] : []),
      ...(campBook ? [{ ...campBook, r: 1.0 }] : []),
      // The bear's den and the dead at its corridor's mouth.
      ...(altBear ? [{ x: altBear.x, z: altBear.z, r: altBear.r + 1.5 }, ...altBear.corpses.map(q => ({ x: q.x, z: q.z, r: 1.3 }))] : []),
      ...(cart ? [{ x: cart.x, z: cart.z, r: 2.9 }, { x: cart.tx, z: cart.z, r: 2.4 }] : []),
      ...(gate ? [{ x: gate.x, z: gate.z, r: 2.2 }] : []),
      ...herbs.map(q => ({ x: q.x, z: q.z, r: 0.9 })),
      ...ores.map(q => ({ x: q.x, z: q.z, r: 1.3 })),
      ...pieces.map(q => ({ x: q.x, z: q.z, r: 0.9 }))
    ]
    fallen = placeFallen({
      seed, w: Wd, h, solid, kind, sealed, start,
      chest: tut ? { x: tut.x, z: tut.z, sx: tut.sx, sz: tut.sz } : null,
      // He sits at the landing's far end, north of the first chest, where the corridor to the goblins begins, and speaks as the hero
      // passes (owner, 2026-12-12).
      // (Half-way along, since 2026-12-13: the first chest stands beside the road between the dummy and him, #Event-Analysis round 5 B.)
      corridor: { a: at(0), b: at(1), at: [0.5, 0.46, 0.54, 0.42, 0.58, 0.38] },
      // The guard on his back with a sword in him, on the way on north out of the goblins' room, in sight of their fight (owner, 2026-12-13).
      ...(altBridge ? { gutted: { x: altBridge.x, z: (ALT_RIVER.j + ALT_RIVER.half + 3.2) * CELL } } : {}),
      ...(features.stoneSpot ? { stone: { ...features.stoneSpot } } : {}),
      toHatch: [start, ...Array.from({ length: ALT_AMBUSH_SECTION - 1 }, (_, q) => at(q + 1)), { x: hatch.x, z: hatch.z }],
      toGate,
      ...(cart ? { cart: { x: cart.x, z: cart.z } } : {}),
      avoid
    }, dresser)
    // (The earth mounds of whatever digs under that road, #254, are gone: nobody read them as the Bore Mole's, owner 2026-12-12.)
    // And the rest of the road's story (#254): its signpost, the raiders' marks and trophies, the caravan's livery, its mule.
    const gp = gate ? packs[gate.pack] : undefined
    story = placeRoadStory({
      seed, w: Wd, h, solid, kind, sealed, start,
      toHatch: [start, ...Array.from({ length: ALT_AMBUSH_SECTION - 1 }, (_, q) => at(q + 1)), { x: hatch.x, z: hatch.z }],
      toGate,
      ...(cart ? { cart: { x: cart.x, z: cart.z } } : {}),
      ...(gp ? { gateClearing: { x: gp.x, z: gp.z, r: gp.r } } : {}),
      ...(gate && gp ? { gate: { x: gate.x, z: gate.z, from: { x: gp.x, z: gp.z }, fence: gate.fence } } : {}),
      ...(camp ? { camp: { x: camp.x, z: camp.z, fire: camp.fire, spots: camp.spots, cells: camp.cells } } : {}),
      avoid: [...avoid, ...fallen.guards.map(g => ({ x: g.x, z: g.z, r: 1.4 })), { x: hatch.x, z: hatch.z, r: 4.6 }, ...(gp ? [{ x: gp.x, z: gp.z, r: gp.r * 0.5 }] : [])]
    }, dresser)
  }
  return {
    ...(pylons.length ? { pylons } : {}),
    ...(crop ? { crop } : {}),
    ...(dresser.pieces.length ? { dressing: dresser.pieces } : {}),
    ...(anyWall ? { masonry } : {}),
    seed, w: Wd, h, solid, trail, kind, cave, sealed, side, height, clearings,
    start,
    packs,
    chest,
    secret,
    ...features,
    buildings: [],
    npcs: [],
    gates: [],
    herbs,
    ores,
    ...(cageKey ? { cageKey } : {}),
    ...(king ? { kingKey: king.key } : {}),
    ...(camp ? { camp } : {}),
    ...(rebels ? { rebels } : {}),
    ...(gate ? { gate } : {}),
    ...(exitGate ? { exitGate } : {}),
    ...(cart ? { cart } : {}),
    // The road's purse first, the wreck's supplies after it.
    ...(altPurses.length || altLoot ? { purses: [...altPurses, ...(altLoot ? [{ ...altLoot, gold: ALT_BOAT.gold, potions: ALT_BOAT.potions, wreck: true }] : [])] } : {}),
    ...(altBoat ? { boat: altBoat } : {}),
    ...(altBear ? { bear: altBear } : {}),
    ...(altGnomes ? { gnomes: altGnomes } : {}),
    ...(altFirst ? { books: [{ x: ALT_BOOK.i * CELL, z: ALT_BOOK.j * CELL, skill: ALT_BOOK.skill }, ...(campBook ? [{ ...campBook, skill: ALT_CAMP_BOOK.skill }] : [])] } : {}),
    ...(fallen ? { fallen } : {}),
    ...(story ? { story } : {}),
    ...(altFirst && altBridge ? { gorge: planGorge(altBridge, altCrates), vistas: ALT_VISTAS.map(v => ({ x: v.i * CELL, z: v.j * CELL, r: v.r * CELL, dx: v.dx, dz: v.dz, zoom: v.zoom })) } : {}),
    ...(webs.length ? { webs } : {}),
    ...(ridePlan ? { ride: ridePlan } : {}),
    pieces,
    // The first visit opens on a calm beat: a dummy to learn to fight on.
    ...(o.tutorial ? { dummy } : {})
  }
}

/** Metres a pylon keeps from anything else on the ground, and from its pack's middle. */
const PYLON_CLEAR = 2.2
const PYLON_PACK = 3

/** One demon pylon per section: the open cell, 3 × 3 of flat ground round it, nearest the clearing's ring. */
const placePylons = (
  p: { w: number; h: number; solid: Uint8Array; trail: Uint8Array; kind: Uint8Array; sealed: Uint8Array; cave: Uint8Array; side: Uint8Array; cs: ReadonlyArray<{ i: number; j: number; r: number }>; packs: readonly PackPlan[] },
  avoid: ReadonlyArray<{ x: number; z: number }>, rng: Rng
): Array<{ x: number; z: number }> => {
  const { w, h, solid, trail, kind, sealed, cave, side, cs, packs } = p
  const out: Array<{ x: number; z: number }> = []
  const open = (i: number, j: number): boolean => {
    if (i < 3 || j < 3 || i >= w - 3 || j >= h - 3) return false
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const k = (j + dj) * w + i + di
      if (solid[k] || kind[k] !== K_GROUND || sealed[k] || cave[k] || side[k]) return false
    }
    return !trail[j * w + i]
  }
  for (let k = 1; k < cs.length - 1; k++) {
    const c = cs[k]!
    const pack = packs[k - 1]
    const a0 = rng() * Math.PI * 2
    let best: { x: number; z: number } | null = null
    for (let t = 0; t < 120 && !best; t++) {
      const a = a0 + t * 2.399
      const r = c.r * (0.3 + (t % 8) * 0.1)
      const i = Math.round(c.i + Math.cos(a) * r)
      const j = Math.round(c.j + Math.sin(a) * r)
      if (!open(i, j)) continue
      const x = (i + 0.5) * CELL
      const z = (j + 0.5) * CELL
      if (pack && Math.hypot(pack.x - x, pack.z - z) < PYLON_PACK) continue
      if ([...avoid, ...out].some(q => Math.hypot(q.x - x, q.z - z) < PYLON_CLEAR)) continue
      best = { x, z }
    }
    if (best) out.push(best)
  }
  return out
}

/**
 * A random encounter on the world map (roadmap #67): a short stretch of the
 * region's own ground — a clearing to land in, then one clearing per pack up
 * the trail, the last of them the "finale" whose fall wins the fight. No
 * chests, no puzzles, no water: a quick fight, over in a minute. Seeded like
 * every other plan. `packs`: the enemies of each pack, the nearest first.
 */
export const generateEncounter = (packs: ReadonlyArray<readonly string[]>, seed: number, o: { escort?: boolean } = {}): ZonePlan => {
  const rng = mulberry32(seed)
  const w = 32
  const n = Math.max(1, packs.length)
  // An escort's road is longer: the caravan needs room to roll between ambushes.
  const step = o.escort ? 13 : 10
  const h = 15 + n * step
  const solid = new Uint8Array(w * h).fill(1)
  const trail = new Uint8Array(w * h)
  const cs: Array<{ i: number; j: number; r: number }> = []
  let ci = w / 2 + Math.round((rng() - 0.5) * 4)
  let cj = h - 7
  cs.push({ i: ci, j: cj, r: 4.2 })
  for (let k = 1; k <= n; k++) {
    const r = k === n ? 5.8 : 4.8
    cj -= step + Math.round(rng())
    ci = Math.max(Math.ceil(r) + 3, Math.min(w - Math.ceil(r) - 4, ci + Math.round((rng() - 0.5) * 10)))
    cs.push({ i: ci, j: cj, r })
  }
  for (let k = 0; k < cs.length; k++) {
    const c = cs[k]!
    carveDisc(solid, w, h, c.i, c.j, c.r, rng)
    if (k > 0) carveLine(solid, trail, w, h, cs[k - 1]!.i, cs[k - 1]!.j, c.i, c.j, o.escort ? 2.3 : 1.8)
  }
  // A boulder or two to fight round, off the trail.
  for (let k = 1; k < cs.length; k++) {
    const c = cs[k]!
    for (let q = 0; q < 2; q++) {
      const a = rng() * Math.PI * 2
      const i = Math.round(c.i + Math.cos(a) * c.r * 0.65)
      const j = Math.round(c.j + Math.sin(a) * c.r * 0.65)
      if (i < 3 || j < 3 || i >= w - 3 || j >= h - 3) continue
      let nearTrail = false
      for (let dj = -2; dj <= 2 && !nearTrail; dj++) for (let di = -2; di <= 2; di++) if (trail[(j + dj) * w + i + di]) { nearTrail = true; break }
      if (!nearTrail) solid[j * w + i] = 1
    }
  }
  const clearings: Clearing[] = cs.map((c, k) => ({
    x: (c.i + 0.5) * CELL, z: (c.j + 0.5) * CELL, r: c.r * CELL, role: k === 0 ? 'start' : k === n ? 'finale' : 'pack'
  }))
  const plans: PackPlan[] = []
  for (let k = 1; k <= n; k++) {
    const c = clearings[k]!
    const kinds = [...(packs[k - 1] ?? [])]
    // An escort's packs lie in wait beside the road, not on it.
    const side = o.escort ? (k % 2 ? 1 : -1) * c.r * 0.45 : 0
    plans.push({ x: c.x + side, z: c.z, r: c.r, kinds, finale: k === n, boss: '' })
  }
  widenWays({ w, h, solid, kind: new Uint8Array(w * h), sealed: new Uint8Array(w * h) }, clearings[0]!, plans)
  // The caravan's road: the start, then through each clearing to the far end.
  const caravan = o.escort ? { path: clearings.flatMap(c => [c.x, c.z]) } : undefined
  return {
    seed, w, h, solid, trail, kind: new Uint8Array(w * h), cave: new Uint8Array(w * h), sealed: new Uint8Array(w * h),
    side: new Uint8Array(w * h),
    height: new Float32Array((w + 1) * (h + 1)),
    ...noFeatures(),
    clearings,
    start: { x: clearings[0]!.x, z: clearings[0]!.z },
    packs: plans,
    chest: null,
    secret: null,
    buildings: [],
    npcs: [],
    gates: [],
    ...(caravan ? { caravan } : {})
  }
}

/** The colosseum: one ring, gates all round it. */
/**
 * The colosseum's wall: every rock cell whose middle lies within `ARENA_BLOCK_R` cells of the centre is a cut block of the wall
 * (`masonry`), so the sand is ringed by one even wall, and the stands (`gfx/arenaCrowd.ts`) rise from `ARENA_STANDS_R` metres, past
 * the outermost corner of any of those blocks.
 * (The stands' podium face stands just past the farthest point the hero can reach (a walkable cell's outer corner, 16.07 m); the cut
 * blocks that lie in front of it are low, and the ones that poke through it vanish into its body.)
 */
export const ARENA_BLOCK_R = 11.6
export const ARENA_STANDS_R = 16.3

export const generateArena = (seed: number): ZonePlan => {
  const rng = mulberry32(seed)
  const w = 30
  const h = 30
  const solid = new Uint8Array(w * h).fill(1)
  const trail = new Uint8Array(w * h)
  const R = 10
  // A true circle here: an arena has walls, not a tree line.
  for (let j = 2; j < h - 2; j++) for (let i = 2; i < w - 2; i++) if (Math.hypot(i + 0.5 - w / 2, j + 0.5 - h / 2) <= R) solid[j * w + i] = 0
  const masonry = new Uint8Array(w * h)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (solid[j * w + i] && Math.hypot(i + 0.5 - w / 2, j + 0.5 - h / 2) <= ARENA_BLOCK_R) masonry[j * w + i] = 1
  const gates: Array<[number, number]> = []
  const off = rng() * Math.PI
  for (let k = 0; k < 6; k++) {
    const a = off + (k / 6) * Math.PI * 2
    gates.push([(w / 2 + Math.cos(a) * (R - 1.6)) * CELL, (h / 2 + Math.sin(a) * (R - 1.6)) * CELL])
  }
  return {
    seed, w, h, solid, trail, kind: new Uint8Array(w * h), cave: new Uint8Array(w * h), sealed: new Uint8Array(w * h),
    side: new Uint8Array(w * h),
    masonry,
    // The colosseum's sand is raked flat.
    height: new Float32Array((w + 1) * (h + 1)),
    ...noFeatures(),
    clearings: [{ x: (w / 2) * CELL, z: (h / 2) * CELL, r: R * CELL, role: 'finale' }],
    start: { x: (w / 2) * CELL, z: (h / 2) * CELL },
    packs: [],
    chest: { x: (w / 2) * CELL, z: (h / 2) * CELL },
    secret: null,
    buildings: [],
    npcs: [],
    gates
  }
}
