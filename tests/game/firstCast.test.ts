import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { applyPlan, populateZone } from '@/game/sim/director'
import { generateZone } from '@/game/sim/zoneGen'
import { OPENING, ZONES } from '@/game/data/zones'
import { createHero } from '@/game/sim/hero'
import { referenceBuild } from '@/game/sim/bot'
import { ENEMY_BY_ID } from '@/game/data/enemies'
import { stepSim } from '@/game/sim/step'
import { kill } from '@/game/sim/combat'
import { CAMEO_BEAST, CAMEO_HERO, CAMEO_TOWER } from '@/game/coach/cameo'
import { FIRST_KINDS } from '@/game/gfx/sculpt/firstCast'
import { makeDresser } from '@/game/gfx/sculpt/live'
import type { SculptGeo } from '@/game/gfx/sculpt/partGeo'

/** #315-1: a new player's first level is played with one small file of figures; nobody in it may be waiting for the other. */
describe('the first level\'s own figures', () => {
  it.each([true, false])('whoever stands in it, comes into it or is called into it is on the list (stretched: %s)', (alt) => {
    const met = new Set<string>([CAMEO_HERO, CAMEO_BEAST, CAMEO_TOWER])
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt, openingPack: OPENING.pack })
      const ref = referenceBuild({ cls: 'aegis', level: 1 })
      const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
      applyPlan(sim, plan)
      createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
      populateZone(sim, plan, 'plains', [])
      const look = (): void => {
        for (const u of sim.units) if (u.rank !== 'hero') {
          met.add(u.kind)
          for (const a of ENEMY_BY_ID[u.kind]?.abilities ?? []) if (a.spawn) met.add(a.spawn)
        }
        for (const c of sim.captives ?? []) met.add(c.npc)
      }
      const h = sim.hero.unit
      h.s.maxHp = h.hp = 1e7
      for (const g of sim.groups) {
        h.x = h.px = g.x
        h.z = h.pz = g.z
        for (let i = 0; i < 40; i++) { stepSim(sim, plan, 1 / 30); look() }
        for (const u of sim.units.slice()) if (u.alive && u.team === 1 && u.group === g.id) kill(sim, u, h)
        for (let i = 0; i < 40; i++) { stepSim(sim, plan, 1 / 30); look() }
      }
    }
    expect(met.size).toBeGreaterThan(12)
    expect([...met].filter(k => !FIRST_KINDS.includes(k))).toEqual([])
  }, 60_000)

  it('half a cast knows whom it has not, and knows them once the rest has come', () => {
    const whole = new Map<string, SculptGeo>()
    const c = { whole, kit: new Map<string, SculptGeo>(), part: true }
    const d = makeDresser(c)
    const wyvern = { id: 'enemy:wyvern', key: 'beast:wyvern', look: null }
    expect(d.has!(wyvern)).toBe(false)
    whole.set('enemy-wyvern', {} as SculptGeo)
    expect(d.has!(wyvern)).toBe(true)
    c.part = false
    expect(d.has!({ id: 'enemy:hydra', key: 'beast:hydra', look: null })).toBe(true)
  })
})
