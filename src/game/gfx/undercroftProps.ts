import { GroundBreaks } from './groundBreak'
import { BatFlights } from './batFlight'
import {
  AdditiveBlending, BoxGeometry, DataTexture, DoubleSide, ExtrudeGeometry, Group, LinearFilter, Mesh, MeshBasicMaterial, PlaneGeometry, RGBAFormat, Shape,
  type BufferGeometry, type Scene
} from 'three'
import { sfx } from '../audio/sfx'
import { sceneQuality } from '../engine/quality'
import { CAR_PITCH, CARS_BEHIND, CART_SPEED, HOP_S, LANE_OFFS, SEGMENTS, XOVER_LEN } from '../data/undercroft'
import { CART_END_Z, CART_START_Z, LANE_X, ROOMS, UNDER_LAYOUT, UNDER_SUN } from '../sim/undercroftMap'
import { BAY_LEN, LOOT_BAYS, carPose, xoverEnd, xoverStart, type LootKind } from '../sim/mineTrack'
import { CELL } from '../sim/grid'
import { underFires } from '../sim/undercroft'
import { setPiece } from './setPieces'
import type { SimEvent } from '../sim/types'
import type { Sim } from '../sim/world'
import { celVC, glowVC, outlineMat } from './cel'
import { sculptProp } from './sculpt/propDraw'
import { groundAt } from './ground'
import { markStill, splitByTile } from './cull'
import { board, ell, gradY, lathe, lineOf, merge, paint, rbox, rcyl, sph, stripUv, torus, xform } from './kit'
import { SHAPE } from './particles'
import { beamTexture, glowTexture } from './textures'
import { bayBoardsGeo, chalkGeo, chalkSpot, gameGeo, gameGlowGeo, purseCoinGeo, purseGeo, purseSpots, smithGeo } from './undercroftStory'
import type { Vfx } from './vfx'

/**
 * The Smugglers' Undercroft, drawn (roadmap #EXT-1, `sim/undercroft.ts`): the three rail lanes with their crossovers (the rails of a
 * crossover run over each other at different heights, never in one plane), the barrels on the lanes and a dark pit in each rail gap,
 * the wall braziers (a cold bowl until the hero passes, then a flame of layered tongues with embers and a pool of light on the floor),
 * the train of mine cars (the hero's and the two behind it, coupled, wheels turning, rolling in the curves) and the bats that cross
 * the corridor. Nothing is allocated per frame.
 */

export const P = (g: BufferGeometry, hex: string, p?: [number, number, number], r?: [number, number, number], s?: number | [number, number, number]): BufferGeometry =>
  xform(paint(g, hex), p, r, s ?? 1)

const OAK = '#7a5434'
const OAK2 = '#5d3e24'
const IRON = '#4a4650'
const IRON2 = '#35323c'
const STONE = '#6a6258'
const STEEL = '#9aa3b4'
const BALLAST = '#857b6e'

/** The rails' gauge (m), and the heights the rails of the straight lanes and of the two directions of a crossover lie at (separate planes). */
const GAUGE = 0.58
const RAIL_FOOT = 0.26
const RAIL_HEAD = 0.15
const SLEEPER_PITCH = 0.62

const barrelGeo = (): BufferGeometry => merge(sculptProp(['caveBarrel'])?.lit ?? [
  P(rcyl(0.46, 0.95, 0.12, 12, 2), OAK, [0, 0.48, 0]),
  P(rcyl(0.49, 0.1, 0.03, 12, 1), IRON, [0, 0.22, 0]),
  P(rcyl(0.49, 0.1, 0.03, 12, 1), IRON, [0, 0.76, 0]),
  P(rcyl(0.3, 0.05, 0.02, 10, 1), OAK2, [0, 0.97, 0])
])

const GOLD = ['#f4bb27', '#ffd84a', '#dd9a16']

/**
 * The thieves' hoard round the three stash chests: heaps of coins (stacked discs, narrowing to a top) behind and beside each chest, and
 * single coins strewn over the floor, some of them on edge. Built in world coordinates (on the ground's own height) as one mesh. Never
 * in front of a chest, where the hero stands to open it, and the trapped one's plate is left clear. Coins of one heap overlap a little
 * (their faces never lie in one plane), and a loose coin lies a centimetre over the floor.
 */
const hoardGeo = (chests: ReadonlyArray<{ x: number; z: number }>, plate: { x: number; z: number }, many: boolean): BufferGeometry => {
  let seed = 7
  const rnd = (): number => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
  const parts: BufferGeometry[] = []
  const coin = (x: number, z: number, y: number, r: number, tilt: [number, number, number], k: number): void => {
    parts.push(P(rcyl(r, 0.05, 0.012, 10, 1), GOLD[k % GOLD.length]!, [x, groundAt(x, z) + y, z], tilt))
  }
  chests.forEach((c, n) => {
    // Heaps: beside the chest and behind it (the hero opens it from the front, z larger).
    const heaps: Array<[number, number, number]> = [[-1.35, -0.15, 1], [1.4, -0.2, 0.9], [-0.55, -1.25, 0.8], [0.75, -1.3, 1.05]]
    heaps.forEach(([dx, dz, s], h) => {
      const x = c.x + dx
      const z = c.z + dz
      for (let layer = 0; layer < 5; layer++) {
        const r = (0.38 - layer * 0.075) * s
        const ring = layer === 4 ? 1 : 2 + layer
        for (let q = 0; q < ring; q++) {
          const a = (q / ring) * Math.PI * 2 + layer * 0.9 + h
          const off = layer === 4 ? 0 : r * 0.55
          // Each coin of a ring a little higher than the one before, so two that overlap never share a face (#254's check found them).
          coin(x + Math.cos(a) * off, z + Math.sin(a) * off, 0.03 + layer * 0.043 + q * 0.008, r * 0.55 + 0.04, [0, rnd() * 3, 0], layer + q + h)
        }
      }
    })
    // Loose coins, strewn.
    const loose = many ? 11 : 5
    for (let q = 0; q < loose; q++) {
      const a = rnd() * Math.PI * 2
      const d = 0.95 + rnd() * 1.5
      const x = c.x + Math.cos(a) * d * 1.25
      const z = c.z + Math.sin(a) * d
      // Not in the front of a chest (where he stands), nor on the plate.
      if (z > c.z + 0.45 && Math.abs(x - c.x) < 1.3) continue
      if (n === 2 && Math.hypot(x - plate.x, z - plate.z) < 1.5) continue
      const edge = rnd() < 0.25
      coin(x, z, edge ? 0.15 : 0.03, 0.17 + rnd() * 0.05, edge ? [Math.PI / 2 - 0.15, rnd() * 3, 0] : [(rnd() - 0.5) * 0.25, rnd() * 3, (rnd() - 0.5) * 0.25], q)
    }
  })
  const g = merge(parts)
  for (const p of parts) p.dispose()
  return g
}

