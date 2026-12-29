import {
  AdditiveBlending, BufferGeometry, CircleGeometry, Color, Float32BufferAttribute, Fog, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial,
  PlaneGeometry, Quaternion, RingGeometry, ShaderMaterial, UniformsLib, UniformsUtils, Vector3, type Object3D, type Scene
} from 'three'
import type { LiquidId } from '../data/zones'
import type { ChestTier } from '../data/loot'
import { OPEN_TIME } from '../sim/interact'
import { sfx } from '../audio/sfx'
import { sceneQuality } from '../engine/quality'
import { CELL, colliderDist, createGrid, type Grid } from '../sim/grid'
import { mulberry32 } from '../sim/rng'
import type { SimEvent } from '../sim/types'
import type { ChestState, Sim } from '../sim/world'
import { fillGrid, type ZonePlan } from '../sim/zoneGen'
import { K_BRIDGE, K_FORD, K_WATER } from '../sim/zoneFeatures'
import { pushHud } from '../state/hud'
import { celVC, celVCInst, glowVC, outlineMat, setCelMood } from './cel'
import { cap, dome, ell, lineOf, merge, paint, paintBy, rbox, rcone, rcyl, rock, sph, torus, xform } from './kit'
import { LIQUIDS, WATER_Y, wetCell, type Theme } from './terrain'
import { groundAt } from './ground'
import { grain, minedMarks } from './minedRock'
import { TRAP_HOLD_OPEN, TRAP_HOLD_S, TRAP_SIZE } from '../data/altTutorial'
import type { Vfx } from './vfx'
import { DummyProp } from './dummyProp'
import { DEMO_DUMMY_KIND } from '../coach/dummy'
import { withParts, type TownParts } from './sculpt/townParts'
import { block, boulder, post, sculptProp } from './sculpt/propDraw'
import { PylonProps } from './pylonProp'
import { HedgeProps } from './hedgeProp'
import { ExitGateProp } from './exitGateProp'
import { RoadProps } from './roadProps'
import { SCAR_R } from '../sim/invasion'
import { mapPieceGeometry, plantGeometry, skillBookGeometry } from './plants'
import { PLANT_BY_ID, herbBeckons, isPlant, type PlantId } from '../data/plants'
import { BECKON_LIFT, BECKON_MOTE_S, BECKON_RING_S, BECKON_SHAFT_BACK, makeBeckon, showBeckon, stepBeckon, type Beckon } from './herbBeckon'

/** The treasure map's scraps call in the gold of their seal (`makeBeckon` warms it toward sunlight). */
const MAP_PIECE_LIGHT = '#ffc83a'
/** The skill book's view among the herbs (no map piece is ever called this). */
const BOOK_VIEW = '#book'
import { ORE_LOOK, isOre } from '../data/ores'
import { KEY_DROP_T } from '../sim/camp'
import { MINE_TIME } from '../sim/ores'
import { cageOf } from '../data/cages'
import { markStill, splitByTile } from './cull'
import type { Slice } from '../engine/slicer'
import { drawnPiece, piecePalette, setPiece, wagonBase, type PieceGeo, type PiecePalette } from './setPieces'
import { BODY_H, GROUND_H, LEVEL_PROP_ROLE, SOLID_TOL, type LevelPropKind, type PropRole } from './propRoles'
import { footOf, footPoints, spillOf } from './footprint'
import { dropBuried } from './buried'
import { dropUnseen } from './unseen'
import { DRESS_ROLE, type DressKind, type DressPlan } from '../sim/dressing'
import { CHEST_HINGE, CHEST_LOOK, chestGeo, chestMats, type ChestGeo } from './chest'

/** Side of a tile of the merged props and the water, metres: the bake's own (30 until 2026-12-26, and one sack in view drew half a level's). */
const PROP_TILE = 7.5

/**
 * ─── What stands in a zone beside its scenery (roadmap #54–#59) ──────────────
 *
 * Chests that open, pressure plates and their carved hint stone, the rocks
 * that seal a hidden pocket and crumble when its puzzle is solved, bridges and
 * stepping stones, reeds and lily pads, the mouth of a cave, the skulls by a
 * champion's path, and the water itself.
 *
 * The sim owns every rule; this only draws the plan and answers its events.
 * Cost: one draw for the water, three for everything that never moves (merged
 * once), four per chest, three per plate, and two per sealed pocket.
 */

const P = (g: BufferGeometry, hex: string, p?: [number, number, number], r?: [number, number, number], s?: number | [number, number, number]): BufferGeometry =>
  xform(paint(g, hex), p, r, s ?? 1)

// ─── The hint stone's body ───────────────────────────────────────────────────
/** How far the slab leans back (rad about x), how high its foot sits, how far forward of the cell centre. */
export const HINT_TILT = -0.66
export const HINT_LIFT = 0.2
export const HINT_FRONT = 0.12
/** The slab, in its own frame before the lean: width by 1.3 tall by 0.2 thick, foot at y −0.05. */
export const HINT_SLAB = { h: 1.3, t: 0.2, y: 0.6 }
export const hintWidth = (n: number): number => 0.74 * n + 0.4

/**
 * The stone's rock and slab, at ground 0. The heap it leans on sits wholly
 * BEHIND the leaning slab's back face (`hintStone.test.ts` checks every vertex:
 * squeezing it into its cells once pushed it out through the carved face); the
 * stones at its feet only touch the slab's bottom edge.
 */
export const hintStoneParts = (x: number, z: number, n: number): { rocks: BufferGeometry[]; slab: BufferGeometry; frame: BufferGeometry } => {
  const wide = hintWidth(n)
  const own = [
    // The heap: low, long and set back under the lean.
    P(rock(0.7, 23, 9, 7), '#7c7a84', [x, 0.12, z - 0.6], [0, 0, 0], [2.6, 0.75, 0.42]),
    ...[-1, 1].map(sx => P(rock(0.34, 29 + sx, 8, 6), '#6e6c78', [x + sx * 1.55, 0.06, z + 0.3], [0, 0.3 * sx, 0], [1.4, 0.35, 1])),
    P(rock(0.3, 5, 8, 6), '#8a8892', [x - wide / 2 - 0.05, 0.14, z + 0.2]),
    P(rock(0.26, 9, 8, 6), '#6e6c78', [x + wide / 2 + 0.05, 0.12, z + 0.22]),
    // A low stone at its foot, out to the edge of what stops a body (`ROUND_R`).
    P(rock(0.34, 17, 8, 6), '#7c7a84', [x, 0.03, z + 0.5], [0, 0.2, 0], [1.6, 0.25, 0.7])
  ]
  /** The same stones out of the sculpts (roadmap #311), a little smaller: each stays inside the drawn one's room. */
  const struck = [
    boulder([1.7, 0.49, 0.27], '#7c7a84', [x, 0.12, z - 0.6]), ...[-1, 1].map(sx => boulder([0.44, 0.12, 0.32], '#6e6c78', [x + sx * 1.55, 0.06, z + 0.3], [0, 0.3 * sx, 0])),
    boulder([0.28, 0.28, 0.28], '#8a8892', [x - wide / 2 - 0.05, 0.14, z + 0.2]), boulder([0.24, 0.24, 0.24], '#6e6c78', [x + wide / 2 + 0.05, 0.12, z + 0.22]),
    boulder([0.5, 0.085, 0.22], '#7c7a84', [x, 0.03, z + 0.5], [0, 0.2, 0])
  ]
  const rocks = struck[0] ? struck.flatMap(g => g!) : own
  const slab = P(rbox(wide, HINT_SLAB.h, HINT_SLAB.t, 0.22, 10, 8), '#a6a4b0', [0, HINT_SLAB.y, 0])
  xform(slab, [0, 0, 0], [HINT_TILT, 0, 0])
  xform(slab, [x, HINT_LIFT, z + HINT_FRONT])
  const frame = P(rbox(wide + 0.14, 0.14, 0.24, 0.4, 8, 6), '#6e6c78', [0, 1.28, 0])
  xform(frame, [0, 0, 0], [HINT_TILT, 0, 0])
  xform(frame, [x, HINT_LIFT, z + HINT_FRONT])
  return { rocks, slab, frame }
}

// ─── The water's surface ─────────────────────────────────────────────────────
//
// A flat sheet over every wet cell and one cell past it (it runs under the
// bank, which is the ground rising through it). Each vertex knows how near
// the bank it is (`aShore`: 0 in open water, 1 on dry land), and the shader
// draws three cel tones from that: deep in the middle, shallow by the bank and
// a foam line where the two meet the ground. Highlights drift across it.

const WATER_VERT = /* glsl */`
#include <common>
#include <fog_pars_vertex>
attribute float aShore;
varying float vShore;
varying vec2 vW;
void main() {
  vShore = aShore;
  #include <begin_vertex>
  vW = (modelMatrix * vec4(transformed, 1.0)).xz;
  #include <project_vertex>
  #include <fog_vertex>
}
`

const WATER_FRAG = /* glsl */`
#include <common>
#include <fog_pars_fragment>
uniform float uTime;
uniform vec3 uDeep;
uniform vec3 uShallow;
uniform vec3 uGlint;
uniform vec3 uFoam;
uniform vec3 uCrust;
uniform vec3 uAmbient;
uniform float uFoamAt;
uniform float uShallowAt;
uniform float uWobble;
uniform float uCrustK;
varying float vShore;
varying vec2 vW;
void main() {
  vec2 p = vW * 0.55;
  float t = uTime;
  float a = sin(p.x * 2.3 + t * 0.9 + sin(p.y * 1.7 - t * 0.4) * 1.4);
  float b = sin(p.y * 3.1 - t * 0.7 + sin(p.x * 1.3 + t * 0.3) * 1.6);
  // Two tones: deep in the middle, shallow toward the bank, a wavy line between.
  vec3 col = mix(uDeep, uShallow, smoothstep(uShallowAt, uShallowAt + 0.04, vShore + 0.05 * a));
  // Slabs of cooled crust drifting on lava.
  float cr = sin(p.x * 1.9 + t * 0.22 + sin(p.y * 2.3) * 1.2) * sin(p.y * 1.7 - t * 0.16 + sin(p.x * 2.1) * 1.3);
  col = mix(col, uCrust, smoothstep(0.42, 0.47, cr) * uCrustK);
  // Highlights: thin bright streaks that drift.
  col = mix(col, uGlint, smoothstep(0.83, 0.87, a * b) * 0.9);
  // Foam: a ripple a little way out, and the line along the bank.
  float w = uWobble * (0.035 * sin(vW.x * 2.9 + t * 1.8) + 0.03 * sin(vW.y * 3.3 - t * 1.4));
  float out1 = uFoamAt - 0.15 + 0.035 * sin(t * 0.9 + vW.x * 0.7 + vW.y * 0.5);
  float ripple = smoothstep(out1, out1 + 0.02, vShore + w) - smoothstep(out1 + 0.045, out1 + 0.065, vShore + w);
  col = mix(col, uFoam, ripple * 0.55);
  col = mix(col, uFoam, smoothstep(uFoamAt, uFoamAt + 0.025, vShore + w));
  gl_FragColor = vec4(col * uAmbient, 1.0);
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`

/** Past the grid a river runs on this many cells (the land sheet's own reach). */
const RIVER_REACH = 18

// ─── Mist (the Whisperwood, #120) ────────────────────────────────────────────
//
// A soft disc: thickest in its middle, fading to nothing at its edge, its
// edge rippling a little so no patch is a perfect circle.

const MIST_VERT = /* glsl */`
#include <common>
#include <fog_pars_vertex>
varying vec2 vUv;
void main() {
  vUv = uv;
  #include <begin_vertex>
  #include <project_vertex>
  #include <fog_vertex>
}
`

const MIST_FRAG = /* glsl */`
#include <common>
#include <fog_pars_fragment>
uniform vec3 uColor;
uniform float uOpacity;
varying vec2 vUv;
void main() {
  vec2 p = vUv - 0.5;
  float d = length(p) * 2.0 + 0.08 * sin(atan(p.y, p.x) * 5.0);
  gl_FragColor = vec4(uColor, uOpacity * (1.0 - smoothstep(0.15, 1.0, d)));
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`

// ─── Chests ──────────────────────────────────────────────────────────────────

const CHEST_RING: Record<ChestTier, string> = { wood: '#ffd84a', iron: '#9fdcff', gold: '#ffe9a8' }

/** An ore outcrop (#99): the rock, and the vein that is gone once mined. */
interface OreView {
  id: number
  root: Group
  vein: Group
  /** What is left where the vein was. */
  mined: Group
  x: number
  z: number
  glow: string
  glint: number
  /** Seconds of the pickaxe's knocks left (a little jolt and chips per swing). */
  knockT: number
  /** A scene piece's swing (the first level's gnomes, #294): no shake, fewer chips, heard only near. */
  soft: boolean
}

/** What the first level's gnomes leave (#294): a heap of nuggets, fallen where their overseer stood. */
interface HeapView {
  k: number
  root: Group
  x: number
  z: number
  glint: number
  color: string
}

interface HerbView {
  id: number
  /** A herb, or a piece of the treasure map (#89, `piece` its id). */
  kind: PlantId | 'piece'
  piece?: string
  /** A boss's scrap falling (#203): seconds since it was let go (-1: not falling). */
  dropT?: number
  root: Group
  x: number
  z: number
  /** Seconds since it was picked (-1: still growing). */
  popT: number
  /** Seconds to its next glint, and its own sway phase. */
  glint: number
  phase: number
  /** Its light, where a herb calls to be picked (`herbBeckon.ts`: the first level and the Sunford Plains). */
  beckon?: Beckon
}
/** Herbs are drawn a little larger than life, to be seen from the camera. */
const HERB_SCALE = 1.55
/** The hop of a picked herb (s), and a glint every few seconds. */
const HERB_POP = 0.38
const HERB_GLINT = 2.6
/** How high a carried chest rides (its bottom over the thief's head, m). */
const CARRY_LIFT = 0.92
/** How high over a chest its reward badges stand (m). */
export const CHEST_BADGE_Y = 1.75
/** An opened chest's inner light holds this long (its finds come out in it), then sinks away over GLOW_FADE (s). */
export const GLOW_HOLD = 1.9
export const GLOW_FADE = 0.8

/** The chest (`chest.ts`), and what shows when its lid lifts: a heap of light. */
const chestSet = (tier: ChestTier): ChestGeo & { glow: BufferGeometry } =>
  ({ ...chestGeo(tier), glow: merge([P(dome(0.36, Math.PI / 2, 10, 5), CHEST_LOOK[tier].glow, [0, 0.40, 0], [0, 0, 0], [1.08, 0.5, 0.70])]) })

interface ChestView {
  id: number
  tier: ChestTier
  root: Group
  lid: Group
  glow: Mesh
  /** 0 shut .. 1 thrown back; `aim` is where the lid is going. */
  open: number
  aim: number
  /** Seconds since the lid began to lift (the anticipation shake). */
  liftT: number
  /** Seconds since it popped open (-1: it has not). */
  popT: number
  /** Appearing from behind a door: 0..1. */
  show: number
  /** Seconds to the next idle glint. */
  glint: number
  x: number
  z: number
  /** A cage (#100). The people in it are units of their own (`sim/cages.ts`). */
  cage?: boolean
}

// ─── Plates ──────────────────────────────────────────────────────────────────

/** Each plate's own colour (and shape: colour is never the only clue). */
const SYMBOL_COLOR = ['#ff5a5a', '#4aa8ff', '#6adf6a', '#ffd24a']

/** One straight stroke of a rune, from (x0, y0) to (x1, y1), `t` thick, flat facing +Z. */
const stroke = (x0: number, y0: number, x1: number, y1: number, t: number): BufferGeometry => {
  const g = new PlaneGeometry(Math.hypot(x1 - x0, y1 - y0) + t * 0.6, t)
  g.rotateZ(Math.atan2(y1 - y0, x1 - x0))
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0)
  return g
}

/**
 * A rune facing +Z, about `r` across (#120: the old ring, triangle, square
 * and cross read as a UI kit, not a temple's lock): a sun-sigil, Algiz,
 * Othala and Tiwaz, each its own shape (colour is never the only clue).
 * Strokes of one rune that cross are one colour in one plane: they draw the
 * same pixels, so they never flicker.
 */
const symbolGeo = (n: number, r: number): BufferGeometry => {
  const t = r * 0.22
  const parts: BufferGeometry[] = []
  if (n === 0) {
    // The sun-sigil: a ring with four rays.
    parts.push(new RingGeometry(r * 0.38, r * 0.58, 24))
    for (let q = 0; q < 4; q++) {
      const a = (q / 4) * Math.PI * 2 + Math.PI / 4
      parts.push(stroke(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05, t))
    }
  } else if (n === 1) {
    // Algiz: a stave with two arms raised.
    parts.push(stroke(0, -r, 0, r, t), stroke(0, 0.05 * r, -r * 0.7, r * 0.85, t), stroke(0, 0.05 * r, r * 0.7, r * 0.85, t))
  } else if (n === 2) {
    // Othala: a diamond on two legs.
    const top: [number, number] = [0, r]
    const lft: [number, number] = [-r * 0.55, r * 0.35]
    const rgt: [number, number] = [r * 0.55, r * 0.35]
    const bot: [number, number] = [0, -r * 0.3]
    parts.push(stroke(...top, ...lft, t), stroke(...top, ...rgt, t), stroke(...lft, ...bot, t), stroke(...rgt, ...bot, t))
    parts.push(stroke(...bot, -r * 0.6, -r, t), stroke(...bot, r * 0.6, -r, t))
  } else {
    // Tiwaz: the spear, with a bar across its shaft.
    parts.push(stroke(0, -r, 0, r, t), stroke(0, r, -r * 0.62, r * 0.38, t), stroke(0, r, r * 0.62, r * 0.38, t), stroke(-r * 0.35, -r * 0.45, r * 0.35, -r * 0.45, t))
  }
  const g = merge(parts)
  for (const p of parts) p.dispose()
  return g
}

/** The carved marks round a plate's rim, about `r` out: eight short ticks. */
const rimTicks = (r: number): BufferGeometry => {
  const parts: BufferGeometry[] = []
  for (let q = 0; q < 8; q++) {
    const a = (q / 8) * Math.PI * 2 + Math.PI / 8
    parts.push(stroke(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86, Math.cos(a) * r, Math.sin(a) * r, r * 0.07))
  }
  const g = merge(parts)
  for (const p of parts) p.dispose()
  return g
}

interface PlateView {
  id: number
  root: Group
  mat: MeshBasicMaterial
  halo: Mesh
  /** The ground's height under it. */
  gy: number
  color: Color
  /** 0 dark .. 1 lit, eased. */
  lit: number
  aim: number
  /** Pressed down, springing back. */
  press: number
  /** A wrong step's red blink. */
  wrong: number
  x: number
  z: number
}

interface HintGlyph { mat: MeshBasicMaterial; color: Color; plate: number; lit: number }

// ─── Sealed pockets ──────────────────────────────────────────────────────────

interface KeyView { root: Group; x: number; z: number; glint: number; dropT: number }

interface DoorView {
  id: number
  mesh: InstancedMesh
  line: InstancedMesh
  /** Per rock: place, turn, size, and when it starts to sink. */
  rocks: Array<{ x: number; z: number; rot: number; s: number; delay: number; dust: boolean }>
  /** Seconds since the door began to open (-1: shut). */
  t: number
  /** Seconds until it starts (the solved puzzle's light is on its way). */
  wait: number
}

const _m = new Matrix4()
const _q = new Quaternion()
const _p = new Vector3()
const _s = new Vector3()
const _up = new Vector3(0, 1, 0)
const _c = new Color()

/** Seconds the solved puzzle's light takes from the last plate to the wall. */
const DOOR_WAIT = 0.55

/** The dark a cave turns the world, and how far the light falls. */
const CAVE_AMBIENT = '#6f6c98'
const CAVE_SKY = '#0d0b15'
const CAVE_DARK = 0.62

/** The parts of one side of a cave's mouth that stand in a body's way, as
 *  discs (x, z, r): the pillar's foot, the rock at it, the glowing shards. */
const mouthDiscs = (x: number, z: number, a: number, sgn: number, d: number): Array<[number, number, number]> => {
  const px = Math.cos(a)
  const pz = -Math.sin(a)
  const bx = x + px * sgn * d
  const bz = z + pz * sgn * d
  return [
    [bx, bz, 0.76],
    [bx + px * sgn * 0.4, bz + pz * sgn * 0.4 + 0.2, 0.52],
    [bx - px * sgn * 0.45, bz - pz * sgn * 0.45 + 0.4, 0.16],
    [bx - px * sgn * 0.72, bz - pz * sgn * 0.72 + 0.5, 0.1]
  ]
}

