import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { labCharacters, labHeroLook, labUnit } from '@/game/gfx/rigs/labCatalogue'
import { makeRigView } from '@/game/gfx/rigs/index'
import { assemble, dressRig, type Assembled } from '@/game/gfx/sculpt/assemble'
import { FINE_BUDGET, FINE_PALETTE, FINE_PIVOTS, LOW_BUDGET, modelOf, sheetOf } from '@/game/gfx/sculpt/fine'
import { readSculpt, type SculptGeo } from '@/game/gfx/sculpt/partGeo'
import { sculptLook } from '@/game/gfx/sculpt/reference'
import { withGrips } from '@/game/gfx/sculpt/grips'
import { ROLES, roleColors } from '@/game/gfx/sculpt/roles'
import { checkSculpt } from '@/game/gfx/sculpt/verify'
import { describe1, findFights, trisOf } from '../game/zfightTools'
import { inkOnHead, loose, readGlb, topOf } from './sculptTools'

/**
 * The high-poly sculpts (#300, 2026-12-24: the hero at 15,000 triangles, the goblin at 10,000), and what the owner asked of
 * every sculpt that day: exactly the drawn figure's size on its own rig, and an ink line that never runs over the face.
 */
const ROOT = resolve(__dirname, '../../art-3d/sculpt')
const read = (id: string, file: string): Promise<SculptGeo> => readGlb(file, s => readSculpt(id, s))
const readLow = (id: string): Promise<SculptGeo> => read(id, `low/${modelOf(id)}.glb`)
const readFine = (id: string): Promise<SculptGeo> => read(id, `fine/${modelOf(id)}.glb`)

const IDS = Object.keys(FINE_BUDGET)
const setup = (id: string) => {
  const c = labCharacters().find(x => x.id === id)!
  /** Null for a beast: no clothes, no hands. */
  const look = sculptLook(id) ?? null
  const v = look ? makeRigView(labUnit(c), look) : makeRigView(labUnit(c))
  return { c, look, v, bones: v.rig.mesh.skeleton.bones.map(b => b.name), names: (n: string[]) => look || n.includes('handR') ? withGrips(n) : n, fine: { palette: FINE_PALETTE[id], pivots: FINE_PIVOTS[id] } }
}
const both = async (id: string): Promise<Array<[string, Assembled, SculptGeo]>> => {
  const { look, bones, fine } = setup(id)
  const [h, l] = [await readFine(id), await readLow(id)]
  return [['high poly', assemble(h, look, bones, fine), h], ['low poly', assemble(l, look, bones, fine), l]]
}

describe('the high-poly sculpts (#300)', () => {
  it('a figure with hands gets its grips even when nobody names its look: no fist is left on the root, in the air when it falls', async () => {
    const { bones, fine } = setup('enemy:goblin')
    const a = assemble(await readLow('enemy:goblin'), null, bones, fine)
    expect(a.missingBones).toEqual([])
    const joint = a.geometry.attributes.skinIndex!, share = a.geometry.attributes.skinWeight!, root = bones.indexOf('root')
    let onRoot = 0
    for (let i = 0; i < joint.count; i++) if (share.getX(i) > 0 && joint.getX(i) === root) onRoot++
    expect(onRoot).toBe(0)
  })
  it.each(IDS)('%s: in budget, closed, on the rig\'s bones, and no tear in any animation', async (id) => {
    const { c, look, bones, fine } = setup(id)
    const checks = checkSculpt(c, look, await readFine(id), bones, FINE_BUDGET[id]!, fine)
    expect(checks.filter(x => !x.ok).map(x => `${x.id}: ${x.note}`)).toEqual([])
  }, 120_000)

  it.each(IDS)('%s, low poly: about as many triangles as the drawn figure, closed, on its bones, and no tear in any animation', async (id) => {
    const { c, look, bones, fine, v } = setup(id)
    const checks = checkSculpt(c, look, await readLow(id), bones, LOW_BUDGET[id]!, fine)
    expect(checks.filter(x => !x.ok).map(x => `${x.id}: ${x.note}`)).toEqual([])
    expect(LOW_BUDGET[id]! / v.rig.tris).toBeLessThan(1.25)
  }, 120_000)

  it.each(IDS)('%s, low poly: no two surfaces z-fight', async (id) => {
    const { look, bones, fine } = setup(id)
    const a = assemble(await readLow(id), look, bones, fine)
    expect(findFights(trisOf(a.geometry, null, id, [], 'rig'), 0.003, 0.004, 8).map(describe1)).toEqual([])
  }, 120_000)

  it.each(IDS)('%s: no two surfaces z-fight', async (id) => {
    const { look, bones, fine } = setup(id)
    const a = assemble(await readFine(id), look, bones, fine)
    expect(findFights(trisOf(a.geometry, null, id, [], 'rig'), 0.003, 0.004, 8).map(describe1)).toEqual([])
  }, 120_000)

  it.each(IDS)('%s: every sculpt stands exactly as tall as the drawn figure, on the same bones', async (id) => {
    const drawn = topOf(setup(id).v.rig.mesh)
    expect(drawn).toBeGreaterThan(id.startsWith('pet:') ? 0.35 : /strayRat|cragMole|broodling/.test(id) ? 0.4 : 0.5)
    for (const [name, a] of await both(id)) {
      const { v, bones, names } = setup(id)
      dressRig(v.rig, a, { line: 'thin' })
      expect(Math.abs(topOf(v.rig.mesh) - drawn), name).toBeLessThan(0.012)
      expect(v.rig.mesh.skeleton.bones.map(b => b.name), name).toEqual(names(bones))
      expect(v.rig.outline!.scale.toArray(), name).toEqual(v.rig.mesh.scale.toArray())
    }
  }, 60_000)

  it.each(IDS)('%s: the ink runs round the basic head and never on the face', async (id) => {
    const { bones, names: all, look } = setup(id)
    const names = all(bones)
    for (const [name, a, geo] of await both(id)) {
      const { face, head } = inkOnHead(a, geo, names, FINE_PIVOTS[id])
      expect(face, name).toBe(0)
      // (The mimic is all head and has none of its own.)
      if (names.includes('head')) expect(head, `${name}: the head keeps its outline`).toBeGreaterThan(look ? 150 : 300)
    }
  }, 60_000)

  // The owner, 2026-12-24: the wolf's eyes hung in the air before its head. From the front nobody saw it.
  it.each(IDS)('%s: no piece hangs loose in the air', async (id) => {
    for (const [name, a] of await both(id)) expect(loose(a, setup(id).names(setup(id).bones)), name).toEqual([])
  }, 60_000)

  it('colours a role as the drawn rig colours the same piece', () => {
    const hero = labHeroLook('m')
    const rc = roleColors(hero)
    expect(Object.keys(rc).sort()).toEqual([...ROLES].sort())
    expect([rc.top, rc.hair, rc.fore, rc.cape]).toEqual([hero.top, hero.hair, hero.skin, hero.cape])
  })

  it('has a model and a sheet for each', () => {
    for (const id of IDS) for (const f of [`fine/${modelOf(id)}.glb`, `low/${modelOf(id)}.glb`, `concepts/${sheetOf(id)}.png`]) expect(existsSync(resolve(ROOT, f)), f).toBe(true)
  })
})
