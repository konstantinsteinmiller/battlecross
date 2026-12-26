import { describe, expect, it } from 'vitest'
import { generateZone } from '@/game/sim/zoneGen'
import { TOWNS, ZONES, hiddenTrainerOf, townNpcs } from '@/game/data/zones'
import { TEACHERS_SOLD } from '@/game/data/quests'
import { CONVERSATION_BY_ID } from '@/game/data/dialogs'
import { Sim } from '@/game/sim/world'
import { applyPlan, populateZone } from '@/game/sim/director'
import { createHero } from '@/game/sim/hero'
import { referenceBuild } from '@/game/sim/bot'
import { walkLength } from '@/game/sim/ai'
import { isSolidAt } from '@/game/sim/grid'
import { captureBaseline, restoreSim, snapshotSim } from '@/game/sim/snapshot'
import { BLOOD_TEACHER, bloodTeacherUnit, isCampBloodTeacher, isPlainsBloodTeacher, placeBloodTeacher } from '@/game/sim/chiefDeal'

/**
 * Roadmap #313: the teachers sold, Doctor Sangrel can be come back to: by the Sunford Plains' way in on every later visit, and in
 * Sunford, in the Soul Warden's hall.
 */
const SEEDS = [1, 2, 3, 5, 7, 9, 11, 21, 42, 77, 99, 1234]

const plains = (seed: number) => {
  const plan = generateZone(ZONES.plains, seed)
  const sim = new Sim({ seed, w: plan.w, h: plan.h, level: 3, difficulty: 1, mode: 'zone', zone: 'plains' })
  applyPlan(sim, plan)
  const ref = referenceBuild({ level: 3, cls: 'aegis' })
  createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
  populateZone(sim, plan, 'plains', [])
  return { sim, plan }
}

describe('#313 · Doctor Sangrel stays', () => {
  it('stands by the plains\' way in on every seed: once, near, reachable, away from the camps', () => {
    for (const seed of SEEDS) {
      const { sim, plan } = plains(seed)
      expect(placeBloodTeacher(sim, plan.start), `#${seed}`).toBe(true)
      expect(placeBloodTeacher(sim, plan.start), `#${seed} once`).toBe(true)
      expect(sim.units.filter(u => u.npc === BLOOD_TEACHER)).toHaveLength(1)
      const u = bloodTeacherUnit(sim)!
      expect(isSolidAt(sim.grid, u.x, u.z), `#${seed}`).toBe(false)
      expect(Math.hypot(u.x - plan.start.x, u.z - plan.start.z), `#${seed} near`).toBeLessThan(8.5)
      expect(walkLength(sim, plan.start.x, plan.start.z, u.x, u.z), `#${seed} reachable`).toBeLessThan(20)
      for (const g of sim.groups) expect(Math.hypot(g.x - u.x, g.z - u.z), `#${seed} away from the camps`).toBeGreaterThanOrEqual(9)
      expect(isPlainsBloodTeacher(sim, BLOOD_TEACHER)).toBe(true)
      expect(isCampBloodTeacher(sim, BLOOD_TEACHER)).toBe(false)
    }
  })

  it('comes through a saved visit once, and a save from before him still loads', () => {
    const a = plains(7)
    const base = captureBaseline(a.sim)
    const old = JSON.parse(JSON.stringify(snapshotSim(a.sim, base)))
    placeBloodTeacher(a.sim, a.plan.start)
    const now = JSON.parse(JSON.stringify(snapshotSim(a.sim, base)))
    for (const snap of [old, now]) {
      const b = plains(7)
      expect(restoreSim(b.sim, captureBaseline(b.sim), snap)).toBe(true)
      placeBloodTeacher(b.sim, b.plan.start)
      expect(b.sim.units.filter(u => u.npc === BLOOD_TEACHER)).toHaveLength(1)
    }
  })

  it('has the Soul Warden\'s place in Sunford, and she keeps Silverbridge', () => {
    const here = (flags: string[]) => townNpcs('sunford', new Set(flags))
    const warden = TOWNS.sunford.npcs.find(n => n.id === 'sbMasterSoulwarden')!
    expect(here([]).map(n => n.id)).toContain('sbMasterSoulwarden')
    expect(here([]).map(n => n.id)).not.toContain(BLOOD_TEACHER)
    const sold = here([TEACHERS_SOLD])
    expect(sold.map(n => n.id)).not.toContain('sbMasterSoulwarden')
    expect(sold.find(n => n.id === BLOOD_TEACHER)).toMatchObject({ at: warden.at, house: warden.house, place: warden.place, cls: 'blood', role: 'trainer' })
    expect(townNpcs('silverbridge', new Set([TEACHERS_SOLD])).map(n => n.id)).toContain('sbMasterSoulwarden')
    // He is not also hiding in the Citadel.
    const all = new Set(['citadel'])
    expect(hiddenTrainerOf('citadel', all, new Set())?.npc).toBe(BLOOD_TEACHER)
    expect(hiddenTrainerOf('citadel', all, new Set([TEACHERS_SOLD]))).toBeNull()
  })

  it('does not introduce himself again to the hero he already taught', () => {
    const greet = CONVERSATION_BY_ID[BLOOD_TEACHER]!.greet
    for (const id of ['hello', 'found']) expect(greet.find(g => g.id === id)?.when?.not, id).toContain(TEACHERS_SOLD)
  })
})