/** How far (m) the furthest point of a disc lies off the colliders. */
const discSpill = (g: Grid, x: number, z: number, r: number): number => {
  let worst = colliderDist(g, x, z)
  for (let q = 0; q < 12; q++) {
    const t = (q / 12) * Math.PI * 2
    for (const f of [0.5, 1]) worst = Math.max(worst, colliderDist(g, x + Math.cos(t) * r * f, z + Math.sin(t) * r * f))
  }
  return worst
}

/** How far out from a cave mouth's middle one of its pillars stands: 1.55 m,
 *  or as much further as keeps its foot on the rock beside the way in (the
 *  widening may have cut the way wider than the arch); -1: none that side. */
export const mouthSpread = (g: Grid, x: number, z: number, a: number, sgn: number): number => {
  for (let d = 1.55; d < 3.6; d += 0.1) {
    if (mouthDiscs(x, z, a, sgn, d).every(([dx, dz, r]) => discSpill(g, dx, dz, r) <= SOLID_TOL - 0.06)) return d
  }
  // No rock beside the way in that side (it opens onto open ground): no pillar there.
  return -1
}

/** Does a piece, at its place and turn, stand on what stops a body (`SOLID_TOL`)? */
const standsInRock = (g: Grid, parts: BufferGeometry[], x: number, z: number, a: number): boolean =>
  spillOf(g, footPoints(footOf(parts, BODY_H, GROUND_H)), x, z, a, 1, SOLID_TOL - 0.06) <= SOLID_TOL - 0.06

/**
 * The place's set pieces as they are drawn, each built at the origin (`setPiece`)
 * and set down at its place and turn by the caller. A solid piece laid
 * without cells of its own (a timber frame, a gate tower, a rock in the lava)
 * stands in rock or liquid: where the road or the widening opened the ground
 * under it, it is left out (a frame across an open floor, a tower half in a
 * court). `walk`: the plan's walk grid, doors open. Pure.
 */
export const piecesOf = (plan: ZonePlan, pal: PiecePalette, walk: Grid): Array<{ d: DressPlan; g: PieceGeo }> => {
  const out: Array<{ d: DressPlan; g: PieceGeo }> = []
  ;(plan.dressing ?? []).forEach((d, q) => {
    const seed = (q * 7 + Math.floor(d.x * 3 + d.z * 5)) >>> 0
    if (!d.cells.length && DRESS_ROLE[d.kind] === 'solid') {
      const own = drawnPiece(d.kind, pal, seed), parts = [...own.lit, ...own.glow]
      const stands = standsInRock(walk, parts, d.x, d.z, d.a)
      for (const x of parts) x.dispose()
      if (!stands) return
    }
    out.push({ d, g: setPiece(d.kind, pal, seed) })
  })
  return out
}

/** One piece of the merged props as it was drawn (`LevelProps.trace`): what it is, and its geometry in the world. */
export interface TracedProp { kind: LevelPropKind | DressKind; role: PropRole; geos: BufferGeometry[] }

export class LevelProps {
  /** Tests: keep a copy of every merged piece by its kind (`traced`), to hold it against the colliders. Off in the game. */
  static trace = false
  readonly traced: TracedProp[] = []
  readonly root = new Group()
  private scene: Scene | null = null
  private plan: ZonePlan | null = null
  private owned: BufferGeometry[] = []
  private mats: Array<MeshBasicMaterial | ShaderMaterial> = []
  private water: ShaderMaterial | null = null
  private chests: ChestView[] = []
  private plates: PlateView[] = []
  private glyphs: HintGlyph[] = []
  private doors: DoorView[] = []
  /** The stretched first level's long road: the cart, the purse, the bait on the trapdoor (`roadProps.ts`). */
  private road: RoadProps | null = null
  /** The first level's palisade gate: its two leaves, and how its opening goes (`buildGate`). */
  private gate: { door: number; leaves: Array<{ g: Group; shut: number; open: number }>; t: number; wait: number; x: number; z: number } | null = null
  /** Wet cell centres (motes rise from lava, pools and void-water). */
  private wetSpots: Array<[number, number]> = []
  private time = 0
  private heroX = 0
  private heroZ = 0
  /** 0 outside .. 1 deep in a cave: the mood eases between the two. */
  private dark = 0
  private darkSet = -1
  private low = sceneQuality() === 'low'
  /** The pieces of a chest a mimic burst out of (#225): flying, tumbling, then sinking away. */
  private debris: Array<{ m: Mesh; vx: number; vy: number; vz: number; wx: number; wy: number; wz: number; t: number; rest: number }> = []
  private debrisGeos: BufferGeometry[] = []
  private ambient = new Color()
  private sky = new Color()
  private caveAmbient = new Color(CAVE_AMBIENT)
  private caveSky = new Color(CAVE_SKY)
  /** The first visit's straw training dummy (`dummyProp.ts`). */
  private dummy: DummyProp | null = null
  /** The second dummy, the one Nettle's shadowstep shows on (#245). */
  private demoDummy: DummyProp | null = null
  /** An invaded zone's demon pylons (`pylonProp.ts`). */
  private pylons: PylonProps | null = null
  /** The thorn hedges of the shaman's room (`hedgeProp.ts`). */
  private hedges: HedgeProps | null = null
  /** The gate of the way out in the north rim of the boss's room (`exitGateProp.ts`). */
  private exitGate: ExitGateProp | null = null
  /** Herbs in the wild (#88): a sway, a glint now and then, a pop when picked. */
  private herbs: HerbView[] = []
  private ores: OreView[] = []
  private heaps: HeapView[] = []
  /** Mist lying in patches (the Whisperwood, #120): each drifts and breathes. */
  private mists: Array<{ mesh: Mesh; spin: number; ph: number }> = []
  /** The ambush's trapdoor (the stretched tutorial level, `sim/ambush.ts`): two leaves over a pit; `t` runs from the moment it is sprung (-1: shut). */
  private trap: { leaves: Array<{ g: Group; dir: number }>; t: number; x: number; z: number; spikes: Group; walls: Group; crack: number; dust: number; cover: Group } | null = null
  /** The ambush's carts on either side of the hatch: whole until it gives way, then each breaks into small pieces that fly apart and lie low (`buildCart`). */
  private carts: Array<{ whole: Group; group: Group; bits: Array<{ m: Group; from: [number, number, number]; to: [number, number, number]; spin: number; rest: number }>; t: number; x: number; z: number }> = []
  /** A cage's key lying in the place (#100). */
  private key: KeyView | null = null
  /** The first visit's silver key for the palisade gate (`sim/gate.ts`). */
  private gateKey: KeyView | null = null
  /** The Goblin King's golden key to his prisoners' cage (#269, `sim/kingCage.ts`): bigger, it falls when he does. */
  private kingKey: KeyView | null = null

  /**
   * @param shake camera trauma, for the rumble of a door.
   */
  constructor(private sim: Sim, private vfx: Vfx, private theme: Theme, private shake: (amount: number) => void = () => {}) {
    this.ambient.set(theme.ambient)
    this.sky.set(theme.sky)
  }

  // ─── Building ──────────────────────────────────────────────────────────────

  /** Build every prop, yielding through `slice` between pieces (the loader's
   *  bar keeps moving: in one piece this was a ~0.2 s task at 4× CPU). */
  async build(plan: ZonePlan, scene: Scene, slice: Slice = () => {}, parts: TownParts | null = null, whole = false): Promise<void> {
    this.plan = plan
    this.scene = scene
    const lit: BufferGeometry[] = []
    const glow: BufferGeometry[] = []
    // What stops a body once every door is open: a solid piece stands on it (`propRoles.ts`).
    const walk = fillGrid(createGrid(plan.w, plan.h), plan, true)
    if (plan.liquid) {
      this.buildWater(plan, plan.liquid)
      await slice()
      this.dressWater(plan, plan.liquid, lit, glow)
      await slice()
    }
    // Each piece is built on flat ground at 0 and set down on the ground's height where it stands.
    const lift = (kind: LevelPropKind, y: number, fn: () => void): void => {
      const l0 = lit.length
      const g0 = glow.length
      withParts(parts, fn)
      for (let q = l0; q < lit.length; q++) lit[q]!.translate(0, y, 0)
      for (let q = g0; q < glow.length; q++) glow[q]!.translate(0, y, 0)
      this.mark(kind, LEVEL_PROP_ROLE[kind], lit, glow, l0, g0)
    }
    for (const cr of plan.crossings) {
      if (cr.kind === 'bridge') lift('bridge', groundAt(cr.x, cr.z), () => this.buildBridge(plan, cr.i0, cr.i1, cr.j0, cr.j1, lit))
      else lift('ford', 0, () => this.buildFord(plan, cr.cells, lit))
      await slice()
    }
    // A cave's mouth stands on the lower of its two feet, so neither floats.
    for (const cv of plan.caves) {
      const m = cv.mouth
      const px = Math.cos(m.a) * 1.55
      const pz = -Math.sin(m.a) * 1.55
      const spread = [-1, 1].map(sgn => mouthSpread(walk, m.x, m.z, m.a, sgn)) as [number, number]
      const y = Math.min(groundAt(m.x + px, m.z + pz), groundAt(m.x - px, m.z - pz), groundAt(m.x, m.z))
      const open = (qx: number, qz: number): boolean => !walk.solid[Math.floor(qz / CELL) * walk.w + Math.floor(qx / CELL)]
      lift('caveMouth', y, () => this.buildMouth(m.x, m.z, m.a, spread, lit, glow, y, open))
      await slice()
    }
    for (const s of plan.signs) lift('skullSign', groundAt(s.x, s.z), () => this.buildSign(s.x, s.z, s.a, lit, glow))
    for (const f of plan.forks) lift('signpost', groundAt(f.x, f.z), () => this.buildFork(f.x, f.z, f.a, f.boss, lit, glow))
    if (plan.puzzle) lift('hintStone', groundAt(plan.puzzle.hint.x, plan.puzzle.hint.z), () => this.buildHint(plan, lit))
    await slice()
    // The place's set pieces (#120): beds and fires, mills, columns, timbers…
    if (plan.dressing?.length) {
      const pal = piecePalette(this.theme.ground[1], this.theme.rim)
      const amb = plan.packs.find(q => q.ambush)?.ambush
      const smashes = [amb?.smash, amb?.smash2].filter((q): q is NonNullable<typeof q> => !!q)
      for (const { d, g } of withParts(parts, () => piecesOf(plan, pal, walk))) {
        const y = d.kind === 'wagon' ? wagonBase(d.x, d.z, d.a, groundAt) : groundAt(d.x, d.z)
        if (d.kind === 'wagon' && smashes.some(q => d.x === q.x && d.z === q.z)) { this.buildCart(d, g.lit, y, plan.seed + this.carts.length * 97); continue }
        const l0 = lit.length
        const g0 = glow.length
        for (const x of g.lit.some(q => q.userData.ink) ? g.lit : dropBuried(g.lit)) lit.push(xform(x, [d.x, y, d.z], [0, d.a, 0]))
        for (const x of g.glow) glow.push(xform(x, [d.x, y, d.z], [0, d.a, 0]))
        this.mark(d.kind, DRESS_ROLE[d.kind], lit, glow, l0, g0)
      }
      await slice()
    }
    // Merged, then cut into tiles that are culled by their boxes: the whole
    // zone's bridges, banks and mouths in one mesh would be drawn whole.
    if (lit.length) {
      const all = merge(lit)
      this.owned.push(all)
      const line = lineOf(all)
      // (Without the faces the tilted camera never sees, `unseen.ts`: the line's are others than the thing's own.)
      for (const g of splitByTile(whole ? all : dropUnseen(all, false, false), PROP_TILE)) {
        if (g !== all) this.owned.push(g)
        this.root.add(markStill(new Mesh(g, celVC())))
      }
      for (const g of splitByTile(whole ? line : dropUnseen(line, true, false), PROP_TILE)) {
        if (g !== line) this.owned.push(g)
        this.addLine(g)
      }
    }
    if (glow.length) {
      const all = merge(glow)
      this.owned.push(all)
      for (const g of splitByTile(all, PROP_TILE)) {
        if (g !== all) this.owned.push(g)
        this.root.add(markStill(new Mesh(g, glowVC())))
      }
    }
    for (const g of [...lit, ...glow]) g.dispose()
    await slice()
    this.buildPlates(plan)
    withParts(parts, () => { this.buildDoors(plan); this.buildGate(plan) })
    this.buildTrapdoor(plan)
    if (plan.cart || plan.purses || plan.packs.some(p => p.ambush)) {
      this.road = new RoadProps(this.sim, this.vfx)
      withParts(parts, () => this.road!.build(plan, scene))
    }
    await slice()
    withParts(parts, () => this.buildChests())
    this.buildDecals(plan)
    this.buildHerbs()
    withParts(parts, () => this.buildOres())
    this.key = this.makeKey(this.sim.cageKey, false)
    this.gateKey = this.makeKey(this.sim.gate?.key ?? null, true)
    this.kingKey = this.makeKey(this.sim.kingKey, false, 2.1)
    await slice()
    scene.add(this.root)
    if (plan.dummy) {
      this.dummy = new DummyProp(this.sim, this.vfx)
      if (!this.dummy.build(scene)) this.dummy = null
    }
    if (this.sim.units.some(u => u.kind === DEMO_DUMMY_KIND)) {
      this.demoDummy = new DummyProp(this.sim, this.vfx, DEMO_DUMMY_KIND)
      if (!this.demoDummy.build(scene)) this.demoDummy = null
    }
    if (plan.pylons?.length) {
      this.pylons = new PylonProps(this.sim, this.vfx)
      if (!withParts(parts, () => this.pylons!.build(scene))) this.pylons = null
    }
    if (plan.exitGate && this.sim.exitGate) {
      this.exitGate = new ExitGateProp(this.sim, this.vfx, this.theme, this.low)
      withParts(parts, () => this.exitGate!.build(scene, plan.exitGate!, plan.seed))
    }
    if (this.sim.groups.some(g => !!g.shaman)) {
      this.hedges = new HedgeProps(this.sim, this.vfx, x => this.pan(x))
      if (!this.hedges.build(scene, plan.seed)) this.hedges = null
    }
  }

  /** Trace: a copy of what one piece added to the merged props. */
  private addLine(g: BufferGeometry): void {
    const o = markStill(new Mesh(g, outlineMat()))
    o.renderOrder = -1
    this.root.add(o)
  }

  private mark(kind: LevelPropKind | DressKind, role: PropRole, lit: BufferGeometry[], glow: BufferGeometry[], l0: number, g0: number): void {
    if (!LevelProps.trace) return
    this.traced.push({ kind, role, geos: [...lit.slice(l0), ...glow.slice(g0)].map(g => g.clone()) })
  }

  private buildWater(plan: ZonePlan, liquid: LiquidId): void {
    const look = LIQUIDS[liquid]
    const SUB = this.low ? 1 : 2
    const i0 = plan.rivers.length ? -RIVER_REACH : 0
    const i1 = plan.rivers.length ? plan.w + RIVER_REACH : plan.w
    const pos: number[] = []
    const shore: number[] = []
    const idx: number[] = []
    const vmap = new Map<number, number>()
    const gw = (i1 - i0) * SUB + 1
    const wetShare = (gi: number, gj: number): number => {
      let t = 0
      for (let dj = -1; dj <= 0; dj++) for (let di = -1; di <= 0; di++) {
        if (wetCell(plan, i0 + Math.floor((gi + di) / SUB), Math.floor((gj + dj) / SUB))) t++
      }
      return t / 4
    }
    /** The wet share in a wider, tapering window: the bank's line runs
     *  smooth across the cells instead of stepping with them. */
    const wetSmooth = (gi: number, gj: number): number => {
      const vx = gi / SUB
      const vz = gj / SUB
      let t = 0
      let n = 0
      for (let dj = -2; dj <= 1; dj++) for (let di = -2; di <= 1; di++) {
        const ci = Math.floor(vx) + di
        const cj = Math.floor(vz) + dj
        const wt = Math.max(0, 1.6 - Math.hypot(ci + 0.5 - vx, cj + 0.5 - vz))
        if (!wt) continue
        n += wt
        if (wetCell(plan, i0 + ci, cj)) t += wt
      }
      return n ? t / n : 0
    }
    const vertex = (gi: number, gj: number): number => {
      const key = gj * gw + gi
      const hit = vmap.get(key)
      if (hit !== undefined) return hit
      const n = pos.length / 3
      const vx = (i0 + gi / SUB) * CELL
      const vz = (gj / SUB) * CELL
      pos.push(vx, groundAt(vx, vz) + WATER_Y, vz)
      shore.push(1 - (look.smooth ? wetSmooth(gi, gj) : wetShare(gi, gj)))
      vmap.set(key, n)
      return n
    }
    for (let j = 0; j < plan.h; j++) {
      for (let i = i0; i < i1; i++) {
        // The sheet covers each wet cell and the ring of cells round it.
        let covered = false
        for (let dj = -1; dj <= 1 && !covered; dj++) for (let di = -1; di <= 1; di++) if (wetCell(plan, i + di, j + dj)) { covered = true; break }
        if (!covered) continue
        if (wetCell(plan, i, j) && i >= 0 && i < plan.w) this.wetSpots.push([(i + 0.5) * CELL, (j + 0.5) * CELL])
        for (let sj = 0; sj < SUB; sj++) {
          for (let si = 0; si < SUB; si++) {
            const gi = (i - i0) * SUB + si
            const gj = j * SUB + sj
            const a = vertex(gi, gj)
            const b = vertex(gi + 1, gj)
            const d = vertex(gi + 1, gj + 1)
            const e = vertex(gi, gj + 1)
            idx.push(a, e, b, b, e, d)
          }
        }
      }
    }
    if (!idx.length) return
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
    geo.setAttribute('aShore', new Float32BufferAttribute(shore, 1))
    geo.setIndex(idx)
    this.owned.push(geo)
    // Lava, pools and void-water shine by themselves: a cave does not dim them.
    const lit = liquid === 'water' || liquid === 'ice'
    const mat = new ShaderMaterial({
      uniforms: UniformsUtils.merge([
        UniformsLib.fog,
        {
          uTime: { value: 0 },
          uDeep: { value: new Color(look.deep) },
          uShallow: { value: new Color(look.shallow) },
          uGlint: { value: new Color(look.glint) },
          uFoam: { value: new Color(look.foam) },
          uCrust: { value: new Color('#3a1612') },
          uAmbient: { value: new Color(1, 1, 1) },
          uFoamAt: { value: look.foamAt },
          uShallowAt: { value: look.shallowAt },
          uWobble: { value: look.wobble },
          uCrustK: { value: look.crust * 0.85 }
        }
      ]),
      vertexShader: WATER_VERT,
      fragmentShader: WATER_FRAG,
      fog: true
    })
    mat.userData.lit = lit
    mat.userData.flow = look.flow
    this.water = mat
    this.mats.push(mat)
    for (const g of splitByTile(geo, PROP_TILE)) {
      if (g !== geo) this.owned.push(g)
      const mesh = markStill(new Mesh(g, mat))
      mesh.renderOrder = -1
      this.root.add(mesh)
    }
  }

