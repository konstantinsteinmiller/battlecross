import type { BufferAttribute, Material, Mesh, Object3D, SkinnedMesh } from 'three'

/**
 * ─── A sculpted figure as data (#300) ────────────────────────────────────────
 *
 * Blender writes a figure as a GLB (`tools/sculpt/blender/kit.py`): an armature named like the game's bones and one skinned mesh
 * (`lod0`) with up to three materials (toon, flat, glow) and two custom attributes, the colour role and its shade (`roles.ts`).
 * This turns what GLTFLoader made of it into plain arrays the assembly works on, with every vertex's bones by NAME (the GLB's
 * joint order is Blender's, not the game's).
 */

export const MAT_IDS = { toon: 0, flat: 1, glow: 2 } as const

export interface SculptGeo {
  /** The character's id in the lab (`labCatalogue.ts`). */
  id: string
  pos: Float32Array
  role: Float32Array
  shade: Float32Array
  /** Linear RGB (the colour a 'fixed' vertex keeps). */
  col: Float32Array
  /** Four bones a vertex by name index into `joints`, and their weights. */
  joint: Uint16Array
  weight: Float32Array
  joints: string[]
  index: Uint32Array
  /** Per triangle: 0 toon, 1 flat, 2 glow. */
  mat: Uint8Array
}

const matId = (m: Material): number => {
  const n = (m.name || '').toLowerCase()
  return n.startsWith('glow') ? 2 : n.startsWith('flat') ? 1 : 0
}

/** The meshes of the figure: the node itself, or its primitives when it has more than one material. */
const meshesOf = (node: Object3D): SkinnedMesh[] => {
  const out: SkinnedMesh[] = []
  node.traverse((o) => { if ((o as SkinnedMesh).isSkinnedMesh || (o as Mesh).isMesh) out.push(o as SkinnedMesh) })
  return out
}

/** The bones of what lives in a chest (`gfx/chest.ts`): the mimic's model without them is the plain chest. */
const MONSTER = new Set(['maw', 'fangs', 'tongue'])
const withoutMonster = (g: SculptGeo): SculptGeo => {
  const at = new Map<number, number>(), index: number[] = [], mat: number[] = []
  for (let t = 0; t < g.index.length; t += 3) {
    const v = [g.index[t]!, g.index[t + 1]!, g.index[t + 2]!]
    if (v.some(i => MONSTER.has(g.joints[g.joint[i * 4]!]!))) continue
    for (const i of v) { if (!at.has(i)) at.set(i, at.size); index.push(at.get(i)!) }
    mat.push(g.mat[t / 3]!)
  }
  const pick = (a: Float32Array | Uint16Array, n: number): number[] => [...at.keys()].flatMap(i => Array.from(a.subarray(i * n, i * n + n)))
  return {
    ...g, index: new Uint32Array(index), mat: new Uint8Array(mat), pos: new Float32Array(pick(g.pos, 3)), col: new Float32Array(pick(g.col, 3)), role: new Float32Array(pick(g.role, 1)),
    shade: new Float32Array(pick(g.shade, 1)), joint: new Uint16Array(pick(g.joint, 4)), weight: new Float32Array(pick(g.weight, 4))
  }
}

/** A figure from GLTFLoader's scene (or, in the kit's files, the part of that name). */
export const readSculpt = (id: string, scene: Object3D, name = 'lod0'): SculptGeo => {
  const node = scene.getObjectByName(name)
  if (!node) throw new Error(`[sculpt] ${id}: no ${name} mesh`)
  const meshes = meshesOf(node)
  let nv = 0
  let ni = 0
  for (const m of meshes) {
    nv += m.geometry.attributes.position!.count
    ni += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position!.count
  }
  const out: SculptGeo = {
    id,
    pos: new Float32Array(nv * 3), role: new Float32Array(nv), shade: new Float32Array(nv), col: new Float32Array(nv * 3),
    joint: new Uint16Array(nv * 4), weight: new Float32Array(nv * 4), joints: [], index: new Uint32Array(ni), mat: new Uint8Array(ni / 3)
  }
  const jointIx = new Map<string, number>()
  let vo = 0
  let io = 0
  for (const m of meshes) {
    const g = m.geometry
    const pos = g.attributes.position as BufferAttribute
    const role = g.attributes._role as BufferAttribute | undefined
    const shade = g.attributes._shade as BufferAttribute | undefined
    const col = g.attributes.color as BufferAttribute | undefined
    const si = g.attributes.skinIndex as BufferAttribute | undefined
    const sw = g.attributes.skinWeight as BufferAttribute | undefined
    const bones = m.skeleton?.bones ?? []
    const local = bones.map((b) => {
      let j = jointIx.get(b.name)
      if (j === undefined) { j = out.joints.length; out.joints.push(b.name); jointIx.set(b.name, j) }
      return j
    })
    for (let i = 0; i < pos.count; i++) {
      const v = vo + i
      out.pos[v * 3] = pos.getX(i); out.pos[v * 3 + 1] = pos.getY(i); out.pos[v * 3 + 2] = pos.getZ(i)
      out.role[v] = role ? Math.round(role.getX(i)) : 0
      out.shade[v] = shade ? shade.getX(i) : 1
      if (col) { out.col[v * 3] = col.getX(i); out.col[v * 3 + 1] = col.getY(i); out.col[v * 3 + 2] = col.getZ(i) } else out.col.fill(1, v * 3, v * 3 + 3)
      for (let k = 0; k < 4; k++) {
        const w = sw ? sw.getComponent(i, k) : k === 0 ? 1 : 0
        const j = si ? si.getComponent(i, k) : 0
        out.joint[v * 4 + k] = w > 0 ? (local[j] ?? 0) : 0
        out.weight[v * 4 + k] = w
      }
    }
    const idx = g.index
    const n = idx ? idx.count : pos.count
    const mid = matId(Array.isArray(m.material) ? m.material[0]! : m.material)
    for (let t = 0; t < n; t++) out.index[io + t] = vo + (idx ? idx.getX(t) : t)
    for (let t = 0; t < n / 3; t++) out.mat[io / 3 + t] = mid
    vo += pos.count
    io += n
  }
  return id.startsWith('prop:') ? withoutMonster(out) : out
}
