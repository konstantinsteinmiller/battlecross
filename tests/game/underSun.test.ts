import { describe, expect, it } from 'vitest'
import { CELL } from '@/game/sim/grid'
import { ROOMS, UNDER_LAYOUT, UNDER_SUN } from '@/game/sim/undercroftMap'

/**
 * The Undercroft's daylight (owner, 2026-12-13): the hall no longer stands fully lit for the fall and the Bore Mole's peek and
 * then goes dark at a stroke. It is dark from the first picture, and one pool of daylight under the hole they fell in by holds
 * both where they land and where the mole dives in front of them.
 */
describe('the Undercroft daylight pool', () => {
  const far = (p: { x: number; z: number }): number => Math.hypot(p.x - UNDER_SUN.x, p.z - UNDER_SUN.z)

  it('holds the landing spot and the mole dive in its fully lit part, with room to spare', () => {
    expect(far(UNDER_LAYOUT.start)).toBeLessThan(UNDER_SUN.r - 2)
    expect(far(UNDER_LAYOUT.peek.dive)).toBeLessThan(UNDER_SUN.r - 2)
  })

  it('lies in the entry hall, and leaves most of the hall and all of the corridor to the dark', () => {
    const e = ROOMS.entry
    expect(UNDER_SUN.x).toBeGreaterThan(e.i0 * CELL)
    expect(UNDER_SUN.x).toBeLessThan((e.i1 + 1) * CELL)
    expect(UNDER_SUN.z).toBeGreaterThan(e.j0 * CELL)
    expect(UNDER_SUN.z).toBeLessThan((e.j1 + 1) * CELL)
    const hall = (e.i1 - e.i0 + 1) * (e.j1 - e.j0 + 1) * CELL * CELL
    expect(Math.PI * UNDER_SUN.r * UNDER_SUN.r).toBeLessThan(hall * 0.45)
    // The mole's mound runs out of it up the corridor: its end is in the dark.
    expect(far(UNDER_LAYOUT.peek.trail)).toBeGreaterThan(UNDER_SUN.r * 2)
  })

  it('the dark does not wait for the mole, and lasts to the way out: the veil is keyed on the phase alone (owner, 2026-12-14: no lit cart-track hall)', async () => {
    const { readFileSync } = await import('node:fs')
    const { resolve } = await import('node:path')
    const src = readFileSync(resolve(__dirname, '../../src/game/modes/zoneMode.ts'), 'utf8')
    const line = src.split('\n').find(l => l.includes('v.dark ='))!
    expect(line).toContain("u.phase !== 'done'")
    expect(line).not.toContain('peek')
    // And it is dark before the first picture.
    expect(src).toMatch(/underHud\.dark = true/)
  })
})
