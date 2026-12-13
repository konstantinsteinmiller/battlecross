// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { AdditiveBlending } from 'three'
import { stubCanvas } from './zfightTools'
import { HERB_BECKON_ZONES, HERB_LINE, HERB_THOUGHT_TIP, PLANT_BY_ID, herbBeckons, plantsOf } from '@/game/data/plants'
import { ZONE_IDS } from '@/game/data/zones'
import { BECKON_HALO_R, BECKON_LIFT, BECKON_NEAR, makeBeckon, stepBeckon } from '@/game/gfx/herbBeckon'
import { CAPTIVE_BARKS } from '@/game/data/dialogs/captives'
import en from '@/i18n/locales/en'

/**
 * A herb that calls to be picked (owner, 2026-12-13: "not perceived as pickupable by 95% of players"): on the first level
 * and the Sunford Plains every herb stands in a pool of light with a shaft over it, and the first one ever picked has the
 * hero say what it is for.
 */

stubCanvas()

describe('herb beckon', () => {
  it('calls on the Sunford Plains (the first level is a visit to them), where herbs grow, and nowhere else', () => {
    expect(HERB_BECKON_ZONES).toEqual(['plains'])
    expect(herbBeckons('plains')).toBe(true)
    expect(plantsOf('plains').length).toBeGreaterThan(0)
    for (const z of ZONE_IDS) if (z !== 'plains') expect(herbBeckons(z), z).toBe(false)
  })

  it('is light, never a surface: see-through, additive, writing no depth, the pool lifted clear of the ground', () => {
    const b = makeBeckon(PLANT_BY_ID.sunpetal.bloom, 3, 0.4, 5)
    for (const m of [b.haloMat, b.shaftMat]) {
      expect(m.transparent).toBe(true)
      expect(m.depthWrite).toBe(false)
      expect(m.blending).toBe(AdditiveBlending)
      expect(m.map).toBeTruthy()
    }
    expect(b.halo.position.y).toBeCloseTo(0.4 + BECKON_LIFT)
    expect(BECKON_LIFT).toBeGreaterThanOrEqual(0.05)
    // The shaft stands on the ground and rises well over the bloom, behind the plant (farther from the camera, which looks
    // towards -z), so the bloom is seen in front of its light.
    expect(b.shaft.position.y - b.shaft.scale.y / 2).toBeCloseTo(0.4)
    expect(b.shaft.scale.y).toBeGreaterThan(2)
    expect(b.shaft.position.z).toBeLessThan(5 - 0.1)
  })

  it('is seen from the first frame, far off, and never goes out while the herb grows', () => {
    const b = makeBeckon(PLANT_BY_ID.swiftfern.bloom, 0, 0, 0)
    expect(b.haloMat.opacity).toBeGreaterThan(0.4)
    let low = 1
    let small = 99
    for (let i = 0; i < 400; i++) {
      stepBeckon(b, 1 / 60, 40, 0, 0)
      low = Math.min(low, b.haloMat.opacity, b.shaftMat.opacity)
      small = Math.min(small, b.halo.scale.x)
    }
    expect(low).toBeGreaterThan(0.4)
    expect(small).toBeGreaterThan(BECKON_HALO_R * 0.8)
  })

  it('answers the hero: brighter and quicker the nearer he is', () => {
    const far = makeBeckon('#ffd23a', 0, 0, 0)
    const near = makeBeckon('#ffd23a', 0, 0, 0)
    let fSum = 0
    let nSum = 0
    for (let i = 0; i < 600; i++) {
      stepBeckon(far, 1 / 60, BECKON_NEAR + 5, 0, 0)
      stepBeckon(near, 1 / 60, 1, 0, 0)
      fSum += far.haloMat.opacity
      nSum += near.haloMat.opacity
    }
    expect(nSum).toBeGreaterThan(fSum * 1.15)
    expect(near.beat).toBeGreaterThan(far.beat * 1.8)
  })

  it('goes out with a picked herb', () => {
    const b = makeBeckon('#ffd23a', 0, 0, 0)
    stepBeckon(b, 1 / 60, 0, 0.5, 0)
    const half = b.haloMat.opacity
    stepBeckon(b, 1 / 60, 0, 1, 0)
    expect(half).toBeGreaterThan(0)
    expect(b.haloMat.opacity).toBe(0)
    expect(b.shaftMat.opacity).toBe(0)
  })

  it('the first flower has a line of the hero, in his own voice, and a tip that keeps it to once a save', () => {
    expect(HERB_LINE).toBe('dlg.bark.hero.herb.1')
    expect(HERB_THOUGHT_TIP).toBeTruthy()
    const hero = CAPTIVE_BARKS.find(c => c.id === 'bark.hero')!
    const block = hero.greet.find(g => g.id === 'herb')!
    expect(block.lines.map(l => l.id)).toEqual([HERB_LINE])
    expect(block.lines[0]!.by).toBe('hero')
    const text = (en as unknown as { dlg: { bark: { hero: { herb: Record<string, string> } } } }).dlg.bark.hero.herb['1']
    expect(text).toBe('I could make potions from it, if I find a teacher!')
  })
})
