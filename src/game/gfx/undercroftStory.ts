import type { BufferGeometry } from 'three'
import { LOOT_BAYS, bayAt, bayPurse } from '../sim/mineTrack'
import { ROOMS, UNDER_LAYOUT } from '../sim/undercroftMap'
import { CELL } from '../sim/grid'
import { groundAt } from './ground'
import { ell, merge, paint, rbox, rcone, rcyl, rock, sph, torus, xform } from './kit'
import { anvilBrand, handPrint } from './marks'

/**
 * ─── What the Undercroft says without a word (#254, suggestions 3, 4, 5 and 8) ─
 *
 *   • the loot bays' PURSES (owner: lootable) and the gang's red hand on a board in each bay;
 *   • the CHALK PICTURES on the corridor's floor, one by each brazier, fading up as it catches: the gang's own story in five
 *     panels (how many caravans; the trapdoor under a wagon; the loot carried down; the thing they fear, scratched out; the crown
 *     they pay);
 *   • the SMITH'S MARK: an anvil burnt into the crates in the stash, and on the winch whose rope runs up toward Sunford's smithy;
 *   • THE GAME NOBODY FINISHED: a card table by the corridor's east wall, cards and coins mid-bet, stools kicked over, a lantern
 *     still lit, a hole bored through the wall beside it and the gang's boot-prints running north.
 *
 * Plain geometry builders; `undercroftProps.ts` turns them into meshes. Every part a centimetre or more off the next, or curved:
 * never two opaque faces in one plane.
 */

type V3 = [number, number, number]
const P = (g: BufferGeometry, hex: string, p?: V3, r?: V3, s?: number | V3): BufferGeometry => xform(paint(g, hex), p, r, s ?? 1)
const at = (geos: BufferGeometry[], p: V3, r: V3 = [0, 0, 0]): BufferGeometry[] => geos.map(g => xform(g, p, r))

const OAK = '#7a5434'
const OAK2 = '#5d3e24'
const GOLD = ['#f4bb27', '#ffd84a', '#dd9a16'] as const
const CHALK = '#eceae2'
const CHALK_AMBER = '#f2b65a'
const CHALK_BLUE = '#7a9ae0'
const CHALK_RED = '#e0644a'

// ─── The loot bays: a purse each, and the gang's hand ──────────────────────────

/** A bay's purse (built at the origin): a fat leather bag tied with gold cord, a few coins spilled from it, each tilted its own way. */
export const purseGeo = (): BufferGeometry => {
  const g: BufferGeometry[] = [
    P(ell(0.24, 0.22, 0.21, 10, 7), '#7a4a26', [0, 0.2, 0]),
    P(rcone(0.11, 0.07, 0.12, 0.03, 8), '#6a3e1e', [0, 0.44, 0]),
    P(torus(0.095, 0.022, 5, 10), '#e8b83a', [0, 0.41, 0], [Math.PI / 2, 0, 0])
  ]
  const spill: Array<[number, number, number, number]> = [[0.3, 0.12, 0.3, 0.06], [0.38, -0.08, -0.4, 0.05], [0.18, 0.3, 0.5, 0.07], [-0.26, 0.2, -0.3, 0.06]]
  spill.forEach(([x, z, tilt, y], q) => g.push(P(rcyl(0.09, 0.025, 0.008, 10, 1), GOLD[q % 3]!, [x, y, z], [tilt, q, tilt * 0.6])))
  return merge(g)
}

/** The coin that turns over a purse not yet taken (built at the origin, standing up). */
export const purseCoinGeo = (): BufferGeometry => merge([
  P(rcyl(0.17, 0.04, 0.012, 14, 1), '#ffd84a', [0, 0, 0], [Math.PI / 2, 0, 0]),
  P(torus(0.12, 0.018, 4, 14), '#dd9a16', [0, 0, 0.026])
])

