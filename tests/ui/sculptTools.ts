import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Box3, Triangle, Vector3, type BufferAttribute, type SkinnedMesh } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { Assembled } from '@/game/gfx/sculpt/assemble'
import { ROLES } from '@/game/gfx/sculpt/roles'
import type { SculptGeo } from '@/game/gfx/sculpt/partGeo'
import { onFace, type FacePivots } from '@/game/gfx/sculpt/proportions'

/** What the tests of the sculpts (#300) share: reading a file of them, and measuring a figure. */
const ROOT = resolve(__dirname, '../../art-3d/sculpt')

/** A sculpt file's scene, given to `then`. */
export const readGlb = <T>(file: string, then: (scene: import('three').Group) => T): Promise<T> => new Promise((res, rej) => {
  const b = readFileSync(resolve(ROOT, file))
  new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '', g => res(then(g.scene)), rej)
})

/** Every closed piece that stays more than `gap` (m) clear of all the others, but for what is held. */
export const loose = (a: Assembled, names: string[], gap = 0.012): string[] => {
  const p = a.geometry.attributes.position as BufferAttribute, j = a.geometry.attributes.skinIndex as BufferAttribute, ix = a.geometry.index!
  const held = new Set(['weapon', 'offhand', 'strU', 'strL', 'nock'])
  // Pieces: the triangles joined over shared points.
  const at = new Map<string, number>(), up: number[] = [], key: number[] = []
  const root = (i: number): number => { while (up[i] !== i) i = up[i] = up[up[i]!]!; return i }
  for (let i = 0; i < p.count; i++) {
    const k = `${Math.round(p.getX(i) * 2e4)},${Math.round(p.getY(i) * 2e4)},${Math.round(p.getZ(i) * 2e4)}`
    let v = at.get(k)
    if (v === undefined) { v = up.length; at.set(k, v); up.push(v) }
    key.push(v)
  }
  for (let t = 0; t < ix.count; t += 3) for (const n of [1, 2]) up[root(key[ix.getX(t)]!)] = root(key[ix.getX(t + n)]!)
  const tris = new Map<number, Triangle[]>()
  for (let t = 0; t < ix.count; t += 3) {
    if (held.has(names[j.getX(ix.getX(t))]!)) continue
    const r = root(key[ix.getX(t)]!)
    const T = new Triangle(...([0, 1, 2].map(n => new Vector3().fromBufferAttribute(p, ix.getX(t + n))) as [Vector3, Vector3, Vector3]))
    tris.set(r, [...(tris.get(r) ?? []), T])
  }
  const boxes = new Map([...tris].map(([r, T]) => [r, new Box3().setFromPoints(T.flatMap(x => [x.a, x.b, x.c]))]))
  const near = new Vector3(), out: string[] = []
  for (const [r, T] of tris) {
    const box = boxes.get(r)!, wide = box.clone().expandByScalar(gap)
    // A form around it counts too: its box holds the piece's middle, and a face of it lies close.
    const touches = [...tris].some(([q, Q]) => q !== r && boxes.get(q)!.intersectsBox(wide) && (
      T.some(x => [x.a, x.b, x.c].some(v => boxes.get(q)!.distanceToPoint(v) < gap && Q.some(y => y.closestPointToPoint(v, near).distanceTo(v) < gap)))
      || Q.some(y => [y.a, y.b, y.c].some(v => wide.containsPoint(v) && T.some(x => x.closestPointToPoint(v, near).distanceTo(v) < gap)))))
    if (!touches) out.push(`${T.length} triangles at ${box.getCenter(new Vector3()).toArray().map(n => n.toFixed(3)).join(', ')}`)
  }
  return out
}

/** The top of what is drawn, with the skeleton as it hangs. */
export const topOf = (m: SkinnedMesh): number => {
  m.updateWorldMatrix(true, true)
  m.parent!.updateMatrixWorld(true)
  m.skeleton.bones[0]!.updateWorldMatrix(true, true)
  const held = new Set(['weapon', 'offhand', 'gripR', 'gripL', 'strU', 'strL', 'nock'].map(n => m.skeleton.bones.findIndex(b => b.name === n)))
  const p = m.geometry.attributes.position as BufferAttribute
  const j = m.geometry.attributes.skinIndex as BufferAttribute
  const q = new Vector3()
  let top = -Infinity
  for (let i = 0; i < p.count; i++) if (!held.has(j.getX(i))) top = Math.max(top, m.localToWorld(m.getVertexPosition(i, q)).y)
  return top
}

/** How many corners of the ink's triangles lie on the face (`face`), and how many on the head at all. */
export const inkOnHead = (a: Assembled, geo: SculptGeo, names: string[], pivots?: FacePivots): { face: number; head: number } => {
  const p = a.outline.attributes.position as BufferAttribute, j = a.outline.attributes.skinIndex as BufferAttribute, ix = a.outline.index!
  let face = 0, head = 0
  for (let i = 0; i < ix.count; i++) {
    const v = ix.getX(i), bone = names[j.getX(v)]!
    if (bone === 'head') head++
    // (Bare skin over the brows is a bald head's skull, which has its line.)
    if (onFace(p.getX(v), p.getY(v), p.getZ(v), bone, pivots, ROLES[geo.role[v]!] === 'skin')) face++
  }
  return { face, head }
}
