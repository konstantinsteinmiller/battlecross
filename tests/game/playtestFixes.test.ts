import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { generateZone, generateArena, type ZonePlan } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { startAttrs } from '@/game/data/attributes'
import { OPENING, ZONES } from '@/game/data/zones'
import { CELL, SOLID_TERRAIN, cellOf, centerOf } from '@/game/sim/grid'
import { stride } from '@/game/sim/actors'
import { CAGE_SEEN_M, HELP_CALLS, HELP_MONOLOG, heroBusy, stepHelp } from '@/game/sim/camp'
import { plainStats } from '@/game/sim/stats'
import en from '@/i18n/locales/en'

/**
 * The fixes from the playtest of the new features (after #261):
 * - the cage's first cry (and the cut to it) waits while the hero hits the training dummy or lifts a chest's lid;
 * - the cage counts as found once the hero comes within sight of it (the goal turns "Find" → "Rescue the prisoners");
 * - holding a key square into a lone trunk slides the hero round it, and into a wall leaves him there.
 */
const DT = 1 / 30
const level1 = (seed: number): Sim => {
  const p: ZonePlan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
  const ref = referenceBuild({ cls: 'aegis', level: 1 })
  const sim = new Sim({ seed, w: p.w, h: p.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, p)
  createHero(sim, { build: ref.build, skills: ref.skills, x: p.start.x, z: p.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, p, 'plains', [])
  return sim
}
/** Step the cage's cries for `secs`; the bark keys said. */
const cries = (sim: Sim, secs: number): string[] => {
  const keys: string[] = []
  for (let t = 0; t < secs; t += DT) {
    stepHelp(sim, DT)
    for (const e of sim.events) if (e.t === 'bark') keys.push(e.key)
    sim.events.length = 0
  }
  return keys
}
const dummyNear = (sim: Sim): number => {
  const h = sim.hero.unit
  return sim.addUnit({ kind: 'trainingDummy', team: 1, rank: 'normal', level: 1, x: h.x + 1.2, z: h.z, r: 0.4, h: 1.4, s: plainStats({ hp: 100, dmg: 0, speed: 0 }), facing: 0 }).id
}

describe('the cage waits for the hero to be done (playtest of #261)', () => {
  it('no monologue and no cry while he hits the dummy; both, in order, a moment after he stops', () => {
    const sim = level1(5)
    expect(sim.camp, 'the first visit has its cage').toBeTruthy()
    const h = sim.hero.unit
    const dummy = dummyNear(sim)
    // He has walked off the start (the cries are due) and is on the dummy.
    cries(sim, DT)
    h.x += 3
    h.targetId = dummy
    expect(heroBusy(sim)).toBe(true)
    expect(cries(sim, 12)).toEqual([])
    h.targetId = 0
    expect(heroBusy(sim)).toBe(false)
    const keys = cries(sim, 6)
    expect(keys[0]).toBe(HELP_MONOLOG)
    expect(keys[1]).toBe(HELP_CALLS[0]!.key)
  })

  it('the first cry waits, too, when he takes the dummy on between the monologue and the cry', () => {
    const sim = level1(7)
    const h = sim.hero.unit
    cries(sim, DT)
    h.x += 3
    expect(cries(sim, 0.5)).toEqual([HELP_MONOLOG])
    h.targetId = dummyNear(sim)
    expect(cries(sim, 8)).toEqual([])
    h.targetId = 0
    expect(cries(sim, 4)).toContain(HELP_CALLS[0]!.key)
  })

  it('nor while a chest lid is lifting', () => {
    const sim = level1(9)
    cries(sim, DT)
    sim.hero.unit.x += 3
    sim.hero.opening = 0
    expect(heroBusy(sim)).toBe(true)
    expect(cries(sim, 6)).toEqual([])
    sim.hero.opening = -1
    expect(cries(sim, 6)).toContain(HELP_CALLS[0]!.key)
  })

  it('the cage is found once he comes within sight of it, not before', () => {
    const sim = level1(11)
    const cage = sim.chests.find(c => c.role === 'cage')!
    cries(sim, 0.2)
    expect(sim.camp!.seen ?? false).toBe(false)
    const h = sim.hero.unit
    h.x = cage.x
    h.z = cage.z + CAGE_SEEN_M - 2
    cries(sim, 0.1)
    expect(sim.camp!.seen).toBe(true)
  })

  it('the goal words exist: find, then rescue the prisoners', () => {
    const g = (en as Record<string, any>).goal
    expect(g.find).toMatch(/prisoners/i)
    expect(g.rescue).toMatch(/prisoners/i)
  })
})

describe('round a trunk (playtest of #261)', () => {
  const field = (): Sim => {
    const plan = generateArena(7)
    const sim = new Sim({ seed: 7, w: plan.w, h: plan.h, level: 5, difficulty: 1, mode: 'zone', zone: 'plains' })
    applyPlan(sim, plan)
    createHero(sim, {
      build: { level: 5, attrs: startAttrs(), equipped: { main: null, off: null, body: null, trinket1: null, trinket2: null }, passives: [] },
      skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 0
    })
    return sim
  }
  /** An open patch round the hero's cell, then the given cells (offsets from it) made solid. */
  const setUp = (cells: Array<[number, number]>): { sim: Sim; i: number; j: number } => {
    const sim = field()
    const u = sim.hero.unit
    const g = sim.grid
    const i = cellOf(u.x)
    const j = cellOf(u.z)
    for (let dj = -6; dj <= 2; dj++) for (let di = -6; di <= 6; di++) g.solid[(j + dj) * g.w + (i + di)] = 0
    for (const [di, dj] of cells) g.solid[(j + dj) * g.w + (i + di)] = SOLID_TERRAIN
    u.x = centerOf(i) + 0.15
    u.z = centerOf(j)
    return { sim, i, j }
  }

  it('a lone trunk straight ahead: he slides round it and on, the side he leans to', () => {
    const { sim, i, j } = setUp([[0, -2]])
    const u = sim.hero.unit
    for (let t = 0; t < 3; t += DT) stride(sim, u, 0, -1, DT)
    // Past the trunk's row, a little to the right (he leaned right of its middle).
    expect(u.z).toBeLessThan((j - 2) * CELL)
    expect(u.x).toBeGreaterThan(centerOf(i))
  })

  it('a wall straight ahead: he stays against it, no drift', () => {
    const wall: Array<[number, number]> = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(d => [d, -2] as [number, number])
    const { sim, i, j } = setUp(wall)
    const u = sim.hero.unit
    const x0 = u.x
    for (let t = 0; t < 3; t += DT) stride(sim, u, 0, -1, DT)
    expect(u.z).toBeGreaterThan((j - 1) * CELL - 0.01)
    expect(Math.abs(u.x - x0)).toBeLessThan(0.05)
    expect(cellOf(u.x)).toBe(i)
  })

  it('a slanting push along a face still slides as before (the side step is only for a square push)', () => {
    const { sim, j } = setUp([[-1, -2], [0, -2], [1, -2], [2, -2], [3, -2], [4, -2], [5, -2]])
    const u = sim.hero.unit
    const x0 = u.x
    for (let t = 0; t < 1; t += DT) stride(sim, u, 0.7, -0.7, DT)
    expect(u.x - x0).toBeGreaterThan(1)
    expect(u.z).toBeGreaterThan((j - 1) * CELL - 0.01)
  })
})

describe('a tap on the hunter or his beast answers at once (playtest of #261)', () => {
  it('the hero says his line on the first tap, no order, and only once; the scene then skips it; any other unit is not the scene\'s', async () => {
    const { armCameo, tapCameo, CAMEO_BEAST, CAMEO_LINE } = await import('@/game/coach/cameo')
    const sim = level1(3)
    const s = armCameo()
    const beast = sim.addUnit({ kind: CAMEO_BEAST, team: 0, rank: 'npc', level: 60, x: 5, z: 5, r: 1, h: 2, s: plainStats({ hp: 1000, dmg: 0, speed: 4 }), facing: 0 })
    // Before the scene plays, nothing to answer.
    expect(tapCameo(sim, s, beast)).toBe(false)
    s.phase = 'play'
    sim.events.length = 0
    expect(tapCameo(sim, s, beast)).toBe(true)
    expect(tapCameo(sim, s, beast)).toBe(true)
    expect(sim.events.filter(e => e.t === 'bark' && e.key === CAMEO_LINE)).toHaveLength(1)
    expect(s.said).toBe(true)
    expect(sim.hero.order.kind).not.toBe('interact')
    const other = dummyNear(sim)
    expect(tapCameo(sim, s, sim.get(other)!)).toBe(false)
  })
})
