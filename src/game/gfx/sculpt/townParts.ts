import { Matrix4, Vector3, type Color } from 'three'
import { lc, type Col, type Kit, type Mesher } from '../archKit'
import type { SculptGeo } from './partGeo'

/**
 * ─── The sculpted things of a town (roadmap #310) ────────────────────────────
 *
 * Every prop, house part and piece of furniture is sculpted in Blender (`tools/sculpt/town.py`): a high poly with its light painted
 * in, and a low poly of about the drawn thing's triangles that carries the same paint. The low ones are the game's: one file
 * (`public/models/town.bin`), stamped into the SAME merged kits the drawn things are built into (`archKit.ts`), so a town has as
 * many draws as before.
 *
 * A builder asks for a part by name and draws its own shape where there is none: without the file (or with `VITE_APP_HD_MODELS`
 * off) the whole town is the drawn one, never half of it.
 */

/** One layer of a part (outlined, plain or glowing), ready to be stamped. */
export interface PartLayer {
  pos: Float32Array
  nor: Float32Array
  /** The painted colour of a corner; of one with a role only its shade counts. */
  col: Float32Array
  role: Uint8Array
  shade: Float32Array
  idx: Uint16Array | Uint32Array
}
export interface TownPart { hull: PartLayer | null; detail: PartLayer | null; glow: PartLayer | null }
export type TownParts = ReadonlyMap<string, TownPart>

const LAYERS = ['hull', 'detail', 'glow'] as const

/** A painted corner in a colour of the game's choosing: darks keep their hue, lights lean warm (as `paintTone` does for the cast). */
const tone = (c: Color, s: number, out: Float32Array, o: number): void => {
  if (s < 1) {
    const g = 1 + (1 - s) * 0.32
    out[o] = Math.pow(c.r, g) * s; out[o + 1] = Math.pow(c.g, g) * s; out[o + 2] = Math.pow(c.b, g) * (s + (1 - s) * 0.08)
    return
  }
  const k = s - 1
  out[o] = Math.min(1, c.r * s + k * 0.04); out[o + 1] = Math.min(1, c.g * (1 + k * 0.92) + k * 0.03); out[o + 2] = Math.min(1, c.b * (1 + k * 0.92))
}

export const partOf = (g: SculptGeo): TownPart => {
  const nor = new Float32Array(g.pos.length)
  const P = g.pos, ix = g.index
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t]! * 3, b = ix[t + 1]! * 3, c = ix[t + 2]! * 3
    const ux = P[b]! - P[a]!, uy = P[b + 1]! - P[a + 1]!, uz = P[b + 2]! - P[a + 2]!, vx = P[c]! - P[a]!, vy = P[c + 1]! - P[a + 1]!, vz = P[c + 2]! - P[a + 2]!
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx
    for (const v of [a, b, c]) { nor[v]! += x; nor[v + 1]! += y; nor[v + 2]! += z }
  }
  for (let i = 0; i < nor.length; i += 3) {
    const l = Math.hypot(nor[i]!, nor[i + 1]!, nor[i + 2]!) || 1
    nor[i]! /= l; nor[i + 1]! /= l; nor[i + 2]! /= l
  }
  const out: TownPart = { hull: null, detail: null, glow: null }
  LAYERS.forEach((name, m) => {
    const at = new Map<number, number>(), idx: number[] = []
    for (let t = 0; t < g.mat.length; t++) {
      if (g.mat[t] !== m) continue
      for (let k = 0; k < 3; k++) { const v = ix[t * 3 + k]!; let n = at.get(v); if (n === undefined) { n = at.size; at.set(v, n) } idx.push(n) }
    }
    if (!idx.length) return
    const n = at.size
    const L: PartLayer = { pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), col: new Float32Array(n * 3), role: new Uint8Array(n), shade: new Float32Array(n), idx: n < 65536 ? new Uint16Array(idx) : new Uint32Array(idx) }
    for (const [v, i] of at) {
      for (let k = 0; k < 3; k++) { L.pos[i * 3 + k] = P[v * 3 + k]!; L.nor[i * 3 + k] = nor[v * 3 + k]!; L.col[i * 3 + k] = g.col[v * 3 + k]! }
      L.role[i] = g.role[v]!; L.shade[i] = g.shade[v]!
    }
    out[name] = L
  })
  return out
}

let parts: TownParts | null = null
/** The sculpted things the builders draw with from now on (null: the drawn ones). */
export const setTownParts = (p: TownParts | null): void => { parts = p }
export const townParts = (): TownParts | null => parts
/** Run something that builds in one go with these parts in use (never across an `await`: another builder would get them). */
export const withParts = <T>(p: TownParts | null, fn: () => T): T => {
  const was = parts
  parts = p
  try { return fn() } finally { parts = was }
}
/** Is this part there to be stamped? */
export const hasPart = (id: string): boolean => parts?.has(id) ?? false

export interface Stamp {
  x?: number; y?: number; z?: number; ry?: number
  /** Size, one number or one an axis (a negative x mirrors it). */
  s?: number | readonly [number, number, number]
  /** Where it goes as a whole matrix (then x, y, z, ry and s do not count). */
  m?: Matrix4
  /** The colours of the part's roles. */
  a?: Col; b?: Col; c?: Col
  /** Burnt, dirty: every colour this much darker. */
  dim?: number
  /** Which kit layer the outlined pieces go to: 'detail' leaves the ink out. */
  ink?: boolean
}

