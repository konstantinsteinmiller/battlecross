import type { BufferGeometry } from 'three'
import type { DressKind } from '../sim/dressing'
import { board, dome, ell, merge, mixHex, paint, rbox, rcone, rcyl, rock, sph, spike, tone, torus, xform } from './kit'
import { crownFace, handPrint, sunStamp } from './marks'
import { sculptedPiece } from './sculpt/wildDraw'
import { townParts } from './sculpt/townParts'

/**
 * ─── Set pieces: what makes each place itself (roadmap #120) ─────────────────
 *
 * The goblins' straw beds, fires, banners and tents in the Hollows, the
 * windmills on the Oakhaven fields, the Sunken Temple's columns, the Deep
 * Mines' timbers, rails, carts and crates, the floes on the tundra's lake,
 * the citadel's pylons, the fortress's gate towers and colours, boulders in
 * the Crags' lava and shards adrift in the Rift (`sim/dressing.ts` lays them).
 *
 * Each is built at the origin on flat ground (y = 0), its length along +Z,
 * and turned and set down where it stands by the caller; every one is merged
 * into the level's static props (`levelProps.ts`), so they cost no draw
 * calls of their own. Neighbouring faces of one piece never lie in one plane
 * (a centimetre or more apart, house rule: never z-fighting).
 */

const P = (g: BufferGeometry, hex: string, p?: [number, number, number], r?: [number, number, number], s?: number | [number, number, number]): BufferGeometry =>
  xform(paint(g, hex), p, r, s ?? 1)

export interface PiecePalette {
  /** The place's own rock (boulders, a tower's stone), light and dark. */
  rock: string
  rock2: string
}

export interface PieceGeo { lit: BufferGeometry[]; glow: BufferGeometry[] }

/** Where the liquid's surface lies below the ground's height at a wet cell (`terrain.ts`'s WATER_Y). */
const WET = -0.17

const bed = (seed: number): PieceGeo => {
  // A goblin's bed: a frame of poles on stumps, a heap of straw, a ragged
  // fur thrown over it and a sack for a pillow.
  const lit: BufferGeometry[] = []
  for (const sx of [-1, 1]) {
    lit.push(P(rcyl(0.08, 2.5, 0.03, 7, 1), '#6a4a2c', [sx * 0.52, 0.2, 0], [Math.PI / 2, 0, 0]))
    for (const sz of [-1, 1]) lit.push(P(rcyl(0.1, 0.24, 0.03, 7, 1), '#5a3e26', [sx * 0.52, 0.1, sz * 1.08]))
  }
  lit.push(P(rbox(1.0, 0.24, 2.3, 0.5, 10, 6), '#d6b65c', [0, 0.34, 0.02]))
  lit.push(P(rbox(0.98, 0.1, 1.15, 0.45, 10, 4), seed % 2 ? '#7a5a3a' : '#5e4a3a', [0.03, 0.5, 0.48], [0, 0.06, 0.04]))
  lit.push(P(ell(0.3, 0.13, 0.22, 9, 6), '#c4ae84', [0, 0.52, -0.84]))
  // A few loose straws on the floor at its foot.
  for (let q = 0; q < 3; q++) lit.push(P(rcyl(0.015, 0.4, 0.005, 4, 1), '#e2c66a', [-0.3 + q * 0.3, 0.03, 1.32 + (q % 2) * 0.08], [Math.PI / 2, 0.4 * (q - 1), Math.PI / 2]))
  return { lit, glow: [] }
}

const club = (): PieceGeo => ({
  // A knobbly club lying on the ground.
  lit: [
    P(rcone(0.07, 0.15, 0.9, 0.04, 7), '#7a5230', [0, 0.11, 0], [0, 0, Math.PI / 2]),
    P(sph(0.13, 7, 5), '#6a4426', [0.42, 0.13, 0]),
    P(rcone(0.04, 0.005, 0.12, 0.01, 5), '#c8c0b0', [0.38, 0.22, 0.05]),
    P(rcone(0.04, 0.005, 0.12, 0.01, 5), '#c8c0b0', [0.46, 0.2, -0.08], [0.6, 0, 0])
  ],
  glow: []
})

const fire = (): PieceGeo => {
  // A camp fire: a ring of stones, logs leaned together, the flames, and a
  // spit over it with something roasting.
  const lit: BufferGeometry[] = []
  const glow: BufferGeometry[] = []
  for (let q = 0; q < 8; q++) {
    const a = (q / 8) * Math.PI * 2
    lit.push(P(rock(0.17, 40 + q, 7, 5), q % 2 ? '#6e6660' : '#58504c', [Math.cos(a) * 0.58, 0.08, Math.sin(a) * 0.58], [0, a, 0], [1, 0.7, 1]))
  }
  for (let q = 0; q < 3; q++) {
    const a = (q / 3) * Math.PI * 2 + 0.4
    lit.push(P(rcyl(0.07, 0.8, 0.03, 7, 1), '#4a3220', [Math.cos(a) * 0.18, 0.24, Math.sin(a) * 0.18], [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9]))
  }
  glow.push(P(rcone(0.3, 0.02, 0.85, 0.02, 8), '#ff7a1a', [0, 0.46, 0]))
  glow.push(P(rcone(0.17, 0.01, 0.55, 0.01, 7), '#ffd84a', [0.03, 0.36, 0.02]))
  glow.push(P(sph(0.08, 6, 5), '#ffb02a', [0.2, 0.08, -0.12]), P(sph(0.06, 6, 5), '#ff8a2a', [-0.18, 0.07, 0.16]))
  // The spit: a forked stick either side, a rod across, a joint on it.
  for (const sx of [-1, 1]) {
    lit.push(P(rcyl(0.035, 1.05, 0.01, 5, 1), '#6a4a2c', [sx * 0.78, 0.52, 0]))
    lit.push(P(rcyl(0.025, 0.22, 0.01, 5, 1), '#6a4a2c', [sx * 0.78 + sx * 0.06, 1.08, 0], [0, 0, sx * 0.5]))
  }
  lit.push(P(rcyl(0.025, 1.8, 0.01, 5, 1), '#8a6a44', [0, 1.0, 0], [0, 0, Math.PI / 2]))
  lit.push(P(ell(0.2, 0.14, 0.14, 8, 6), '#8a3a24', [0.05, 0.98, 0]))
  return { lit, glow }
}

const banner = (seed: number): PieceGeo => {
  // A goblin war banner: a crooked pole on a cairn, a ragged hide with the
  // tribe's daubed skull, horns lashed on top.
  const lit: BufferGeometry[] = []
  const hide = seed % 3 === 0 ? '#9a3a1e' : seed % 3 === 1 ? '#6a7a2a' : '#8a5a1e'
  // The cairn fills the banner's cell: the hero is stopped by stones he can see.
  for (let q = 0; q < 7; q++) {
    const a = (q / 7) * Math.PI * 2 + seed
    lit.push(P(rock(0.34, 60 + q + seed, 7, 5), q % 2 ? '#6a625c' : '#7a7068', [Math.cos(a) * 0.5, 0.14, Math.sin(a) * 0.5]))
  }
  lit.push(P(rock(0.3, 70 + seed, 7, 5), '#5e5650', [0, 0.2, 0]))
  lit.push(P(rcyl(0.06, 3.0, 0.02, 7, 1), '#5a3e26', [0, 1.5, 0], [0, 0, 0.03]))
  lit.push(P(rcyl(0.04, 1.2, 0.02, 6, 1), '#5a3e26', [0.02, 2.75, 0.06], [0, 0, Math.PI / 2]))
  lit.push(P(rbox(1.0, 1.3, 0.04, 0.3, 8, 6), hide, [0.02, 2.05, 0.09]))
  // The ragged hem: tongues of hide.
  for (let q = 0; q < 4; q++) lit.push(P(rcone(0.11, 0.01, 0.3, 0.01, 4), hide, [-0.36 + q * 0.24, 1.27, 0.09], [Math.PI, 0, 0], [1, 1, 0.3]))
  // The skull daubed on it (in front of the hide, never in its plane).
  lit.push(P(ell(0.2, 0.22, 0.05, 8, 6), '#ece4d0', [0.02, 2.15, 0.14]))
  lit.push(P(sph(0.05, 6, 4), '#2a1c18', [-0.06, 2.18, 0.18]), P(sph(0.05, 6, 4), '#2a1c18', [0.1, 2.18, 0.18]))
  // Horns on the top.
  for (const sx of [-1, 1]) lit.push(P(rcone(0.07, 0.01, 0.42, 0.01, 6), '#e8dcc0', [sx * 0.14, 3.12, 0], [0, 0, -sx * 0.7]))
  return { lit, glow: [] }
}

const tent = (seed: number): PieceGeo => {
  // A goblin's hide tent: a cone of patched hides on poles that stick out
  // of its top, the door flap thrown back.
  const lit: BufferGeometry[] = [P(rcone(1.64, 0.12, 2.1, 0.04, 16), seed % 2 ? '#8a6440' : '#7a5a3c', [0, 1.05, 0])]
  for (let q = 0; q < 3; q++) {
    const a = (q / 3) * Math.PI * 2
    lit.push(P(rcyl(0.04, 0.8, 0.01, 5, 1), '#5a3e26', [Math.cos(a) * 0.12, 2.3, Math.sin(a) * 0.12], [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]))
  }
  // Patches sewn on (proud of the hide by a few centimetres).
  lit.push(P(ell(0.3, 0.26, 0.06, 7, 5), '#a07a4a', [0.75, 0.95, 0.87], [0.2, 0.75, 0]))
  lit.push(P(ell(0.26, 0.22, 0.06, 7, 5), '#5e4630', [-0.91, 0.75, 0.67], [0.15, -0.95, 0]))
  // The dark doorway and its flap on the camera's side.
  lit.push(P(rcone(0.42, 0.05, 0.95, 0.02, 3), '#2a1e16', [0, 0.47, 1.28], [-0.25, Math.PI, 0], [1, 1, 0.35]))
  return { lit, glow: [] }
}

