import { describe, expect, it } from 'vitest'
import { generateZone } from '@/game/sim/zoneGen'
import { ZONES } from '@/game/data/zones'
import { K_PLATE } from '@/game/sim/zoneFeatures'
import { ALT_DEN_SECTION } from '@/game/data/altTutorial'

/**
 * The first level's rune puzzle. #273 took it out (nearly every player walked past it; it was #136's three plates, a carved stone
 * and a hidden gold chest); the owner's notes of 2026-12-12 put it back on the stretched first level, in the second room, with the
 * plates and the chest to the right of the two goblins. The old short first level (no longer played) still has none, and its
 * place is still found and kept there (`stoneSpot`).
 */
const SEEDS = [...Array.from({ length: 38 }, (_, k) => k + 1), 1234, 99991]

describe('the first level\'s rune puzzle', () => {
  it('the stretched level has it in the wolves\' den (since 2026-12-14, #Event-Analysis round 5 F): three plates and the carved stone, the hidden chest off to the side', () => {
    for (const seed of SEEDS) {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true })
      const tag = `#${seed}`
      expect(plan.puzzle, tag).toBeTruthy()
      expect(plan.plates, tag).toHaveLength(3)
      expect(plan.kind.includes(K_PLATE), tag).toBe(true)
      const room = plan.packs[ALT_DEN_SECTION - 1]!
      const chest = plan.chests.find(c => c.role === 'puzzle')!
      expect(chest, tag).toBeTruthy()
      expect(chest.door, `${tag}: behind its door`).toBeGreaterThanOrEqual(0)
      expect(Math.abs(chest.x - room.x), `${tag}: off to the side of the room`).toBeGreaterThan(4)
      for (const p of plan.plates) expect(Math.hypot(p.x - room.x, p.z - room.z), `${tag}: a plate in the room`).toBeLessThan(room.r + 3)
      expect(plan.plates.filter(p => (p.x - room.x) * (chest.x - room.x) > 0).length, `${tag}: the plates on the chest's side`).toBeGreaterThanOrEqual(2)
      expect(Math.hypot(plan.puzzle!.hint.x - room.x, plan.puzzle!.hint.z - room.z), `${tag}: the stone in the room`).toBeLessThan(room.r + 3)
    }
  })

  it('the old short level has none: no plates, no stone, no hidden chest or door', () => {
    for (const seed of SEEDS) {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true })
      const tag = `#${seed}`
      expect(plan.puzzle, tag).toBeNull()
      expect(plan.plates, tag).toEqual([])
      expect(plan.chests.some(c => c.role === 'puzzle'), tag).toBe(false)
      expect(plan.kind.includes(K_PLATE), tag).toBe(false)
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
