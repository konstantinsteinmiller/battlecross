import { Matrix4, Mesh, type BufferGeometry } from 'three'
import type { HandProp } from '../../sim/townLife'
import { Mesher } from '../archKit'
import { celVC, outlineMat } from '../cel'

/**
 * ─── Things in a townsperson's hand (roadmap #42) ───────────────────────────
 *
 * A mug, a heel of bread, a pipe, a book, a broom, a hoe, a ladle, a wrench: a tiny static mesh held while the activity lasts. Rig
 * templates are cached by look (`lookKey`); giving every activity its own template would multiply them, so the prop is a separate
 * mesh instead: one shared geometry per kind, one draw while it is held.
 *
 * Authored in the figure's own units (a head is 0.4 high) round the middle of the fist that holds it: +Y up, or along the shaft away
 * from the working end; +Z the way the holder faces; +X toward the side of that hand. Where it goes: `townHold.ts`.
 *
 * Its size is a figure's own, a little generous like the figures' hands and heads, and its line is the figures' thin dark one. (They
 * were drawn 2.5 times too big in a white ring to be seen from afar, and looked like planks and barrels: owner, 2026-12-25.)
 */

const geos = new Map<HandProp, { lit: BufferGeometry; hull: BufferGeometry }>()

/** The line round a thing: as thin as a sculpted figure's. */
const LINE = 0.006

/** A mug: how wide and high, and how far its middle is from the fist on its handle. */
export const MUG = { r: 0.056, h: 0.125, off: 0.1 } as const
/** The end of a pipe's stem, from the fist round its bowl. */
export const PIPE_TIP = [0, 0.1, -0.165] as const
/** A heel of bread: how thick, and how high over the fist. */
export const BREAD = { r: 0.046, y: 0.05 } as const
/** From the fist down to a hoe's blade, and to a broom's foot. */
export const HOE_LEN = 0.6
/** How far a hoe's shaft goes on above the fist: the other hand holds it there. */
export const HOE_TOP = 0.3
const BROOM_LEN = 0.62

const WOOD = '#8a5a34'
const WOOD_DARK = '#5f3b22'
const STEEL = '#aeb6c2'

