import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { startWalk, stepWalk } from '@/game/sim/autowalk'
import type { Sim } from '@/game/sim/world'

const sim = (): Sim => ({
  ended: '', leaving: null, units: [],
  hero: { unit: { alive: true, x: 0, z: 0, vx: 0, vz: 0, path: [] }, order: { kind: 'none', targetId: 0, x: 0, z: 0 }, queued: null, stickX: 0, stickZ: 0 }
}) as unknown as Sim

describe('walking up to a townsperson', () => {
  it('ends a step and a half before them, never inside them', () => {
    const s = sim()
    const h = s.hero
    // (The path finder needs a level: the order it would give is written by hand.)
    try { startWalk(s, 10, 0, 1.5, true) } catch { /* no grid in this stand-in */ }
    h.order.kind = 'move'; h.order.x = 10; h.order.z = 0
    h.unit.x = 7
    stepWalk(s, 0.1)
    expect(h.order.kind).toBe('move')
    h.unit.x = 8.7
    stepWalk(s, 0.1)
    expect(h.order.kind).toBe('none')
  })
  it('is how the town map and the pins send him', () => {
    expect(readFileSync('src/game/flow.ts', 'utf8')).toMatch(/startWalk\(z\.sim, u\.x, u\.z, TALK_STAND_M, true\)/)
  })
})