/** Where each bay's purse sits (metres, on the floor). */
export const purseSpots = (): Array<{ x: number; y: number; z: number }> => LOOT_BAYS.map(b => {
  const p = bayPurse(b)
  return { x: p.x, y: groundAt(p.x, p.z), z: p.z }
})

/**
 * The gang's mark in each bay (#254, suggestion 10: the same red hand as on the road's posts): a board leant against the wall at the
 * bay's north end, the hand daubed on it.
 */
export const bayBoardsGeo = (): BufferGeometry[] => {
  const out: BufferGeometry[] = []
  LOOT_BAYS.forEach((b, k) => {
    const p = bayAt(b, 0.22, -1.85)
    const board: BufferGeometry[] = [
      P(rbox(0.72, 0.86, 0.06, 0.25, 6, 6), k % 2 ? OAK : '#8a6238', [0, 0.5, 0]),
      P(rbox(0.74, 0.08, 0.075, 0.3, 6, 3), OAK2, [0, 0.72, 0.004]),
      ...at(handPrint(0.46), [0.02, 0.48, 0.05], [0, 0, (k % 3 - 1) * 0.15])
    ]
    // Face the rails (the board is built facing +Z), leant back against the wall.
    for (const g of board) out.push(xform(g, [p.x, groundAt(p.x, p.z), p.z], [-0.16, -b.side * Math.PI / 2, 0], 1))
  })
  return out
}

// ─── The chalk pictures by the braziers ────────────────────────────────────────

/** A chalk line on the floor from (x0, z0) to (x1, z1) (picture's own metres), a little raised. */
const stroke = (out: BufferGeometry[], x0: number, z0: number, x1: number, z1: number, hex = CHALK, w = 0.07): void => {
  const len = Math.hypot(x1 - x0, z1 - z0)
  if (len < 1e-3) return
  out.push(P(rbox(w, 0.012, len + w * 0.6, 0.5, 4, 2), hex, [(x0 + x1) / 2, 0, (z0 + z1) / 2], [0, Math.atan2(x1 - x0, z1 - z0), 0]))
}
const ring = (out: BufferGeometry[], x: number, z: number, r: number, hex = CHALK): void => {
  out.push(P(torus(r, 0.032, 3, Math.max(10, Math.round(r * 40))), hex, [x, 0, z], [Math.PI / 2, 0, 0], [1, 1, 0.35]))
}
const wagon = (out: BufferGeometry[], x: number, z: number, s: number, hex = CHALK): void => {
  stroke(out, x - 0.42 * s, z - 0.16 * s, x + 0.42 * s, z - 0.16 * s, hex)
  stroke(out, x - 0.42 * s, z + 0.12 * s, x + 0.42 * s, z + 0.12 * s, hex)
  stroke(out, x - 0.42 * s, z - 0.16 * s, x - 0.42 * s, z + 0.12 * s, hex)
  stroke(out, x + 0.42 * s, z - 0.16 * s, x + 0.42 * s, z + 0.12 * s, hex)
  // The cover's arch, then the wheels.
  stroke(out, x - 0.32 * s, z - 0.16 * s, x - 0.18 * s, z - 0.4 * s, hex)
  stroke(out, x - 0.18 * s, z - 0.4 * s, x + 0.18 * s, z - 0.4 * s, hex)
  stroke(out, x + 0.18 * s, z - 0.4 * s, x + 0.32 * s, z - 0.16 * s, hex)
  ring(out, x - 0.26 * s, z + 0.22 * s, 0.11 * s, hex)
  ring(out, x + 0.26 * s, z + 0.22 * s, 0.11 * s, hex)
}

/**
 * The five pictures (built round the origin, about two metres across; -Z is up the screen). `q` is the brazier's index, south to north:
 *   0  tallies of five, three rows, one in Sunford blue: how many caravans;
 *   1  a road, a wagon on it, a red X under the wagon: the trapdoor;
 *   2  a wagon, an arrow down, a heap of coins: where it all goes;
 *   3  something big with claws, scratched out in hard red strokes: what they fear (nobody names it);
 *   4  a three-pointed crown with coins going off to the west: who they pay.
 */
