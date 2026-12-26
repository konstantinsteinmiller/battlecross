import { Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { animate } from '@/game/gfx/rigs/anim'
import { makeRigView } from '@/game/gfx/rigs/index'
import { driveAnim, labAnims, labCharacters, labUnit } from '@/game/gfx/rigs/labCatalogue'

// The owner, 2026-12-24: "all wolves should make a bite motion with its mouth when attacking and not just swing its feet forward, same
// for all bears, rats".
const BITERS = /wolf|bear|rat$|cragMole|howler|hound|stalker/i

describe('wolves, bears and rats bite', () => {
  const beasts = labCharacters().filter(c => BITERS.test(c.id) && makeRigView(labUnit(c)).family === 'beast')
  it('finds wolves, a bear and the rat', () => {
    const ids = beasts.map(c => c.id).join(' ')
    for (const n of [/enemy:wolf\b/, /enemy:wolfPup/, /enemy:wolfSire/, /enemy:denBear/, /enemy:strayRat/, /enemy:cragMole/, /packBear/]) expect(ids).toMatch(n)
  })

  it.each(beasts.map(c => [c.id, c] as const))('%s: the mouth is wide open before the hit and shut on it', (_id, c) => {
    const u = labUnit(c), v = makeRigView(u)
    const { jaw, head } = v.rig.bones
    expect(jaw, 'a lower jaw of its own').toBeTruthy()
    expect(jaw!.parent).toBe(head)
    const a = labAnims(c, v).find(x => x.id === 'attack:0')!
    let wide = 0, shut = Infinity, paw = 0, muzzle = -9, time = 0
    const p = new Vector3(), at0 = new Vector3(), H = v.rig.quad!.H * v.scale
    for (let t = 0; t < a.period; t += 1 / 60) {
      driveAnim(c, v, u, a, t); animate(v, u, 0, 0, time += 1 / 60, 1 / 60)
      const act = u.action
      if (!act) continue
      const open = 2 * Math.asin(jaw!.quaternion.x)
      if (act.t < act.hitAt) wide = Math.max(wide, open)
      else if (act.t < act.hitAt + 0.05) shut = Math.min(shut, open)
      // How high a forepaw comes, and how far forward the head goes.
      v.rig.root.updateMatrixWorld(true)
      paw = Math.max(paw, v.rig.bones.footFL!.getWorldPosition(p).y)
      head!.getWorldPosition(p)
      if (act.t < 0.02) at0.copy(p)
      muzzle = Math.max(muzzle, Math.hypot(p.x - at0.x, p.z - at0.z))
    }
    expect(wide).toBeGreaterThan(0.6)
    expect(shut).toBeLessThan(0.1)
    // It springs with its whole body (#306): the head goes to the prey, and no paw is raised to strike.
    expect(paw, 'the paws stay low').toBeLessThan(H * 1.05)
    expect(muzzle, 'the head goes to its prey').toBeGreaterThan(H * 0.7)
  })
})
