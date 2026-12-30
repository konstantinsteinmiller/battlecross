import type { BufferGeometry } from 'three'
import { Mesher, newKit } from '../archKit'
import type { SceneryDress } from '../terrain'
import { townPartsOf } from './townLive'
import { withParts, type TownParts } from './townParts'
import { drawScenery } from './wildDraw'
import { readPack } from './readPack'
import version from './wilds.json'
import type { WildStep } from './wildSteps'

/**
 * The sculpted things of the fight locations in the game (#311; `VITE_APP_HD_MODELS`, `flag.ts`): low-poly parts, fetched while the
 * ground is built (`ZoneMode.create`), in three files: a new player's film and first level wait for their own only (`wildSteps.ts`).
 * If one does not come, the place is the drawn one.
 */
const FILES: ReadonlyArray<readonly [WildStep, string]> = [['film', `wildsFilm.bin?v=${version.film}`], ['land', `wildsLand.bin?v=${version.land}`], ['all', `wilds.bin?v=${version.v}`]]
const files = new Map<string, Promise<TownParts | null>>()
/** The parts up to this step; null when they cannot be had (asked again at the next visit). */
export const loadWildParts = async (step: WildStep = 'all'): Promise<TownParts | null> => {
  const got = await Promise.all(FILES.slice(0, FILES.findIndex(f => f[0] === step) + 1).map(([, f]) => {
    let p = files.get(f)
    if (!p) files.set(f, p = read(f))
    return p
  }))
  return got.includes(null) ? null : new Map(got.flatMap(g => [...g!]))
}

const read = async (file: string): Promise<TownParts | null> => {
  try {
    return townPartsOf(await readPack(file))
  } catch (e) {
    if (import.meta.env.DEV) console.debug('[sculpt] the wilds could not be loaded: the drawn ones are built', e)
    files.delete(file)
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