  /** Reeds, lily pads and stones (or floes, embers, crystals): what grows at a bank. */
  private dressWater(plan: ZonePlan, liquid: LiquidId, lit: BufferGeometry[], glow: BufferGeometry[]): void {
    const rng = mulberry32((plan.seed ^ 0x77a1) >>> 0)
    const { w, h, kind } = plan
    const density = this.low ? 0.5 : 1
    for (let j = 2; j < h - 2; j++) {
      for (let i = 2; i < w - 2; i++) {
        if (kind[j * w + i] !== K_WATER) continue
        const x = (i + 0.5) * CELL
        const z = (j + 0.5) * CELL
        // This body of water's surface (it lies level: \`sim/relief.ts\`).
        const wy = groundAt(x, z) + WATER_Y
        // Which sides are bank?
        const banks: Array<[number, number]> = []
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const k = kind[(j + dj) * w + i + di]
          if (k !== K_WATER && k !== K_BRIDGE && k !== K_FORD) banks.push([di, dj])
        }
        const r = rng()
        const l0 = lit.length
        const g0 = glow.length
        if (banks.length && r < 0.42 * density) {
          const [di, dj] = banks[Math.floor(rng() * banks.length)]!
          const bx = x + di * 0.42 + (rng() - 0.5) * 0.7 * Math.abs(dj)
          const bz = z + dj * 0.42 + (rng() - 0.5) * 0.7 * Math.abs(di)
          const rot = rng() * Math.PI * 2
          if (liquid === 'water') {
            // A clump of reeds, one with a cattail.
            for (let q = 0; q < 4; q++) {
              const a = rot + q * 1.7
              const d = 0.08 + q * 0.05
              const hgt = 0.55 + rng() * 0.5
              lit.push(P(rcone(0.035, 0.01, hgt, 0.01, 5), q % 2 ? '#5fae4a' : '#4a9a44', [bx + Math.cos(a) * d, wy + hgt / 2, bz + Math.sin(a) * d], [(rng() - 0.5) * 0.25, 0, (rng() - 0.5) * 0.25]))
            }
            lit.push(P(cap(0.05, 0.16, 6, 2), '#7a4a2a', [bx, wy + 0.95, bz]))
          } else if (liquid === 'ice') {
            lit.push(P(rock(0.36, 3 + Math.floor(rng() * 20), 7, 5), '#eaf7ff', [bx, wy + 0.06, bz], [0, rot, 0], [1, 0.5, 1]))
          } else if (liquid === 'lava') {
            lit.push(P(rock(0.34, 3 + Math.floor(rng() * 20), 7, 5), '#2c2024', [bx, wy + 0.08, bz], [0, rot, 0], [1, 0.7, 1]))
            glow.push(P(sph(0.07, 6, 5), '#ffb02a', [bx + 0.12, wy + 0.26, bz - 0.06]))
          } else {
            const hex = liquid === 'void' ? '#d0a8ff' : '#7dffd0'
            lit.push(P(rock(0.26, 3 + Math.floor(rng() * 20), 7, 5), liquid === 'void' ? '#2a1c50' : '#3a4a52', [bx, wy + 0.08, bz], [0, rot, 0]))
            glow.push(P(rcone(0.07, 0.01, 0.5, 0.01, 5), hex, [bx, wy + 0.4, bz], [0, 0, (rng() - 0.5) * 0.5]))
          }
        } else if (r > 0.86 - 0.08 * density) {
          const lx = x + (rng() - 0.5) * 0.8
          const lz = z + (rng() - 0.5) * 0.8
          if (liquid === 'water') {
            // A lily pad, sometimes in flower.
            lit.push(P(rcyl(0.24, 0.03, 0.012, 9, 1), '#4fa84a', [lx, wy + 0.02, lz], [0, rng() * 6, 0]))
            if (rng() < 0.4) lit.push(P(sph(0.08, 7, 5), rng() < 0.5 ? '#ff9ac0' : '#fff4f8', [lx + 0.05, wy + 0.09, lz]))
          } else if (liquid === 'ice') {
            lit.push(P(rcyl(0.34, 0.07, 0.03, 6, 1), '#f4fbff', [lx, wy + 0.03, lz], [0, rng() * 6, 0], [1, 1, 0.75]))
          }
        }
        if (lit.length > l0) this.mark(r < 0.42 * density && banks.length ? (liquid === 'water' ? 'reeds' : 'bankStone') : 'lilyPad', r < 0.42 * density && banks.length ? 'solid' : 'walk', lit, glow, l0, g0)
      }
    }
  }

  /** A plank bridge over water, a stone one over lava: the deck covers the bridged cells exactly. */
  private buildBridge(plan: ZonePlan, i0: number, i1: number, j0: number, j1: number, lit: BufferGeometry[]): void {
    if (i1 - i0 > j1 - j0) {
      // A bridge that runs across the map (the Rift's, #120): built running
      // along it about the same middle, then turned a quarter.
      const mi = (i0 + i1 + 1) / 2
      const mj = (j0 + j1 + 1) / 2
      const hw = (j1 - j0 + 1) / 2
      const hl = (i1 - i0 + 1) / 2
      const n0 = lit.length
      this.buildBridge(plan, mi - hw, mi + hw - 1, mj - hl, mj + hl - 1, lit)
      for (let q = n0; q < lit.length; q++) {
        lit[q]!.translate(-mi * CELL, 0, -mj * CELL)
        lit[q]!.rotateY(Math.PI / 2)
        lit[q]!.translate(mi * CELL, 0, mj * CELL)
      }
      return
    }
    const stone = plan.liquid === 'lava' || plan.liquid === 'void'
    const x0 = i0 * CELL
    const x1 = (i1 + 1) * CELL
    const z0 = j0 * CELL - 0.45
    const z1 = (j1 + 1) * CELL + 0.45
    const cx = (x0 + x1) / 2
    const cz = (z0 + z1) / 2
    const wide = x1 - x0
    const len = z1 - z0
    if (stone) {
      lit.push(...(block(wide, 0.34, len, '#6c6676', [cx, -0.15, cz]) ?? [P(rbox(wide, 0.34, len, 0.18, 8, 6), '#6c6676', [cx, -0.15, cz])]))
      for (const sx of [-1, 1]) {
        {
          const px = cx + sx * (wide / 2 - 0.12), n = Math.max(2, Math.round(len / 0.9))
          const kerbs = Array.from({ length: n }, (_, q) => block(0.3, 0.3, len / n - 0.02, q % 2 ? '#857f90' : '#77718a', [px, 0.13, z0 + ((q + 0.5) / n) * len], [0, 0, 0], 'uStone'))
          lit.push(...(kerbs[0] ? kerbs.flatMap(g => g!) : [P(rbox(0.3, 0.3, len, 0.3, 6, 6), '#857f90', [px, 0.13, cz])]))
        }
        for (const sz of [-1, 1]) lit.push(...(block(0.46, 0.62, 0.46, '#57525f', [cx + sx * (wide / 2 - 0.12), 0.26, cz + sz * (len / 2 - 0.2)], [0, 0, 0], 'uStone') ?? [P(rbox(0.46, 0.62, 0.46, 0.35, 8, 6), '#57525f', [cx + sx * (wide / 2 - 0.12), 0.26, cz + sz * (len / 2 - 0.2)])]))
      }
      for (const sz of [-0.28, 0.28]) lit.push(P(rbox(wide * 0.6, 0.7, 0.5, 0.3, 8, 6), '#4a4652', [cx, -0.6, cz + sz * len]))
      return
    }
    // Planks across, two tones, a little uneven.
    const n = Math.max(4, Math.round(len / 0.42))
    for (let q = 0; q < n; q++) {
      const z = z0 + ((q + 0.5) / n) * len
      const hex = q % 3 === 0 ? '#b98a54' : q % 3 === 1 ? '#a87844' : '#c69a62'
      {
        const at: [number, number, number] = [cx + ((q * 7) % 3 - 1) * 0.02, -0.03, z], turn: [number, number, number] = [0, ((q * 5) % 3 - 1) * 0.012, 0]
        lit.push(...(block(wide - 0.06, 0.1, (len / n) * 0.9, hex, at, turn, 'uPlank') ?? [P(rbox(wide - 0.06, 0.1, (len / n) * 0.9, 0.3, 6, 4), hex, at, turn)]))
      }
    }
    // Beams under the deck, posts at the corners and a rail down each side.
    for (const sx of [-1, 1]) {
      const px = cx + sx * (wide / 2 - 0.1)
      lit.push(...(block(0.16, 0.16, len, '#7a5630', [cx + sx * wide * 0.3, -0.14, cz]) ?? [P(rbox(0.16, 0.16, len, 0.3, 6, 6), '#7a5630', [cx + sx * wide * 0.3, -0.14, cz])]))
      lit.push(...(block(0.11, 0.11, len - 0.2, '#8a6238', [px, 0.6, cz]) ?? [P(rbox(0.09, 0.09, len - 0.2, 0.4, 6, 6), '#8a6238', [px, 0.6, cz])]))
      const posts = Math.max(2, Math.round(len / 1.8))
      for (let q = 0; q <= posts; q++) {
        const z = z0 + 0.12 + (q / posts) * (len - 0.24)
        lit.push(...(post(0.09, 1.0, '#7a5630', [px, 0.33, z], [0, q, 0]) ?? [P(rcyl(0.08, 0.9, 0.03, 7, 1), '#7a5630', [px, 0.28, z]), P(sph(0.1, 7, 5), '#c69a62', [px, 0.76, z])]))
      }
    }
  }

  /** Stepping stones: flat-topped rocks, two or three to a cell. */
  private buildFord(plan: ZonePlan, cells: number[], lit: BufferGeometry[]): void {
    const hot = plan.liquid === 'lava'
    for (const k of cells) {
      const i = k % plan.w
      const x = (i + 0.5) * CELL
      const z = ((k - i) / plan.w + 0.5) * CELL
      const spots: Array<[number, number, number]> = [[-0.3, -0.25, 0.56], [0.32, 0.2, 0.5], [-0.18, 0.38, 0.4], [0.3, -0.36, 0.38]]
      spots.forEach(([dx, dz, r], q) => {
        const y0 = groundAt(x, z) + WATER_Y + 0.02
        const step = sculptProp(['fordStone', { x: x + dx, y: y0, z: z + dz, ry: q * 1.3 + k, s: r, a: hot ? '#6a5a5e' : '#b6bcc0', b: hot ? '#3a2e30' : '#8a9296' }])
        if (step) { lit.push(...step.lit); return }
        const g = rock(r, k * 7 + q, 9, 6)
        paintBy(g, (_x, y) => (y > r * 0.3 ? (hot ? '#6a5a5e' : '#b6bcc0') : hot ? '#3a2e30' : '#8a9296'))
        lit.push(xform(g, [x + dx, y0, z + dz], [0, q * 1.3 + k, 0], [1, 0.42, 1]))
      })
    }
  }

  /** A cave's mouth: two leaning horns of rock that nearly meet. Nothing spans
   *  the way in, so the hero is never under a roof the camera cannot see past. */
  /** `y`: the height the mouth is set down at (its lower foot); `open`: whether a body walks at a point. */
  private buildMouth(x: number, z: number, a: number, spread: [number, number], lit: BufferGeometry[], glow: BufferGeometry[], y = 0, open: (x: number, z: number) => boolean = () => false): void {
    // Across the way in.
    const px = Math.cos(a)
    const pz = -Math.sin(a)
    for (const sgn of [-1, 1]) {
      const d = spread[sgn < 0 ? 0 : 1]
      if (d < 0) continue
      const bx = x + px * sgn * d
      const bz = z + pz * sgn * d
      const lean = Math.atan2(px * -sgn, pz * -sgn)
      lit.push(...(sculptProp(['caveJamb', { x: bx, z: bz, ry: a + (sgn < 0 ? Math.PI : 0) }])?.lit
        ?? [P(rcone(0.74, 0.4, 2.1, 0.1, 8), '#4a4458', [bx, 1.05, bz]), P(rock(0.5, 5 + sgn, 9, 7), '#3c3848', [bx + px * sgn * 0.4, 0.3, bz + pz * sgn * 0.4 + 0.2])]))
      // The horn: tilted in over the path from the pillar's top. Not over walkable ground that rises above the mouth's foot (a pillar
      // set far out on a slope: the horn would hang there at a body's height).
      let clear = true
      for (const k of [0, 0.55, 1.1]) {
        const hx = bx - px * sgn * k
        const hz = bz - pz * sgn * k
        if (open(hx, hz) && groundAt(hx, hz) - y > 0) clear = false
      }
      if (clear) {
        for (const horn of sculptProp(['caveHorn'])?.lit ?? [P(rcone(0.36, 0.07, 1.5, 0.04, 7), '#5e586e', [0, 0.75, 0])]) {
          xform(horn, [0, 0, 0], [0.82, 0, 0])
          lit.push(xform(horn, [bx, 2.0, bz], [0, lean, 0]))
        }
      }
      // A glowing shard at each foot: the way in shows from across a clearing.
      glow.push(P(rcone(0.15, 0.01, 0.95, 0.01, 6), this.theme.mote, [bx - px * sgn * 0.45, 0.46, bz - pz * sgn * 0.45 + 0.4], [0, 0, sgn * 0.28]))
      glow.push(P(rcone(0.09, 0.01, 0.55, 0.01, 6), this.theme.mote, [bx - px * sgn * 0.72, 0.26, bz - pz * sgn * 0.72 + 0.5], [0, 0, sgn * 0.6]))
    }
  }

  /** Skulls on a post by a champion's path: a warning that needs no words. */
  private buildSign(x: number, z: number, a: number, lit: BufferGeometry[], glow: BufferGeometry[]): void {
    const parts: BufferGeometry[] = sculptProp(['skullPost'])?.lit ?? [
      P(rcyl(0.09, 2.0, 0.03, 7, 1), '#6a4a30', [0, 1.0, 0], [0, 0, 0.06]),
      // Crossed bones behind the skull.
      P(cap(0.055, 0.9, 6, 2), '#efe8d6', [0.02, 1.62, -0.04], [0, 0, 0.9]),
      P(cap(0.055, 0.9, 6, 2), '#efe8d6', [0.02, 1.62, -0.04], [0, 0, -0.9]),
      // The skull: a big head, a jaw, two dark sockets and a nose.
      P(sph(0.4, 12, 9), '#f6f0e0', [0.02, 2.12, 0.04], [0, 0, 0], [1, 0.9, 0.95]),
      P(rbox(0.42, 0.24, 0.34, 0.4, 8, 6), '#e6dec8', [0.02, 1.8, 0.14]),
      P(sph(0.115, 8, 6), '#1b1626', [-0.14, 2.12, 0.36], [0, 0, 0], [1, 1.15, 0.6]),
      P(sph(0.115, 8, 6), '#1b1626', [0.18, 2.12, 0.36], [0, 0, 0], [1, 1.15, 0.6]),
      P(sph(0.05, 6, 5), '#1b1626', [0.02, 1.96, 0.4], [0, 0, 0], [0.9, 1.3, 0.6]),
      // A red rag below it: danger.
      P(rbox(0.5, 0.56, 0.05, 0.4, 6, 6), '#d2342c', [0.04, 1.2, 0.07], [0, 0, -0.08]),
      P(rbox(0.9, 0.1, 0.1, 0.4, 6, 6), '#7a5636', [0, 1.45, 0])
    ]
    const eyes = [P(sph(0.045, 6, 4), '#ff3a2a', [-0.14, 2.12, 0.43]), P(sph(0.045, 6, 4), '#ff3a2a', [0.18, 2.12, 0.43])]
    for (const g of parts) lit.push(xform(g, [x, 0, z], [0, a, 0]))
    for (const g of eyes) glow.push(xform(g, [x, 0, z], [0, a, 0]))
  }

  /** A signpost where a branch leaves the road (roadmap #70): a post with an
   *  arrow board pointing down the way; a skull on top when a boss waits there. */
  private buildFork(x: number, z: number, a: number, boss: boolean, lit: BufferGeometry[], glow: BufferGeometry[]): void {
    const wood = boss ? '#5a3e2a' : '#8a6238'
    const board = boss ? '#7a2a24' : '#c89a5a'
    const sculpt = sculptProp(['forkPost', { a: wood }], ['forkArrow', { a: board }], ...(boss ? [['forkSkull'] as [string]] : []))
    const parts: BufferGeometry[] = sculpt?.lit ?? [
      P(rock(0.42, 3), '#8b8478', [0, 0.12, 0], [0, 0.4, 0], [1, 0.45, 1]),
      P(rcyl(0.085, 2.1, 0.03, 7, 1), wood, [0, 1.05, 0]),
      // The arrow: a board along the way and its point, short enough to stay
      // over the post's own round footprint (`ROUND_R`): nobody walks into it.
      P(rbox(0.16, 0.34, 0.66, 0.3, 6, 6), board, [0, 1.62, 0.22]),
      P(rcone(0.26, 0.01, 0.3, 0.02, 4), board, [0, 1.62, 0.69], [Math.PI / 2, 0, Math.PI / 4], [0.6, 1, 1]),
      P(rbox(0.18, 0.06, 0.48, 0.3, 6, 4), '#3a2a1e', [0, 1.66, 0.2])
    ]
    const eyes: BufferGeometry[] = []
    if (boss) {
      if (!sculpt) parts.push(
        P(sph(0.24, 10, 8), '#f2ead8', [0, 2.3, 0], [0, 0, 0], [1, 0.92, 0.95]),
        P(rbox(0.26, 0.14, 0.2, 0.4, 6, 4), '#e2d9c2', [0, 2.12, 0.07]),
        P(sph(0.07, 6, 5), '#1b1626', [-0.08, 2.3, 0.2], [0, 0, 0], [1, 1.15, 0.6]),
        P(sph(0.07, 6, 5), '#1b1626', [0.08, 2.3, 0.2], [0, 0, 0], [1, 1.15, 0.6])
      )
      eyes.push(P(sph(0.03, 5, 4), '#ff3a2a', [-0.08, 2.3, 0.25]), P(sph(0.03, 5, 4), '#ff3a2a', [0.08, 2.3, 0.25]))
    } else {
      // A lantern hung from the post on an arm: a way that is worth the walk.
      // A cap and a foot with the light between (a closed box hid it).
      parts.push(
        P(rbox(0.04, 0.04, 0.2, 0.3, 4, 4), '#3a2a1e', [0, 2.07, -0.15]),
        P(rbox(0.16, 0.05, 0.16, 0.3, 6, 4), '#3a2a1e', [0, 2.035, -0.22]),
        P(rbox(0.14, 0.04, 0.14, 0.3, 6, 4), '#3a2a1e', [0, 1.865, -0.22])
      )
      eyes.push(P(sph(0.065, 6, 5), '#ffd27a', [0, 1.95, -0.22]))
    }
    for (const g of parts) lit.push(xform(g, [x, 0, z], [0, a, 0]))
    for (const g of eyes) glow.push(xform(g, [x, 0, z], [0, a, 0]))
  }

  /** The carved stone: the plates' symbols in order, left to right, with pips
   *  under each (one, two, three…) so the order reads without a word. */
  private buildHint(plan: ZonePlan, lit: BufferGeometry[]): void {
    const pz = plan.puzzle!
    const n = pz.order.length
    const STEP = 0.74
    const wide = STEP * n + 0.4
    const { x, z } = pz.hint
    const parts = hintStoneParts(x, z, n)
    lit.push(...parts.rocks, parts.slab, parts.frame)
    const face = new Group()
    face.position.set(x, HINT_LIFT + groundAt(x, z), z + HINT_FRONT)
    face.rotation.x = HINT_TILT
    for (let q = 0; q < n; q++) {
      const plate = plan.plates.find(p => p.id === pz.order[q])
      if (!plate) continue
      const color = new Color(SYMBOL_COLOR[plate.symbol % SYMBOL_COLOR.length]!)
      const mat = new MeshBasicMaterial({ color: color.clone().multiplyScalar(0.72), toneMapped: false })
      this.mats.push(mat)
      const sx = (q - (n - 1) / 2) * STEP
      const geo = symbolGeo(plate.symbol, 0.26)
      this.owned.push(geo)
      const sym = new Mesh(geo, mat)
      sym.position.set(sx, 0.78, 0.108)
      face.add(sym)
      // Pips: the place in the order, cut as small diamonds.
      const pip = new CircleGeometry(0.06, 4)
      this.owned.push(pip)
      for (let d = 0; d <= q; d++) {
        const dot = new Mesh(pip, mat)
        dot.position.set(sx + (d - q / 2) * 0.15, 0.36, 0.108)
        face.add(dot)
      }
      this.glyphs.push({ mat, color, plate: plate.id, lit: 0 })
    }
    this.root.add(face)
  }

  /**
   * The Whisperwood's decals (#120): bloody claw marks on the ground, true
   * decals (transparent, never writing depth, pulled toward the camera by a
   * polygon offset: never a coplanar opaque face), and soft patches of mist.
   */
  private buildDecals(plan: ZonePlan): void {
    const claws = (plan.dressing ?? []).filter(d => d.kind === 'claws')
    if (claws.length) {
      const strokes: BufferGeometry[] = []
      for (const d of claws) {
        // Four parallel rakes, a little curved, laid on the slope where they lie.
        const gy = groundAt(d.x, d.z)
        const sx = (groundAt(d.x + 0.4, d.z) - groundAt(d.x - 0.4, d.z)) / 0.8
        const sz = (groundAt(d.x, d.z + 0.4) - groundAt(d.x, d.z - 0.4)) / 0.8
        for (let q = 0; q < 4; q++) {
          for (let p = 0; p < 3; p++) {
            const g = new PlaneGeometry(0.34 - Math.abs(q - 1.5) * 0.05, 0.07 - p * 0.012)
            g.rotateX(-Math.PI / 2)
            g.rotateY(0.18 * (p - 1))
            g.translate((q - 1.5) * 0.17 + p * 0.03, 0, (p - 1) * 0.3)
            g.rotateY(d.a)
            const pos = g.attributes.position!
            for (let v = 0; v < pos.count; v++) {
              const x = pos.getX(v)
              const z = pos.getZ(v)
              pos.setXYZ(v, d.x + x, gy + x * sx + z * sz + 0.03, d.z + z)
            }
            strokes.push(g)
          }
        }
      }
      const geo = merge(strokes)
      for (const g of strokes) g.dispose()
      this.owned.push(geo)
      const mat = new MeshBasicMaterial({ color: '#6a0e14', transparent: true, opacity: 0.78, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
      this.mats.push(mat)
      const mesh = markStill(new Mesh(geo, mat))
      mesh.renderOrder = 2
      this.root.add(mesh)
    }
    this.buildScars(plan)
    this.buildWebs(plan)
    const mists = (plan.dressing ?? []).filter(d => d.kind === 'mist')
    if (!mists.length) return
    const mat = new ShaderMaterial({
      uniforms: UniformsUtils.merge([UniformsLib.fog, { uColor: { value: new Color('#e6f2ec') }, uOpacity: { value: this.low ? 0.32 : 0.42 } }]),
      vertexShader: MIST_VERT,
      fragmentShader: MIST_FRAG,
      transparent: true,
      depthWrite: false,
      fog: true
    })
    this.mats.push(mat)
    const disc = new CircleGeometry(1, 20)
    disc.rotateX(-Math.PI / 2)
    this.owned.push(disc)
    for (const d of mists) {
      // Two or three layers, each its own height: a patch, not a sheet.
      const gy = groundAt(d.x, d.z)
      for (let q = 0; q < (this.low ? 2 : 3); q++) {
        const mesh = new Mesh(disc, mat)
        mesh.position.set(d.x + Math.cos(d.a + q * 2.1) * 0.7, gy + 0.3 + q * 0.32, d.z + Math.sin(d.a + q * 2.1) * 0.7)
        mesh.scale.set(2.6 - q * 0.45, 1, 1.9 - q * 0.3)
        mesh.renderOrder = 4
        this.root.add(mesh)
        this.mists.push({ mesh, spin: (q % 2 ? -1 : 1) * (0.05 + q * 0.02), ph: d.a + q })
      }
    }
  }

  /**
   * An invaded zone's rift scars (afterplay §3): a torn black-violet patch on
   * the ground with a glowing rim, as far as the sim's field reaches. A true
   * decal like the claw marks (transparent, never writing depth, offset toward
   * the camera), laid on the slope where it lies; all of a visit in one draw.
   */
  private buildScars(plan: ZonePlan): void {
    const scars = (plan.dressing ?? []).filter(d => d.kind === 'scar')
    if (!scars.length) return
    const parts: BufferGeometry[] = []
    const seg = this.low ? 14 : 22
    for (const d of scars) {
      const gy = groundAt(d.x, d.z)
      const sx = (groundAt(d.x + 0.8, d.z) - groundAt(d.x - 0.8, d.z)) / 1.6
      const sz = (groundAt(d.x, d.z + 0.8) - groundAt(d.x, d.z - 0.8)) / 1.6
      // The rim, then the torn middle a little inside and above it; each ragged by the angle.
      for (const [r, hex, lift] of [[SCAR_R, '#b04aff', 0.03], [SCAR_R * 0.78, '#1a0620', 0.04]] as const) {
        const pos: number[] = [d.x, gy + lift, d.z]
        const idx: number[] = []
        for (let s = 0; s <= seg; s++) {
          const a = (s / seg) * Math.PI * 2 + d.a
          const rr = r * (0.82 + 0.18 * Math.abs(Math.sin(a * 3 + d.a * 5)))
          const x = Math.cos(a) * rr
          const z = Math.sin(a) * rr
          pos.push(d.x + x, gy + x * sx + z * sz + lift, d.z + z)
          if (s > 0) idx.push(0, s + 1, s)
        }
        const g = new BufferGeometry()
        g.setAttribute('position', new Float32BufferAttribute(pos, 3))
        g.setIndex(idx)
        parts.push(paint(g, hex))
      }
    }
    const geo = merge(parts)
    for (const g of parts) g.dispose()
    this.owned.push(geo)
    const mat = new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    this.mats.push(mat)
    const mesh = markStill(new Mesh(geo, mat))
    mesh.renderOrder = 2
    this.root.add(mesh)
  }

  /**
   * The webs along the road to the Brood Mother's arena (#241): a pale net on the ground, spokes and two rings, laid on the slope.
   * A true decal like the scars (transparent, no depth write, offset toward the camera).
   */
  private buildWebs(plan: ZonePlan): void {
    const webs = plan.webs ?? []
    if (!webs.length) return
    const parts: BufferGeometry[] = []
    const spokes = 8
    const rings = [0.45, 0.8]
    const quad = (pos: number[], idx: number[], x0: number, z0: number, x1: number, z1: number, w: number, lift: number): void => {
      const dx = x1 - x0
      const dz = z1 - z0
      const l = Math.hypot(dx, dz) || 1
      const nx = (-dz / l) * w
      const nz = (dx / l) * w
      const k = pos.length / 3
      for (const [x, z] of [[x0 - nx, z0 - nz], [x0 + nx, z0 + nz], [x1 + nx, z1 + nz], [x1 - nx, z1 - nz]] as const) pos.push(x, groundAt(x, z) + lift, z)
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
    }
    for (const d of webs) {
      const pos: number[] = []
      const idx: number[] = []
      const rot = (d.x * 12.9898 + d.z * 78.233) % (Math.PI * 2)
      for (let s = 0; s < spokes; s++) {
        const a = rot + (s / spokes) * Math.PI * 2
        quad(pos, idx, d.x, d.z, d.x + Math.cos(a) * d.r, d.z + Math.sin(a) * d.r, 0.035, 0.05)
      }
      for (const f of rings) {
        const R = d.r * f
        for (let s = 0; s < spokes; s++) {
          const a0 = rot + (s / spokes) * Math.PI * 2
          const a1 = rot + ((s + 1) / spokes) * Math.PI * 2
          quad(pos, idx, d.x + Math.cos(a0) * R, d.z + Math.sin(a0) * R, d.x + Math.cos(a1) * R, d.z + Math.sin(a1) * R, 0.03, 0.05)
        }
      }
      // A faint veil between the strands.
      const c = pos.length / 3
      pos.push(d.x, groundAt(d.x, d.z) + 0.04, d.z)
      for (let s = 0; s <= 16; s++) {
        const a = rot + (s / 16) * Math.PI * 2
        const x = d.x + Math.cos(a) * d.r * 0.9
        const z = d.z + Math.sin(a) * d.r * 0.9
        pos.push(x, groundAt(x, z) + 0.04, z)
        if (s > 0) idx.push(c, c + s + 1, c + s)
      }
      const g = new BufferGeometry()
      g.setAttribute('position', new Float32BufferAttribute(pos, 3))
      g.setIndex(idx)
      parts.push(paint(g, '#eef0f8'))
    }
    const geo = merge(parts)
    for (const g of parts) g.dispose()
    this.owned.push(geo)
    const mat = new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    this.mats.push(mat)
    const mesh = markStill(new Mesh(geo, mat))
    mesh.renderOrder = 2
    this.root.add(mesh)
  }

  private buildPlates(plan: ZonePlan): void {
    if (!plan.plates.length) return
    const slab = merge([
      P(rcyl(0.64, 0.12, 0.04, 16, 2), '#8e8c98', [0, 0.02, 0]),
      P(torus(0.6, 0.05, 6, 20), '#6a6874', [0, 0.08, 0], [Math.PI / 2, 0, 0])
    ])
    this.owned.push(slab)
    // A lit plate's halo: a ring of its colour on the ground round it.
    const halo = new RingGeometry(0.66, 0.92, 32)
    halo.rotateX(-Math.PI / 2)
    this.owned.push(halo)
    for (const p of plan.plates) {
      const root = new Group()
      root.name = 'plate'
      root.position.set(p.x, groundAt(p.x, p.z), p.z)
      root.add(new Mesh(slab, celVC()))
      const line = new Mesh(lineOf(slab), outlineMat())
      line.renderOrder = -1
      root.add(line)
      const color = new Color(SYMBOL_COLOR[p.symbol % SYMBOL_COLOR.length]!)
      const mat = new MeshBasicMaterial({ color: color.clone().multiplyScalar(0.42), toneMapped: false })
      this.mats.push(mat)
      const geo = merge([symbolGeo(p.symbol, 0.3), rimTicks(0.54)])
      geo.rotateX(-Math.PI / 2)
      this.owned.push(geo)
      const sym = new Mesh(geo, mat)
      sym.position.y = 0.095
      root.add(sym)
      const haloMat = new MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false })
      this.mats.push(haloMat)
      const ring = new Mesh(halo, haloMat)
      ring.position.set(p.x, 0.05 + groundAt(p.x, p.z), p.z)
      ring.renderOrder = 3
      ring.visible = false
      this.root.add(ring)
      this.root.add(root)
      this.plates.push({ id: p.id, root, mat, halo: ring, color, lit: 0, aim: 0, press: 0, wrong: 0, x: p.x, z: p.z, gy: groundAt(p.x, p.z) })
    }
  }

  /** The rocks that seal a hidden pocket: one heap to a sealed cell. */
  private buildDoors(plan: ZonePlan): void {
    if (!plan.doors.length) return
    // Narrow enough to keep on its sealed cell (a heap reached half a cell
    // out over the open ground in front: `propRoles.ts`), as tall as ever.
    const stones: Array<[number, number, string, [number, number, number]]> = [[0.95, 5, '#8d8a94', [0, 0.62, 0]], [0.6, 12, '#a5a2ac', [0.5, 0.36, 0.42]], [0.52, 19, '#77747e', [-0.52, 0.3, 0.3]], [0.56, 27, '#9a97a1', [-0.1, 1.3, -0.12]]]
    const rockGeo = merge(stones.flatMap(([r, n, hex, p], q) => boulder([r, r * 0.95, r], hex, p, [0, n, 0]) ?? [P(rock(r, n, q ? 9 : 10, q ? 7 : 8), hex, p)])).scale(0.7, 1, 0.7)
    this.owned.push(rockGeo)
    for (const d of plan.doors) {
      // The first level's gate is a palisade with a gate piece, not rocks (`buildGate`).
      if (d.style === 'palisade' || d.style === 'cart' || d.style === 'nook') continue
      const geo = rockGeo
      const rng = mulberry32((plan.seed ^ (0x51d0 + d.id)) >>> 0)
      const rocks: DoorView['rocks'] = []
      for (const k of d.cells) {
        const i = k % plan.w
        const x = (i + 0.5) * CELL
        const z = ((k - i) / plan.w + 0.5) * CELL
        // The wall goes from the door inward: the nearest rocks fall first.
        const delay = Math.min(1.1, Math.hypot(x - d.x, z - d.z) * 0.085)
        rocks.push({ x: x + (rng() - 0.5) * 0.16, z: z + (rng() - 0.5) * 0.16, rot: rng() * Math.PI * 2, s: 0.92 + rng() * 0.13, delay, dust: false })
      }
      const mesh = new InstancedMesh(geo, celVCInst(), rocks.length)
      mesh.name = 'doorRocks'
      const line = new InstancedMesh(lineOf(geo), outlineMat(undefined, undefined, true), rocks.length)
      line.renderOrder = -1
      const view: DoorView = { id: d.id, mesh, line, rocks, t: -1, wait: -1 }
      this.placeRocks(view, 0)
      this.root.add(mesh, line)
      this.doors.push(view)
    }
  }

  /**
   * The first level's gate (#194): a palisade of pointed logs bound by two rails across the whole width of the road, and in its middle
   * the gate piece: two tall posts, a lintel, and two plank leaves with iron bands and a lock between them. The fence's cells are
   * blocks for good; only the gate's cells open, when the silver key is carried to it, and the leaves swing in toward the boss.
   */
  /**
   * The ambush's trapdoor: a big plank hatch in the middle of the clearing, two leaves hinged at the outer edges that swing UP like
   * cellar doors. Under them a pit: earth walls that rise round it as it opens, a dark floor and wooden stakes, their tips
   * dark with blood (the ground itself cannot be cut, so the pit is built up out of it).
   */
  private buildTrapdoor(plan: ZonePlan): void {
    const a = plan.packs.find(q => q.ambush)?.ambush
    if (!a) return
    const S = TRAP_SIZE
    const half = S / 2
    // The ground under it is the highest of its corners: the hatch lies on it, never sunk in it.
    const base = Math.max(groundAt(a.x - half, a.z - half), groundAt(a.x + half, a.z - half), groundAt(a.x - half, a.z + half), groundAt(a.x + half, a.z + half), groundAt(a.x, a.z))
    const root = new Group()
    root.name = 'trapdoor'
    // The pit's floor: dark earth, its top inside the shut leaves' thickness (so nothing is coplanar).
    const pit = merge([P(rbox(S - 0.1, 0.1, S - 0.1, 0.3, 6, 3), '#33241a', [a.x, base + 0.02, a.z])])
    this.owned.push(pit)
    root.add(new Mesh(pit, celVC()))
    // The dug-out edge: a low, lumpy bank of turned earth along the two sides the leaves do not lie on (the leaves fall outward flat on the
    // other two). Hidden while shut; it heaves up as the hatch opens.
    const T = 0.5
    const WH = 0.26
    const wl: BufferGeometry[] = []
    const lrng = mulberry32((plan.seed ^ 0x3d17) >>> 0)
    for (const sgn of [-1, 1]) {
      const zc = sgn * (half + T / 2 - 0.05)
      wl.push(P(rbox(S + 0.3, WH, T, 0.5, 10, 4), '#6b4f30', [0, WH / 2 - 0.06, zc]))
      for (let i = 0; i < 9; i++) {
        const lx = -half - 0.1 + (i / 8) * (S + 0.2)
        const r = 0.16 + lrng() * 0.12
        wl.push(P(sph(r, 7, 5), lrng() < 0.5 ? '#7d6040' : '#5a4228', [lx, WH * 0.6, zc + (lrng() - 0.5) * 0.3], [0, 0, 0], [1.3, 0.8, 1]))
      }
    }
    const wallGeo = merge(wl)
    this.owned.push(wallGeo)
    const walls = new Group()
    walls.position.set(a.x, base, a.z)
    const wallMesh = new Mesh(wallGeo, celVC())
    const wallLine = new Mesh(lineOf(wallGeo), outlineMat())
    wallLine.renderOrder = -1
    walls.add(wallMesh, wallLine)
    walls.visible = false
    root.add(walls)
    // The stakes: a band down the middle (clear of the leaves' underside as they lift), tilted a little, tips dark red.
    const rng = mulberry32((plan.seed ^ 0x51ce) >>> 0)
    const sp: BufferGeometry[] = []
    const floorY = base + 0.07
    for (let i = 0; i < 24; i++) {
      const sx = (rng() - 0.5) * 2.0
      const sz = (rng() - 0.5) * (S - 0.7)
      const h = 0.34 + rng() * 0.22
      const tilt: [number, number, number] = [(rng() - 0.5) * 0.26, 0, (rng() - 0.5) * 0.26]
      sp.push(P(rcone(0.085, 0.012, h, 0.01, 6), '#a07c4a', [sx, floorY + h / 2 - 0.03, sz], tilt))
      sp.push(P(rcone(0.055, 0.014, h * 0.45, 0.008, 6), '#8c1414', [sx - tilt[2] * h * 0.34, floorY + h * 0.78, sz + tilt[0] * h * 0.34], tilt))
    }
    for (let i = 0; i < 5; i++) sp.push(P(rcyl(0.28 + rng() * 0.22, 0.03, 0.012, 9, 1), '#6b0e10', [(rng() - 0.5) * 2.2, floorY + 0.03, (rng() - 0.5) * (S - 1)]))
    const spikeGeo = merge(sp)
    this.owned.push(spikeGeo)
    const spikes = new Group()
    spikes.position.set(a.x, 0, a.z)
    const spikeLine = new Mesh(lineOf(spikeGeo), outlineMat())
    spikeLine.renderOrder = -1
    spikes.add(new Mesh(spikeGeo, celVC()), spikeLine)
    spikes.visible = false
    root.add(spikes)
    const W = half - 0.04
    const leafGeo = (): BufferGeometry => {
      const g: BufferGeometry[] = [P(rbox(W, 0.14, S - 0.1, 0.3, 8, 4), '#7a5230', [W / 2, 0, 0])]
      for (let i = 1; i < 4; i++) g.push(P(rbox(0.04, 0.16, S - 0.12, 0.3, 4, 3), '#4f331b', [(W * i) / 4, 0.005, 0]))
      for (const zz of [-S * 0.3, S * 0.3]) g.push(P(rbox(W, 0.17, 0.2, 0.3, 6, 3), '#4a4e58', [W / 2, 0.01, zz]))
      g.push(P(torus(0.16, 0.04, 6, 12), '#b9c0cc', [W - 0.35, 0.09, 0], [Math.PI / 2, 0, 0]))
      return merge(g)
    }
    const leaves: Array<{ g: Group; dir: number }> = []
    for (const dir of [-1, 1]) {
      const gm = leafGeo()
      this.owned.push(gm)
      const grp = new Group()
      // The hinge is the outer edge; the leaf runs from it toward the middle.
      grp.position.set(a.x + dir * half, base + 0.08, a.z)
      grp.userData.y0 = base + 0.08
      const inner = new Group()
      inner.scale.x = -dir
      const m = new Mesh(gm, celVC())
      const ln = new Mesh(lineOf(gm), outlineMat())
      ln.renderOrder = -1
      inner.add(m, ln)
      grp.add(inner)
      root.add(grp)
      leaves.push({ g: grp, dir })
    }
    // The bandits' cover (#258): heaps of earth and turf shovelled over the planks, sloppily: most of the wood is under them, a corner,
    // an edge and the ring of the lock still show. Gone the moment the hatch moves (it slides off the leaves into the pit).
    const cg: BufferGeometry[] = []
    const crng = mulberry32((plan.seed ^ 0x2580) >>> 0)
    const top = base + 0.165
    const SOILS = ['#6b4f30', '#7d6040', '#5f4630']
    const TURF = ['#5f8a3a', '#6e9a44', '#557d34']
    // A grid of overlapping heaps over the square, leaving out one corner's worth and a strip at one edge.
    const bare = crng() < 0.5 ? -1 : 1
    for (let gx = 0; gx < 5; gx++) {
      for (let gz = 0; gz < 5; gz++) {
        const u = -half + 0.3 + (gx / 4) * (S - 0.6)
        const v = -half + 0.3 + (gz / 4) * (S - 0.6)
        if (gx === (bare < 0 ? 0 : 4) && gz >= 3) continue
        if (gz === 4 && gx === 2) continue
        const r = 0.42 + crng() * 0.18
        const turf = crng() < 0.4
        cg.push(P(ell(r, 0.1 + crng() * 0.08, r * (0.85 + crng() * 0.3), 9, 5), turf ? TURF[Math.floor(crng() * 3)]! : SOILS[Math.floor(crng() * 3)]!,
          [a.x + u + (crng() - 0.5) * 0.2, top + 0.02 + crng() * 0.04, a.z + v + (crng() - 0.5) * 0.2], [0, crng() * 3, 0]))
      }
    }
    // A few tufts of grass stuck in it, and clods tumbled off its edges onto the ground round it.
    for (let q = 0; q < 9; q++) {
      const u = (crng() - 0.5) * (S - 0.8)
      const v = (crng() - 0.5) * (S - 0.8)
      cg.push(P(rcone(0.05, 0.004, 0.22, 0.01, 4), TURF[q % 3]!, [a.x + u, top + 0.22, a.z + v], [(crng() - 0.5) * 0.5, 0, (crng() - 0.5) * 0.5]))
    }
    for (let q = 0; q < 10; q++) {
      const ang = crng() * Math.PI * 2
      const d = half + 0.15 + crng() * 0.35
      cg.push(P(sph(0.07 + crng() * 0.06, 6, 4), SOILS[q % 3]!, [a.x + Math.cos(ang) * d, groundAt(a.x + Math.cos(ang) * d, a.z + Math.sin(ang) * d) + 0.02, a.z + Math.sin(ang) * d], [0, 0, 0], [1.2, 0.7, 1]))
    }
    const coverGeo = merge(cg)
    this.owned.push(coverGeo)
    const cover = new Group()
    const coverLine = new Mesh(lineOf(coverGeo), outlineMat())
    coverLine.renderOrder = -1
    cover.add(new Mesh(coverGeo, celVC()), coverLine)
    root.add(cover)
    this.root.add(root)
    this.trap = { leaves, t: this.plan && this.sim.groups.some(g => g.ambush?.sprung) ? 2 : -1, x: a.x, z: a.z, spikes, walls, crack: -1, dust: 0, cover }
    if (this.trap.t >= 0) this.setTrap(1)
  }

  /** The leaves, u of the way open (0 shut, 1 standing up on end beside the pit; a little past it for the bounce). */
  private setTrap(u: number): void {
    const tp = this.trap
    if (!tp) return
    // Swing up and over: at the end they lie flat on the ground outside the hole, like cellar doors thrown open.
    for (const l of tp.leaves) {
      l.g.rotation.z = -l.dir * Math.PI * Math.min(1.05, u)
      // Lying open they are thin and low on the ground: the hero walks over them, not into them.
      l.g.position.y = l.g.userData.y0 as number
      l.g.children[0]!.scale.y = 1 - 0.65 * Math.max(0, Math.min(1, (u - 0.6) / 0.4))
    }
    tp.walls.visible = u > 0.01
    tp.cover.visible = u <= 0.01
    tp.walls.scale.y = Math.min(1, u * 3)
    tp.spikes.visible = u > 0.01
    tp.spikes.scale.y = Math.max(0.02, Math.min(1, u * 3))
  }

  /**
   * The ambush's cart on the left, drawn on its own: whole until the hatch gives way, then it comes apart — planks, two
   * wheels, a crate, a barrel and a scrap of canvas fly out and lie low on the ground (the cart's cells open for the same moment, `sim/ambush.ts`).
   */
  private buildCart(d: DressPlan, lit: BufferGeometry[], y: number, seed: number): void {
    const whole = new Group()
    const wg = merge(dropBuried(lit))
    this.owned.push(wg)
    const wm = new Mesh(wg, celVC())
    const wl = new Mesh(lineOf(wg), outlineMat())
    wl.renderOrder = -1
    whole.add(wm, wl)
    whole.position.set(d.x, y, d.z)
    whole.rotation.y = d.a
    this.root.add(whole)
    const rng = mulberry32((seed ^ 0xc477) >>> 0)
    const specs: Array<{ g: BufferGeometry; rest: number }> = []
    const add = (g: BufferGeometry, rest: number): void => { this.owned.push(g); specs.push({ g, rest }) }
    for (let i = 0; i < 5; i++) add(merge([P(rbox(1.0 + rng() * 0.7, 0.07, 0.22, 0.3, 4, 2), i % 2 ? '#7a5634' : '#6a4a2c', [0, 0, 0])]), 0.05)
    for (let i = 0; i < 2; i++) add(merge([P(rcyl(0.46, 0.1, 0.03, 12, 1), '#5a3e26', [0, 0, 0])]), 0.07)
    add(merge([P(rbox(0.6, 0.28, 0.6, 0.3, 4, 4), '#a07444', [0, 0, 0])]), 0.16)
    add(merge([P(rcyl(0.26, 0.5, 0.05, 9, 2), '#6a4428', [0, 0, 0], [0, 0, Math.PI / 2])]), 0.28)
    add(merge([P(rbox(1.0, 0.04, 0.8, 0.3, 4, 2), '#d8ccae', [0, 0, 0])]), 0.04)
    const group = new Group()
    group.visible = false
    const bits: LevelProps['carts'][number]['bits'] = []
    specs.forEach((sp, i) => {
      const m = new Group()
      const mesh = new Mesh(sp.g, celVC())
      const line = new Mesh(lineOf(sp.g), outlineMat())
      line.renderOrder = -1
      m.add(mesh, line)
      const ang = (i / specs.length) * Math.PI * 2 + rng()
      const r = 0.7 + rng() * 1.3
      const tx = d.x + Math.cos(ang) * r
      const tz = d.z + Math.sin(ang) * r
      m.position.set(d.x, y + 0.9, d.z)
      m.rotation.y = rng() * 6
      group.add(m)
      bits.push({ m, from: [d.x, y + 0.9, d.z], to: [tx, groundAt(tx, tz) + sp.rest, tz], spin: 3 + rng() * 5, rest: sp.rest })
      m.rotation.y = rng() * Math.PI * 2
    })
    this.root.add(group)
    const cart = { whole, group, bits, t: this.sim.groups.some(g => g.ambush?.sprung) ? 1 : -1, x: d.x, z: d.z }
    this.carts.push(cart)
    if (cart.t >= 1) { whole.visible = false; group.visible = true; for (const b of bits) { b.m.position.set(b.to[0], b.to[1], b.to[2]) } }
  }


  private buildGate(plan: ZonePlan): void {
    const gp = plan.gate
    const door = gp ? plan.doors.find(d => d.id === gp.door) : undefined
    if (!gp || !door) return
    const cellsAll = [...gp.fence, ...door.cells].map(k => { const i = k % plan.w; return { x: (i + 0.5) * CELL, z: ((k - i) / plan.w + 0.5) * CELL } })
    // The line of the wall: through its two farthest cells.
    let a = cellsAll[0]!
    let b = cellsAll[0]!
    let far = -1
    for (const p of cellsAll) for (const q of cellsAll) { const dd = Math.hypot(p.x - q.x, p.z - q.z); if (dd > far) { far = dd; a = p; b = q } }
    let dx = b.x - a.x
    let dz = b.z - a.z
    const dl = Math.hypot(dx, dz) || 1
    dx /= dl
    dz /= dl
    if (!(far > 0)) { dx = 1; dz = 0 }
    const gx = door.x
    const gz = door.z
    const GW = 1.5
    const along = (x: number, z: number): number => (x - gx) * dx + (z - gz) * dz
    const sorted = cellsAll.slice().sort((p, q) => along(p.x, p.z) - along(q.x, q.z))
    // The ends reach half a cell further, into the rock either side.
    const first = sorted[0]!
    const last = sorted[sorted.length - 1]!
    const pts = [{ x: first.x - dx * 0.75, z: first.z - dz * 0.75 }, ...sorted, { x: last.x + dx * 0.75, z: last.z + dz * 0.75 }]
    const inGate = (x: number, z: number): boolean => Math.abs(along(x, z)) < GW + 0.12 && Math.hypot(x - gx, z - gz) < GW + 0.6
    const rng = mulberry32((plan.seed ^ 0x9a7e) >>> 0)
    const stakes = mulberry32((plan.seed ^ 0x57a4) >>> 0)
    const parts: BufferGeometry[] = []
    const WOOD = ['#8a5a30', '#9a6a38', '#7a4c28', '#946236', '#84562e']
    const log = (x: number, z: number, hh: number, r: number, c: string): void => {
      const y = groundAt(x, z) - 0.05
      const all = hh + r * 2.2
      parts.push(...(post(r, all, c, [x, y + all / 2, z], [0, x * 7 + z * 3, 0], 'uStake') ?? [P(rcyl(r, hh, 0.04, 7, 1), c, [x, y + hh / 2, z]), P(rcone(r, 0.025, r * 2.2, 0.02, 7), c, [x, y + hh + r * 1.1, z])]))
    }
    const beam = (x0: number, z0: number, x1: number, z1: number, y: number, c: string, odd: boolean): void => {
      const len = Math.hypot(x1 - x0, z1 - z0)
      if (len < 0.05) return
      // Two beams overlap where they meet: every other one is thinner, so no face of one lies in a face of the next.
      const h = odd ? 0.105 : 0.13, d = odd ? 0.125 : 0.15
      const ang = Math.atan2(-(z1 - z0), x1 - x0)
      const mx = (x0 + x1) / 2
      const mz = (z0 + z1) / 2
      parts.push(...(block(len + 0.12, h, d, c, [mx, groundAt(mx, mz) + y, mz], [0, ang, 0]) ?? [P(rbox(len + 0.12, h, d, 0.4, 6, 3), c, [mx, groundAt(mx, mz) + y, mz], [0, ang, 0])]))
    }
    for (let q = 0; q + 1 < pts.length; q++) {
      const p0 = pts[q]!
      const p1 = pts[q + 1]!
      const len = Math.hypot(p1.x - p0.x, p1.z - p0.z)
      const n = Math.max(1, Math.round(len / 0.5))
      for (let t = 0; t < n; t++) {
        const x = p0.x + ((p1.x - p0.x) * t) / n
        const z = p0.z + ((p1.z - p0.z) * t) / n
        if (inGate(x, z)) continue
        log(x + (rng() - 0.5) * 0.06, z + (rng() - 0.5) * 0.06, 1.75 + rng() * 0.45, 0.17 + rng() * 0.03, WOOD[Math.floor(rng() * WOOD.length)]!)
        // A row of shorter stakes along each side of the wall, between the tall logs: the fence's cells stop a body by their whole width
        // (a cell is 1.5 m), so what is drawn fills it (a wall a third of a cell thick would leave invisible walls either side of it).
        for (const side of [-0.62, 0.62]) {
          const sx = x - dz * side + dx * 0.25
          const sz = z + dx * side + dz * 0.25
          if (!inGate(sx, sz)) log(sx, sz, 1.0 + stakes() * 0.35, 0.15 + stakes() * 0.02, WOOD[Math.floor(stakes() * WOOD.length)]!)
        }
      }
      if (!(inGate(p0.x, p0.z) && inGate(p1.x, p1.z))) {
        beam(p0.x, p0.z, p1.x, p1.z, 0.55, '#6a4424', q % 2 === 1)
        beam(p0.x, p0.z, p1.x, p1.z, 1.32, '#6a4424', q % 2 === 1)
      }
    }
    // The gate piece: a tall post either side, a lintel over them, an iron ring hung from it.
    const gatePost = (sgn: number): void => {
      const x = gx + dx * GW * sgn
      const z = gz + dz * GW * sgn
      const y = groundAt(x, z) - 0.05
      parts.push(...(post(0.31, 2.9, '#6e4526', [x, y + 1.45, z]) ?? [P(rcyl(0.3, 2.9, 0.06, 8, 1), '#6e4526', [x, y + 1.45, z])]),
        ...(block(0.74, 0.16, 0.74, '#5a3820', [x, y + 2.95, z]) ?? [P(rbox(0.74, 0.16, 0.74, 0.3, 6, 3), '#5a3820', [x, y + 2.95, z])]), P(rcone(0.3, 0.1, 0.4, 0.02, 8), '#7a4c28', [x, y + 3.2, z]))
    }
    gatePost(-1)
    gatePost(1)
    const turn = Math.atan2(-dz, dx)
    const ly = Math.max(groundAt(gx - dx * GW, gz - dz * GW), groundAt(gx + dx * GW, gz + dz * GW)) + 2.5
    parts.push(...(block(GW * 2 + 0.5, 0.28, 0.3, '#6e4526', [gx, ly, gz], [0, turn, 0]) ?? [P(rbox(GW * 2 + 0.5, 0.28, 0.3, 0.3, 8, 4), '#6e4526', [gx, ly, gz], [0, turn, 0])]))
    parts.push(P(torus(0.13, 0.035, 6, 12), '#b9c0cc', [gx, ly - 0.32, gz], [0, turn, 0]))
    const geo = merge(parts)
    this.owned.push(geo)
    const root = new Group()
    root.name = 'palisade'
    const body = new Mesh(geo, celVC())
    const line = new Mesh(lineOf(geo), outlineMat())
    line.renderOrder = -1
    root.add(body, line)
    // The leaves: planks with two iron bands; one carries the lock on its free edge.
    const leafGeo = (lock: boolean): BufferGeometry => {
      const W = GW - 0.32
      // (Sculpted: five boards of their own. Drawn: one, with the seams on it.)
      const boards = [0, 1, 2, 3, 4].map(i => block(W / 5 - 0.012, 1.78 - (i % 2) * 0.05, 0.13, i % 2 ? '#8a5a30' : '#96643a', [(W * (i + 0.5)) / 5, 0.92, 0], [0, 0, 0], 'uPlank'))
      const g: BufferGeometry[] = boards[0] ? boards.flatMap(q => q!) : [P(rbox(W, 1.78, 0.13, 0.3, 8, 6), '#8a5a30', [W / 2, 0.92, 0])]
      if (!boards[0]) for (let i = 1; i < 5; i++) g.push(P(rbox(0.035, 1.74, 0.15, 0.3, 4, 4), '#5e3b1f', [(W * i) / 5, 0.92, 0]))
      for (const y of [0.42, 1.5]) g.push(...(block(W, 0.12, 0.17, '#4a4e58', [W / 2, y, 0]) ?? [P(rbox(W, 0.12, 0.17, 0.3, 6, 3), '#4a4e58', [W / 2, y, 0])]))
      if (lock) g.push(P(rbox(0.24, 0.28, 0.2, 0.4, 6, 4), '#e0a830', [W - 0.16, 0.9, 0]), P(torus(0.07, 0.025, 6, 10), '#f0c040', [W - 0.16, 1.1, 0]))
      return merge(g)
    }
    // Which way is the boss, across the wall.
    const boss = plan.packs.find(q => q.finale)
    const nx = -dz
    const nz = dx
    const bossSide = boss && (boss.x - gx) * nx + (boss.z - gz) * nz < 0 ? -1 : 1
    const hinge = (sgn: number, lock: boolean): { g: Group; shut: number; open: number } => {
      const hx = gx + dx * GW * sgn
      const hz = gz + dz * GW * sgn
      const gm = leafGeo(lock)
      this.owned.push(gm)
      const grp = new Group()
      grp.position.set(hx, groundAt(hx, hz) - 0.02, hz)
      const m = new Mesh(gm, celVC())
      const ln = new Mesh(lineOf(gm), outlineMat())
      ln.renderOrder = -1
      grp.add(m, ln)
      // Local +x runs along the leaf, hinge to free edge: toward the middle of the gate. A turn of t about y sends it along (cos t, -sin t).
      const ux = -sgn * dx
      const uz = -sgn * dz
      const shut = Math.atan2(-uz, ux)
      // It swings in toward the boss: of the two quarter turns, the one whose free edge ends on the boss's side.
      const side = (t: number): number => (Math.cos(t) * nx - Math.sin(t) * nz) * bossSide
      const open = side(shut + Math.PI * 0.52) >= side(shut - Math.PI * 0.52) ? shut + Math.PI * 0.52 : shut - Math.PI * 0.52
      grp.rotation.y = shut
      root.add(grp)
      return { g: grp, shut, open }
    }
    this.root.add(root)
    this.gate = { door: gp.door, leaves: [hinge(-1, true), hinge(1, false)], t: -1, wait: -1, x: gx, z: gz }
  }

  /** Write a door's rocks: standing (t = 0) or sinking into the ground. */
  private placeRocks(d: DoorView, t: number): void {
    for (let n = 0; n < d.rocks.length; n++) {
      const r = d.rocks[n]!
      const u = Math.max(0, Math.min(1, (t - r.delay) / 0.55))
      // A shudder, then down and gone.
      const sink = u * u
      const shudder = u > 0 && u < 1 ? Math.sin(t * 60 + n) * 0.04 * (1 - u) : 0
      _q.setFromAxisAngle(_up, r.rot + u * 0.5)
      _p.set(r.x + shudder, groundAt(r.x, r.z) - sink * 2.2, r.z)
      const s = r.s * (1 - sink * 0.35)
      _s.set(s, s, s)
      _m.compose(_p, _q, _s)
      d.mesh.setMatrixAt(n, _m)
      d.line.setMatrixAt(n, _m)
    }
    d.mesh.instanceMatrix.needsUpdate = true
    d.line.instanceMatrix.needsUpdate = true
    d.mesh.computeBoundingSphere()
    d.line.computeBoundingSphere()
  }

  private buildChests(): void {
    const geos = new Map<ChestTier, ReturnType<typeof chestSet>>()
    for (const c of this.sim.chests) {
      if (c.role === 'cage' || c.role === 'kingCage') { this.buildCage(c); continue }
      let g = geos.get(c.tier)
      if (!g) {
        g = chestSet(c.tier)
        geos.set(c.tier, g)
        this.owned.push(g.base, g.baseInk, g.lid, g.lidInk, g.glow)
      }
      const look = CHEST_LOOK[c.tier]
      const root = new Group()
      root.name = 'chest'
      root.position.set(c.x, groundAt(c.x, c.z), c.z)
      // Its front faces where the hero will stand.
      root.rotation.y = Math.atan2(c.sx - c.x, c.sz - c.z)
      root.scale.setScalar(look.scale)
      const mats = chestMats(g)
      const base = new Mesh(g.base, mats.body)
      const bo = new Mesh(g.baseInk, mats.ink)
      bo.renderOrder = -1
      const lid = new Group()
      lid.position.set(...CHEST_HINGE)
      lid.add(new Mesh(g.lid, mats.body))
      const lo = new Mesh(g.lidInk, mats.ink)
      lo.renderOrder = -1
      lid.add(lo)
      const glow = new Mesh(g.glow, glowVC())
      glow.visible = false
      root.add(base, bo, glow, lid)
      // The treasure map's chest (#89): half sunk in a heap of dug earth, an X
      // painted beside it (two strokes at two heights: never one plane).
      if (c.role === 'treasure') {
        const dirt = this.treasureGeo()
        const mound = new Mesh(dirt, celVC())
        // Ground cover (`propRoles.ts`): the chest in it is what stops a body.
        mound.name = 'treasureMound'
        root.add(mound)
        const dl = new Mesh(lineOf(dirt), outlineMat())
        dl.renderOrder = -1
        root.add(dl)
      }
      const open = c.state === 'open'
      const view: ChestView = {
        id: c.id, tier: c.tier, root, lid, glow, open: open ? 1 : 0, aim: open ? 1 : 0, liftT: 0, popT: -1,
        show: c.state === 'hidden' ? 0 : 1, glint: 1 + Math.random() * 3, x: c.x, z: c.z
      }
      root.visible = c.state !== 'hidden'
      this.root.add(root)
      this.chests.push(view)
    }
  }

  /**
   * A cage (#100): four posts, bars on three sides and a roof, the door in
   * front hinged at the top (it swings up and out like a chest's lid), and
   * whoever is held in it. Built at life size inside the chest's scale.
   */
  private buildCage(c: ChestState): void {
    const def = cageOf(this.sim.zone, this.sim.invaded)
    // The first visit's camp (#156): one big cage, three cells wide, three teachers in it.
    const wide = !!this.sim.camp
    // The Goblin King's prisoners (#269) are behind iron.
    const iron = !wide && (c.role === 'kingCage' || def?.kind === 'iron')
    const wood = iron ? '#4a4e58' : '#7a4c2c'
    const bar = iron ? '#7a808c' : '#9a6a3c'
    const k = 1 / CHEST_LOOK[c.tier].scale
    const H = 1.7
    const R = 0.68
    /** Half its width: one cell's cage, or three cells' (the door in the middle one). */
    const RX = wide ? R + 2 * CELL : R
    const parts: BufferGeometry[] = []
    // The ground under the cage's footprint is not level: the cage stands on its lowest point and every post and bar reaches
    // down far enough to meet the highest, so no part of it hangs in the air and the people inside stand on the same earth.
    const rot = Math.atan2(c.sx - c.x, c.sz - c.z)
    let gLo = Infinity
    let gHi = -Infinity
    for (let ix = -4; ix <= 4; ix++) {
      for (const iz of [-1, 0, 1]) {
        const lx = (ix / 4) * RX
        const lz = iz * R
        const wx = c.x + lx * Math.cos(rot) + lz * Math.sin(rot)
        const wz = c.z - lx * Math.sin(rot) + lz * Math.cos(rot)
        const g = groundAt(wx, wz)
        gLo = Math.min(gLo, g)
        gHi = Math.max(gHi, g)
      }
    }
    const ext = Math.max(0, gHi - gLo) + 0.12
    const posts: Array<readonly [number, number]> = [[-RX, -R], [RX, -R], [-RX, R], [RX, R]]
    if (wide) for (const sx of [-1, 1]) for (const m of [0.5, 1.5]) posts.push([sx * CELL * m, -R], [sx * CELL * m, R])
    for (const [px, pz] of posts) parts.push(...(post(0.08, H + 0.2 + ext, wood, [px, H / 2 - 0.1 - ext / 2, pz], [0, px, 0]) ?? [xform(paint(rcyl(0.07, H + 0.2 + ext, 0.02, 8, 1), wood), [px, H / 2 - 0.1 - ext / 2, pz])]))
    const rod = (px: number, pz: number): void => {
      parts.push(...(post(0.034, H + ext, bar, [px, H / 2 - ext / 2, pz], [0, 0, 0], iron ? 'uIron' : 'uPole') ?? [xform(paint(rcyl(0.03, H + ext, 0.01, 6, 1), bar), [px, H / 2 - ext / 2, pz])]))
    }
    // Bars on the back and the two sides (the front is the door), a rail along the top.
    const back = wide ? 19 : 3
    for (let q = 1; q <= back; q++) {
      const t = -RX + (2 * RX * q) / (back + 1)
      if (wide && [0.5, 1.5].some(m => Math.abs(Math.abs(t) - CELL * m) < 0.1)) continue
      rod(t, -R)
    }
    for (let q = 1; q <= 3; q++) {
      const t = -R + (2 * R * q) / 4
      rod(-RX, t)
      rod(RX, t)
    }
    // The big cage's front either side of its door: bars, as at the back.
    if (wide) for (const sx of [-1, 1]) for (const t of [0.42, 0.84, 1.26, 1.68, 2.1, 2.52]) {
      const px = sx * (CELL / 2 + t)
      if (Math.abs(Math.abs(px) - CELL * 1.5) < 0.1) continue
      rod(px, R)
    }
    parts.push(...(sculptProp(['cageRoof', { y: H + 0.05, s: [2 * RX + 0.36, 0.14, 2 * R + 0.36], a: wood }])?.lit ?? [xform(paint(rbox(2 * RX + 0.36, 0.14, 2 * R + 0.36, 0.2, 8, 4), wood), [0, H + 0.05, 0])]))
    parts.push(...(block(2 * RX + 0.1, 0.08, 0.1, wood, [0, 0.5, -R]) ?? [xform(paint(rbox(2 * RX + 0.1, 0.08, 0.1, 0.3, 6, 3), wood), [0, 0.5, -R])]))
    const body = merge(parts).scale(k, k, k)
    this.owned.push(body)
    const root = new Group()
    root.name = 'cage'
    root.position.set(c.x, gLo, c.z)
    root.rotation.y = rot
    root.scale.setScalar(CHEST_LOOK[c.tier].scale)
    const bm = new Mesh(body, celVC())
    const bo = new Mesh(lineOf(body), outlineMat())
    bo.renderOrder = -1
    root.add(bm, bo)
    // The door: a frame and three bars hanging from the top rail.
    const door: BufferGeometry[] = []
    for (let q = 0; q <= 4; q++) {
      const hex = q === 0 || q === 4 ? wood : bar, at: [number, number, number] = [-R + 0.08 + ((2 * R - 0.16) * q) / 4, -(H - 0.12) / 2, 0]
      door.push(...(post(0.034, H - 0.12, hex, at, [0, 0, 0], iron ? 'uIron' : 'uPole') ?? [xform(paint(rcyl(0.03, H - 0.12, 0.01, 6, 1), hex), at)]))
    }
    door.push(...(block(2 * R - 0.1, 0.08, 0.1, wood, [0, -0.9, 0]) ?? [xform(paint(rbox(2 * R - 0.1, 0.08, 0.08, 0.3, 6, 3), wood), [0, -0.9, 0])]))
    door.push(xform(paint(rbox(0.16, 0.2, 0.06, 0.3, 6, 3), iron ? '#c8a040' : '#3a3a3a'), [0.32, -0.95, 0.06]))
    const dg = merge(door).scale(k, k, k)
    this.owned.push(dg)
    const lid = new Group()
    lid.position.set(0, (H - 0.02) * k, (R + 0.02) * k)
    const dm = new Mesh(dg, celVC())
    const dl = new Mesh(lineOf(dg), outlineMat())
    dl.renderOrder = -1
    lid.add(dm, dl)
    root.add(lid)
    const glow = new Mesh(new BufferGeometry(), glowVC())
    glow.visible = false
    const open = c.state === 'open'
    this.root.add(root)
    this.chests.push({
      id: c.id, tier: c.tier, root, lid, glow, open: open ? 1 : 0, aim: open ? 1 : 0, liftT: 0, popT: -1,
      show: 1, glint: 1 + Math.random() * 3, x: c.x, z: c.z, cage: true
    })
    // A cage the Syndicate's wagon took (#286) is not there on a resumed level either.
    root.visible = c.state !== 'hidden'
  }

  /** The camp's cage gone with the Syndicate's wagon (#286), behind the black card. */
  dropCage(id: number): void {
    const v = this.chests.find(q => q.id === id && q.cage)
    if (v) v.root.visible = false
  }

  private buildHerbs(): void {
    // The treasure map's pieces (#89): a rolled scrap with a glowing seal.
    this.sim.pieces.forEach((p, i) => {
      const g = mapPieceGeometry()
      const root = new Group()
      root.name = 'herb'
      root.position.set(p.x, groundAt(p.x, p.z), p.z)
      root.rotation.y = (i * 2.399 + 0.6) % (Math.PI * 2)
      root.scale.setScalar(HERB_SCALE)
      const body = new Mesh(g.lit, celVC())
      const line = new Mesh(lineOf(g.lit), outlineMat())
      line.renderOrder = -1
      root.add(body, line)
      if (g.glow) root.add(new Mesh(g.glow, glowVC()))
      // A boss's scrap is nowhere until he lets it fall (#203).
      root.visible = !p.taken && !(p.drop !== undefined && p.drop < 0)
      this.root.add(root)
      // It calls to be picked as the first level's flowers do (owner, 2026-12-15): a pool of light, a shaft, motes and a ring.
      const beckon = makeBeckon(MAP_PIECE_LIGHT, p.x, groundAt(p.x, p.z), p.z, i * 2.1)
      showBeckon(beckon, root.visible)
      this.root.add(beckon.halo, beckon.shaft)
      this.mats.push(beckon.haloMat, beckon.shaftMat)
      this.herbs.push({ id: -1 - i, kind: 'piece', piece: p.id, root, x: p.x, z: p.z, popT: -1, glint: 0.3 + i * 0.5, phase: i * 2.1, beckon })
    })
    // The first level's skill book (owner, 2026-12-15): it lies and calls like a piece of the map, in the same golden light.
    this.sim.books.forEach((bk, n) => {
      if (bk.taken) return
      const g = skillBookGeometry()
      const root = new Group()
      root.name = 'herb'
      root.position.set(bk.x, groundAt(bk.x, bk.z), bk.z)
      root.rotation.y = 0.5
      root.scale.setScalar(HERB_SCALE)
      const body = new Mesh(g.lit, celVC())
      const line = new Mesh(lineOf(g.lit), outlineMat())
      line.renderOrder = -1
      root.add(body, line)
      if (g.glow) root.add(new Mesh(g.glow, glowVC()))
      this.root.add(root)
      const beckon = makeBeckon(MAP_PIECE_LIGHT, bk.x, groundAt(bk.x, bk.z), bk.z, 1.3)
      showBeckon(beckon, true)
      this.root.add(beckon.halo, beckon.shaft)
      this.mats.push(beckon.haloMat, beckon.shaftMat)
      this.herbs.push({ id: -100 - n, kind: 'piece', piece: BOOK_VIEW + n, root, x: bk.x, z: bk.z, popT: -1, glint: 0.8, phase: 1.3 + n, beckon })
    })
    const beckons = herbBeckons(this.sim.zone)
    for (const h of this.sim.herbs) {
      if (!isPlant(h.kind)) continue
      const g = plantGeometry(h.kind)
      const root = new Group()
      root.name = 'herb'
      root.position.set(h.x, groundAt(h.x, h.z), h.z)
      root.rotation.y = (h.id * 2.399) % (Math.PI * 2)
      root.scale.setScalar(HERB_SCALE)
      const body = new Mesh(g.lit, celVC())
      const line = new Mesh(lineOf(g.lit), outlineMat())
      line.renderOrder = -1
      root.add(body, line)
      if (g.glow) root.add(new Mesh(g.glow, glowVC()))
      root.visible = !h.taken
      this.root.add(root)
      const view: HerbView = { id: h.id, kind: h.kind, root, x: h.x, z: h.z, popT: -1, glint: 0.5 + (h.id % 4) * 0.7, phase: h.id * 1.7 }
      if (beckons) {
        const b = makeBeckon(PLANT_BY_ID[h.kind].bloom, h.x, groundAt(h.x, h.z), h.z, h.id * 1.7)
        showBeckon(b, !h.taken)
        this.root.add(b.halo, b.shaft)
        this.mats.push(b.haloMat, b.shaftMat)
        view.beckon = b
      }
      this.herbs.push(view)
    }
  }

  /** The outcrops (#99): a boulder against the stone with a vein of the
   *  metal in it, nuggets bulging through its face. */
  private buildOres(): void {
    for (const o of this.sim.ores) {
      if (!isOre(o.kind)) continue
      const look = ORE_LOOK[o.kind]
      const root = new Group()
      root.name = 'ore'
      root.position.set(o.x, groundAt(o.x, o.z), o.z)
      // The vein's side towards the camera, each rock turned a little differently: what is in it, or was, is seen.
      root.rotation.y = ((o.id * 2.399 + 0.4) % 1.5) - 0.75
      const stone = grain(merge(sculptProp(['oreStone', { a: '#8c8a86' }])?.lit ?? [
        xform(paint(rock(1, 11 + o.id * 7), '#8c8a86'), [0, 0.42, 0], [0, 0, 0], [0.82, 0.62, 0.7]),
        xform(paint(rock(1, 5 + o.id * 3), '#7a7874'), [0.4, 0.2, 0.18], [0, 0.6, 0], [0.42, 0.3, 0.38])
      ]), 17 + o.id)
      this.owned.push(stone)
      const body = new Mesh(stone, celVC())
      const line = new Mesh(lineOf(stone), outlineMat())
      line.renderOrder = -1
      root.add(body, line)
      // The vein: nuggets set into the rock's face, standing proud of it.
      const lumps: BufferGeometry[] = []
      const spots: Array<[number, number, number, number]> = [[-0.3, 0.62, 0.48, 0.17], [0.12, 0.85, 0.42, 0.14], [0.32, 0.5, 0.52, 0.15], [-0.05, 0.36, 0.62, 0.12], [-0.5, 0.4, 0.3, 0.11]]
      spots.forEach(([x, y, z, r], q) => {
        const hex = q % 2 ? look.vein : look.glint
        lumps.push(...(boulder([r, r * 0.85, r], hex, [x, y, z], [q, q * 0.7, 0], 'oreLump') ?? [xform(paint(rock(1, 31 + q + o.id * 5, 7, 5), hex), [x, y, z], [q, q * 0.7, 0], [r, r * 0.85, r])]))
      })
      const vg = merge(lumps)
      this.owned.push(vg)
      const vein = new Group()
      const vb = new Mesh(vg, celVC())
      const vl = new Mesh(lineOf(vg), outlineMat())
      vl.renderOrder = -1
      vein.add(vb, vl)
      vein.visible = !o.spent
      root.add(vein)
      // Dug out: the hollows where the nuggets sat, and the rubble (`minedRock.ts`).
      const mg = minedMarks(stone, spots, o.id + 1)
      this.owned.push(mg)
      const mined = new Group()
      const ml = new Mesh(lineOf(mg), outlineMat())
      ml.renderOrder = -1
      mined.add(new Mesh(mg, celVC()), ml)
      mined.visible = !!o.spent
      root.add(mined)
      this.root.add(root)
      this.ores.push({ id: o.id, root, vein, mined, x: o.x, z: o.z, glow: look.glint, glint: 0.4 + o.id * 0.9, knockT: -1, soft: false })
    }
    // The gnomes' heaps (#294): nuggets of the vein's own colours, nowhere until their overseer is down.
    this.sim.gnomes?.heaps.forEach((h, k) => {
      if (!isOre(h.kind)) return
      const look = ORE_LOOK[h.kind]
      const lumps: BufferGeometry[] = []
      const at: Array<[number, number, number, number]> = [[-0.17, 0.11, 0.05, 0.15], [0.15, 0.1, -0.06, 0.14], [0.0, 0.12, 0.17, 0.13], [0.02, 0.27, 0.02, 0.12]]
      at.slice(0, Math.max(2, Math.min(4, h.n + 1))).forEach(([x, y, z, r], q) => {
        const hex = q % 2 ? look.glint : look.vein
        lumps.push(...(boulder([r, r * 0.85, r], hex, [x, y, z], [q, q * 0.9, 0], 'oreLump') ?? [xform(paint(rock(1, 41 + q + k * 7, 7, 5), hex), [x, y, z], [q, q * 0.9, 0], [r, r * 0.85, r])]))
      })
      const g = merge(lumps)
      this.owned.push(g)
      const root = new Group()
      root.name = 'oreHeap'
      const body = new Mesh(g, celVC())
      const line = new Mesh(lineOf(g), outlineMat())
      line.renderOrder = -1
      root.add(body, line)
      root.visible = h.drop >= 0 && !h.taken
      root.position.set(h.x, groundAt(h.x, h.z), h.z)
      this.root.add(root)
      this.heaps.push({ k, root, x: h.x, z: h.z, glint: 0.3 + k * 0.4, color: look.glint })
    })
  }

  /** The first level's gnomes (#294): a vein they mined spent, a heap of their nuggets picked up, the overseer down. */
  private onGnomes(e: Extract<SimEvent, { t: 'gnomes' }>): void {
    if (e.id === 'spent') {
      const v = this.ores.find(x => x.id === e.ore)
      if (!v) return
      v.knockT = -1
      v.vein.visible = false
      v.mined.visible = true
      v.root.position.x = v.x
      this.vfx.particles.riseRing(v.x, 0.4, v.z, '#a8a49c', 0.5, this.low ? 4 : 9)
      return
    }
    if (e.id === 'ore' && e.kind && isOre(e.kind)) {
      const col = ORE_LOOK[e.kind].vein
      this.vfx.ring(e.x, e.z, 0.2, 1.5, col, 0.5)
      this.vfx.orb(e.x, 0.4, e.z, this.heroX, 1.0, this.heroZ, 0.2, col, '#ffffff', 0.45, 1.5)
      pushHud({ t: 'toast', key: 'toast.oreFound', params: { n: e.n ?? 1, ore: `ore.${e.kind}.name` }, icon: `ore:${e.kind}` })
      sfx('uiEquip', this.pan(e.x))
      return
    }
    if (e.id === 'free') {
      // Free: a burst of gold over the pocket, and the heaps come down.
      this.vfx.ring(e.x, e.z, 0.3, 3.2, '#ffd24a', 0.6)
      this.vfx.particles.riseRing(e.x, 0.6, e.z, '#ffd24a', 1.2, this.low ? 8 : 20)
      sfx('uiLearn', this.pan(e.x), 0.7)
    }
  }

  /** A cage's key (#100): an old golden key lying on the ground, turning slowly. */
  private makeKey(k: { x: number; z: number; taken: boolean; drop?: number } | null, silver: boolean, size = 1.6): KeyView | null {
    if (!k || k.taken) return null
    // The camp's key is the boss's to drop (#182), the gate's the pack's: nothing lies there until it falls.
    if (k.drop !== undefined && k.drop < 0) return null
    const bright = silver ? '#e4ecf4' : '#f0c040'
    const dark = silver ? '#aab6c6' : '#e0a830'
    const g = merge([
      xform(paint(torus(0.11, 0.035, 6, 12), bright), [0, 0, -0.16], [Math.PI / 2, 0, 0]),
      xform(paint(rcyl(0.03, 0.36, 0.01, 6, 1), bright), [0, 0, 0.05], [Math.PI / 2, 0, 0]),
      xform(paint(rbox(0.1, 0.04, 0.06, 0.3, 6, 3), dark), [0.05, 0, 0.17]),
      xform(paint(rbox(0.07, 0.04, 0.05, 0.3, 6, 3), dark), [0.04, 0, 0.09])
    ])
    this.owned.push(g)
    const root = new Group()
    root.name = 'key'
    root.position.set(k.x, groundAt(k.x, k.z) + 0.25, k.z)
    root.scale.setScalar(size)
    const body = new Mesh(g, celVC())
    const line = new Mesh(lineOf(g), outlineMat())
    line.renderOrder = -1
    root.add(body, line)
    this.root.add(root)
    return { root, x: k.x, z: k.z, glint: 0.5, dropT: -1 }
  }

  /** The pickaxe: chips fly at each swing; the last one breaks the vein out. */
  private onMine(e: Extract<SimEvent, { t: 'mine' }>): void {
    const v = this.ores.find(x => x.id === e.id)
    if (e.state === 'busy') {
      pushHud({ t: 'toast', key: 'toast.mineBusy' })
      sfx('denied')
      return
    }
    if (!v) return
    if (e.state === 'start') { v.knockT = 0; v.soft = !!e.soft; return }
    v.knockT = -1
    v.vein.visible = false
    v.mined.visible = true
    v.root.position.x = v.x
    v.root.position.z = v.z
    const col = isOre(e.kind) ? ORE_LOOK[e.kind].vein : '#cccccc'
    this.vfx.ring(e.x, e.z, 0.2, 1.6, col, 0.5)
    this.vfx.particles.riseRing(e.x, 0.5, e.z, col, 0.6, this.low ? 6 : 14)
    this.vfx.orb(e.x, 0.7, e.z, this.heroX, 1.0, this.heroZ, 0.2, col, '#ffffff', 0.45, 1.5)
    pushHud({ t: 'toast', key: 'toast.ore', params: { n: e.n, ore: `ore.${e.kind}.name` }, icon: `ore:${e.kind}` })
    sfx('uiEquip', this.pan(e.x))
  }

  private treasureGeoCache: BufferGeometry | null = null
  /** The heap of earth round the buried chest, and its X (in the chest's space). */
  private treasureGeo(): BufferGeometry {
    if (this.treasureGeoCache) return this.treasureGeoCache
    const g = merge([
      xform(paint(sph(1, 14, 8), '#8a5f3a'), [0, 0.02, 0], [0, 0, 0], [0.95, 0.22, 0.8]),
      xform(paint(sph(1, 10, 6), '#a8774a'), [0.55, 0.05, 0.35], [0, 0, 0], [0.32, 0.14, 0.26]),
      xform(paint(sph(1, 10, 6), '#d8423a'), [0, 0.035, 1.05], [0, Math.PI / 4, 0], [0.5, 0.03, 0.09]),
      xform(paint(sph(1, 10, 6), '#d8423a'), [0, 0.06, 1.05], [0, -Math.PI / 4, 0], [0.5, 0.03, 0.09])
    ])
    this.owned.push(g)
    this.treasureGeoCache = g
    return g
  }

  /** Picked: it hops into the air in a puff of its colour, and is gone. */
  private onHerb(e: Extract<SimEvent, { t: 'herb' }>): void {
    const v = this.herbs.find(x => x.id === e.id)
    if (!v || !isPlant(e.kind)) return
    v.popT = 0
    const col = PLANT_BY_ID[e.kind].bloom
    this.vfx.ring(e.x, e.z, 0.2, 1.4, col, 0.45)
    this.vfx.particles.riseRing(e.x, 0.3, e.z, col, 0.5, this.low ? 6 : 12)
    this.vfx.orb(e.x, 0.5, e.z, this.heroX, 1.0, this.heroZ, 0.18, col, '#ffffff', 0.4, 1.4)
    pushHud({ t: 'toast', key: 'toast.herb', params: { plant: `plant.${e.kind}.name` }, icon: `plant:${e.kind}` })
    sfx('uiEquip', this.pan(e.x))
  }

  /** A map piece picked up: it flies to the hero in a golden swirl. */
  private onPiece(e: Extract<SimEvent, { t: 'piece' }>): void {
    const v = this.herbs.find(x => x.piece === e.id)
    if (v) v.popT = 0
    const col = '#ffd24a'
    this.vfx.ring(e.x, e.z, 0.2, 1.8, col, 0.55)
    this.vfx.particles.riseRing(e.x, 0.3, e.z, col, 0.6, this.low ? 8 : 16)
    this.vfx.orb(e.x, 0.5, e.z, this.heroX, 1.0, this.heroZ, 0.2, col, '#ffffff', 0.45, 1.4)
    pushHud({ t: 'toast', key: 'toast.piece', icon: 'scroll' })
    sfx('uiLearn', this.pan(e.x))
  }

  // ─── Events ────────────────────────────────────────────────────────────────

  private pan(x: number): number {
    return Math.max(-1, Math.min(1, (x - this.heroX) / 9))
  }

  /** A saved game put back (`sim/snapshot.ts`): doors already open stand
   *  gone and plates already pressed stay lit, without replaying their
   *  moment. (Chests and herbs are built from the sim's state already.) */
  syncFromSim(): void {
    for (const d of this.doors) {
      if (!this.sim.doors.find(v => v.id === d.id)?.open) continue
      d.wait = -1
      d.t = 2
      d.mesh.visible = d.line.visible = false
    }
    if (this.gate && this.sim.doors.find(v => v.id === this.gate!.door)?.open) {
      this.gate.wait = -1
      this.gate.t = 2
      for (const l of this.gate.leaves) l.g.rotation.y = l.open
    }
    for (const v of this.plates) {
      const p = this.sim.plates.find(q => q.id === v.id)
      if (p?.lit) v.aim = v.lit = 1
    }
  }

  onEvent(e: SimEvent): void {
    this.dummy?.onEvent(e)
    this.demoDummy?.onEvent(e)
    this.pylons?.onEvent(e)
    this.road?.onEvent(e)
    switch (e.t) {
      case 'chest': this.onChest(e); break
      case 'mimic': this.onMimic(e); break
      case 'herb': this.onHerb(e); break
      case 'mine': this.onMine(e); break
      case 'gnomes': this.onGnomes(e); break
      case 'cageKeyDrop': {
        // The boss lets the key fall: it arcs down from above, glints, and lands with a ring.
        const gate = !!e.gate
        if (e.king) { if (!this.kingKey) this.kingKey = this.makeKey({ x: e.x, z: e.z, taken: false }, false, 2.1) }
        else if (gate ? !this.gateKey : !this.key) { const v = this.makeKey({ x: e.x, z: e.z, taken: false }, gate); if (gate) this.gateKey = v; else this.key = v }
        const kv = e.king ? this.kingKey : gate ? this.gateKey : this.key
        if (kv) { kv.dropT = 0; kv.x = e.x; kv.z = e.z; kv.root.visible = true }
        this.vfx.ring(e.x, e.z, 0.2, 1.2, '#ffd84a', 0.4)
        sfx('uiEquip', this.pan(e.x))
        break
      }
      case 'cageKey': {
        const kv = e.king ? this.kingKey : e.gate ? this.gateKey : this.key
        if (kv) kv.root.visible = false
        this.vfx.ring(e.x, e.z, 0.2, 1.6, '#ffd84a', 0.5)
        // Into the cage's lock by itself (the camp, owner's batch of 2026-12-05), else to the hero who picked it up.
        const to = e.to ?? { x: this.heroX, z: this.heroZ }
        this.vfx.orb(e.x, 0.5, e.z, to.x, 1.0, to.z, 0.2, '#ffd84a', '#ffffff', 0.45, 1.5)
        if (!e.to) pushHud({ t: 'toast', key: e.king ? 'toast.kingKey' : e.gate ? 'toast.gateKey' : 'toast.cageKey' })
        sfx('uiEquip', this.pan(e.x))
        break
      }
      case 'piece': this.onPiece(e); break
      case 'book': {
        // The skill book picked up: it hops and goes, its light with it; the card says the rest.
        const v = this.herbs.find(x => x.piece?.startsWith(BOOK_VIEW) && Math.hypot(x.x - e.x, x.z - e.z) < 0.5)
        if (v) v.popT = 0
        this.vfx.ring(e.x, e.z, 0.2, 1.8, '#ffd24a', 0.55)
        this.vfx.particles.riseRing(e.x, 0.3, e.z, '#ffd24a', 0.6, this.low ? 8 : 16)
        sfx('uiEquip', this.pan(e.x))
        break
      }
      case 'pieceDrop': {
        // The boss lets the scrap fall: it arcs down from above, glints, and lands with a ring.
        const v = this.herbs.find(x => x.piece === e.id)
        if (v) {
          v.x = e.x; v.z = e.z; v.dropT = 0; v.root.visible = true
          // Its light where it lands, lit once it is down.
          if (v.beckon) { v.beckon.halo.position.set(e.x, v.beckon.halo.position.y, e.z); v.beckon.shaft.position.set(e.x, v.beckon.shaft.position.y, e.z - BECKON_SHAFT_BACK) }
        }
        this.vfx.ring(e.x, e.z, 0.2, 1.2, '#ffd24a', 0.4)
        sfx('uiEquip', this.pan(e.x))
        break
      }
      case 'pickup': {
        const what = e.what
        const color = what === 'mana' ? '#6ab8ff' : what === 'potion' ? '#ff6a7a' : '#7dff8a'
        // The flask flies from the chest to the hero's belt.
        this.vfx.orb(e.x, 0.9, e.z, this.heroX, 1.0, this.heroZ, 0.2, color, color, 0.45, 1.6)
        this.vfx.ring(this.heroX, this.heroZ, 0.3, 1.5, color, 0.5)
        if (what !== 'heal') {
          // Out of a chest: on its reward badge, the flask beside the words; anywhere else the word over the hero, as before.
          if (e.slot !== undefined) pushHud({ t: 'reward', x: e.x, y: CHEST_BADGE_Y, z: e.z, icon: what, key: what === 'mana' ? 'level.manaPotion' : 'level.potion', slot: e.slot })
          else pushHud({ t: 'word', x: this.heroX, y: 2.2, z: this.heroZ, key: what === 'mana' ? 'level.manaPotion' : 'level.potion', kind: what === 'mana' ? 'mana' : 'heal' })
          sfx('uiEquip')
        } else sfx('heal')
        break
      }
      case 'plate': this.onPlate(e); break
      case 'trapCrack': {
        // The planks start to give: they shake, dust rises, the ground growls.
        if (this.trap) this.trap.crack = 0
        this.vfx.ring(e.x, e.z, 0.3, 2.6, '#8a6a46', 0.5)
        sfx('quake', this.pan(e.x), 0.6)
        this.shake(0.22)
        break
      }
      case 'trapSprung': {
        // The hatch gives way under the hero: dust and planks, a rumble, and the raiders jump out.
        if (this.trap) { this.trap.t = 0; this.trap.crack = -1 }
        for (const ct of this.carts) {
          if (ct.t >= 0) continue
          ct.t = 0
          ct.whole.visible = false
          ct.group.visible = true
          this.vfx.ring(ct.x, ct.z, 0.3, 3.2, '#cdb48a', 0.5)
          this.vfx.particles.riseRing(ct.x, 0.2, ct.z, '#bda27a', 1.6, this.low ? 6 : 12)
        }
        this.vfx.ring(e.x, e.z, 0.4, 4.5, '#cdb48a', 0.6)
        this.vfx.ring(e.x, e.z, 0.2, 2.5, '#8a6a46', 0.45)
        this.vfx.particles.riseRing(e.x, 0.1, e.z, '#bda27a', 1.1, 22)
        sfx('quake', this.pan(e.x))
        this.shake(0.5)
        break
      }
      case 'door': {
        // A light leaves the last plate for the wall; the wall gives way when it lands.
        // The cart across the long road slides aside by itself: no light flies to it.
        if (this.sim.cart && this.sim.cart.door === e.id) break
        const d = this.doors.find(v => v.id === e.id)
        if (d && d.t < 0 && d.wait < 0) d.wait = DOOR_WAIT
        if (this.gate && this.gate.door === e.id && this.gate.t < 0 && this.gate.wait < 0) this.gate.wait = DOOR_WAIT
        this.vfx.orb(this.heroX, 0.5, this.heroZ, e.x, 1.1, e.z, 0.3, '#fff2a8', '#ffd84a', DOOR_WAIT, 2.4)
        break
      }
      case 'fx':
        if (e.id === 'manaPotion') {
          this.vfx.ring(e.x, e.z, 0.3, 2.2, '#6ab8ff', 0.5)
          this.vfx.particles.riseRing(e.x, 0.1, e.z, '#8fd0ff', 0.7, this.low ? 8 : 16)
        }
        break
      case 'victory': {
        // The finale's chest is the last thing to do: a light stands on it, faint enough to leave the chest its colours (owner, 2026-12-24).
        const c = this.sim.chests.find(x => x.role === 'finale')
        if (c && c.state === 'closed') this.vfx.pillar(c.x, c.z, 0.9, 7, '#ffe9a8', 3, 0.3)
        break
      }
      default: break
    }
  }

  /** A chest that was a mimic (#225): the mimic's rig is that very chest (`chest.ts`), so it takes the chest's place in the same frame. */
  private onMimic(e: Extract<SimEvent, { t: 'mimic' }>): void {
    const v = this.chests.find(c => c.id === e.chest)
    if (!v) return
    if (e.id === 'wake') {
      v.root.visible = false
      v.glow.visible = false
      this.burstChest(e.x, e.z, v.tier)
      const ps = this.vfx.particles
      for (let k = 0; k < (this.low ? 8 : 18); k++) {
        const a = Math.random() * Math.PI * 2
        const sp = 1 + Math.random() * 2.4
        ps.emit({ x: e.x, y: 0.6, z: e.z, vx: Math.cos(a) * sp, vy: 2 + Math.random() * 3, vz: Math.sin(a) * sp, color: k % 2 ? '#8a5a34' : '#ffe04a', size: 0.14, sizeEnd: 0.03, life: 0.6 + Math.random() * 0.4, gravity: 8, drag: 0.5 })
      }
      this.vfx.ring(e.x, e.z, 0.3, 3, '#ffe04a', 0.45)
      sfx('mimicBurst', this.pan(e.x))
      this.shake(0.7)
    } else {
      this.vfx.ring(e.x, e.z, 0.3, 3.6, CHEST_RING[v.tier], 0.55)
      this.vfx.particles.riseRing(e.x, 0.2, e.z, '#ffe9a8', 0.7, this.low ? 8 : 16)
      sfx('mimicLid', this.pan(e.x))
      sfx('chest', this.pan(e.x), 0.8)
    }
  }

  /**
   * The mimic tears its lid open (#225): splinters of the chest's own wood and steel fly out, tumble to the ground and sink into it.
   * (Splinters only: the chest itself goes on, with teeth.)
   */
  private burstChest(x: number, z: number, tier: ChestTier): void {
    const k = CHEST_LOOK[tier]
    const y0 = groundAt(x, z)
    const chip = (w: number, h: number, hex: string, big: number): [BufferGeometry, string, number] => [rbox(w, h, 0.05, 0.3, 4, 3), hex, big]
    const parts = [
      chip(0.26, 0.07, k.plank, 0.4), chip(0.20, 0.06, k.plank2, 0.35), chip(0.30, 0.08, k.frame, 0.3), chip(0.16, 0.06, k.plank, 0.5),
      chip(0.22, 0.07, k.plank2, 0.3), chip(0.14, 0.05, k.band, 0.45), chip(0.24, 0.06, k.plank, 0.55), chip(0.18, 0.05, k.frame, 0.6), chip(0.12, 0.05, k.band, 0.3)
    ]
    const n = this.low ? 6 : parts.length
    for (let q = 0; q < n; q++) {
      const [g, hex, big] = parts[q]!
      paint(g, hex)
      this.debrisGeos.push(g)
      const m = new Mesh(g, celVC())
      m.frustumCulled = false
      const a = (q / n) * Math.PI * 2 + Math.random() * 0.8
      const sp = 2.2 + Math.random() * 2.6 + big
      m.position.set(x, y0 + 0.5 + Math.random() * 0.3, z)
      m.scale.setScalar(k.scale)
      m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3)
      this.root.add(m)
      this.debris.push({ m, vx: Math.cos(a) * sp, vy: 4 + Math.random() * 3.5 + big * 2, vz: Math.sin(a) * sp, wx: (Math.random() - 0.5) * 14, wy: (Math.random() - 0.5) * 10, wz: (Math.random() - 0.5) * 14, t: 0, rest: y0 + 0.08 })
    }
  }

  private stepDebris(dt: number): void {
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i]!
      d.t += dt
      const p = d.m.position
      if (d.t < 1.6 || p.y > d.rest) {
        d.vy -= 18 * dt
        p.x += d.vx * dt
        p.y += d.vy * dt
        p.z += d.vz * dt
        d.m.rotation.x += d.wx * dt
        d.m.rotation.y += d.wy * dt
        d.m.rotation.z += d.wz * dt
        if (p.y <= d.rest) {
          p.y = d.rest
          d.vy = Math.abs(d.vy) > 2.5 ? -d.vy * 0.35 : 0
          d.vx *= 0.6
          d.vz *= 0.6
          d.wx *= 0.5
          d.wy *= 0.5
          d.wz *= 0.5
        }
      }
      // After a few seconds it sinks into the ground and is gone.
      if (d.t > 5) p.y -= (d.t - 5) * 0.5 * dt * 4
      if (d.t > 7) {
        this.root.remove(d.m)
        this.debris.splice(i, 1)
      }
    }
  }

  private onChest(e: Extract<SimEvent, { t: 'chest' }>): void {
    const v = this.chests.find(c => c.id === e.id)
    if (!v) return
    // A mimic's chest is drawn by the mimic (#225).
    if (this.sim.mimics.some(m => m.chest === e.id)) return
    const p = this.pan(e.x)
    switch (e.state) {
      case 'reveal':
        v.root.visible = true
        v.show = 0.001
        this.vfx.ring(e.x, e.z, 0.2, 2.4, CHEST_RING[v.tier], 0.6)
        this.vfx.particles.riseRing(e.x, 0.2, e.z, '#ffe9a8', 0.7, this.low ? 8 : 16)
        break
      case 'opening':
        // The lid starts to lift, and takes its time (`OPEN_TIME`): a ring of the chest's colour draws in to it, the light under
        // the lid grows and motes rise out of the crack (`update`), until it is thrown back.
        v.aim = 0.16
        v.liftT = 0
        this.vfx.ring(e.x, e.z, v.tier === 'wood' ? 2.2 : 2.9, 0.5, CHEST_RING[v.tier], OPEN_TIME * 0.9)
        sfx('uiOpen', p)
        break
      case 'closed':
        v.aim = 0
        v.glow.visible = false
        break
      case 'open': {
        v.aim = 1
        v.popT = 0
        v.glow.visible = true
        if (v.cage) {
          // The captives go free (#100): they step out and say themselves who
          // they are and where to find them (`sim/cages.ts`), no toast over it.
          sfx('levelUp', p)
        }
        const ring = CHEST_RING[v.tier]
        this.vfx.ring(e.x, e.z, 0.3, v.tier === 'wood' ? 2.6 : 3.6, ring, 0.55)
        this.vfx.ring(e.x, e.z, 0.2, 1.8, '#ffffff', 0.4)
        if (v.tier !== 'wood') this.vfx.pillar(e.x, e.z, 0.7, v.tier === 'gold' ? 7 : 4.5, ring, 0.7)
        const ps = this.vfx.particles
        const n = (v.tier === 'gold' ? 26 : v.tier === 'iron' ? 18 : 12) * (this.low ? 0.5 : 1)
        for (let k = 0; k < n; k++) {
          const a = Math.random() * Math.PI * 2
          const sp = 0.6 + Math.random() * 1.8
          ps.emit({ x: e.x, y: 0.7, z: e.z, vx: Math.cos(a) * sp, vy: 3.2 + Math.random() * 3, vz: Math.sin(a) * sp, color: k % 3 ? ring : '#ffffff', size: 0.2 + Math.random() * 0.14, sizeEnd: 0.03, life: 0.6 + Math.random() * 0.5, gravity: 7, drag: 0.6 })
        }
        sfx('chest', p)
        this.shake(v.tier === 'gold' ? 0.3 : 0.14)
        break
      }
      case 'locked':
        // Its guard still lives (or the finale stands): a red blink and a word.
        this.vfx.ring(e.x, e.z, 1.3, 0.5, '#ff4a3a', 0.4)
        pushHud({ t: 'word', x: e.x, y: 1.5, z: e.z, key: e.why === 'guard' ? 'level.guarded' : 'level.locked', kind: 'status' })
        // A cage without its key (#100): say where to look.
        if (e.why === 'key') pushHud({ t: 'toast', key: this.sim.chests.find(c => c.id === e.id)?.role === 'kingCage' ? 'toast.kingCageLocked' : 'toast.cageLocked' })
        sfx('denied', p)
        break
    }
  }

  private onPlate(e: Extract<SimEvent, { t: 'plate' }>): void {
    const v = this.plates.find(p => p.id === e.id)
    if (!v) return
    const p = this.pan(e.x)
    v.press = 1
    if (e.ok) {
      // Any plates that were lit before a restart go dark first.
      if (e.step === 1) for (const q of this.plates) q.aim = 0
      v.aim = 1
      this.vfx.ring(e.x, e.z, 0.5, 1.7, '#' + v.color.getHexString(), 0.45)
      sfx('uiPoint', p)
      if (e.solved) {
        for (const q of this.plates) {
          this.vfx.ring(q.x, q.z, 0.4, 2.4, '#ffffff', 0.6)
          this.vfx.particles.riseRing(q.x, 0.1, q.z, '#' + q.color.getHexString(), 0.6, this.low ? 6 : 12)
        }
        sfx('uiLearn')
      }
    } else {
      // Out of turn: every plate goes dark, with a soft buzz and nothing worse.
      for (const q of this.plates) q.aim = 0
      v.wrong = 1
      this.vfx.ring(e.x, e.z, 1.2, 0.5, '#ff6a5a', 0.35)
      sfx('denied', p, 0.45)
    }
  }

  // ─── The frame ─────────────────────────────────────────────────────────────

  update(dt: number, heroX: number, heroZ: number): void {
    this.time += dt
    this.road?.update(dt)
    if (this.debris.length) this.stepDebris(dt)
    this.heroX = heroX
    this.heroZ = heroZ
    const plan = this.plan
    if (!plan) return
    this.dummy?.update(dt)
    this.demoDummy?.update(dt)
    this.pylons?.update(dt)
    this.hedges?.update(dt)
    this.exitGate?.update(dt)
    if (this.water) this.water.uniforms.uTime!.value = this.time * (this.water.userData.flow as number)
    // Mist turns slowly where it lies, and thins and thickens.
    for (const m of this.mists) {
      m.mesh.rotation.y += m.spin * dt
      m.mesh.position.y += Math.sin(this.time * 0.4 + m.ph) * 0.02 * dt
    }

    // ── Herbs: a breeze in their leaves, a glint now and then (they are worth the walk) ──
    for (const v of this.herbs) {
      if (!v.root.visible) continue
      if (v.popT >= 0) {
        v.popT += dt
        const k = v.popT / HERB_POP
        if (k >= 1) { v.root.visible = false; if (v.beckon) showBeckon(v.beckon, false); continue }
        // Its light goes out with it: the pool runs wide and thin as the bloom hops.
        if (v.beckon) stepBeckon(v.beckon, dt, 0, k, groundAt(v.x, v.z))
        v.root.position.y = groundAt(v.x, v.z) + Math.sin(k * Math.PI) * 0.5
        v.root.scale.setScalar(HERB_SCALE * (1 + k * 0.5) * (1 - k * k))
        continue
      }
      // Falling (#203): high above, easing down in under a second, a ring where it lands.
      if (v.dropT !== undefined && v.dropT >= 0) {
        v.dropT += dt
        const u = Math.min(1, v.dropT / 0.75)
        v.root.position.set(v.x, groundAt(v.x, v.z) + (1 - u) * (1 - u) * 3, v.z)
        v.root.rotation.y += dt * 6 * (1 - u)
        if (u >= 1) {
          v.dropT = -1
          this.vfx.ring(v.x, v.z, 0.2, 1.6, '#fff2a0', 0.4)
          if (v.beckon) { v.beckon.halo.position.y = groundAt(v.x, v.z) + BECKON_LIFT; showBeckon(v.beckon, true) }
        }
        continue
      }
      v.root.rotation.z = Math.sin(this.time * 1.6 + v.phase) * 0.06
      v.root.rotation.x = Math.sin(this.time * 1.3 + v.phase * 0.7) * 0.05
      // Where it calls to be picked: the bloom swells with its light, motes rise through the shaft, a ring runs out over the grass.
      if (v.beckon) {
        const b = v.beckon
        const gy = groundAt(v.x, v.z)
        const far = Math.hypot(v.x - this.heroX, v.z - this.heroZ)
        v.root.scale.setScalar(HERB_SCALE * (1 + 0.1 * stepBeckon(b, dt, far, 0, gy)))
        if (far < 30) {
          b.mote -= dt
          if (b.mote <= 0) {
            b.mote = BECKON_MOTE_S * (this.low ? 3 : 1) * (0.7 + Math.random() * 0.6)
            const a = Math.random() * Math.PI * 2
            const d = Math.random() * 0.45
            this.vfx.particles.emit({ x: v.x + Math.cos(a) * d, y: gy + 0.15 + Math.random() * 0.5, z: v.z + Math.sin(a) * d, vy: 0.9 + Math.random() * 0.7, color: Math.random() < 0.35 ? '#ffffff' : b.color, size: 0.26, sizeEnd: 0.03, life: 1.2 })
          }
          b.ring -= dt
          if (b.ring <= 0) {
            b.ring = BECKON_RING_S
            this.vfx.ring(v.x, v.z, 0.25, 1.9, b.color, 0.9)
          }
        }
      }
      v.glint -= dt
      if (v.glint <= 0) {
        v.glint = HERB_GLINT + Math.random() * 1.5
        if (!this.low && Math.hypot(v.x - this.heroX, v.z - this.heroZ) < 22) {
          this.vfx.particles.emit({ x: v.x + (Math.random() - 0.5) * 0.3, y: groundAt(v.x, v.z) + 0.55, z: v.z + (Math.random() - 0.5) * 0.3, vy: 0.5, color: '#ffffff', size: 0.3, sizeEnd: 0.02, life: 0.7 })
        }
      }
    }

    // ── A key (the cage's, the gate's): turning, bobbing, and a glint that grows as the hero nears ──
    for (const kv of [this.key, this.gateKey, this.kingKey]) {
      if (!kv || !kv.root.visible) continue
      kv.root.rotation.y += dt * 1.2
      // Falling (#182): high above, easing down in under a second, then it bobs as before.
      let lift = 0
      if (kv.dropT >= 0) {
        kv.dropT += dt
        const u = Math.min(1, kv.dropT / 0.75)
        lift = (1 - u) * (1 - u) * 3
        if (u >= 1) {
          kv.dropT = -1
          this.vfx.ring(kv.x, kv.z, 0.2, 1.6, '#fff2a0', 0.4)
        }
      }
      kv.root.position.set(kv.x, groundAt(kv.x, kv.z) + 0.25 + lift + (kv.dropT < 0 ? Math.sin(this.time * 2.4) * 0.05 : 0), kv.z)
      kv.glint -= dt
      const d = Math.hypot(kv.x - this.heroX, kv.z - this.heroZ)
      if (kv.glint <= 0 && d < 16) {
        kv.glint = d < 8 ? 0.35 : 0.9
        this.vfx.particles.emit({ x: kv.x + (Math.random() - 0.5) * 0.3, y: groundAt(kv.x, kv.z) + 0.5, z: kv.z, vy: 0.6, color: '#fff2a0', size: d < 8 ? 0.5 : 0.36, sizeEnd: 0.02, life: 0.7 })
      }
    }

    // ── The gnomes' heaps (#294): they fall where the overseer stood, glint, and are gone when picked up ──
    for (const hv of this.heaps) {
      const st = this.sim.gnomes?.heaps[hv.k]
      const on = !!st && st.drop >= 0 && !st.taken
      hv.root.visible = on
      if (!on || !st) continue
      const fall = st.drop < KEY_DROP_T ? (1 - st.drop / KEY_DROP_T) ** 2 * 2.4 : 0
      hv.root.position.y = groundAt(hv.x, hv.z) + fall
      if (fall > 0) hv.root.rotation.y += dt * 6
      hv.glint -= dt
      const d = Math.hypot(hv.x - this.heroX, hv.z - this.heroZ)
      if (!fall && hv.glint <= 0 && d < 16) {
        hv.glint = d < 8 ? 0.4 : 1
        this.vfx.particles.emit({ x: hv.x + (Math.random() - 0.5) * 0.3, y: groundAt(hv.x, hv.z) + 0.35, z: hv.z, vy: 0.5, color: hv.color, size: d < 8 ? 0.36 : 0.26, sizeEnd: 0.02, life: 0.7 })
      }
    }

    // ── Ore: a glint off the vein now and then; under the pickaxe, a knock and chips at each swing ──
    for (const v of this.ores) {
      if (!v.vein.visible) continue
      if (v.knockT >= 0) {
        const before = v.knockT
        v.knockT += dt
        // A scene piece's swing has no 'done': it ends with the swing.
        if (v.soft && v.knockT > MINE_TIME) { v.knockT = -1; v.root.position.x = v.x; continue }
        const near = Math.hypot(v.x - this.heroX, v.z - this.heroZ)
        // The first two swings land at 0.62 s and 1.42 s (the third is the 'done'; a scene piece's third lands too).
        for (const at of v.soft ? [0.62, 1.42, 2.22] : [0.62, 1.42]) {
          if (before < at && v.knockT >= at) {
            if (v.soft) {
              // Quiet, and only near: three of them knock all level long.
              const vol = Math.max(0, Math.min(1, (18 - near) / 12)) * 0.5
              if (vol > 0.02) sfx('hitBlunt', this.pan(v.x), vol)
              if (near > 24) continue
              for (let q = 0; q < (this.low ? 2 : 4); q++) {
                this.vfx.particles.emit({ x: v.x + (Math.random() - 0.5) * 0.4, y: groundAt(v.x, v.z) + 0.6, z: v.z + (Math.random() - 0.5) * 0.4, vx: (Math.random() - 0.5) * 2.4, vy: 1.2 + Math.random() * 1.6, vz: (Math.random() - 0.5) * 2.4, color: q % 2 ? v.glow : '#8c8a86', size: 0.12, sizeEnd: 0.04, life: 0.45, gravity: 9 })
              }
              continue
            }
            this.shake(0.08)
            sfx('hitBlunt', this.pan(v.x))
            for (let q = 0; q < (this.low ? 3 : 7); q++) {
              this.vfx.particles.emit({ x: v.x + (Math.random() - 0.5) * 0.4, y: groundAt(v.x, v.z) + 0.6, z: v.z + (Math.random() - 0.5) * 0.4, vx: (Math.random() - 0.5) * 3, vy: 1.5 + Math.random() * 2, vz: (Math.random() - 0.5) * 3, color: q % 2 ? v.glow : '#8c8a86', size: 0.14, sizeEnd: 0.05, life: 0.5, gravity: 9 })
            }
          }
        }
        const jolt = Math.max(0, 1 - ((v.knockT - 0.62) % 0.8) / 0.15)
        v.root.position.x = v.x + (v.knockT > 0.62 ? jolt * 0.03 : 0)
        continue
      }
      v.glint -= dt
      if (v.glint <= 0) {
        v.glint = 1.6 + Math.random() * 1.8
        if (!this.low && Math.hypot(v.x - this.heroX, v.z - this.heroZ) < 22) {
          this.vfx.particles.emit({ x: v.x + (Math.random() - 0.5) * 0.5, y: groundAt(v.x, v.z) + 0.7, z: v.z + 0.3, vy: 0.4, color: v.glow, size: 0.32, sizeEnd: 0.02, life: 0.7 })
        }
      }
    }

    // ── Chests ──
    for (const v of this.chests) {
      if (!v.root.visible) continue
      const look = CHEST_LOOK[v.tier]
      // The first level's chest thief (#Event-Analysis round 3, `sim/thief.ts`): the chest rides over his head, bobbing as he runs,
      // and lies where it fell once he is down.
      const sc = this.sim.chests[v.id]
      const carrier = sc?.thief && sc.state === 'hidden' ? this.sim.live(sc.thief.id) : undefined
      if (carrier) {
        const bob = carrier.anim === 'walk' ? Math.abs(Math.sin(this.time * 11)) * 0.08 : 0
        v.x = carrier.x
        v.z = carrier.z
        v.root.position.set(carrier.x, groundAt(carrier.x, carrier.z) + CARRY_LIFT + bob, carrier.z)
        v.root.rotation.y = carrier.facing + Math.PI
      } else if (sc && (sc.x !== v.x || sc.z !== v.z)) {
        v.x = sc.x
        v.z = sc.z
        v.root.position.set(sc.x, groundAt(sc.x, sc.z), sc.z)
        v.root.rotation.y = Math.atan2(sc.sx - sc.x, sc.sz - sc.z)
      }
      if (v.show < 1) v.show = Math.min(1, v.show + dt * 2.6)
      // The lid: eases to where it is going; thrown back with an overshoot.
      v.open += (v.aim - v.open) * Math.min(1, dt * (v.aim >= 1 ? 13 : 9))
      let angle = -1.95 * v.open
      let squash = 1
      if (v.popT >= 0) {
        v.popT += dt
        const k = Math.min(1, v.popT / 0.5)
        angle -= Math.sin(k * Math.PI) * 0.34 * (1 - k)
        squash = 1 + Math.sin(Math.min(1, v.popT / 0.28) * Math.PI) * 0.16
        // The light of what was inside goes with it: an open chest is empty
        // (roadmap #78 — a heap glowing on forever read as loot left behind).
        const left = 1 - Math.min(1, Math.max(0, (v.popT - GLOW_HOLD) / GLOW_FADE))
        if (left <= 0) v.glow.visible = false
        else v.glow.scale.set(1 + Math.sin(this.time * 7) * 0.05, left, 1 + Math.sin(this.time * 7) * 0.05)
      } else if (v.aim > 0) {
        // Something stirs inside: the lid rattles as it starts to lift, harder as it goes; it creeps up, the light of what is inside
        // shows under it and grows, and motes rise out of the crack.
        v.liftT += dt
        const k = Math.min(1, v.liftT / OPEN_TIME)
        v.aim = 0.16 + k * 0.14
        angle += Math.sin(v.liftT * 42) * (0.03 + k * 0.05)
        squash = 1 + Math.sin(v.liftT * 21) * 0.02 * k
        v.glow.visible = true
        v.glow.scale.set(0.7 + k * 0.3, 0.12 + k * 0.5, 0.7 + k * 0.3)
        v.glint -= dt
        if (v.glint <= 0) {
          v.glint = this.low ? 0.14 : 0.07
          const a = Math.random() * Math.PI * 2
          this.vfx.particles.emit({ x: v.x + Math.cos(a) * 0.34, y: 0.62, z: v.z + Math.sin(a) * 0.22, vx: Math.cos(a) * 0.3, vy: 1.1 + k * 1.6 + Math.random() * 0.6, vz: Math.sin(a) * 0.3, color: Math.random() < 0.3 ? '#ffffff' : CHEST_RING[v.tier], size: 0.16 + k * 0.1, sizeEnd: 0.02, life: 0.45 + Math.random() * 0.25 })
        }
      } else {
        // Shut and waiting: a glint now and then, so it catches the eye. A mimic does the same and nothing else: it cannot be told
        // from a chest until its lid lifts (owner, 2026-12-24; its old tell, a breath and a twitch of the lid, is gone).
        v.glint -= dt
        if (v.glint <= 0) {
          v.glint = 2.2 + Math.random() * 2.6
          const c = this.sim.chests[v.id]
          if (c && this.closedAndFree(c) && Math.hypot(v.x - heroX, v.z - heroZ) < 22) {
            this.vfx.particles.emit({ x: v.x + (Math.random() - 0.5) * 0.6, y: 0.75 + Math.random() * 0.3, z: v.z + (Math.random() - 0.5) * 0.3, vy: 0.5, color: CHEST_RING[v.tier], size: 0.34, sizeEnd: 0.02, life: 0.5 })
          }
        }
      }
      v.lid.rotation.x = angle
      if (v.cage) continue
      const pop = v.show < 1 ? 1 + Math.sin(v.show * Math.PI) * 0.25 : 1
      const s = look.scale * (v.show < 1 ? v.show * pop : 1)
      v.root.scale.set(s / Math.sqrt(squash), s * squash, s / Math.sqrt(squash))
    }

    // ── Plates and the carved stone ──
    for (const v of this.plates) {
      v.lit += (v.aim - v.lit) * Math.min(1, dt * 10)
      if (v.press > 0) v.press = Math.max(0, v.press - dt * 3.2)
      if (v.wrong > 0) v.wrong = Math.max(0, v.wrong - dt * 2.4)
      v.root.position.y = v.gy - 0.07 * Math.sin(Math.min(1, v.press) * Math.PI)
      // Dim until it is pressed in turn; a lit plate breathes.
      const k = 0.42 + v.lit * (0.7 + 0.1 * Math.sin(this.time * 4 + v.id))
      v.mat.color.copy(v.color).multiplyScalar(k)
      v.halo.visible = v.lit > 0.02
      ;(v.halo.material as MeshBasicMaterial).opacity = v.lit * (0.6 + 0.15 * Math.sin(this.time * 4 + v.id))
      v.halo.scale.setScalar(1 + 0.05 * Math.sin(this.time * 4 + v.id))
      if (v.wrong > 0) v.mat.color.lerp(_c.set('#ff3a2a'), v.wrong * 0.7)
    }
    for (const g of this.glyphs) {
      const plate = this.plates.find(p => p.id === g.plate)
      g.lit += ((plate?.aim ?? 0) - g.lit) * Math.min(1, dt * 10)
      g.mat.color.copy(g.color).multiplyScalar(0.72 + g.lit * 0.5)
    }

    // ── The ambush's trapdoor: the leaves drop open, a little overshoot ──
    const tp = this.trap
    if (tp && tp.crack >= 0 && tp.t < 0) {
      tp.crack += dt
      const k = Math.min(1, tp.crack / TRAP_HOLD_S)
      this.setTrap(TRAP_HOLD_OPEN * (1 - (1 - k) * (1 - k)) + 0.012 * Math.sin(tp.crack * 50) * k)
      tp.dust -= dt
      if (tp.dust <= 0) { tp.dust = 0.14; this.vfx.particles.riseRing(tp.x, 0.1, tp.z, '#bda27a', 1.3, this.low ? 4 : 8) }
    }
    if (tp && tp.t >= 0 && tp.t < 1) {
      tp.t += dt
      const u = Math.min(1, tp.t / 0.35)
      const f = u < 1 ? 1 - (1 - u) * (1 - u) * 1.15 + 0.15 * u : 1
      this.setTrap(TRAP_HOLD_OPEN + (1 - TRAP_HOLD_OPEN) * f)
      if (u >= 1) tp.t = 2
    }
    // The carts' pieces fly apart and settle.
    for (const ct of this.carts) {
      if (ct.t < 0 || ct.t >= 1) continue
      ct.t = Math.min(1, ct.t + dt / 0.55)
      const e = 1 - (1 - ct.t) * (1 - ct.t)
      for (const b of ct.bits) {
        b.m.position.set(b.from[0] + (b.to[0] - b.from[0]) * e, b.from[1] * (1 - e) + b.to[1] * e + Math.sin(ct.t * Math.PI) * 1.1, b.from[2] + (b.to[2] - b.from[2]) * e)
        b.m.rotation.y = b.spin * (1 - e)
        b.m.rotation.x = b.spin * 0.6 * (1 - e)
      }
    }

    // ── The palisade gate: the key arrives, the leaves swing in ──
    const gt = this.gate
    if (gt) {
      if (gt.wait >= 0) {
        gt.wait -= dt
        if (gt.wait < 0) {
          gt.t = 0
          this.vfx.ring(gt.x, gt.z, 0.4, 4, '#ffe9a8', 0.7)
          sfx('chest', this.pan(gt.x))
        }
      }
      if (gt.t >= 0 && gt.t < 1.2) {
        gt.t += dt
        const u = Math.min(1, gt.t / 1.1)
        const e = 1 - (1 - u) * (1 - u)
        for (const l of gt.leaves) l.g.rotation.y = l.shut + (l.open - l.shut) * e
      }
    }

    // ── Doors ──
    for (const d of this.doors) {
      if (d.wait >= 0) {
        d.wait -= dt
        if (d.wait < 0) {
          d.t = 0
          const p = this.plan?.doors.find(q => q.id === d.id)
          if (p) {
            this.vfx.ring(p.x, p.z, 0.5, 5, '#ffe9a8', 0.8)
            this.vfx.ring(p.x, p.z, 0.3, 3, '#ffffff', 0.5)
            sfx('quake', this.pan(p.x))
          }
          this.shake(0.55)
        }
      }
      if (d.t < 0 || !d.mesh.visible) continue
      d.t += dt
      this.placeRocks(d, d.t)
      for (const r of d.rocks) {
        if (r.dust || d.t < r.delay) continue
        r.dust = true
        const ps = this.vfx.particles
        for (let k = 0; k < (this.low ? 2 : 5); k++) {
          const a = Math.random() * Math.PI * 2
          ps.emit({ x: r.x + Math.cos(a) * 0.5, y: 0.3 + Math.random() * 0.8, z: r.z + Math.sin(a) * 0.5, vx: Math.cos(a) * 1.4, vy: 1 + Math.random() * 1.6, vz: Math.sin(a) * 1.4, color: '#d8d0c0', size: 0.5, sizeEnd: 1.1, life: 0.55 + Math.random() * 0.3, drag: 1.6 })
        }
        if (Math.random() < 0.3) this.shake(0.12)
      }
      if (d.t > 1.9) d.mesh.visible = d.line.visible = false
    }

    // ── What rises off lava, pools and void-water ──
    const liquid = plan.liquid
    if (liquid && liquid !== 'water' && liquid !== 'ice' && this.wetSpots.length && Math.random() < dt * (this.low ? 2 : 6)) {
      const [x, z] = this.wetSpots[Math.floor(Math.random() * this.wetSpots.length)]!
      if (Math.hypot(x - heroX, z - heroZ) < 16) {
        const hot = liquid === 'lava'
        this.vfx.particles.emit({
          x: x + (Math.random() - 0.5) * CELL, y: WATER_Y + 0.1, z: z + (Math.random() - 0.5) * CELL, vy: hot ? 1.4 + Math.random() * 1.2 : 0.5 + Math.random() * 0.5,
          color: hot ? (Math.random() < 0.5 ? '#ffb02a' : '#ff6a1a') : LIQUIDS[liquid].glint, size: hot ? 0.22 : 0.16, sizeEnd: 0.02, life: hot ? 0.9 : 1.6
        })
      }
    }

    // ── The cave's dark ──
    if (plan.caves.length) {
      const i = Math.floor(heroX / CELL)
      const j = Math.floor(heroZ / CELL)
      const inCave = i >= 0 && j >= 0 && i < plan.w && j < plan.h && plan.cave[j * plan.w + i] === 1
      this.dark = Math.max(0, Math.min(1, this.dark + (inCave ? dt : -dt) * 1.6))
      this.applyMood()
    }
  }