const mill = (): PieceGeo => {
  // A windmill: a whitewashed stone tower, a thatched cap, a door and two
  // windows, and four latticed sails turned to the road.
  const lit: BufferGeometry[] = []
  // Its cobbled yard covers the three cells it blocks, corner to corner.
  lit.push(P(rbox(4.3, 0.22, 4.3, 0.12, 6, 3), '#9a8e7a', [0, 0.11, 0]))
  lit.push(P(rcone(1.65, 1.2, 4.4, 0.08, 14), '#e2dccc', [0, 2.2, 0]))
  lit.push(P(rcyl(1.78, 0.36, 0.08, 14, 1), '#a89c88', [0, 0.18, 0]))
  lit.push(P(rcone(1.5, 0.08, 1.6, 0.05, 14), '#b4743a', [0, 5.2, 0]))
  lit.push(P(rcyl(1.42, 0.14, 0.04, 14, 1), '#8a5428', [0, 4.42, 0]))
  // The door and two windows, set into the tower's face toward the camera.
  lit.push(P(rbox(0.66, 1.15, 0.24, 0.3, 8, 6), '#5a3a22', [0, 0.78, 1.55], [-0.09, 0, 0]))
  lit.push(P(rbox(0.36, 0.44, 0.2, 0.3, 6, 4), '#3a2a20', [0.42, 2.7, 1.37], [-0.1, 0.3, 0]))
  lit.push(P(rbox(0.32, 0.4, 0.2, 0.3, 6, 4), '#3a2a20', [-0.5, 3.6, 1.26], [-0.1, -0.35, 0]))
  // The hub, and the sails in a cross in front of it.
  lit.push(P(rcyl(0.22, 0.7, 0.05, 9, 1), '#6a4a2c', [0, 4.55, 1.52], [Math.PI / 2, 0, 0]))
  lit.push(P(sph(0.2, 8, 6), '#7a5530', [0, 4.55, 1.9]))
  for (let q = 0; q < 4; q++) {
    const a = (q / 4) * Math.PI * 2 + 0.35
    const ax = Math.sin(a)
    const ay = Math.cos(a)
    // The spar, then the sail cloth a hand behind it, then its lattice bars in front.
    lit.push(P(rbox(0.13, 3.2, 0.1, 0.3, 4, 8), '#7a5530', [ax * 1.6, 4.55 + ay * 1.6, 1.78], [0, 0, -a]))
    lit.push(P(rbox(0.72, 2.5, 0.04, 0.2, 4, 6), '#f2ead6', [ax * 1.85 + ay * 0.42, 4.55 + ay * 1.85 - ax * 0.42, 1.7], [0, 0, -a]))
    for (const t of [0.35, 0.7, 1.05]) {
      const d = 0.75 + t * 1.55
      lit.push(P(rbox(0.8, 0.05, 0.04, 0.3, 4, 3), '#8a6a44', [ax * d + ay * 0.42, 4.55 + ay * d - ax * 0.42, 1.76], [0, 0, -a]))
    }
  }
  return { lit, glow: [] }
}

const scarecrow = (): PieceGeo => ({
  lit: [
    P(rcyl(0.05, 1.9, 0.02, 6, 1), '#6a4a2c', [0, 0.95, 0]),
    P(rcyl(0.04, 1.3, 0.02, 6, 1), '#6a4a2c', [0, 1.45, 0], [0, 0, Math.PI / 2]),
    P(rbox(0.5, 0.62, 0.3, 0.6, 8, 6), '#4a6a8a', [0, 1.3, 0.02]),
    P(sph(0.2, 8, 6), '#d8c08a', [0, 1.85, 0]),
    P(rcone(0.3, 0.12, 0.08, 0.02, 10), '#5a4a30', [0, 2.0, 0]),
    P(rcone(0.13, 0.08, 0.2, 0.02, 10), '#5a4a30', [0, 2.13, 0]),
    P(rcone(0.07, 0.01, 0.26, 0.01, 5), '#e8c860', [0.66, 1.42, 0], [0, 0, -1.4]),
    P(rcone(0.07, 0.01, 0.26, 0.01, 5), '#e8c860', [-0.66, 1.42, 0], [0, 0, 1.4]),
    // Fallen straw heaped round its post: the cell it blocks is all drawn.
    ...[0, 1, 2, 3, 4].map(q => P(rock(0.42, 90 + q, 7, 5), q % 2 ? '#c8a850' : '#b89440', [Math.cos(q * 1.257 + 0.4) * 0.42, 0.1, Math.sin(q * 1.257 + 0.4) * 0.42], [0, 0, 0], [1, 0.45, 1]))
  ],
  glow: []
})

const MARBLE = '#d6dccc'
const MARBLE2 = '#b8c4b4'

const column = (broken: boolean, seed: number): PieceGeo => {
  // A temple column: a square plinth, a fluted shaft (a ring of shallow
  // ridges), a capital; or its stump with a fallen drum beside it.
  const lit: BufferGeometry[] = [P(rbox(1.15, 0.3, 1.15, 0.3, 8, 4), MARBLE2, [0, 0.15, 0])]
  const hgt = broken ? 1.0 + (seed % 3) * 0.25 : 3.1
  lit.push(P(rcyl(0.42, hgt, 0.04, 14, 1), MARBLE, [0, 0.3 + hgt / 2, 0]))
  for (let q = 0; q < 8; q++) {
    const a = (q / 8) * Math.PI * 2
    lit.push(P(rbox(0.07, hgt - 0.2, 0.07, 0.6, 4, 4), MARBLE2, [Math.cos(a) * 0.43, 0.3 + hgt / 2, Math.sin(a) * 0.43]))
  }
  if (broken) {
    // The break: a jagged top, and a piece of the drum that fell, on the
    // ground along the plinth (it lay through the stump and the plinth once).
    lit.push(P(rock(0.36, seed + 5, 8, 5), MARBLE, [0.04, 0.3 + hgt, 0], [0, 0, 0], [1, 0.45, 1]))
    lit.push(P(rcyl(0.22, 0.6, 0.04, 12, 1), MARBLE, [0.8, 0.22, 0.3], [Math.PI / 2, 0, 0]))
  } else {
    lit.push(P(rcyl(0.55, 0.16, 0.04, 14, 1), MARBLE2, [0, 0.3 + hgt + 0.08, 0]))
    lit.push(P(rbox(1.2, 0.24, 1.2, 0.3, 8, 4), MARBLE, [0, 0.3 + hgt + 0.28, 0]))
  }
  return { lit, glow: [] }
}

const rubble = (seed: number): PieceGeo => ({
  // A fallen drum and two cut blocks.
  lit: [
    P(rcyl(0.42, 0.62, 0.05, 12, 1), MARBLE, [0, 0.42, 0], [Math.PI / 2, 0.4 + seed, 0]),
    P(rbox(0.6, 0.42, 0.5, 0.3, 6, 4), MARBLE2, [0.42, 0.21, -0.38], [0, 0.5, 0]),
    P(rbox(0.42, 0.3, 0.38, 0.3, 6, 4), MARBLE, [-0.45, 0.15, 0.42], [0, -0.3, 0.12]),
    // Chips lying round them: the cell the rubble blocks is all drawn.
    P(rock(0.32, 41 + seed, 7, 5), MARBLE2, [-0.48, 0.12, -0.46]),
    P(rock(0.3, 43 + seed, 7, 5), MARBLE, [0.5, 0.11, 0.48])
  ],
  glow: []
})

const boulder = (pal: PiecePalette, seed: number): PieceGeo => ({
  lit: [P(rock(0.68, seed % 17 + 3, 10, 7), pal.rock, [0, 0.45, 0], [0, 0, 0], [1, 0.82, 1]), P(rock(0.36, seed % 11 + 21, 8, 6), pal.rock2, [0.5, 0.2, 0.3])],
  glow: []
})

const lavaRock = (seed: number): PieceGeo => ({
  // A black boulder standing in the lava, a crack glowing in it.
  lit: [P(rock(0.7, seed % 13 + 2, 10, 7), '#2a2024', [0, WET + 0.2, 0], [0, 0, 0], [1, 0.9, 1])],
  glow: [
    P(rbox(0.06, 0.5, 0.06, 0.6, 4, 4), '#ff8a2a', [0.2, WET + 0.45, 0.55], [0.3, 0, 0.4]),
    P(sph(0.09, 6, 5), '#ffb02a', [-0.35, WET + 0.1, 0.45])
  ]
})

