import { BufferAttribute, BufferGeometry } from 'three'
import type { ChestTier } from '../../data/loot'
import { CHEST_HINGE, drawnChest, type ChestGeo } from '../chest'
import type { Rig } from '../kit'
import { capePhysics } from '../cloth/flag'
import type { Slice } from '../../engine/slicer'
import type { RigDresser, RigWho } from '../rigs/index'
import { assemble, dressRig, type Assembled } from './assemble'
import { CREATURE_MODEL, FINE_BUDGET, FINE_PALETTE, FINE_PIVOTS, modelOf } from './fine'
import { kitGeo, kitOptions, type KitParts } from './kit'
import { recipeOf } from './recipes'
import { unpackGently, unpackSculpts } from './pack'
import { readPack } from './readPack'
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
 * The chests and the mimic are one sculpt (`sculptedChest`): a level's chests are props, not rigs, so they are cut out of the mimic's.
 */
export interface Cast { whole: ReadonlyMap<string, SculptGeo>; kit: KitParts; /** Some of it is still on its way (`loadCastTo`). */ part?: boolean }

/** The kit's parts are in the same file, under this. */
export const KIT_PREFIX = 'kit/'

const sorted = (models: Iterable<[string, SculptGeo]>): Cast => {
  const whole = new Map<string, SculptGeo>(), kit = new Map<string, SculptGeo>()
  for (const [id, g] of models) if (id.startsWith(KIT_PREFIX)) kit.set(id.slice(KIT_PREFIX.length), { ...g, id: id.slice(KIT_PREFIX.length) }); else whole.set(id, g)
  return { whole, kit }
}
export const castOf = (bytes: Uint8Array): Cast => sorted(unpackSculpts(bytes))

const files = new Map<string, Promise<Cast | null>>()
/** A file of sculpts; null when it cannot be had (asked again at the next visit). */
const load = (file: string, slice?: Slice): Promise<Cast | null> => {
  let c = files.get(file)
  if (!c) files.set(file, c = read(file, slice))
  return c
}
const read = async (file: string, slice?: Slice): Promise<Cast | null> => {
  try {
    const bytes = await readPack(file)
    return slice ? sorted(await unpackGently(bytes, slice)) : castOf(bytes)
  } catch (e) {
    if (import.meta.env.DEV) console.debug('[sculpt] the cast could not be loaded: the drawn one plays', e)
    files.delete(file)
    return null
  }
}
/**
 * Everybody, low poly: what the levels are played with. In steps (`firstCast.ts`, `tests/ui/sculptPack.test.ts` packs the files): a
 * new player's film waits for `film.bin` alone, his first level for `land.bin` too; `gnomes.bin`, `first.bin` and then `cast.bin` (all
 * the others) come while he plays, into the same maps, so the level's dresser knows them from then on.
 */
export type CastStep = 'film' | 'land' | 'gnomes' | 'first'
const STEPS: readonly CastStep[] = ['film', 'land', 'gnomes', 'first']
const all = { whole: new Map<string, SculptGeo>(), kit: new Map<string, SculptGeo>(), part: true }
const take = (c: Cast | null): boolean => {
  if (!c) return false
  for (const [id, g] of c.whole) all.whole.set(id, g)
  for (const [id, g] of c.kit) all.kit.set(id, g)
  return true
}
/** The figures up to this step; null if one of the files cannot be had. */
export const loadCastTo = async (step: CastStep, slice?: Slice): Promise<Cast | null> => {
  const files = await Promise.all(STEPS.slice(0, STEPS.indexOf(step) + 1).map(s => load(`${s}.bin?v=${version[s]}`, slice)))
  return files.map(take).every(Boolean) ? all : null
}
/** `slice`: he plays meanwhile, so it is read in steps (`unpackGently`). */
export const loadCast = async (slice?: Slice): Promise<Cast | null> => {
  const [a, b] = await Promise.all([loadCastTo('first', slice), load(`cast.bin?v=${version.v}`, slice)])
  if (!a || !b) return null
  if (all.part) { take(b); all.part = false }
  return all
}
/** The hero's own parts, high poly: for where he is looked at closely. */
export const loadHeroCast = (): Promise<Cast | null> => load(`hero.bin?v=${version.hero}`)

/** The whole sculpt of a character, by lab id (`labCatalogue.ts`); none for one that is put together, or not sculpted. */
export const wholeOf = (id: string): string | null => {
  if (id.startsWith('hero-')) return null
  const own = id === 'look:goblin' ? 'enemy:goblin' : CREATURE_MODEL[id] ?? id
  return FINE_BUDGET[own] ? own : null
}

/** Whose colours a figure wears: its own, or its model's; a mimic, those of the chest it hides as (`mimic:gold`); a town
 *  animal, those of its coat (`pet:cat/grey`). */
const paletteOf = (who: RigWho, own: string): string =>
  who.id === 'enemy:mimic' ? `prop:${/(wood|gold)$/.exec(who.key)?.[1] ?? 'iron'}Chest` : FINE_PALETTE[who.key] ? who.key : FINE_PALETTE[who.id] ? who.id : own

