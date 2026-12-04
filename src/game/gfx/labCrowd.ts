import {
  BufferAttribute, BufferGeometry, CompressedTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshBasicMaterial, RepeatWrapping,
  RGB_ETC2_Format, RGB_S3TC_DXT1_Format, RGBAFormat, SkinnedMesh, SRGBColorSpace, UnsignedByteType,
  type CompressedPixelFormat, type Material, type Texture
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { outlineMat } from './cel'
import { celTextured } from './cel'
import type { RigView } from './rigs/index'

/**
 * ─── The crowd probe (DEV only, #265) ────────────────────────────────────────
 *
 * What would a fight of twenty characters cost if each were a Tripo3D model instead of the game's procedural rig? Without a
 * single exported file: each rig's own mesh is cut finer, triangle by triangle, to the model's triangle count (the shape and the
 * skinning stay exactly the rig's, so the animator drives it as ever), and painted with a texture of the model's size. The outline
 * hull draws the same finer mesh, as it would a model's.
 *
 * - `rig`:   the game today (vertex colours, no texture).
 * - `dense`: Tripo H3.5 as generated (19,136 triangles), a 2K texture per distinct model.
 * - `lean`:  a model retopologised to a 4,500-triangle budget, one shared 1K texture (the lean plan).
 * - `m3500`, `m3000`, `m2500`: the retopologised budgets, each character put together from its seven parts (body, head, gloves,
 *   boots, cape, weapon, off hand) and MERGED into one mesh once before its first frame (timed), every character on ONE shared 512 px
 *   texture, GPU-compressed (BC1 or ETC2: 4 bits a texel, what a KTX2/Basis file transcodes to).
 * - `parts3000`: the 3,000 budget with the seven parts left as seven meshes (what the merge saves: draw calls).
 */
export type CrowdMode = 'rig' | 'dense' | 'lean' | 'm3500' | 'm3000' | 'm2500' | 'parts3000'

interface ModelSpec { tris: number; tex: number; shared: boolean; compressed?: boolean; parts?: number; merge?: boolean }
export const CROWD_MODES: Record<Exclude<CrowdMode, 'rig'>, ModelSpec> = {
  dense: { tris: 19136, tex: 2048, shared: false },
  lean: { tris: 4500, tex: 1024, shared: true },
  m3500: { tris: 3500, tex: 512, shared: true, compressed: true, parts: 7, merge: true },
  m3000: { tris: 3000, tex: 512, shared: true, compressed: true, parts: 7, merge: true },
  m2500: { tris: 2500, tex: 512, shared: true, compressed: true, parts: 7, merge: true },
  parts3000: { tris: 3000, tex: 512, shared: true, compressed: true, parts: 7, merge: false }
}

/** The GPU-compressed format this renderer can sample (BC1 on desktop GPUs, ETC2 on phones and SwiftShader), or null. */
export const compressedFormat = (has: (ext: string) => boolean): CompressedPixelFormat | null =>
  has('WEBGL_compressed_texture_s3tc') ? RGB_S3TC_DXT1_Format : has('WEBGL_compressed_texture_etc') ? RGB_ETC2_Format : null

/** A compressed texture of `size`² (8 bytes a 4×4 block, every mip level): noise blocks, which decode as noise. */
export const compressedNoise = (size: number, format: CompressedPixelFormat, seed: number): Texture => {
  const mipmaps: Array<{ data: Uint8Array; width: number; height: number }> = []
  let s = (seed * 2654435761) >>> 0 || 1
  for (let w = size; w >= 1; w >>= 1) {
    const blocks = Math.max(1, Math.ceil(w / 4)) ** 2
    const data = new Uint8Array(blocks * 8)
    const u32 = new Uint32Array(data.buffer)
    for (let i = 0; i < u32.length; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; u32[i] = s >>> 0 }
    mipmaps.push({ data, width: w, height: w })
  }
  const t = new CompressedTexture(mipmaps as never, size, size, format)
  t.wrapS = t.wrapT = RepeatWrapping
  t.minFilter = LinearMipmapLinearFilter
  t.magFilter = LinearFilter
  t.generateMipmaps = false
  t.needsUpdate = true
  return t
}

/** What a texture holds on the GPU, in bytes. */
export const textureBytes = (t: Texture): number => {
  const mips = (t as CompressedTexture).mipmaps as Array<{ data: ArrayLike<number> }> | undefined
  if ((t as CompressedTexture).isCompressedTexture && mips?.length) return mips.reduce((n, m) => n + m.data.length, 0)
  const img = t.image as { width: number; height: number }
  return Math.round(img.width * img.height * 4 * (t.generateMipmaps ? 4 / 3 : 1))
}

/** `g` cut into `n` stand-alone parts (contiguous runs of its triangles, each with only its own vertices), as separate files would be. */
export const splitParts = (g: BufferGeometry, n: number): BufferGeometry[] => {
  const index = g.index!
  const tris = index.count / 3
  const names = Object.keys(g.attributes)
  const out: BufferGeometry[] = []
  for (let p = 0; p < n; p++) {
    const t0 = Math.floor((tris * p) / n)
    const t1 = Math.floor((tris * (p + 1)) / n)
    const remap = new Map<number, number>()
    const idx = new Uint32Array((t1 - t0) * 3)
    for (let i = t0 * 3; i < t1 * 3; i++) {
      const v = index.getX(i)
      let m = remap.get(v)
      if (m === undefined) { m = remap.size; remap.set(v, m) }
      idx[i - t0 * 3] = m
    }
    const part = new BufferGeometry()
    for (const name of names) {
      const a = g.attributes[name]!
      const w = a.itemSize
      const arr = new (a.array.constructor as new (n: number) => Float32Array | Uint16Array)(remap.size * w)
      for (const [from, to] of remap) for (let q = 0; q < w; q++) arr[to * w + q] = a.getComponent(from, q)
      part.setAttribute(name, new BufferAttribute(arr, w, a.normalized))
    }
    part.setIndex(new BufferAttribute(idx, 1))
    part.computeBoundingSphere()
    out.push(part)
  }
  return out
}

const HIDDEN = new MeshBasicMaterial({ visible: false })

/** How long the merges took (ms), summed since the last read. */
export let mergeMs = 0
export const takeMergeMs = (): number => { const m = mergeMs; mergeMs = 0; return m }

const SKIN = new Set(['skinIndex', 'skinWeight'])

/**
 * The same surface in about `target` triangles: each triangle becomes a k×k grid of smaller ones (k mixed across the triangles to
 * land on the target). Positions, normals and colours are interpolated, so nothing moves; every vertex keeps its triangle's bone
 * (a rig part is skinned to one bone, so its three corners agree). A uv is added for the texture.
 */
export const densify = (src: BufferGeometry, target: number): BufferGeometry => {
  const index = src.index
  const pos = src.attributes.position!
  const triCount = index ? index.count / 3 : pos.count / 3
  const corner = (t: number, c: number): number => (index ? index.getX(t * 3 + c) : t * 3 + c)
  const r = Math.max(1, target / triCount)
  const lo = Math.max(1, Math.floor(Math.sqrt(r)))
  const hi = lo + 1
  const f = lo * lo >= r ? 0 : (r - lo * lo) / (hi * hi - lo * lo)
  const ks = new Uint8Array(triCount)
  let acc = 0
  let verts = 0
  let tris = 0
  const triStart = new Uint32Array(triCount + 1)
  for (let t = 0; t < triCount; t++) {
    acc += f
    let k = lo
    if (acc >= 1) { acc -= 1; k = hi }
    ks[t] = k
    triStart[t] = tris
    verts += ((k + 1) * (k + 2)) / 2
    tris += k * k
  }
  triStart[triCount] = tris

  const names = Object.keys(src.attributes)
  const out: Record<string, Float32Array | Uint16Array> = {}
  for (const n of names) {
    const a = src.attributes[n]!
    out[n] = a.array instanceof Uint16Array ? new Uint16Array(verts * a.itemSize) : new Float32Array(verts * a.itemSize)
  }
  const uv = new Float32Array(verts * 2)
  const idx = new Uint32Array(tris * 3)
  let v = 0
  let ii = 0
  for (let t = 0; t < triCount; t++) {
    const k = ks[t]!
    const A = corner(t, 0)
    const B = corner(t, 1)
    const C = corner(t, 2)
    // Each triangle gets its own spot of the texture (a model's atlas is sampled all over, not at one texel).
    const u0 = (t * 0.6180339) % 1
    const v0 = (t * 0.3819660) % 1
    const base = v
    const at = (i: number, j: number): number => base + (j * (2 * k + 3 - j)) / 2 + i
    for (let j = 0; j <= k; j++) {
      for (let i = 0; i <= k - j; i++) {
        const b = i / k
        const c = j / k
        const a = 1 - b - c
        for (const n of names) {
          const s = src.attributes[n]!
          const o = out[n]!
          const w = s.itemSize
          for (let q = 0; q < w; q++) {
            o[v * w + q] = SKIN.has(n)
              ? s.getComponent(A, q)
              : s.getComponent(A, q) * a + s.getComponent(B, q) * b + s.getComponent(C, q) * c
          }
        }
        uv[v * 2] = u0 + b * 0.02
        uv[v * 2 + 1] = v0 + c * 0.02
        v++
      }
    }
    for (let j = 0; j < k; j++) {
      for (let i = 0; i < k - j; i++) {
        idx[ii++] = at(i, j); idx[ii++] = at(i + 1, j); idx[ii++] = at(i, j + 1)
        if (i + j < k - 1) { idx[ii++] = at(i + 1, j); idx[ii++] = at(i + 1, j + 1); idx[ii++] = at(i, j + 1) }
      }
    }
  }

  const g = new BufferGeometry()
  for (const n of names) {
    const s = src.attributes[n]!
    g.setAttribute(n, new BufferAttribute(out[n]!, s.itemSize, s.normalized))
  }
  g.setAttribute('uv', new BufferAttribute(uv, 2))
  g.setIndex(new BufferAttribute(idx, 1))
  for (const gr of src.groups) {
    const t0 = gr.start / 3
    const t1 = Math.min(triCount, (gr.start + gr.count) / 3)
    g.addGroup(triStart[t0]! * 3, (triStart[t1]! - triStart[t0]!) * 3, gr.materialIndex)
  }
  g.computeBoundingSphere()
  return g
}

/** A texture of `size`² full of noise (so its upload, its mip chain and its sampling cost what a painted one would). */
export const noiseTexture = (size: number, seed: number): Texture => {
  const data = new Uint8Array(size * size * 4)
  const u32 = new Uint32Array(data.buffer)
  let s = (seed * 2654435761) >>> 0 || 1
  for (let i = 0; i < u32.length; i++) {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5
    u32[i] = (s | 0xff000000) >>> 0
  }
  const t = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType)
  t.wrapS = t.wrapT = RepeatWrapping
  t.minFilter = LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.colorSpace = SRGBColorSpace
  t.needsUpdate = true
  return t
}