const log = (seed: number): PieceGeo => {
  // A trunk fallen across the glade: bark, the cut ends pale, moss on top,
  // a broken branch stub.
  const lit: BufferGeometry[] = [P(rcyl(0.36, 4.0, 0.08, 10, 2), '#5a4430', [0, 0.36, 0], [Math.PI / 2, 0, 0])]
  for (const sz of [-1, 1]) lit.push(P(rcyl(0.3, 0.04, 0.01, 10, 1), '#c8a878', [0, 0.36, sz * 2.02], [Math.PI / 2, 0, 0]))
  lit.push(P(ell(0.3, 0.1, 0.8, 8, 5), '#5f9a3a', [0.05, 0.69, -0.6]), P(ell(0.24, 0.09, 0.5, 8, 5), '#4f8a34', [-0.06, 0.68, 0.9]))
  lit.push(P(rcone(0.1, 0.04, 0.6, 0.02, 6), '#5a4430', [0.36, 0.62, 0.3 + (seed % 3) * 0.2], [0, 0, -0.9]))
  return { lit, glow: [] }
}

const oldTree = (seed: number): PieceGeo => {
  // A giant of the old wood: a massive trunk on flared roots, a crown high
  // above (the fights under it stay in view), moss hanging.
  const lit: BufferGeometry[] = [P(rcone(0.95, 0.6, 3.6, 0.1, 12), '#5a4632', [0, 1.8, 0])]
  for (let q = 0; q < 5; q++) {
    const a = (q / 5) * Math.PI * 2 + seed
    lit.push(P(rcone(0.42, 0.08, 1.5, 0.04, 7), '#4e3c2a', [Math.cos(a) * 0.95, 0.3, Math.sin(a) * 0.95], [Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2]))
  }
  lit.push(P(sph(1.75, 12, 8), '#2f7a40', [0, 4.6, 0]))
  lit.push(P(sph(1.25, 10, 7), '#3f8f48', [1.1, 5.1, 0.4]))
  lit.push(P(sph(1.15, 10, 7), '#3a8444', [-1.05, 4.9, -0.3]))
  lit.push(P(sph(0.95, 9, 6), '#4fa052', [0.1, 5.75, -0.5]))
  for (let q = 0; q < 3; q++) lit.push(P(rcone(0.1, 0.02, 0.9, 0.01, 5), '#7aa05a', [-0.8 + q * 0.8, 3.3, 1.2], [Math.PI, 0, 0]))
  return { lit, glow: [] }
}

const timber = (): PieceGeo => ({
  // A mine's frame across a drift: two props against its walls (at the rock's
  // face, three cells apart: not out on the drift's floor), a cap over them,
  // a lantern hung from it.
  lit: [
    P(rbox(0.26, 2.7, 0.26, 0.3, 6, 6), '#6a4a2c', [-2.2, 1.35, 0]),
    P(rbox(0.26, 2.7, 0.26, 0.3, 6, 6), '#6a4a2c', [2.2, 1.35, 0]),
    P(rbox(4.9, 0.3, 0.3, 0.3, 10, 4), '#7a5634', [0, 2.82, 0]),
    P(rcyl(0.012, 0.3, 0.004, 4, 1), '#2a2a2a', [0.6, 2.5, 0]),
    P(rcone(0.1, 0.06, 0.08, 0.02, 6), '#3a3430', [0.6, 2.33, 0])
  ],
  glow: [P(sph(0.09, 7, 5), '#ffd27a', [0.6, 2.22, 0])]
})

const rail = (): PieceGeo => ({
  // A cell's length of track: two sleepers, two rails on them.
  lit: [
    P(rbox(1.05, 0.08, 0.24, 0.3, 6, 3), '#5a4430', [0, 0.04, -0.36]),
    P(rbox(1.05, 0.08, 0.24, 0.3, 6, 3), '#5a4430', [0, 0.04, 0.38]),
    P(rbox(0.07, 0.07, 1.48, 0.4, 4, 3), '#8a8c92', [-0.36, 0.115, 0]),
    P(rbox(0.07, 0.07, 1.48, 0.4, 4, 3), '#8a8c92', [0.36, 0.115, 0])
  ],
  glow: []
})

const cart = (seed: number): PieceGeo => {
  // An ore cart on its wheels, heaped with ore that glints.
  const lit: BufferGeometry[] = [P(rbox(0.95, 0.55, 1.25, 0.3, 8, 6), '#5a5660', [0, 0.62, 0])]
  lit.push(P(rbox(1.02, 0.1, 1.32, 0.3, 8, 3), '#3e3a44', [0, 0.92, 0]))
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) lit.push(P(rcyl(0.2, 0.08, 0.02, 10, 1), '#2e2c32', [sx * 0.52, 0.22, sz * 0.42], [0, 0, Math.PI / 2]))
  for (let q = 0; q < 4; q++) lit.push(P(rock(0.2, seed + q, 7, 5), '#6e6878', [-0.25 + (q % 2) * 0.45, 1.02, -0.3 + Math.floor(q / 2) * 0.55]))
  return { lit, glow: [P(rcone(0.07, 0.01, 0.3, 0.01, 5), '#5fd8ff', [0.12, 1.12, 0.05], [0, 0, 0.3])] }
}

const crates = (seed: number): PieceGeo => ({
  lit: [
    P(rbox(0.82, 0.74, 0.8, 0.3, 6, 6), '#8a6238', [-0.12, 0.37, -0.1], [0, 0.2, 0]),
    P(rbox(0.6, 0.56, 0.58, 0.3, 6, 6), '#a07444', [-0.06, 1.02, -0.05], [0, -0.3 + seed * 0.1, 0]),
    P(rcyl(0.3, 0.8, 0.06, 10, 2), '#6a4428', [0.48, 0.4, 0.4]),
    P(torus(0.3, 0.03, 4, 12), '#3a3a3a', [0.48, 0.62, 0.4], [Math.PI / 2, 0, 0]),
    // A sack and a small crate in the corners the stack leaves: the cell is all drawn.
    P(ell(0.36, 0.3, 0.34, 8, 6), '#b89a6a', [-0.46, 0.28, 0.46]),
    P(rbox(0.56, 0.5, 0.56, 0.3, 6, 6), '#7a5430', [0.46, 0.25, -0.46], [0, 0.5, 0])
  ],
  glow: []
})

const floe = (seed: number): PieceGeo => ({
  // A floe of ice afloat on the lake, its top a hand above the water.
  lit: [P(rcyl(0.7 + (seed % 3) * 0.12, 0.16, 0.05, 6, 1), '#f2faff', [0, WET + 0.04, 0], [0, seed, 0], [1, 1, 0.75])],
  glow: []
})

const pylon = (pal: PiecePalette): PieceGeo => ({
  // A pylon of the citadel: a tapering four-sided stone, runes glowing down
  // its faces, a crystal burning on its tip.
  lit: [
    P(rbox(1.0, 0.36, 1.0, 0.3, 8, 4), pal.rock2, [0, 0.18, 0]),
    P(rcone(0.52, 0.22, 3.2, 0.03, 4), pal.rock, [0, 1.96, 0], [0, Math.PI / 4, 0])
  ],
  glow: [
    P(rcone(0.2, 0.01, 0.8, 0.01, 6), '#c07aff', [0, 3.95, 0]),
    P(rbox(0.06, 1.6, 0.04, 0.5, 4, 6), '#b06aff', [0, 1.9, 0.43], [-0.05, 0, 0]),
    P(rbox(0.06, 1.6, 0.04, 0.5, 4, 6), '#b06aff', [0.43, 1.9, 0], [0, Math.PI / 2, 0.05])
  ]
})

const gateTower = (pal: PiecePalette): PieceGeo => {
  // A round gate tower standing in the wall: its stone, a band of darker
  // courses, merlons round the top, a lit arrow slit.
  const lit: BufferGeometry[] = [P(rcyl(1.35, 4.6, 0.08, 14, 1), pal.rock, [0, 2.3, 0])]
  lit.push(P(rcyl(1.5, 0.44, 0.06, 14, 1), pal.rock2, [0, 4.46, 0]))
  for (let q = 0; q < 8; q++) {
    const a = (q / 8) * Math.PI * 2
    lit.push(P(rbox(0.5, 0.5, 0.4, 0.3, 6, 4), pal.rock, [Math.cos(a) * 1.3, 4.86, Math.sin(a) * 1.3], [0, -a, 0]))
  }
  return { lit, glow: [P(rbox(0.12, 0.6, 0.1, 0.4, 4, 4), '#ffb04a', [0, 2.9, 1.33])] }
}

const warBanner = (seed: number): PieceGeo => ({
  // The fortress's colours: a black pole, a long crimson banner with its
  // brazen sigil, a spike on top.
  lit: [
    // A stepped plinth that fills its cell.
    P(rbox(1.4, 0.22, 1.4, 0.2, 6, 4), '#2a2026', [0, 0.11, 0]),
    P(rbox(0.6, 0.36, 0.6, 0.3, 6, 4), '#36292f', [0, 0.18, 0]),
    P(rcyl(0.06, 3.4, 0.02, 7, 1), '#1e161c', [0, 1.85, 0]),
    P(rcyl(0.04, 1.1, 0.02, 6, 1), '#1e161c', [0, 3.3, 0.06], [0, 0, Math.PI / 2]),
    P(rbox(0.9, 2.0, 0.04, 0.3, 8, 6), seed % 2 ? '#7a1420' : '#5a0e1a', [0, 2.25, 0.1]),
    P(rcone(0.45, 0.01, 0.42, 0.01, 3), seed % 2 ? '#7a1420' : '#5a0e1a', [0, 1.05, 0.1], [Math.PI, 0, 0], [1, 1, 0.1]),
    P(rcone(0.05, 0.005, 0.4, 0.01, 6), '#3a3036', [0, 3.75, 0])
  ],
  glow: [P(ell(0.2, 0.2, 0.03, 8, 6), '#ffb04a', [0, 2.45, 0.15])]
})

