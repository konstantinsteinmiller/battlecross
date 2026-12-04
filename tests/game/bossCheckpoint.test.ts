import { describe, expect, it } from 'vitest'
import { generateZone } from '@/game/sim/zoneGen'
import { ZONES, type ZoneId } from '@/game/data/zones'
import { findPath } from '@/game/sim/grid'
import { Sim } from '@/game/sim/world'
import { applyPlan, populateZone } from '@/game/sim/director'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { botThink, referenceBuild, setupRun } from '@/game/sim/bot'
import { armBossCheckpoint, bossDoor, DOOR_BACK } from '@/game/sim/bossCheckpoint'

/**
 * "Try Boss again" (#playtest-weakspots #2): a hero who fell at a zone's final boss starts again at its door. The same layout,
 * every other camp of the road beaten (and counted), the Hollows' cart ridden, the boss asleep and a short walk off, with a way to it.
 */

const STEP = 1 / 30

const scene = (zone: ZoneId, seed: number, rebels = false) => {
  const plan = generateZone(ZONES[zone], seed, { rebels })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: ZONES[zone].max, difficulty: 1, mode: 'zone', zone })
  applyPlan(sim, plan)
  const ref = referenceBuild({ level: ZONES[zone].max, cls: 'aegis' })
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, zone, [])
  return { sim, plan }
}

const STORY: ZoneId[] = ['hollows', 'woods', 'outskirts', 'crags', 'mines', 'tundra', 'temple', 'citadel', 'peak', 'fortress', 'rift']

describe('the boss\'s door', () => {
  for (const zone of STORY) {
    it(`${zone}: every camp but the finale's is beaten, and the hero stands a short walk from the boss, with a way to him`, () => {
      for (const seed of [1, 7]) {
        const { sim } = scene(zone, seed, zone === 'hollows')
        const fin = sim.groups.find(g => g.finale)!
        expect(armBossCheckpoint(sim)).toBe(true)
        expect(sim.groupsDone).toBe(sim.groups.length - 1)
        for (const g of sim.groups) {
          if (g.finale) continue
          expect(g.cleared).toBe(true)
          for (const id of g.members) expect(sim.get(id)?.alive ?? false).toBe(false)
        }
        // The boss and his pack stand, asleep.
        const pack = fin.members.map(id => sim.get(id)!).filter(Boolean)
        expect(pack.length).toBeGreaterThan(0)
        for (const u of pack) { expect(u.alive).toBe(true); expect(u.awake).toBe(false) }
        const h = sim.hero.unit
        const d = Math.hypot(h.x - fin.x, h.z - fin.z)
        expect(d, `${zone}#${seed} from the boss`).toBeGreaterThan(DOOR_BACK)
        expect(d, `${zone}#${seed} from the boss`).toBeLessThan(zone === 'hollows' ? 60 : 40)
        const way: number[] = []
        expect(findPath(sim.grid, h.x, h.z, fin.x, fin.z, way), `${zone}#${seed} a way to the boss`).toBeGreaterThan(0)
      }
    })
  }

  it('the Hollows: the cart has made its run, and he stands where he climbs out', () => {
    const { sim } = scene('hollows', 3, true)
    armBossCheckpoint(sim)
    const r = sim.ride!
    // The run up is made: the cart waits at the top (it may take him back down).
    expect(r.stage).toBe('wait')
    expect(r.end).toBe(1)
    const at = bossDoor(sim)!
    expect(Math.hypot(sim.hero.unit.x - r.out.x, sim.hero.unit.z - r.out.z)).toBeLessThan(0.01)
    expect(at).toEqual({ x: r.out.x, z: r.out.z })
  })

  it('the yardstick bot beats the Hollows\' boss from his door, and the visit is won', () => {
    const { sim, plan } = setupRun({ zone: 'hollows', level: 9, cls: 'aegis', geared: true, seed: 3, potions: 8 })
    armBossCheckpoint(sim)
    let t = 0
    for (; t < 400 && !sim.ended; t += STEP) {
      botThink(sim)
      stepSim(sim, plan, STEP)
      sim.events.length = 0
    }
    expect(sim.ended).toBe('victory')
    // Only the boss's fight: far shorter than a whole visit.
    expect(t).toBeLessThan(240)
  }, 120_000)

  it('the boss lays one warning at a time: meteors, rings and lanes never overlap (#playtest-weakspots #2)', () => {
    const { sim, plan } = setupRun({ zone: 'hollows', level: 9, cls: 'aegis', geared: true, seed: 5, potions: 8 })
    armBossCheckpoint(sim)
    let worst = 0
    let seen = 0
    for (let t = 0; t < 300 && !sim.ended; t += STEP) {
      botThink(sim)
      stepSim(sim, plan, STEP)
      sim.events.length = 0
      // The boss pack's warnings on the ground now, one per attack: a volley's meteors are laid a beat apart but share their shape
      // and size; a charge's lane and the mark at its start are laid at the same moment.
      const live = sim.dangers.filter(d => d.at >= sim.time && !!d.tele.src && !!sim.get(d.tele.src)?.boss)
      const laid = new Set<number>()
      live.forEach((d, i) => {
        const first = live.findIndex(e => e.tele.src === d.tele.src && (Math.abs(e.t0 - d.t0) < 0.05 || (e.tele.shape === d.tele.shape && Math.abs(e.tele.r - d.tele.r) < 0.05)))
        laid.add(first < 0 ? i : first)
      })
      if (laid.size) seen++
      worst = Math.max(worst, laid.size)
    }
    expect(seen).toBeGreaterThan(0)
    expect(worst).toBeLessThanOrEqual(1)
  }, 120_000)
})
