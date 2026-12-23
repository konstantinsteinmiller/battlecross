import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { ALT_BEAR, ALT_GNOMES, ALT_RIVER, ALT_VISTAS } from '@/game/data/altTutorial'
import { ENEMY_BY_ID } from '@/game/data/enemies'
import { CELL } from '@/game/sim/grid'
import { stepSim } from '@/game/sim/step'
import { dealDamage } from '@/game/sim/combat'
import { walkLength } from '@/game/sim/ai'
import { nearOre } from '@/game/sim/ores'
import { captureBaseline, restoreSim, snapshotSim } from '@/game/sim/snapshot'
import { GNOME_KIND, GNOME_THANKS_LINE, OVERSEER_KIND } from '@/game/sim/gnomeMine'
import type { SimEvent } from '@/game/sim/types'
import { K_BRIDGE } from '@/game/sim/zoneFeatures'
import en from '@/i18n/locales/en'

/**
 * #294: three gnomes at their ore across the river north of the landing, a goblin overseer over them; he down, they thank the hero
 * and run off south over their little bridge, leaving three iron, three silver and the plains' piece of the treasure map.
 */

const SEEDS = [1753042044, 1, 5, 42]
const DT = 1 / 30

const firstLevel = (seed: number, pieces: string[] = ['plains1']): { sim: Sim; plan: ReturnType<typeof generateZone> } => {
  const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack, pieces })
  const ref = referenceBuild({ cls: 'aegis', level: 1 })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  return { sim, plan }
}
const steps = (sim: Sim, plan: ReturnType<typeof generateZone>, s: number, events: SimEvent[] = []): SimEvent[] => {
  for (let i = 0; i < Math.round(s / DT); i++) {
    stepSim(sim, plan, DT)
    events.push(...sim.events)
    sim.events.length = 0
  }
  return events
}
const ids = (ev: SimEvent[]): string[] => ev.filter(e => e.t === 'gnomes').map(e => (e as { id: string }).id)
const put = (sim: Sim, x: number, z: number): void => { const h = sim.hero.unit; h.x = h.px = x; h.z = h.pz = z; h.hasGoal = false }
const gnomesOf = (sim: Sim) => sim.gnomes!.units.filter(id => id >= 0).map(id => sim.get(id)!)
const overseerOf = (sim: Sim) => sim.get(sim.gnomes!.overseer)!

