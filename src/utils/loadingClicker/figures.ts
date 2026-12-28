/**
 * The loader's figures: the game's own low-poly hero, goblin and treant with a few key poses, written as short text by
 * `tools/loader-figures/encode.py` (one printable character a value) so they travel inside index.html. This reads them back.
 * No DOM, no GL: unit-tested alone.
 */
export type FigureName = 'hero' | 'goblin' | 'treant'
/** `[triangles, points, bones, poses]`, then the streams: indices, x, y, z, two bones and their share, colours, the poses, the palette. */
export type FigureData = [number[], ...string[]]

export interface Figure {
  bones: number
  /** Fifteen floats a corner: place, normal, the ink's normal, two bones and the second one's share, colour. */
  corners: Float32Array
  count: number
  /** A pose: seven floats a bone (its turn as a quaternion, its shift). */
  poses: Float32Array[]
}

// The alphabet leaves out what HTML, a template string or JSON would have to escape.
let alphabet = ''
for (let c = 40; c < 127; c++) if (!'\\<`$'.includes(String.fromCharCode(c))) alphabet += String.fromCharCode(c)
const ESCAPE = alphabet.length - 1
const CODE = new Uint8Array(128)
for (let i = 0; i <= ESCAPE; i++) CODE[alphabet.charCodeAt(i)] = i

const values = (s: string): Uint16Array => {
  const out = new Uint16Array(s.length)
  let n = 0
  for (let i = 0; i < s.length; i++) {
    let v = CODE[s.charCodeAt(i)]!
    // A large value: two more characters.
    if (v === ESCAPE) v = ESCAPE + CODE[s.charCodeAt(++i)]! * (ESCAPE + 1) + CODE[s.charCodeAt(++i)]!
    out[n++] = v
  }
  return out.subarray(0, n)
}
const signed = (v: number): number => (v & 1 ? -(v + 1) / 2 : v / 2)

const readPoses = (bones: number, n: number, streams: string[]): Float32Array[] => {
  const q = streams.map(values)
  const poses = Array.from({ length: n }, () => new Float32Array(bones * 7))
  for (let b = 0, i = 0; b < bones; b++) {
    const at = [0, 0, 0, 0, 0, 0]
    for (let k = 0; k < n; k++, i++) {
      for (let c = 0; c < 6; c++) at[c]! += signed(q[c]![i]!)
      const [x, y, z] = [at[0]! / 110, at[1]! / 110, at[2]! / 110]
      poses[k]!.set([x, y, z, Math.sqrt(Math.max(0, 1 - x * x - y * y - z * z)), at[3]! / 200, at[4]! / 200, at[5]! / 200], b * 7)
    }
  }
  return poses
}

/** Never 0: it is divided by. (`Math.hypot` is many times slower, and this runs while the game starts.) */
const length = (x: number, y: number, z: number): number => Math.sqrt(x * x + y * y + z * z) || 1

/** Two corners share a normal when their faces meet flatter than this. */
const SOFT = 0.35

