import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { applyPlan, populateZone } from '@/game/sim/director'
import { generateZone, type ZonePlan } from '@/game/sim/zoneGen'
import { ZONES, type ZoneId } from '@/game/data/zones'
import { noGear } from '@/game/data/items'
import { startAttrs } from '@/game/data/attributes'
import { CHIEF_QUEST, QUESTS } from '@/game/data/quests'
import { spawnEnemy } from '@/game/sim/spawn'
import { dealDamage, kill } from '@/game/sim/combat'
import { stepSim } from '@/game/sim/step'
import { armSpare, clearSpare, KNEEL_S, placeGuests, releaseSpared, SPARE, sparedUnit, spareSpeaker } from '@/game/sim/spare'
import { captureBaseline, restoreSim, snapshotSim } from '@/game/sim/snapshot'
import { KING_CARD_S, mastersWait, newKingAfter, stepKingAfter } from '@/game/coach/kingAfter'
import type { Unit } from '@/game/sim/types'

/** #321, #fix-1: the boss of an open decision kneels where it was beaten, hears the answer, and leaves by the exit gate. */

const DT = 1 / 30
const visit = (zone: ZoneId, quest: string, arm = true, seed = 3): { sim: Sim; plan: ZonePlan } => {
  const plan = generateZone(ZONES[zone], seed)
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 10, difficulty: 1, mode: 'zone', zone })
  applyPlan(sim, plan)
  createHero(sim, { build: { level: 10, attrs: startAttrs(), equipped: noGear(), passives: [] }, skills: [], x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, zone, [])
  if (arm) { armSpare(sim, quest); placeGuests(sim, plan.exitGate) }
  return { sim, plan }
}
const run = (sim: Sim, plan: ZonePlan, s: number): void => { for (let i = 0; i < s / DT; i++) stepSim(sim, plan, DT) }

/** Everyone of the finale falls, its boss last. */
const beat = (sim: Sim, quest: string): Unit => {
  const g = sim.groups.find(q => q.finale)!
  const h = sim.hero.unit
  h.s.maxHp = h.hp = 1e7
  h.x = h.px = g.x
  h.z = h.pz = g.z + 4
  let boss = sim.units.find(u => u.alive && u.group === g.id && u.kind === SPARE[quest]!.boss)
  // (The King leaps off his boar at half its health.)
  boss ??= spawnEnemy(sim, SPARE[quest]!.boss, g.x, g.z, g.id, null)!
  for (const u of sim.units.slice()) if (u.alive && u.team === 1 && u.group === g.id && u !== boss) kill(sim, u, h)
  sim.events.length = 0
  kill(sim, boss, h)
  return boss
}

const LEVELS = QUESTS.map(q => [q.id, q.node as ZoneId] as const)