const shard = (pal: PiecePalette, seed: number): PieceGeo => ({
  // A shard of the broken land adrift over the void, crystals on it, a
  // spike of rock hanging under it.
  lit: [
    P(rock(0.7, seed % 19 + 4, 9, 6), pal.rock, [0, 1.6, 0], [0, seed, 0], [1, 0.55, 1]),
    P(rcone(0.5, 0.02, 1.2, 0.02, 7), pal.rock2, [0, 0.95, 0], [Math.PI, 0, 0])
  ],
  glow: [
    P(rcone(0.12, 0.01, 0.6, 0.01, 6), '#e06aff', [0.15, 2.05, 0.1], [0, 0, 0.2]),
    P(rcone(0.09, 0.01, 0.4, 0.01, 6), '#f0a8ff', [-0.2, 1.95, -0.1], [0.3, 0, -0.4])
  ]
})

const ruin = (seed: number): PieceGeo => {
  // A burnt ruin of the Breaking (an invaded zone): a stub of wall broken to
  // two heights, black with soot, a charred beam leant against it, a block
  // fallen behind, and embers still glowing at its foot. The two courses stand
  // two centimetres apart and the faces of the lower one sit back: nothing
  // pokes through, no face shares another's plane.
  const tall = 0.95 + (seed % 3) * 0.15
  const lit: BufferGeometry[] = [
    P(rbox(0.7, tall, 0.42, 0.25, 8, 6), seed % 2 ? '#4a3e3c' : '#433836', [-0.3, tall / 2, 0]),
    P(rbox(0.56, 0.62, 0.38, 0.3, 8, 6), '#3a302e', [0.37, 0.31, 0.01]),
    P(rcyl(0.07, 1.25, 0.02, 7, 1), '#241a16', [-0.12, 0.56, 0.38], [0, 0, 0.62]),
    P(rbox(0.42, 0.3, 0.34, 0.3, 6, 4), '#55463f', [0.42, 0.15, -0.52], [0, 0.4 + (seed % 5) * 0.1, 0]),
    P(rock(0.2, 51 + seed, 7, 5), '#2a201e', [-0.46, 0.05, -0.48], [0, 0, 0], [1, 0.45, 1]),
    // A charred chip in the open corner: the cell the ruin blocks is all drawn.
    P(rock(0.22, 57 + seed, 7, 5), '#3a2e2a', [0.55, 0.1, 0.56], [0, 0, 0], [1, 0.6, 1])
  ]
  const glow: BufferGeometry[] = [
    P(rcone(0.13, 0.01, 0.38, 0.01, 7), '#ff7a1a', [-0.46, 0.35, -0.48]),
    P(sph(0.06, 6, 5), '#ffb02a', [-0.05, 0.05, 0.52])
  ]
  return { lit, glow }
}

/**
 * The height a wagon stands at: the highest ground under any of its wheels and its middle (the ground is not flat, and a wagon set on the
 * height of its middle sinks its wheels into the rise beside it), turned by `a` and stretched by `len` along its length.
 */
export const wagonBase = (x: number, z: number, a: number, ground: (x: number, z: number) => number, len = 1): number => {
  const s = Math.sin(a)
  const c = Math.cos(a)
  let y = ground(x, z)
  for (const [wx, wz] of [[-1.32, 1.25], [1.32, 1.25], [-1.32, -1.25], [1.32, -1.25], [0.45, -1.6]] as const) {
    const lz = wz * len
    y = Math.max(y, ground(x + wx * c + lz * s, z - wx * s + lz * c))
  }
  // A hand's breadth more: the rims rest on the ground, not in it.
  return y + 0.05
}

const wagon = (seed: number): PieceGeo => {
  // The teachers' caravan, broken down in the bandits' camp (#156): a heavy
  // bed on three wheels, the fourth fallen flat beside it and a stone propping
  // that corner, the canvas torn back off its front hoop, a crate and a barrel
  // still aboard, the shaft snapped and lying in front, a sack spilled behind.
  // The bed covers the six cells it blocks (from above, to the cover's play).
  const lit: BufferGeometry[] = [P(rbox(2.5, 0.42, 4.1, 0.15, 10, 6), '#7a5634', [0, 0.62, 0])]
  // A board along each side and across the front on its posts, as a wagon keeps its load in (owner, 2026-12-14: it was a bare
  // slab). The back is open: the canvas hangs over it. Each board's foot is in the bed, its faces clear of the bed's own.
  for (const s of [-1, 1]) {
    lit.push(P(board(0.09, 0.4, 4.0), '#6a4a2c', [s * 1.23, 0.98, 0]))
    for (const z of [-1.85, 0, 1.85]) lit.push(P(board(0.12, 0.5, 0.12), '#5a3e26', [s * 1.315, 0.98, z]))
  }
  lit.push(P(board(2.4, 0.4, 0.09), '#6a4a2c', [0, 0.98, 2.02]))
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1]] as const) {
    lit.push(P(rcyl(0.46, 0.12, 0.03, 14, 1), '#5a3e26', [sx * 1.32, 0.46, sz * 1.25], [0, 0, Math.PI / 2]))
    lit.push(P(sph(0.1, 7, 5), '#3a2a1a', [sx * 1.41, 0.46, sz * 1.25]))
  }
  lit.push(P(rcyl(0.46, 0.12, 0.03, 14, 1), '#5a3e26', [0.45, 0.07, -1.6]))
  lit.push(P(rock(0.3, 30 + (seed % 7), 7, 5), '#6e6660', [1.05, 0.2, -1.3]))
  // The canvas over the back half, and the bare hoop at the front.
  lit.push(P(ell(1.12, 0.9, 1.45, 12, 8), seed % 2 ? '#d8ccae' : '#cfc2a0', [0, 0.84, -0.55]))
  lit.push(P(torus(1.05, 0.045, 5, 14), '#6a4a2c', [0, 0.84, 0.95]))
  lit.push(P(rbox(0.7, 0.62, 0.66, 0.3, 6, 6), '#a07444', [-0.45, 1.1, 1.3], [0, 0.3, 0]))
  lit.push(P(rcyl(0.28, 0.7, 0.06, 10, 2), '#6a4428', [0.5, 1.15, 1.35]))
  lit.push(P(rcyl(0.06, 1.3, 0.02, 6, 1), '#6a4a2c', [0.25, 0.08, 1.75], [Math.PI / 2, 0, 0.35]))
  lit.push(P(ell(0.34, 0.26, 0.3, 8, 6), '#b89a6a', [-0.85, 0.22, -1.98]))
  return { lit, glow: [] }
}

/**
 * An arrow stuck in something: its head sunk into the surface at `s`, the shaft and its fletching standing out the way it flew in
 * from (`d`: the way it was flying, into the surface). The shaft runs through the surface, never along it (no face in another's plane).
 */
const arrow = (s: readonly [number, number, number], d: readonly [number, number, number], fletch: string): BufferGeometry[] => {
  const n = Math.hypot(d[0], d[1], d[2]) || 1
  // The way back out: the shaft's own axis (local +Y), as a turn about X, then about Z.
  const u = [-d[0] / n, -d[1] / n, -d[2] / n] as const
  const r: [number, number, number] = [Math.atan2(u[2], u[1]), 0, Math.asin(-u[0])]
  const LEN = 0.62
  // Shallow: a wagon's board is a hand thick, and the head must not come out the far side.
  const SUNK = 0.05
  const at = (k: number): [number, number, number] => [s[0] + u[0] * k, s[1] + u[1] * k, s[2] + u[2] * k]
  return [
    P(rcyl(0.017, LEN, 0.005, 5, 1), '#8a6a44', at(LEN / 2 - SUNK), r),
    // Two vanes across each other at the tail, and the nock.
    P(rbox(0.11, 0.15, 0.012, 0.2, 3, 3), fletch, at(LEN - SUNK - 0.1), r),
    P(rbox(0.014, 0.15, 0.1, 0.2, 3, 3), fletch, at(LEN - SUNK - 0.1), r),
    P(rcyl(0.022, 0.03, 0.005, 5, 1), '#3a2a1a', at(LEN - SUNK + 0.005), r)
  ]
}

/** Arrows (surface point, flight) in the broken-down wagon: its side and front boards, its canvas, one in the ground beside it. */
const WAGON_ARROWS: ReadonlyArray<readonly [readonly [number, number, number], readonly [number, number, number]]> = [
  [[1.27, 1.02, 0.65], [-1, -0.35, 0.3]],
  [[1.27, 0.94, 1.45], [-1, -0.2, -0.25]],
  [[0.62, 1.56, -0.2], [-0.6, -0.75, 0.25]],
  [[-0.67, 1.5, -0.95], [0.55, -0.75, 0.35]],
  [[0.1, 1.68, -0.75], [0.15, -1, 0.35]],
  [[0.55, 1.05, 2.06], [-0.2, -0.3, -1]],
  [[-1.85, 0, 0.4], [0.35, -1, -0.2]]
]

/** Arrows in the crate stack: the big crate's face, the top crate's lid, the barrel's side. */
const CRATE_ARROWS: ReadonlyArray<readonly [readonly [number, number, number], readonly [number, number, number]]> = [
  [[0.01, 0.57, 0.28], [-0.4, -0.35, -0.85]],
  [[-0.14, 0.42, 0.28], [0.3, -0.25, -1]],
  [[-0.08, 1.3, -0.02], [0.3, -1, -0.25]],
  [[0.66, 0.55, 0.64], [-0.6, -0.3, -0.8]]
]

