import { describe, expect, it } from 'vitest'
import { Texture } from 'three'
import { cel, celVC, celVCInst, celVCMap, celVCMapEdge, rigToon } from '@/game/gfx/cel'

/**
 * The toon line (#239): the outline hull draws the silhouette, the cel shader inks the creases and overlaps inside the shape (the
 * change of the normal from pixel to pixel). Props and rigs carry it; the ground does not, or every slope would be scribbled over.
 */
describe('the inner ink of the cel shader', () => {
  it('props and rigs ink their creases', () => {
    for (const m of [celVC(), celVCInst(), cel('#8a5a2a'), rigToon()]) {
      expect(m.defines.CEL_INK).toBeDefined()
      expect(m.fragmentShader).toContain('fwidth')
    }
  })

  it('the ground does not', () => {
    const map = new Texture()
    expect(celVCMap(map).defines.CEL_INK).toBeUndefined()
    expect(celVCMapEdge(map).defines.CEL_INK).toBeUndefined()
  })
})
