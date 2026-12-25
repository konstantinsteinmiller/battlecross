import { Bone, Matrix4, type Skeleton } from 'three'
import { CELL, ROUND_R, SOLID_ROUND, SOLID_SEALED, SOLID_TEMP, SOLID_TERRAIN, type Grid } from '../../sim/grid'
import { groundAt } from '../ground'
import type { Rig } from '../kit'
import { reachAt, type Lump } from './bodyFit'
import { CLOTH_BONES, COLS, NODES, ROWS, nodeFrame, type CapeNet } from './capeGeo'

/**
 * ─── A cape as cloth (#302) ──────────────────────────────────────────────────
 *
 * Position-based cloth on the 5 × 7 net of `capeGeo.ts`. The seam rides the chest; every other node has a weight, a speed and
 * neighbours it stays its distance from, and nothing may be where something else is:
 *
 *   the wearer   the figure's own measured body (`bodyFit.ts`) in its pose of this frame, and a plane at its back no cloth crosses
 *   his weapon   a line the net's threads are pushed off, so a drawn blade lifts the cape and does not cut through it
 *   the place    the ground under each node, walls and rocks (the walk grid), furniture, and whoever stands close
 *
 * The wind is the wearer's own speed: the net lives in a frame that travels with him, so a jump to another place moves nothing, a
 * rig walking on the spot (the lab, the hero page) trails its cape as in a level, and only what the animator does to the body (a
 * lunge, a leap, a turn, a fall) shakes it. It only draws: the sim never hears of it.
 */
export interface Cape {
  net: CapeNet
  lumps: readonly Lump[]
  /** Rest lengths of `LINKS`, and each node's from its seam. */
  len: Float32Array
  hang: Float32Array
  /** How far each node is inside the chest's table as the cape was sculpted: under a shoulder plate, where it belongs. */
  tuck: Float32Array
  bones: Bone[]
  /** Now and a step ago, in the wearer's travelling frame (world axes, metres). */
  p: Float64Array
  q: Float64Array
  on: boolean
  /** The chest as of the last frame. */
  chest: Matrix4
  vx: number
  vz: number
  phase: number
}

/** What a cape hangs in this frame. */
export interface CapeAir {
  /** Where the wearer stands (world), and the ground's height under his body. */
  x: number
  z: number
  ground: number
  /** His speed over the ground. */
  vx: number
  vz: number
  time: number
  dt: number
  /** The held weapon along its bone's Z (from, to), if it is one that could touch a cape. */
  weapon: readonly [number, number] | null
  /** Or the line it lies along when it is slung on his back, in the chest's own frame (from, to): the cape goes under it. */
  sling: readonly [number, number, number, number, number, number] | null
  /** A centaur's horse, which its man's cape lies on. */
  mount?: { rig: Rig; body: readonly [number, number, number, number] }
}

// ─── The net's threads ───────────────────────────────────────────────────────

/** Node, node, stiffness. */
const LINKS: Array<readonly [number, number, number]> = []
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
  const i = r * COLS + c
  const link = (dr: number, dc: number, k: number): void => { if (r + dr < ROWS && c + dc >= 0 && c + dc < COLS && !(r === 0 && dr === 0)) LINKS.push([i, (r + dr) * COLS + c + dc, k]) }
  link(1, 0, 1); link(0, 1, 0.9)
  link(1, 1, 0.45); link(1, -1, 0.45)
  // Stiffness against folding: heavy cloth, more across (it keeps the sculpt's round back) than down.
  link(2, 0, 0.1); link(0, 2, 0.35)
}
/** The threads a weapon is held off by (the net's own, not the diagonals nor the stiffeners). */
const THREADS = LINKS.filter(([i, j]) => j === i + COLS || j === i + 1)

// (Flat numbers: this is the innermost loop, some thousand threads a frame and cape.)
const FROM = new Uint8Array(LINKS.map(l => l[0] * 3)), TO = new Uint8Array(LINKS.map(l => l[1] * 3))
/** How much of a thread's error each end takes: none at the seam, which is sewn on. */
const GIVE_A = new Float32Array(LINKS.map(([i, j, k]) => i < COLS ? 0 : j < COLS ? k : k / 2)), GIVE_B = new Float32Array(LINKS.map(([i, j, k]) => j < COLS ? 0 : i < COLS ? k : k / 2))
const THREAD_A = new Uint8Array(THREADS.map(l => l[0] * 3)), THREAD_B = new Uint8Array(THREADS.map(l => l[1] * 3))