/** A piece with arrows of a fight in it (the intro film's supply wagon and crates). */
const shot = (g: PieceGeo, arrows: typeof WAGON_ARROWS): PieceGeo => {
  arrows.forEach(([s, d], q) => g.lit.push(...arrow(s, d, q % 2 ? '#c8402a' : '#ece4d0')))
  return g
}

/**
 * The first level's river boat (owner, 2026-12-15), its origin on the water's surface: a small rowing boat, its hull a bowl under the
 * water line with its deck at the brim, a gunwale round the brim, two seats across and a crate and a sack aboard.
 */
const BOAT_W = 0.55
const BOAT_L = 1.15
const BOAT_DECK = 0.14
const rowBoat = (): PieceGeo => {
  const lit: BufferGeometry[] = [
    // The hull: a half-ellipsoid turned brim up (the dome's own fan is the deck).
    P(dome(1, Math.PI / 2, 16, 5), '#8a5a30', [0, BOAT_DECK, 0], [Math.PI, 0, 0], [BOAT_W, 0.34, BOAT_L]),
    // The gunwale, sitting on the brim.
    P(torus(1, 0.05, 5, 28), '#5a3a1e', [0, BOAT_DECK + 0.05, 0], [Math.PI / 2, 0, 0], [BOAT_W - 0.03, BOAT_L - 0.03, 1])
  ]
  // Two seats across it, standing on the deck.
  for (const z of [-0.42, 0.3]) {
    const half = BOAT_W * Math.sqrt(1 - (z / BOAT_L) ** 2) - 0.1
    lit.push(P(board(half * 2, 0.05, 0.16), '#6e4526', [0, BOAT_DECK + 0.025, z]))
  }
  // The cargo: a crate and a sack between the seats.
  lit.push(P(rbox(0.32, 0.28, 0.32, 0.3, 6, 6), '#a07444', [0.05, BOAT_DECK + 0.14, -0.07], [0, 0.4, 0]))
  lit.push(P(ell(0.16, 0.13, 0.15, 8, 6), '#c8ac7a', [-0.02, BOAT_DECK + 0.13, 0.66]))
  return { lit, glow: [] }
}

/** The boat broken on the bridge: its planks and a rib afloat, a barrel on its side, spread over the water (origin on the surface). */
const boatWreck = (seed: number): PieceGeo => {
  const lit: BufferGeometry[] = []
  const planks: Array<[number, number, number, number]> = [[-0.6, -0.5, 0.3, 1.2], [0.45, -0.7, -0.5, 1.0], [0.9, 0.35, 1.1, 1.3], [-0.2, 0.75, -0.2, 0.9], [-1.0, 0.4, 0.8, 0.8]]
  planks.forEach(([x, z, a, len], k) => lit.push(P(board(0.18, 0.06, len), k % 2 ? '#8a5a30' : '#6e4526', [x, 0.01, z], [0.05 * (k - 2), a + seed * 0.1, 0])))
  // A rib of the hull, half under.
  lit.push(P(torus(0.42, 0.04, 5, 12, Math.PI * 0.8), '#5a3a1e', [0.2, -0.05, 0.05], [0, 0.6, 0]))
  // The barrel, rolled on its side.
  lit.push(P(rcyl(0.2, 0.5, 0.05, 10, 2), '#7a5430', [-0.35, 0.06, -1.1], [0, 0.8, Math.PI / 2]))
  return { lit, glow: [] }
}

/** What washed up off the boat, on the bank: a broken crate, a sack, a red potion and a spill of coins (origin on the ground). */
const wreckSupplies = (): PieceGeo => {
  const lit: BufferGeometry[] = [
    // The crate, staved in: its box and its lid lying against it.
    P(rbox(0.46, 0.36, 0.46, 0.3, 6, 6), '#8a6238', [-0.25, 0.18, -0.12], [0, 0.3, 0]),
    P(board(0.5, 0.05, 0.4), '#a07444', [-0.52, 0.2, 0.28], [0.9, 0.3, 0]),
    // The sack.
    P(ell(0.24, 0.2, 0.22, 8, 6), '#c8ac7a', [0.34, 0.2, -0.22]),
    // The potion: a round red flask, its neck and its cork.
    P(sph(0.13, 10, 8), '#e0303a', [0.3, 0.13, 0.3]),
    P(rcyl(0.045, 0.1, 0.01, 8, 1), '#f0c8c8', [0.3, 0.3, 0.3]),
    P(rcyl(0.05, 0.05, 0.01, 8, 1), '#8a5a30', [0.3, 0.375, 0.3])
  ]
  // Coins spilled in front.
  for (const [x, z] of [[-0.05, 0.42], [0.1, 0.55], [-0.2, 0.6], [0.02, 0.7]] as const) lit.push(P(rcyl(0.11, 0.03, 0.01, 12, 1), '#ffd84a', [x, 0.015, z]))
  return { lit, glow: [] }
}

const campTent = (seed: number): PieceGeo => {
  // The recruit's tent (owner, 2026-12-15): two canvas sides leaned together over a ridge pole (a triangle seen end on), the back shut
  // by a gable, the door open with its flaps tied back and his bedroll inside; a pole at each end, guy ropes to pegs.
  // Its door is at +Z. The sides stop just short of the ridge, under its pole; nothing passes through anything.
  const lit: BufferGeometry[] = []
  const canvas = seed % 2 ? '#c9b48a' : '#bfa97e'
  const W = 1.05
  const H = 1.35
  const tilt = Math.atan2(W, H)
  const side = Math.hypot(W, H) - 0.1
  for (const s of [-1, 1]) lit.push(P(board(0.05, side, 2.3), canvas, [s * (W / 2 + 0.02), H / 2 - 0.02, 0], [0, 0, s * tilt]))
  // The back gable (a flattened three-sided cone, its point up, inside the sides) and the dark doorway in front.
  // (Turned first, flattened after: flattened along a turned axis it would come out half a metre deep.)
  const gable = (r: number, h: number): BufferGeometry => xform(rcone(r, 0.03, h, 0.02, 3), [0, 0, 0], [0, Math.PI / 6, 0])
  lit.push(P(gable(0.95, 1.15), mixHex(canvas, '#5a4630', 0.25), [0, 0.575, -1.1], [0, 0, 0], [1, 1, 0.08]))
  lit.push(P(gable(0.62, 1.02), '#2a1e16', [0, 0.5, 1.16], [0, 0, 0], [1, 1, 0.08]))
  // The flaps, tied back against the sides.
  for (const s of [-1, 1]) lit.push(P(rbox(0.5, 0.95, 0.04, 0.2, 4, 4), mixHex(canvas, '#ffffff', 0.12), [s * 0.62, 0.48, 1.36], [0, s * 0.5, s * 0.55]))
  // The ridge pole out past both ends, an upright at each end.
  lit.push(P(rcyl(0.06, 2.7, 0.015, 7, 1), '#6a4a2c', [0, H + 0.01, 0], [Math.PI / 2, 0, 0]))
  // (Their tops end in the pole's middle, centimetres from its faces: a top level with its upper facet would fight it.)
  for (const z of [-1.22, 1.22]) lit.push(P(rcyl(0.035, H, 0.01, 6, 1), '#5a3e26', [0, H / 2, z]))
  // Guy ropes from the ridge's ends to a peg each.
  for (const s of [-1, 1]) {
    const dz = 0.55
    const len = Math.hypot(dz, H)
    lit.push(P(rcyl(0.012, len, 0.004, 4, 1), '#d8ccae', [0, H / 2, s * (1.35 + dz / 2)], [s * Math.atan2(dz, H), 0, 0]))
    lit.push(P(rcyl(0.03, 0.22, 0.01, 5, 1), '#5a3e26', [0, 0.06, s * (1.35 + dz)], [s * 0.3, 0, 0]))
  }
  // His bedroll, half out of the door: a blanket over a pad, a rolled pillow.
  // (Beside the uprights, not on them; the blanket two centimetres over the pad, the pillow on the blanket.)
  lit.push(P(rbox(0.7, 0.12, 1.0, 0.4, 6, 4), '#7a3a2e', [0.42, 0.14, 0.5]))
  lit.push(P(rbox(0.74, 0.06, 1.06, 0.4, 6, 3), '#5e5244', [0.42, 0.03, 0.48]))
  lit.push(P(rcyl(0.12, 0.62, 0.04, 8, 1), '#d8ccae', [0.42, 0.33, 0.12], [0, 0, Math.PI / 2]))
  return { lit, glow: [] }
}

const wheel = (seed: number): PieceGeo => {
  // A cartwheel that came off the caravan (#177): the rim and its spokes lean
  // half sunk in the ground, a snapped spoke stub standing up beside it. The
  // spokes are each a centimetre thicker than the one before, so no two share a face.
  const tilt = 1.05 + (seed % 3) * 0.08
  const c: [number, number, number] = [0, 0.2, 0]
  const lit: BufferGeometry[] = [P(torus(0.42, 0.06, 5, 13), '#5a3e26', c, [tilt, 0, 0])]
  for (let k = 0; k < 4; k++) {
    const t = 0.05 + k * 0.02
    lit.push(P(rbox(0.8, t, t, 0.4, 4, 4), '#7a5634', c, [tilt, 0, (k * Math.PI) / 4]))
  }
  lit.push(P(rcyl(0.1, 0.16, 0.03, 10, 1), '#3a2a1a', c, [tilt + Math.PI / 2, 0, 0]))
  lit.push(P(rcone(0.05, 0.012, 0.5, 0.01, 6), '#7a5634', [0.5, 0.22, 0.3], [0.2, 0, -0.25]))
  return { lit, glow: [] }
}

