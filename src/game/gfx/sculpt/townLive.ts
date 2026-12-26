import type { BufferGeometry } from 'three'
import { prependBaseUrl } from '@/utils/function'
import { Mesher, newKit, type Kit } from '../archKit'
import type { PropShape, SceneryDress } from '../terrain'
import { unpackSculpts } from './pack'
import version from './town.json'
import { partOf, setTownParts, stamp, townParts, type TownPart, type TownParts } from './townParts'

/**
 * The sculpted things of the towns in the game (#310; `VITE_APP_HD_MODELS`, `flag.ts`): one file of low-poly parts, fetched while a
 * town's ground is built. `ZoneMode.create` hands it to the builders for as long as the town is put together (`setTownParts`); if it
 * does not come, the whole town is the drawn one.
 */
export const townPartsOf = (bytes: Uint8Array): TownParts => {
  const out = new Map<string, TownPart>()
  for (const [id, g] of unpackSculpts(bytes)) out.set(id, partOf(g))
  return out
}

let file: Promise<TownParts | null> | null = null
/** The parts; null when they cannot be had (asked again at the next visit). */
export const loadTownParts = (): Promise<TownParts | null> => file ??= read()

const read = async (): Promise<TownParts | null> => {
  try {
    if (typeof DecompressionStream === 'undefined') { file = null; return null }
    const res = await fetch(prependBaseUrl(`models/town.bin?v=${version.v}`))
    if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`)
    return townPartsOf(new Uint8Array(await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()))
  } catch (e) {
    if (import.meta.env.DEV) console.debug('[sculpt] the town could not be loaded: the drawn one is built', e)
    file = null
    return null
  }
}

/** The scenery round a town (`terrain.ts`, the theme 'town'): its trees, bushes and hay, by the parts they are made of. */
const PLANTS: Partial<Record<PropShape['kind'], (k: Kit) => boolean>> = {
  tree: k => stamp(k, 'tree', { a: '#4fa84a', b: '#7fd060' }),
  bush: k => stamp(k, 'bush', { a: '#58b04a' }),
  hay: k => stamp(k, 'bale', {})
}
const heightOf = (gs: readonly BufferGeometry[]): number => {
  let h = 0
  for (const g of gs) { g.computeBoundingBox(); h = Math.max(h, g.boundingBox!.max.y) }
  return h
}
/** The sculpted scenery, each as tall as the drawn one (whose places and colliders stay). */
export const townScenery = (parts: TownParts): SceneryDress => (shape) => {
  const put = PLANTS[shape.kind]
  if (!put) return null
  const was = townParts(), k = newKit()
  setTownParts(parts)
  try { if (!put(k)) return null } finally { setTownParts(was) }
  const lit = new Mesher().append(k.hull).append(k.detail).build(), ink = k.hull.welded()
  const drawn = shape.build().lit, s = heightOf(drawn) / heightOf([lit])
  for (const g of drawn) g.dispose()
  lit.scale(s, s, s); ink.scale(s, s, s)
  return { lit: [lit], ink }
}
