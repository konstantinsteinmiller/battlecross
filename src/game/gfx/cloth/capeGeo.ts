import { Matrix4 } from 'three'
import type { SculptGeo } from '../sculpt/partGeo'

/**
 * ─── A sculpted cape as cloth: its net (#302) ────────────────────────────────
 *
 * The cape of a sculpt hung on two stiff bones. Here it is laid over a net of COLS × ROWS nodes, measured off the cape itself, and
 * every node is a bone: `capeSim.ts` moves the nodes as cloth, and the sculpt (its folds, its hem, its thickness, its ink) follows
 * by plain skinning. So a cloth cape is no draw call, no shader and no geometry of its own per figure.
 *
 *   net      row 0 is the seam at the shoulders and rides the chest; the nodes lie in the middle of the cape's thickness
 *   weights  each corner rides the four nodes round it (bilinear), so the cloth bends smoothly between them
 *   edges    a low-poly cape has edges longer than a fold: those are halved, or the body would come through a flat triangle
 */
export const COLS = 5
export const ROWS = 7
export const NODES = COLS * ROWS
export const CLOTH_BONES: readonly string[] = Array.from({ length: NODES }, (_, i) => `cloth${i}`)

/** The seam: the drawn cape's pivot at the shoulders (`humanoid.ts`), above which it is sewn to the chest. */
const SEAM_Y = 0.77
/** Edges longer than this (m) are halved, twice at the most. (0.1 clips no less, measured on five figures, and adds three times the triangles.) */
const LONG = 0.2

export interface CapeNet {
  /** The nodes at rest, bind pose (model space), row by row from the seam. */
  rest: Float32Array
  /** The nodes' frames there, and their inverses (the bones' bind). */
  bind: Matrix4[]
  inverse: Matrix4[]
  /** Half the cloth's thickness. */
  half: number
}

const isCape = (name: string): boolean => name === 'cape' || name === 'cape2'

/** How much of a vertex hangs on the cape's bones. */
const capeShares = (g: SculptGeo): Float32Array => {
  const on = g.joints.map(isCape)
  const out = new Float32Array(g.pos.length / 3)
  for (let i = 0; i < out.length; i++) for (let k = i * 4; k < i * 4 + 4; k++) if (on[g.joint[k]!]) out[i]! += g.weight[k]!
  return out
}

/** Halves the cape's long edges. Both triangles on an edge decide alike (by its ends), so the shell stays closed. */
const halved = (g: SculptGeo, share: Float32Array): { g: SculptGeo; share: Float32Array; cut: boolean } => {
  const nv = share.length
  const index: number[] = [], mat: number[] = []
  /** The ends of each new vertex, in pairs. */
  const ends: number[] = []
  const mids = new Map<number, number>()
  const mid = (a: number, b: number): number => {
    if (!(share[a]! > 0 && share[b]! > 0)) return -1
    if (Math.hypot(g.pos[a * 3]! - g.pos[b * 3]!, g.pos[a * 3 + 1]! - g.pos[b * 3 + 1]!, g.pos[a * 3 + 2]! - g.pos[b * 3 + 2]!) <= LONG) return -1
    const lo = Math.min(a, b), hi = Math.max(a, b), key = lo * nv + hi
    let m = mids.get(key)
    if (m === undefined) {
      mids.set(key, m = nv + ends.length / 2)
      ends.push(lo, hi)
    }
    return m
  }
  for (let t = 0; t < g.index.length; t += 3) {
    const v = [g.index[t]!, g.index[t + 1]!, g.index[t + 2]!] as const
    const m = [mid(v[0], v[1]), mid(v[1], v[2]), mid(v[2], v[0])] as const
    const n = m.filter(x => x >= 0).length
    if (n === 0) { index.push(v[0], v[1], v[2]); mat.push(g.mat[t / 3]!); continue }
    const add = (...tri: number[]): void => { index.push(...tri); for (let k = 0; k < tri.length; k += 3) mat.push(g.mat[t / 3]!) }
    if (n === 3) add(v[0], m[0], m[2], m[0], v[1], m[1], m[2], m[1], v[2], m[0], m[1], m[2])
    else {
      // Turned so that the first edge is cut (and, of two, the second as well).
      const r = n === 1 ? m.findIndex(x => x >= 0) : (m.findIndex(x => x < 0) + 1) % 3
      const a = v[r]!, b = v[(r + 1) % 3]!, c = v[(r + 2) % 3]!, ab = m[r]!, bc = m[(r + 1) % 3]!
      if (n === 1) add(a, ab, c, ab, b, c)
      else add(ab, b, bc, a, ab, bc, a, bc, c)
    }
  }
  if (!ends.length) return { g, share, cut: false }
  const all = nv + ends.length / 2
  /** An attribute with the new vertices behind the old: the mean of their ends, or the first one's own. */
  const grown = <A extends Float32Array | Uint16Array>(old: A, size: number, out: A, mean: boolean): A => {
    out.set(old)
    for (let i = 0; i < ends.length; i += 2) for (let k = 0; k < size; k++) {
      const a = old[ends[i]! * size + k]!
      out[(nv + i / 2) * size + k] = mean ? (a + old[ends[i + 1]! * size + k]!) / 2 : a
    }
    return out
  }
  return {
    cut: true, share: grown(share, 1, new Float32Array(all), true),
    g: {
      ...g, pos: grown(g.pos, 3, new Float32Array(all * 3), true), role: grown(g.role, 1, new Float32Array(all), false),
      shade: grown(g.shade, 1, new Float32Array(all), true), col: grown(g.col, 3, new Float32Array(all * 3), true),
      // (Their bones are the net's in a moment.)
      joint: grown(g.joint, 4, new Uint16Array(all * 4), false), weight: grown(g.weight, 4, new Float32Array(all * 4), false),
      index: new Uint32Array(index), mat: new Uint8Array(mat)
    }
  }
}

