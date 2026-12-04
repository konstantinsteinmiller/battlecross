import { describe, expect, it } from 'vitest'
import { generateZone } from '@/game/sim/zoneGen'
import { ZONES } from '@/game/data/zones'
import { K_PLATE } from '@/game/sim/zoneFeatures'

/**
 * The first level has no rune puzzle any more (#273: nearly every player walked past it; it was #136's three plates, a carved
 * stone and a hidden gold chest). Its place is still found and kept (`stoneSpot`): the shadowstep dummy (#271) and Brann's ore
 * rock (#195) stand by where the stone stood, north of the start, by the first fight's clearing.
 */
const SEEDS = [...Array.from({ length: 38 }, (_, k) => k + 1), 1234, 99991]

describe('the first level: no rune puzzle (#273)', () => {
  it('no plates, no stone, no hidden chest or door in any layout', () => {
    for (const seed of SEEDS) {
      for (const alt of [false, true]) {
        const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt })
        const tag = `#${seed}${alt ? ' alt' : ''}`
        expect(plan.puzzle, tag).toBeNull()
        expect(plan.plates, tag).toEqual([])
        expect(plan.chests.some(c => c.role === 'puzzle'), tag).toBe(false)
        expect(plan.kind.includes(K_PLATE), tag).toBe(false)
      }
    }
  })

  it('keeps where the stone stood: north of the start, out of the first screens, by the first fight', () => {
    for (const seed of SEEDS) {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true })
      const s = plan.stoneSpot
      expect(s, `#${seed}`).toBeTruthy()
      expect(s!.z, `#${seed}`).toBeLessThan(plan.start.z - 11)
      const fight = plan.packs[0]!
      expect(Math.hypot(s!.x - fight.x, s!.z - fight.z), `#${seed}`).toBeLessThan(fight.r + 4)
    }
  })

  it('other places still have their puzzles', () => {
    const withPuzzle = Array.from({ length: 12 }, (_, k) => generateZone(ZONES.hollows, k + 1)).filter(p => p.puzzle)
    expect(withPuzzle.length).toBeGreaterThan(0)
  })
})