/** The nearest closed chest within `within` m of (x, z) that is the hero's to open, drawn: its root (for `gfx/xray.ts`). */
  nearChest(x: number, z: number, within: number): Object3D | null {
    let best: Object3D | null = null
    let bd = within
    for (const v of this.chests) {
      if (!v.root.visible || v.cage) continue
      const c = this.sim.chests[v.id]
      if (!c || !this.closedAndFree(c)) continue
      const d = Math.hypot(v.x - x, v.z - z)
      if (d < bd) { bd = d; best = v.root }
    }
    return best
  }

  private closedAndFree(c: ChestState): boolean {
    if (c.state !== 'closed') return false
    if (c.role === 'finale' && this.sim.ended !== 'victory') return false
    return !(c.guard >= 0 && !this.sim.sideGroups[c.guard]?.cleared)
  }

  /** Ease the whole lit world toward the cave's dark (one uniform write, shared by every cel material). */
  private applyMood(): void {
    if (Math.abs(this.dark - this.darkSet) < 0.004) return
    this.darkSet = this.dark
    const k = this.dark * this.dark * (3 - 2 * this.dark) * CAVE_DARK
    _c.copy(this.ambient).lerp(this.caveAmbient, k).multiplyScalar(1 - k * 0.28)
    setCelMood({ ambient: '#' + _c.getHexString(), shadowTint: this.theme.shadow })
    if (this.water) (this.water.uniforms.uAmbient!.value as Color).copy(this.water.userData.lit ? _c : _c.set('#ffffff'))
    const scene = this.scene
    if (!scene) return
    _c.copy(this.sky).lerp(this.caveSky, k)
    if (scene.background instanceof Color) scene.background.copy(_c)
    if (scene.fog instanceof Fog) scene.fog.color.copy(_c)
  }

  dispose(): void {
    for (const g of this.debrisGeos) g.dispose()
    this.debrisGeos.length = 0
    this.debris.length = 0
    // The next place sets its own mood; leave this one's as it found it.
    if (this.darkSet > 0) {
      this.dark = 0
      this.darkSet = -1
      this.applyMood()
    }
    this.scene?.remove(this.root)
    this.dummy?.dispose()
    this.dummy = null
    this.demoDummy?.dispose()
    this.demoDummy = null
    this.road?.dispose()
    this.road = null
    this.pylons?.dispose()
    this.pylons = null
    this.hedges?.dispose()
    this.hedges = null
    this.exitGate?.dispose()
    this.exitGate = null
    for (const g of this.owned) g.dispose()
    for (const m of this.mats) m.dispose()
    for (const d of this.doors) { d.mesh.dispose(); d.line.dispose() }
    this.chests.length = 0
    this.plates.length = 0
    this.doors.length = 0
    this.herbs.length = 0
    this.ores.length = 0
    this.heaps.length = 0
  }
}
