// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { Scene, type Mesh, type Object3D } from 'three'
import { stubCanvas, trisOf, trisOfMesher, trisOfScene, findFights, describe1, type Tri } from './zfightTools'

/**
 * No z-fighting in any static model: no two opaque faces drawn differently
 * that lie in one plane (within 6 mm; 3 mm on the small rigs), face the same
 * way and overlap. Such a pair tears and flickers as the camera moves (the
 * smithy floor did; a town's cobbles showed through house floors).
 *
 * Covered: every house archetype in every style, whole and ruined, closed and
 * enterable (with its interior), one and two storeys; every town prop; every
 * town and fallen Oakhaven as built (terrain, relief, houses, props, fences,
 * rooms open); every zone with its level props; every rig. And the ground is
 * never drawn under a building: the house's own pad is the floor there.
 *
 * `zfight.report.test.ts` lists the fights by the builder line that made them.
 */

stubCanvas()

const fights = (tris: Tri[], tol = 0.006): string[] => findFights(tris, tol, 0.004, 8).map(describe1)

describe('z-fighting: every static model', () => {
  it('the stretched first level as built (the robbed caravan #255, the digging mounds #254) and the props of the Undercroft (its rails, hoard and loot bays)', async () => {
    const { generateZone } = await import('@/game/sim/zoneGen')
    const { OPENING, ZONES } = await import('@/game/data/zones')
    const { buildTerrain } = await import('@/game/gfx/terrain')
    const { LevelProps } = await import('@/game/gfx/levelProps')
    const { Vfx } = await import('@/game/gfx/vfx')
    const { setGround } = await import('@/game/gfx/ground')
    const { Sim } = await import('@/game/sim/world')
    const { applyPlan, populateZone } = await import('@/game/sim/director')
    const { generateUndercroft } = await import('@/game/sim/undercroftMap')
    const { armUndercroft } = await import('@/game/sim/undercroft')
    const { UndercroftProps } = await import('@/game/gfx/undercroftProps')
    const { createHero } = await import('@/game/sim/hero')
    const { startAttrs } = await import('@/game/data/attributes')
    const { noGear } = await import('@/game/data/items')
    const bad: string[] = []
    for (const seed of [3, 11]) {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
      setGround({ w: plan.w, h: plan.h, height: plan.height })
      const scene = new Scene()
      const terrain = await buildTerrain(plan, ZONES.plains.theme, scene, async () => {})
      const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
      applyPlan(sim, plan)
      populateZone(sim, plan, 'plains', [])
      await new LevelProps(sim, new Vfx(scene), terrain.theme).build(plan, scene)
      const f = fights(trisOfScene(scene, [], 300))
      if (f.length) bad.push(`first level#${seed}: ${f.join(' | ')}`)
    }
    {
      const plan = generateUndercroft(3)
      setGround({ w: plan.w, h: plan.h, height: plan.height })
      const scene = new Scene()
      const terrain = await buildTerrain(plan, 'cave', scene, async () => {})
      const sim = new Sim({ seed: 3, w: plan.w, h: plan.h, level: 4, difficulty: 1, mode: 'zone', zone: 'hollows' })
      applyPlan(sim, plan)
      createHero(sim, { build: { level: 4, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 0 })
      armUndercroft(sim)
      void terrain
      new UndercroftProps(sim, new Vfx(scene), () => {}).build(scene)
      const f = fights(trisOfScene(scene, [], 300))
      if (f.length) bad.push(`undercroft: ${f.join(' | ')}`)
    }
    expect(bad).toEqual([])
  }, 300_000)

  it('every zone with its level props', async () => {
    const { generateZone } = await import('@/game/sim/zoneGen')
    const { ZONES } = await import('@/game/data/zones')
    const { buildTerrain } = await import('@/game/gfx/terrain')
    const { LevelProps } = await import('@/game/gfx/levelProps')
    const { Vfx } = await import('@/game/gfx/vfx')
    const { setGround } = await import('@/game/gfx/ground')
    const { Sim } = await import('@/game/sim/world')
    const { applyPlan, populateZone } = await import('@/game/sim/director')
    const { invadedZone } = await import('@/game/data/invasion')
    const { armInvasion } = await import('@/game/sim/invasion')
    const bad: string[] = []
    for (const z of ['plains', 'hollows', 'woods', 'outskirts', 'crags', 'mines', 'tundra', 'temple', 'citadel', 'peak', 'fortress', 'rift'] as const) {
      // Two visits, and the afterplay's invaded self: its ruins, scars and pylons;
      // and the plains' first visit, its camp of rescued teachers (#156).
      for (const [seed, inv, first] of [[3, false, false], [11, false, false], [3, true, false], [3, false, true]] as const) {
        if (first && z !== 'plains') continue
        const plan = first ? generateZone(ZONES[z], seed, { tutorial: true, openingPack: 2 }) : generateZone(inv ? invadedZone(z) : ZONES[z], seed)
        setGround({ w: plan.w, h: plan.h, height: plan.height })
        const scene = new Scene()
        const terrain = await buildTerrain(plan, ZONES[z].theme, scene, async () => {})
        const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 5, difficulty: 1, mode: 'zone', zone: z })
        applyPlan(sim, plan)
        if (inv) armInvasion(sim)
        populateZone(sim, plan, z, [])
        await new LevelProps(sim, new Vfx(scene), terrain.theme).build(plan, scene)
        const f = fights(trisOfScene(scene, [], 300))
        if (f.length) bad.push(`${z}${inv ? ' invaded' : first ? ' first visit' : ''}#${seed}: ${f.join(' | ')}`)
      }
    }
    expect(bad).toEqual([])
  }, 300_000)

  it('the siege\'s field as built (afterplay §8): its ground and walls, the gate, bell, platforms and stands, every defence up and a ram', async () => {
    const { generateSiege } = await import('@/game/sim/siegeMap')
    const { ZONES } = await import('@/game/data/zones')
    const { buildTerrain } = await import('@/game/gfx/terrain')
    const { SiegeProps } = await import('@/game/gfx/siegeProps')
    const { Vfx } = await import('@/game/gfx/vfx')
    const { setGround } = await import('@/game/gfx/ground')
    const { Sim } = await import('@/game/sim/world')
    const { applyPlan } = await import('@/game/sim/director')
    const { createHero } = await import('@/game/sim/hero')
    const { armSiege, buildDefence } = await import('@/game/sim/siege')
    const { startAttrs } = await import('@/game/data/attributes')
    const { noGear } = await import('@/game/data/items')
    const plan = generateSiege(5)
    setGround({ w: plan.w, h: plan.h, height: plan.height })
    const scene = new Scene()
    await buildTerrain(plan, ZONES.outskirts.theme, scene, async () => {})
    const sim = new Sim({ seed: 5, w: plan.w, h: plan.h, level: 40, difficulty: 1, mode: 'arena', zone: 'siege' })
    applyPlan(sim, plan)
    createHero(sim, { build: { level: 40, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 0 })
    const s = armSiege(sim, { tier: 'normal', cap: 28, commander: { look: 'captain', voice: 'hale' } })
    s.marks = 99
    for (let k = 0; k < 3; k++) { buildDefence(sim, 'ballista'); buildDefence(sim, 'cauldron') }
    const props = new SiegeProps(sim, new Vfx(scene))
    props.build(scene)
    props.update(0.016)
    expect(fights(trisOfScene(scene, [], 300))).toEqual([])
  }, 120_000)

  it('every rig, its layered clothing included', async () => {
    const { buildHumanoid } = await import('@/game/gfx/rigs/humanoid')
    const { LOOKS } = await import('@/game/gfx/rigs/looks')
    const cr = await import('@/game/gfx/rigs/creatures')
    const bad: string[] = []
    for (const [id, look] of Object.entries(LOOKS)) {
      for (const d of [0, 1, 2] as const) {
        const f = fights(trisOf(buildHumanoid(look, d).mesh.geometry, null, id, [], 'rig'), 0.003)
        if (f.length) bad.push(`${id} q${d}: ${f.join(' | ')}`)
      }
      // And as a foe wears it (#74: the scowl, the brows, the fangs).
      const ff = fights(trisOf(buildHumanoid({ ...look, fierce: true }, 1).mesh.geometry, null, id, [], 'rig'), 0.003)
      if (ff.length) bad.push(`${id} fierce: ${ff.join(' | ')}`)
    }
    // Every creature variant the game can build (`CREATURE_BUILDS`): a new one is checked by being added there.
    for (const [id, b] of Object.entries(cr.CREATURE_BUILDS)) {
      const f = fights(trisOf(b().mesh.geometry, null, id, [], 'rig'), 0.003)
      if (f.length) bad.push(`${id}: ${f.join(' | ')}`)
    }
    expect(bad).toEqual([])
  }, 120_000)

  it('every town animal, in every coat and pose (#97)', async () => {
    const { animalKits, CAT_COATS, DOG_COATS, SQUIRREL_COAT } = await import('@/game/gfx/townAnimals')
    const bad: string[] = []
    const all = [
      ...CAT_COATS.flatMap((c, i) => (['stand', 'sit'] as const).map(p => [`cat ${i} ${p}`, animalKits('cat', c, p)] as const)),
      ...DOG_COATS.flatMap((c, i) => (['stand', 'sit'] as const).map(p => [`dog ${i} ${p}`, animalKits('dog', c, p)] as const)),
      ['squirrel', animalKits('squirrel', SQUIRREL_COAT)] as const,
      ['chicken', animalKits('chicken', CAT_COATS[0]!)] as const
    ]
    for (const [name, k] of all) {
      // Each part on its own (they move apart), and the body with its head and
      // tail where they hang.
      for (const [part, kit] of [['body', k.body], ['head', k.head], ['tail', k.tail], ...k.legs.map((l, i) => [`leg ${i}`, l.kit] as const)] as const) {
        if (!kit) continue
        const tris: Tri[] = []
        for (const [ln, m] of [['hull', kit.hull], ['detail', kit.detail]] as const) trisOfMesher(m, `${part}.${ln}`, tris)
        const f = fights(tris, 0.003)
        if (f.length) bad.push(`${name} ${part}: ${f.join(' | ')}`)
      }
    }
    expect(bad).toEqual([])
  })

  it('the detector finds a fight, and lets a real step or a same-look overlap be', () => {
    const quad = (y: number, x0: number, tag: string, look?: string): Tri[] => {
      const t = (ax: number, az: number, bx: number, bz: number, cx: number, cz: number): Tri =>
        ({ ax, ay: y, az, bx, by: y, bz, cx, cy: y, cz, nx: 0, ny: 1, nz: 0, d: y, tag, look })
      return [t(x0, 1, x0 + 1, 1, x0 + 1, 0), t(x0, 1, x0 + 1, 0, x0, 0)]
    }
    expect(findFights([...quad(0, 0, 'a', 'x'), ...quad(0.002, 0.5, 'b', 'y')]).length).toBeGreaterThan(0)
    // A real step (2 cm), or two faces drawn exactly alike, cannot flicker.
    expect(findFights([...quad(0, 0, 'a', 'x'), ...quad(0.02, 0.5, 'b', 'y')])).toEqual([])
    expect(findFights([...quad(0, 0, 'a', 'x'), ...quad(0.002, 0.5, 'b', 'x')])).toEqual([])
    // Touching edges are not an overlap.
    expect(findFights([...quad(0, 0, 'a', 'x'), ...quad(0, 1, 'b', 'y')])).toEqual([])
  })
})
