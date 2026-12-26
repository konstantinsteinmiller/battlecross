import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { generateZone, type ZonePlan } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { CELL } from '@/game/sim/grid'
import { DRESS_FOOT, DRESS_ROLE } from '@/game/sim/dressing'
import { MULE_KIND, MULE_LEN_CELLS, MULE_LOOK_S, MULE_NOTICE_R, MULE_RIG_BACK, stepMule } from '@/game/sim/roadStory'
import { K_BLOCK } from '@/game/sim/zoneFeatures'
import { raiseWall } from '@/game/sim/actors'
import { stepSim } from '@/game/sim/step'
import { captureBaseline, restoreSim, snapshotSim } from '@/game/sim/snapshot'
import { SUNFORD_TALK } from '@/game/data/dialogs/sunford'
import { UNDER_FLAG } from '@/game/data/undercroft'
import { LOOKS } from '@/game/gfx/rigs/looks'
import en from '@/i18n/locales/en'

/**
 * The rest of the first level's story (#254 suggestions 6, 7, 9, 10) and the guard who went over (#259): the crowned signpost past
 * the landing, the raiders' red-hand posts toward the palisade and their trophies on it, the caravan's livery at the camp, its mule
 * in the clearing before the palisade, and among the four with the key a caravan guard in a bandit's bandana. Bram hears the tunnel.
 */

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 17, 21, 42, 64, 99, 123, 500, 777, 1001, 31337]

const plan = (seed: number): ZonePlan => generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })

