import { Euler, Matrix4, Quaternion, Vector3, type BufferGeometry } from 'three'
import { newKit } from '../archKit'
import { stamp, townParts, type Stamp } from './townParts'

/**
 * The props that are more than scenery (roadmap #311: gates, cages, bridges, siege engines), out of their sculpts: each builder asks here first
 * and draws its own when there is nothing (`sculptProp(['siegeBell']) ?? bell()`). What comes back is merged like drawn parts are; which of it
 * gets an ink line, and round what form, the parts say themselves (`kit.ts` `lineOf`).
 */
type V3 = readonly [number, number, number]
export interface PropGeo { lit: BufferGeometry[]; glow: BufferGeometry[] }

/** These parts as one thing; null when the sculpts are not in use (or have none of the first's name). */
export const sculptProp = (...list: Array<[string, Stamp?]>): PropGeo | null => {
  if (!townParts()?.has(list[0]![0])) return null
  const k = newKit()
  for (const [id, o] of list) stamp(k, id, o)
  const lit: BufferGeometry[] = []
  for (const [m, ink] of [[k.hull, 'weld'], [k.detail, 'none']] as const) {
    if (m.empty) continue
    const g = m.build()
    g.userData.ink = ink
    lit.push(g)
  }
  return { lit, glow: k.glow.empty ? [] : [k.glow.build()] }
}

const at = (p: V3, r: V3, s: V3): Matrix4 => new Matrix4().compose(new Vector3(...p), new Quaternion().setFromEuler(new Euler(...r)), new Vector3(...s))
const TURN_Y = new Matrix4().makeRotationZ(Math.PI / 2)
const TURN_Z = new Matrix4().makeRotationY(-Math.PI / 2)
const DOWN = new Matrix4().makeTranslation(0, -0.5, 0)

/** A block w × h × d about its middle (as `kit.ts` `rbox`), its grain along its longest side: a beam, a plank, a cut stone. */
export const block = (w: number, h: number, d: number, hex: string, p: V3, r: V3 = [0, 0, 0], id: 'uBeam' | 'uPlank' | 'uStone' = 'uBeam'): BufferGeometry[] | null => {
  if (!townParts()) return null
  const up = h >= w && h >= d, deep = !up && d > w
  const m = at(p, r, [1, 1, 1])
  if (up) m.multiply(TURN_Y).scale(new Vector3(h, w, d))
  else if (deep) m.multiply(TURN_Z).scale(new Vector3(d, h, w))
  else m.scale(new Vector3(w, h, d))
  return sculptProp([id, { m, a: hex }])?.lit ?? null
}
/** A round post of radius `rad`, `h` high about its middle (as `rcyl`); `uIron` a thin bar, `uStake` sharpened at its top. */
export const post = (rad: number, h: number, hex: string, p: V3, r: V3 = [0, 0, 0], id: 'uPole' | 'uIron' | 'uStake' = 'uPole'): BufferGeometry[] | null =>
  townParts() ? sculptProp([id, { m: at(p, r, [rad, h, rad]).multiply(DOWN), a: hex }])?.lit ?? null : null
/** A struck stone of radii `s` (as `rock`): `oreLump` for the smallest. */
export const boulder = (s: V3, hex: string, p: V3, r: V3 = [0, 0, 0], id: 'shotStone' | 'oreLump' = 'shotStone'): BufferGeometry[] | null =>
  townParts() ? sculptProp([id, { m: at(p, r, s), a: hex }])?.lit ?? null : null
