import { BufferGeometry, Uint16BufferAttribute, Uint32BufferAttribute } from 'three'
import { CAM_PITCH } from '../engine/camera'

/**
 * ─── Faces the tilted camera can never see (2026-12-26, at the source since 2026-12-28) ───
 *
 * The camera never turns, it only moves: a tree's underside and its back are not in any picture. `stillBake.ts` leaves them out of the
 * merged scenery, turn by turn; `dropUnseen` leaves them out of a shape as it is built, for the time until the merge is done (long on a
 * slow device). Not for a place whose film swings the camera round (the wagon chase).
 */

/**
 * The corners of every view the game's camera can have, as directions from the eye: `CAM_PITCH` down, its half height a little over
 * `CAM_FOV`'s, its half width that of a 32:9 screen. What none of the four sees, no pixel's ray sees (each is a mix of the four).
 */
const VIEW_V = 0.3
const VIEW_H = 0.97
export const VIEW_RAYS: ReadonlyArray<readonly [number, number, number]> = ([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([a, b]) => {
  const s = Math.sin(CAM_PITCH), c = Math.cos(CAM_PITCH)
  // Forward (0, -s, -c), up (0, c, -s), right (1, 0, 0).
  const x = a * VIEW_H, y = -s + b * VIEW_V * c, z = -c - b * VIEW_V * s
  const l = Math.hypot(x, y, z)
  return [x / l, y / l, z / l] as const
})
/** How far past edge-on a face must lie to be left out (sine): the hulls' push and the float32 maths never bring it back. */
export const UNSEEN = 0.02
export const UNSEEN_HULL = 0.12

/** Does a face with this normal (its length times the sine in `need`) point away from every view? */
export const hidden = (nx: number, ny: number, nz: number, need: number): boolean => {
  for (const r of VIEW_RAYS) if (nx * r[0] + ny * r[1] + nz * r[2] <= need) return false
  return true
}

/** The same whichever way the shape is turned about the vertical: with its slope toward each ray. */
const hiddenTurned = (nx: number, ny: number, nz: number, need: number): boolean => {
  const h = Math.hypot(nx, nz)
  for (const r of VIEW_RAYS) if (ny * r[1] - h * Math.hypot(r[0], r[2]) <= need) return false
  return true
}

/**
 * The geometry without its unseen faces: the same vertices (shared, one upload), an index of its own; itself when it loses none.
 * `hull`: an ink hull, drawn from inside, so its faces toward the camera go. `turned`: it is set down at any turn about the vertical
 * (and any size, evenly); otherwise it must lie in the world as it is.
 */
export const dropUnseen = (geo: BufferGeometry, hull: boolean, turned: boolean): BufferGeometry => {
  const p = geo.getAttribute('position'), index = geo.getIndex()
  const n = index ? index.count : p.count, way = hull ? -1 : 1, least = hull ? UNSEEN_HULL : UNSEEN, gone = turned ? hiddenTurned : hidden
  const keep: number[] = []
  for (let t = 0; t + 2 < n; t += 3) {
    const a = index ? index.getX(t) : t, b = index ? index.getX(t + 1) : t + 1, c = index ? index.getX(t + 2) : t + 2
    const ax = p.getX(a), ay = p.getY(a), az = p.getZ(a)
    const ux = p.getX(b) - ax, uy = p.getY(b) - ay, uz = p.getZ(b) - az
    const vx = p.getX(c) - ax, vy = p.getY(c) - ay, vz = p.getZ(c) - az
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
    const need = Math.sqrt(nx * nx + ny * ny + nz * nz) * least
    if (need > 0 && gone(nx * way, ny * way, nz * way, need)) continue
    keep.push(a, b, c)
  }
  if (keep.length === n || !keep.length) return geo
  const out = new BufferGeometry()
  for (const name of Object.keys(geo.attributes)) out.setAttribute(name, geo.getAttribute(name))
  Object.assign(out.userData, geo.userData)
  out.setIndex(p.count > 65535 ? new Uint32BufferAttribute(keep, 1) : new Uint16BufferAttribute(keep, 1))
  return out
}