/** A node's frame from its neighbours, and its place: Y up the cloth, X across it, Z off its face, `s` long. The same at rest and in motion.
 *  `hand`: -1 where the figure is drawn mirrored, as every rig is, or its cape is inside out. */
export const nodeFrame = (p: ArrayLike<number>, i: number, s: number, hand: number, out: Matrix4): Matrix4 => {
  const c = i % COLS, o = i * 3
  const l = c > 0 ? o - 3 : o, r = c < COLS - 1 ? o + 3 : o, u = i >= COLS ? o - COLS * 3 : o, d = i < NODES - COLS ? o + COLS * 3 : o
  const ax = p[r]! - p[l]!, ay = p[r + 1]! - p[l + 1]!, az = p[r + 2]! - p[l + 2]!
  let vx = p[u]! - p[d]!, vy = p[u + 1]! - p[d + 1]!, vz = p[u + 2]! - p[d + 2]!
  const vl = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1
  vx /= vl; vy /= vl; vz /= vl
  let nx = ay * vz - az * vy, ny = az * vx - ax * vz, nz = ax * vy - ay * vx
  const nl = Math.sqrt(nx * nx + ny * ny + nz * nz)
  if (nl < 1e-9) { nx = ny = 0; nz = 1 } else { nx /= nl; ny /= nl; nz /= nl }
  const z = s * hand
  return out.set(
    (vy * nz - vz * ny) * s, vx * s, nx * z, p[o]!, (vz * nx - vx * nz) * s, vy * s, ny * z, p[o + 1]!, (vx * ny - vy * nx) * s, vz * s, nz * z, p[o + 2]!, 0, 0, 0, 1
  )
}