/**
 * The robbed caravans' loot, stacked in bays beside the rails (#254, `LOOT_BAYS`): each bay one caravan, its own colours, so the ride
 * reads as a procession through the gang's robberies. Spice crates under red and saffron cloth; wheels of cheese; a heap of coal and
 * its sacks; a broken wagon wheel on its planks; grain sacks; and nearest the stash the caravan from the road above: the guards' blue
 * cloaks folded on a heap, a dented shield on it, its grain and coal. Big shapes that read at speed; the tall ones against the wall,
 * nothing over a metre by the lanes. One merged mesh, built in world coordinates on the ground's own height; every piece sinks a
 * little into the floor or stands a centimetre or more off its neighbour (never two faces in one plane). Fewer pieces on the low tier.
 */
const lootBaysGeo = (many: boolean): BufferGeometry => {
  const parts: BufferGeometry[] = []
  const pal = { rock: STONE, rock2: '#5a5248' }
  /** Lay a set piece (`setPieces.ts`) at a bay's local spot: `w` metres out from the wall, `l` along it. */
  const put = (b: typeof LOOT_BAYS[number], w: number, l: number, geos: BufferGeometry[], a = 0, s = 1): void => {
    // (30 cm in from the wall's foot: the cave's rock leans over the first of it.)
    const x = b.x + b.side * (0.55 - w)
    const z = b.z + l
    for (const g of geos) parts.push(xform(g, [x, groundAt(x, z), z], [0, a, 0], s))
  }
  const piece = (kind: Parameters<typeof setPiece>[0], seed: number): BufferGeometry[] => setPiece(kind, pal, seed).lit
  const cloth = (hex: string, w: number, h: number, d: number, y: number, rot: number): BufferGeometry => P(rbox(w, h, d, 0.45, 6, 3), hex, [0, y, 0], [0, rot, 0])
  const bay = (b: typeof LOOT_BAYS[number], kind: LootKind, k: number): void => {
    const L = BAY_LEN / 2 - 0.5
    switch (kind) {
      case 'spice':
        put(b, 0.4, -L + 0.6, piece('crates', 3 + k))
        if (many) put(b, 0.45, L - 0.7, piece('crates', 6 + k), 1.2)
        // Bundles under red and saffron cloth, a lid off one spilling paprika.
        put(b, 1.15, 0, [P(ell(0.42, 0.3, 0.36, 9, 6), '#c8452a', [0, 0.2, 0]), P(ell(0.3, 0.22, 0.28, 8, 5), '#e08a2a', [0.05, 0.47, -0.04])])
        put(b, 1.2, -0.9, [P(ell(0.4, 0.07, 0.3, 9, 4), '#b8381e', [0, 0.02, 0])])
        break
      case 'cheese':
        // Stacks of cheese wheels, a centimetre between each, and one rolled out against the next.
        for (const [w, l, n] of [[0.45, -0.9, 4], [0.5, 0.3, 3], [1.15, -0.2, 2]] as const) {
          if (!many && n === 2) continue
          const geos: BufferGeometry[] = []
          for (let q = 0; q < n; q++) geos.push(P(rcyl(0.34 - q * 0.015, 0.16, 0.05, 14, 2), q % 2 ? '#e8c04a' : '#dcb03e', [0, 0.07 + q * 0.17, 0], [0, q * 0.5, 0]))
          put(b, w, l, geos)
        }
        put(b, 1.2, L - 0.3, [P(rcyl(0.34, 0.16, 0.05, 14, 2), '#e8c04a', [0, 0.3, 0], [Math.PI / 2 - 0.2, 0, 0])])
        break
      case 'coal': {
        // A heap of coal against the wall, the sacks it came in slumped beside it, nuggets rolled toward the rails.
        put(b, 0.55, -0.2, [P(ell(0.8, 0.55, 1.1, 12, 7), '#2b2a2e', [0, 0.05, 0]), P(ell(0.5, 0.3, 0.6, 10, 6), '#3a3940', [0.05, 0.42, 0.1])])
        put(b, 0.5, L - 0.2, piece('grainSack', 2), 0, 1.15)
        put(b, 1.25, -1.0, piece('coal', 4 + k))
        if (many) put(b, 1.3, 0.9, piece('coal', 7 + k))
        break
      }
      case 'wheel':
        // What is left of a wagon: a broken wheel on a few of its planks, a second wheel leant against the wall.
        put(b, 0.8, -0.4, piece('wheelHeap', 1 + k), 0.4)
        put(b, 0.3, L - 0.4, piece('wheel', 2 + k), Math.PI / 2)
        if (many) put(b, 1.0, 0.9, [P(board(1.3, 0.08, 0.3), OAK, [0, 0.03, 0], [0, 0.3, 0]), P(board(1.1, 0.08, 0.28), OAK2, [0.05, 0.12, 0.25], [0, -0.2, 0])])
        break
      case 'grain':
        // Grain sacks, stacked two high against the wall, and a split one.
        put(b, 0.4, -1.1, piece('grainSack', 0), 0.3, 1.2)
        put(b, 0.4, -0.2, piece('grainSack', 2), -0.4, 1.25)
        put(b, 1.05, -0.65, piece('grainSack', 4), 1.1, 1.05)
        put(b, 0.4, 0.8, piece('grainSack', 6), 0.2, 1.2)
        if (many) put(b, 1.15, 0.2, piece('grainSack', 1), 0.9)
        break
      case 'guards': {
        // The caravan from the road above: its guards' blue cloaks folded on a heap, a dented round shield leant on it; its grain and coal.
        const geos: BufferGeometry[] = []
        for (let q = 0; q < 4; q++) geos.push(cloth(q % 2 ? '#3f5a86' : '#34507a', 0.78 - q * 0.04, 0.08, 0.56, 0.04 + q * 0.09, (q - 1.5) * 0.35))
        put(b, 0.6, -0.5, geos)
        put(b, 0.95, -0.55, [
          P(rcyl(0.4, 0.06, 0.02, 16, 1), '#8a8f98', [0, 0.42, 0], [Math.PI / 2 - 0.35, 0, 0]),
          P(torus(0.4, 0.035, 5, 18), '#5a5e66', [0, 0.42, 0.012], [Math.PI / 2 - 0.35, 0, 0]),
          P(sph(0.09, 8, 6), '#c9a86a', [0, 0.44, 0.06]),
          P(ell(0.09, 0.03, 0.07, 7, 4), '#4a4e56', [0.17, 0.5, 0.05], [Math.PI / 2 - 0.35, 0, 0])
        ], b.side > 0 ? Math.PI : 0)
        put(b, 0.4, 0.7, piece('grainSack', 3), 0.6, 1.15)
        put(b, 1.2, 0.9, piece('coal', 9))
        if (many) put(b, 0.45, L - 0.1, piece('grainSack', 5), -0.8, 1.1)
        break
      }
    }
  }
  LOOT_BAYS.forEach((b, k) => bay(b, b.kind, k))
  // The gang's red hand on a board in each (#254, suggestion 10).
  parts.push(...bayBoardsGeo())
  const g = merge(parts)
  for (const p of parts) p.dispose()
  return g
}

