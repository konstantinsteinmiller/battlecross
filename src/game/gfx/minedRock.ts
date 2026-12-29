import { type BufferGeometry, Mesh, MeshBasicMaterial, Quaternion, Raycaster, Vector3 } from 'three'
import { mulberry32 } from '../sim/rng'
import { merge, paint, rock, xform } from './kit'

/**
 * ─── A rock somebody has dug in (#315: "those used up mining ore nodes seem weird and not textures") ──────────────────────
 *
 * With its vein gone the outcrop was one smooth grey ball. Now where each nugget sat there is a broken-out hollow (a pale chipped
 * rim, a dark heart), and the rubble lies at its foot. And the stone itself has a grain: each face its own shade.
 */

/** Every face of a painted stone a little lighter or darker than the next, the top paler than the foot. */
export const grain = (geo: BufferGeometry, seed: number, amount = 0.09): BufferGeometry => {
  const col = geo.getAttribute('color'), pos = geo.getAttribute('position'), idx = geo.getIndex(), rnd = mulberry32(seed)
  if (!col) return geo
  geo.computeBoundingBox()
  const y0 = geo.boundingBox!.min.y, h = Math.max(1e-3, geo.boundingBox!.max.y - y0), done = new Uint8Array(col.count)
  const n = idx ? idx.count : col.count
  for (let i = 0; i + 2 < n; i += 3) {
    const v = [i, i + 1, i + 2].map(k => (idx ? idx.getX(k) : k))
    const y = (pos.getY(v[0]!) + pos.getY(v[1]!) + pos.getY(v[2]!)) / 3
    const k = 0.86 + 0.2 * ((y - y0) / h) + (rnd() - 0.5) * 2 * amount
    for (const q of v) if (!done[q]) { done[q] = 1; col.setXYZ(q, col.getX(q) * k, col.getY(q) * k, col.getZ(q) * k) }
  }
  return geo
}

const Z = new Vector3(0, 0, 1)
/** A flat chip lying on the stone at `at`, facing `n`. */
const chip = (at: Vector3, n: Vector3, r: number, thick: number, hex: string, seed: number): BufferGeometry => {
  const g = paint(rock(1, seed, 6, 4), hex)
  g.scale(r, r * 0.86, thick)
  g.applyQuaternion(new Quaternion().setFromUnitVectors(Z, n))
  g.translate(at.x, at.y, at.z)
  g.userData.ink = 'none'
  return g
}

/** What the pickaxe leaves on `stone` where the nuggets were (`spots`: x, y, z, size, in the rock's own frame), and the rubble. */
export const minedMarks = (stone: BufferGeometry, spots: ReadonlyArray<readonly [number, number, number, number]>, seed: number): BufferGeometry => {
  const rnd = mulberry32(seed * 7919 + 3), body = new Mesh(stone, new MeshBasicMaterial()), ray = new Raycaster()
  stone.computeBoundingSphere()
  const c = stone.boundingSphere!.center.clone(), far = stone.boundingSphere!.radius * 3
  const parts: BufferGeometry[] = []
  spots.forEach(([x, y, z, r], q) => {
    const d = new Vector3(x, y, z).sub(c).normalize()
    ray.set(c.clone().addScaledVector(d, far), d.clone().negate())
    const hit = ray.intersectObject(body)[0]
    if (!hit?.face) return
    const n = hit.face.normal.clone().lerp(d, 0.5).normalize()
    // The pale rim stands a little proud of the face, the dark heart a little prouder: no two faces in one plane.
    parts.push(chip(hit.point, n, r * 1.35, 0.045, '#c4bdb2', 71 + q), chip(hit.point, n, r * 0.92, 0.075, q % 2 ? '#3f3a38' : '#4a4442', 83 + q))
  })
  const rad = stone.boundingSphere!.radius
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 1.3 - Math.PI * 0.15 + rnd() * 0.3, s = 0.07 + rnd() * 0.08, out = rad * (0.86 + rnd() * 0.3)
    parts.push(xform(paint(rock(1, 101 + k, 6, 4), k % 3 ? '#a39d94' : '#7c766f'), [Math.cos(a) * out, s * 0.5, Math.sin(a) * out], [rnd() * 3, rnd() * 3, 0], [s * 1.2, s * 0.85, s]))
  }
  const g = merge(parts)
  parts.forEach(p => p.dispose())
  ;(body.material as MeshBasicMaterial).dispose()
  return g
}
