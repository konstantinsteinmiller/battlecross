// @vitest-environment jsdom
import { Scene } from 'three'
import { afterAll, describe, expect, it } from 'vitest'
import { newKit } from '@/game/gfx/archKit'
import { bareParts, setTownParts, withParts } from '@/game/gfx/sculpt/townParts'
import { wildItems } from '@/game/gfx/sculpt/wildCatalogue'
import { packedTown, WILDS_BIN } from '../ui/townTools'
import { describe1, findFights, stubCanvas, trisOfMesher, trisOfScene } from './zfightTools'

stubCanvas()

/** The sculpted scenery, set pieces and places of the fight locations (roadmap #311): nothing in them lies in one plane with something else of another colour. */
describe('the sculpted fight locations: no two faces in one plane', () => {
  const parts = packedTown(WILDS_BIN)
  afterAll(() => setTownParts(null))
  it.each(wildItems().map(x => x.id))('%s', (id) => {
    const k = newKit()
    withParts(parts, () => wildItems().find(x => x.id === id)!.build(k))
    const tris = [...trisOfMesher(k.hull, 'hull'), ...trisOfMesher(k.detail, 'detail'), ...trisOfMesher(k.glow, 'glow')]
    expect(findFights(tris).map(describe1).slice(0, 6)).toEqual([])
  })

  it.each(['plains', 'hollows', 'woods', 'outskirts', 'crags', 'mines', 'tundra', 'temple', 'citadel', 'peak', 'fortress', 'rift'] as const)('%s as it is built out of them, invaded and on the first visit too; every part in its colours', async (z) => {
    const { generateZone } = await import('@/game/sim/zoneGen')
    const { ZONES } = await import('@/game/data/zones')
    const { buildTerrain } = await import('@/game/gfx/terrain')
    const { wildScenery } = await import('@/game/gfx/sculpt/wilds')
    const { LevelProps } = await import('@/game/gfx/levelProps')
    const { Vfx } = await import('@/game/gfx/vfx')
    const { setGround } = await import('@/game/gfx/ground')
    const { Sim } = await import('@/game/sim/world')
    const { applyPlan, populateZone } = await import('@/game/sim/director')
    const { invadedZone } = await import('@/game/data/invasion')
    const { armInvasion } = await import('@/game/sim/invasion')
    const bad: string[] = []
    bareParts.clear()
    for (const how of ['', 'invaded', 'first'] as const) {
      const inv = how === 'invaded'
      const plan = generateZone(inv ? invadedZone(z) : ZONES[z], 7, how === 'first' ? { tutorial: z === 'plains', openingPack: 2, cage: true, treasure: true } : undefined)
      setGround({ w: plan.w, h: plan.h, height: plan.height })
      const scene = new Scene()
      const terrain = await buildTerrain(plan, ZONES[z].theme, scene, async () => {}, async () => wildScenery(parts))
      const sim = new Sim({ seed: 7, w: plan.w, h: plan.h, level: 5, difficulty: 1, mode: 'zone', zone: z })
      applyPlan(sim, plan)
      if (inv) armInvasion(sim)
      populateZone(sim, plan, z, [])
      await new LevelProps(sim, new Vfx(scene), terrain.theme).build(plan, scene, undefined, parts)
      const f = findFights(trisOfScene(scene, [], 300), 0.006, 0.004, 8).map(describe1)
      if (f.length) bad.push(`${z} ${how}: ${f.join(' | ')}`)
    }
    expect([...bareParts], 'parts placed without a colour: white').toEqual([])
    expect(bad).toEqual([])
  }, 60_000)
})