/** A wall brazier: a stone plinth, three wrought legs, an iron bowl full of coals. It stands in its cell, 0.35 m across the middle. */
const brazierGeo = (): BufferGeometry => {
  const sculpt = sculptProp(['caveBrazier'])
  if (sculpt) return merge(sculpt.lit)
  const parts: BufferGeometry[] = [
    P(rbox(0.74, 0.28, 0.74, 0.2, 6, 4), STONE, [0, 0.14, 0]),
    P(rbox(0.56, 0.14, 0.56, 0.25, 5, 3), '#7a7064', [0, 0.35, 0]),
    P(rcyl(0.07, 0.62, 0.02, 8, 1), IRON2, [0, 0.78, 0]),
    P(rcyl(0.42, 0.2, 0.06, 12, 1), IRON, [0, 1.12, 0]),
    P(rcyl(0.46, 0.06, 0.02, 12, 1), IRON2, [0, 1.24, 0])
  ]
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + 0.4
    parts.push(P(rcyl(0.035, 0.5, 0.01, 6, 1), IRON2, [Math.cos(a) * 0.3, 0.9, Math.sin(a) * 0.3], [Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4]))
  }
  const g = merge(parts)
  for (const p of parts) p.dispose()
  return g
}

/** One flame tongue: a teardrop turned on a lathe, dark orange at the foot to bright yellow at the tip. */
const tongueGeo = (w: number, h: number, base: string, tip: string): BufferGeometry => {
  const pts: Array<[number, number]> = [[0.001, 0], [0.55 * w, 0.06 * h], [0.78 * w, 0.28 * h], [0.55 * w, 0.58 * h], [0.24 * w, 0.84 * h], [0.001, h]]
  return gradY(lathe(pts, 8), base, tip)
}

/**
 * A mine car: a tub of thick boards on an iron frame. A solid floor of five planks from wall to wall (the frame closes it from
 * below), a wall of two boards on each side and at each end, the upper board leaning out a little, an iron post at each corner and
 * an iron band round the body; a coupling at each end. The wheels are their own meshes. (It was an open iron box whose floor and
 * walls were `rbox`es of three and four segments: a diamond in a frame, seen from above. See `kit.ts` `board`.)
 */
export const carGeo = (): BufferGeometry => {
  const PLANK = ['#6b4a2c', '#5d3e24', '#74512f', '#5d3e24', '#6b4a2c']
  const parts: BufferGeometry[] = [
    // The frame under the floor, and the floor's planks on it (their seams are the gaps between them, the frame dark below).
    P(board(1.3, 0.07, 1.84), IRON2, [0, 0.4, 0]),
    ...PLANK.map((hex, k) => P(board(0.255, 0.1, 1.9), hex, [-0.53 + k * 0.265, 0.47, 0])),
    // The sides: a lower board upright, an upper one leaning out toward the rim.
    ...[-1, 1].flatMap(s => [
      P(board(0.09, 0.25, 1.96), OAK2, [s * 0.69, 0.64, 0]),
      P(board(0.09, 0.25, 2.0), OAK, [s * 0.725, 0.87, 0], [0, 0, -s * 0.1])
    ]),
    // The ends, the same.
    ...[-1, 1].flatMap(s => [
      P(board(1.3, 0.25, 0.09), OAK2, [0, 0.64, s * 0.95]),
      P(board(1.38, 0.25, 0.09), OAK, [0, 0.87, s * 0.985], [s * 0.1, 0, 0])
    ]),
    // An iron post at each corner, a band round the body at each third.
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz => P(board(0.12, 0.58, 0.12), IRON, [sx * 0.72, 0.75, sz * 0.975]))),
    ...[-1, 1].flatMap(sx => [-0.34, 0.34].map(z => P(board(0.035, 0.5, 0.09), IRON2, [sx * 0.775, 0.76, z], [0, 0, -sx * 0.06]))),
    // An axle box over each wheel.
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz => P(board(0.14, 0.16, 0.2), IRON2, [sx * 0.72, 0.34, sz * 0.62]))),
    // The coupling: a draw bar, front and back.
    P(board(0.1, 0.1, 0.5), IRON2, [0, 0.38, -1.12]),
    P(board(0.1, 0.1, 0.5), IRON2, [0, 0.38, 1.12])
  ]
  const g = merge(parts)
  for (const p of parts) p.dispose()
  return g
}
/** A wheel and its axle stub, turning round x: a rim, a hub and four spokes (a plain disc would not show it turn). */
export const wheelGeo = (): BufferGeometry => {
  const parts: BufferGeometry[] = [
    P(rcyl(0.26, 0.1, 0.03, 12, 1), IRON, [0, 0, 0], [0, 0, Math.PI / 2]),
    P(rcyl(0.07, 0.16, 0.02, 8, 1), IRON2, [0, 0, 0], [0, 0, Math.PI / 2]),
    ...[0, 1].map(k => P(rbox(0.12 - k * 0.012, 0.44, 0.06, 0.4, 2, 2), '#8a8494', [0, 0, 0], [(k * Math.PI) / 2, 0, 0]))
  ]
  const g = merge(parts)
  for (const p of parts) p.dispose()
  return g
}

