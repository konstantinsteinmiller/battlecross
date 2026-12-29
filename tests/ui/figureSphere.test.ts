import { type SkinnedMesh } from 'three'
import { describe, expect, it } from 'vitest'
import { makeRigView } from '@/game/gfx/rigs/index'
import { labCharacters, labLook, labUnit } from '@/game/gfx/rigs/labCatalogue'

// Without one, three.js bends every vertex by its bones at the first picture, only to know in which order to draw (#315).
describe('a figure brings the sphere its drawing order asks for', () => {
  it('on the body and the ink hull of every character', () => {
    const none: string[] = []
    for (const c of labCharacters()) {
      makeRigView(labUnit(c), labLook(c) ?? undefined, null).rig.root.traverse((o) => {
        const m = o as SkinnedMesh
        if (m.isSkinnedMesh && !m.boundingSphere) none.push(`${c.id}: ${m.name || 'mesh'}`)
      })
    }
    expect(none).toEqual([])
  })
})