const wheelHeap = (seed: number): PieceGeo => {
  // Two broken wheels on a snapped axle, in the way of a cart that did not get far: one leans on the other, its spokes gone but for a
  // few; a plank of the bed under them. Every spoke and every piece a centimetre off the one before, so no two share a face.
  const tilt = 0.5 + (seed % 3) * 0.1
  const lit: BufferGeometry[] = [P(rbox(1.0, 0.1, 0.34, 0.3, 6, 4), '#6a4a2c', [0, 0.05, 0.05], [0, 0.35 + (seed % 4) * 0.15, 0])]
  lit.push(P(torus(0.46, 0.07, 5, 13), '#5a3e26', [-0.12, 0.5, -0.05], [Math.PI / 2 - tilt, 0.3, 0]))
  for (let k = 0; k < 3; k++) {
    const t = 0.05 + k * 0.012
    lit.push(P(rbox(0.86, t, t, 0.4, 4, 4), '#7a5634', [-0.12, 0.5, -0.05], [Math.PI / 2 - tilt, 0.3, (k * Math.PI) / 3 + 0.2]))
  }
  lit.push(P(rcyl(0.11, 0.18, 0.03, 10, 1), '#3a2a1a', [-0.12, 0.5, -0.05], [-tilt, 0.3, 0]))
  lit.push(P(torus(0.4, 0.062, 5, 13), '#4e361f', [0.28, 0.3, 0.3], [1.35, -0.4, 0]))
  lit.push(P(rcyl(0.06, 1.1, 0.02, 8, 1), '#6a4428', [0.1, 0.18, -0.3], [0.12, 0, Math.PI / 2 - 0.2]))
  lit.push(P(rcone(0.05, 0.012, 0.5, 0.01, 6), '#7a5634', [0.55, 0.22, -0.2], [0.2, 0, -0.3]))
  return { lit, glow: [] }
}

const spikes = (seed: number): PieceGeo => {
  // Splintered spokes and a snapped plank, stuck in the ground at all angles (#177).
  const lit: BufferGeometry[] = [P(rbox(0.8, 0.06, 0.18, 0.3, 4, 4), '#6a4a2c', [-0.05, 0.03, 0.05], [0, 0.4 + (seed % 5) * 0.2, 0])]
  const at: Array<[number, number, number, number, number]> = [[0.35, 0.3, 0.55, 0.3, -0.25], [-0.3, -0.25, 0.45, -0.2, 0.3], [0.1, -0.4, 0.38, 0.35, 0.1], [-0.4, 0.28, 0.32, 0.1, 0.4]]
  for (const [x, z, h, rx, rz] of at) lit.push(P(rcone(0.045, 0.01, h, 0.01, 6), '#7a5634', [x, h * 0.45, z], [rx, 0, rz]))
  return { lit, glow: [] }
}

const grainSack = (seed: number): PieceGeo => {
  // A small grain sack that fell off a fleeing wagon (#255): burlap tied at the neck with twine. Every other one lies on its side,
  // split, a little heap of grain spilled from its mouth. Each part a few centimetres off the next, so no two share a face.
  const cloth = ['#c9a86e', '#bf9c62', '#d2b27a'][seed % 3]!
  const lit: BufferGeometry[] = []
  if (seed % 2) {
    // Lying on its side, its mouth to +Z, the grain run out in front of it.
    lit.push(P(ell(0.27, 0.22, 0.36, 10, 7), cloth, [0, 0.2, -0.05], [0, 0, 0.12]))
    lit.push(P(rcyl(0.1, 0.14, 0.03, 8, 1), tone(cloth, 0.9), [0, 0.22, 0.33], [Math.PI / 2 - 0.15, 0, 0]))
    lit.push(P(torus(0.1, 0.022, 5, 10), '#8a6a3e', [0, 0.22, 0.27], [Math.PI / 2 - 0.15, 0, 0]))
    lit.push(P(ell(0.3, 0.06, 0.34, 10, 5), '#e6c870', [0.04, 0.01, 0.62]))
    lit.push(P(ell(0.14, 0.05, 0.14, 8, 4), '#d8b85e', [-0.2, 0.02, 0.86]))
    // Sunford's sun stamped on it (#254, one livery): on its upper side, two centimetres proud of the cloth.
    for (const g of sunStamp(0.26, '#b8862a')) lit.push(xform(g, [0.03, 0.435, -0.06], [-Math.PI / 2, 0, 0.12]))
  } else {
    // Standing, slumped a little, the neck tied off above.
    lit.push(P(ell(0.28, 0.3, 0.26, 10, 8), cloth, [0, 0.29, 0], [0.08, 0, -0.06]))
    lit.push(P(rcone(0.12, 0.07, 0.16, 0.03, 8), tone(cloth, 0.9), [0.01, 0.62, 0.02]))
    lit.push(P(torus(0.085, 0.022, 5, 10), '#8a6a3e', [0.01, 0.58, 0.02], [Math.PI / 2, 0, 0]))
    lit.push(P(ell(0.16, 0.04, 0.12, 8, 4), '#e6c870', [0.3, 0.015, 0.14]))
    for (const g of sunStamp(0.26, '#b8862a')) lit.push(xform(g, [0.0, 0.3, 0.282], [0.08, 0, -0.06]))
  }
  return { lit, glow: [] }
}

const tallGrass = (seed: number): PieceGeo => {
  // The goblin rush's hiding place (#277): a clump of tall blades, waist-high on the hero, leaning out every way. Each blade its
  // own thin cone from its own root, a few centimetres from the next, so no two share a face.
  const greens = ['#4f9a3e', '#5fae4a', '#3f8a38', '#6cbc50']
  const lit: BufferGeometry[] = []
  const n = 11
  for (let q = 0; q < n; q++) {
    const a = (q / n) * Math.PI * 2 + (seed % 7) * 0.3
    const r = 0.08 + ((q * 37 + seed) % 5) * 0.06
    const hgt = 0.9 + ((q * 53 + seed * 3) % 7) * 0.09
    const lean = 0.18 + ((q * 29) % 4) * 0.07
    lit.push(P(spike(0.07, hgt, 5), greens[(q + seed) % greens.length]!, [Math.cos(a) * r, hgt * 0.47, Math.sin(a) * r], [Math.sin(a) * lean, 0, -Math.cos(a) * lean]))
  }
  return { lit, glow: [] }
}

// ─── The rest of the first level's road (#254, `sim/roadStory.ts`) ────────────

const CARAVAN_BLUE = '#3f5a86'
const WEATHERED = '#8a6a48'
const WEATHERED2 = '#6a5034'

/** Lay a mark (`marks.ts`, built facing +Z) on a surface: placed, turned. */
const mark = (lit: BufferGeometry[], geos: BufferGeometry[], p: [number, number, number], r: [number, number, number] = [0, 0, 0]): void => {
  for (const g of geos) lit.push(xform(g, p, r))
}

/** A plank sign: an arrow-ended board pointing `dir` (+1 right, -1 left), its middle at (x, y), its face toward +Z. */
const arrowBoard = (lit: BufferGeometry[], x: number, y: number, dir: number, hex: string, tilt = 0): void => {
  lit.push(P(rbox(0.82, 0.26, 0.05, 0.25, 6, 4), hex, [x, y, 0.02], [0, 0, tilt]))
  lit.push(P(rcone(0.15, 0.004, 0.2, 0.01, 3), hex, [x + dir * 0.5, y + dir * tilt * 0.5, 0.02], [0, 0, -dir * Math.PI / 2 + tilt], [1, 1, 0.3]))
}

const roadSign = (): PieceGeo => {
  // The crowned scribble (#254, suggestion 7): a signpost on a cairn. Up top a board pointing on to a tent (the camp ahead), below
  // it one pointing back to a house under a sun (Sunford); the third board is broken, hanging by one nail, and someone has daubed a
  // goblin's face in a crown over it in red, the paint run down in drips. No word on it anywhere.
  const lit: BufferGeometry[] = []
  for (let q = 0; q < 6; q++) {
    const a = (q / 6) * Math.PI * 2 + 0.4
    lit.push(P(rock(0.26, 120 + q, 7, 5), q % 2 ? '#7a7068' : '#6a625c', [Math.cos(a) * 0.42, 0.1, Math.sin(a) * 0.42]))
  }
  lit.push(P(rcyl(0.09, 2.3, 0.02, 8, 1), WEATHERED2, [0, 1.15, -0.06], [0.02, 0, -0.03]))
  lit.push(P(rcone(0.1, 0.02, 0.14, 0.01, 8), WEATHERED2, [-0.03, 2.36, -0.06]))
  // On to the camp: a tent.
  arrowBoard(lit, 0.42, 2.0, 1, WEATHERED, 0.05)
  lit.push(P(rcone(0.16, 0.004, 0.22, 0.005, 3), '#f0e6cc', [0.4, 2.0, 0.06], [0, 0, 0], [1, 1, 0.25]))
  lit.push(P(rbox(0.05, 0.11, 0.02, 0.5, 3, 3), '#4a3a2a', [0.4, 1.945, 0.08]))
  // Back to Sunford: a house, its roof, and the sun over it.
  arrowBoard(lit, -0.42, 1.62, -1, '#9a7650', -0.04)
  lit.push(P(rbox(0.19, 0.13, 0.02, 0.4, 4, 3), '#f0e6cc', [-0.34, 1.57, 0.06]))
  lit.push(P(rcone(0.15, 0.004, 0.11, 0.005, 3), '#b84a2a', [-0.34, 1.69, 0.065], [0, 0, 0], [1, 1, 0.25]))
  mark(lit, sunStamp(0.16), [-0.62, 1.68, 0.06])
  // The broken board, swung down on its last nail, the King's face over it.
  lit.push(P(rbox(0.62, 0.32, 0.05, 0.25, 6, 4), WEATHERED, [0.3, 1.02, 0.03], [0, 0, -0.95]))
  lit.push(P(rcyl(0.025, 0.08, 0.005, 6, 1), '#4a4e58', [0.06, 1.28, 0.06], [Math.PI / 2, 0, 0]))
  mark(lit, crownFace(0.34), [0.31, 1.0, 0.065], [0, 0, -0.95 + Math.PI / 2])
  return { lit, glow: [] }
}