/** A soft round pool of light: white in the middle, nothing at the rim (a texture made in code, no DOM). */
const poolTexture = (): DataTexture => {
  const n = 32
  const d = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const r = Math.hypot((x + 0.5) / n - 0.5, (y + 0.5) / n - 0.5) * 2
      const a = Math.max(0, 1 - r)
      const k = (y * n + x) * 4
      d[k] = d[k + 1] = d[k + 2] = 255
      d[k + 3] = Math.round(a * a * 255)
    }
  }
  const t = new DataTexture(d, n, n, RGBAFormat)
  t.magFilter = t.minFilter = LinearFilter
  t.needsUpdate = true
  return t
}

interface Flame { g: Group; tongues: Mesh[]; core: Mesh; pool: Mesh; k: number }

/** The daylight under the hole: how bright its pool and its shaft are (additive), and how high the shaft stands (m). */
const SUN_POOL_GLOW = 0.5
const SUN_SHAFT_GLOW = 0.34
const SUN_SHAFT_H = 8

export class UndercroftProps {
  private root = new Group()
  private geos: BufferGeometry[] = []
  private mats: Array<{ dispose(): void }> = []
  private low = sceneQuality() === 'low'
  private barrels: Array<{ g: Group; i: number }> = []
  private flames: Flame[] = []
  private cars: Group[] = []
  private wheels: Mesh[][] = []
  private links: Mesh[] = []
  private bats: BatFlights | null = null
  private pits: MeshBasicMaterial[] = []
  private pulse = 0
  private roll = 0
  private clack = 0
  private spin = 0
  private lastStage = ''
  /** The digging above (#254): how far the brazier flames are ducking (1 just after a thump, back to 0). */
  private dip = 0
  /** The loot bays' purses (#254, lootable): the bag and the coin turning over it, per bay. */
  private purses: Array<{ bag: Group; coin: Group }> = []
  /** The chalk pictures by the braziers (#254): each one's material and how far it has faded up. */
  private chalk: Array<{ mat: MeshBasicMaterial; k: number }> = []

  /** The holes the Bore Mole breaks in the floor and the cracks it sends (`groundBreak.ts`). */
  private breaks: GroundBreaks
  /** The daylight through the hole they fell in by (`UNDER_SUN`): its pool on the floor, the shaft standing in the dust, and the seconds to the next mote. */
  private sun: { pool: MeshBasicMaterial; shaft: MeshBasicMaterial; mote: number } | null = null

  constructor(private sim: Sim, private vfx: Vfx, private trauma: (n: number) => void) {
    this.breaks = new GroundBreaks(vfx, sim.seed)
  }

  /** Something merged over a long stretch that never moves, in tiles, each culled on its own. */
  private still(geo: BufferGeometry, outline = true): void {
    const add = (g: BufferGeometry, line: boolean): void => {
      for (const t of splitByTile(g, 12)) {
        this.geos.push(t)
        const m = markStill(new Mesh(t, line ? outlineMat() : celVC()))
        if (line) m.renderOrder = -1
        this.root.add(m)
      }
    }
    this.geos.push(geo)
    add(geo, false)
    if (outline) add(lineOf(geo), true)
  }

  private mesh(geo: BufferGeometry, mat = celVC(), outline = true): Group {
    const g = new Group()
    const m = new Mesh(geo, mat)
    g.add(m)
    if (outline) {
      const l = new Mesh(lineOf(geo), outlineMat())
      l.renderOrder = -1
      g.add(l)
    }
    return g
  }

  /**
   * The rails, sleepers and crossovers of the whole run as one merged mesh, drawn as a railway is: a bed of ballast, a sleeper every
   * sixty centimetres, and on them two steel rails, each a foot, a web and a bright head. In a crossover the three lanes share a wide
   * bed and sleepers, and the four S-curves run over the straight rails in layers a few centimetres apart (never in one plane).
   */
  private buildRails(): BufferGeometry {
    const inXover = (z: number, pad = 0): boolean => {
      for (let k = 0; k < SEGMENTS; k++) if (z <= xoverStart(k) + pad && z >= xoverEnd(k) - pad) return true
      return false
    }
    const parts: BufferGeometry[] = []
    /** A steel rail along z from z0 to z1 (or, turned by `yaw`, along a chord) at lift `up` over the straight rails'. */
    const rail = (x: number, z: number, len: number, up: number, yaw = 0): void => {
      const r: [number, number, number] = [0, yaw, 0]
      parts.push(P(stripUv(new BoxGeometry(RAIL_FOOT, 0.03, len)), IRON, [x, 0.095 + up, z], r))
      parts.push(P(stripUv(new BoxGeometry(0.075, 0.085, len)), IRON2, [x, 0.15 + up, z], r))
      parts.push(P(stripUv(new BoxGeometry(RAIL_HEAD, 0.045, len)), STEEL, [x, 0.2125 + up, z], r))
    }
    /** The ballast bed across `w`, between two z. */
    const bed = (x: number, w: number, z0: number, z1: number): void => {
      if (z0 - z1 < 0.2) return
      parts.push(P(stripUv(new BoxGeometry(w, 0.03, z0 - z1)), BALLAST, [x, 0.015, (z0 + z1) / 2]))
    }
    // Where the straight lanes' ballast runs: the stretches between the crossovers; each crossover has its own wide bed.
    let from = CART_START_Z
    for (let k = 0; k < SEGMENTS; k++) {
      for (const off of LANE_OFFS) bed(LANE_X + off, 1.8, from, xoverStart(k))
      bed(LANE_X, 6.5, xoverStart(k), xoverEnd(k))
      from = xoverEnd(k)
    }
    for (const off of LANE_OFFS) bed(LANE_X + off, 1.8, from, CART_END_Z)
    LANE_OFFS.forEach((off) => {
      const x = LANE_X + off
      // Sleepers every sixty centimetres (not in a crossover: it has its own, wider), then the two rails over the whole run.
      for (let z = CART_START_Z - 0.4; z > CART_END_Z; z -= SLEEPER_PITCH) {
        if (inXover(z, 0.2)) continue
        parts.push(P(stripUv(new BoxGeometry(1.78, 0.05, 0.24)), OAK2, [x, 0.055, z]))
      }
      for (const side of [-GAUGE, GAUGE]) rail(x + side, (CART_START_Z + CART_END_Z) / 2, CART_START_Z - CART_END_Z, 0)
    })
    // The crossovers: wide sleepers across the three lanes, and the four S-curves (0→1, 1→0, 1→2, 2→1), the two directions in layers.
    for (let k = 0; k < SEGMENTS; k++) {
      const s0 = xoverStart(k)
      for (let z = s0 - 0.3; z > xoverEnd(k); z -= SLEEPER_PITCH) parts.push(P(stripUv(new BoxGeometry(6.2, 0.05, 0.24)), OAK2, [LANE_X, 0.055, z]))
      for (const [a, b] of [[0, 1], [1, 0], [1, 2], [2, 1]] as const) {
        const up = b > a ? 0.03 : 0.06
        const x0 = LANE_OFFS[a]!
        const dx = LANE_OFFS[b]! - x0
        const N = 8
        for (let q = 0; q < N; q++) {
          const t0 = q / N
          const t1 = (q + 1) / N
          const sm = (t: number): number => t * t * (3 - 2 * t)
          const xa = x0 + dx * sm(t0)
          const xb = x0 + dx * sm(t1)
          const za = s0 - t0 * XOVER_LEN
          const zb = s0 - t1 * XOVER_LEN
          const len = Math.hypot(xb - xa, za - zb)
          const yaw = Math.atan2(xb - xa, zb - za)
          for (const side of [-GAUGE, GAUGE]) rail(LANE_X + (xa + xb) / 2 + side, (za + zb) / 2, len + 0.04, up, yaw)
        }
      }
    }
    // Buffers at the very end of each lane.
    // A beam across the rails on two posts set behind it (it was one three-sided `rbox`: a brown diamond lying on the track).
    for (const off of LANE_OFFS) {
      parts.push(P(board(1.5, 0.4, 0.28), OAK, [LANE_X + off, 0.44, CART_END_Z + 0.4]))
      for (const s of [-1, 1]) parts.push(P(board(0.22, 0.74, 0.22), OAK2, [LANE_X + off + s * 0.5, 0.37, CART_END_Z + 0.2]))
    }
    const g = merge(parts)
    for (const p of parts) p.dispose()
    return g
  }

