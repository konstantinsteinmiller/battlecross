import { Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { animate } from '@/game/gfx/rigs/anim'
import { hydraShown } from '@/game/gfx/rigs/hydra'
import { NECKS, ofNeck } from '@/game/gfx/rigs/hydraRig'
import { makeRigView, type RigView } from '@/game/gfx/rigs/index'
import { driveAnim, labAnims, type LabChar, labCharacters, labUnit } from '@/game/gfx/rigs/labCatalogue'

/**
 * The owner, 2026-12-29: the dragons' feet "dont really move realistically" in the air, "all dragons needs better body and leg and feet
 * movement during attacks", "the hydra has only 1 head". What can be measured of it; how it looks is judged on film strips.
 */
const DT = 1 / 60
const LEGS = ['FL', 'FR', 'BL', 'BR'] as const
const char = (id: string): LabChar => labCharacters().find(c => c.id === id)!
const play = (id: string, anim: string, each: (v: RigView, t: number) => void, to = Infinity): RigView => {
  const c = char(id), u = labUnit(c), v = makeRigView(u)
  const a = labAnims(c, v).find(x => x.id === anim)!
  expect(a, `${id} ${anim}`).toBeTruthy()
  let time = 0
  const idle = labAnims(c, v)[0]!
  for (let k = 0; k < 20; k++) { driveAnim(c, v, u, idle, k * DT); animate(v, u, 0, 0, time += DT, DT) }
  for (let t = 0; t < Math.min(a.period, to); t += DT) {
    driveAnim(c, v, u, a, t); animate(v, u, 0, 0, time += DT, DT)
    v.rig.root.updateMatrixWorld(true)
    each(v, t)
  }
  return v
}
const at = (v: RigView, b: string): Vector3 => v.rig.bones[b]!.getWorldPosition(new Vector3())
const span = (n: number[]): number => Math.max(...n) - Math.min(...n)

describe('dragons in the air', () => {
  it.each(['enemy:voidDragon', 'enemy:elderDragon'])('%s: every leg swings from its hip, no two alike, and the claws hang loose', (id) => {
    const swing: Record<string, number[]> = {}, toes: number[] = []
    play(id, 'flight', (v, t) => {
      if (t < 1.4 || t > 4.4) return
      for (const l of LEGS) (swing[l] ??= []).push(v.rig.bones[`shin${l}`]!.quaternion.x)
      toes.push(v.rig.bones.toeFL!.quaternion.x)
    })
    for (const l of LEGS) expect(span(swing[l]!), l).toBeGreaterThan(0.02)
    expect(swing.FL!.some((x, i) => Math.abs(x - swing.FR![i]!) > 0.004), 'left and right are not one').toBe(true)
    expect(span(toes)).toBeGreaterThan(0.01)
  })

  it('the wings fold on the way up and open on the way down', () => {
    const fold: number[] = []
    play('enemy:voidDragon', 'flight', (v, t) => { if (t < 1.3) fold.push(at(v, 'wing4L').distanceTo(at(v, 'wingL'))) })
    // From the shoulder to the last joint: much shorter folded than spread.
    expect(Math.min(...fold) / Math.max(...fold)).toBeLessThan(0.92)
  })

  it('no joint jumps from one frame to the next, from the leap to the landing', () => {
    let most = 0
    const was = new Map<string, Vector3>()
    play('enemy:voidDragon', 'flight', (v, t) => {
      const b = at(v, 'body')
      for (const n of ['head', ...LEGS.map(l => `foot${l}`), 'tail3', 'wing4L', 'wing4R']) {
        const p = at(v, n).sub(b)
        const w = was.get(n)
        if (w) most = Math.max(most, p.distanceTo(w) / v.scale)
        was.set(n, p)
      }
    })
    expect(most).toBeLessThan(0.3)
  })
})

describe('dragons on the ground', () => {
  it.each(labCharacters().filter(c => makeRigView(labUnit(c)).family === 'dragon').map(c => c.id))('%s attacks with its body and at least one foot, and keeps two on the ground', (id) => {
    const body: number[] = [], lift: Record<string, number[]> = {}
    let least = 4
    play(id, 'attack:0', (v, t) => {
      if (t > 0.66) return
      const b = at(v, 'body')
      body.push(b.y / v.scale + b.z / v.scale)
      let down = 0
      for (const l of LEGS) { const y = at(v, `foot${l}`).y / v.scale; (lift[l] ??= []).push(y); if (y < Math.min(...lift[l]!) + 0.06) down++ }
      least = Math.min(least, down)
    })
    expect(span(body), 'the body moves').toBeGreaterThan(0.05)
    expect(Math.max(...LEGS.map(l => span(lift[l]!))), 'a foot is lifted').toBeGreaterThan(0.02)
    expect(least).toBeGreaterThanOrEqual(2)
  })
})

describe('the Hydra has its heads', () => {
  const shown = (v: RigView): number[] => NECKS.flatMap((_n, k) => { v.rig.bones[ofNeck('head', k)]!.updateWorldMatrix(true, false); return v.rig.bones[ofNeck('head', k)]!.getWorldScale(new Vector3()).x > 0.5 * v.scale ? [k] : [] })

  it('three at first, as many as seven, each with a place of its own', () => {
    expect(shown(play('enemy:hydra', 'idle', () => {}, 0.5))).toEqual([0, 1, 2])
    const v = play('enemy:hydra', 'hydra:seven', () => {}, 2)
    expect(shown(v)).toEqual([0, 1, 2, 3, 4, 5, 6])
    const p = NECKS.map((_n, k) => at(v, ofNeck('head', k)))
    for (let i = 0; i < 7; i++) for (let j = 0; j < i; j++) expect(p[i]!.distanceTo(p[j]!) / v.scale, `${i} and ${j}`).toBeGreaterThan(0.2)
  })

  it('a cut one leaves a raw stump, fire a black one, and two come up for one', () => {
    const c = char('enemy:hydra'), u = labUnit(c), v = makeRigView(u)
    let time = 0
    const run = (s: object, n: number): void => { hydraShown.set(u, s); for (let i = 0; i < n; i++) animate(v, u, 0, 0, time += DT, DT); v.rig.root.updateMatrixWorld(true) }
    const size = (b: 'cut' | 'sear', k: number): number => v.rig.bones[ofNeck(b, k)]!.getWorldScale(new Vector3()).x / v.scale
    run({}, 30)
    run({ on: [0, 2], cut: [1], stumps: [5], struck: 1, struckT: 2 }, 200)
    expect(shown(v)).toEqual([0, 2])
    expect(size('cut', 1)).toBeGreaterThan(0.5)
    expect(size('sear', 1)).toBeLessThan(0.05)
    run({ on: [0, 2], shut: [1] }, 200)
    expect(size('sear', 1)).toBeGreaterThan(0.5)
    expect(size('cut', 1)).toBeLessThan(0.05)
    run({ on: [0, 2, 1, 3] }, 300)
    expect(shown(v)).toEqual([0, 1, 2, 3])
    expect(size('sear', 1)).toBeLessThan(0.05)
  })
})
