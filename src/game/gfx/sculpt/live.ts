import { prependBaseUrl } from '@/utils/function'
import type { Rig } from '../kit'
import type { RigDresser, RigWho } from '../rigs/index'
import { assemble, dressRig, type Assembled } from './assemble'
import { CREATURE_MODEL, FINE_BUDGET, FINE_PALETTE, FINE_PIVOTS, modelOf } from './fine'
import { kitGeo, kitOptions, type KitParts } from './kit'
import { unpackSculpts } from './pack'
import version from './pack.json'
import type { SculptGeo } from './partGeo'

/**
 * ─── The sculpted cast in the game (#300; owner, 2026-12-25; `VITE_APP_HD_MODELS`, `flag.ts`) ───
 *
 * The low-poly sculpts on the drawn cast's own rigs, on every device (`ZoneMode.create` gives the rig factory this dresser,
 * `setRigDresser`); close up, on the hero screen, the hero is put together from the high-poly parts (`loadHeroCast`). One file, fetched while the ground is built (`pack.ts`). Whoever has a sculpt of their own wears it; every
 * other humanoid, and the hero in whatever gear is worn, is put together from the kit; what is not sculpted yet stays drawn. If the
 * file does not come, everybody stays drawn: never half of a level's cast, and never a change once the level is on screen.
 *
 * The chests and the mimic stay drawn: they are one shape on purpose (`gfx/chest.ts`), and the level's chests are props.
 */
export interface Cast { whole: ReadonlyMap<string, SculptGeo>; kit: KitParts }

/** The kit's parts are in the same file, under this. */
export const KIT_PREFIX = 'kit/'

export const castOf = (bytes: Uint8Array): Cast => {
  const whole = new Map<string, SculptGeo>(), kit = new Map<string, SculptGeo>()
  for (const [id, g] of unpackSculpts(bytes)) if (id.startsWith(KIT_PREFIX)) kit.set(id.slice(KIT_PREFIX.length), { ...g, id: id.slice(KIT_PREFIX.length) }); else whole.set(id, g)
  return { whole, kit }
}

const files = new Map<string, Promise<Cast | null>>()
/** A file of sculpts; null when it cannot be had (asked again at the next visit). */
const load = (file: string): Promise<Cast | null> => {
  let c = files.get(file)
  if (!c) files.set(file, c = read(file))
  return c
}
const read = async (file: string): Promise<Cast | null> => {
  try {
    if (typeof DecompressionStream === 'undefined') return null
    const res = await fetch(prependBaseUrl(`models/${file}`))
    if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`)
    return castOf(new Uint8Array(await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()))
  } catch (e) {
    if (import.meta.env.DEV) console.debug('[sculpt] the cast could not be loaded: the drawn one plays', e)
    files.delete(file)
    return null
  }
}
/** Everybody, low poly: what the levels are played with. */
export const loadCast = (): Promise<Cast | null> => load(`cast.bin?v=${version.v}`)
/** The hero's own parts, high poly: for where he is looked at closely. */
export const loadHeroCast = (): Promise<Cast | null> => load(`hero.bin?v=${version.hero}`)

/** The whole sculpt of a character, by lab id (`labCatalogue.ts`); none for one that is put together, or not sculpted. */
export const wholeOf = (id: string): string | null => {
  if (id === 'enemy:mimic' || id.startsWith('hero-')) return null
  const own = id === 'look:goblin' ? 'enemy:goblin' : CREATURE_MODEL[id] ?? id
  return FINE_BUDGET[own] ? own : null
}

export const makeDresser = (c: Cast): RigDresser => {
  const done = new Map<string, Assembled | null>()
  const of = (rig: Rig, who: RigWho): Assembled | null => {
    const key = `${who.id}|${who.key}`
    const hit = done.get(key)
    if (hit !== undefined) return hit
    const bones = rig.mesh.skeleton.bones.map(b => b.name)
    const own = wholeOf(who.id)
    const geo = own ? c.whole.get(modelOf(own)) : undefined
    let a: Assembled | null = null
    if (own && geo) a = assemble(geo, who.look, bones, { palette: FINE_PALETTE[FINE_PALETTE[who.id] ? who.id : own], pivots: FINE_PIVOTS[own] })
    else if (who.look) {
      const k = kitGeo(who.id, who.look, c.kit, rig)
      if (!k.missing.length) a = assemble(k.geo, who.look, bones, kitOptions(who.id, who.look))
    }
    // A sculpt that names a bone this rig has not is not its sculpt.
    if (a?.missingBones.length) { a.geometry.dispose(); a.outline.dispose(); a = null }
    done.set(key, a)
    return a
  }
  return {
    prewarm: (rig, who) => { of(rig, who) },
    dress: (rig, who) => { const a = of(rig, who); if (a) dressRig(rig, a, { line: 'thin' }) }
  }
}