  build(scene: Scene): void {
    this.breaks.build(scene)
    const u = this.sim.under
    if (!u) return
    const rails = this.buildRails()
    this.still(rails, false)
    // The pits in the gaps: dark decals laid on the ground, one lane wide.
    for (const o of u.cart.obstacles) {
      if (o.kind !== 'gap') continue
      const mat = new MeshBasicMaterial({ color: '#0a0806', transparent: true, opacity: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: DoubleSide })
      const geo = new PlaneGeometry(1.9, o.len)
      geo.rotateX(-Math.PI / 2)
      this.geos.push(geo)
      const m = new Mesh(geo, mat)
      m.position.set(o.x, groundAt(o.x, o.z) + 0.05, o.z)
      this.root.add(m)
      this.pits.push(mat)
    }
    // The barrels.
    const bg = barrelGeo()
    this.geos.push(bg)
    u.cart.obstacles.forEach((o, i) => {
      if (o.kind !== 'barrel') return
      const g = this.mesh(bg)
      g.position.set(o.x, groundAt(o.x, o.z), o.z)
      this.root.add(g)
      this.barrels.push({ g, i })
    })
    // The thieves' hoard round the stash chests.
    const hg = hoardGeo(UNDER_LAYOUT.chests, UNDER_LAYOUT.plate, !this.low)
    this.still(hg, false)
    // The robbed caravans' loot in its bays beside the rails (#254).
    const lb = lootBaysGeo(!this.low)
    this.still(lb)
    // Each bay's purse, with a coin turning over it while it is there to be taken.
    const bagG = purseGeo()
    const pc = purseCoinGeo()
    this.geos.push(bagG, pc)
    purseSpots().forEach((p, k) => {
      const bag = this.mesh(bagG)
      bag.position.set(p.x, p.y, p.z)
      const coin = this.mesh(pc)
      coin.position.set(p.x, p.y + 0.95, p.z)
      const taken = u.bays?.[k] === 2
      bag.visible = coin.visible = !taken
      this.root.add(bag, coin)
      this.purses.push({ bag, coin })
    })
    // The smith's mark (#254): branded crates in the stash, the winch at the way out.
    const sg = smithGeo()
    this.still(sg)
    // The game nobody finished (#254): the card table, the bored hole, the boot-prints; the lantern still burns.
    const gg = gameGeo()
    const gl = gameGlowGeo()
    this.geos.push(gl)
    this.still(gg)
    const lamp = new Mesh(gl, glowVC())
    this.root.add(lamp)
    // The chalk pictures (#254): drawn on the floor by each brazier, unseen until it burns, then fading up in its light. Decals: no
    // depth written, pulled toward the camera, never fighting the floor.
    UNDER_LAYOUT.braziers.forEach((_, q) => {
      const geo = chalkGeo(q)
      const mat = new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: u.braziers[q]?.lit ? 0.9 : 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
      this.geos.push(geo)
      this.mats.push(mat)
      const m = new Mesh(geo, mat)
      const s = chalkSpot(q)
      m.position.set(s.x, groundAt(s.x, s.z) + 0.02, s.z)
      m.renderOrder = 1
      this.root.add(m)
      this.chalk.push({ mat, k: u.braziers[q]?.lit ? 1 : 0 })
    })
    // The braziers: a cold bowl until the hero passes, then a flame of three tongues round a bright core and a pool of light.
    const brg = brazierGeo()
    const tg = [tongueGeo(0.2, 0.95, '#ff5a14', '#ffd24a'), tongueGeo(0.16, 0.75, '#ff7a1a', '#ffe27a'), tongueGeo(0.14, 0.6, '#ff6a18', '#ffc83a')]
    const cg = tongueGeo(0.12, 0.6, '#ffc83a', '#fffbe0')
    const pg = new PlaneGeometry(1, 1)
    pg.rotateX(-Math.PI / 2)
    this.geos.push(brg, ...tg, cg, pg)
    const poolTex = poolTexture()
    this.mats.push(poolTex)
    // (The corridor's braziers, then the rooms' lamp stands: `underFires`'s order.)
    for (const b of [...UNDER_LAYOUT.braziers, ...UNDER_LAYOUT.lamps]) {
      const g = this.mesh(brg)
      g.position.set(b.x, groundAt(b.x, b.z), b.z)
      this.root.add(g)
      const fg = new Group()
      fg.position.set(b.x, groundAt(b.x, b.z) + 1.26, b.z)
      fg.visible = false
      fg.scale.setScalar(1.3)
      const tongues = tg.map((geo, q) => {
        const m = new Mesh(geo, glowVC())
        m.position.set(Math.cos(q * 2.1) * 0.13, 0, Math.sin(q * 2.1) * 0.13)
        fg.add(m)
        return m
      })
      const core = new Mesh(cg, glowVC())
      fg.add(core)
      this.root.add(fg)
      const mat = new MeshBasicMaterial({ map: poolTex, color: '#ff8a2a', transparent: true, opacity: 0.55, depthWrite: false, blending: AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })
      this.mats.push(mat)
      const pool = new Mesh(pg, mat)
      pool.position.set(b.x, groundAt(b.x, b.z) + 0.06, b.z)
      pool.scale.setScalar(7)
      pool.visible = false
      this.root.add(pool)
      this.flames.push({ g: fg, tongues, core, pool, k: 0 })
    }
    // The train: the hero's car and the two coupled behind it, each on four turning wheels, with links between them.
    const cg2 = carGeo()
    const wg = wheelGeo()
    const lg = rbox(0.1, 0.1, CAR_PITCH - 1.5, 0.4, 2, 2)
    this.geos.push(cg2, wg, lg)
    for (let j = 0; j <= CARS_BEHIND; j++) {
      const car = this.mesh(cg2)
      const ws: Mesh[] = []
      for (const sx of [-0.72, 0.72]) {
        for (const sz of [-0.62, 0.62]) {
          const w = new Mesh(wg, celVC())
          w.position.set(sx, 0.26, sz)
          car.add(w)
          ws.push(w)
        }
      }
      this.cars.push(car)
      this.wheels.push(ws)
      this.root.add(car)
      if (j < CARS_BEHIND) {
        const l = new Mesh(lg, celVC())
        this.links.push(l)
        this.root.add(l)
      }
    }
    // The bats: a few, kept out of sight until a flight is called (`batFlight.ts`, shared with the Hollows' cart run).
    this.bats = new BatFlights(this.root, this.low, n => this.trauma(n))
    this.buildSun()
    scene.add(this.root)
  }

