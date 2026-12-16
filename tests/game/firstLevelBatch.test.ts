import { describe, expect, it } from 'vitest'
import { Sim } from '@/game/sim/world'
import { createHero } from '@/game/sim/hero'
import { generateZone } from '@/game/sim/zoneGen'
import { applyPlan, populateZone } from '@/game/sim/director'
import { referenceBuild } from '@/game/sim/bot'
import { OPENING, ZONES } from '@/game/data/zones'
import { ALT_DOOMED } from '@/game/data/altTutorial'
import { FIRST_LEVEL_BEATS } from '@/game/playStats'
import { KING_CALL_TIP, KING_CALL_TOWN, MARA_NPC, MARA_TALK_BY_S, kingCallDue } from '@/game/data/kingCall'
import { townNpcs } from '@/game/data/zones'

/**
 * The owner's batch of 2026-12-05 on the first level and the first day in Sunford: the numbered step rows in the new order, the
 * drake's three wolves, and Mara's call.
 */

describe('the first level\'s numbered step rows', () => {
  it('run 01 … 20 without a gap or a repeat, the dummy first and the way out last', () => {
    // A branch's rows (#286: the Bandit Chief's offer, "16b-free" or "16b-deal", and the blood doctor's card "19b-blood") sort beside
    // the beat they follow and are not part of the 01 … 20 run every player walks.
    const branch = Object.values(FIRST_LEVEL_BEATS).filter(r => /^\d\db-/.test(r))
    expect(branch.sort()).toEqual(['16b-deal', '16b-free', '19b-blood'])
    const rows = Object.values(FIRST_LEVEL_BEATS).filter(r => !branch.includes(r))
    const nums = rows.map(r => Number(r.slice(0, 2))).sort((a, b) => a - b)
    expect(nums).toEqual(Array.from({ length: rows.length }, (_, i) => i + 1))
    expect(new Set(rows).size).toBe(rows.length)
    expect(rows.length).toBe(20)
    expect(FIRST_LEVEL_BEATS.dummy).toBe('01-dummy')
    expect(FIRST_LEVEL_BEATS.pack1).toBe('06-pack1')
    // (Gone with the owner's notes of 2026-12-12: the opening on the cage and the chest thief.)
    expect(FIRST_LEVEL_BEATS.opening).toBeUndefined()
    expect(FIRST_LEVEL_BEATS.thief).toBeUndefined()
    expect(FIRST_LEVEL_BEATS.out).toBe(`${String(rows.length).padStart(2, '0')}-out`)
    // In the order a player meets them.
    const order = ['dummy', 'chest', 'guard', 'dog', 'cagepan', 'pack1', 'nettle', 'shaman', 'lesson-dodge', 'raiders', 'archer', 'strafe', 'wolves', 'hat', 'key', 'chief', 'cage', 'won', 'learn', 'out']
    expect(order.map(b => FIRST_LEVEL_BEATS[b])).toEqual([...rows].sort())
  })
})

describe('the drake\'s wolves', () => {
  it('three grown wolves more in the pack, marked as the drake\'s; the four of the fight are not', () => {
    for (const seed of [1, 5, 42]) {
      const plan = generateZone(ZONES.plains, seed, { tutorial: true, alt: true, openingPack: OPENING.pack })
      const gi = plan.packs.findIndex(p => !!p.doomed)
      expect(gi, `seed ${seed}`).toBeGreaterThanOrEqual(0)
      expect(plan.packs[gi]!.doomed).toBe(Object.values(ALT_DOOMED)[0])
      const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 1, difficulty: 1, mode: 'zone', zone: 'plains' })
      applyPlan(sim, plan)
      const ref = referenceBuild({ cls: 'aegis', level: 1 })
      createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
      populateZone(sim, plan, 'plains', [])
      const pack = sim.units.filter(u => u.group === gi)
      const doomed = pack.filter(u => u.doomed)
      expect(doomed).toHaveLength(3)
      expect(doomed.every(u => u.kind === 'wolf')).toBe(true)
      expect(pack.filter(u => !u.doomed).map(u => u.kind).sort()).toEqual(['wolf', 'wolfPup', 'wolfPup', 'wolfSire'])
      // No other pack has any.
      expect(sim.units.filter(u => u.doomed && u.group !== gi)).toHaveLength(0)
    }
  })

  it('only on the stretched first level', () => {
    const plan = generateZone(ZONES.plains, 5, { tutorial: true, openingPack: OPENING.pack })
    expect(plan.packs.some(p => p.doomed)).toBe(false)
  })
})

describe('Mara\'s call on the first day in Sunford', () => {
  it('is owed in Sunford, once, until the Goblin King is answered', () => {
    expect(kingCallDue(KING_CALL_TOWN, {}, undefined)).toBe(true)
    expect(kingCallDue(KING_CALL_TOWN, { [KING_CALL_TIP]: true }, undefined)).toBe(false)
    expect(kingCallDue(KING_CALL_TOWN, {}, 'slay')).toBe(false)
    expect(kingCallDue('oakhaven', {}, undefined)).toBe(false)
    expect(kingCallDue(undefined, {}, undefined)).toBe(false)
  })

  it('she is Sunford\'s, her King topic is there, and she speaks under five seconds after the arrival', () => {
    expect(townNpcs('sunford', new Set()).some(n => n.id === MARA_NPC)).toBe(true)
    expect(MARA_TALK_BY_S).toBeLessThan(5)
  })
})
