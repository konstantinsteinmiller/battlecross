import type { BufferGeometry } from 'three'
import { Mesher, newKit } from '../archKit'
import type { SceneryDress } from '../terrain'
import { townPartsOf } from './townLive'
import { withParts, type TownParts } from './townParts'
import { drawScenery } from './wildDraw'
import { readPack } from './readPack'
import version from './wilds.json'

/**
 * The sculpted things of the fight locations in the game (#311; `VITE_APP_HD_MODELS`, `flag.ts`): one file of low-poly parts, fetched
 * while the ground is built (`ZoneMode.create`). If it does not come, the place is the drawn one.
 */
let file: Promise<TownParts | null> | null = null
/** The parts; null when they cannot be had (asked again at the next visit). */
export const loadWildParts = (): Promise<TownParts | null> => file ??= read()

const read = async (): Promise<TownParts | null> => {
  try {
    return townPartsOf(await readPack(`wilds.bin?v=${version.v}`))
  } catch (e) {
    if (import.meta.env.DEV) console.debug('[sculpt] the wilds could not be loaded: the drawn ones are built', e)
    file = null
    return null
  }
}

/** The scenery of a fight location by the parts its shapes name (`partRef.ts`), at the drawn ones' size: places and colliders stay. */
export const wildScenery = (parts: TownParts): SceneryDress => (shape) => {
  const ref = shape.build.part
  if (!ref) return null
  const k = newKit()
  if (!withParts(parts, () => drawScenery(k, ref))) return null
  const lit: BufferGeometry[] = [], solid = new Mesher().append(k.hull).append(k.detail)
  if (!solid.empty) lit.push(solid.build())
  return { lit, glow: k.glow.empty ? [] : [k.glow.build()], ink: k.hull.empty ? undefined : k.hull.welded() }
}