const PASSES = 4
/** The passes things in the way are asked after. */
const HALFWAY = 1
const STEP = 1 / 60
const GRAVITY = 11
/** The air's grip on the cloth: square to it, and along it (1/s). */
const GRIP_FACE = 1.75
const GRIP_ALONG = 0.35
/** The share of a turn or a lunge that carries the cloth along at once: the rest is what whips. */
const CARRY = 0.75
/** The fastest a node flies (m/s, at the figure's own size), and how far from the chest's own down the cape may be blown (the cosine): up to
 *  level with the shoulders, never over the head. */
const FAST = 3.2
const CONE = 0.3
/** The share of a start or a stop the cloth feels as a jolt. */
const JOLT = 0.3
/** How much further than its thickness the cloth keeps off a body (m, at the figure's own size). */
const CLEAR = 0.014
/** How far in front of its rest the cloth may come before the plane at the back holds it. */
const GIVE = 0.035

// ─── The place ───────────────────────────────────────────────────────────────

/** Somebody a cape does not hang through. */
export interface CapeBody { x: number; z: number; r: number; h: number }
let grid: Grid | null = null
let others: readonly CapeBody[] = []
/** The place the capes hang in (a level, every frame it is drawn), or none (the lab, the hero page). */
export const setCapeWorld = (g: Grid | null, bodies: readonly CapeBody[] = []): void => { grid = g; others = bodies }

// ─── On and off a rig ────────────────────────────────────────────────────────

const dist = (p: ArrayLike<number>, i: number, j: number): number => Math.hypot(p[i * 3]! - p[j * 3]!, p[i * 3 + 1]! - p[j * 3 + 1]!, p[i * 3 + 2]! - p[j * 3 + 2]!)

/** Give a rig the net's bones (its body is bound to them as `CLOTH_BONES`, right after the bones it has). */
export const addCape = (rig: Rig, net: CapeNet, lumps: readonly Lump[]): void => {
  if (rig.cape) return
  const bones = CLOTH_BONES.map((name, i) => {
    const b = new Bone()
    b.name = name
    b.matrixAutoUpdate = false
    b.matrix.copy(net.bind[i]!)
    rig.mesh.add(b)
    return b
  })
  const sks = new Set<Skeleton>([rig.mesh.skeleton, ...(rig.outline ? [rig.outline.skeleton] : [])])
  for (const sk of sks) {
    sk.bones.push(...bones)
    sk.boneInverses.push(...net.inverse)
    sk.boneTexture?.dispose()
    sk.boneTexture = null
    sk.init()
  }
  const tuck = new Float32Array(NODES), l = lumps.find(x => x.bone === 'torso'), at = l && rig.mesh.skeleton.boneInverses[rig.mesh.skeleton.bones.indexOf(rig.bones.torso!)]!.elements
  if (l && at) for (let i = COLS; i < NODES; i++) {
    const x = net.rest[i * 3]! + at[12]!, y = net.rest[i * 3 + 1]! + at[13]!, z = net.rest[i * 3 + 2]! + at[14]!
    tuck[i] = Math.max(0, reachAt(l, x, y, z) + net.half + CLEAR - Math.hypot(x, z))
  }
  rig.cape = {
    net, lumps, bones, tuck,
    len: new Float32Array(LINKS.map(([i, j]) => dist(net.rest, i, j))),
    hang: new Float32Array(NODES).map((_, i) => { let s = 0; for (let k = i; k >= COLS; k -= COLS) s += dist(net.rest, k, k - COLS); return s }),
    p: new Float64Array(NODES * 3), q: new Float64Array(NODES * 3), on: false, chest: new Matrix4(), vx: 0, vz: 0, phase: Math.random() * 6
  }
}

// ─── A frame ─────────────────────────────────────────────────────────────────

