/**
 * ─── Layers that must lie over each other (#300) ─────────────────────────────
 *
 * The kit's parts were each modelled on their own figure, so what covers something there may not cover it on another: a goblin's
 * brow came through every cap and helmet, a fur collar through the shoulder pads (the owner, 2026-12-24). Both are settled by
 * looking out from the middle of the thing (the skull, the shoulder) in every direction and comparing how far each layer reaches.
 */
const AZ = 64
const EL = 32
const at = (a: number, e: number): number => Math.min(EL - 1, Math.max(0, e)) * AZ + ((a % AZ) + AZ) % AZ

export interface Layer { pos: Float32Array; /** Triangles as vertex numbers. */ tris: number[] }

const TAU = Math.PI * 2
const far2 = (p: Float32Array, a: number, b: number): number => { const x = p[a]! - p[b]!, y = p[a + 1]! - p[b + 1]!, z = p[a + 2]! - p[b + 2]!; return x * x + y * y + z * z }
/** `Math.atan2` to a thousandth of a degree, in a third of the time: a level asks a few hundred thousand times while it loads. */
const turn = (y: number, x: number): number => {
  const ax = Math.abs(x), ay = Math.abs(y), hi = Math.max(ax, ay)
  if (hi === 0) return 0
  const q = Math.min(ax, ay) / hi, s = q * q
  let r = ((((((-0.0040540580 * s + 0.0218612288) * s - 0.0559098861) * s + 0.0964200441) * s - 0.1390853351) * s + 0.1994653599) * s - 0.3332985605) * s * q + 0.9999993329 * q
  if (ay > ax) r = Math.PI / 2 - r
  if (x < 0) r = Math.PI - r
  return y < 0 ? -r : r
}

/** How far out a layer reaches in every direction from `c` (0: it is not there). */
export const reachOf = (l: Layer, c: readonly number[], skip: (x: number, y: number, z: number) => boolean = () => false): Float32Array => {
  const out = new Float32Array(AZ * EL)
  const p = l.pos
  for (let t = 0; t < l.tris.length; t += 3) {
    const a = l.tris[t]! * 3, b = l.tris[t + 1]! * 3, d = l.tris[t + 2]! * 3
    const long = Math.sqrt(Math.max(far2(p, a, b), far2(p, b, d), far2(p, d, a)))
    const n = Math.min(24, Math.max(1, Math.ceil(long / 0.008)))
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
      const u = i / n, v = j / n, w = 1 - u - v
      const x = p[a]! * w + p[b]! * u + p[d]! * v, y = p[a + 1]! * w + p[b + 1]! * u + p[d + 1]! * v, z = p[a + 2]! * w + p[b + 2]! * u + p[d + 2]! * v
      if (skip(x, y, z)) continue
      const dx = x - c[0]!, dy = y - c[1]!, dz = z - c[2]!
      const flat = dx * dx + dz * dz
      const r = Math.sqrt(flat + dy * dy)
      const k = at(Math.floor((turn(dx, dz) / TAU + 0.5) * AZ), Math.floor((turn(dy, Math.sqrt(flat)) / Math.PI + 0.5) * EL))
      if (r > out[k]!) out[k] = r
    }
  }
  return out
}
const cell = (x: number, y: number, z: number): number => at(Math.floor((turn(x, z) / TAU + 0.5) * AZ), Math.floor((turn(y, Math.sqrt(x * x + z * z)) / Math.PI + 0.5) * EL))

/** The factors spread over their neighbours and smoothed, so no step shows: `pick` keeps the strongest of them. */
const eased = (s: Float32Array, pick: (a: number, b: number) => number): Float32Array => {
  let g = s
  for (let q = 0; q < 2; q++) {
    const o = new Float32Array(g)
    for (let e = 0; e < EL; e++) for (let a = 0; a < AZ; a++) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) o[at(a, e)] = pick(o[at(a, e)]!, g[at(a + i, e + j)]!)
    g = o
  }
  for (let q = 0; q < 2; q++) {
    const o = new Float32Array(AZ * EL)
    for (let e = 0; e < EL; e++) for (let a = 0; a < AZ; a++) { let v = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) v += g[at(a + i, e + j)]!; o[at(a, e)] = v / 9 }
    g = o
  }
  return g
}

