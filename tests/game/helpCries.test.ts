import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { generateZone, type ZonePlan } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { dealDamage } from '@/game/sim/combat'
import { OPENING, ZONES } from '@/game/data/zones'
import { ALT_RIVER } from '@/game/data/altTutorial'
import { CELL } from '@/game/sim/grid'
import { gorgeWon, stepGorge } from '@/game/sim/gorge'
import { HELP_BRIDGE_S, HELP_CALLS, HELP_GATE_M, HELP_ROUND_S, armCageCall, atPalisade, stepHelp } from '@/game/sim/camp'

/**
 * When the cage is heard on the first level (owner, 2026-12-14: "the player is confused over the help screams across the whole
 * map"): the first round (each teacher once), then ONE cry once the bridge is behind the hero and its two archers are down, and
 * ONE as he walks in on the pack before the closed palisade. Nothing in between, however long he takes.
 */

const DT = 1 / 60
const SEEDS = [1753042044, 1, 42]

interface Level { sim: Sim; plan: ZonePlan }

const firstLevel = (seed: number): Level => {
  const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
  const ref = referenceBuild({ cls: 'aegis', level: 1 })
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  return { sim, plan }
}

const put = (l: Level, x: number, z: number): void => {
  const h = l.sim.hero.unit
  h.x = h.px = x
  h.z = h.pz = z
  h.vx = h.vz = 0
}

/** The cage's cries over `s` seconds of the cries' own clock: who called, and when. */
const cries = (l: Level, s: number): Array<{ key: string; at: number }> => {
  const got: Array<{ key: string; at: number }> = []
  for (let i = 0; i < Math.round(s / DT); i++) {
    l.sim.events.length = 0
    stepHelp(l.sim, DT)
    for (const e of l.sim.events) if (e.t === 'bark' && HELP_CALLS.some(c => c.key === e.key)) got.push({ key: e.key, at: i * DT })
  }
  l.sim.events.length = 0
  return got
}

/** The first pack is down (nobody near the landing), the cries are called and their first round is over. */
const firstRound = (l: Level): Array<{ key: string; at: number }> => {
  const sim = l.sim
  // (A copy: `dismiss` takes the unit out of the list being walked, and the next one would be skipped.)
  for (const u of [...sim.units]) if (u.alive && u.team === 1 && u.group === 0 && !u.npc) sim.dismiss(u)
  put(l, sim.hero.unit.x, sim.hero.unit.z - 6)
  expect(armCageCall(sim)).toBe(true)
  return cries(l, 4 + HELP_ROUND_S * 2)
}

const fellArchers = (l: Level): void => {
  const sim = l.sim
  for (const u of sim.units) if (u.alive && u.team === 1 && u.group === sim.gorge!.group && !u.npc) dealDamage(sim, sim.hero.unit, u, 1e9, { type: 'true', canCrit: false })
  stepGorge(sim, DT)
  sim.events.length = 0
  expect(sim.gorge!.phase).toBe('over')
}

/** A step north of the river, on the road past the bridge. */
const overTheRiver = (l: Level): void => put(l, l.plan.gorge!.bridge.x, (ALT_RIVER.j - ALT_RIVER.half - 2) * CELL)

describe('the cage is heard three times: the first round, after the bridge, at the closed palisade', () => {
  for (const seed of SEEDS) {
    it(`the first round is each teacher once, then silence however long he takes (seed ${seed})`, () => {
      const l = firstLevel(seed)
      const round = firstRound(l)
      expect(round.map(c => c.key)).toEqual(HELP_CALLS.map(c => c.key))
      expect(round[1]!.at - round[0]!.at).toBeCloseTo(HELP_ROUND_S, 1)
      expect(round[2]!.at - round[1]!.at).toBeCloseTo(HELP_ROUND_S, 1)
      expect(cries(l, 180), 'three minutes on: not a sound').toEqual([])
    })

    it(`one cry once the archers are down and the river is behind him (seed ${seed})`, () => {
      const l = firstLevel(seed)
      firstRound(l)
      // The archers alive: nothing, on either bank.
      overTheRiver(l)
      expect(gorgeWon(l.sim)).toBe(false)
      expect(cries(l, 20)).toEqual([])
      // Down, but he is still on the south bank (shot from afar): nothing yet.
      put(l, l.plan.gorge!.bridge.x, (ALT_RIVER.j + ALT_RIVER.half + 3) * CELL)
      fellArchers(l)
      expect(gorgeWon(l.sim)).toBe(false)
      expect(cries(l, 20)).toEqual([])
      // Over the river: one cry after a breath, and no more.
      overTheRiver(l)
      expect(gorgeWon(l.sim)).toBe(true)
      const after = cries(l, 60)
      expect(after).toHaveLength(1)
      expect(after[0]!.key).toBe(HELP_CALLS[0]!.key)
      expect(after[0]!.at).toBeGreaterThan(HELP_BRIDGE_S - 0.1)
      expect(after[0]!.at).toBeLessThan(HELP_BRIDGE_S + 0.2)
      expect(cries(l, 120)).toEqual([])
    })

    it(`one cry as he walks in on the pack before the closed palisade, and none after (seed ${seed})`, () => {
      const l = firstLevel(seed)
      const sim = l.sim
      firstRound(l)
      fellArchers(l)
      overTheRiver(l)
      expect(cries(l, 10)).toHaveLength(1)
      const gate = sim.gate!
      const pack = sim.groups[gate.group]!
      expect(gate.opened).toBe(false)
      // Short of its room, the pack asleep: nothing.
      put(l, pack.x, pack.z + HELP_GATE_M + 3)
      expect(pack.awake).toBe(false)
      expect(atPalisade(sim)).toBe(false)
      expect(cries(l, 20)).toEqual([])
      // In its room: at once, the next teacher in turn.
      put(l, pack.x, pack.z + HELP_GATE_M - 1)
      expect(atPalisade(sim)).toBe(true)
      const at = cries(l, 60)
      expect(at).toHaveLength(1)
      expect(at[0]!.key).toBe(HELP_CALLS[1]!.key)
      expect(at[0]!.at).toBeLessThan(0.1)
      expect(cries(l, 120)).toEqual([])
    })

    it(`a hero who reached the palisade before the bridge's cry hears only the palisade's (seed ${seed})`, () => {
      const l = firstLevel(seed)
      const sim = l.sim
      firstRound(l)
      const pack = sim.groups[sim.gate!.group]!
      // The pack has seen him (it looks up for a hero who can walk to it).
      pack.awake = true
      expect(cries(l, 30)).toHaveLength(1)
      // The bridge's moment afterwards is passed over.
      fellArchers(l)
      overTheRiver(l)
      expect(cries(l, 60)).toEqual([])
    })
  }

  it('an open palisade is no moment: the cage is free to walk to', () => {
    const l = firstLevel(1)
    firstRound(l)
    const sim = l.sim
    const pack = sim.groups[sim.gate!.group]!
    sim.gate!.opened = true
    put(l, pack.x, pack.z)
    expect(atPalisade(sim)).toBe(false)
    expect(cries(l, 30)).toEqual([])
  })
})