export const chalkGeo = (q: number): BufferGeometry => {
  const out: BufferGeometry[] = []
  switch (q) {
    case 0:
      for (let row = 0; row < 3; row++) {
        const z = -0.55 + row * 0.55
        const hex = row === 1 ? CHALK_BLUE : CHALK
        const groups = row === 2 ? 2 : 3
        for (let g = 0; g < groups; g++) {
          const x0 = -0.95 + g * 0.72
          for (let s = 0; s < 4; s++) stroke(out, x0 + s * 0.12, z - 0.2, x0 + s * 0.12 + 0.02, z + 0.2, hex)
          stroke(out, x0 - 0.06, z + 0.16, x0 + 0.44, z - 0.16, hex)
        }
        // The last row unfinished: two more strokes.
        if (row === 2) for (let s = 0; s < 2; s++) stroke(out, 0.5 + s * 0.12, z - 0.2, 0.52 + s * 0.12, z + 0.2, hex)
      }
      break
    case 1:
      stroke(out, -1.0, -0.05, 1.0, -0.12)
      stroke(out, -1.0, 0.5, 1.0, 0.44)
      wagon(out, 0.1, 0.05, 1.1)
      stroke(out, -0.2, 0.18, 0.4, 0.62, CHALK_RED, 0.09)
      stroke(out, 0.4, 0.18, -0.2, 0.62, CHALK_RED, 0.09)
      break
    case 2:
      wagon(out, 0, -0.6, 1.0)
      stroke(out, 0, -0.22, 0, 0.32, CHALK_AMBER, 0.09)
      stroke(out, -0.2, 0.12, 0, 0.36, CHALK_AMBER, 0.09)
      stroke(out, 0.2, 0.12, 0, 0.36, CHALK_AMBER, 0.09)
      for (const [x, z] of [[-0.3, 0.72], [0, 0.72], [0.3, 0.72], [-0.15, 0.5], [0.15, 0.5], [0, 0.3]] as const) ring(out, x, z + 0.08, 0.12, CHALK_AMBER)
      break
    case 3: {
      // The body, two little eyes, big claws in front; then the angry strokes over it.
      ring(out, 0, 0.05, 0.55)
      ring(out, -0.16, -0.12, 0.06)
      ring(out, 0.16, -0.12, 0.06)
      for (const sx of [-1, 1]) for (let c = 0; c < 3; c++) stroke(out, sx * (0.42 + c * 0.08), -0.35 - c * 0.04, sx * (0.6 + c * 0.1), -0.75 - c * 0.03)
      for (let c = 0; c < 6; c++) {
        const z = -0.6 + c * 0.24
        stroke(out, -0.85, z, 0.85, z + 0.3 * (c % 2 ? -1 : 1), CHALK_RED, 0.08)
      }
      break
    }
    default: {
      // The crown: a band and three points; coins going off to the west.
      stroke(out, -0.45, 0.2, 0.45, 0.2, CHALK_AMBER, 0.09)
      stroke(out, -0.45, 0.2, -0.45, -0.25, CHALK_AMBER, 0.09)
      stroke(out, 0.45, 0.2, 0.45, -0.25, CHALK_AMBER, 0.09)
      const pts: Array<[number, number]> = [[-0.45, -0.25], [-0.3, -0.55], [-0.15, -0.25], [0, -0.62], [0.15, -0.25], [0.3, -0.55], [0.45, -0.25]]
      for (let k = 0; k + 1 < pts.length; k++) stroke(out, pts[k]![0], pts[k]![1], pts[k + 1]![0], pts[k + 1]![1], CHALK_AMBER, 0.09)
      stroke(out, -0.6, 0.55, -1.05, 0.55)
      stroke(out, -1.05, 0.55, -0.9, 0.42)
      stroke(out, -1.05, 0.55, -0.9, 0.68)
      ring(out, -0.4, 0.55, 0.12, CHALK_AMBER)
      ring(out, -0.1, 0.55, 0.12, CHALK_AMBER)
      break
    }
  }
  const g = merge(out)
  for (const p of out) p.dispose()
  return g
}