const start = (seed: number): { sim: Sim; p: ZonePlan } => {
  const p = plan(seed)
  const ref = referenceBuild({ cls: 'aegis', level: 12 })
  const sim = new Sim({ seed, w: p.w, h: p.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, p)
  createHero(sim, { build: ref.build, skills: ref.skills, x: p.start.x, z: p.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, p, 'plains', [])
  return { sim, p }
}

describe('the road\'s signs (tutorial)', () => {
  it('the crowned signpost stands on one cell a few metres past the landing, on every seed', () => {
    for (const seed of SEEDS) {
      const p = plan(seed)
      const signs = (p.dressing ?? []).filter(d => d.kind === 'roadSign')
      expect(signs, `seed ${seed}`).toHaveLength(1)
      const s = signs[0]!
      expect(s.cells).toHaveLength(1)
      const d = Math.hypot(s.x - p.start.x, s.z - p.start.z)
      expect(d, `seed ${seed}`).toBeGreaterThan(3)
      expect(d, `seed ${seed}`).toBeLessThan(17)
    }
  })

  it('two or three red-hand posts toward the palisade, each on its own cell, each nearer the gate than the cart', () => {
    for (const seed of SEEDS) {
      const p = plan(seed)
      const posts = (p.dressing ?? []).filter(d => d.kind === 'warnPost')
      expect(posts.length, `seed ${seed}`).toBeGreaterThanOrEqual(2)
      expect(posts.length, `seed ${seed}`).toBeLessThanOrEqual(3)
      const g = p.gate!
      const cart = p.cart!
      for (const q of posts) {
        expect(q.cells).toHaveLength(1)
        expect(Math.hypot(q.x - g.x, q.z - g.z), `seed ${seed}`).toBeLessThan(Math.hypot(cart.x - g.x, cart.z - g.z))
      }
    }
  })

  it('the trophies hang on the palisade near its gate; the caravan\'s pennant flies at the camp; a guard\'s cloak lies by the fire', () => {
    for (const seed of SEEDS) {
      const p = plan(seed)
      const dr = p.dressing ?? []
      const helms = dr.filter(d => d.kind === 'trophyHelm')
      const flag = dr.filter(d => d.kind === 'trophyPennant')
      expect(helms.length + flag.length, `seed ${seed}`).toBeGreaterThanOrEqual(2)
      for (const t of [...helms, ...flag]) expect(Math.hypot(t.x - p.gate!.x, t.z - p.gate!.z)).toBeLessThan(7.5)
      expect(dr.filter(d => d.kind === 'pennant').length, `seed ${seed}`).toBeGreaterThanOrEqual(1)
      expect(dr.filter(d => d.kind === 'guardCloak'), `seed ${seed}`).toHaveLength(1)
    }
  })

  it('none of it on any other level; what it blocks is said', () => {
    for (const p of [generateZone(ZONES.plains, 3, { tutorial: true, openingPack: 2 }), generateZone(ZONES.plains, 3)]) {
      expect(p.story).toBeUndefined()
      expect((p.dressing ?? []).some(d => ['roadSign', 'warnPost', 'pennant', 'guardCloak', 'trophyHelm', 'trophyPennant'].includes(d.kind))).toBe(false)
      expect(p.packs.some(q => q.turncoat !== undefined)).toBe(false)
    }
    expect(DRESS_FOOT.roadSign).toEqual([1, 1])
    expect(DRESS_ROLE.warnPost).toBe('solid')
    expect(DRESS_ROLE.trophyHelm).toBe('walk')
  })
})

describe('the caravan\'s mule (tutorial)', () => {
  it('stands in the clearing before the palisade, off the road, clear of the gate, on every seed', () => {
    for (const seed of SEEDS) {
      const p = plan(seed)
      const m = p.story?.mule
      expect(m, `seed ${seed}`).toBeTruthy()
      const gp = p.packs[p.gate!.pack]!
      expect(Math.hypot(m!.x - gp.x, m!.z - gp.z), `seed ${seed}`).toBeLessThan(gp.r + 0.5)
      expect(Math.hypot(m!.x - p.gate!.x, m!.z - p.gate!.z)).toBeGreaterThanOrEqual(5)
      const k = Math.floor(m!.z / CELL) * p.w + Math.floor(m!.x / CELL)
      expect(p.solid[k]).toBe(0)
    }
  })

  it('it and its cart are two blocked cells, squared to the grid, that cover the whole of the body (owner, 2026-12-12: the hero walked into the cart and through the mule)', () => {
    for (const seed of SEEDS) {
      const p = plan(seed)
      const m = p.story!.mule!
      // A quarter turn, and two cells end to end along it.
      expect(Math.abs(Math.sin(2 * m.a)), `seed ${seed}`).toBeLessThan(1e-9)
      expect(m.cells).toHaveLength(MULE_LEN_CELLS)
      const fx = Math.sin(m.a)
      const fz = Math.cos(m.a)
      const cs = m.cells.map(k => ({ i: k % p.w, j: Math.floor(k / p.w) }))
      for (const k of m.cells) expect(p.kind[k], `seed ${seed}: cell ${k}`).toBe(K_BLOCK)
      expect(Math.abs(cs[0]!.i - cs[1]!.i), `seed ${seed}`).toBe(Math.abs(Math.round(fx)))
      expect(Math.abs(cs[0]!.j - cs[1]!.j), `seed ${seed}`).toBe(Math.abs(Math.round(fz)))
      // The rig (`buildCart`: the mule's nose 1.45 m ahead of the unit, the cart's tail 1.6 m behind, 0.75 m either side) lies
      // inside the two cells.
      const inCells = (x: number, z: number): boolean => m.cells.includes(Math.floor(z / CELL) * p.w + Math.floor(x / CELL))
      expect(MULE_RIG_BACK).toBeCloseTo((1.6 - 1.45) / 2, 5)
      for (const [along, across] of [[1.4, 0.7], [1.4, -0.7], [-1.55, 0.7], [-1.55, -0.7], [0, 0]] as const) {
        const x = m.x + along * fx + across * fz
        const z = m.z + along * fz - across * fx
        expect(inCells(x, z), `seed ${seed}: the body at ${along}, ${across}`).toBe(true)
      }
      // The hero cannot stand in either cell, and still walks all round it.
      const { sim } = start(seed)
      for (const k of m.cells) expect(sim.grid.solid[k], `seed ${seed}`).toBeTruthy()
    }
  })

  it('stays on its cells when the trapdoor gives way or a wall rises somewhere (owner, 2026-12-26: the hero walked into the cart)', () => {
    for (const seed of SEEDS.slice(0, 6)) {
      const { sim, p } = start(seed)
      const m = p.story!.mule!
      const u = sim.get(sim.mule!.id)!
      const a = p.packs.find(q => q.ambush)!.ambush!
      const h = sim.hero.unit
      h.x = h.px = a.x
      h.z = h.pz = a.z
      let sprung = false
      for (let t = 0; t < 600 && !sprung; t++) { stepSim(sim, p, 1 / 60); sprung = sim.events.some(e => e.t === 'trapSprung'); sim.events.length = 0 }
      expect(sprung, `seed ${seed}: the hatch gave way`).toBe(true)
      raiseWall(sim, [Math.floor(p.start.z / CELL) * p.w + Math.floor(p.start.x / CELL)], 3, 'rock')
      expect([u.x, u.z], `seed ${seed}`).toEqual([m.x, m.z])
    }
  })

  it('lifts its head and brays once as the hero comes near, lowers it again; a restored visit remembers', () => {
    for (const seed of SEEDS.slice(0, 6)) {
      const { sim } = start(seed)
      expect(sim.mule).toBeTruthy()
      const u = sim.get(sim.mule!.id)!
      expect(u.kind).toBe(MULE_KIND)
      expect(u.rank).toBe('npc')
      expect(u.rooted).toBe(true)
      expect(stepMule(sim, 0.1)).toBe(false)
      const base = captureBaseline(sim)
      const h = sim.hero.unit
      h.x = h.px = u.x + MULE_NOTICE_R - 0.4
      h.z = h.pz = u.z
      expect(stepMule(sim, 0.1)).toBe(true)
      expect(u.anim).toBe('cast')
      expect(stepMule(sim, 0.1)).toBe(false)
      for (let t = 0; t < MULE_LOOK_S + 0.5; t += 0.1) expect(stepMule(sim, 0.1)).toBe(false)
      expect(u.anim).toBe('idle')
      const snap = JSON.parse(JSON.stringify(snapshotSim(sim, base)))
      const again = start(seed).sim
      expect(restoreSim(again, captureBaseline(again), snap)).toBe(true)
      expect(again.mule?.seen).toBe(true)
    }
  })
})

describe('the caravan guard who went over (#259)', () => {
  it('one of the four with the key is him: a bandit by kind, the turncoat by look, on every seed', () => {
    for (const seed of SEEDS) {
      const { sim, p } = start(seed)
      const gp = p.packs[p.gate!.pack]!
      expect(gp.turncoat, `seed ${seed}`).toBeDefined()
      expect(gp.kinds[gp.turncoat!]).toBe('bandit')
      expect(p.packs.filter(q => q.turncoat !== undefined)).toHaveLength(1)
      const him = sim.units.filter(u => u.variant === 'turncoat')
      expect(him, `seed ${seed}`).toHaveLength(1)
      expect(him[0]!.kind).toBe('bandit')
      expect(Math.hypot(him[0]!.x - gp.x, him[0]!.z - gp.z)).toBeLessThan(gp.r + 1)
    }
  })

  it('wears the caravan\'s coat and Sunford\'s sun like the dead guards, under a bandit\'s bandana', () => {
    const t = LOOKS.caravanTurncoat!
    for (const g of ['caravanGuard', 'caravanGuardB', 'caravanGuardC']) {
      expect(LOOKS[g]!.top).toBe(t.top)
      expect(LOOKS[g]!.emblem).toBe(t.emblem)
    }
    expect(t.head).toBe(LOOKS.bandit!.head)
    expect(t.held).not.toBe('none')
  })
})

describe('Bram hears the tunnel', () => {
  it('after the Undercroft, once, before any of his other news', () => {
    const bram = SUNFORD_TALK.find(c => c.id === 'sunfordSmith')!
    const ids = bram.greet.map(b => b.id)
    const k = ids.indexOf('tunnel')
    expect(k).toBeGreaterThan(ids.indexOf('hello'))
    expect(k).toBeLessThan(ids.indexOf('kingDead'))
    const b = bram.greet[k]!
    expect(b.when?.flags).toEqual([UNDER_FLAG])
    // Not again after the greeting that met him coming up through the floor.
    expect(b.when?.unsaid).toEqual(['tunnel', 'helloTunnel'])
    expect((en as Record<string, any>).dlg.sunfordSmith.tunnel['1']).toMatch(/tunnel/i)
  })

  it('met first coming up through his floor, he does not greet the hero as a stranger from the road (#playtest-weakspots round 2 #12)', () => {
    const bram = SUNFORD_TALK.find(c => c.id === 'sunfordSmith')!
    const ids = bram.greet.map(b => b.id)
    const k = ids.indexOf('helloTunnel')
    expect(k).toBeGreaterThanOrEqual(0)
    expect(k).toBeLessThan(ids.indexOf('hello'))
    const b = bram.greet[k]!
    expect(b.when?.met).toBe(false)
    expect(b.when?.flags).toEqual([UNDER_FLAG])
    expect(b.when?.unsaid).toEqual(['helloTunnel'])
    expect((en as Record<string, any>).dlg.sunfordSmith.helloTunnel['1']).toMatch(/floor/i)
  })
})