const build = (kind: HandProp): { lit: BufferGeometry; hull: BufferGeometry } => {
  const m = new Mesher()
  switch (kind) {
    case 'mug': {
      // A wooden tankard with two iron hoops and foam over its rim; the handle toward the fist.
      const { r, h, off } = MUG
      m.cyl(-off, -h / 2, 0, r * 1.06, r, h, 10, '#a86c3a', '#fff4d8')
      m.cyl(-off, -h * 0.36, 0, r * 1.12, r * 1.1, h * 0.13, 10, '#6d717c')
      m.cyl(-off, h * 0.2, 0, r * 1.09, r * 1.07, h * 0.13, 10, '#6d717c')
      m.ball(-off, h * 0.5, 0, r * 0.95, '#fff6e2', 8, 4, 0.42)
      m.beam(-off + r * 0.9, h * 0.28, 0, 0.006, h * 0.24, 0, 0.018, WOOD_DARK, 0.018)
      m.beam(0, h * 0.27, 0, 0, -h * 0.27, 0, 0.018, WOOD_DARK, 0.018)
      m.beam(-off + r * 0.9, -h * 0.28, 0, 0.006, -h * 0.24, 0, 0.018, WOOD_DARK, 0.018)
      break
    }
    case 'bread':
      // A torn heel: a brown crust, the light crumb toward the mouth.
      m.ball(0, BREAD.y, 0.012, BREAD.r, '#b87434', 8, 5, 0.86)
      m.ball(0, BREAD.y + 0.004, -0.014, BREAD.r * 0.84, '#f3d9a2', 7, 5, 0.86)
      break
    case 'pipe':
      // A bowl standing in the fist, tobacco aglow in it, and a bent stem back to the mouth.
      m.cyl(0, 0.02, 0, 0.022, 0.031, 0.078, 9, WOOD_DARK, '#e8762c')
      m.cyl(0, 0.088, 0, 0.034, 0.034, 0.014, 9, WOOD, '#e8762c')
      m.beam(0, 0.036, -0.012, 0, 0.05, -0.075, 0.017, WOOD_DARK, 0.017)
      m.beam(0, 0.049, -0.07, 0, PIPE_TIP[1] - 0.012, -0.135, 0.013, '#3a2a26', 0.013)
      m.beam(0, PIPE_TIP[1] - 0.014, -0.13, PIPE_TIP[0], PIPE_TIP[1], PIPE_TIP[2], 0.012, '#3a2a26', 0.012)
      break
    case 'book': {
      // Open, its two halves falling a little to the sides of the spine.
      for (const q of [-1, 1]) {
        m.pushMatrix(new Matrix4().makeRotationZ(q * 0.16))
        const x = (a: number, c: number): [number, number] => q > 0 ? [a, c] : [-c, -a]
        const [c0, c1] = x(0.002, 0.13)
        const [p0, p1] = x(0.006, 0.12)
        m.box(c0, -0.018, -0.088, c1, -0.008, 0.088, '#8c3a2c', '')
        m.box(p0, -0.004, -0.079, p1, 0.012, 0.079, { top: '#f6ead0', side: '#dccba4', front: '#dccba4', back: '#dccba4', bottom: '#dccba4' }, '')
        m.pop()
      }
      break
    }
    case 'broom':
      m.beam(0, -BROOM_LEN + 0.14, 0, 0, 0.24, 0, 0.022, WOOD, 0.022)
      m.cyl(0, -BROOM_LEN, 0, 0.078, 0.034, 0.17, 9, '#d0a24e')
      m.cyl(0, -BROOM_LEN + 0.125, 0, 0.048, 0.043, 0.026, 9, '#8a4a2e')
      break
    case 'hoe':
      m.beam(0, -HOE_LEN, 0, 0, HOE_TOP, 0, 0.022, WOOD, 0.022)
      m.cyl(0, -HOE_LEN - 0.012, 0, 0.02, 0.02, 0.05, 8, '#6d717c')
      m.beam(0, -HOE_LEN + 0.004, -0.012, 0, -HOE_LEN - 0.03, -0.105, 0.105, STEEL, 0.014)
      break
    case 'ladle':
      m.beam(0, -0.26, 0, 0, 0.09, 0, 0.018, WOOD, 0.018)
      m.ball(0, -0.28, 0.012, 0.042, STEEL, 8, 5, 0.75)
      break
    case 'wrench':
      m.beam(0, -0.13, 0, 0, 0.06, 0, 0.022, STEEL, 0.014)
      m.box(-0.03, -0.165, -0.01, 0.03, -0.125, 0.01, STEEL, '')
      m.box(-0.032, -0.195, -0.0085, -0.012, -0.15, 0.0085, '#8f97a4', '')
      m.box(0.012, -0.195, -0.0085, 0.032, -0.15, 0.0085, '#8f97a4', '')
      break
    default:
      break
  }
  return { lit: m.build(), hull: m.welded() }
}

/** A thing with its line round it. */
const lined = (g: { lit: BufferGeometry; hull: BufferGeometry }, line = LINE): Mesh => {
  const mesh = new Mesh(g.lit, celVC())
  mesh.frustumCulled = false
  const o = new Mesh(g.hull, outlineMat(line))
  o.frustumCulled = false
  o.renderOrder = -1
  mesh.add(o)
  return mesh
}

/** The prop mesh for a kind (shared geometry, shared material). */
export const handProp = (kind: HandProp): Mesh => {
  let g = geos.get(kind)
  if (!g) { g = build(kind); geos.set(kind, g) }
  return lined(g)
}

let pickGeo: { lit: BufferGeometry; hull: BufferGeometry } | null = null
/**
 * The hero's pickaxe (mining, #99), authored like a weapon: along +Z from the
 * grip, the point toward −Y (the way the arm chops). Life size.
 */
export const pickaxeMesh = (): Mesh => {
  if (!pickGeo) {
    const m = new Mesher()
    m.beam(0, 0, -0.06, 0, 0, 0.74, 0.042, '#a07848', 0.042)
    // The head: a collar round the haft, the point down, a short pick up.
    m.box(-0.045, -0.06, 0.62, 0.045, 0.06, 0.72, '#6a6e76', '')
    m.beam(0, -0.04, 0.67, 0, -0.34, 0.56, 0.06, '#9aa0a8', 0.05)
    m.beam(0, 0.04, 0.67, 0, 0.24, 0.6, 0.055, '#9aa0a8', 0.045)
    pickGeo = { lit: m.build(), hull: m.welded() }
  }
  return lined(pickGeo, 0.012)
}