/** The mimic's bones, in its rig's order, and what is the chest of them. */
const MIMIC_BONES = ['root', 'body', 'lid', 'tongue', 'maw', 'fangs']

/**
 * The sculpted mimic with its lid shut, and nobody in it: the level's chest (box and lid apart, the lid about its hinge), as large as
 * the drawn one. Owner, 2026-12-24: nobody may tell the two apart, so there is no other source for it.
 */
export const sculptedChest = (mimic: SculptGeo, tier: ChestTier): ChestGeo => {
  const a = assemble(mimic, null, MIMIC_BONES, { palette: FINE_PALETTE[`prop:${tier}Chest`] })
  const drawn = drawnChest(tier)
  let top = 0
  for (let i = 1, p = drawn.lid.attributes.position!.array; i < p.length; i += 3) top = Math.max(top, p[i]! + CHEST_HINGE[1])
  for (const g of [drawn.base, drawn.baseInk, drawn.lid, drawn.lidInk]) g.dispose()
  const k = top / a.height
  const joint = a.geometry.attributes.skinIndex!
  const cut = (from: BufferGeometry, bone: number, o: readonly number[]): BufferGeometry => {
    const at = new Map<number, number>(), index: number[] = []
    for (const i of from.index!.array) if (joint.getX(i) === bone) { if (!at.has(i)) at.set(i, at.size); index.push(at.get(i)!) }
    const pick = (name: string, move = false): BufferAttribute => {
      const src = (from.attributes[name] ?? a.geometry.attributes[name])!, to = new Float32Array(at.size * 3)
      for (const [i, n] of at) for (let q = 0; q < 3; q++) to[n * 3 + q] = src.getComponent(i, q) * (move ? k : 1) - (move ? o[q]! : 0)
      return new BufferAttribute(to, 3)
    }
    const g = new BufferGeometry()
    g.setAttribute('position', pick('position', true))
    g.setAttribute('normal', pick('normal'))
    g.setAttribute('color', pick('color'))
    g.setIndex(new BufferAttribute(new Uint16Array(index), 1))
    return g
  }
  const out: ChestGeo = {
    base: cut(a.geometry, 1, [0, 0, 0]), baseInk: cut(a.outline, 1, [0, 0, 0]), lid: cut(a.geometry, 2, CHEST_HINGE), lidInk: cut(a.outline, 2, CHEST_HINGE), soft: true
  }
  a.geometry.dispose()
  a.outline.dispose()
  return out
}

let kept: { cape: boolean; d: RigDresser } | null = null
/**
 * A place's dresser. The film and the first level after it share one: whom the first has put together, the other need not. Later
 * places have one each, so that what they put together goes with them.
 */
export const dresserOf = (c: Cast): RigDresser => {
  if (!c.part) { kept = null; return makeDresser(c) }
  if (kept?.cape !== capePhysics()) kept = { cape: capePhysics(), d: makeDresser(c) }
  return kept.d
}

export const makeDresser = (c: Cast): RigDresser => {
  const done = new Map<string, Assembled | null>()
  const cape = capePhysics()
  const of = (rig: Rig, who: RigWho): Assembled | null => {
    const key = `${who.id}|${who.key}`
    const hit = done.get(key)
    if (hit !== undefined) return hit
    const bones = rig.mesh.skeleton.bones.map(b => b.name)
    const own = wholeOf(who.id)
    const geo = own ? c.whole.get(modelOf(own)) : undefined
    let a: Assembled | null = null
    if (own && geo) a = assemble(geo, who.look, bones, { palette: FINE_PALETTE[paletteOf(who, own)], pivots: FINE_PIVOTS[own], cape })
    else if (who.look) {
      const k = kitGeo(who.id, who.look, c.kit, rig)
      if (!k.missing.length) a = assemble(k.geo, who.look, bones, { ...kitOptions(who.id, who.look), cape })
    }
    // A sculpt that names a bone this rig has not is not its sculpt.
    if (a?.missingBones.length) { a.geometry.dispose(); a.outline.dispose(); a = null }
    // (Not here yet is not "never": asked again once the rest of the cast has come.)
    if (a || !c.part) done.set(key, a)
    return a
  }
  return {
    has: (who) => {
      if (!c.part) return true
      const own = wholeOf(who.id)
      return own ? c.whole.has(modelOf(own)) : !who.look || recipeOf(who.id, who.look).parts.every(p => c.kit.has(p))
    },
    chest: (tier) => { const m = c.whole.get('enemy-mimic'); return m ? sculptedChest(m, tier) : null },
    prewarm: (rig, who) => { of(rig, who) },
    fit: (rig, who) => { of(rig, who)?.cape?.body(rig) },
    dress: (rig, who) => { const a = of(rig, who); if (a) dressRig(rig, a, { line: 'thin' }) }
  }
}