const _a = new Matrix4(), _b = new Matrix4(), _c = new Matrix4()
const _hipIn = new Matrix4(), _chestIn = new Matrix4()
/** The lumps' frames of this frame: into the bone and out of it, and the way back (behind the wearer) in it. */
const MAX_LUMPS = 16
const into = Array.from({ length: MAX_LUMPS }, () => new Matrix4())
const outOf = Array.from({ length: MAX_LUMPS }, () => new Matrix4())
const back = new Float32Array(MAX_LUMPS * 2)
/** Which of them are arms, and which upper arms: the seam's neighbours hang on the very shoulder those turn in. */
const isArm = new Uint8Array(MAX_LUMPS)
/** The most an arm may shove a node in a pass (m, at the figure's own size): it swings through faster than cloth gives way. */
const SHOVE = 0.045
const near: CapeBody[] = []

/** `out` = m · p for node i. */
const apply3 = (m: Matrix4, p: ArrayLike<number>, i: number, out: Float64Array, o: number): void => {
  const e = m.elements, x = p[i]!, y = p[i + 1]!, z = p[i + 2]!
  out[o] = e[0]! * x + e[4]! * y + e[8]! * z + e[12]!
  out[o + 1] = e[1]! * x + e[5]! * y + e[9]! * z + e[13]!
  out[o + 2] = e[2]! * x + e[6]! * y + e[10]! * z + e[14]!
}

/** Cloth against the lumps of the wearer's body, his mount, and the plane at his back. */
const offBody = (c: Cape, n: number, chest: Matrix4, hips: Matrix4, scale: number, a: CapeAir): void => {
  const { p, net } = c
  const pad = net.half + CLEAR
  for (let i = COLS; i < NODES; i++) {
    const o = i * 3
    // The plane at the back: from the chest down to the waist its own, below that the hips'.
    const low = net.rest[o + 1]! < 0.5
    const inn = (low ? _hipIn : _chestIn).elements, plane = low ? hips : chest
    const z = inn[2]! * p[o]! + inn[6]! * p[o + 1]! + inn[10]! * p[o + 2]! + inn[14]!
    const over = z - (net.rest[o + 2]! + GIVE)
    if (over > 0) { const e = plane.elements; p[o]! -= e[8]! * over; p[o + 1]! -= e[9]! * over; p[o + 2]! -= e[10]! * over }
    for (let k = 0; k < n; k++) {
      if (isArm[k] === 2 && i < COLS * 2) continue
      const l = c.lumps[k]!, m = into[k]!.elements
      const x = p[o]!, y = p[o + 1]!, zz = p[o + 2]!
      const ly = m[1]! * x + m[5]! * y + m[9]! * zz + m[13]!
      if (ly <= l.low || ly >= l.y1) continue
      const lx = m[0]! * x + m[4]! * y + m[8]! * zz + m[12]!, lz = m[2]! * x + m[6]! * y + m[10]! * zz + m[14]!
      const d2 = lx * lx + lz * lz
      if (d2 >= (l.max + pad) * (l.max + pad)) continue
      const reach = reachAt(l, lx, ly, lz) + pad - (l.bone === 'torso' ? c.tuck[i]! : 0)
      if (d2 >= reach * reach) continue
      // Straight out of it; what is on its front goes round to the back, never out before the wearer.
      const d = Math.sqrt(d2) || 1e-4, bx = back[k * 2]!, bz = back[k * 2 + 1]!
      let dx = lx / d * (reach - d), dz = lz / d * (reach - d)
      const along = lx * bx + lz * bz
      if (along < 0.25 * d) { const t = -along + Math.sqrt(Math.max(0, along * along - d2 + reach * reach)); dx = bx * t; dz = bz * t }
      if (isArm[k]) { const s = Math.sqrt(dx * dx + dz * dz); if (s > SHOVE) { dx *= SHOVE / s; dz *= SHOVE / s } }
      const w = outOf[k]!.elements
      p[o]! += w[0]! * dx + w[8]! * dz; p[o + 1]! += w[1]! * dx + w[9]! * dz; p[o + 2]! += w[2]! * dx + w[10]! * dz
    }
  }
  if (a.mount) {
    // A horse's back: a lying capsule in its body's own frame; the cape goes up over it.
    const [from, to, high, r0] = a.mount.body, m = _b.elements, w = _a.elements, r = r0 + pad
    for (let o = COLS * 3; o < NODES * 3; o += 3) {
      const x = p[o]!, y = p[o + 1]!, z = p[o + 2]!
      const lx = m[0]! * x + m[4]! * y + m[8]! * z + m[12]!, ly = m[1]! * x + m[5]! * y + m[9]! * z + m[13]! - high
      const lz = m[2]! * x + m[6]! * y + m[10]! * z + m[14]!, nz = lz - Math.min(to, Math.max(from, lz))
      const d2 = lx * lx + ly * ly + nz * nz
      if (d2 >= r * r || Math.abs(lx) >= r) continue
      const up = Math.sqrt(Math.max(0, r * r - lx * lx - nz * nz)) - ly
      if (up <= 0) continue
      p[o]! += w[4]! * up; p[o + 1]! += w[5]! * up; p[o + 2]! += w[6]! * up
    }
  }
}

