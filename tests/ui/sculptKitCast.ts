import type { Look } from '@/game/gfx/rigs/humanoid'
import { labCharacters, labUnit, type LabChar } from '@/game/gfx/rigs/labCatalogue'
import { makeRigView, type RigView } from '@/game/gfx/rigs/index'
import { FINE_BUDGET } from '@/game/gfx/sculpt/fine'
import { kitGeo, kitOptions, readKit, type KitParts, type KitSpan } from '@/game/gfx/sculpt/kit'
import type { SculptGeo } from '@/game/gfx/sculpt/partGeo'
import { recipeOf } from '@/game/gfx/sculpt/recipes'
import { sculptLook } from '@/game/gfx/sculpt/reference'
import { lookModel } from '@/game/gfx/sculpt/todo'
import { readGlb } from './sculptTools'

/** Every humanoid without a sculpt of its own: what the kit puts together. */
export interface Dressed { id: string; c: LabChar; look: Look }
export const KIT_CAST: readonly Dressed[] = (() => {
  const all = labCharacters().filter(c => sculptLook(c.id))
  const idOf = (c: LabChar): string => c.kind === 'hero' ? c.id : lookModel(c)
  const whole = new Set(all.filter(c => FINE_BUDGET[c.id]).map(idOf))
  const out = new Map<string, Dressed>()
  for (const c of all) if (!whole.has(idOf(c)) && !out.has(idOf(c))) out.set(idOf(c), { id: idOf(c), c, look: sculptLook(c.id)! })
  return [...out.values()]
})()

/** The fewest of them that between them wear every part (for the slow checks). */
export const kitCover = (): Dressed[] => {
  const left = new Set(KIT_CAST.flatMap(d => recipeOf(d.id, d.look).parts))
  const out: Dressed[] = []
  while (left.size) {
    const news = (d: Dressed): number => recipeOf(d.id, d.look).parts.filter(p => left.has(p)).length
    const best = KIT_CAST.reduce((a, b) => news(b) > news(a) ? b : a)
    out.push(best)
    for (const p of recipeOf(best.id, best.look).parts) left.delete(p)
  }
  return out
}

export const readKitFile = (level: 'high' | 'low'): Promise<KitParts> => readGlb(`kit/${level}.glb`, readKit)

export const dressed = (d: Dressed, kit: KitParts): { v: RigView; bones: string[]; geo: SculptGeo; missing: string[]; spans: KitSpan[]; opts: ReturnType<typeof kitOptions> } => {
  const v = makeRigView(labUnit(d.c), d.look)
  return { v, bones: v.rig.mesh.skeleton.bones.map(b => b.name), ...kitGeo(d.id, d.look, kit, v.rig), opts: kitOptions(d.id, d.look) }
}
