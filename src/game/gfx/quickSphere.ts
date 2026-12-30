import { Sphere, type BufferAttribute, type BufferGeometry } from 'three'

/**
 * A geometry's bounding sphere, as `computeBoundingSphere` works it out (the box's middle, the farthest point from it), read straight
 * from the numbers. three goes through a vector and an accessor for every coordinate: all of a place's meshes at once were 0.9 s in
 * one piece on an emulated weak phone, right before the first level appears (2026-12-30, `PERF-LEDGER.md`).
 */
export const quickSphere = (g: BufferGeometry): Sphere | null => {
  if (g.boundingSphere) return g.boundingSphere
  const at = g.attributes.position as BufferAttribute | undefined
  const p = at?.array
  if (!at?.isBufferAttribute || !(p instanceof Float32Array) || at.itemSize !== 3 || !at.count || Object.keys(g.morphAttributes).length) { g.computeBoundingSphere(); return g.boundingSphere }
  const n = at.count * 3
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity
  for (let i = 0; i < n; i += 3) {
    const x = p[i]!, y = p[i + 1]!, z = p[i + 2]!
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (y < y0) y0 = y
    if (y > y1) y1 = y
    if (z < z0) z0 = z
    if (z > z1) z1 = z
  }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2
  let far = 0
  for (let i = 0; i < n; i += 3) {
    const x = p[i]! - cx, y = p[i + 1]! - cy, z = p[i + 2]! - cz, d = x * x + y * y + z * z
    if (d > far) far = d
  }
  const s = new Sphere()
  s.center.set(cx, cy, cz)
  s.radius = Math.sqrt(far)
  return (g.boundingSphere = s)
}
