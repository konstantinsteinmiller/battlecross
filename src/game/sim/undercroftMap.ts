import { CELL } from './grid'
import { K_BLOCK, noFeatures } from './zoneFeatures'
import type { ZonePlan } from './zoneGen'

/**
 * The Undercroft's field: one long, narrow chain of rooms seen from the south, the hero starting at the foot and going north.
 *
 *   warden arena      wide, with room to run
 *   stash room        a hall with three chests
 *   cart room         three rail lanes side by side, seven cells wide, about a hundred and fifty metres
 *   corridor          seven cells wide, dark: braziers, a bat or two, a small chest, a pair of moles
 *   entry             where the trapdoor drops him
 */

export const UNDER_W = 24
export const UNDER_H = 196

const mid = (i: number): number => (i + 0.5) * CELL

/** Rows (j) of each room, top (north) to bottom. */
export const ROOMS = {
  warden: { j0: 4, j1: 25, i0: 2, i1: 21 },
  stash: { j0: 26, j1: 41, i0: 4, i1: 19 },
  cart: { j0: 42, j1: 140, i0: 8, i1: 14 },
  corridor: { j0: 141, j1: 182, i0: 8, i1: 14 },
  entry: { j0: 183, j1: 192, i0: 5, i1: 17 }
} as const

/** The rail lane's centre line (x) and where it starts (south) and ends (north), in metres. */
export const LANE_X = ((ROOMS.cart.i0 + ROOMS.cart.i1 + 1) / 2) * CELL
export const CART_START_Z = (ROOMS.cart.j1 + 0.5) * CELL
export const CART_END_Z = (ROOMS.cart.j0 + 0.5) * CELL

export type UnderLampRoom = 'station' | 'stash' | 'warden'

export interface UnderLayout {
  start: { x: number; z: number }
  /** Where the hero first stands the trapdoor's drop. */
  braziers: Array<{ x: number; z: number }>
  /** The lamp stands of the rooms past the corridor (the same bowl on a post): by the waiting train, in the stash's corners, round
   *  the arena's walls. Each room's catch as the hero comes into it (`sim/undercroft.ts`): there is no other light down there. */
  lamps: Array<{ x: number; z: number; room: UnderLampRoom }>
  /** The three stash chests (x, z) and where he stands to open each. */
  chests: Array<{ x: number; z: number; sx: number; sz: number }>
  /** The corridor's small chest (x, z, where he stands to open it) and where the two moles dig out. */
  nook: { x: number; z: number; sx: number; sz: number }
  moles: Array<{ x: number; z: number }>
  /** Where the bats stir: when the hero passes each one (z), they come flying. */
  bats: number[]
  /** The cars of the waiting train (z of each, the hero's first), on the middle lane. */
  train: number[]
  /** The false floor in front of the trapped chest (the third): nothing to see until it cracks. */
  plate: { x: number; z: number }
  /** The boss's spot, and the arena's rotten pillars (none stand now: the Bore Mole digs). */
  warden: { x: number; z: number }
  pillars: Array<{ x: number; z: number }>
  /** The Bore Mole's peek as the hero lands (#251): where it breaks out of the wall, where it dives, and the way its mound runs on up the corridor. */
  peek: { from: { x: number; z: number }; dive: { x: number; z: number }; trail: { x: number; z: number } }
  /** The way out, past the arena's far wall. */
  exit: { x: number; z: number }
  /** The gang's unfinished card game (#254): its table by the corridor's east wall, north of the fourth brazier, beside the moles. */
  game: { x: number; z: number }
  /** The smith's winch at the way out (#254): its rope runs up through a hatch toward Sunford's smithy. */
  winch: { x: number; z: number }
  /** The crates against the stash's walls, the smith's anvil burnt into each (#254): walked round. */
  crates: Array<{ x: number; z: number; a: number }>
}