const hue = (c: Col | undefined): Color | null => (c === undefined ? null : typeof c === 'string' ? lc(c) : c)
let buf = new Float32Array(3000)

/** Parts that were placed without the colour one of their roles needs: they come out white (#315, the mined ore). A test keeps it empty. */
export const bareParts = new Set<string>()

/** A layer's corners in the colours of this stamp (into `buf`). */
const tint = (L: PartLayer, roles: Array<Color | null>, dim: number, id: string): void => {
  let bare = false
  if (buf.length < L.col.length) buf = new Float32Array(L.col.length)
  for (let i = 0, j = 0; i < L.role.length; i++, j += 3) {
    const c = roles[L.role[i]!]
    if (c) tone(c, L.shade[i]!, buf, j)
    else { buf[j] = L.col[j]!; buf[j + 1] = L.col[j + 1]!; buf[j + 2] = L.col[j + 2]!; if (L.role[i]) bare = true }
    if (dim !== 1) { buf[j]! *= dim; buf[j + 1]! *= dim; buf[j + 2]! *= dim }
  }
  if (bare) bareParts.add(id)
}
const into = (m: Mesher, L: PartLayer, id: string, o: Stamp, roles: Array<Color | null>, dim: number): void => {
  tint(L, roles, dim, id)
  if (o.m) m.pushMatrix(o.m)
  else m.place(o.x ?? 0, o.y ?? 0, o.z ?? 0, o.ry ?? 0, o.s ?? 1)
  m.stamp(L.pos, L.nor, buf, L.idx, id)
  m.pop()
}

/** Put a sculpted part into a kit, under its present transform; false when there is none of that name (draw your own then). */
export const stamp = (k: Kit, id: string, o: Stamp = {}): boolean => {
  const p = parts?.get(id)
  if (!p) return false
  const roles = [null, hue(o.a), hue(o.b), hue(o.c)]
  for (const name of LAYERS) {
    const L = p[name]
    if (L) into(name === 'hull' && o.ink === false ? k.detail : k[name], L, id, o, roles, name === 'glow' ? 1 : o.dim ?? 1)
  }
  return true
}

/** The same into a single mesher (small things that have no outline: an emblem, a mug). */
export const stampOn = (m: Mesher, id: string, o: Stamp = {}): boolean => {
  const p = parts?.get(id)
  if (!p) return false
  const roles = [null, hue(o.a), hue(o.b), hue(o.c)]
  for (const name of LAYERS) if (p[name]) into(m, p[name], id, o, roles, o.dim ?? 1)
  return true
}

const _x = new Vector3(), _y = new Vector3(), _z = new Vector3()
/**
 * The matrix that lays a unit part (x 0..1 along, y across, z up from its back) from `a` to `b`: `w` across, `t` thick, its front
 * looking along `out`.
 */
export const laid = (a: readonly [number, number, number], b: readonly [number, number, number], w: number, t: number, out: readonly [number, number, number] = [0, 0, 1]): Matrix4 => {
  _x.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  const len = _x.length() || 1e-6
  _z.set(out[0], out[1], out[2]).addScaledVector(_x, -_x.dot(_z) / (len * len)).normalize()
  _y.crossVectors(_z, _x).normalize()
  return new Matrix4().makeBasis(_x, _y.multiplyScalar(w), _z.multiplyScalar(t)).setPosition(a[0], a[1], a[2])
}

let bent = new Float32Array(3000), bentN = new Float32Array(3000)
/** Stamp a unit part through `f` (part space to kit space, no mirroring): a patch of shingles on a slope that narrows. */
export const stampBent = (m: Mesher, id: string, f: (x: number, y: number, z: number, out: Vector3) => void, o: Stamp = {}): boolean => {
  const p = parts?.get(id)
  if (!p) return false
  const roles = [null, hue(o.a), hue(o.b), hue(o.c)]
  for (const name of LAYERS) {
    const L = p[name]
    if (!L) continue
    if (bent.length < L.pos.length) { bent = new Float32Array(L.pos.length); bentN = new Float32Array(L.pos.length) }
    for (let i = 0; i < L.pos.length; i += 3) { f(L.pos[i]!, L.pos[i + 1]!, L.pos[i + 2]!, _x); bent[i] = _x.x; bent[i + 1] = _x.y; bent[i + 2] = _x.z }
    bentN.fill(0, 0, L.pos.length)
    for (let t = 0; t < L.idx.length; t += 3) {
      const a = L.idx[t]! * 3, b = L.idx[t + 1]! * 3, c = L.idx[t + 2]! * 3
      _x.set(bent[b]! - bent[a]!, bent[b + 1]! - bent[a + 1]!, bent[b + 2]! - bent[a + 2]!)
      _y.set(bent[c]! - bent[a]!, bent[c + 1]! - bent[a + 1]!, bent[c + 2]! - bent[a + 2]!)
      _z.crossVectors(_x, _y)
      for (const v of [a, b, c]) { bentN[v]! += _z.x; bentN[v + 1]! += _z.y; bentN[v + 2]! += _z.z }
    }
    for (let i = 0; i < L.pos.length; i += 3) { const l = Math.hypot(bentN[i]!, bentN[i + 1]!, bentN[i + 2]!) || 1; bentN[i]! /= l; bentN[i + 1]! /= l; bentN[i + 2]! /= l }
    tint(L, roles, o.dim ?? 1, id)
    m.stamp(bent.subarray(0, L.pos.length), bentN.subarray(0, L.pos.length), buf, L.idx, id)
  }
  return true
}