describe('the gnomes at their ore across the river (#294)', () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: three at their rocks, the overseer over them, a bridge from the bank north of the dummy, walled off from the den`, () => {
      const { sim, plan } = firstLevel(seed)
      expect(sim.gnomes).toBeTruthy()
      const gnomes = gnomesOf(sim)
      expect(gnomes.map(u => u.kind)).toEqual([GNOME_KIND, GNOME_KIND, GNOME_KIND])
      for (const u of gnomes) {
        expect(u.rank).toBe('npc')
        expect(u.team).toBe(0)
      }
      const boss = overseerOf(sim)
      expect(boss.kind).toBe(OVERSEER_KIND)
      expect(boss.awake).toBe(false)
      // Across the river from the landing, north of the dummy.
      expect(boss.z).toBeLessThan((ALT_RIVER.j - ALT_RIVER.half - 1) * CELL)
      expect(Math.abs(boss.x - plan.dummy!.x), 'north of the dummy, give or take').toBeLessThan(12)
      // The bridge: every river row at its two columns.
      for (let j = ALT_RIVER.j - ALT_RIVER.half - 1; j <= ALT_RIVER.j + ALT_RIVER.half; j++) {
        for (const i of [ALT_GNOMES.bridge, ALT_GNOMES.bridge + 1]) expect(plan.kind[j * plan.w + i], `bridge cell ${i},${j}`).toBe(K_BRIDGE)
      }
      // A short walk from the start, over the bridge; a long one from the bear's den (the wall between them stands).
      const fromStart = walkLength(sim, plan.start.x, plan.start.z, boss.x, boss.z + 1.5)
      expect(fromStart).toBeGreaterThan(0)
      expect(fromStart).toBeLessThan(40)
      const bear = { x: ALT_BEAR.bear.i * CELL, z: ALT_BEAR.bear.j * CELL }
      expect(walkLength(sim, bear.x, bear.z - 2, boss.x, boss.z + 1.5), 'no short cut between the den and the pocket').toBeGreaterThan(60)
      // Their rocks are theirs: no mining prompt beside them.
      for (const r of ALT_GNOMES.rocks) {
        put(sim, (r.gi + 0.5) * CELL, (r.gj + 0.5) * CELL)
        expect(nearOre(sim), `rock ${r.i},${r.j}`).toBeUndefined()
      }
      // The view leans over to them from the bank at the bridge's foot (and the bear's lean is still the last).
      const v = ALT_VISTAS.find(q => q.i === 42)!
      expect(v).toBeTruthy()
      expect(ALT_VISTAS[ALT_VISTAS.length - 1]!.i).toBe(32)
      expect((v.j * CELL + v.dz) - boss.z, 'him within 8 m up the screen of the leaned view').toBeLessThan(8)
      // The plains' piece is theirs to leave: nowhere until he falls.
      const piece = sim.pieces.find(p => p.gnomes)!
      expect(piece.id).toBe('plains1')
      expect(piece.drop).toBe(-1)
    })
  }

  it('they swing their picks at the rocks and win nothing for the hero; the bank sees them, the bridge is crossed', () => {
    const { sim, plan } = firstLevel(SEEDS[0]!)
    const before = JSON.stringify(sim.hero.ores)
    const ev = steps(sim, plan, 6)
    const swings = ev.filter(e => e.t === 'mine' && e.state === 'start')
    expect(swings.length).toBeGreaterThanOrEqual(6)
    expect(swings.every(e => e.t === 'mine' && e.soft)).toBe(true)
    expect(JSON.stringify(sim.hero.ores), 'their swings are not the hero\'s ore').toBe(before)
    const g = sim.gnomes!
    put(sim, g.seenAt.x, g.seenAt.z)
    steps(sim, plan, 0.2, ev)
    expect(ids(ev)).toContain('seen')
    // From the bank, and at the bridge's foot, the overseer is only seen (out of his sight): he looks up for a hero over it.
    const boss = overseerOf(sim)
    for (const z of [g.seenAt.z, g.south.z + 0.6]) {
      put(sim, g.south.x, z)
      steps(sim, plan, 2, ev)
      expect(boss.awake, `asleep with the hero at z ${z.toFixed(1)}`).toBe(false)
    }
    put(sim, g.north.x, g.north.z - 1.5)
    steps(sim, plan, 0.2, ev)
    expect(ids(ev)).toContain('bridge')
    steps(sim, plan, 0.6, ev)
    expect(boss.awake, 'awake for a hero over the bridge').toBe(true)
  })

  it('the overseer falls to five blows; they cheer, the nearest thanks the hero, and they run off south over the bridge', () => {
    const { sim, plan } = firstLevel(SEEDS[0]!)
    sim.hero.unit.s.maxHp = sim.hero.unit.hp = 1e7
    const boss = overseerOf(sim)
    expect(ENEMY_BY_ID[OVERSEER_KIND]!.blows).toBe(5)
    put(sim, boss.x, boss.z + 2)
    const ev = steps(sim, plan, 1.5)
    expect(boss.awake).toBe(true)
    expect(ids(ev)).toContain('fight')
    boss.hp = boss.s.maxHp
    let n = 0
    while (boss.alive && n < 20) { dealDamage(sim, null, boss, 1, { type: 'physical', canCrit: false }); n++ }
    expect(n).toBe(5)
    steps(sim, plan, 0.4, ev)
    expect(ids(ev)).toContain('free')
    expect(ids(ev).filter(i => i === 'spent')).toHaveLength(3)
    expect(sim.ores.filter(o => o.gnome).every(o => o.spent)).toBe(true)
    const bark = ev.find(e => e.t === 'bark' && e.key === GNOME_THANKS_LINE)
    expect(bark, 'the thanks').toBeTruthy()
    expect(gnomesOf(sim).map(u => u.id)).toContain((bark as { unit: number }).unit)
    expect(ev.some(e => e.t === 'pieceDrop' && e.id === 'plains1')).toBe(true)
    // Off they go: over the bridge, south, and gone; the hero stays by the pocket.
    const xs: number[] = []
    for (let t = 0; t < 20 && sim.gnomes!.phase !== 'gone'; t += 0.5) {
      steps(sim, plan, 0.5, ev)
      for (const u of gnomesOf(sim)) if (u.z > (ALT_RIVER.j - ALT_RIVER.half - 1) * CELL && u.z < (ALT_RIVER.j + ALT_RIVER.half + 1) * CELL) xs.push(u.x)
    }
    expect(sim.gnomes!.phase).toBe('gone')
    expect(xs.length, 'they crossed the river').toBeGreaterThan(0)
    for (const x of xs) expect(Math.abs(x - (ALT_GNOMES.bridge + 1) * CELL), 'on the bridge').toBeLessThan(CELL * 1.2)
    expect(sim.units.some(u => u.alive && u.kind === GNOME_KIND)).toBe(false)
  })

  it('what they leave: three iron, three silver and the piece of the map, his for walking over them', () => {
    const { sim, plan } = firstLevel(SEEDS[0]!)
    sim.hero.unit.s.maxHp = sim.hero.unit.hp = 1e7
    const boss = overseerOf(sim)
    put(sim, boss.x, boss.z + 2)
    steps(sim, plan, 1.5)
    while (boss.alive) dealDamage(sim, null, boss, 1, { type: 'physical', canCrit: false })
    const ev = steps(sim, plan, 1)
    const iron = sim.hero.ores.iron ?? 0
    const silver = sim.hero.ores.silver ?? 0
    for (const h of sim.gnomes!.heaps) { put(sim, h.x, h.z); steps(sim, plan, 0.2, ev) }
    expect((sim.hero.ores.iron ?? 0) - iron).toBe(3)
    expect((sim.hero.ores.silver ?? 0) - silver).toBe(3)
    expect(ids(ev).filter(i => i === 'ore')).toHaveLength(2)
    const piece = sim.pieces.find(p => p.gnomes)!
    put(sim, piece.x, piece.z)
    steps(sim, plan, 0.2, ev)
    expect(sim.hero.pieces).toContain('plains1')
  })

  it('the thanks waits for a hero near enough to read it', () => {
    const { sim, plan } = firstLevel(SEEDS[0]!)
    const boss = overseerOf(sim)
    put(sim, plan.start.x, plan.start.z)
    while (boss.alive) dealDamage(sim, null, boss, 1, { type: 'physical', canCrit: false })
    const ev = steps(sim, plan, 1)
    expect(ids(ev)).toContain('free')
    expect(ev.some(e => e.t === 'bark' && e.key === GNOME_THANKS_LINE), 'not across the river').toBe(false)
  })

  it('a save of the level without the piece left: they leave the ore alone', () => {
    const { sim } = firstLevel(SEEDS[0]!, [])
    expect(sim.pieces.some(p => p.gnomes)).toBe(false)
    expect(sim.gnomes!.heaps).toHaveLength(2)
  })

  it('a saved game keeps their state', () => {
    const { sim, plan } = firstLevel(SEEDS[0]!)
    const base = captureBaseline(sim)
    put(sim, sim.gnomes!.seenAt.x, sim.gnomes!.seenAt.z)
    steps(sim, plan, 0.5)
    expect(sim.gnomes!.seen).toBe(true)
    const snap = JSON.parse(JSON.stringify(snapshotSim(sim, base)))
    const again = firstLevel(SEEDS[0]!)
    expect(restoreSim(again.sim, captureBaseline(again.sim), snap)).toBe(true)
    expect(again.sim.gnomes).toEqual(sim.gnomes)
  })

  it('the line and the overseer\'s name are in the game\'s text', () => {
    expect((en as any).dlg.bark.rebelGnome.thanks['1']).toBe("Thank you, we're free!")
    expect((en as any).enemy.gnomeOverseer).toBeTruthy()
    expect((en as any).toast.oreFound).toContain('{n}')
  })
})
