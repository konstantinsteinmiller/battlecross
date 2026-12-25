import type { BufferGeometry } from 'three'

/** Boundary edges of a geometry after welding positions: the edges that belong to an odd number of triangles. */
export const openEdges = (g: BufferGeometry, weld = 1e3): number => {
  const p = g.attributes.position!
  const idx = g.index
  const key = (i: number): string => `${Math.round(p.getX(i) * weld)},${Math.round(p.getY(i) * weld)},${Math.round(p.getZ(i) * weld)}`
  const n = idx ? idx.count : p.count
  const at = (k: number): number => (idx ? idx.getX(k) : k)
  const edges = new Map<string, number>()
  for (let t = 0; t < n; t += 3) {
    const v = [key(at(t)), key(at(t + 1)), key(at(t + 2))]
    if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) continue
    for (let e = 0; e < 3; e++) {
      const a = v[e]!
      const b = v[(e + 1) % 3]!
      const k = a < b ? `${a}|${b}` : `${b}|${a}`
      edges.set(k, (edges.get(k) ?? 0) + 1)
    }
  }
  let open = 0
  for (const c of edges.values()) if (c % 2 === 1) open++
  return open
}