const layoutOf = (): UnderLayout => {
  const braziers: Array<{ x: number; z: number }> = []
  for (let k = 0; k < 5; k++) {
    const j = ROOMS.corridor.j1 - 3 - k * 8
    braziers.push({ x: mid(k % 2 ? ROOMS.corridor.i1 : ROOMS.corridor.i0), z: mid(j) })
  }
  // The lamps stand in the rooms' outermost columns, against the walls: out of the rails' way, the chests' and the fight's.
  const lamp = (i: number, j: number, room: UnderLampRoom): { x: number; z: number; room: UnderLampRoom } => ({ x: mid(i), z: mid(j), room })
  const lamps = [
    lamp(ROOMS.cart.i0, ROOMS.cart.j1 - 5, 'station'), lamp(ROOMS.cart.i1, ROOMS.cart.j1 - 5, 'station'),
    lamp(ROOMS.stash.i0, ROOMS.stash.j1 - 2, 'stash'), lamp(ROOMS.stash.i1, ROOMS.stash.j1 - 2, 'stash'),
    lamp(ROOMS.stash.i0, ROOMS.stash.j0 + 1, 'stash'), lamp(ROOMS.stash.i1, ROOMS.stash.j0 + 1, 'stash'),
    lamp(ROOMS.warden.i0, ROOMS.warden.j1 - 3, 'warden'), lamp(ROOMS.warden.i1, ROOMS.warden.j1 - 3, 'warden'),
    lamp(ROOMS.warden.i0, ROOMS.warden.j0 + 11, 'warden'), lamp(ROOMS.warden.i1, ROOMS.warden.j0 + 11, 'warden'),
    lamp(ROOMS.warden.i0, ROOMS.warden.j0 + 4, 'warden'), lamp(ROOMS.warden.i1, ROOMS.warden.j0 + 4, 'warden')
  ]
  const sj = ROOMS.stash.j0 + 4
  const chests = [ROOMS.stash.i0 + 3, ROOMS.stash.i0 + 8, ROOMS.stash.i1 - 2].map(i => ({ x: mid(i), z: mid(sj), sx: mid(i), sz: mid(sj + 2) }))
  return {
    start: { x: mid(11), z: mid(ROOMS.entry.j1 - 2) },
    braziers,
    lamps,
    chests,
    nook: { x: mid(ROOMS.corridor.i1), z: mid(ROOMS.corridor.j1 - 21), sx: mid(ROOMS.corridor.i1 - 1), sz: mid(ROOMS.corridor.j1 - 21) },
    moles: [{ x: mid(10), z: mid(ROOMS.corridor.j1 - 27) }, { x: mid(12), z: mid(ROOMS.corridor.j1 - 28) }],
    bats: [mid(ROOMS.corridor.j1 - 10), mid(ROOMS.corridor.j1 - 25), mid(ROOMS.corridor.j1 - 36)],
    train: [0, 1, 2].map(k => CART_START_Z - 9 + k * 2.9),
    // Right in front of the golden chest (owner, 2026-12-12): whoever goes for its lid stands on it, from the stand point or nearer.
    plate: { x: chests[2]!.x, z: chests[2]!.z + 1.9 },
    warden: { x: mid(11), z: mid(ROOMS.warden.j0 + 4) },
    pillars: [[5, 10], [17, 10], [5, 18], [17, 18]].map(([i, j]) => ({ x: mid(i!), z: mid(j!) })),
    exit: { x: mid(11), z: mid(ROOMS.warden.j0 + 1) },
    game: { x: mid(ROOMS.corridor.i1 - 1), z: mid(ROOMS.corridor.j1 - 28) },
    winch: { x: mid(14), z: mid(ROOMS.warden.j0 + 1) },
    crates: [
      { x: mid(ROOMS.stash.i0) + 0.1, z: mid(ROOMS.stash.j0 + 8), a: 0.08 },
      { x: mid(ROOMS.stash.i0) + 0.1, z: mid(ROOMS.stash.j0 + 10), a: -0.1 },
      { x: mid(ROOMS.stash.i1) - 0.1, z: mid(ROOMS.stash.j0 + 9), a: 0.12 }
    ],
    peek: {
      from: { x: mid(ROOMS.entry.i1 + 1), z: mid(ROOMS.entry.j0 + 6) },
      dive: { x: mid(11), z: mid(ROOMS.entry.j0 + 4) },
      trail: { x: mid(11), z: mid(ROOMS.corridor.j1 - 14) }
    }
  }
}

export const UNDER_LAYOUT: UnderLayout = layoutOf()

/**
 * The daylight through the hole they fell in by (owner, 2026-12-13): one pool on the entry hall's floor, the only light in the
 * dark from the first moment on. It holds where they land AND where the Bore Mole dives in front of them, with room to spare, so
 * the fall and the mole are seen in it and nothing has to be lit for them and darkened again. `r` is the radius (m) lit in full;
 * the dark closes in softly past it.
 */
export const UNDER_SUN: { x: number; z: number; r: number } = (() => {
  const a = UNDER_LAYOUT.start
  const b = UNDER_LAYOUT.peek.dive
  return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, r: 5 }
})()

export const generateUndercroft = (seed: number): ZonePlan => {
  const w = UNDER_W
  const h = UNDER_H
  const solid = new Uint8Array(w * h).fill(1)
  const trail = new Uint8Array(w * h)
  const kind = new Uint8Array(w * h)
  const cave = new Uint8Array(w * h).fill(1)
  for (const r of Object.values(ROOMS)) for (let j = r.j0; j <= r.j1; j++) for (let i = r.i0; i <= r.i1; i++) solid[j * w + i] = 0
  // The rail lanes' worn middle, and the chests' stands.
  for (let j = ROOMS.cart.j0; j <= ROOMS.cart.j1; j++) trail[j * w + (ROOMS.cart.i0 + ROOMS.cart.i1) / 2] = 1
  const L = UNDER_LAYOUT
  for (const c of [...L.chests, L.nook]) { const k = Math.floor(c.z / CELL) * w + Math.floor(c.x / CELL); solid[k] = 0; kind[k] = K_BLOCK }
  return {
    seed, w, h, solid, trail, kind, cave, sealed: new Uint8Array(w * h), side: new Uint8Array(w * h),
    height: new Float32Array((w + 1) * (h + 1)),
    ...noFeatures(),
    clearings: [{ x: L.start.x, z: L.start.z, r: 6 * CELL, role: 'start' }],
    start: { ...L.start },
    packs: [],
    chest: null,
    secret: null,
    buildings: [],
    npcs: [],
    gates: []
  }
}
