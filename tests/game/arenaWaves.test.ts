// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { generateArena } from '@/game/sim/zoneGen'
import { applyPlan, arenaKinds } from '@/game/sim/director'
import { dealDamage } from '@/game/sim/combat'
import { startAttrs } from '@/game/data/attributes'
import { ENEMY_BY_ID } from '@/game/data/enemies'
import { BOSS_ADDS, GLADIATORS, bossFor, waveKind } from '@/game/sim/arenaWaves'

/** The colosseum's wave kinds (roadmap #237). */

const arena = (level = 6) => {
  const plan = generateArena(3)
  const sim = new Sim({ seed: 3, w: plan.w, h: plan.h, level, difficulty: 1, mode: 'arena', zone: 'arena' })
  applyPlan(sim, plan)
  createHero(sim, { build: { level, attrs: startAttrs(), equipped: { main: null, off: null, head: null, body: null, hands: null, feet: null, trinket1: null, trinket2: null }, passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  return { sim, plan }
}
const step = (sim: Sim, plan: ReturnType<typeof generateArena>, s: number): void => {
  for (let t = 0; t < s; t += 1 / 30) { stepSim(sim, plan, 1 / 30); sim.events.length = 0 }
}
/** Start wave `n` (the one before it just fell). */
const start = (n: number, level = 6) => {
  const a = arena(level)
  a.sim.wave.n = n - 1
  a.sim.wave.cleared = n - 1
  step(a.sim, a.plan, 3)
  return a
}
const foes = (sim: Sim) => sim.units.filter(u => u.alive && u.team === 1)

describe('wave kinds', () => {
  it('every kind has its waves, from the number alone', () => {
    expect(waveKind(1)).toBe('plain')
    for (const n of [5, 10, 15, 20]) expect(waveKind(n)).toBe('boss')
    for (const n of [3, 8, 13, 18]) expect(waveKind(n)).toBe('champion')
    expect(waveKind(2)).toBe('pillars')
    expect(waveKind(4)).toBe('siege')
    expect(waveKind(9)).toBe('chariots')
    expect(waveKind(6)).toBe('gladiators')
  })

  it('every boss, beast and gladiator is a kind the scene can prewarm and the sim can spawn', () => {
    for (const level of [3, 8, 13, 18, 23, 40]) {
      for (const k of arenaKinds(level)) expect(ENEMY_BY_ID[k], k).toBeTruthy()
      expect(ENEMY_BY_ID[bossFor(level)]!.rank).toBe('boss')
    }
  })

  it('a boss wave sends a boss with a few of the horde', () => {
    const { sim } = start(5)
    const f = foes(sim)
    expect(f.filter(u => u.rank === 'boss')).toHaveLength(1)
    expect(f.length).toBeLessThanOrEqual(BOSS_ADDS + 2)
  })

  it('a champion wave sends one champion and one elite among the horde', () => {
    const { sim } = start(8)
    const f = foes(sim)
    expect(f.filter(u => u.champion)).toHaveLength(1)
    expect(f.filter(u => u.rank === 'elite' && !u.champion)).toHaveLength(1)
  })

  it('every kind of wave can be fought for a minute at every tier without the sim breaking', () => {
    for (const level of [3, 8, 13, 18, 23, 40]) {
      for (const n of [2, 3, 4, 5, 6, 9]) {
        const { sim, plan } = start(n, level)
        for (let i = 0; i < 20; i++) { sim.hero.unit.hp = sim.hero.unit.s.maxHp; step(sim, plan, 1) }
        expect(sim.units.every(u => Number.isFinite(u.x) && Number.isFinite(u.hp)), `wave ${n} at ${level}`).toBe(true)
      }
    }
  })
})

describe('pillars', () => {
  it('fall with a warning, stand until the wave is down, and then break', () => {
    const { sim, plan } = start(2)
    let warned = false
    for (let i = 0; i < 60 * 30; i++) {
      stepSim(sim, plan, 1 / 30)
      if (sim.events.some(e => e.t === 'tele')) warned = true
      sim.events.length = 0
      sim.hero.unit.hp = sim.hero.unit.s.maxHp
    }
    expect(warned).toBe(true)
    expect(sim.arenaAct!.pillars.length).toBeGreaterThan(0)
    expect(sim.walls.some(w => w.fx === 'spire')).toBe(true)
    for (const u of foes(sim)) dealDamage(sim, null, u, 1e9, { type: 'true', canCrit: false })
    step(sim, plan, 0.5)
    expect(sim.arenaAct).toBeNull()
    expect(sim.walls.some(w => w.fx === 'spire')).toBe(false)
  })
})

describe('siege shells', () => {
  it('hurt the horde as well as the hero', () => {
    const { sim, plan } = start(4)
    const hero = sim.hero.unit
    // The horde stands where the hero does: a shell on him is a shell on them.
    let hurt = false
    for (let i = 0; i < 80; i++) {
      for (const u of foes(sim)) { u.x = hero.x + 0.5; u.z = hero.z; u.s.maxHp = Math.max(u.s.maxHp, 1e6); if (!hurt) u.hp = u.s.maxHp }
      hero.hp = hero.s.maxHp
      stepSim(sim, plan, 0.1)
      if (foes(sim).some(u => u.hp < u.s.maxHp)) hurt = true
    }
    expect(hurt).toBe(true)
  })
})

describe('chariots', () => {
  it('circle the sand and bomb the hero', () => {
    const { sim, plan } = start(9)
    expect(sim.arenaAct!.chariots.length).toBe(2)
    let lost = 0
    const hp0 = sim.hero.unit.s.maxHp
    for (let i = 0; i < 40 * 30; i++) {
      stepSim(sim, plan, 1 / 30)
      sim.events.length = 0
      for (const u of foes(sim)) { u.x = 100; u.z = 100 }
      lost = Math.max(lost, hp0 - sim.hero.unit.hp)
      if (sim.hero.unit.hp < hp0 * 0.5) sim.hero.unit.hp = hp0
    }
    expect(lost).toBeGreaterThan(0)
  })
})

describe('gladiators', () => {
  it('three fight beside the hero; the wave is lost if all of them fall, and they leave when it is won', () => {
    const { sim, plan } = start(6)
    const gl = sim.arenaAct!.gladiators
    expect(gl).toHaveLength(GLADIATORS)
    expect(foes(sim).every(u => ENEMY_BY_ID[u.kind]!.rig === 'beast' || ENEMY_BY_ID[u.kind]!.rig === 'spider')).toBe(true)
    // Won: they bow out.
    for (const u of foes(sim)) dealDamage(sim, null, u, 1e9, { type: 'true', canCrit: false })
    step(sim, plan, 0.5)
    expect(sim.ended).toBe('')
    step(sim, plan, 1)
    expect(gl.every(id => !sim.live(id))).toBe(true)
  })

  it('all of them falling loses the wave even with the hero standing', () => {
    const { sim, plan } = start(6)
    for (const id of sim.arenaAct!.gladiators) { const g = sim.live(id); if (g) dealDamage(sim, null, g, 1e9, { type: 'true', canCrit: false }) }
    sim.hero.unit.hp = sim.hero.unit.s.maxHp
    step(sim, plan, 1)
    expect(sim.ended).toBe('defeat')
  })
})

describe('the chariot and the catapult are built without z-fighting', () => {
  it('no two faces of any piece share a plane', async () => {
    const { merge } = await import('@/game/gfx/kit')
    const { waveProps } = await import('@/game/gfx/arenaWaveProps')
    const { findFights, trisOf, describe1 } = await import('./zfightTools')
    for (const [kind, p] of Object.entries(waveProps())) {
      expect(findFights(trisOf(merge(p.lit), null, kind, [], 'cel'), 0.006, 0.004, 8).map(describe1), kind).toEqual([])
    }
  })
})

describe('boss rotation', () => {
  it('the first tier alternates the Goblin King and the Tusker', () => {
    expect([5, 10, 15, 20].map(n => bossFor(3, n))).toEqual(['goblinKing', 'tusker', 'goblinKing', 'tusker'])
  })
  it('every wave kind has a banner label in English', async () => {
    const { default: en } = await import('@/i18n/locales/en')
    for (const k of ['boss', 'pillars', 'siege', 'chariots', 'gladiators']) expect((en as any).arena['kind_' + k], k).toBeTruthy()
  })
  it('no boss comes twice running, and every one of them is prewarmed', () => {
    for (const level of [3, 8, 13, 18, 23, 40]) {
      const seen: string[] = []
      for (let n = 5; n <= 50; n += 5) seen.push(bossFor(level, n))
      for (let i = 1; i < seen.length; i++) if (new Set(seen).size > 1) expect(seen[i]).not.toBe(seen[i - 1])
      for (const b of seen) expect(arenaKinds(level)).toContain(b)
    }
  })
})
