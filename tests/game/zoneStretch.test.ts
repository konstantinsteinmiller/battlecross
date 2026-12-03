import { describe, expect, it } from 'vitest'
import { generateZone, RIDE_LEN, STRETCH, type ZonePlan } from '@/game/sim/zoneGen'
import { CELL, cellOf, createGrid, findPath, type Grid } from '@/game/sim/grid'
import { ENEMY_BY_ID } from '@/game/data/enemies'
import { ZONES, ZONE_IDS, type ZoneId } from '@/game/data/zones'
import { layoutHeight, STRETCHED_LAID, LAID_SHAPES } from '@/game/sim/layouts'
import { ZONE_SHAPE } from '@/game/data/zones'
import { K_CLIFF, K_GROUND, K_WATER } from '@/game/sim/zoneFeatures'
import { pathLength } from '@/game/sim/hollowsRide'

/**
 * #playtest-weakspots: the zones were their camps, nearly touching, and the Hollows had no way through them. Every zone now has a
 * short way between each two camps, wide enough to fight in, with a small pack of plain foes on it; the Hollows end in a cart run
 * up a tunnel to the King's hall.
 */

const SEEDS = [1, 2, 3, 7, 77, 1234, 99991]

const gridOf = (plan: ZonePlan): Grid => {
  const g = createGrid(plan.w, plan.h)
  for (let k = 0; k < plan.solid.length; k++) g.solid[k] = plan.solid[k]! || plan.kind[k] === K_WATER || plan.kind[k] === K_CLIFF ? 1 : 0
  return g
}
const path: number[] = []
const reachable = (g: Grid, plan: ZonePlan, x: number, z: number): boolean =>
  (cellOf(x) === cellOf(plan.start.x) && cellOf(z) === cellOf(plan.start.z)) || findPath(g, plan.start.x, plan.start.z, x, z, path, 9000) > 0

/** The side packs that are a stretch's small pack (not a branch's, not a corner's guard). */
const snacks = (plan: ZonePlan): ZonePlan['optionalPacks'] => plan.optionalPacks.filter(p => p.snack)

describe('the stretches between the camps', () => {
  it('make every zone that stretches about a fifth to a third longer', () => {
    for (const zone of ZONE_IDS) {
      const shape = ZONE_SHAPE[zone]
      if (LAID_SHAPES.has(shape) && !STRETCHED_LAID.has(shape)) continue
      const n = ZONES[zone].sections
      const boss = ENEMY_BY_ID[ZONES[zone].finale.leader]?.rank === 'boss'
      const grow = layoutHeight(shape, n, boss, STRETCH) / layoutHeight(shape, n, boss)
      expect(grow, zone).toBeGreaterThanOrEqual(1.18)
      expect(grow, zone).toBeLessThanOrEqual(1.34)
    }
  })

  for (const zone of ZONE_IDS) {
    it(`${zone}: a small pack of plain foes stands on the way between camps, reachable, on open ground`, () => {
      let total = 0
      for (const seed of SEEDS) {
        const plan = generateZone(ZONES[zone], seed)
        const g = gridOf(plan)
        for (const p of snacks(plan)) {
          total++
          expect(p.kinds.length).toBeGreaterThanOrEqual(2)
          expect(p.kinds.length).toBeLessThanOrEqual(3)
          for (const k of p.kinds) expect(ENEMY_BY_ID[k]?.rank, k).toBe('normal')
          expect(plan.kind[cellOf(p.z) * plan.w + cellOf(p.x)], `${zone}#${seed} snack on ground`).toBe(K_GROUND)
          expect(reachable(g, plan, p.x, p.z), `${zone}#${seed} snack at ${p.x},${p.z} reachable`).toBe(true)
          // Not in a camp's clearing: on the way between.
          for (const pk of plan.packs) expect(Math.hypot(pk.x - p.x, pk.z - p.z), `${zone}#${seed} snack apart from the camps`).toBeGreaterThan(5)
        }
      }
      // Most ways have one (a feature may take a site now and then).
      expect(total / SEEDS.length, zone).toBeGreaterThanOrEqual(ZONE_SHAPE[zone] === 'spiral' || ZONE_SHAPE[zone] === 'castle' ? 0 : ZONES[zone].sections * 0.4)
    })
  }

  it('leave the first visit as it was tuned: no stretch, no small pack', () => {
    const a = generateZone(ZONES.plains, 11, { tutorial: true, alt: true })
    expect(snacks(a).length).toBe(0)
    const b = generateZone(ZONES.plains, 11, { bare: true })
    expect(b.optionalPacks.length).toBe(0)
  })
})

describe('the Hollows cart run to the King', () => {
  const hollows = (seed: number): ZonePlan => generateZone(ZONES.hollows, seed, { rebels: true })

  it('lays a straight run of rails up a tunnel from the last camp, ending a short walk below the King\'s hall', () => {
    for (const seed of SEEDS) {
      const plan = hollows(seed)
      expect(plan.ride, `#${seed}`).toBeTruthy()
      const r = plan.ride!
      const len = pathLength(r.path)
      expect(len).toBeGreaterThan((RIDE_LEN - 1) * CELL)
      const fin = plan.packs[plan.packs.length - 1]!
      const last = plan.packs[plan.packs.length - 2]!
      // The cart waits by the last camp; the stop lies below the hall, a few seconds' walk from its rim.
      expect(Math.hypot(r.path[0]! - last.x, r.path[1]! - last.z)).toBeLessThan(last.r + 3)
      const stopZ = r.path[r.path.length - 1]!
      const fromRim = stopZ - (fin.z + fin.r)
      expect(fromRim, `#${seed} walk`).toBeGreaterThan(4)
      expect(fromRim, `#${seed} walk`).toBeLessThan(16)
      // Every cell under the rails and the landing is open ground.
      const g = gridOf(plan)
      for (let s = 0; s <= len; s += 0.5) {
        const k = s / len
        const x = r.path[0]! + (r.path[2]! - r.path[0]!) * k
        const z = r.path[1]! + (r.path[3]! - r.path[1]!) * k
        expect(g.solid[cellOf(z) * plan.w + cellOf(x)], `#${seed} rails at ${s}`).toBe(0)
      }
      expect(g.solid[cellOf(r.out.z) * plan.w + cellOf(r.out.x)], `#${seed} landing`).toBe(0)
      // The King's hall is reached from the landing.
      expect(findPath(g, r.out.x, r.out.z, fin.x, fin.z, path, 9000)).toBeGreaterThan(0)
    }
  })

  it('only in the Hollows (the invaded Hollows keep the layout)', () => {
    for (const z of ZONE_IDS.filter((q): q is ZoneId => q !== 'hollows')) expect(generateZone(ZONES[z], 3).ride, z).toBeUndefined()
    expect(generateZone(ZONES.hollows, 3, { bare: true }).ride).toBeUndefined()
  })
})
