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
    let wide = 0, shut = Infinity, feet = 0, time = 0
    for (let t = 0; t < a.period; t += 1 / 60) {
      driveAnim(c, v, u, a, t); animate(v, u, 0, 0, time += 1 / 60, 1 / 60)
      const act = u.action
      if (!act) continue
      const open = 2 * Math.asin(jaw!.quaternion.x)
      if (act.t < act.hitAt) wide = Math.max(wide, open)
      else if (act.t < act.hitAt + 0.05) shut = Math.min(shut, open)
      feet = Math.max(feet, Math.abs(2 * Math.asin(v.rig.bones.legFL!.quaternion.x)))
    }
    expect(wide).toBeGreaterThan(0.6)
    expect(shut).toBeLessThan(0.1)
    expect(feet, 'the mouth does more than the feet').toBeLessThan(wide)
  })
})
