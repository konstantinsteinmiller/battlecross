import { BufferGeometry, Float32BufferAttribute } from 'three'

/**
 * ─── Faces nobody can see, left out when a shape is put together (2026-12-26) ───
 *
 * A tree's crown is three to five balls pushed into each other, a bush three, a mossy boulder a stone with caps sunk into it: up to a
 * fifth of their triangles lie inside a neighbour. `dropBuried` takes a shape's parts and leaves out every triangle that lies whole
 * inside another CONVEX part, at least `margin` deep (deeper than the ink line reaches out, so a hull made of what is left still
 * closes). The picture stays the same. A part that is not convex hides nothing here, but can be hidden.
 */

interface Solid { planes: Float32Array; x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }

/** A convex part's faces as outward planes (nx, ny, nz, d); null when it is not convex, or too thin to hide anything. */
const solidOf = (g: BufferGeometry, margin: number): Solid | null => {
  const p = g.getAttribute('position')
  const index = g.getIndex()
  g.computeBoundingBox()
  const b = g.boundingBox!
  if (Math.min(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) < margin * 2) return null
  const planes: number[] = []
  const n = index ? index.count : p.count
  for (let t = 0; t + 2 < n; t += 3) {
    const i = index ? index.getX(t) : t, j = index ? index.getX(t + 1) : t + 1, k = index ? index.getX(t + 2) : t + 2
    const ax = p.getX(i), ay = p.getY(i), az = p.getZ(i)
    const ux = p.getX(j) - ax, uy = p.getY(j) - ay, uz = p.getZ(j) - az
    const vx = p.getX(k) - ax, vy = p.getY(k) - ay, vz = p.getZ(k) - az
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
    const l = Math.hypot(nx, ny, nz)
    if (l < 1e-9) continue
    planes.push(nx / l, ny / l, nz / l, (nx * ax + ny * ay + nz * az) / l)
  }
  for (let v = 0; v < p.count; v++) {
    const x = p.getX(v), y = p.getY(v), z = p.getZ(v)
    for (let q = 0; q < planes.length; q += 4) if (planes[q]! * x + planes[q + 1]! * y + planes[q + 2]! * z - planes[q + 3]! > 2e-3) return null
  }
  return { planes: new Float32Array(planes), x0: b.min.x, x1: b.max.x, y0: b.min.y, y1: b.max.y, z0: b.min.z, z1: b.max.z }
}

const within = (s: Solid, x: number, y: number, z: number, margin: number): boolean => {
  if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1 || z < s.z0 || z > s.z1) return false
  const q = s.planes
  for (let i = 0; i < q.length; i += 4) if (q[i]! * x + q[i + 1]! * y + q[i + 2]! * z - q[i + 3]! > -margin) return false
  return true
}

/** The parts without the triangles that lie inside another of them. A part that loses none is returned as it came. */
export const dropBuried = (parts: BufferGeometry[], margin = 0.03): BufferGeometry[] => {
  if (parts.length < 2) return parts
  const solids = parts.map(g => solidOf(g, margin))
  return parts.map((g, me) => {
    const p = g.getAttribute('position')
    const index = g.getIndex()
    const n = index ? index.count : p.count
    // For every corner, the parts it lies in (a bit each).
    const inside = new Uint32Array(p.count)
    for (let v = 0; v < p.count; v++) {
      for (let s = 0; s < solids.length && s < 32; s++) if (s !== me && solids[s] && within(solids[s]!, p.getX(v), p.getY(v), p.getZ(v), margin)) inside[v] = inside[v]! | (1 << s)
    }
    const keep: number[] = []
    for (let t = 0; t + 2 < n; t += 3) {
      const i = index ? index.getX(t) : t, j = index ? index.getX(t + 1) : t + 1, k = index ? index.getX(t + 2) : t + 2
      if (inside[i]! & inside[j]! & inside[k]!) continue
      keep.push(i, j, k)
    }
    if (keep.length === n || !keep.length) return g
    if (index) {
      const out = g.clone()
      out.setIndex(keep)
      return out
    }
    const out = new BufferGeometry()
    for (const [name, a] of Object.entries(g.attributes)) {
      const arr = new Float32Array(keep.length * a.itemSize)
      keep.forEach((v, q) => { for (let c = 0; c < a.itemSize; c++) arr[q * a.itemSize + c] = a.getComponent(v, c) })
      out.setAttribute(name, new Float32BufferAttribute(arr, a.itemSize))
    }
    return out
  })
}
