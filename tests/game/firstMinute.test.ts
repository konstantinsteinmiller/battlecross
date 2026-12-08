import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero, refreshHeroStats } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { heroStats } from '@/game/sim/stats'
import { OPENING, ZONES } from '@/game/data/zones'
import { FIRST_BLADE, ITEM_BY_ID } from '@/game/data/items'
import { RUSH_COUNT, RUSH_SLAM_R, rushGroup, rushSlam } from '@/game/sim/rush'
import { firstActionsDone, pastSign, SIGN_PAST_M } from '@/game/sim/camp'
import { openChest } from '@/game/sim/interact'
import { heroLook, lookKey } from '@/game/gfx/rigs/looks'
import { spawnDummy } from '@/game/coach/dummy'

/**
 * #277, the first level's first minute: the goblin rush in the tall grass and its slam, level 2 for beating it, the first chest's
 * blade (about +6 damage, a bigger glowing sword), and the cage's first cry kept off the first actions.
 */

const start = (seed: number): { sim: Sim; plan: ReturnType<typeof generateZone> } => {
  const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
  const ref = referenceBuild({ cls: 'aegis', level: 1 })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  return { sim, plan }
}

const SEEDS = [1, 2, 3, 5, 7, 11, 42, 99]

describe('the goblin rush (#277)', () => {
  it('the first pack is seven goblins crouched in tall grass on the far rim of its clearing', () => {
    for (const seed of SEEDS) {
      const { plan, sim } = start(seed)
      const p = plan.packs[0]!
      expect(p.rush, `seed ${seed}`).toBeTruthy()
      expect(p.kinds.length, `seed ${seed}`).toBe(p.rush!.length)
      expect(p.kinds.length).toBeGreaterThanOrEqual(6)
      expect(p.kinds.length).toBeLessThanOrEqual(RUSH_COUNT)
      expect(new Set(p.kinds)).toEqual(new Set(['goblin']))
      // Each in a patch of grass, nearer the rim than the middle, and none on the hero's side of the clearing.
      const grass = plan.dressing!.filter(d => d.kind === 'tallGrass')
      expect(grass.length).toBeGreaterThanOrEqual(p.rush!.length * 2)
      for (const s of p.rush!) {
        expect(grass.some(g => Math.hypot(g.x - s.x, g.z - s.z) < 0.1)).toBe(true)
        expect(Math.hypot(s.x - p.x, s.z - p.z)).toBeGreaterThan(p.r * 0.5)
      }
      const rushers = sim.units.filter(u => u.rush)
      expect(rushers.length).toBe(p.kinds.length)
      for (const u of rushers) expect(u.hp).toBe(1)
      expect(rushGroup(sim)).toBe(0)
    }
  })

  it('the first Shield Slam among them fells every one in reach at once; a second does nothing more', () => {
    const { sim } = start(3)
    const h = sim.hero.unit
    const rushers = sim.units.filter(u => u.rush)
    // Gather them round the hero (they have charged).
    rushers.forEach((u, k) => { u.x = u.px = h.x + Math.cos(k) * 2.5; u.z = u.pz = h.z + Math.sin(k) * 2.5 })
    const far = rushers[rushers.length - 1]!
    far.x = far.px = h.x + RUSH_SLAM_R + 3
    expect(rushSlam(sim)).toBe(rushers.length - 1)
    expect(rushers.filter(u => u.alive)).toEqual([far])
    far.x = far.px = h.x + 1
    expect(rushSlam(sim)).toBe(0)
  })

  it('beating the rush is level 2', () => {
    const { sim, plan } = start(5)
    expect(sim.hero.level).toBe(1)
    for (const u of sim.units) if (u.rush) { u.hp = 0; u.alive = false }
    for (let i = 0; i < 10; i++) stepSim(sim, plan, 1 / 30)
    expect(sim.groups[0]!.cleared).toBe(true)
    expect(sim.hero.level).toBe(2)
  })
})

describe('the first chest (#277)', () => {
  it('holds the Sunford blade, worth about +6 damage over the starting sword', () => {
    const { sim } = start(7)
    const c = sim.chests.find(q => q.role === 'tutorial')!
    expect(c.loot.some(d => d.kind === 'item' && d.item === FIRST_BLADE)).toBe(true)
    const ref = referenceBuild({ cls: 'aegis', level: 1 })
    const build = { ...ref.build, equipped: { ...ref.build.equipped, main: 'rustedShortsword' } }
    const dmg = (b: typeof build): number => { const s = heroStats(b); return s.baseDmg * s.damageMul }
    const up = dmg({ ...build, equipped: { ...build.equipped, main: FIRST_BLADE } }) - dmg(build)
    expect(Math.round(up)).toBeGreaterThanOrEqual(5)
    expect(Math.round(up)).toBeLessThanOrEqual(7)
    void refreshHeroStats
  })

  it('is not in any table: it never drops anywhere else', () => {
    expect(ITEM_BY_ID[FIRST_BLADE]!.drop.src).toBe('gift')
  })

  it('makes the hero\'s sword look different: longer, with a glowing fuller', () => {
    const plain = heroLook({ main: 'rustedShortsword', off: 'woodenBuckler', body: 'paddedTunic' } as never)
    const blade = heroLook({ main: FIRST_BLADE, off: 'woodenBuckler', body: 'paddedTunic' } as never)
    expect(plain.edge).toBeUndefined()
    expect(blade.edge).toBe(2)
    expect(lookKey(plain)).not.toBe(lookKey(blade))
  })
})

describe('no film over the first actions (#277)', () => {
  it('waits for the chest and the dummy, or for the hero to walk on past the signpost', () => {
    // (The dummy stands on the old first level only since #Event-Analysis round 3: the stretched one has the chest thief.)
    const plan = generateZone(ZONES.plains, 11, { tutorial: true, openingPack: OPENING.pack })
    const sim = new Sim({ seed: 11, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
    applyPlan(sim, plan)
    const ref = referenceBuild({ cls: 'aegis', level: 1 })
    createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
    populateZone(sim, plan, 'plains', [])
    expect(spawnDummy(sim, plan)).toBeTruthy()
    expect(firstActionsDone(sim)).toBe(false)
    const c = sim.chests.find(q => q.role === 'tutorial')!
    openChest(sim, c)
    expect(firstActionsDone(sim)).toBe(false)
    for (const u of sim.units) if (u.kind === 'trainingDummy') { u.hp = 0; u.alive = false }
    expect(firstActionsDone(sim)).toBe(true)
  })

  it('the signpost by the landing is known to the sim, and walking past it counts', () => {
    for (const seed of SEEDS) {
      const { sim, plan } = start(seed)
      if (!sim.roadSign) continue
      const s = sim.roadSign
      const x0 = plan.start.x
      const z0 = plan.start.z
      const h = sim.hero.unit
      expect(pastSign(sim, x0, z0)).toBe(false)
      const d = Math.hypot(s.x - x0, s.z - z0)
      const k = (d + SIGN_PAST_M + 0.5) / d
      h.x = x0 + (s.x - x0) * k
      h.z = z0 + (s.z - z0) * k
      expect(pastSign(sim, x0, z0), `seed ${seed}`).toBe(true)
    }
    expect(SEEDS.some(seed => !!start(seed).sim.roadSign)).toBe(true)
  })
})
