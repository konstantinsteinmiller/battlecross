import { Color, Matrix4, Quaternion, Vector3, type BufferAttribute, type SkinnedMesh } from 'three'
import { ENEMY_BY_ID, MINIONS } from '../../data/enemies'
import type { Look } from '../rigs/humanoid'
import { makeRigView } from '../rigs/index'
import { labCharacters, labLook, labUnit } from '../rigs/labCatalogue'
import { LOOKS } from '../rigs/looks'
import { addGrips } from './grips'
import { rebindFace } from './proportions'
import { ROLES, roleColors } from './roles'

/**
 * ─── The drawn rig as data, for Blender (#300, DEV tool only) ────────────────
 *
 * `tools/sculpt/export-ref.mjs` writes this out per character: the bones in their bind pose (rig space, before the mirror
 * group) and the drawn mesh split by bone with its colours. Blender builds its armature from the bones and sculpts against the
 * drawn mesh; the sculpt comes back weighted to the same bone names.
 */

export interface RefBone { name: string; parent: string | null; p: number[]; q: number[]; restScale: number[] }
export interface RefPart { bone: string; glow: boolean; pos: number[]; col: number[]; idx: number[] }
export interface RigRef {
  id: string
  look: unknown
  mirror: boolean
  tris: number
  bones: RefBone[]
  parts: RefPart[]
  roles: readonly string[]
  /** Every role's colour for this look, linear RGB (what Blender paints its preview in). */
  roleRgb: Record<string, number[]>
}

/** The look a lab character is drawn in: its own, or a humanoid foe's look with a foe's face (as `makeRigView` builds it). */
export const sculptLook = (id: string): Look | null => {
  const c = labCharacters().find(x => x.id === id)
  if (!c) return null
  const own = labLook(c)
  if (own) return own
  const e = c.kind === 'enemy' ? ENEMY_BY_ID[c.ref] : undefined
  if (e && e.rig === 'humanoid') {
    const l = LOOKS[e.look ?? e.id]
    return l ? { ...l, fierce: true } : null
  }
  // The hero's own side: the same looks with a friend's face.
  const m = c.kind === 'minion' ? MINIONS[c.ref] : undefined
  return m?.rig === 'humanoid' ? LOOKS[m.look] ?? null : null
}

const r4 = (n: number): number => Math.round(n * 1e5) / 1e5

export const rigReference = (id: string): RigRef => {
  const c = labCharacters().find(x => x.id === id)
  if (!c) throw new Error(`[sculpt] no character ${id}`)
  const look = labLook(c)
  const u = labUnit(c)
  const v = look ? makeRigView(u, look) : makeRigView(u)
  // The bones a sculpt is bound to: the drawn rig's, the face's pivots on the sculpted head (`proportions.ts`).
  rebindFace(v.rig)
  addGrips(v.rig, { gripR: false, gripL: false })
  const mesh = v.rig.mesh as SkinnedMesh
  const sk = mesh.skeleton
  const bones: RefBone[] = sk.bones.map((b, i) => {
    // The bind matrix in the mesh's space (rig space): the inverse of the bone's bind inverse.
    const m = new Matrix4().copy(sk.boneInverses[i]!).invert()
    const p = new Vector3()
    const q = new Quaternion()
    const s = new Vector3()
    m.decompose(p, q, s)
    return {
      name: b.name, parent: b.parent && (b.parent as { isBone?: boolean }).isBone ? b.parent.name : null,
      p: p.toArray().map(r4), q: q.toArray().map(r4), restScale: b.scale.toArray().map(r4)
    }
  })
  const g = mesh.geometry
  const pos = g.attributes.position as BufferAttribute
  const col = g.attributes.color as BufferAttribute
  const si = g.attributes.skinIndex as BufferAttribute
  const index = g.index ? Array.from(g.index.array as ArrayLike<number>) : Array.from({ length: pos.count }, (_, i) => i)
  const glowStart = g.groups.length > 1 ? g.groups[1]!.start : Infinity
  // One drawn part per bone and material: its own vertices, re-indexed.
  const byKey = new Map<string, RefPart & { map: Map<number, number> }>()
  for (let t = 0; t < index.length; t += 3) {
    const a = index[t]!
    const bone = sk.bones[si.getX(a)]!.name
    const glow = t >= glowStart
    const key = `${bone}|${glow ? 1 : 0}`
    let part = byKey.get(key)
    if (!part) { part = { bone, glow, pos: [], col: [], idx: [], map: new Map() }; byKey.set(key, part) }
    for (let k = 0; k < 3; k++) {
      const vi = index[t + k]!
      let j = part.map.get(vi)
      if (j === undefined) {
        j = part.pos.length / 3
        part.map.set(vi, j)
        part.pos.push(r4(pos.getX(vi)), r4(pos.getY(vi)), r4(pos.getZ(vi)))
        part.col.push(r4(col.getX(vi)), r4(col.getY(vi)), r4(col.getZ(vi)))
      }
      part.idx.push(j)
    }
  }
  const sl = sculptLook(id)
  const rc = sl ? roleColors(sl) : null
  return {
    id,
    look: sl,
    roles: ROLES,
    roleRgb: rc ? Object.fromEntries(Object.entries(rc).map(([k, hex]) => [k, new Color(hex).toArray().map(r4)])) : {},
    mirror: v.rig.root.children.some(o => o.name === 'mirror'),
    tris: v.rig.tris,
    bones,
    parts: [...byKey.values()].map(({ map: _m, ...p }) => p)
  }
}