/** Where each brazier's picture lies: beside it toward the corridor's middle, a little south (the side the hero comes from). */
export const chalkSpot = (q: number): { x: number; z: number } => {
  const b = UNDER_LAYOUT.braziers[q]!
  const mid = ((ROOMS.corridor.i0 + ROOMS.corridor.i1 + 1) / 2) * CELL
  return { x: b.x + Math.sign(mid - b.x) * 2.5, z: b.z + 1.2 }
}

// ─── The smith's mark: branded crates in the stash, the winch at the way out ───

/** One crate, its brand on the face toward the camera (+Z), a second on top now and then. */
const crate = (out: BufferGeometry[], x: number, z: number, a: number, two: boolean): void => {
  const parts: BufferGeometry[] = [
    P(rbox(0.86, 0.74, 0.8, 0.25, 6, 6), '#8a6238', [0, 0.38, 0]),
    P(rbox(0.9, 0.07, 0.84, 0.3, 6, 3), OAK2, [0, 0.63, 0]),
    P(rbox(0.9, 0.07, 0.84, 0.3, 6, 3), OAK2, [0, 0.13, 0]),
    ...at(anvilBrand(0.42), [0, 0.38, 0.43])
  ]
  if (two) parts.push(P(rbox(0.66, 0.56, 0.62, 0.25, 6, 6), '#a07444', [0.04, 1.04, -0.02], [0, 0.25, 0]), ...at(anvilBrand(0.3), [0.12, 1.04, 0.32], [0, 0.25, 0]))
  for (const g of parts) out.push(xform(g, [x, groundAt(x, z), z], [0, a, 0], 1))
}

/** The winch at the way out: two posts, a drum wound with rope, a crank, the rope running up out of sight; the brand on a post. */
const winch = (out: BufferGeometry[], x: number, z: number): void => {
  const y = groundAt(x, z)
  const parts: BufferGeometry[] = []
  for (const sx of [-1, 1]) {
    parts.push(P(rbox(0.16, 1.3, 0.16, 0.3, 4, 6), OAK, [sx * 0.6, 0.73, 0]))
    parts.push(P(rbox(0.36, 0.1, 0.5, 0.3, 4, 3), OAK2, [sx * 0.6, 0.07, 0]))
  }
  parts.push(P(rcyl(0.22, 1.0, 0.04, 12, 2), OAK2, [0, 0.95, 0], [0, 0, Math.PI / 2]))
  for (let q = 0; q < 6; q++) parts.push(P(torus(0.245, 0.03, 4, 14), '#c8b07a', [-0.36 + q * 0.145, 0.95, 0], [0, Math.PI / 2, 0]))
  parts.push(P(rbox(0.06, 0.4, 0.06, 0.5, 3, 4), '#4a4e58', [0.76, 0.8, 0.08], [0, 0, 0.3]))
  parts.push(P(rcyl(0.05, 0.22, 0.02, 6, 1), OAK2, [0.84, 0.62, 0.18], [Math.PI / 2, 0, 0]))
  // The rope: off the drum and up, past where the camera can follow, toward the hatch under the smithy.
  parts.push(P(rcyl(0.035, 4.6, 0.01, 6, 1), '#c8b07a', [0, 3.4, -0.24]))
  parts.push(...at(anvilBrand(0.26), [0.6, 0.9, 0.1]))
  for (const g of parts) out.push(xform(g, [x, y, z], [0, 0, 0], 1))
}

export const smithGeo = (): BufferGeometry => {
  const out: BufferGeometry[] = []
  UNDER_LAYOUT.crates.forEach((c, k) => crate(out, c.x, c.z, c.a, k !== 1))
  winch(out, UNDER_LAYOUT.winch.x, UNDER_LAYOUT.winch.z)
  const g = merge(out)
  for (const p of out) p.dispose()
  return g
}