/** Every node no further from its place in the seam, and from the node over it, than the cloth between them is long. */
const tether = (c: Cape, k: number): void => {
  const { p } = c
  for (let i = COLS; i < NODES; i++) for (let two = 0; two < 2; two++) {
    const o = i * 3, t = (two ? i - COLS : i % COLS) * 3, most = (two ? c.hang[i]! - c.hang[i - COLS]! : c.hang[i]!) * k
    const dx = p[o]! - p[t]!, dy = p[o + 1]! - p[t + 1]!, dz = p[o + 2]! - p[t + 2]!, d2 = dx * dx + dy * dy + dz * dz
    if (d2 > most * most) { const f = most / Math.sqrt(d2) - 1; p[o]! += dx * f; p[o + 1]! += dy * f; p[o + 2]! += dz * f }
  }
}

/** Threads against the weapon: closest points of the two lines, pushed apart, or (`under`, a unit vector) in under it. */
const offBlade = (p: Float64Array, ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number, under: readonly number[] | null): void => {
  const ux = bx - ax, uy = by - ay, uz = bz - az, uu = ux * ux + uy * uy + uz * uz
  if (!(uu > 1e-6)) return                                 // (nor a weapon on a body of no size, which is nowhere)
  for (let q = 0; q < THREAD_A.length; q++) {
    const I = THREAD_A[q]!, J = THREAD_B[q]!
    const vx = p[J]! - p[I]!, vy = p[J + 1]! - p[I + 1]!, vz = p[J + 2]! - p[I + 2]!
    const wx = ax - p[I]!, wy = ay - p[I + 1]!, wz = az - p[I + 2]!
    const vv = vx * vx + vy * vy + vz * vz, uv = ux * vx + uy * vy + uz * vz, uw = ux * wx + uy * wy + uz * wz, vw = vx * wx + vy * wy + vz * wz
    const den = uu * vv - uv * uv
    let s = den > 1e-9 ? Math.min(1, Math.max(0, (uv * vw - vv * uw) / den)) : 0
    const t = Math.min(1, Math.max(0, (uv * s + vw) / (vv || 1)))
    s = Math.min(1, Math.max(0, (uv * t - uw) / uu))
    let dx = p[I]! + vx * t - ax - ux * s, dy = p[I + 1]! + vy * t - ay - uy * s, dz = p[I + 2]! + vz * t - az - uz * s
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz)
    if (under) {
      const on = dx * under[0]! + dy * under[1]! + dz * under[2]!
      if (on >= r || d > r * 2.5) continue
      dx = under[0]!; dy = under[1]!; dz = under[2]!
      const wi = I < COLS * 3 ? 0 : 1 - t, wj = J < COLS * 3 ? 0 : t, k = (r - on) / Math.max(0.3, wi * wi + wj * wj)
      p[I]! += dx * k * wi; p[I + 1]! += dy * k * wi; p[I + 2]! += dz * k * wi
      p[J]! += dx * k * wj; p[J + 1]! += dy * k * wj; p[J + 2]! += dz * k * wj
      continue
    }
    if (d >= r || d < 1e-5) continue
    const wi = I < COLS * 3 ? 0 : 1 - t, wj = J < COLS * 3 ? 0 : t, k = (r - d) / d / Math.max(0.3, wi * wi + wj * wj)
    p[I]! += dx * k * wi; p[I + 1]! += dy * k * wi; p[I + 2]! += dz * k * wi
    p[J]! += dx * k * wj; p[J + 1]! += dy * k * wj; p[J + 2]! += dz * k * wj
  }
}

