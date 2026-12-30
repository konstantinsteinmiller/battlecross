// @vitest-environment jsdom
import { Scene } from 'three'
import { expect, it } from 'vitest'
import { OPENING, ZONES } from '@/game/data/zones'
import { setGround } from '@/game/gfx/ground'
import { LevelProps } from '@/game/gfx/levelProps'
import { FILM_PARTS, LAND_PARTS } from '@/game/gfx/sculpt/wildSteps'
import { wildScenery } from '@/game/gfx/sculpt/wilds'
import { buildTerrain } from '@/game/gfx/terrain'
import { Vfx } from '@/game/gfx/vfx'
import { carveStage } from '@/game/intro/runner'
import { INTRO_SEED, INTRO_ZONE } from '@/game/intro/script'
import { applyPlan, populateZone } from '@/game/sim/director'
import { Sim } from '@/game/sim/world'
import { generateZone, type ZonePlan } from '@/game/sim/zoneGen'
import { stubCanvas } from '../game/zfightTools'
import { packedWilds } from './townTools'

stubCanvas()

/** The parts a place is really built of. */
const partsOf = async (zone: 'plains' | 'tundra', plan: ZonePlan): Promise<Set<string>> => {
  const asked = new Set<string>(), parts = new Map(packedWilds()), get = parts.get.bind(parts)
  parts.get = (id) => { if (parts.has(id)) asked.add(id); return get(id) }
  setGround({ w: plan.w, h: plan.h, height: plan.height })
  const scene = new Scene()
  const terrain = await buildTerrain(plan, ZONES[zone].theme, scene, async () => {}, async () => wildScenery(parts))
  const sim = new Sim({ seed: 7, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone })
  applyPlan(sim, plan)
  populateZone(sim, plan, zone, [])
  await new LevelProps(sim, new Vfx(scene), terrain.theme).build(plan, scene, undefined, parts)
  return asked
}

/** A new player's film and first level wait for a small file of scenery each: nothing in them may need the big one. */
it('the film and the first level are built of their own files alone', async () => {
  const film = generateZone(ZONES[INTRO_ZONE as 'tundra'], INTRO_SEED, {})
  carveStage(film)
  expect([...await partsOf('tundra', film)].sort()).toEqual([...FILM_PARTS].sort())
  const land = new Set<string>()
  for (const seed of [1, 2, 3]) for (const cage of [true, false]) for (const p of await partsOf('plains', generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack, cage, treasure: true }))) land.add(p)
  expect([...land].filter(p => !FILM_PARTS.includes(p)).sort()).toEqual([...LAND_PARTS].sort())
}, 60_000)