  onEvent(e: SimEvent): void {
    this.breaks.onEvent(e)
    if (e.t !== 'under') return
    switch (e.id) {
      case 'drop':
        sfx('swingHeavy', 0, 0.6)
        break
      case 'land':
        sfx('quake', 0, 0.9)
        sfx('hitHeavy', 0, 0.7)
        this.trauma(0.8)
        this.vfx.ring(e.x, e.z, 0.4, 4.2, '#b3a48c', 0.6)
        for (let q = 0; q < (this.low ? 10 : 26); q++) {
          const a = Math.random() * Math.PI * 2
          this.vfx.particles.emit({ x: e.x + Math.cos(a) * 0.8, y: 0.2, z: e.z + Math.sin(a) * 0.8, vx: Math.cos(a) * (2 + Math.random() * 2), vy: 1 + Math.random() * 2, vz: Math.sin(a) * (2 + Math.random() * 2), color: q % 2 ? '#b3a48c' : '#7a5a3a', size: 0.35, sizeEnd: 0.08, life: 1, gravity: 3, drag: 1 })
        }
        break
      case 'thump':
        this.thump(e.x, e.z, e.n, false)
        break
      case 'loot': {
        // A bay's purse grabbed (#254): it is gone, a flash of gold where it lay (the coins and the number are the purse event's).
        const p = this.purses[e.n]
        if (p) p.bag.visible = p.coin.visible = false
        this.vfx.ring(e.x, e.z, 0.2, 1.4, '#ffd84a', 0.35)
        break
      }
      case 'brazier':
        sfx('castFire', 0, 0.5)
        this.vfx.ring(e.x, e.z, 0.3, 2.6, '#ffb02a', 0.5)
        break
      case 'bats':
        this.bats?.flight(e.x, e.z, e.n)
        break
      case 'board':
        // He hops over the side into the car.
        sfx('dodge', 0, 0.8)
        break
      case 'cartStart':
        sfx('cartLand', 0, 0.8)
        this.trauma(0.35)
        this.sparks(e.x, e.z, 8)
        break
      case 'switch':
        // The points go over: a hard clack and a spray of sparks off the wheels.
        sfx('cartClack', 0, 1)
        this.trauma(0.12)
        this.sparks(e.x, e.z, 10)
        break
      case 'hop':
        sfx('dodge', 0, 0.7)
        break
      case 'hopLand':
        sfx('cartLand', 0, 0.8)
        this.trauma(0.18)
        this.sparks(this.sim.hero.unit.x, this.sim.hero.unit.z, 8)
        break
      case 'barrel':
        sfx('hitHeavy', 0, 0.9)
        this.trauma(0.5)
        for (let q = 0; q < (this.low ? 6 : 14); q++) {
          const a = Math.random() * Math.PI * 2
          this.vfx.particles.emit({ x: e.x, y: 0.5, z: e.z, vx: Math.cos(a) * 3, vy: 2 + Math.random() * 3, vz: Math.sin(a) * 3, color: q % 2 ? '#7a5434' : '#c8a060', size: 0.14, sizeEnd: 0.03, life: 0.7, gravity: 9, drag: 0.5 })
        }
        break
      case 'gap':
        sfx('quake', 0, 0.8)
        this.trauma(0.55)
        this.vfx.ring(e.x, e.z, 0.3, 2.4, '#8a6a4a', 0.4)
        break
      case 'cartEnd':
        if (e.n === 0) {
          // The brakes bite: a long shriek of iron on iron and a spray of sparks.
          sfx('hitHeavy', 0, 0.8)
          this.trauma(0.5)
          this.sparks(e.x, e.z + 1, 18)
        }
        break
      case 'warden':
        sfx('bossIntro', 0, 0.9)
        this.trauma(0.7)
        // The last and heaviest of the digging's thumps (#254): what was heard all the way up is here.
        this.thump(this.sim.hero.unit.x, this.sim.hero.unit.z, 5, true)
        break
      case 'won':
        sfx('crowdCheer', 0, 0.8)
        this.vfx.ring(e.x, e.z + 4, 0.5, 5, '#ffd24a', 0.7)
        break
    }
  }

