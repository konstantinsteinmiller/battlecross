import { describe, expect, it } from 'vitest'
import { bossEase, HOLLOWS_BOSS_EASE } from '@/game/coach/kitEase'
import { Sim } from '@/game/sim/world'
import { spawnEnemy } from '@/game/sim/spawn'
import { dealDamage } from '@/game/sim/combat'
import { createHero } from '@/game/sim/hero'
import { referenceBuild } from '@/game/sim/bot'

/**
 * The Hollows' bosses on the way to the first win (#Event-Analysis round 3, A): until the Goblin King has first been beaten, the
 * Warchiefs, Tusker and the King have a quarter less health and hit 30 % softer; nothing else there changes, and nothing after.
 */

const arena = (ease: boolean): Sim => {
  const sim = new Sim({ seed: 3, w: 40, h: 40, level: 6, difficulty: 1, mode: 'zone', zone: 'hollows' })
  if (ease) { sim.bossHpMul = HOLLOWS_BOSS_EASE.hp; sim.bossHitMul = HOLLOWS_BOSS_EASE.dmg }
  const ref = referenceBuild({ cls: 'aegis', level: 6 })
  createHero(sim, { build: ref.build, skills: ref.skills, x: 20, z: 20, xpInto: 0, potions: 0 })
  return sim
}

describe('the Hollows\' bosses until the King\'s first fall', () => {
  it('only the Hollows, only until the King is beaten', () => {
    expect(bossEase('hollows', false)).toEqual(HOLLOWS_BOSS_EASE)
    expect(bossEase('hollows', true)).toBeNull()
    expect(bossEase('woods', false)).toBeNull()
    expect(bossEase(undefined, false)).toBeNull()
  })

  for (const kind of ['goblinWarchief', 'tusker', 'goblinKing']) {
    it(`${kind}: a quarter less health and 30 % softer blows; a goblin beside him unchanged`, () => {
      const plain = arena(false)
      const soft = arena(true)
      const b0 = spawnEnemy(plain, kind, 24, 20)!
      const b1 = spawnEnemy(soft, kind, 24, 20)!
      expect(b1.s.maxHp / b0.s.maxHp).toBeCloseTo(HOLLOWS_BOSS_EASE.hp, 2)
      const g0 = spawnEnemy(plain, 'goblin', 22, 20)!
      const g1 = spawnEnemy(soft, 'goblin', 22, 20)!
      expect(g1.s.maxHp).toBeCloseTo(g0.s.maxHp, 1)
      // The same blow on the same hero: the boss's lands 30 % lighter, the goblin's the same.
      const hit = (sim: Sim, src: typeof b0): number => {
        const h = sim.hero.unit
        h.hp = h.s.maxHp
        return dealDamage(sim, src, h, 40, { type: 'physical', canCrit: false })
      }
      expect(hit(soft, b1) / hit(plain, b0)).toBeCloseTo(HOLLOWS_BOSS_EASE.dmg, 2)
      expect(hit(soft, g1)).toBeCloseTo(hit(plain, g0), 5)
    })
  }

  it('the damage floor eases with the boss', () => {
    const plain = arena(false)
    const soft = arena(true)
    plain.damageFloors = soft.damageFloors = true
    const b0 = spawnEnemy(plain, 'goblinWarchief', 24, 20)!
    const b1 = spawnEnemy(soft, 'goblinWarchief', 24, 20)!
    // A tiny heavy blow: the floor decides it (10 % of his health for a boss).
    const hit = (sim: Sim, src: typeof b0): number => {
      const h = sim.hero.unit
      h.hp = h.s.maxHp
      return dealDamage(sim, src, h, 0.01, { type: 'physical', canCrit: false, heavy: true })
    }
    expect(hit(soft, b1) / hit(plain, b0)).toBeCloseTo(HOLLOWS_BOSS_EASE.dmg, 2)
  })
})