const WALL = SOLID_TERRAIN | SOLID_TEMP | SOLID_SEALED

/** Cloth against the place: ground, walls, rocks, furniture, bodies. */
const offPlace = (p: Float64Array, a: CapeAir): void => {
  const g = grid
  const ci = Math.floor(a.x / CELL), cj = Math.floor(a.z / CELL)
  // (Where his own cell is solid, a stage piece has put him there: nothing round him is a wall to him.)
  const walls = !!g && ci >= 0 && cj >= 0 && ci < g.w && cj < g.h && !g.solid[cj * g.w + ci]
  for (let o = COLS * 3; o < NODES * 3; o += 3) {
    if (walls) {
      const x = a.x + p[o]!, z = a.z + p[o + 2]!, i = Math.floor(x / CELL), j = Math.floor(z / CELL)
      const at = (m: number, n: number): number => m < 0 || n < 0 || m >= g.w || n >= g.h ? SOLID_TERRAIN : g.solid[n * g.w + m]!
      if (i !== ci || j !== cj) {
        const bits = at(i, j)
        if (bits & WALL) {
          const ex = i === ci ? 9 : i > ci ? x - i * CELL : x - (i + 1) * CELL, ez = j === cj ? 9 : j > cj ? z - j * CELL : z - (j + 1) * CELL
          const byX = i !== ci && !(at(ci, j) & WALL), byZ = j !== cj && !(at(i, cj) & WALL)
          if (byX && (!byZ || Math.abs(ex) <= Math.abs(ez))) p[o]! -= ex
          else if (byZ) p[o + 2]! -= ez
          else { if (i !== ci) p[o]! -= ex; if (j !== cj) p[o + 2]! -= ez }
        } else if (bits & SOLID_ROUND && p[o + 1]! < 0.8) {
          const dx = x - (i + 0.5) * CELL, dz = z - (j + 0.5) * CELL, d = Math.hypot(dx, dz)
          if (d < ROUND_R && d > 1e-4) { p[o]! += dx / d * (ROUND_R - d); p[o + 2]! += dz / d * (ROUND_R - d) }
        }
      }
      const list = p[o + 1]! < 0.75 ? g.blockCells?.get(Math.floor((a.z + p[o + 2]!) / CELL) * g.w + Math.floor((a.x + p[o]!) / CELL)) : undefined
      if (list) for (const n of list) {
        const b = g.blocks![n]!, bx = a.x + p[o]!, bz = a.z + p[o + 2]!
        if (bx <= b.x0 || bx >= b.x1 || bz <= b.z0 || bz >= b.z1 || (a.x > b.x0 && a.x < b.x1 && a.z > b.z0 && a.z < b.z1)) continue
        // Out of the side he stands on.
        const ex = a.x <= b.x0 ? b.x0 - bx : a.x >= b.x1 ? b.x1 - bx : Infinity, ez = a.z <= b.z0 ? b.z0 - bz : a.z >= b.z1 ? b.z1 - bz : Infinity
        if (Math.abs(ex) <= Math.abs(ez)) p[o]! += ex; else p[o + 2]! += ez
      }
    }
    for (const b of near) {
      if (p[o + 1]! > b.h) continue
      const dx = p[o]! - b.x, dz = p[o + 2]! - b.z, d2 = dx * dx + dz * dz
      if (d2 >= b.r * b.r || d2 < 1e-6) continue
      const k = b.r / Math.sqrt(d2) - 1
      p[o]! += dx * k; p[o + 2]! += dz * k
    }
    if (p[o + 1]! < 0.6) {
      const floor = groundAt(a.x + p[o]!, a.z + p[o + 2]!) - a.ground + 0.02
      if (p[o + 1]! < floor) p[o + 1] = floor
    }
  }
}