const warnPost = (seed: number): PieceGeo => {
  // The raiders' mark (#254, suggestion 10): a crooked pole in a cairn with a board nailed on top, the red hand on it, and a red rag
  // tied under it. Past this, the road is theirs.
  const lit: BufferGeometry[] = []
  for (let q = 0; q < 6; q++) {
    const a = (q / 6) * Math.PI * 2 + seed
    lit.push(P(rock(0.24, 140 + q + seed, 7, 5), q % 2 ? '#6a625c' : '#7a7068', [Math.cos(a) * 0.4, 0.1, Math.sin(a) * 0.4]))
  }
  const lean = ((seed % 3) - 1) * 0.05
  lit.push(P(rcyl(0.07, 2.0, 0.02, 7, 1), WEATHERED2, [0, 1.0, -0.04], [0, 0, lean]))
  lit.push(P(rbox(0.56, 0.62, 0.05, 0.25, 6, 5), seed % 2 ? WEATHERED : '#9a7650', [lean * -1.5, 1.6, 0.04], [0, 0, lean + 0.05]))
  mark(lit, handPrint(0.4), [lean * -1.5, 1.58, 0.085], [0, 0, lean + 0.05 + ((seed % 3) - 1) * 0.12])
  // The rag: knotted round the pole, its tail hanging.
  lit.push(P(torus(0.085, 0.035, 5, 10), '#a8241e', [lean * -0.9, 1.08, -0.04], [Math.PI / 2, 0, 0]))
  lit.push(P(rbox(0.14, 0.42, 0.03, 0.4, 4, 5), '#a8241e', [0.08 + lean * -0.9, 0.86, 0.04], [0.1, 0, 0.2]))
  return { lit, glow: [] }
}

const pennant = (seed: number): PieceGeo => {
  // The caravan's colours (#254, one livery): a tall pole, a crossbar, a blue swallow-tailed pennant with a gold hem and Sunford's sun.
  const lit: BufferGeometry[] = []
  lit.push(P(rcyl(0.045, 3.1, 0.01, 7, 1), '#5a3e26', [0, 1.55, 0]))
  lit.push(P(rcyl(0.03, 0.62, 0.01, 6, 1), '#5a3e26', [0.02, 2.95, 0.05], [0, 0, Math.PI / 2]))
  lit.push(P(rbox(0.52, 0.86, 0.03, 0.2, 6, 6), CARAVAN_BLUE, [0.02, 2.48, 0.08], [0, 0, ((seed % 3) - 1) * 0.03]))
  for (const sx of [-1, 1]) lit.push(P(rcone(0.13, 0.004, 0.26, 0.005, 3), CARAVAN_BLUE, [0.02 + sx * 0.13, 1.96, 0.08], [Math.PI, 0, 0], [1, 1, 0.12]))
  lit.push(P(rbox(0.56, 0.06, 0.045, 0.3, 6, 3), '#c9a86a', [0.02, 2.9, 0.08]))
  mark(lit, sunStamp(0.34), [0.02, 2.5, 0.115])
  return { lit, glow: [] }
}

const guardCloak = (seed: number): PieceGeo => {
  // A caravan guard's blue cloak left by the camp's fire (#254, one livery): crumpled in a heap, its gold hem, the sun on top.
  const lit: BufferGeometry[] = []
  lit.push(P(ell(0.55, 0.07, 0.38, 10, 5), CARAVAN_BLUE, [0, 0.03, 0]))
  lit.push(P(ell(0.34, 0.09, 0.26, 9, 5), '#34507a', [0.18, 0.07, -0.08], [0, 0.6, 0.1]))
  lit.push(P(ell(0.22, 0.08, 0.18, 8, 5), CARAVAN_BLUE, [-0.25, 0.08, 0.1], [0, -0.4, -0.1]))
  lit.push(P(torus(0.3, 0.025, 4, 14, Math.PI * 1.1), '#c9a86a', [0.05, 0.06, 0.05], [Math.PI / 2, 0, seed % 3]))
  mark(lit, sunStamp(0.24), [-0.05, 0.12, 0.02], [-Math.PI / 2, 0, 0.3])
  return { lit, glow: [] }
}

const brokenShield = (seed: number): PieceGeo => {
  // A caravan guard's round shield, split by the blow that felled him (owner, 2026-12-13; beside the guard with the sword in him,
  // `sim/fallen.ts`): the bigger piece lies face up with its iron boss, the smaller a hand away and tipped, splinters between.
  const lit: BufferGeometry[] = []
  const turn = (seed % 5) * 0.3
  lit.push(P(ell(0.36, 0.035, 0.27, 12, 5), CARAVAN_BLUE, [-0.1, 0.04, 0], [0, turn, 0.04]))
  lit.push(P(torus(0.3, 0.026, 4, 14, Math.PI * 1.1), '#c9a86a', [-0.1, 0.06, 0], [Math.PI / 2, 0, turn + 0.5]))
  lit.push(P(ell(0.11, 0.07, 0.11, 9, 6), '#8a909a', [-0.14, 0.09, 0.01]))
  lit.push(P(ell(0.24, 0.03, 0.16, 10, 5), '#34507a', [0.38, 0.07, 0.14], [0.12, turn - 0.7, -0.22]))
  lit.push(P(torus(0.19, 0.022, 4, 10, Math.PI * 0.8), '#c9a86a', [0.4, 0.09, 0.16], [Math.PI / 2 + 0.12, 0, turn]))
  for (let q = 0; q < 3; q++) lit.push(P(rcone(0.02, 0.004, 0.2, 0.005, 4), '#b89a6a', [0.1 + q * 0.07, 0.022 + q * 0.006, -0.3 + q * 0.07], [Math.PI / 2, 0, 0.5 * q + turn]))
  return { lit, glow: [] }
}

const trophyHelm = (seed: number): PieceGeo => {
  // The raiders' trophies on the palisade (#254, suggestion 10): a caravan guard's helmet, its blue band, hung from a nail on a log.
  const lit: BufferGeometry[] = []
  const y = 1.5 + (seed % 3) * 0.08
  lit.push(P(rcyl(0.022, 0.12, 0.005, 6, 1), '#4a4e58', [0, y, 0.02], [Math.PI / 2, 0, 0]))
  lit.push(P(torus(0.07, 0.014, 4, 10), '#c8b07a', [0, y - 0.07, 0.07], [0, 0, 0]))
  const tilt: [number, number, number] = [0.5, 0, ((seed % 3) - 1) * 0.2]
  lit.push(P(ell(0.2, 0.16, 0.2, 10, 7), '#9aa0aa', [0, y - 0.24, 0.14], tilt))
  lit.push(P(torus(0.21, 0.03, 4, 16), '#7a808a', [0, y - 0.3, 0.17], [tilt[0] + Math.PI / 2, 0, tilt[2]]))
  lit.push(P(torus(0.185, 0.025, 4, 16), CARAVAN_BLUE, [0, y - 0.25, 0.155], [tilt[0] + Math.PI / 2, 0, tilt[2]]))
  // A dent in it, from the fight.
  lit.push(P(ell(0.06, 0.04, 0.03, 6, 4), '#6a707a', [0.08, y - 0.14, 0.28], tilt))
  return { lit, glow: [] }
}

const trophyPennant = (): PieceGeo => {
  // The caravan's pennant nailed to the palisade upside down (#254, suggestion 10), its tails pointing up, its sun on its head.
  const lit: BufferGeometry[] = []
  lit.push(P(rbox(0.46, 0.72, 0.03, 0.2, 6, 6), CARAVAN_BLUE, [0, 1.25, 0.06], [0, 0, 0.06]))
  for (const sx of [-1, 1]) lit.push(P(rcone(0.11, 0.004, 0.22, 0.005, 3), CARAVAN_BLUE, [sx * 0.11 - 0.03, 1.72, 0.06], [0, 0, 0.06], [1, 1, 0.12]))
  lit.push(P(rbox(0.5, 0.06, 0.045, 0.3, 6, 3), '#c9a86a', [0.02, 0.9, 0.06], [0, 0, 0.06]))
  mark(lit, sunStamp(0.3), [0.0, 1.24, 0.09], [0, 0, Math.PI + 0.06])
  for (const [x, y] of [[-0.18, 1.55], [0.2, 1.57]] as const) lit.push(P(rcyl(0.02, 0.1, 0.005, 6, 1), '#4a4e58', [x, y, 0.1], [Math.PI / 2, 0, 0]))
  return { lit, glow: [] }
}

