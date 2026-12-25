import { ENEMY_BY_ID, MINIONS } from '../../data/enemies'
import { makeRigView, disposeRigView } from '../rigs/index'
import { labCharacters, labUnit, type LabChar } from '../rigs/labCatalogue'
import { sculptLook } from './reference'
import type { SculptGeo } from './partGeo'
import { kitGeo, KIT_HIGH_TRIS, type KitParts } from './kit'
import { recipeOf } from './recipes'

/**
 * ─── sculpt-todo.md (#300) ────────────────────────────────────────────────────
 *
 * Every character model of the game and whether it is sculpted (whole, or put together from the kit): the high-poly figure and the low-poly one thinned from it
 * (`sculpt-3d-models.md` says how). `tests/ui/sculptTodo.test.ts` keeps the file current (`SCULPT_TODO_WRITE=1` writes it).
 */

/** What a high-poly sculpt may have, and how much more than the drawn figure its low-poly one may (the owner, 2026-12-24). */
export const HIGH_TRIS = 15000
export const LOW_OVER_DRAWN = 1.25

/** Creatures that are one mesh and one rig in other colours and sizes (owner, 2026-12-24): sculpted once. */
export const CREATURE_MODEL: Readonly<Record<string, string>> = {
  // The Goblin King's second phase calls Tusker back for one charge: the same boar with another script.
  'enemy:tuskerCameo': 'enemy:tusker',
  'minion:dragonAlly': 'enemy:voidDragon', 'enemy:elderDragon': 'enemy:voidDragon', 'enemy:voidDrake': 'enemy:voidDragon',
  'minion:packHawk': 'enemy:wyvernMatriarch', 'enemy:wyvern': 'enemy:wyvernMatriarch', 'enemy:harpy': 'enemy:wyvernMatriarch', 'enemy:drakeHatchling': 'enemy:wyvernMatriarch'
}

/** Characters that are one model: a foe, a companion and the townsperson of the same look, whatever they are called. */
export const lookModel = (c: LabChar): string => {
  const e = c.kind === 'enemy' ? ENEMY_BY_ID[c.ref] : undefined
  if (e?.rig === 'humanoid') return `look:${e.look ?? e.id}`
  const m = c.kind === 'minion' ? MINIONS[c.ref] : undefined
  if (m?.rig === 'humanoid') return `look:${m.look}`
  return c.kind === 'look' ? `look:${c.ref}` : CREATURE_MODEL[c.id] ?? c.id
}

const n = (v: number): string => v.toLocaleString('en-US')

export const todoMarkdown = (high: ReadonlyMap<string, SculptGeo>, low: ReadonlyMap<string, SculptGeo>, kit: { high: KitParts; low: KitParts }): string => {
  const models = new Map<string, LabChar[]>()
  for (const c of labCharacters()) models.set(lookModel(c), [...(models.get(lookModel(c)) ?? []), c])
  const rows = [...models.values()].map((cs) => {
    const c = cs.find(x => high.has(x.id)) ?? cs[0]!
    const look = sculptLook(c.id)
    const v = look ? makeRigView(labUnit(c), look) : makeRigView(labUnit(c))
    const drawn = v.rig.tris
    const tris = (g?: SculptGeo): number => (g?.index.length ?? 0) / 3
    let h = tris(high.get(c.id))
    let l = tris(low.get(c.id))
    let parts = ''
    if (!(h && l) && look) {
      const id = c.kind === 'hero' ? c.id : lookModel(c)
      const [a, b] = [kitGeo(id, look, kit.high, v.rig), kitGeo(id, look, kit.low, v.rig)]
      if (!a.missing.length && !b.missing.length) { h = tris(a.geo); l = tris(b.geo); parts = recipeOf(id, look).parts.join(', ') }
    }
    disposeRigView(v)
    return { c, cs, drawn, h, l, parts, humanoid: !!look }
  })
  const done = rows.filter(r => r.h && r.l)
  const who = (cs: LabChar[]): string => `${[...new Set(cs.map(c => c.name))].join(', ')} (${cs.map(c => `\`${c.id}\``).join(', ')})`
  const L: string[] = []
  L.push('# Sculpt todo (#300)', '')
  L.push('Written by `tests/ui/sculptTodo.test.ts` (`SCULPT_TODO_WRITE=1 pnpm vitest run tests/ui/sculptTodo.test.ts`): do not edit by hand.')
  L.push('How a model is made: [sculpt-3d-models.md](sculpt-3d-models.md). `/lab` (dev server only) shows the drawn, the low-poly and the')
  L.push('high-poly figure side by side in every animation.', '')
  L.push(`Budgets: high poly about ${n(HIGH_TRIS)} triangles; low poly about as many as the drawn figure, at most ${LOW_OVER_DRAWN} times.`, '')
  const [whole, built] = [done.filter(r => !r.parts), done.filter(r => r.parts)]
  L.push(`Done: ${done.length} of ${rows.length} models, ${whole.length} sculpted whole and ${built.length} put together from the kit.`, '')
  L.push(`## Sculpted whole (${whole.length})`, '')
  L.push('| Character | Drawn | Low poly | High poly |', '|---|---|---|---|')
  for (const r of whole) L.push(`| ${who(r.cs)} | ${n(r.drawn)} | ${n(r.l)} | ${n(r.h)} |`)
  L.push('', `## Put together from the kit (${built.length})`, '')
  L.push(`${kit.high.size} parts, loaded once (\`art-3d/sculpt/kit/high.glb\`, \`low.glb\`); \`src/game/gfx/sculpt/recipes.ts\` says who wears what. High poly up to ${n(KIT_HIGH_TRIS)}.`, '')
  L.push('| Character | Drawn | Low poly | High poly | Parts |', '|---|---|---|---|---|')
  for (const r of built) L.push(`| ${who(r.cs)} | ${n(r.drawn)} | ${n(r.l)} | ${n(r.h)} | ${r.parts} |`)
  for (const [title, humanoid] of [['People and humanoid monsters', true], ['Animals and other monsters', false]] as const) {
    const left = rows.filter(r => !(r.h && r.l) && r.humanoid === humanoid)
    L.push('', `## To sculpt: ${title.toLowerCase()} (${left.length})`, '')
    L.push('| Character | Drawn | Low poly up to |', '|---|---|---|')
    for (const r of left) L.push(`| ${who(r.cs)} | ${n(r.drawn)} | ${n(Math.round(r.drawn * LOW_OVER_DRAWN / 10) * 10)} |`)
  }
  L.push('')
  return L.join('\n')
}