export const readFigure = (data: FigureData): Figure => {
  const [[tris, points, bones, poses], index, xs, ys, zs, b0s, b1s, shares, colours, ...rest] = data as unknown as [[number, number, number, number], ...string[]]
  const n3 = tris * 3
  const S = values(index!)
  const axes = [values(xs!), values(ys!), values(zs!)]
  const q = new Int16Array(points * 3)
  const pos = new Float32Array(points * 3)
  const T = new Uint16Array(n3)
  const sum = [0, 0, 0]
  // An index of 0 is a new point, guessed from the triangle's known corners; anything else counts back from the newest.
  for (let t = 0, high = 0; t < n3; t += 3) {
    let known = 0
    sum[0] = sum[1] = sum[2] = 0
    for (let e = 0; e < 3; e++) {
      const back = S[t + e]!
      const v = back ? high - back : high++
      if (!back) {
        for (let c = 0; c < 3; c++) {
          const guess = known ? Math.floor(sum[c]! / known) : v ? q[v * 3 - 3 + c]! : 0
          q[v * 3 + c] = guess + signed(axes[c]![v]!)
          pos[v * 3 + c] = q[v * 3 + c]! / 360
        }
      }
      known++
      for (let c = 0; c < 3; c++) sum[c]! += q[v * 3 + c]!
      T[t + e] = v
    }
  }
  // Face normals; from them one round normal a point (the ink) and one a corner (soft over flat edges, hard over sharp ones).
  const face = new Float32Array(n3)
  const size = new Float32Array(tris)
  const ink = new Float32Array(points * 3)
  const head = new Int16Array(points).fill(-1)
  const next = new Int16Array(n3)
  for (let t = 0; t < n3; t += 3) {
    const a = T[t]! * 3, b = T[t + 1]! * 3, c = T[t + 2]! * 3
    const ax = pos[a]!, ay = pos[a + 1]!, az = pos[a + 2]!
    const ux = pos[b]! - ax, uy = pos[b + 1]! - ay, uz = pos[b + 2]! - az
    const wx = pos[c]! - ax, wy = pos[c + 1]! - ay, wz = pos[c + 2]! - az
    face[t] = uy * wz - uz * wy
    face[t + 1] = uz * wx - ux * wz
    face[t + 2] = ux * wy - uy * wx
    size[t / 3] = length(face[t]!, face[t + 1]!, face[t + 2]!)
    for (let k = 0; k < 3; k++) {
      const v = T[t + k]!
      next[t + k] = head[v]!
      head[v] = t + k
      for (let i = 0; i < 3; i++) ink[v * 3 + i]! += face[t + i]!
    }
  }
  const [B0, B1, W, C] = [values(b0s!), values(b1s!), values(shares!), values(colours!)]
  const palette = Float32Array.from(rest[6]!, h => parseInt(h, 16) / 15)
  const corners = new Float32Array(n3 * 15)
  for (let i = 0, o = 0; i < n3; i++, o += 15) {
    const v = T[i]!
    const f = i - (i % 3)
    const fx = face[f]!, fy = face[f + 1]!, fz = face[f + 2]!, soft = SOFT * size[f / 3]!
    let a = 0, b = 0, c = 0
    for (let e = head[v]!; e >= 0; e = next[e]!) {
      const g = e - (e % 3)
      if (fx * face[g]! + fy * face[g + 1]! + fz * face[g + 2]! <= soft * size[g / 3]!) continue
      a += face[g]!; b += face[g + 1]!; c += face[g + 2]!
    }
    const l = length(a, b, c)
    const m = length(ink[v * 3]!, ink[v * 3 + 1]!, ink[v * 3 + 2]!)
    corners[o + 3] = a / l; corners[o + 4] = b / l; corners[o + 5] = c / l
    for (let k = 0; k < 3; k++) {
      corners[o + k] = pos[v * 3 + k]!
      corners[o + 6 + k] = ink[v * 3 + k]! / m
      corners[o + 12 + k] = palette[C[f / 3]! * 3 + k]!
    }
    corners[o + 9] = B0[v]!; corners[o + 10] = B1[v]!; corners[o + 11] = W[v]! / 8
  }
  return { bones: bones!, corners, count: n3, poses: readPoses(bones!, poses!, rest.slice(0, 6)) }
}

/** The bones between two poses, as the shader takes them: three rows of a matrix each. */
export const blend = (a: Float32Array, b: Float32Array, t: number, out: Float32Array): Float32Array => {
  for (let i = 0, o = 0; i < a.length; i += 7, o += 12) {
    // The shorter way round.
    const s = a[i]! * b[i]! + a[i + 1]! * b[i + 1]! + a[i + 2]! * b[i + 2]! + a[i + 3]! * b[i + 3]! < 0 ? -t : t
    const r = 1 - t
    let x = a[i]! * r + b[i]! * s, y = a[i + 1]! * r + b[i + 1]! * s, z = a[i + 2]! * r + b[i + 2]! * s, w = a[i + 3]! * r + b[i + 3]! * s
    const l = Math.sqrt(x * x + y * y + z * z + w * w) || 1
    x /= l; y /= l; z /= l; w /= l
    out[o] = 1 - 2 * (y * y + z * z); out[o + 1] = 2 * (x * y - z * w); out[o + 2] = 2 * (x * z + y * w); out[o + 3] = a[i + 4]! * r + b[i + 4]! * t
    out[o + 4] = 2 * (x * y + z * w); out[o + 5] = 1 - 2 * (x * x + z * z); out[o + 6] = 2 * (y * z - x * w); out[o + 7] = a[i + 5]! * r + b[i + 5]! * t
    out[o + 8] = 2 * (x * z - y * w); out[o + 9] = 2 * (y * z + x * w); out[o + 10] = 1 - 2 * (x * x + y * y); out[o + 11] = a[i + 6]! * r + b[i + 6]! * t
  }
  return out
}
