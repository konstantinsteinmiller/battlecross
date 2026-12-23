// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'

const played: Array<{ name: string; pan: number }> = []
vi.mock('@/game/audio/sfx', async (orig) => ({ ...(await orig<typeof import('@/game/audio/sfx')>()), sfx: (name: string, pan = 0) => { played.push({ name, pan }) } }))

import { readFileSync } from 'node:fs'
import { CHIEF_BESIDE, HELP_SHOT_MAX_S, HELP_SHOT_S, ROAR_S, ZoneMode } from '@/game/modes/zoneMode'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { HELP_CALLS } from '@/game/sim/camp'
import { barkQueued, clearBarks, hud, takeBark } from '@/game/state/hud'
import { townLoop, sampleLoop, TOWN_LOOP_NAMES } from '@/game/gfx/rigs/townClips'
import { clipSet } from '@/game/gfx/rigs/clips'
import { I, N } from '@/game/gfx/rigs/pose'
import { isSolidAt } from '@/game/sim/grid'

/**
 * #297 (owner, 2026-12-21): "the cage camera pan in the tutorial level has sound, but no speech bubble, which might confuse players
 * with sound switched off or very quiet. Add the short speech bubbles to the caged teachers … increase the time staying on the cage
 * by 2.5 seconds … let the boss stand beside the cage and do a small roar animation, playing the roar sound of the boss after the
 * teachers have had their VO."
 */

const firstLevel = (seed: number): Sim => {
  const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
  const ref = referenceBuild({ cls: 'aegis', level: 1 })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  return sim
}

const P = ZoneMode.prototype as unknown as Record<string, (this: unknown, ...a: unknown[]) => unknown>
const scene = (sim: Sim) => ({
  sim, views: new Map(), helpScene: null as null | { chief: number; said: boolean; roarT: number }, helpShotT: 0, helpBackT: 0, assaultZoom: 1,
  pan: () => 0.25, vfx: { play: () => {} }, cam: { addTrauma: () => {} },
  endHelpScene: P.endHelpScene
})

describe('the cut to the cage says why it is there (#297)', () => {
  it('rests on the cage 2.5 s longer than the 3 it was', () => {
    expect(HELP_SHOT_S).toBe(5.5)
    expect(HELP_SHOT_MAX_S).toBeGreaterThan(HELP_SHOT_S)
  })

  it('the first cry is said in the shot, not before it, and the shot waits for the hero\'s own line', () => {
    const src = readFileSync('src/game/modes/zoneMode.ts', 'utf8')
    expect(src).toMatch(/e\.key === HELP_CALLS\[0\]!\.key\) \{ this\.helpShown = true; this\.helpOwed = true; this\.stepRow\('cagepan'\); break \}\n\s+sayBark\(/)
    expect(src).toMatch(/hud\.barkKey !== HELP_MONOLOG && !barkQueued\(HELP_MONOLOG\)\) \{\n\s+this\.helpOwed = false/)
    expect(readFileSync('src/components/hud/BossBarkLayer.vue', 'utf8')).toMatch(/hud\.barkKey = now\?\.key \?\? ''/)
  })

  for (const seed of [1753042044, 1, 42]) {
    it(`seed ${seed}: all three teachers' bubbles, the Chief beside the cage, his roar after them, and back where he lay`, () => {
      const sim = firstLevel(seed)
      const cage = sim.chests.find(q => q.role === 'cage')!
      const chief = sim.units.find(u => u.kind === 'banditChief')!
      expect(chief.awake).toBe(false)
      const home = { x: chief.x, z: chief.z, f: chief.facing }
      clearBarks()
      hud.barkKey = ''
      played.length = 0
      const self = scene(sim)
      P.beginHelpScene!.call(self)
      // The three cries, in order, each over its teacher.
      const keys = HELP_CALLS.map(c => c.key)
      for (const k of keys) expect(barkQueued(k)).toBe(true)
      expect(sim.camp!.help!.n).toBe(HELP_CALLS.length)
      // The Chief, on open ground beside the cage.
      expect(chief.x).toBeCloseTo(cage.x + CHIEF_BESIDE[0], 5)
      expect(chief.z).toBeCloseTo(cage.z + CHIEF_BESIDE[1], 5)
      for (const [dx, dz] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]] as const) expect(isSolidAt(sim.grid, chief.x + dx, chief.z + dz)).toBe(false)
      // While a cry is waiting or up, no roar and no end of the shot, past its 5.5 s too.
      const step = (s: number): void => { for (let t = 0; t < s; t += 0.05) P.helpShot!.call(self, 0.05) }
      const said: string[] = []
      for (let i = 0; i < 3; i++) {
        const b = takeBark()!
        said.push(b.key)
        hud.barkKey = b.key
        step(2.2)
        expect(played.some(p => p.name === 'roar')).toBe(false)
        expect(self.helpShotT).toBeGreaterThan(0)
      }
      expect(said).toEqual(keys)
      expect(self.helpShotT).toBeGreaterThan(HELP_SHOT_S)
      hud.barkKey = ''
      // Said: the roar, from where he stands, and his pose plays it.
      step(0.1)
      expect(played.filter(p => p.name === 'roar')).toEqual([{ name: 'roar', pan: 0.25 }])
      expect(self.helpScene!.roarT).toBeGreaterThanOrEqual(0)
      step(ROAR_S + 0.8)
      expect(self.helpShotT).toBe(-1)
      expect(self.helpBackT).toBeGreaterThan(0)
      P.endHelpScene!.call(self)
      expect([chief.x, chief.z, chief.facing]).toEqual([home.x, home.z, home.f])
      expect(chief.awake).toBe(false)
    })
  }

  it('ends at its cap if a bubble never comes down', () => {
    const sim = firstLevel(1)
    clearBarks()
    hud.barkKey = HELP_CALLS[0]!.key
    const self = scene(sim)
    P.beginHelpScene!.call(self)
    for (let t = 0; t < HELP_SHOT_MAX_S + 0.5; t += 0.05) P.helpShot!.call(self, 0.05)
    expect(self.helpShotT).toBe(-1)
    hud.barkKey = ''
    clearBarks()
  })

  it('the roar: head thrown back, mouth wide, fists up and out, then back to standing', () => {
    expect(TOWN_LOOP_NAMES).toContain('roar')
    const set = clipSet('heavy', false, false)
    const loop = townLoop(set, 'roar')
    expect(loop.period).toBe(ROAR_S)
    const p = new Float32Array(N)
    sampleLoop(loop, ROAR_S * 0.5, p)
    expect(p[I.mouth]).toBeGreaterThan(0.9)
    expect(p[I.headRx]).toBeLessThan(-0.3)
    expect(p[I.aRz]).toBeGreaterThan(1.3)
    expect(p[I.aLz]).toBeGreaterThan(1.3)
    sampleLoop(loop, ROAR_S * 0.99, p)
    expect(p[I.mouth]).toBeLessThan(0.2)
  })
})