  /**
   * The digging above (#254): a dull, muffled thump in the rock, louder each time (`n`); dust trickles down both walls round (and,
   * on the cart, ahead of) the hero, pebbles hop on the floor, the brazier flames duck. A small shake on foot, none on the cart
   * (its own clacks and hits shake it enough). `heavy`: the arena's, dust across the whole room.
   */
  private thump(x: number, z: number, n: number, heavy: boolean): void {
    const riding = !!this.sim.under?.cart.on
    sfx('quake', 0, Math.min(1, 0.32 + n * 0.1), heavy ? 0.35 : 0.7)
    sfx('hitHeavy', 0, 0.25 + n * 0.05, 0.8)
    if (!riding) this.trauma(heavy ? 0.35 : 0.12 + n * 0.04)
    this.dip = 1
    const room = heavy ? ROOMS.warden : z < (ROOMS.corridor.j0) * CELL ? ROOMS.cart : ROOMS.corridor
    const wx0 = room.i0 * CELL + 0.7
    const wx1 = (room.i1 + 1) * CELL - 0.7
    const puffs = this.low ? (heavy ? 8 : 4) : heavy ? 22 : 10 + n * 2
    for (let q = 0; q < puffs; q++) {
      const west = q % 2 === 0
      const px = heavy ? wx0 + Math.random() * (wx1 - wx0) : west ? wx0 + Math.random() * 0.9 : wx1 - Math.random() * 0.9
      const pz = heavy ? z - 4 - Math.random() * 14 : riding ? z - 3 - Math.random() * 14 : z - 7 + Math.random() * 12
      // A curtain of dust down the wall: a falling stream and the cloud it spreads into, light against the rock.
      // (Shaped, unlit puffs: the soft particles glow like lamps against the dark rock.)
      this.vfx.sprites.emit({ x: px, y: 2.4 + Math.random() * 0.8, z: pz, vx: (Math.random() - 0.5) * 0.3, vy: -0.9 - Math.random() * 0.6, vz: (Math.random() - 0.5) * 0.3, color: q % 3 ? '#a39784' : '#8c8070', size: 0.5, sizeEnd: 1.5, life: 1.6 + Math.random() * 0.6, gravity: 0.8, drag: 1.0, shape: SHAPE.puff, add: 0 })
      this.vfx.sprites.emit({ x: px + (Math.random() - 0.5) * 0.4, y: 2.8, z: pz + (Math.random() - 0.5) * 0.4, vx: 0, vy: -1.6, vz: 0, color: '#b5aa96', size: 0.22, sizeEnd: 0.45, life: 0.9, gravity: 2.5, drag: 0.3, shape: SHAPE.puff, add: 0 })
      if (q % 3 === 0) this.vfx.particles.emit({ x: px, y: 2.8, z: pz, vx: 0, vy: -1, vz: 0, color: '#6a6258', size: 0.08, sizeEnd: 0.06, life: 1.1, gravity: 9, drag: 0.2 })
    }
    if (!riding) {
      for (let q = 0; q < (this.low ? 3 : 8); q++) {
        const a = Math.random() * Math.PI * 2
        const d = 0.8 + Math.random() * 2.5
        this.vfx.particles.emit({ x: x + Math.cos(a) * d, y: 0.06, z: z + Math.sin(a) * d, vx: Math.cos(a) * 0.3, vy: 1.6 + Math.random() * 1.2, vz: Math.sin(a) * 0.3, color: '#7a7064', size: 0.07, sizeEnd: 0.05, life: 0.55, gravity: 12, drag: 0.2 })
      }
    }
  }

  /** Sparks off the wheels at (x, z). */
  private sparks(x: number, z: number, n: number): void {
    for (let q = 0; q < (this.low ? Math.ceil(n / 2) : n); q++) {
      const a = Math.random() * Math.PI * 2
      this.vfx.particles.emit({ x: x + Math.cos(a) * 0.5, y: 0.25, z: z + Math.sin(a) * 0.5, vx: Math.cos(a) * (1.5 + Math.random() * 2.5), vy: 1.5 + Math.random() * 2.5, vz: Math.sin(a) * (1.5 + Math.random() * 2.5), color: q % 2 ? '#ffd24a' : '#ff8a2a', size: 0.09, sizeEnd: 0.02, life: 0.5, gravity: 9, drag: 0.4 })
    }
  }

  /** The cart's run (z) at the last two steps: the cars are drawn between them, as the riders are (a car held to its step would stutter beside them). */
  private zPrev = NaN
  private zCur = NaN

  /**
   * The daylight through the hole they fell in by (owner, 2026-12-13): a warm pool on the entry hall's floor and a shaft of it
   * standing in the dust, narrow at the hole and wide at the floor (an upright plane facing the camera, soft at every edge).
   * Light, not surfaces: additive, see-through, writing no depth, the pool a few centimetres over the floor.
   */
  private buildSun(): void {
    const S = UNDER_SUN
    const gy = groundAt(S.x, S.z)
    const light = (map: MeshBasicMaterial['map'], opacity: number): MeshBasicMaterial =>
      new MeshBasicMaterial({ color: '#ffe6ac', map, transparent: true, opacity, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, toneMapped: false })
    const pool = light(glowTexture(), SUN_POOL_GLOW)
    const pg = new PlaneGeometry(2, 2)
    pg.rotateX(-Math.PI / 2)
    const pm = new Mesh(pg, pool)
    pm.name = 'sunPool'
    pm.position.set(S.x, gy + 0.07, S.z)
    pm.scale.setScalar(S.r * 1.5)
    pm.renderOrder = 2
    const shaft = light(beamTexture(), SUN_SHAFT_GLOW)
    const sg = new PlaneGeometry(1, 1)
    const sm = new Mesh(sg, shaft)
    sm.name = 'sunShaft'
    sm.position.set(S.x, gy + SUN_SHAFT_H / 2, S.z - 0.4)
    sm.scale.set(S.r * 1.7, SUN_SHAFT_H, 1)
    sm.renderOrder = 5
    this.geos.push(pg, sg)
    this.mats.push(pool, shaft)
    this.root.add(pm, sm)
    this.sun = { pool, shaft, mote: 0 }
  }

