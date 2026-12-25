import { describe, expect, it } from 'vitest'
import { Vector3 } from 'three'
import { animate } from '@/game/gfx/rigs/anim'
import { makeRigView } from '@/game/gfx/rigs/index'
import { driveAnim, labAnims, labCharacters, labUnit } from '@/game/gfx/rigs/labCatalogue'
import { addGrips, gripsOf } from '@/game/gfx/sculpt/grips'
import { rebindFace } from '@/game/gfx/sculpt/proportions'
import { sculptLook } from '@/game/gfx/sculpt/reference'

// The owner, 2026-12-24: the weapons did not sit in the sculpted hands. A sculpted fist is modelled round a grip along its
// bone's Z; the clips turn the weapon in the hand; so the fist must be on the weapon's own line and pivot, every frame.
describe('the sculpted fists hold what they hold (#300)', () => {
  it.each(['hero-m', 'enemy:goblin'])('%s: the fist stays round the weapon\'s grip through every animation', (id) => {
    const c = labCharacters().find(x => x.id === id)!
    const look = sculptLook(id)!
    const u = labUnit(c)
    const v = makeRigView(u, look)
    rebindFace(v.rig)
    addGrips(v.rig, gripsOf(look))
    expect(gripsOf(look).gripR).toBe(true)
    const w = v.rig.bones.weapon!, g = v.rig.bones.gripR!
    const a = new Vector3(), b = new Vector3()
    let worst = 0, off = 0, turned = 0, time = 0
    const rest = v.rig.rest.weapon!.q
    for (const an of labAnims(c, v)) {
      for (let t = 0; t < an.period; t += 0.1) {
        driveAnim(c, v, u, an, t)
        animate(v, u, 0, 0, time += 0.1, 0.1)
        turned = Math.max(turned, w.quaternion.angleTo(rest))
        worst = Math.max(worst, w.quaternion.angleTo(g.quaternion))
        off = Math.max(off, a.copy(w.position).distanceTo(b.copy(g.position)))
        if (w.scale.x < 0.5) expect(g.scale.x).toBe(1)
      }
    }
    // The clips do turn it a long way, or this proves nothing.
    expect(turned).toBeGreaterThan(1.5)
    expect(worst).toBeLessThan(1e-6)
    expect(off).toBeLessThan(1e-6)
  }, 60_000)
})
