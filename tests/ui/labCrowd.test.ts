import { describe, expect, it } from 'vitest'
import { Box3 } from 'three'
import { makeRigView } from '@/game/gfx/rigs'
import { labCharacters, labLook, labUnit } from '@/game/gfx/rigs/labCatalogue'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { CROWD_MODES, compressedNoise, densify, splitParts, textureBytes } from '@/game/gfx/labCrowd'
import { RGB_ETC2_Format } from 'three'

/** #265's crowd probe: a rig cut finer must be the same rig (shape, bones), only with the model's triangle count. */
describe('the crowd probe dresses a rig as a model', () => {
  const c = labCharacters().find(x => x.id === 'hero-m')!
  const u = labUnit(c)
  const v = makeRigView(u, labLook(c)!)
  const src = v.rig.mesh.geometry
  const srcTris = (src.index ? src.index.count : src.attributes.position!.count) / 3

  for (const [mode, m] of Object.entries(CROWD_MODES)) {
    it(`${mode}: about ${m.tris} triangles (or the rig's own, if more), the same shape, every vertex on a bone of its triangle`, () => {
      const g = densify(src, m.tris)
      const tris = g.index!.count / 3
      // Cut finer only: a rig already over the budget keeps its own count (the probe reports what is drawn).
      const want = Math.max(srcTris, m.tris)
      expect(Math.abs(tris - want) / want).toBeLessThan(0.03)
      const a = new Box3().setFromBufferAttribute(src.attributes.position as never)
      const b = new Box3().setFromBufferAttribute(g.attributes.position as never)
      expect(a.min.distanceTo(b.min) + a.max.distanceTo(b.max)).toBeLessThan(1e-5)
      const bones = new Set(Array.from(src.attributes.skinIndex!.array as Uint16Array))
      for (const x of g.attributes.skinIndex!.array as Uint16Array) expect(bones.has(x)).toBe(true)
      expect(g.attributes.uv!.count).toBe(g.attributes.position!.count)
      // The glow part keeps its own material slot, and the groups still cover every triangle.
      if (src.groups.length) expect(g.groups.reduce((s, gr) => s + gr.count, 0)).toBe(g.index!.count)
    })
  }

  it('the seven parts merge back into the whole character: every triangle once, on its own vertices', () => {
    const g = densify(src, 3000)
    const parts = splitParts(g, 7)
    expect(parts.length).toBe(7)
    const merged = mergeGeometries(parts, false)!
    expect(merged.index!.count).toBe(g.index!.count)
    // Same triangles in the same order: compare the corner positions.
    const a = g.attributes.position!
    const b = merged.attributes.position!
    for (let i = 0; i < g.index!.count; i += 97) {
      const x = g.index!.getX(i)
      const y = merged.index!.getX(i)
      for (let q = 0; q < 3; q++) expect(b.getComponent(y, q)).toBeCloseTo(a.getComponent(x, q), 6)
    }
  })

  it('a 512 px compressed texture holds 4 bits a texel with its whole mip chain (about 171 KB)', () => {
    const t = compressedNoise(512, RGB_ETC2_Format, 1)
    expect(textureBytes(t)).toBe(131072 + 32768 + 8192 + 2048 + 512 + 128 + 32 + 8 + 8 + 8)
  })
})