  /** The daylight breathes a little (a cloud over the hole), and dust drifts down through it. */
  private stepSun(dt: number): void {
    const s = this.sun
    if (!s) return
    const S = UNDER_SUN
    const k = 0.5 + 0.5 * Math.sin(this.pulse * 0.7)
    s.pool.opacity = SUN_POOL_GLOW * (0.9 + 0.1 * k)
    s.shaft.opacity = SUN_SHAFT_GLOW * (0.82 + 0.18 * k)
    const hero = this.sim.hero.unit
    if (Math.hypot(hero.x - S.x, hero.z - S.z) > 34) return
    s.mote -= dt
    if (s.mote > 0) return
    s.mote = this.low ? 0.4 : 0.14
    const a = Math.random() * Math.PI * 2
    const d = Math.sqrt(Math.random()) * S.r * 0.55
    this.vfx.particles.emit({ x: S.x + Math.cos(a) * d, y: groundAt(S.x, S.z) + 1.2 + Math.random() * 3.6, z: S.z + Math.sin(a) * d, vx: (Math.random() - 0.5) * 0.12, vy: -0.22 - Math.random() * 0.2, vz: (Math.random() - 0.5) * 0.12, color: '#fff0c4', size: 0.16, sizeEnd: 0.05, life: 2.6 })
  }

  update(dt: number, alpha = 1): void {
    const u = this.sim.under
    if (!u) return
    this.breaks.update(dt)
    this.pulse += dt
    this.stepSun(dt)
    this.dip = Math.max(0, this.dip - dt * 1.6)
    const duck = 1 - 0.5 * this.dip * this.dip
    const hero = this.sim.hero.unit
    // The flames.
    underFires(u).forEach((b, q) => {
      const f = this.flames[q]
      if (!f) return
      f.k = b.lit ? Math.min(1, f.k + dt * 2.6) : 0
      f.g.visible = f.pool.visible = f.k > 0
      if (!b.lit) return
      const t = this.pulse
      f.tongues.forEach((m, i) => {
        const flick = 0.78 + Math.sin(t * (11 + i * 3.7) + q * 1.7 + i * 2) * 0.16 + Math.sin(t * (23 + i * 5) + i) * 0.08
        m.scale.set(1 + Math.sin(t * 9 + i) * 0.1, flick * f.k * duck, 1 + Math.cos(t * 8 + i * 2) * 0.1)
        m.rotation.z = Math.sin(t * (4 + i) + q) * 0.18
        m.rotation.x = Math.cos(t * (3.3 + i) + q * 2) * 0.18
      })
      f.core.scale.set(1, (0.85 + Math.sin(t * 17 + q) * 0.15) * f.k, 1)
      f.pool.scale.setScalar((6.4 + Math.sin(t * 12 + q * 3) * 0.5 + Math.sin(t * 5 + q) * 0.4) * f.k)
      if (!this.low && Math.random() < dt * 9) {
        this.vfx.particles.emit({ x: b.x + (Math.random() - 0.5) * 0.4, y: 1.5, z: b.z + (Math.random() - 0.5) * 0.4, vx: (Math.random() - 0.5) * 0.6, vy: 1.1 + Math.random() * 1.1, vz: (Math.random() - 0.5) * 0.6, color: Math.random() < 0.3 ? '#ffe27a' : '#ff7a1a', size: 0.09, sizeEnd: 0.015, life: 0.9, gravity: -0.4, drag: 0.3 })
      }
    })
    for (const { g, i } of this.barrels) g.visible = !u.cart.obstacles[i]!.hit
    // The purses' coins turn and bob; the chalk fades up as its brazier catches.
    this.purses.forEach((p, k) => {
      if (!p.coin.visible) return
      p.coin.rotation.y = this.pulse * 2.4 + k
      p.coin.position.y = p.bag.position.y + 0.95 + Math.sin(this.pulse * 3 + k) * 0.08
    })
    this.chalk.forEach((c, q) => {
      if (!u.braziers[q]?.lit || c.k >= 1) return
      c.k = Math.min(1, c.k + dt / 0.6)
      c.mat.opacity = 0.9 * c.k
    })
    // The train: each car at its place on the rails, rolling in the curves, lifting for a hop; the wheels turn with the distance.
    const c = u.cart
    if (c.z !== this.zCur) { this.zPrev = Number.isNaN(this.zCur) ? c.z : this.zCur; this.zCur = c.z }
    const runZ = c.stage === 'ride' ? this.zPrev + (this.zCur - this.zPrev) * alpha : c.z
    const riding = c.stage === 'ride'
    const share = c.speed / CART_SPEED
    this.spin += c.speed * dt / 0.26
    const arc = riding && c.air > 0 ? Math.sin(Math.PI * (1 - c.air / HOP_S)) * 0.7 : 0
    this.cars.forEach((car, j) => {
      const p = carPose(c.route, runZ, j, share)
      car.position.set(p.x, groundAt(p.x, p.z) + 0.045 + arc * (1 - j * 0.25), p.z)
      car.rotation.set(0, p.yaw, -p.lean, 'YXZ')
      if (riding) car.rotation.x = Math.sin(this.pulse * 21 + j * 1.7) * 0.008 * share
      for (const w of this.wheels[j]!) w.rotation.x = this.spin
      const l = this.links[j]
      if (l) {
        const q = carPose(c.route, runZ, j + 1, share)
        l.position.set((p.x + q.x) / 2, groundAt(p.x, p.z) + 0.44 + arc * 0.7, (p.z + q.z) / 2)
        l.rotation.set(0, Math.atan2(q.x - p.x, q.z - p.z), 0)
      }
    })
    // The rails clack: a sleeper joint every few metres, faster the faster it runs.
    if (riding && !arc) {
      this.clack += c.speed * dt
      if (this.clack >= 3.2) { this.clack = 0; sfx('cartClack', 0, 0.35 + share * 0.25) }
      if (!this.low && c.speed > 4 && Math.random() < dt * 4) this.sparks(hero.x, hero.z + 0.6, 2)
    }
    if (c.stage !== this.lastStage) { this.lastStage = c.stage; this.clack = 0 }
    this.bats?.update(dt)
  }

  dispose(): void {
    this.breaks.dispose()
    this.bats?.dispose()
    this.root.parent?.remove(this.root)
    for (const g of this.geos) g.dispose()
    for (const m of this.pits) m.dispose()
    for (const m of this.mats) m.dispose()
    this.geos.length = 0
  }
}