/** Every vertex of `verts` moved along its direction from `c` by the factor there (between the cells' middles, too). */
const scaled = (pos: Float32Array, verts: Iterable<number>, c: readonly number[], s: Float32Array, free: (r: number, k: number) => boolean = () => false, level = false): void => {
  for (const v of verts) {
    const x = pos[v * 3]! - c[0]!, y = pos[v * 3 + 1]! - c[1]!, z = pos[v * 3 + 2]! - c[2]!
    const r = Math.sqrt(x * x + y * y + z * z)
    if (r < 1e-4 || free(r, cell(x, y, z))) continue
    const a = (Math.atan2(x, z) / (2 * Math.PI) + 0.5) * AZ - 0.5, e = (Math.asin(y / r) / Math.PI + 0.5) * EL - 0.5
    const a0 = Math.floor(a), e0 = Math.floor(e), fa = a - a0, fe = e - e0
    const k = (s[at(a0, e0)]! * (1 - fa) + s[at(a0 + 1, e0)]! * fa) * (1 - fe) + (s[at(a0, e0 + 1)]! * (1 - fa) + s[at(a0 + 1, e0 + 1)]! * fa) * fe
    // A hat's rim is widened where it sits, not lifted off the hair under it: only its crown goes up.
    const up = level ? 1 + (k - 1) * Math.min(1, Math.max(0, y / r) ** 2 * 1.6) : k
    pos[v * 3] = c[0]! + x * k; pos[v * 3 + 1] = c[1]! + y * up; pos[v * 3 + 2] = c[2]! + z * k
  }
}

/** Widens `over` wherever `under` would come through it, by at least `gap`. Returns the most it had to give. */
export const clearOf = (over: Layer, overVerts: Iterable<number>, under: Float32Array, c: readonly number[], gap: number): number => {
  const o = reachOf(over, c)
  const s = new Float32Array(AZ * EL).fill(1)
  let most = 1
  for (let k = 0; k < s.length; k++) if (o[k]! > 0 && under[k]! > 0) { s[k] = Math.min(1.5, Math.max(1, (under[k]! + gap) / o[k]!)); most = Math.max(most, s[k]!) }
  if (most > 1) scaled(over.pos, overVerts, c, eased(s, Math.max), undefined, true)
  return most
}

/** Spreads a cape over the back it hangs on: wherever plate or cloth would come through it, it lies `gap` further out. */
export const spreadOver = (cape: Layer, verts: Iterable<number>, body: Float32Array, c: readonly number[], gap: number): number => {
  const o = reachOf(cape, c)
  const s = new Float32Array(AZ * EL).fill(1)
  let most = 1
  for (let k = 0; k < s.length; k++) if (o[k]! > 0 && body[k]! > 0) { s[k] = Math.min(1.4, Math.max(1, (body[k]! + gap) / o[k]!)); most = Math.max(most, s[k]!) }
  if (most > 1) scaled(cape.pos, verts, c, eased(s, Math.max))
  return most
}

/** Draws `under` in wherever it would come through `over` (what hangs far behind it stays). Returns the least factor. */
export const tuckUnder = (under: Layer, underVerts: Iterable<number>, over: Float32Array, c: readonly number[], gap: number, far = 0.09): number => {
  const u = reachOf(under, c)
  const s = new Float32Array(AZ * EL).fill(1)
  let most = 1
  for (let k = 0; k < s.length; k++) if (u[k]! > 0 && over[k]! > 0 && u[k]! < over[k]! + far) { s[k] = Math.max(0.55, Math.min(1, (over[k]! - gap) / u[k]!)); most = Math.min(most, s[k]!) }
  if (most < 1) scaled(under.pos, underVerts, c, eased(s, Math.min), (r, k) => over[k]! > 0 && r > over[k]! + far)
  return most
}