/** The net as it was sculpted: a frame with nothing to go by. */
const stiff = (c: Cape): void => { for (let i = 0; i < NODES; i++) { c.bones[i]!.matrix.copy(c.net.bind[i]!); c.bones[i]!.matrixWorldNeedsUpdate = true } }

/** Moves a rig's cape on by `a.dt`, once the rig is posed and placed for the frame. */
export const stepCape = (rig: Rig, a: CapeAir): void => {
  const c = rig.cape
  const torso = rig.bones.torso, hip = rig.bones.hips
  if (!c || !torso || !hip) return
  // The rig stands posed and placed: every bone where it is drawn.
  rig.root.updateWorldMatrix(true, false)
  rig.root.updateMatrixWorld(true)
  const mesh = rig.mesh.matrixWorld
  const size = Math.cbrt(mesh.determinant()), scale = Math.abs(size), hand = Math.sign(size)
  if (!(scale > 0.03)) { c.on = false; stiff(c); return }  // (the first frame of a spawn: nothing of him is there)
  const { p, q, net, len } = c, rest = net.rest
  const sk = rig.mesh.skeleton
  const shift = (m: Matrix4): Matrix4 => { const e = m.elements; e[12]! -= a.x; e[13]! -= a.ground; e[14]! -= a.z; return m }
  // Where the bind pose's points go with the chest and with the hips.
  const chest = shift(_chest.multiplyMatrices(torso.matrixWorld, inverseOf(sk, torso)))
  const hips = shift(_hips.multiplyMatrices(hip.matrixWorld, inverseOf(sk, hip)))
  _chestIn.copy(chest).invert()
  _hipIn.copy(hips).invert()

  if (!c.on) {
    for (let i = 0; i < NODES * 3; i += 3) apply3(chest, rest, i, p, i)
    q.set(p)
    c.on = true
    c.vx = a.vx; c.vz = a.vz
  } else {
    // Carried along with most of what the chest did since the last frame; all of it when he was thrown further than cloth can follow.
    _c.copy(c.chest).invert().premultiply(chest)
    let far = 0
    for (let i = 0; i < COLS * 3; i += 3) { apply3(chest, rest, i, _seam, i); far = Math.max(far, Math.hypot(_seam[i]! - p[i]!, _seam[i + 1]! - p[i + 1]!, _seam[i + 2]! - p[i + 2]!)) }
    const k = far > 0.7 * scale ? 1 : CARRY
    for (let i = COLS * 3; i < NODES * 3; i += 3) {
      apply3(_c, p, i, _at, 0)
      for (let n = 0; n < 3; n++) { const d = (_at[n]! - p[i + n]!) * k; p[i + n]! += d; q[i + n]! += d }
    }
    for (let i = 0; i < COLS * 3; i++) p[i] = q[i] = _seam[i]!
  }
  c.chest.copy(chest)

  // The lumps' frames.
  const n = Math.min(MAX_LUMPS, c.lumps.length)
  for (let k = 0; k < n; k++) {
    const name = c.lumps[k]!.bone, b = rig.bones[name]!
    isArm[k] = name.startsWith('arm') ? 2 : name.startsWith('fore') || name.startsWith('hand') || name === 'offhand' ? 1 : 0
    shift(outOf[k]!.copy(b.matrixWorld))
    into[k]!.copy(outOf[k]!).invert()
    const e = hips.elements, m = into[k]!.elements
    const bx = -(m[0]! * e[8]! + m[4]! * e[9]! + m[8]! * e[10]!), bz = -(m[2]! * e[8]! + m[6]! * e[9]! + m[10]! * e[10]!), l = Math.hypot(bx, bz) || 1
    back[k * 2] = bx / l; back[k * 2 + 1] = bz / l
  }
  if (a.mount) {
    shift(_a.copy(a.mount.rig.bones.body!.matrixWorld))
    _b.copy(_a).invert()
  }
  near.length = 0
  for (const b of others) {
    const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz)
    // (Whoever's middle is inside another is on it: a driver on his wagon.)
    if (d > b.r && d < b.r + 1.1 * scale) near.push({ x: dx, z: dz, r: b.r, h: b.h })
  }
  let wx = 0, wy = 0, wz = 0, tx = 0, ty = 0, tz = 0
  const under = a.sling ? _under : null
  const w = a.sling ? torso.matrixWorld.elements : a.weapon && rig.bones.weapon && rig.bones.weapon.scale.x > 0.5 ? rig.bones.weapon.matrixWorld.elements : null
  if (w && a.sling) {
    const s = a.sling
    wx = w[0]! * s[0] + w[4]! * s[1] + w[8]! * s[2] + w[12]! - a.x; wy = w[1]! * s[0] + w[5]! * s[1] + w[9]! * s[2] + w[13]! - a.ground; wz = w[2]! * s[0] + w[6]! * s[1] + w[10]! * s[2] + w[14]! - a.z
    tx = w[0]! * s[3] + w[4]! * s[4] + w[8]! * s[5] + w[12]! - a.x; ty = w[1]! * s[3] + w[5]! * s[4] + w[9]! * s[5] + w[13]! - a.ground; tz = w[2]! * s[3] + w[6]! * s[4] + w[10]! * s[5] + w[14]! - a.z
    const l = Math.hypot(w[8]!, w[9]!, w[10]!) || 1
    _under[0] = w[8]! / l; _under[1] = w[9]! / l; _under[2] = w[10]! / l
  } else if (w) {
    const [from, to] = a.weapon!
    wx = w[12]! + w[8]! * from - a.x; wy = w[13]! + w[9]! * from - a.ground; wz = w[14]! + w[10]! * from - a.z
    tx = w[12]! + w[8]! * to - a.x; ty = w[13]! + w[9]! * to - a.ground; tz = w[14]! + w[10]! * to - a.z
  }

  if (a.dt > 1e-5) {
    // (Two at the most: under 30 frames a second the cloth hangs a little slower, and a slow device is not made slower.)
    const steps = Math.min(2, Math.max(1, Math.ceil(a.dt / STEP - 0.05)))
    const h = Math.min(a.dt / steps, STEP * 1.1)
    // A start or a stop, once.
    let jx = (c.vx - a.vx) * JOLT, jz = (c.vz - a.vz) * JOLT
    const j = Math.hypot(jx, jz)
    if (j > 1.6) { jx *= 1.6 / j; jz *= 1.6 / j }
    c.vx = a.vx; c.vz = a.vz
    // His own speed as wind, and a breath of air that never quite stops.
    const airX = -a.vx + Math.sin(a.time * 0.7 + c.phase) * 0.35, airZ = -a.vz + Math.cos(a.time * 0.53 + c.phase) * 0.35
    const blow = Math.min(8, Math.hypot(a.vx, a.vz))
    const settle = Math.exp(-1.6 * h)
    for (let s = 0; s < steps; s++) {
      for (let i = COLS; i < NODES; i++) {
        const o = i * 3, r = (i / COLS) | 0
        let vx = (p[o]! - q[o]!) / h * settle + jx, vy = (p[o + 1]! - q[o + 1]!) / h * settle, vz = (p[o + 2]! - q[o + 2]!) / h * settle + jz
        const fast = Math.sqrt(vx * vx + vy * vy + vz * vz)
        if (fast > FAST * scale) { const f = FAST * scale / fast; vx *= f; vy *= f; vz *= f }
        // The cloth's face here, for the wind to stand against.
        const l = (i % COLS ? i - 1 : i) * 3, rr = (i % COLS < COLS - 1 ? i + 1 : i) * 3, u = o - COLS * 3
        const ax = p[rr]! - p[l]!, ay = p[rr + 1]! - p[l + 1]!, az = p[rr + 2]! - p[l + 2]!
        const bx = p[u]! - p[o]!, by = p[u + 1]! - p[o + 1]!, bz = p[u + 2]! - p[o + 2]!
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx
        const nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1
        nx /= nl; ny /= nl; nz /= nl
        const ex = airX - vx, ey = -vy, ez = airZ - vz
        const face = (ex * nx + ey * ny + ez * nz) * GRIP_FACE + Math.sin((a.time - s * h) * (8 + blow) - r * 1.1 + (i % COLS) * 0.9 + c.phase) * blow * 0.55 * (r / ROWS)
        q[o] = p[o]!; q[o + 1] = p[o + 1]!; q[o + 2] = p[o + 2]!
        p[o]! += (vx + (face * nx + ex * GRIP_ALONG) * h) * h
        p[o + 1]! += (vy + (face * ny + ey * GRIP_ALONG - GRAVITY) * h) * h
        p[o + 2]! += (vz + (face * nz + ez * GRIP_ALONG) * h) * h
      }
      jx = jz = 0
      for (let pass = 0; pass < PASSES; pass++) {
        for (let k = 0; k < FROM.length; k++) {
          const I = FROM[k]!, J = TO[k]!
          const dx = p[J]! - p[I]!, dy = p[J + 1]! - p[I + 1]!, dz = p[J + 2]! - p[I + 2]!
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6
          const f = (d - len[k]! * scale) / d, wi = GIVE_A[k]!, wj = GIVE_B[k]!
          p[I]! += dx * f * wi; p[I + 1]! += dy * f * wi; p[I + 2]! += dz * f * wi
          p[J]! -= dx * f * wj; p[J + 1]! -= dy * f * wj; p[J + 2]! -= dz * f * wj
        }
        if (pass !== HALFWAY && pass !== PASSES - 1) continue
        // No thread longer than the cape: what the passes leave over at the hem.
        tether(c, scale * 1.01)
        const e = chest.elements
        for (let i = COLS; i < NODES; i++) {
          const o = i * 3, t = (i % COLS) * 3
          // (The chest's Y as it is scaled: `down` in the figure's own metres, times its size.)
          const dn = -((p[o]! - p[t]!) * e[4]! + (p[o + 1]! - p[t + 1]!) * e[5]! + (p[o + 2]! - p[t + 2]!) * e[6]!) / scale
          const less = c.hang[i]! * scale * CONE - dn
          if (less > 0) { const f = less * 0.5 / scale; p[o]! -= e[4]! * f; p[o + 1]! -= e[5]! * f; p[o + 2]! -= e[6]! * f }
        }
        _was.set(p)
        if (w) offBlade(p, wx, wy, wz, tx, ty, tz, (net.half + 0.03) * scale, under)
        offPlace(p, a)
        offBody(c, n, chest, hips, scale, a)
        // What was in the way moves the cloth and gives it no speed of its own, or a cape springs off a back plate.
        for (let i = COLS * 3; i < NODES * 3; i++) q[i]! += (p[i]! - _was[i]!) * 0.92
      }
      tether(c, scale * 1.12)
    }
  }

  if (!Number.isFinite(p[NODES * 3 - 1]! + p[COLS * 3]!)) { c.on = false; stiff(c); return }

  // ── The bones, in the mesh's own space (whatever moves the figure after this takes them along) ──
  _c.copy(mesh).invert()
  for (let i = 0; i < NODES; i++) {
    const b = c.bones[i]!
    // (The seam is the chest's own, or the collar would tear off it.)
    if (i < COLS) _m.multiplyMatrices(chest, net.bind[i]!)
    else nodeFrame(p, i, scale, hand, _m)
    const e = _m.elements
    e[12]! += a.x; e[13]! += a.ground; e[14]! += a.z
    b.matrix.multiplyMatrices(_c, _m)
    b.matrixWorldNeedsUpdate = true
  }
}
const _under: [number, number, number] = [0, 0, 1]
const _m = new Matrix4(), _chest = new Matrix4(), _hips = new Matrix4()
const _was = new Float64Array(NODES * 3), _seam = new Float64Array(COLS * 3), _at = new Float64Array(3)

/** A bone's bind inverse in the skeleton (looked up once a skeleton). */
const inverses = new WeakMap<Skeleton, Map<Bone, Matrix4>>()
const inverseOf = (sk: Skeleton, b: Bone): Matrix4 => {
  let m = inverses.get(sk)
  if (!m) inverses.set(sk, m = new Map())
  let i = m.get(b)
  if (!i) m.set(b, i = sk.boneInverses[sk.bones.indexOf(b)]!)
  return i
}