const coal = (seed: number): PieceGeo => {
  // A few nuggets of coal spilled on the road (#255): black lumps with a dull blue-grey glint, never two the same size.
  const lit: BufferGeometry[] = []
  const n = 3 + (seed % 3)
  for (let q = 0; q < n; q++) {
    const a = q * 2.3 + seed * 0.7
    const d = q === 0 ? 0 : 0.14 + ((q * 37 + seed) % 5) * 0.035
    const s = 0.065 + ((q * 13 + seed) % 4) * 0.018 + q * 0.004
    lit.push(P(rock(s, 50 + seed * 7 + q, 6, 4), q % 2 ? '#2b2a2e' : '#3a3940', [Math.cos(a) * d, s * 0.55, Math.sin(a) * d]))
  }
  return { lit, glow: [] }
}

const SOIL = ['#7a5a3a', '#6a4c30', '#86643f'] as const

/** Clods of turned earth round a heap, `n` of them on a ring of radius `r` (each sunk a little into the ground, never lying on it). */
const clods = (lit: BufferGeometry[], seed: number, n: number, r: number): void => {
  for (let q = 0; q < n; q++) {
    const a = q * 2.399 + seed * 0.9
    const d = r * (0.85 + ((q * 29 + seed) % 5) * 0.08)
    const s = 0.06 + ((q * 11 + seed) % 4) * 0.02
    lit.push(P(rock(s, 90 + seed * 5 + q, 6, 4), SOIL[(q + seed) % 3]!, [Math.cos(a) * d, s * 0.35, Math.sin(a) * d]))
  }
}

/** Raised cracks running out from a heap's foot: thin dark ridges standing a few centimetres proud, sunk into the ground at the foot. */
const cracks = (lit: BufferGeometry[], seed: number, n: number, r0: number, len: number): void => {
  for (let q = 0; q < n; q++) {
    const a = (q / n) * Math.PI * 2 + seed * 0.37
    const l = len * (0.7 + ((q * 17 + seed) % 4) * 0.12)
    const d = r0 + l / 2
    lit.push(P(rbox(0.05, 0.07, l, 0.3, 2, 2), '#3e2c1c', [Math.cos(a) * d, 0.012, Math.sin(a) * d], [0, Math.atan2(Math.cos(a), Math.sin(a)) + 0.12 * (q % 2 ? 1 : -1), 0]))
  }
}

const digMound = (seed: number): PieceGeo => {
  // A fresh mound of turned earth (#254): something tunnelled under the road just now. A low heap of soil with a darker crown, clods
  // thrown about and cracks running out from its foot. The heap sinks into the ground, so no face of it lies on the ground.
  const lit: BufferGeometry[] = []
  const s = 1.15 + (seed % 3) * 0.12
  lit.push(P(ell(0.62 * s, 0.34 * s, 0.5 * s, 12, 7), SOIL[seed % 3]!, [0, 0.06, 0]))
  lit.push(P(ell(0.34 * s, 0.16 * s, 0.28 * s, 10, 6), '#5a4028', [0.04, 0.32 * s, -0.02], [0.1, 0.4, 0]))
  clods(lit, seed, 7, 0.78 * s)
  cracks(lit, seed, 5, 0.55 * s, 0.6)
  return { lit, glow: [] }
}

const digBurst = (seed: number): PieceGeo => {
  // The last mound, right outside the palisade, burst open from below (#254): a ring of thrown-up earth round a dark hole, the soil
  // spiralled as if bored, big clods flung wide, long cracks. Nothing says what dug it (owner: no steel, no names). The hole's floor
  // stands above the ground inside the ring (never in the ground's plane).
  const lit: BufferGeometry[] = []
  lit.push(P(torus(0.72, 0.3, 7, 18), SOIL[seed % 3]!, [0, 0.1, 0], [Math.PI / 2, 0, 0], [1, 1, 0.75]))
  lit.push(P(rcyl(0.6, 0.1, 0.03, 16, 1), '#1e140c', [0, 0.03, 0]))
  // The bored spiral: lumps stepping round the rim and down into the hole.
  for (let q = 0; q < 9; q++) {
    const a = q * 0.75 + seed * 0.3
    const d = 0.62 - q * 0.035
    lit.push(P(ell(0.14, 0.09, 0.2, 7, 5), q % 2 ? '#5a4028' : '#6e5034', [Math.cos(a) * d, 0.26 - q * 0.018, Math.sin(a) * d], [0, -a, 0.3]))
  }
  clods(lit, seed, 11, 1.35)
  cracks(lit, seed, 7, 1.0, 1.0)
  return { lit, glow: [] }
}

/**
 * A demon pylon (an invaded zone, `gfx/pylonProp.ts` draws it, the sim keeps
 * it as a unit): the citadel pylon's shape cut from black stone, blood-red
 * runes down its faces and a burning crystal on its tip.
 */
export const demonPylon = (): PieceGeo => ({
  lit: [
    P(rbox(1.0, 0.36, 1.0, 0.3, 8, 4), '#2e2224', [0, 0.18, 0]),
    P(rcone(0.52, 0.22, 3.2, 0.03, 4), '#3a1a1e', [0, 1.96, 0], [0, Math.PI / 4, 0])
  ],
  glow: [
    P(rcone(0.2, 0.01, 0.8, 0.01, 6), '#ff3a2a', [0, 3.95, 0]),
    P(rbox(0.06, 1.6, 0.04, 0.5, 4, 6), '#ff4a2a', [0, 1.9, 0.43], [-0.05, 0, 0]),
    P(rbox(0.06, 1.6, 0.04, 0.5, 4, 6), '#ff4a2a', [0.43, 1.9, 0], [0, Math.PI / 2, 0.05])
  ]
})

/** The demon pylon merged: one geometry for its stone, one for its glow (each one instanced draw). Sculpted while the parts are in use. */
export const demonPylonGeo = (): { lit: BufferGeometry; glow: BufferGeometry } => {
  const g = (townParts() && sculptedPiece('demonPylon', { rock: '', rock2: '' }, 0)) || demonPylon()
  const out = { lit: merge(g.lit), glow: merge(g.glow) }
  for (const x of [...g.lit, ...g.glow]) x.dispose()
  return out
}

/** A set piece, built at the origin (y = 0 the ground), its length along +Z: out of its sculpts while they are in use (`sculpt/wilds.ts`,
 *  `withParts`), else as it is drawn here. */
export const setPiece = (kind: DressKind, pal: PiecePalette, seed: number): PieceGeo => {
  const g = townParts() && sculptedPiece(kind === 'shotCrates' ? 'crates' : kind, pal, seed)
  return !g ? drawnPiece(kind, pal, seed) : kind === 'shotCrates' ? shot(g, CRATE_ARROWS) : g
}

/** The drawn one: also what a piece's place is judged by, sculpted or not. */
export const drawnPiece = (kind: DressKind, pal: PiecePalette, seed: number): PieceGeo => {
  switch (kind) {
    case 'bed': return bed(seed)
    case 'club': return club()
    case 'fire': return fire()
    case 'banner': return banner(seed)
    case 'tent': return tent(seed)
    case 'mill': return mill()
    case 'scarecrow': return scarecrow()
    case 'column': return column(false, seed)
    case 'brokenColumn': return column(true, seed)
    case 'rubble': return rubble(seed)
    case 'boulder': return boulder(pal, seed)
    case 'lavaRock': return lavaRock(seed)
    case 'log': return log(seed)
    case 'oldTree': return oldTree(seed)
    case 'timber': return timber()
    case 'rail': return rail()
    case 'cart': return cart(seed)
    case 'crates': return crates(seed)
    case 'floe': return floe(seed)
    case 'pylon': return pylon(pal)
    case 'gateTower': return gateTower(pal)
    case 'warBanner': return warBanner(seed)
    case 'shard': return shard(pal, seed)
    case 'ruin': return ruin(seed)
    case 'wagon': return wagon(seed)
    case 'wheel': return wheel(seed)
    case 'wheelHeap': return wheelHeap(seed)
    case 'spikes': return spikes(seed)
    case 'grainSack': return grainSack(seed)
    case 'tallGrass': return tallGrass(seed)
    case 'coal': return coal(seed)
    case 'digMound': return digMound(seed)
    case 'digBurst': return digBurst(seed)
    case 'roadSign': return roadSign()
    case 'warnPost': return warnPost(seed)
    case 'pennant': return pennant(seed)
    case 'guardCloak': return guardCloak(seed)
    case 'trophyHelm': return trophyHelm(seed)
    case 'brokenShield': return brokenShield(seed)
    case 'campTent': return campTent(seed)
    case 'rowBoat': return rowBoat()
    case 'boatWreck': return boatWreck(seed)
    case 'wreckSupplies': return wreckSupplies()
    case 'shotWagon': return shot(wagon(seed), WAGON_ARROWS)
    case 'shotCrates': return shot(crates(seed), CRATE_ARROWS)
    case 'trophyPennant': return trophyPennant()
    // Decals, drawn by `levelProps.ts` itself (never merged with what is opaque).
    case 'mist':
    case 'claws':
    case 'scar': return { lit: [], glow: [] }
  }
}

/** The place's rock, from its ground and the dark round its edge. */
export const piecePalette = (ground: string, rim: string): PiecePalette => ({
  rock: mixHex(ground, rim, 0.55),
  rock2: tone(mixHex(ground, rim, 0.3), 1.08)
})