// ─── The game nobody finished ──────────────────────────────────────────────────

/** The card table, its stools, cards, coins, mugs and bread; the hole bored through the wall beside it; boot-prints going north. */
export const gameGeo = (): BufferGeometry => {
  const { x, z } = UNDER_LAYOUT.game
  const y = groundAt(x, z)
  const out: BufferGeometry[] = []
  const put = (g: BufferGeometry, dx: number, dz: number): void => { out.push(xform(g, [x + dx, y, z + dz], [0, 0, 0], 1)) }
  // The table: a round top on one leg.
  put(P(rcyl(0.64, 0.07, 0.02, 18, 1), OAK, [0, 0.72, 0]), 0, 0)
  put(P(rcyl(0.08, 0.66, 0.02, 8, 1), OAK2, [0, 0.36, 0]), 0, 0)
  put(P(rcyl(0.32, 0.06, 0.02, 12, 1), OAK2, [0, 0.04, 0]), 0, 0)
  // Cards in a fan, a few more face down, each tilted its own way and stepped up.
  for (let q = 0; q < 5; q++) put(P(rbox(0.13, 0.012, 0.18, 0.3, 3, 2), '#f2ede0', [-0.22 + q * 0.07, 0.77 + q * 0.006, 0.1], [0.04 * (q - 2), 0.35 * (q - 2), 0.03]), 0, 0)
  for (let q = 0; q < 5; q++) put(P(ell(0.016, 0.01, 0.022, 5, 3), q % 2 ? '#c22a22' : '#2a2026', [-0.22 + q * 0.07, 0.79 + q * 0.006, 0.08], [0, 0.35 * (q - 2), 0]), 0, 0)
  for (let q = 0; q < 3; q++) put(P(rbox(0.13, 0.012, 0.18, 0.3, 3, 2), '#8a2a2a', [0.25, 0.77 + q * 0.008, -0.22], [0.05, 0.6 + q * 0.4, -0.04]), 0, 0)
  // The pot, mid-bet, and two mugs, one knocked over.
  for (let q = 0; q < 7; q++) {
    const a = q * 2.1
    put(P(rcyl(0.07, 0.022, 0.006, 9, 1), GOLD[q % 3]!, [Math.cos(a) * 0.09, 0.775 + q * 0.012, -0.05 + Math.sin(a) * 0.08], [0.15 * (q % 3), a, 0.1]), 0, 0)
  }
  put(P(rcyl(0.07, 0.16, 0.015, 10, 1), '#8a8f98', [-0.32, 0.848, -0.2]), 0, 0)
  put(P(torus(0.05, 0.015, 4, 8), '#8a8f98', [-0.39, 0.85, -0.2], [0, 0, Math.PI / 2]), 0, 0)
  put(P(rcyl(0.07, 0.16, 0.015, 10, 1), '#8a8f98', [0.36, 0.83, 0.22], [0, 0.4, Math.PI / 2]), 0, 0)
  put(P(ell(0.2, 0.012, 0.12, 8, 3), '#a8743a', [0.5, 0.765, 0.3]), 0, 0)
  // Bread, half eaten.
  put(P(ell(0.16, 0.09, 0.1, 9, 6), '#c8904a', [0.05, 0.83, 0.32]), 0, 0)
  put(P(ell(0.08, 0.06, 0.07, 7, 5), '#e8c48a', [0.18, 0.82, 0.36]), 0, 0)
  // The lantern's frame (its light is the glow).
  put(P(rbox(0.16, 0.04, 0.16, 0.3, 4, 3), '#3a3036', [-0.12, 0.79, 0.32]), 0, 0)
  put(P(rbox(0.16, 0.04, 0.16, 0.3, 4, 3), '#3a3036', [-0.12, 1.06, 0.32]), 0, 0)
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) put(P(rbox(0.02, 0.26, 0.02, 0.5, 3, 4), '#3a3036', [-0.12 + sx * 0.07, 0.925, 0.32 + sz * 0.07]), 0, 0)
  put(P(torus(0.05, 0.012, 3, 8), '#3a3036', [-0.12, 1.13, 0.32]), 0, 0)
  // Two stools kicked over: one on its side, one upside down, legs in the air.
  const stool = (dx: number, dz: number, r: V3, lift: number): void => {
    const s: BufferGeometry[] = [P(rcyl(0.2, 0.06, 0.02, 10, 1), OAK, [0, 0.44, 0])]
    for (let q = 0; q < 3; q++) {
      const a = (q / 3) * Math.PI * 2
      s.push(P(rcyl(0.03, 0.42, 0.01, 5, 1), OAK2, [Math.cos(a) * 0.13, 0.21, Math.sin(a) * 0.13], [Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12]))
    }
    for (const g of s) out.push(xform(g, [x + dx, y + lift, z + dz], r, 1))
  }
  stool(-0.95, 0.35, [0, 0.6, Math.PI / 2], 0.2)
  stool(0.55, 0.95, [Math.PI, 0.3, 0], 0.5)
  // The hole bored through the wall beside it (east): a dark mouth in a ring of spiralled earth, rubble and a smashed crate below.
  const wx = (ROOMS.corridor.i1 + 1) * CELL - 0.25
  const hz = z - 1.3
  const hy = groundAt(wx, hz)
  out.push(P(torus(0.62, 0.22, 7, 18), '#5a4028', [wx, hy + 0.8, hz], [0, Math.PI / 2, 0], [1, 1, 0.6]))
  out.push(P(ell(0.62, 0.62, 0.08, 14, 6), '#120c08', [wx + 0.06, hy + 0.8, hz], [0, Math.PI / 2, 0]))
  for (let q = 0; q < 8; q++) {
    const a = q * 0.78
    out.push(P(ell(0.12, 0.08, 0.16, 6, 4), q % 2 ? '#6e5034' : '#4a3422', [wx - 0.12, hy + 0.8 + Math.sin(a) * 0.58, hz + Math.cos(a) * 0.58], [a, 0, 0.3]))
  }
  for (let q = 0; q < 6; q++) out.push(P(rock(0.14 + (q % 3) * 0.05, 300 + q, 6, 4), q % 2 ? '#6a6258' : '#5a4028', [wx - 0.35 - (q % 3) * 0.25, hy + 0.08, hz - 0.5 + q * 0.2]))
  // The crate under the rubble: split planks at angles.
  for (let q = 0; q < 4; q++) out.push(P(rbox(0.7, 0.05, 0.16, 0.3, 4, 2), q % 2 ? '#8a6238' : OAK2, [wx - 0.75, hy + 0.06 + q * 0.035, hz + 0.6 + q * 0.12], [0.1 * q, 0.4 + q * 0.5, 0.15 * (q % 2 ? 1 : -1)]))
  // Boot-prints, two by two, running north away from the table (the gang ran; nothing chased them that left a print).
  for (let q = 0; q < 9; q++) {
    const bx = x - 0.7 - q * 0.18 + (q % 2 ? 0.16 : -0.16)
    const bz = z - 0.9 - q * 0.62
    out.push(P(ell(0.07, 0.03, 0.14, 7, 3), '#3e3028', [bx, groundAt(bx, bz) + 0.004, bz], [0, -0.25, 0]))
  }
  const g = merge(out)
  for (const p of out) p.dispose()
  return g
}

/** The lantern's flame (glow), on the table. */
export const gameGlowGeo = (): BufferGeometry => {
  const { x, z } = UNDER_LAYOUT.game
  return merge([P(sph(0.07, 8, 6), '#ffd27a', [x - 0.12, groundAt(x, z) + 0.92, z + 0.32]), P(ell(0.04, 0.08, 0.04, 6, 5), '#fff2c0', [x - 0.12, groundAt(x, z) + 0.96, z + 0.32])])
}
