// The Undercroft's tunnel comes up at Sunford's smithy (#EXT-9): a town walked into from it starts the hero on the smithy's
// doorstep, on open ground, not at the gate where every other visit begins.

import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { TOWNS } from '@/game/data/zones'
import { generateTown } from '@/game/sim/townGen'
import { layTown } from '@/game/sim/town'
import { CELL } from '@/game/sim/grid'

const flags = new Set<string>()

describe('up the tunnel, at the smithy', () => {
  for (const seed of [7, 11, 123456]) {
    it(`Sunford (seed ${seed}): the hero starts in front of the smithy's door, on open ground, away from the gate`, () => {
      const gate = generateTown(TOWNS.sunford, flags, seed)
      const up = generateTown(TOWNS.sunford, flags, seed, 'tunnel')
      const t = layTown(TOWNS.sunford, flags, seed)
      const smithy = t.town.houses.find(h => h.sign === 'smith')!
      expect(smithy).toBeTruthy()
      const i = Math.floor(up.start.x / CELL)
      const j = Math.floor(up.start.z / CELL)
      expect(i).toBe(smithy.doorI)
      expect(j).toBeGreaterThanOrEqual(smithy.j0 + smithy.cd)
      expect(j).toBeLessThan(smithy.j0 + smithy.cd + 4)
      expect(up.solid[j * up.w + i]).toBe(0)
      expect(Math.hypot(up.start.x - gate.start.x, up.start.z - gate.start.z)).toBeGreaterThan(5 * CELL)
    })
  }

  it('the Undercroft\'s end, won or skipped, walks into Sunford up the tunnel; any other way in is by the gate', () => {
    const flow = readFileSync(resolve(__dirname, '../../src/game/flow.ts'), 'utf8')
    expect(flow).toContain("tunnelNext = true\n    try { await travel('sunford') } finally { tunnelNext = false }")
    expect(flow).toContain('...(tunnelNext ? { tunnelOut: true } : {})')
    expect(readFileSync(resolve(__dirname, '../../src/game/modes/zoneMode.ts'), 'utf8')).toContain("setup.tunnelOut ? 'tunnel' : ''")
  })
})