/** The net of a sculpt's cape and the sculpt bound to it; null for whoever has none. */
export const clothCape = (src: SculptGeo): { geo: SculptGeo; net: CapeNet } | null => {
  let share = capeShares(src)
  if (!share.some(s => s > 0.5)) return null
  let g = src
  for (let q = 0; q < 2; q++) { const h = halved(g, share); if (!h.cut) break; g = h.g; share = h.share }

  // The cape's surface as points: its hem, how wide it is at each height, and where its middle lies.
  const pts: number[] = []
  for (let t = 0; t < g.index.length; t += 3) {
    const a = g.index[t]!, b = g.index[t + 1]!, c = g.index[t + 2]!
    if (!(share[a]! > 0 && share[b]! > 0 && share[c]! > 0)) continue
    // (A point every three centimetres or so.)
    const far = Math.max(Math.hypot(g.pos[a * 3]! - g.pos[b * 3]!, g.pos[a * 3 + 1]! - g.pos[b * 3 + 1]!), Math.hypot(g.pos[a * 3]! - g.pos[c * 3]!, g.pos[a * 3 + 1]! - g.pos[c * 3 + 1]!), Math.hypot(g.pos[b * 3]! - g.pos[c * 3]!, g.pos[b * 3 + 1]! - g.pos[c * 3 + 1]!))
    const n = Math.max(1, Math.ceil(far / 0.03))
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
      const u = i / n, v = j / n, w = 1 - u - v
      for (let k = 0; k < 3; k++) pts.push(g.pos[a * 3 + k]! * w + g.pos[b * 3 + k]! * u + g.pos[c * 3 + k]! * v)
    }
  }
  let hem = Infinity
  for (let i = 1; i < pts.length; i += 3) hem = Math.min(hem, pts[i]!)
  const step = (SEAM_Y - hem) / (ROWS - 1)
  const wide = new Float32Array(ROWS)
  for (let i = 0; i < pts.length; i += 3) {
    const r = Math.round((SEAM_Y - pts[i + 1]!) / step)
    if (r >= 0 && r < ROWS) wide[r] = Math.max(wide[r]!, Math.abs(pts[i]!))
  }
  // (A torn hem ends in a point or two: it is as wide as the row over it.)
  for (let r = 1; r < ROWS; r++) wide[r] = Math.max(wide[r]!, wide[r - 1]! * 0.92)
  const rest = new Float32Array(NODES * 3)
  let half = 0, seen = 0
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x = (c / (COLS - 1) * 2 - 1) * wide[r]!, y = SEAM_Y - r * step
    let s = 0, z = 0, zz = 0
    for (let i = 0; i < pts.length; i += 3) {
      const d = (pts[i]! - x) * (pts[i]! - x) + (pts[i + 1]! - y) * (pts[i + 1]! - y)
      const w = d > 0.02 ? 1e-9 : Math.exp(d / -0.0018)
      s += w; z += w * pts[i + 2]!; zz += w * pts[i + 2]! * pts[i + 2]!
    }
    z /= s
    rest.set([x, y, z], (r * COLS + c) * 3)
    if (r > 1) { half += Math.sqrt(Math.max(0, zz / s - z * z)); seen++ }
  }

  const n = share.length
  const joints = [...g.joints, ...CLOTH_BONES]
  const at = g.joints.length
  const joint = g.joint.slice(), weight = g.weight.slice()
  for (let i = 0; i < n; i++) {
    if (!(share[i]! > 0)) continue
    const row = Math.min(ROWS - 1, Math.max(0, (SEAM_Y - g.pos[i * 3 + 1]!) / step))
    const r = Math.min(ROWS - 2, Math.floor(row)), fr = row - r
    const w = wide[r]! * (1 - fr) + wide[r + 1]! * fr
    const u = Math.min(COLS - 1, Math.max(0, (g.pos[i * 3]! / w + 1) / 2 * (COLS - 1)))
    const c = Math.min(COLS - 2, Math.floor(u)), fc = u - c
    // What was sewn to the chest goes to the seam, which rides it.
    const down = r === 0 ? fr * share[i]! : fr
    const o = i * 4
    joint[o] = at + r * COLS + c; weight[o] = (1 - down) * (1 - fc)
    joint[o + 1] = at + r * COLS + c + 1; weight[o + 1] = (1 - down) * fc
    joint[o + 2] = at + (r + 1) * COLS + c; weight[o + 2] = down * (1 - fc)
    joint[o + 3] = at + (r + 1) * COLS + c + 1; weight[o + 3] = down * fc
  }
  const bind: Matrix4[] = [], inverse: Matrix4[] = []
  for (let i = 0; i < NODES; i++) {
    const m = nodeFrame(rest, i, 1, 1, new Matrix4())
    bind.push(m)
    inverse.push(m.clone().invert())
  }
  return { geo: { ...g, joints, joint, weight }, net: { rest, bind, inverse, half: half / Math.max(1, seen) } }
}
