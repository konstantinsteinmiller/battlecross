import type { Slice } from '../../engine/slicer'
import type { SculptGeo } from './partGeo'

/**
 * ─── The low-poly cast in one small file (#300) ──────────────────────────────
 *
 * What the game loads: every low-poly sculpt and the kit's low-poly parts as plain numbers, a fifth of the GLBs' size and read
 * without a glTF loader. `tests/ui/sculptPack.test.ts` writes it (`SCULPT_PACK_WRITE=1`) from Blender's files and fails when it is
 * older than they are.
 *
 *   'BCS1', u32 length of the JSON, the JSON (per model: name, joints, vertices, triangles, scale), then per model, each on its own:
 *   positions i16 ×3 (x's, y's, z's; ÷ 32767 × scale), roles u8, shades u8 (÷ 100), colours u8 ×3 (square roots of linear), joints u8 ×4,
 *   weights u8 ×4 (÷ 255), indices i16 (each the difference to the one before), materials u8 a triangle.
 *
 * The file is gzipped (`readPack.ts` reads it back).
 */
interface Entry { id: string; joints: string[]; v: number; t: number; s: number }
const bytesOf = (e: Entry): number => e.v * (6 + 1 + 1 + 3 + 4 + 4) + e.t * 7
const u8 = (x: number): number => Math.max(0, Math.min(255, Math.round(x)))

export const packSculpts = (models: Iterable<[string, SculptGeo]>): Uint8Array => {
  const entries: Entry[] = [], geos: SculptGeo[] = []
  for (const [id, g] of models) {
    const v = g.pos.length / 3
    if (v > 32767) throw new Error(`[sculpt] ${id}: too many vertices to pack`)
    let s = 0
    for (const x of g.pos) s = Math.max(s, Math.abs(x))
    entries.push({ id, joints: g.joints, v, t: g.index.length / 3, s: Math.ceil(s * 1e4) / 1e4 })
    geos.push(g)
  }
  let json = JSON.stringify(entries)
  json += ' '.repeat((4 - json.length % 4) % 4)
  const head = new TextEncoder().encode(json)
  const out = new Uint8Array(8 + head.length + entries.reduce((n, e) => n + bytesOf(e), 0))
  const view = new DataView(out.buffer)
  out.set([66, 67, 83, 49]); view.setUint32(4, head.length, true); out.set(head, 8)
  let o = 8 + head.length
  geos.forEach((g, m) => {
    const { v, t, s } = entries[m]!
    for (let k = 0; k < 3; k++) for (let i = 0; i < v; i++, o += 2) view.setInt16(o, Math.round(g.pos[i * 3 + k]! / s * 32767), true)
    for (let i = 0; i < v; i++) out[o++] = g.role[i]!
    for (let i = 0; i < v; i++) out[o++] = u8(g.shade[i]! * 100)
    // (Only a 'fixed' vertex keeps its own colour.)
    for (let k = 0; k < 3; k++) for (let i = 0; i < v; i++) out[o++] = g.role[i] ? 0 : u8(Math.sqrt(Math.max(0, g.col[i * 3 + k]!)) * 255)
    for (let k = 0; k < 4; k++) for (let i = 0; i < v; i++) out[o++] = g.joint[i * 4 + k]!
    for (let k = 0; k < 4; k++) for (let i = 0; i < v; i++) out[o++] = u8(g.weight[i * 4 + k]! * 255)
    let was = 0
    for (const i of g.index) { view.setInt16(o, i - was, true); was = i; o += 2 }
    for (let i = 0; i < t; i++) out[o++] = g.mat[i]!
  })
  return out
}

/** One model after another, so that a caller may let the page breathe in between (`unpackGently`). */
function * models (bytes: Uint8Array): Generator<SculptGeo> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (view.getUint32(0, true) !== 0x31534342) throw new Error('[sculpt] not a pack of sculpts')
  const n = view.getUint32(4, true)
  const entries = JSON.parse(new TextDecoder().decode(bytes.subarray(8, 8 + n))) as Entry[]
  let o = 8 + n
  for (const { id, joints, v, t, s } of entries) {
    const g: SculptGeo = {
      id, joints, pos: new Float32Array(v * 3), role: new Float32Array(v), shade: new Float32Array(v), col: new Float32Array(v * 3).fill(1),
      joint: new Uint16Array(v * 4), weight: new Float32Array(v * 4), index: new Uint32Array(t * 3), mat: new Uint8Array(t)
    }
    for (let k = 0; k < 3; k++) for (let i = 0; i < v; i++, o += 2) g.pos[i * 3 + k] = view.getInt16(o, true) / 32767 * s
    for (let i = 0; i < v; i++) g.role[i] = bytes[o++]!
    for (let i = 0; i < v; i++) g.shade[i] = bytes[o++]! / 100
    for (let k = 0; k < 3; k++) for (let i = 0; i < v; i++) { const c = bytes[o++]! / 255; if (!g.role[i]) g.col[i * 3 + k] = c * c }
    for (let k = 0; k < 4; k++) for (let i = 0; i < v; i++) g.joint[i * 4 + k] = bytes[o++]!
    for (let k = 0; k < 4; k++) for (let i = 0; i < v; i++) g.weight[i * 4 + k] = bytes[o++]! / 255
    for (let i = 0; i < v; i++) {
      const w = g.weight[i * 4]! + g.weight[i * 4 + 1]! + g.weight[i * 4 + 2]! + g.weight[i * 4 + 3]!
      if (w > 0) for (let k = 0; k < 4; k++) g.weight[i * 4 + k]! /= w
    }
    let was = 0
    for (let i = 0; i < t * 3; i++, o += 2) g.index[i] = was += view.getInt16(o, true)
    for (let i = 0; i < t; i++) g.mat[i] = bytes[o++]!
    yield g
  }
}

export const unpackSculpts = (bytes: Uint8Array): Map<string, SculptGeo> => {
  const out = new Map<string, SculptGeo>()
  for (const g of models(bytes)) out.set(g.id, g)
  return out
}

/** The same while the game is played: `slice` is asked after every model (all of `cast.bin` at once is a quarter of a second on a weak phone). */
export const unpackGently = async (bytes: Uint8Array, slice: Slice): Promise<Map<string, SculptGeo>> => {
  const out = new Map<string, SculptGeo>()
  for (const g of models(bytes)) { out.set(g.id, g); await slice() }
  return out
}
