import { describe, expect, it } from 'vitest'
import { Vector3 } from 'three'
import { animate } from '@/game/gfx/rigs/anim'
import { disposeRigView, makeRigView } from '@/game/gfx/rigs/index'
import { driveAnim, labAnims, labCharacters, labUnit } from '@/game/gfx/rigs/labCatalogue'

/** The Centaur Warchief is a true centaur (owner, 2026-12-24): a warrior growing out of a horse, not a man on a mount. */
const c = labCharacters().find(x => x.id === 'enemy:centaurWarchief')!

describe('the Centaur Warchief', () => {
  it('is a horse without a head, and a man with a bow and no legs of his own', () => {
    const v = makeRigView(labUnit(c), undefined, null)
    const names = v.rig.mesh.skeleton.bones.map(b => b.name)
    expect(names).toEqual(expect.arrayContaining(['legFL', 'legFR', 'legBL', 'legBR', 'tail', 'waist']))
    expect(names).not.toContain('head')
    expect(v.rider).toBeUndefined()
    expect(v.man?.held).toBe('bow')
    for (const l of ['legL', 'legR']) expect(v.man!.rig.bones[l]!.scale.x).toBeLessThan(0.01)
    disposeRigView(v)
  })
  it('draws his bow when he attacks, his waist staying on the horse\'s shoulders in every animation', () => {
    const u = labUnit(c), v = makeRigView(u, undefined, null)
    const at = new Vector3(), hips = new Vector3()
    let time = 0
    const arm = new Map<string, Set<string>>()
    for (const an of labAnims(c, v)) {
      if (an.id === 'react:death') continue
      for (let t = 0; t < an.period; t += 1 / 20) {
        driveAnim(c, v, u, an, t)
        time += 1 / 20
        animate(v, u, 0, 0, time, 1 / 20)
        v.rig.root.updateMatrixWorld(true)
        v.rig.bones.waist!.getWorldPosition(at)
        v.man!.rig.bones.hips!.getWorldPosition(hips)
        expect(at.distanceTo(hips), `${an.id} ${t.toFixed(2)}`).toBeLessThan(0.45 * Math.max(0.2, v.rig.root.scale.y))
        const s = arm.get(an.id) ?? new Set()
        arm.set(an.id, s.add(v.man!.rig.bones.armR!.rotation.x.toFixed(1)))
      }
    }
    expect(arm.get('attack:0')!.size).toBeGreaterThan(4)
    disposeRigView(v)
  })
})
