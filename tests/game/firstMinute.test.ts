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
import { rushGroup } from '@/game/sim/rush'
import { dealDamage } from '@/game/sim/combat'
import { firstActionsDone, pastSign, SIGN_PAST_M } from '@/game/sim/camp'
import { openChest } from '@/game/sim/interact'
import { heroLook, lookKey } from '@/game/gfx/rigs/looks'
import { spawnDummy } from '@/game/coach/dummy'

/**
 * #277, the first level's first minute: the first chest's blade (about +6 damage, a bigger glowing sword), and the cage's first
 * cry kept off the first actions. (Its goblin rush is gone again: owner, 2026-12-12.)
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

describe('the goblin rush (#277) is gone from the first level (owner, 2026-12-12)', () => {
  it('the first pack is the pair of goblins again: nobody crouches in the grass round the landing, and the first fight pays no level', () => {
    for (const seed of SEEDS) {
      const { plan, sim } = start(seed)
      const p = plan.packs[0]!
      expect(p.rush, `seed ${seed}`).toBeUndefined()
      expect(p.kinds).toEqual(['goblin', 'goblin'])
      expect(sim.units.filter(u => u.rush)).toHaveLength(0)
      expect(rushGroup(sim)).toBe(-1)
    }
    const { sim, plan } = start(5)
    sim.firstXp = true
    for (const u of sim.units) if (u.group === 0 && u.team === 1) dealDamage(sim, sim.hero.unit, u, 1e9, { type: 'true', canCrit: false })
    for (let i = 0; i < 10; i++) stepSim(sim, plan, 1 / 30)
    expect(sim.groups[0]!.cleared).toBe(true)
    expect(sim.hero.level).toBe(1)
  })
})

describe('the first chest (#277)', () => {
  it('holds the Sunford blade, worth about +6 damage over the starting sword (the glyph chest since 2026-12-17)', () => {
    const { sim } = start(7)
    expect(sim.chests.some(q => q.role === 'tutorial')).toBe(false)
    const c = sim.chests.find(q => q.loot.some(d => d.kind === 'item' && d.item === FIRST_BLADE))!
    expect(c, 'a common chest of the level holds it').toBeTruthy()
    expect(c.role).toBe('puzzle')
    expect(c.tier).toBe('iron')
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
