import { BufferAttribute, BufferGeometry } from 'three'

/**
 * One link of a chain: an oval of round wire lying in the xz plane, long along z. Real links hang IN each other, so what counts is
 * the step from one to the next: the inside of the oval, not its outside (`LINK_STEP`); every second one is turned a quarter.
 */
const WIRE = 0.052
const HALF = 0.12
const BOW = 0.13
/** From the middle of one link to the middle of the next, taut (metres at size 1). */
export const LINK_STEP = 2 * (HALF + BOW) - 2 * WIRE

export const linkGeo = (along = 10, sides = 5): BufferGeometry => {
  const pos: number[] = []
  const idx: number[] = []
  for (let i = 0; i < along; i++) {
    // Two half circles with a straight side between them.
    const a = (i / along) * Math.PI * 2 + Math.PI / along
    const nx = Math.cos(a)
    const nz = Math.sin(a)
    const cz = nz > 0 ? HALF : -HALF
    for (let j = 0; j < sides; j++) {
      const b = (j / sides) * Math.PI * 2
      const out = BOW + Math.cos(b) * WIRE
      pos.push(nx * out, Math.sin(b) * WIRE, cz + nz * out)
      const i1 = (i + 1) % along
      const j1 = (j + 1) % sides
      const p = i * sides + j, q = i1 * sides + j, r = i1 * sides + j1, s = i * sides + j1
      idx.push(p, s, q, q, s, r)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('uv', new BufferAttribute(new Float32Array((pos.length / 3) * 2), 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
