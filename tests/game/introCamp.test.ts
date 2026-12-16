// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { generateZone } from '@/game/sim/zoneGen'
import { ZONES } from '@/game/data/zones'
import type { ZoneId } from '@/game/data/items'
import { Sim } from '@/game/sim/world'
import { applyPlan } from '@/game/sim/director'
import { chestLock, populateFeatures } from '@/game/sim/interact'
import { CELL } from '@/game/sim/grid'
import { K_BLOCK } from '@/game/sim/zoneFeatures'
import { INTRO_PACK, INTRO_SEED, INTRO_ZONE } from '@/game/intro/script'

/**
 * The intro film's road camp (owner, 2026-12-15): a gold chest north-west of the dragon, a broken-down wagon and crates with arrows
 * north of it, the recruit's fire and tent south of where he stands. Laid into the stage's own plan (`carveStage`).
 */
describe('the intro film shows a camp and a gold chest', () => {
  const staged = async () => {
    const { carveStage, INTRO_CAMP, INTRO_CHEST } = await import('@/game/intro/runner')
    const plan = generateZone(ZONES[INTRO_ZONE as ZoneId], INTRO_SEED)
    carveStage(plan)
    const packs = plan.packs.filter(p => !p.finale)
    const p = packs[Math.min(INTRO_PACK, packs.length - 1)] ?? plan.packs[0]!
    return { plan, p, INTRO_CAMP, INTRO_CHEST }
  }

  it('every piece of the camp is in the plan, on cells of its own', async () => {
    const { plan, p, INTRO_CAMP } = await staged()
    for (const c of INTRO_CAMP) {
      const d = plan.dressing!.find(q => q.kind === c.kind && Math.hypot(q.x - (p.x + c.dx), q.z - (p.z + c.dz)) < CELL * 1.2)
      expect(d, `${c.kind} at ${c.dx}, ${c.dz}`).toBeTruthy()
      expect(d!.cells.length).toBeGreaterThan(0)
      for (const k of d!.cells) { expect(plan.kind[k]).toBe(K_BLOCK); expect(plan.solid[k]).toBe(0) }
    }
    // North of the dragon (3.4 m north of the pack's middle) the supply train; south of the hero (2.6 m south of it) his camp.
    for (const c of INTRO_CAMP) {
      if (c.kind === 'fire' || c.kind === 'campTent') expect(c.dz, c.kind).toBeGreaterThan(2.6)
      else expect(c.dz, c.kind).toBeLessThan(-3.4)
    }
    expect(INTRO_CAMP.map(c => c.kind).sort()).toEqual(['campTent', 'fire', 'shotCrates', 'shotCrates', 'shotWagon'])
  })

  it('the gold chest stands north-west of the dragon, glints like any closed chest and never opens', async () => {
    const { plan, p, INTRO_CHEST } = await staged()
    expect(INTRO_CHEST.dx).toBeLessThan(0)
    expect(INTRO_CHEST.dz).toBeLessThan(-3.4)
    const c = plan.chests.find(q => q.role === 'teaser')!
    expect(c.tier).toBe('gold')
    expect(Math.hypot(c.x - (p.x + INTRO_CHEST.dx), c.z - (p.z + INTRO_CHEST.dz))).toBeLessThan(CELL)
    const sim = new Sim({ seed: INTRO_SEED, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: INTRO_ZONE as ZoneId })
    applyPlan(sim, plan)
    populateFeatures(sim, plan, INTRO_ZONE as ZoneId)
    const sc = sim.chests.find(q => q.role === 'teaser')!
    expect(sc.state).toBe('closed')
    expect(chestLock(sim, sc), 'shown, never opened (no Open prompt, no tap)').toBe('gone')
  })
})

describe('the burned wolves cry out', () => {
  it('the film lets the cry through its sound gate, each one later than the gate lets a sound repeat', async () => {
    const { readFileSync } = await import('node:fs')
    const runner = readFileSync('src/game/intro/runner.ts', 'utf8')
    expect(runner).toMatch(/const FILM_SOUNDS[^\n]*'wolfDie'/)
    const repeat = Number(/\(last\.get\(name\) \?\? -1e9\) < (\d+)\) return false/.exec(runner)![1])
    const { WOLF_CRY_GAP_S } = await import('@/game/intro/runner')
    expect(WOLF_CRY_GAP_S * 1000).toBeGreaterThan(repeat)
    // The sound is one the game knows and has a file for.
    const { SFX_NAMES } = await import('@/game/audio/sfx')
    expect(SFX_NAMES).toContain('wolfDie')
  })
})