/**
 * Dress a rig as a model of `mode`. `geos` and `texes` cache per distinct look (copies of one look share a model, as they
 * would share a file). Returns what it made, to be disposed.
 */
export const dressAsModel = (
  v: RigView, key: string, mode: Exclude<CrowdMode, 'rig'>,
  geos: Map<string, BufferGeometry>, texes: Map<string, Texture>, format: CompressedPixelFormat | null = null
): Material[] => {
  const m = CROWD_MODES[mode]
  const rig = v.rig
  const tk = m.shared ? `shared${m.tex}` : key
  let tex = texes.get(tk)
  if (!tex) {
    tex = m.compressed && format !== null ? compressedNoise(m.tex, format, texes.size + 1) : noiseTexture(m.tex, texes.size + 1)
    texes.set(tk, tex)
  }
  const mat = celTextured(tex)
  if (!m.parts) {
    let g = geos.get(key)
    if (!g) { g = densify(rig.mesh.geometry, m.tris); geos.set(key, g) }
    rig.mesh.geometry = g
    if (rig.outline) rig.outline.geometry = g
    rig.mesh.material = Array.isArray(rig.mesh.material) ? [mat, rig.glowMaterial] : mat
    return [mat]
  }
  // The character's seven parts, as their files would arrive (shared by every copy of the look).
  let parts = geos.get(`${key}#p0`) ? Array.from({ length: m.parts }, (_, i) => geos.get(`${key}#p${i}`)!) : null
  if (!parts) {
    parts = splitParts(densify(rig.mesh.geometry, m.tris), m.parts)
    parts.forEach((p, i) => geos.set(`${key}#p${i}`, p))
  }
  if (m.merge) {
    // Once, before the first frame: the parts into one mesh (one draw, one outline draw), as an equip change would.
    const t0 = performance.now()
    const merged = mergeGeometries(parts, false)!
    mergeMs += performance.now() - t0
    geos.set(`${key}#m${geos.size}`, merged)
    rig.mesh.geometry = merged
    if (rig.outline) rig.outline.geometry = merged
    rig.mesh.material = mat
    return [mat]
  }
  // Unmerged: each part its own mesh and its own outline, on the rig's skeleton.
  rig.mesh.material = HIDDEN
  if (rig.outline) rig.outline.material = HIDDEN
  const line = outlineMat()
  for (const p of parts) {
    const body = new SkinnedMesh(p, mat)
    body.bind(rig.mesh.skeleton, rig.mesh.bindMatrix)
    body.frustumCulled = false
    const hull = new SkinnedMesh(p, line)
    hull.bind(rig.mesh.skeleton, rig.mesh.bindMatrix)
    hull.frustumCulled = false
    hull.renderOrder = -1
    rig.root.add(body, hull)
  }
  return [mat, line]
}