describe('the boss of an open decision is spared (#321)', () => {
  it('every story decision has its boss, and its choices are the quest’s own', () => {
    for (const q of QUESTS) {
      expect(SPARE[q.id], q.id).toBeTruthy()
      for (const c of Object.keys(SPARE[q.id]!.ends ?? {})) expect(q.choices.some(x => x.id === c), `${q.id}.${c}`).toBe(true)
      const z = ZONES[q.node as ZoneId]
      if (q.id !== 'goblinKing') expect(z.finale.leader, q.id).toBe(SPARE[q.id]!.boss)
    }
    expect(SPARE[CHIEF_QUEST]!.boss).toBe(ZONES.plains.finale.leader)
  })

  it.each(LEVELS)('%s: it kneels on the spot, out of every fight, and the place is won and paid as ever', (quest, zone) => {
    const { sim, plan } = visit(zone, quest)
    const boss = beat(sim, quest)
    const u = sparedUnit(sim)!
    expect(u).toBeTruthy()
    expect([u.x, u.z]).toEqual([boss.x, boss.z])
    expect(u).toMatchObject({ kind: boss.kind, alive: true, hp: 1, team: 0, rank: 'npc' })
    expect(boss.alive).toBe(false)
    const fell = sim.events.find(e => e.t === 'death' && e.unit === boss.id)
    expect(fell).toMatchObject({ spared: u.id })
    expect(sim.hero.killKinds[boss.kind]).toBe(1)
    run(sim, plan, 2)
    expect(sim.ended).toBe('victory')
    expect(u.beaten!.k).toBe(1)
    expect([u.x, u.z]).toEqual([boss.x, boss.z])
    // Nothing the hero throws hurts it.
    expect(sim.inCircle(1, u.x, u.z, 3, []).includes(u)).toBe(false)
    dealDamage(sim, sim.hero.unit, u, 500, { type: 'physical' } as never)
    expect(u.alive).toBe(true)
  })

  it.each(LEVELS)('%s: after the answer it is gone from the field, by its own way', (quest, zone) => {
    for (const c of QUESTS.find(q => q.id === quest)!.choices) {
      const { sim, plan } = visit(zone, quest)
      beat(sim, quest)
      run(sim, plan, KNEEL_S + 0.4)
      const u = sparedUnit(sim)!
      const end = releaseSpared(sim, c.id)
      expect(end).toBe(SPARE[quest]!.ends?.[c.id] ?? 'leave')
      if (end === 'stay') { run(sim, plan, 1); expect(u.beaten!.k).toBe(1); continue }
      if (end === 'die') { expect(u.alive).toBe(false); expect(sim.events.some(e => e.t === 'death' && e.unit === u.id && !e.spared)).toBe(true); continue }
      let lift = 0
      for (let i = 0; i < 13 / DT && sim.get(u.id); i++) { stepSim(sim, plan, DT); lift = Math.max(lift, u.stunt?.lift ?? 0) }
      expect(sim.get(u.id), `${quest}.${c.id} is still there`).toBeFalsy()
      if (end === 'fly') expect(lift).toBeGreaterThan(8)
      else {
        expect(lift).toBe(0)
        // Out through the gate, not vanished in the hall.
        if (sim.exitGate) expect(u.z).toBeLessThan(sim.exitGate.z)
      }
      // Answered once: a second word changes nothing.
      expect(releaseSpared(sim, c.id)).toBe('')
    }
  })

  it('Dorn comes in and speaks for the Colossus, the three envoys stand behind the Arch-Demon', () => {
    for (const [zone, quest, n] of [['mines', 'core', 1], ['fortress', 'throne', 3]] as const) {
      const { sim, plan } = visit(zone, quest)
      const guests = sim.units.filter(u => u.guest)
      expect(guests.length).toBe(n)
      const boss = beat(sim, quest)
      run(sim, plan, 9)
      for (const g of guests) expect(Math.hypot(g.x - boss.x, g.z - boss.z), `${zone} ${g.kind}`).toBeLessThan(boss.r + 4.5)
      expect(spareSpeaker(sim)!.kind).toBe(quest === 'core' ? 'dwarf' : 'archDemon')
    }
  })

  it('nothing changes where no decision is open: it dies', () => {
    const { sim, plan } = visit('outskirts', 'siege', false)
    const boss = beat(sim, 'siege')
    expect(sim.units.some(u => u.beaten)).toBe(false)
    expect(sim.events.find(e => e.t === 'death' && e.unit === boss.id)).not.toHaveProperty('spared')
    run(sim, plan, 0.5)
    expect(sim.ended).toBe('victory')
  })

  it('a visit saved while it knelt puts it back on its knee; one saved after the answer has nobody left', () => {
    const a = visit('outskirts', 'siege', false)
    const base = captureBaseline(a.sim)
    armSpare(a.sim, 'siege')
    beat(a.sim, 'siege')
    run(a.sim, a.plan, 1.5)
    const snap = JSON.parse(JSON.stringify(snapshotSim(a.sim, base)))
    const b = visit('outskirts', 'siege', false)
    expect(restoreSim(b.sim, captureBaseline(b.sim), snap)).toBe(true)
    armSpare(b.sim, 'siege')
    expect(sparedUnit(b.sim)).toMatchObject({ kind: 'warlord', team: 0 })
    expect(releaseSpared(b.sim, 'defend')).toBe('leave')
    clearSpare(b.sim)
    expect(b.sim.units.some(u => u.beaten)).toBe(false)
  })
})

describe('the ways on after the Goblin King wait for the hero to look round (#321)', () => {
  const hall = (masters: boolean): Sim => ({ captives: masters ? [{ cage: 'king', npc: 'sbMasterFrostwarden' }, { cage: 'king', npc: 'sbMasterAether' }] : [] }) as unknown as Sim
  it('an empty hall: about ten calm seconds', () => {
    const s = newKingAfter(), sim = hall(false)
    let t = 0
    while (!stepKingAfter(s, sim, 0.1, true)) { t += 0.1; if (t > 60) break }
    expect(t).toBeGreaterThan(KING_CARD_S - 0.3)
    expect(t).toBeLessThan(KING_CARD_S + 0.3)
    s.t = 0
    for (let i = 0; i < 300; i++) expect(stepKingAfter(s, sim, 0.1, false)).toBe(false)
  })
  it('with prisoners: only when both have been talked to', () => {
    const s = newKingAfter(), sim = hall(true)
    for (let i = 0; i < 400; i++) expect(stepKingAfter(s, sim, 0.1, true)).toBe(false)
    s.talked.add('sbMasterFrostwarden')
    expect(mastersWait(s, sim)).toBe(true)
    s.talked.add('sbMasterAether')
    let n = 0
    while (!stepKingAfter(s, sim, 0.1, true) && n < 50) n++
    expect(n).toBeLessThan(10)
  })
})
