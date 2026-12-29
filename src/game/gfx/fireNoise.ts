import { DataTexture, LinearFilter, RGBAFormat, RepeatWrapping, type Texture } from 'three'

/**
 * ─── What fire is made of (#322) ─────────────────────────────────────────────
 *
 * One small tile of noise that every flame reads: R rolls in large billows, G is finer and torn. It repeats on all sides, so a flame can
 * run over it for ever. Two reads of it cost a weak chip far less than working the noise out for each pixel.
 */
const SIZE = 128

const lattice = (n: number, seed: number): Float32Array => {
  const g = new Float32Array(n * n)
  let s = seed
  for (let i = 0; i < g.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; g[i] = s / 4294967296 }
  return g
}

/** Smooth noise with `n` hills a side, laid `k` strong over `out`. */
const lay = (out: Float32Array, n: number, k: number, seed: number): void => {
  const g = lattice(n, seed)
  for (let y = 0; y < SIZE; y++) {
    const v = (y / SIZE) * n, j = Math.floor(v), fy = v - j, sy = fy * fy * (3 - 2 * fy)
    const a = j * n, b = ((j + 1) % n) * n
    for (let x = 0; x < SIZE; x++) {
      const u = (x / SIZE) * n, i = Math.floor(u), fx = u - i, sx = fx * fx * (3 - 2 * fx), i1 = (i + 1) % n
      const p = g[a + i]! + (g[a + i1]! - g[a + i]!) * sx
      const q = g[b + i]! + (g[b + i1]! - g[b + i]!) * sx
      out[y * SIZE + x]! += (p + (q - p) * sy) * k
    }
  }
}

/** Spread over the whole of 0..255: a sum of noises huddles round its middle. */
const spread = (f: Float32Array): Uint8Array => {
  let lo = Infinity, hi = -Infinity
  for (const v of f) { if (v < lo) lo = v; if (v > hi) hi = v }
  return Uint8Array.from(f, v => Math.round(((v - lo) / (hi - lo)) * 255))
}

export const fireTile = (): Uint8Array => {
  const big = new Float32Array(SIZE * SIZE), fine = new Float32Array(SIZE * SIZE)
  lay(big, 4, 0.55, 11); lay(big, 8, 0.3, 23); lay(big, 16, 0.15, 37)
  lay(fine, 8, 0.45, 53); lay(fine, 16, 0.32, 71); lay(fine, 32, 0.23, 97)
  const r = spread(big), g = spread(fine)
  const out = new Uint8Array(SIZE * SIZE * 4)
  for (let i = 0; i < r.length; i++) { out[i * 4] = r[i]!; out[i * 4 + 1] = g[i]!; out[i * 4 + 3] = 255 }
  return out
}

let tex: DataTexture | null = null
export const fireNoise = (): Texture => {
  if (tex) return tex
  tex = new DataTexture(fireTile(), SIZE, SIZE, RGBAFormat)
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.magFilter = LinearFilter
  tex.minFilter = LinearFilter
  tex.generateMipmaps = false
  tex.needsUpdate = true
  return tex
}

/** How hot fire looks (`h` 0..1) in the colour `c` of the one who set it: deep, its own colour, yellow, nearly white. */
export const FIRE_GLSL = /* glsl */`
uniform sampler2D uFire;
// (At one level of detail: a read that has to compare its neighbours makes the driver work fire out for every shape that is none.)
vec4 fireAt(vec2 p) { return textureLod(uFire, p, 0.0); }
vec3 fireRamp(float h, vec3 c) {
  // (Fire of another hue, the sky drake's violet, burns up to its own pale tone, not to yellow.)
  float cool = smoothstep(0.1, 0.4, c.b);
  vec3 deep = mix(vec3(0.27, 0.014, 0.004), c * 0.22, cool);
  vec3 mid = mix(vec3(1.0, 0.13, 0.008), c, cool);
  vec3 hot = mix(vec3(1.0, 0.47, 0.035), min(c * 0.6 + 0.35, 1.0), cool);
  vec3 top = mix(vec3(1.0, 0.9, 0.52), vec3(1.0), cool);
  vec3 o = mix(deep, mid, smoothstep(0.02, 0.34, h));
  o = mix(o, hot, smoothstep(0.3, 0.62, h));
  return mix(o, top, smoothstep(0.62, 0.95, h));
}
`
