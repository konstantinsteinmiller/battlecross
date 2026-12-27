// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import '../stubs/lazyCode'
import { TOWNS, type TownId } from '@/game/data/zones'
import { referenceBuild } from '@/game/sim/bot'
import { applyPlan, populateTown } from '@/game/sim/director'
import { createHero } from '@/game/sim/hero'
import { stepSim } from '@/game/sim/step'
import { generateTown } from '@/game/sim/townGen'
import { newAction, Sim } from '@/game/sim/world'
import type { Unit } from '@/game/sim/types'
import type { ZonePlan } from '@/game/sim/zoneGen'
import { animate } from '@/game/gfx/rigs/anim'
import { disposeRigView, makeRigView, type RigView } from '@/game/gfx/rigs'
import { labCharacters, labUnit } from '@/game/gfx/rigs/labCatalogue'

/**
 * Nobody glides (roadmap #298): whoever moves over the ground moves his feet. The foreign heroes slid out of the first level because
 * a scene puts its figures in place itself, which leaves the sim no speed to measure, and the legs ran on that speed alone.
 */
const DT = 1 / 60

const figure = (id: string): { v: RigView; u: Unit } => {
  const u = labUnit(labCharacters().find(c => c.id === id)!)
  return { v: makeRigView(u), u }
}
const MAN = 'look:villager'
const WOLF = 'minion:packWolf'

/** Drawn for a second at `speed` along +Z; `scene`: placed by a scene, no speed measured. How far the stride has turned. */
const walked = (id: string, speed: number, scene: boolean, set: (u: Unit) => void = () => {}): { v: RigView; turn: number } => {
  const { v, u } = figure(id)
  u.facing = 0
  u.anim = 'walk'
  set(u)
  animate(v, u, u.x, u.z, 0, DT)
  let turn = 0, was = v.phase
  for (let i = 1; i <= 60; i++) {
    u.z += speed * DT
    if (scene) { u.px = u.x; u.pz = u.z; u.vx = u.vz = 0 } else u.vz = speed
    animate(v, u, u.x, u.z, i * DT, DT)
    if (i > 30) turn += Math.abs(v.phase - was)
    was = v.phase
  }
  return { v, turn }
}

describe('nobody glides (#298)', () => {
  it('a figure a scene puts in place strides as one the sim walks', () => {
    for (const speed of [1.4, 3, 6]) {
      const own = walked(MAN, speed, false), scene = walked(MAN, speed, true)
      expect(scene.v.walkK, `${speed} m/s`).toBeGreaterThan(0.95)
      expect(scene.turn, `${speed} m/s`).toBeGreaterThan(own.turn * 0.9)
      expect(scene.turn, `${speed} m/s`).toBeLessThan(own.turn * 1.1)
      disposeRigView(own.v); disposeRigView(scene.v)
    }
    const wolf = walked(WOLF, 3, true)
    expect(wolf.v.go && Math.hypot(wolf.v.vx, wolf.v.vz)).toBeGreaterThan(2.5)
    disposeRigView(wolf.v)
  })

  it('one who walks against a wall, or is put elsewhere at a stroke, does not run on the spot', () => {
    const wall = walked(MAN, 0, true)
    expect(wall.v.walkK).toBeLessThan(0.05)
    const { v, u } = figure(MAN)
    u.anim = 'walk'
    animate(v, u, u.x, u.z, 0, DT)
    u.x = u.px = u.x + 9
    animate(v, u, u.x, u.z, DT, DT)
    expect(Math.hypot(v.vx, v.vz)).toBe(0)
    disposeRigView(v); disposeRigView(wall.v)
  })

  it('shoved along by the crowd he steps, standing or striking', () => {
    const idle = walked(MAN, 1, false, (u) => { u.anim = 'idle' })
    expect(idle.v.walkK).toBeGreaterThan(0.9)
    const strike = walked(MAN, 1, false, (u) => { u.anim = 'attack'; u.action = newAction(u, 'attack', 0.5, 9, 0, 0, 5) })
    expect(strike.v.pushK).toBeGreaterThan(0.9)
    disposeRigView(idle.v); disposeRigView(strike.v)
  })

  it('a spider shoved along steps with all its legs', () => {
    /** How much its bones turn in half a second. */
    const stir = (speed: number): number => {
      const { v } = walked('enemy:spider', speed, false, (u) => { u.anim = 'idle' })
      const u = labUnit(labCharacters().find(c => c.id === 'enemy:spider')!)
      const bones = Object.values(v.rig.bones), was = bones.map(b => b!.quaternion.clone())
      let sum = 0
      u.facing = 0; u.anim = 'idle'; u.vz = speed; u.z = 9
      for (let i = 1; i <= 30; i++) {
        u.z += speed * DT
        animate(v, u, u.x, u.z, 1 + i * DT, DT)
        bones.forEach((b, k) => { sum += was[k]!.angleTo(b!.quaternion); was[k]!.copy(b!.quaternion) })
      }
      disposeRigView(v)
      return sum
    }
    expect(stir(1.5)).toBeGreaterThan(stir(0) * 3)
  })

  it('a blow, a leap and a seat are no walk', () => {
    const not: Array<[string, (u: Unit) => void]> = [
      ['knocked back', (u) => { u.anim = 'idle'; u.kz = 5 }],
      ['in the air', (u) => { u.anim = 'idle'; u.stunt = { lift: 0.5, flip: 0 } }],
      ['on a cart', (u) => { u.anim = 'idle'; u.carried = true }]
    ]
    for (const [what, set] of not) {
      const r = walked(MAN, 2, false, set)
      expect(r.v.go, what).toBe(false)
      expect(r.v.walkK, what).toBeLessThan(0.05)
      disposeRigView(r.v)
    }
  })

  it('townsfolk walk to their seats, beds and work, and off them', () => {
    for (const town of Object.keys(TOWNS) as TownId[]) {
      const plan = generateTown(TOWNS[town], new Set(), 7) as ZonePlan
      const sim = new Sim({ seed: 7, w: plan.w, h: plan.h, level: 5, difficulty: 1, mode: 'town', zone: 'plains' })
      applyPlan(sim, plan)
      const ref = referenceBuild({ level: 5, cls: 'aegis' })
      createHero(sim, { build: ref.build, skills: ref.skills, x: plan.start.x, z: plan.start.z, xpInto: 0, potions: 3 })
      populateTown(sim, plan)
      const slid = new Map<number, number>()
      for (let t = 0; t < 60; t += DT) {
        stepSim(sim, plan, DT)
        sim.events.length = 0
        for (const u of sim.units) {
          // (The last step, turning to sit down or to the work, is a third of a metre.)
          const d = u.rank === 'npc' && u.anim !== 'walk' ? Math.hypot(u.x - u.px, u.z - u.pz) : 0
          const s = d > 0.4 * DT ? (slid.get(u.id) ?? 0) + d : 0
          slid.set(u.id, s)
          expect(s, `${town}: ${u.npc || u.kind} slides at ${t.toFixed(1)} s`).toBeLessThan(0.4)
        }
      }
    }
  })
})
