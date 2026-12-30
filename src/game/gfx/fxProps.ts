import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, DynamicDrawUsage, ExtrudeGeometry, FrontSide, Group,
  IcosahedronGeometry, InstancedBufferAttribute, InstancedMesh, LatheGeometry, Matrix4, OctahedronGeometry, Quaternion, ShaderMaterial, Shape as Path, SphereGeometry, TorusGeometry,
  TubeGeometry, CatmullRomCurve3, Vector2, Vector3, Euler, type Scene
} from 'three'
import { groundAt } from './ground'
import { linkGeo } from './linkGeo'

/**
 * ─── Solid things an attack is made of (#322) ────────────────────────────────
 *
 * The ice walls showed how: an attack reads at once when it is a THING, drawn like the characters (flat toon colour, an ink line),
 * and not another glow. The knight's shield really flies, chains have links, a hammer of light comes down, the ground throws up
 * stone and ice. Small shapes of a few dozen triangles, built once when first used.
 *
 * One draw a kind (its ink line is in the same geometry: the shape turned inside out and pushed out), nothing while none of that
 * kind is out. They grow in with a snap and go by shrinking or sinking: nothing here is see-through.
 */

export type PropKind =
  | 'shield' | 'sword' | 'hammer' | 'lance' | 'star' | 'crystal' | 'cluster' | 'rock' | 'spike' | 'slab' | 'link' | 'leaf' | 'skull' | 'note' | 'gear'
  | 'sun' | 'palm' | 'fist' | 'claw' | 'banner' | 'crown' | 'flask' | 'root' | 'tentacle' | 'feather' | 'bird' | 'wolf' | 'bear' | 'lantern' | 'bolt' | 'horn' | 'gripRoot' | 'coilRoot' | 'humpRoot' | 'lashRoot'
  | 'rocket' | 'hook' | 'drop' | 'halo' | 'fang' | 'petal' | 'bell' | 'arrow' | 'foot' | 'eye' | 'flame' | 'turret' | 'bomb' | 'heart'
  | 'hourglass' | 'hand' | 'orrery'

/** A piece: its shape, its place, its colour (none: the attack's own; a string: always that; `lit`: the attack's lighter colour), and whether it is round (else every face is flat). */
type Piece = [shape: BufferGeometry, place: Matrix4 | null, tint?: string, smooth?: boolean]
/** Before a colour: it is metal (light and dark bands instead of three flat tones); alone: metal in the attack's own colour. */
const METAL = '*'

const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx): Matrix4 =>
  new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz)), new Vector3(sx, sy, sz))
const box = (x: number, y: number, z: number): BufferGeometry => new BoxGeometry(x, y, z)
const plate = (pts: Array<[number, number]>, depth: number, bevel = 0.02): BufferGeometry => {
  const s = new Path()
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  s.closePath()
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, steps: 1 })
  g.translate(0, 0, -depth / 2)
  return g
}
/** Wood: ridges of bark along it, knots, thick at its foot and running out to a point (`both`: at either end, as a hump does under the ground). */
const wood = (pts: Array<[number, number, number]>, r: number, segs: number, sides = 6, both = false): BufferGeometry => {
  const c = new CatmullRomCurve3(pts.map(p => new Vector3(...p)))
  const g = new TubeGeometry(c, segs, r, sides, false)
  const p = g.attributes.position as BufferAttribute
  const v = new Vector3()
  for (let i = 0; i <= segs; i++) {
    const f = i / segs
    const m = c.getPointAt(f)
    const k = (both ? 0.55 + 0.45 * Math.sin(f * Math.PI) : 1 - 0.92 * Math.pow(f, 1.5)) * (1 + 0.13 * Math.sin(i * 2.4 + r * 40))
    for (let j = 0; j <= sides; j++) {
      const n = i * (sides + 1) + j
      v.fromBufferAttribute(p, n).sub(m).multiplyScalar(k * (j % 2 ? 0.78 : 1.08)).add(m)
      p.setXYZ(n, v.x, v.y, v.z)
    }
  }
  return g
}
const thorn = (x: number, y: number, z: number, rx: number, rz: number, h = 0.17): Piece => [new ConeGeometry(0.045, h, 4), at(x, y, z, rx, 0, rz), '#d8c49a']
const sprig = (x: number, y: number, z: number, rx: number, ry: number, k = 1): Piece => [plate([[0, 0], [0.07, 0.07], [0.06, 0.16], [0, 0.26], [-0.06, 0.16], [-0.07, 0.07]], 0.02, 0), at(x, y, z, rx, ry, 0, k), 'lit']
const tube = (pts: Array<[number, number, number]>, r: number, segs = 8, sides = 5): BufferGeometry => {
  const g = new TubeGeometry(new CatmullRomCurve3(pts.map(p => new Vector3(...p))), segs, r, sides, false)
  // It runs out to a point.
  const p = g.attributes.position as BufferAttribute
  const c = new CatmullRomCurve3(pts.map(q => new Vector3(...q)))
  const v = new Vector3()
  for (let i = 0; i <= segs; i++) {
    const m = c.getPointAt(i / segs)
    const k = 1 - 0.9 * Math.pow(i / segs, 1.6)
    for (let j = 0; j <= sides; j++) {
      const n = i * (sides + 1) + j
      v.fromBufferAttribute(p, n).sub(m).multiplyScalar(k).add(m)
      p.setXYZ(n, v.x, v.y, v.z)
    }
  }
  return g
}
/** A lump: every corner pushed in or out by a fixed throw of the dice. */
const lump = (r: number, by: number, detail = 1): BufferGeometry => {
  const g = new IcosahedronGeometry(r, detail)
  const p = g.attributes.position as BufferAttribute
  const v = new Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const h = Math.sin(Math.round(v.x * 50) * 12.9 + Math.round(v.y * 50) * 78.2 + Math.round(v.z * 50) * 37.7) * 43758.5
    v.multiplyScalar(1 - by * (h - Math.floor(h)))
    p.setXYZ(i, v.x, v.y, v.z)
  }
  return g
}
const spikeGeo = (r: number, h: number, sides: number): BufferGeometry => { const g = new ConeGeometry(r, h, sides, 1); g.translate(0, h / 2, 0); return g }
/** A crystal: a six-sided shaft with a pointed top. Its foot at 0. */
const crystalGeo = (r: number, h: number): BufferGeometry => new LatheGeometry([new Vector2(r * 0.7, 0), new Vector2(r, h * 0.14), new Vector2(r * 0.86, h * 0.7), new Vector2(0.001, h)], 6)

const STEEL = '#c9d2de'
const WOOD = '#8a5a34'
const DARK = '#3a3246'
const GOLD = '#ffc83a'

/** Turned on a lathe: radius and height, from its foot up. */
const turned = (pts: Array<[number, number]>, sides: number): BufferGeometry => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), sides)
/** Where the `i`th of the crown's eight points ends: how far out, how high. */
const crownTip = (i: number): [number, number] => { const y = i % 2 ? 0.5 : 0.66; return [0.385 + y * 0.17, y] }
/** The crown's wall, a hand thick: it leans outward, and its upper edge runs in arches from point to point. */
const crownWall = (): BufferGeometry => {
  const round = 40
  const rows = 2
  const at: number[] = []
  const idx: number[] = []
  const w = (rows + 1) * 2
  for (let i = 0; i <= round; i++) {
    const a = (i / round) * Math.PI * 2
    const near = Math.round(a / (Math.PI / 4))
    const off = Math.abs(a / (Math.PI / 4) - near) * 2
    const tip = crownTip(near % 8)[1]
    // An arch: steep beside the point, round in the middle.
    const top = 0.3 + (tip - 0.3) * Math.pow(1 - off, 2.1)
    // (Out along the outer face, back down the inner one.)
    for (let j = 0; j < w; j++) {
      const up = j <= rows ? j / rows : (w - 1 - j) / rows
      const y = 0.2 + (top - 0.2) * up
      const r = 0.385 + y * 0.17 - (j <= rows ? 0 : 0.035)
      at.push(Math.sin(a) * r, y, Math.cos(a) * r)
    }
  }
  for (let i = 0; i < round; i++) for (let j = 0; j + 1 < w; j++) { const o = i * w + j; idx.push(o, o + w, o + 1, o + 1, o + w, o + w + 1) }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
  g.setIndex(idx)
  return g
}

/** Every shape, about one metre big, its middle (or, for what stands on the ground, its foot) at 0, its front to +z. */
const BUILD: Record<PropKind, () => Piece[]> = {
  shield: () => [
    [plate([[-0.42, 0.42], [0, 0.55], [0.42, 0.42], [0.4, -0.05], [0.22, -0.4], [0, -0.6], [-0.22, -0.4], [-0.4, -0.05]], 0.08, 0.05), null, 'lit'],
    [plate([[-0.33, 0.34], [0, 0.44], [0.33, 0.34], [0.31, -0.05], [0.17, -0.33], [0, -0.48], [-0.17, -0.33], [-0.31, -0.05]], 0.1, 0.03), at(0, 0, 0.05)],
    [box(0.1, 0.78, 0.06), at(0, -0.02, 0.14), 'lit'], [box(0.5, 0.1, 0.06), at(0, 0.1, 0.14), 'lit'], [new SphereGeometry(0.12, 8, 6), at(0, 0.1, 0.17), 'lit']
  ],
  sword: () => [
    [plate([[-0.09, 0], [-0.09, 0.95], [0, 1.2], [0.09, 0.95], [0.09, 0]], 0.03, 0.02), null, 'lit'], [box(0.03, 0.95, 0.07), at(0, 0.5, 0)],
    [box(0.46, 0.08, 0.1), at(0, -0.02, 0), GOLD], [box(0.07, 0.26, 0.07), at(0, -0.18, 0), WOOD], [new SphereGeometry(0.07, 6, 5), at(0, -0.34, 0), GOLD]
  ],
  hammer: () => [
    [box(0.8, 0.44, 0.44), at(0, 0, 0)], [box(0.2, 0.56, 0.56), at(-0.4, 0, 0), 'lit'], [box(0.2, 0.56, 0.56), at(0.4, 0, 0), 'lit'], [box(0.14, 0.5, 0.5), at(0, 0, 0), 'lit'], [new CylinderGeometry(0.06, 0.07, 1.1, 6), at(0, 0.72, 0), WOOD],
    [new SphereGeometry(0.1, 6, 5), at(0, 1.3, 0), GOLD]
  ],
  lance: () => [[spikeGeo(0.13, 0.62, 6), at(0, 0, 0.35, Math.PI / 2), 'lit'], [new CylinderGeometry(0.05, 0.03, 1.3, 6), at(0, 0, -0.28, Math.PI / 2)], [new TorusGeometry(0.11, 0.035, 4, 8), at(0, 0, 0.32), 'lit']],
  star: () => [
    [plate(Array.from({ length: 8 }, (_, i): [number, number] => { const r = i % 2 ? 0.16 : 0.5; const a = i * Math.PI / 4; return [Math.sin(a) * r, Math.cos(a) * r] }), 0.05, 0.02), null],
    [new CylinderGeometry(0.1, 0.1, 0.14, 8), at(0, 0, 0, Math.PI / 2), 'lit']
  ],
  crystal: () => [[crystalGeo(0.2, 1), null], [crystalGeo(0.1, 0.72), at(0.05, 0.1, 0.1, 0.05, 0, -0.04), 'lit']],
  cluster: () => [
    [crystalGeo(0.2, 1.1), null], [crystalGeo(0.15, 0.8), at(0.2, 0, 0.05, 0.1, 0, -0.42), 'lit'], [crystalGeo(0.15, 0.72), at(-0.2, 0, 0.06, 0.12, 0, 0.46)],
    [crystalGeo(0.12, 0.6), at(0.02, 0, 0.2, 0.6, 0, 0), 'lit'], [crystalGeo(0.11, 0.55), at(0, 0, -0.18, -0.5, 0, 0.1)]
  ],
  rock: () => [[lump(0.5, 0.3), null]],
  spike: () => [[lump(0.34, 0.25, 0), at(-0.12, 0.05, 0.1)], [spikeGeo(0.3, 1.25, 5), at(0, -0.05, 0, 0, 0.3, 0.06)], [spikeGeo(0.2, 0.8, 5), at(0.22, -0.05, 0.08, 0.1, 0, -0.34), 'lit'], [spikeGeo(0.18, 0.66, 4), at(-0.2, -0.05, -0.05, -0.15, 0.7, 0.36)]],
  slab: () => [[plate([[-0.5, 0], [-0.42, 0.5], [-0.1, 0.72], [0.2, 0.6], [0.48, 0.66], [0.52, 0]], 0.2, 0.04), at(0, 0, 0, -0.45)], [plate([[-0.42, 0], [-0.34, 0.4], [-0.1, 0.58], [0.2, 0.48], [0.42, 0.5], [0.44, 0]], 0.1, 0.02), at(0, 0.02, 0.12, -0.45), 'lit']],
  link: () => [[linkGeo(), null]],
  leaf: () => [[plate([[0, -0.5], [0.2, -0.2], [0.24, 0.1], [0, 0.55], [-0.24, 0.1], [-0.2, -0.2]], 0.03, 0.015), null], [box(0.03, 0.85, 0.06), at(0, -0.05, 0), 'lit']],
  skull: () => [
    [new SphereGeometry(0.4, 10, 8), at(0, 0.1, 0, 0, 0, 0, 1, 0.95, 1), 'lit'], [box(0.36, 0.24, 0.3), at(0, -0.28, 0.12), 'lit'], [new SphereGeometry(0.11, 6, 5), at(-0.15, 0.04, 0.33), DARK], [new SphereGeometry(0.11, 6, 5), at(0.15, 0.04, 0.33), DARK],
    [new ConeGeometry(0.05, 0.1, 4), at(0, -0.12, 0.39), DARK], [box(0.03, 0.13, 0.04), at(-0.06, -0.33, 0.27), DARK], [box(0.03, 0.13, 0.04), at(0.06, -0.33, 0.27), DARK]
  ],
  note: () => [[new SphereGeometry(0.2, 9, 7), at(-0.12, -0.36, 0, 0, 0, 0.35, 1.2, 0.85, 0.7)], [box(0.07, 0.86, 0.07), at(0.07, 0.06, 0)], [plate([[0.06, 0.48], [0.4, 0.24], [0.42, 0], [0.3, 0.16], [0.06, 0.26]], 0.06, 0.01), null]],
  gear: () => [
    [new TorusGeometry(0.32, 0.1, 4, 14), at(0, 0, 0, 0, 0, 0, 1, 1, 1.1)], ...Array.from({ length: 8 }, (_, i): Piece => [box(0.15, 0.17, 0.17), at(Math.sin(i * Math.PI / 4) * 0.46, Math.cos(i * Math.PI / 4) * 0.46, 0, 0, 0, -i * Math.PI / 4)]),
    [box(0.08, 0.6, 0.1), null, 'lit'], [box(0.6, 0.08, 0.1), null, 'lit']
  ],
  // A golden sun: a round face, and rays that lick like flames, long and short.
  sun: () => [
    [new SphereGeometry(0.27, 12, 8), at(0, 0, 0, 0, 0, 0, 1, 1, 0.75), 'lit', true], [new TorusGeometry(0.29, 0.035, 4, 16), null, '*'],
    ...Array.from({ length: 12 }, (_, i): Piece => {
      // Up one side of a bent flame and down the other.
      const l = i % 2 ? 0.52 : 0.74
      const side = (s: number): Array<[number, number]> => Array.from({ length: 5 }, (_, j) => { const f = j / 4; return [Math.sin(f * 4.4) * 0.045 + s * 0.085 * (1 - f) * (1 + 0.5 * Math.sin(f * 3.1)), 0.29 + (l - 0.29) * f] })
      return [plate([...side(-1), ...side(1).reverse().slice(1)], 0.05, 0), at(0, 0, 0, 0, 0, -i * Math.PI / 6), i % 2 ? 'lit' : undefined]
    })
  ],
  // The palm looks down (-y), its fingers to +z.
  palm: () => [
    [box(0.62, 0.2, 0.6), at(0, 0, -0.05)], [box(0.44, 0.24, 0.3), at(0, 0.02, -0.42), 'lit'], ...[-0.24, -0.08, 0.08, 0.24].map((x, i): Piece => [box(0.13, 0.16, i === 1 || i === 2 ? 0.44 : 0.36), at(x, 0, i === 1 || i === 2 ? 0.45 : 0.41)]),
    [box(0.14, 0.16, 0.36), at(0.4, 0, 0, 0, 0.7, 0)]
  ],
  fist: () => [[box(0.42, 0.36, 0.34), at(0, 0, -0.05)], ...[-0.15, -0.05, 0.05, 0.15].map((x): Piece => [box(0.09, 0.32, 0.12), at(x, 0, 0.16), 'lit']), [box(0.1, 0.12, 0.26), at(0.2, -0.08, 0.1, 0, 0.3, 0)], [new CylinderGeometry(0.15, 0.2, 0.3, 7), at(0, 0, -0.35, Math.PI / 2), 'lit']],
  claw: () => [-0.26, 0, 0.26].map((x): Piece => [tube([[x, 0.42, -0.1], [x, 0.3, 0.2], [x, 0, 0.32], [x, -0.42, 0.18]], 0.09, 6), null, 'lit']),
  // Stands on the ground.
  banner: () => [
    [new CylinderGeometry(0.035, 0.045, 1.9, 6), at(0, 0.95, 0), WOOD], [new SphereGeometry(0.08, 6, 5), at(0, 1.94, 0), GOLD], [box(0.8, 0.05, 0.05), at(0, 1.78, 0), WOOD],
    [plate([[-0.36, 1.75], [0.36, 1.75], [0.36, 0.95], [0, 0.72], [-0.36, 0.95]], 0.03, 0.01), at(0, 0, 0.05)], [plate([[-0.18, 1.2], [-0.2, 1.52], [-0.08, 1.38], [0, 1.58], [0.08, 1.38], [0.2, 1.52], [0.18, 1.2]], 0.03, 0.005), at(0, 0, 0.09), 'lit']
  ],
  // Forged gold: a moulded band set with stones, eight points with a pearl each, and the velvet cap showing inside it.
  crown: () => [
    [new LatheGeometry([[0.36, 0], [0.42, 0], [0.435, 0.03], [0.425, 0.06], [0.395, 0.075], [0.395, 0.17], [0.425, 0.185], [0.435, 0.215], [0.42, 0.245], [0.37, 0.245]].map(([x, y]) => new Vector2(x, y)), 20), null, METAL + GOLD, true],
    [crownWall(), null, METAL + GOLD, true],
    [new SphereGeometry(0.36, 16, 5, 0, Math.PI * 2, 0, Math.PI / 2), at(0, 0.14, 0, 0, 0, 0, 1, 0.78, 1), '#b3203c', true],
    ...Array.from({ length: 8 }, (_, i): Piece => { const a = i * Math.PI / 4; return [new OctahedronGeometry(i % 2 ? 0.05 : 0.068), at(Math.sin(a) * 0.4, 0.122, Math.cos(a) * 0.4, 0, a, 0, 1, 1, 0.55), i % 2 ? '#3f8cff' : '#ff3b52'] }),
    ...Array.from({ length: 8 }, (_, i): Piece => { const a = i * Math.PI / 4; const [r, y] = crownTip(i); return [new SphereGeometry(i % 2 ? 0.043 : 0.06, 6, 5), at(Math.sin(a) * r, y + 0.03, Math.cos(a) * r), '#fff6e2', true] })
  ],
  flask: () => [[new SphereGeometry(0.34, 10, 8), at(0, -0.1, 0)], [new CylinderGeometry(0.11, 0.13, 0.3, 8), at(0, 0.3, 0), '#e8f4f4'], [new CylinderGeometry(0.1, 0.1, 0.14, 7), at(0, 0.5, 0), WOOD], [new SphereGeometry(0.09, 6, 5), at(-0.14, 0.04, 0.27), 'lit']],
  // Stand on the ground, their tips curling to +z.
  root: () => [
    [wood([[0, -0.15, -0.1], [0.08, 0.45, -0.14], [-0.06, 0.92, 0.1], [0.02, 1.08, 0.5]], 0.14, 9), null, '#7a5634'], [wood([[0.06, -0.1, 0.08], [0.24, 0.35, 0.18], [0.2, 0.55, 0.45]], 0.07, 5, 4), null, '#8a6540'],
    thorn(-0.1, 0.78, -0.02, -0.4, 0.7, 0.2), thorn(0.22, 0.42, 0.14, 0, -0.8, 0.15)
  ],
  // A treant's roots (`rootFx.ts`). It stands at its foot and bends over to +z, its tip curled in.
  gripRoot: () => [
    [wood([[0, -0.2, -0.14], [0.05, 0.3, -0.24], [-0.05, 0.78, -0.12], [0.03, 1.06, 0.22], [-0.02, 0.96, 0.58], [0.04, 0.68, 0.72], [0.02, 0.56, 0.56]], 0.15, 13), null],
    [wood([[0.02, 0.18, -0.2], [0.24, 0.42, -0.12], [0.33, 0.5, 0.14], [0.26, 0.4, 0.3]], 0.065, 6, 4), null], [wood([[0, 0.06, -0.14], [-0.24, 0.14, -0.2], [-0.42, 0.04, -0.06], [-0.5, -0.12, 0.02]], 0.075, 5, 4), null],
    thorn(-0.1, 0.62, -0.24, -0.9, 0.5), thorn(0.08, 0.98, 0.02, -0.5, -0.5), thorn(-0.06, 1.12, 0.36, 0.1, 0.3, 0.14), sprig(0.3, 0.5, 0.1, 0.4, 0.6), sprig(-0.08, 0.86, -0.12, -0.7, -0.8, 0.9)
  ],
  // Wound up round somebody, two turns and a half, narrower at his chest.
  coilRoot: () => [
    [wood(Array.from({ length: 16 }, (_, i): [number, number, number] => { const f = i / 15, a = f * 15.5, r = 0.56 - 0.14 * f; return [Math.sin(a) * r, -0.12 + f * 0.98, Math.cos(a) * r] }), 0.1, 40, 4), null],
    ...[0.22, 0.45, 0.68, 0.86].map((f, i): Piece => { const a = f * 15.5, r = 0.64 - 0.14 * f; return i % 2 ? sprig(Math.sin(a) * r, -0.08 + f * 0.98, Math.cos(a) * r, 0.5, a, 0.9) : [new ConeGeometry(0.04, 0.15, 4), at(Math.sin(a) * r, -0.12 + f * 0.98, Math.cos(a) * r, Math.PI / 2 * Math.cos(a), 0, -Math.PI / 2 * Math.sin(a)), '#d8c49a'] })
  ],
  // One hump of a root that ploughs along +z: out of the ground and in again, a metre long.
  humpRoot: () => [
    [wood([[0.02, -0.2, -0.58], [-0.07, 0.16, -0.36], [0.05, 0.4, -0.06], [-0.03, 0.34, 0.24], [0.04, -0.2, 0.56]], 0.15, 9, 6, true), null],
    [wood([[0.02, 0.28, -0.2], [0.24, 0.34, -0.06], [0.36, 0.12, 0.1], [0.4, -0.1, 0.16]], 0.055, 5, 4), null], thorn(-0.02, 0.56, -0.12, -0.3, 0.2), thorn(0.04, 0.5, 0.14, 0.4, -0.3, 0.14), sprig(-0.08, 0.4, 0.02, 0.3, -0.9)
  ],
  // Its tip: up out of the ground and forward like a spear.
  lashRoot: () => [
    [wood([[0, -0.2, -0.5], [0.05, 0.28, -0.32], [-0.04, 0.5, 0.06], [0.03, 0.42, 0.5], [0, 0.34, 1]], 0.16, 10), null],
    [wood([[0, 0.3, -0.2], [-0.2, 0.42, 0.02], [-0.26, 0.36, 0.34]], 0.06, 5, 4), null], thorn(0.02, 0.62, -0.06, -0.3, 0.2), thorn(0.05, 0.56, 0.28, 0.2, -0.4, 0.14), sprig(0.06, 0.44, -0.14, 0.2, 0.9)
  ],
  tentacle: () => [[tube([[0, -0.1, 0], [0.1, 0.55, -0.2], [-0.08, 1.05, -0.05], [0.05, 1.25, 0.35], [0, 1.05, 0.55]], 0.18, 10, 6), null], ...[0.35, 0.65, 0.92].map((y): Piece => [new SphereGeometry(0.06, 5, 4), at(0.03, y, 0.03 + (y > 0.8 ? 0 : -0.02)), 'lit'])],
  feather: () => [[plate([[0, -0.55], [0.12, -0.2], [0.15, 0.2], [0, 0.6], [-0.1, 0.25], [-0.09, -0.2]], 0.02, 0.012), null], [box(0.025, 1.05, 0.045), at(0, -0.02, 0), 'lit']],
  // Wings out, flying to +z.
  bird: () => [
    [new SphereGeometry(0.17, 8, 6), at(0, 0, 0, 0, 0, 0, 1, 0.9, 2)], [new SphereGeometry(0.13, 8, 6), at(0, 0.07, 0.36), 'lit'], [new ConeGeometry(0.05, 0.16, 4), at(0, 0.05, 0.5, Math.PI / 2), GOLD],
    ...[-1, 1].flatMap((s): Piece[] => [[plate([[0, 0.14], [0.5 * s, 0.26], [0.95 * s, 0.02], [0.62 * s, -0.04], [0.5 * s, -0.2], [0.28 * s, -0.1], [0, -0.2]].map(q => q as [number, number]), 0.03, 0.012), at(0, 0.06, 0, Math.PI / 2, 0, 0)]]),
    [plate([[0, 0], [0.2, -0.4], [0, -0.32], [-0.2, -0.4]], 0.03, 0.01), at(0, 0.02, -0.28, Math.PI / 2), 'lit']
  ],
  wolf: () => [
    [new SphereGeometry(0.26, 8, 7), at(0, 0, 0, 0, 0, 0, 1, 0.95, 1.1)], [box(0.2, 0.16, 0.34), at(0, -0.08, 0.36), 'lit'], [box(0.17, 0.06, 0.28), at(0, -0.2, 0.3), 'lit'], [new SphereGeometry(0.06, 5, 4), at(0, -0.02, 0.54), DARK],
    [new ConeGeometry(0.1, 0.28, 4), at(-0.16, 0.3, -0.04)], [new ConeGeometry(0.1, 0.28, 4), at(0.16, 0.3, -0.04)], [new SphereGeometry(0.045, 5, 4), at(-0.12, 0.06, 0.24), GOLD], [new SphereGeometry(0.045, 5, 4), at(0.12, 0.06, 0.24), GOLD],
    [new ConeGeometry(0.28, 0.5, 6), at(0, -0.06, -0.3, -Math.PI / 2)]
  ],
  bear: () => [
    [new SphereGeometry(0.34, 9, 7), null], [box(0.26, 0.2, 0.26), at(0, -0.1, 0.34), 'lit'], [new SphereGeometry(0.07, 5, 4), at(0, -0.02, 0.49), DARK], [new SphereGeometry(0.12, 6, 5), at(-0.24, 0.28, -0.02), 'lit'], [new SphereGeometry(0.12, 6, 5), at(0.24, 0.28, -0.02), 'lit'],
    [new SphereGeometry(0.05, 5, 4), at(-0.13, 0.08, 0.3), DARK], [new SphereGeometry(0.05, 5, 4), at(0.13, 0.08, 0.3), DARK]
  ],
  // Stands on the ground.
  lantern: () => [
    [new CylinderGeometry(0.2, 0.26, 0.1, 6), at(0, 0.05, 0), DARK], [new CylinderGeometry(0.22, 0.22, 0.46, 6), at(0, 0.35, 0), 'lit'], ...Array.from({ length: 6 }, (_, i): Piece => [box(0.03, 0.48, 0.03), at(Math.sin(i * Math.PI / 3) * 0.21, 0.35, Math.cos(i * Math.PI / 3) * 0.21), DARK]),
    [new ConeGeometry(0.28, 0.24, 6), at(0, 0.7, 0)], [new TorusGeometry(0.09, 0.025, 4, 8), at(0, 0.88, 0), DARK]
  ],
  bolt: () => [[plate([[0.12, 0.6], [-0.22, -0.02], [-0.02, -0.02], [-0.14, -0.6], [0.24, 0.12], [0.04, 0.12], [0.3, 0.6]], 0.07, 0.02), null]],
  horn: () => [[tube([[0, 0.3, 0.5], [0, 0.02, 0.25], [0, -0.08, -0.1], [0, 0.1, -0.45]], 0.24, 8, 8), null, 'lit'], [new TorusGeometry(0.24, 0.05, 5, 10), at(0, 0.3, 0.5, 0.8)]],
  // A sky rocket: a round nose, a steel hull with its maker's band, four swept fins, a dark bell of a nozzle. Its nose to +z.
  rocket: () => [
    [turned([[0.001, -0.46], [0.11, -0.46], [0.16, -0.32], [0.18, -0.02], [0.165, 0.3]], 12), at(0, 0, 0, Math.PI / 2), METAL + '#e6ebf3', true],
    [turned([[0.172, 0.27], [0.172, 0.31], [0.145, 0.45], [0.09, 0.6], [0.035, 0.69], [0.001, 0.71]], 12), at(0, 0, 0, Math.PI / 2), '#e0402c', true],
    [turned([[0.178, -0.12], [0.192, -0.1], [0.192, 0.02], [0.178, 0.04]], 12), at(0, 0, 0, Math.PI / 2)],
    [turned([[0.08, -0.46], [0.14, -0.62], [0.1, -0.62], [0.05, -0.46]].reverse() as Array<[number, number]>, 12), at(0, 0, 0, Math.PI / 2), '#3f4350'], [new CylinderGeometry(0.1, 0.1, 0.02, 10), at(0, 0, -0.59, Math.PI / 2), '#ffb03a'],
    ...[0, 1, 2, 3].map((i): Piece => [plate([[0.13, 0], [0.2, -0.04], [0.4, -0.42], [0.4, -0.66], [0.34, -0.62], [0.13, -0.44]], 0.04, 0), new Matrix4().multiplyMatrices(at(0, 0, 0, Math.PI / 2), at(0, 0, 0, 0, Math.PI / 4 + i * Math.PI / 2)), '#e0402c']),
    [new SphereGeometry(0.075, 10, 8), at(0, 0.15, 0.17, 0, 0, 0, 1, 0.55, 1), '#6fe0ff', true], [new TorusGeometry(0.08, 0.02, 4, 10), at(0, 0.165, 0.17, Math.PI / 2), METAL + GOLD, true]
  ],
  hook: () => [[box(0.09, 0.09, 0.4), at(0, 0, -0.2), STEEL], ...[0, 1, 2].map((i): Piece => [tube([[0, 0, 0], [Math.sin(i * 2.09) * 0.2, Math.cos(i * 2.09) * 0.2, 0.18], [Math.sin(i * 2.09) * 0.32, Math.cos(i * 2.09) * 0.32, -0.12]], 0.06, 5), null, STEEL])],
  drop: () => [[new LatheGeometry([new Vector2(0.001, -0.4), new Vector2(0.2, -0.3), new Vector2(0.27, -0.1), new Vector2(0.16, 0.18), new Vector2(0.001, 0.55)], 8), null], [new SphereGeometry(0.06, 5, 4), at(-0.1, -0.12, 0.2), 'lit']],
  // Brass plates and posts round two bulbs, the sand half run through. Turned over, it looks the same.
  hourglass: () => [
    ...[-0.52, 0.52].flatMap((y): Piece[] => [[new CylinderGeometry(0.37, 0.37, 0.08, 16), at(0, y, 0), METAL + GOLD, true], [new CylinderGeometry(0.3, 0.3, 0.06, 16), at(0, y * 0.9, 0), METAL + '#c98a2a', true]]),
    ...[0, 1, 2, 3].map((i): Piece => [new CylinderGeometry(0.028, 0.028, 1, 6), at(Math.sin(i * Math.PI / 2 + 0.78) * 0.32, 0, Math.cos(i * Math.PI / 2 + 0.78) * 0.32), METAL + GOLD]),
    [turned([[0.001, -0.46], [0.2, -0.45], [0.262, -0.36], [0.25, -0.24]], 14), null, '#ffd27a', true], [turned([[0.25, -0.24], [0.16, -0.12], [0.045, -0.02], [0.045, 0.02], [0.13, 0.095]], 14), null, 'lit', true],
    [turned([[0.045, 0.02], [0.14, 0.095], [0.215, 0.18]], 14), null, '#ffd27a', true], [turned([[0.215, 0.18], [0.262, 0.3], [0.24, 0.42], [0.001, 0.46]], 14), null, 'lit', true]
  ],
  // A clock's hand: a slim blade with an open heart near its tip, its weight behind the pin it turns on.
  hand: () => [
    [plate([[-0.035, -0.12], [-0.03, 0.62], [-0.12, 0.72], [-0.13, 0.84], [-0.04, 0.9], [0, 1.22], [0.04, 0.9], [0.13, 0.84], [0.12, 0.72], [0.03, 0.62], [0.035, -0.12]], 0.04, 0.015), null],
    [new SphereGeometry(0.06, 8, 6), at(0, 0.78, 0, 0, 0, 0, 1, 1, 0.8), 'lit'], [new TorusGeometry(0.085, 0.03, 5, 14), null, METAL + GOLD, true], [new SphereGeometry(0.075, 8, 6), at(0, -0.2, 0), METAL + GOLD, true]
  ],
  // An armillary sphere: three rings through each other round a bright ball.
  orrery: () => [
    [new TorusGeometry(0.5, 0.032, 4, 28), at(0, 0, 0, Math.PI / 2), METAL + GOLD, true], [new TorusGeometry(0.45, 0.028, 4, 26), at(0, 0, 0, 0.35, 0.5), undefined, true], [new TorusGeometry(0.4, 0.028, 4, 24), at(0, 0, 0, -0.5, -0.9), METAL + GOLD, true],
    [new SphereGeometry(0.15, 12, 9), null, 'lit', true], [new CylinderGeometry(0.016, 0.016, 1.12, 5), at(0, 0, 0, 0, 0, 0.35), METAL + '#c98a2a'], ...[0, 2.1, 4.2].map((a): Piece => [new SphereGeometry(0.055, 7, 5), at(Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5), 'lit', true])
  ],
  // Lies flat.
  halo: () => [[new TorusGeometry(0.5, 0.045, 5, 24), at(0, 0, 0, Math.PI / 2), 'lit'], ...Array.from({ length: 8 }, (_, i): Piece => [new OctahedronGeometry(0.07), at(Math.sin(i * Math.PI / 4) * 0.5, 0, Math.cos(i * Math.PI / 4) * 0.5)])],
  fang: () => [[tube([[0, 0.5, 0], [0.02, 0.1, 0.1], [0, -0.5, -0.06]], 0.17, 6), null, 'lit'], [new CylinderGeometry(0.2, 0.18, 0.14, 7), at(0, 0.5, 0)]],
  petal: () => [[plate([[0, -0.4], [0.26, 0], [0.16, 0.36], [0, 0.26], [-0.16, 0.36], [-0.26, 0]], 0.03, 0.015), null]],
  // Cast bronze: a wide lip, two raised bands, the clapper under it, a loop it hangs by. (Its middle is where it swings from.)
  bell: () => [
    [new LatheGeometry([[0.36, -0.62], [0.42, -0.63], [0.44, -0.58], [0.39, -0.48], [0.31, -0.36], [0.265, -0.2], [0.245, -0.04], [0.2, 0.06], [0.1, 0.12], [0.001, 0.13]].map(([x, y]) => new Vector2(x, y)), 20), null, METAL + '#e0902e', true],
    [new CylinderGeometry(0.37, 0.37, 0.02, 20), at(0, -0.605, 0), '#4a2614'],
    [new TorusGeometry(0.355, 0.022, 4, 20), at(0, -0.43, 0, Math.PI / 2), 'lit'], [new TorusGeometry(0.262, 0.018, 4, 20), at(0, -0.1, 0, Math.PI / 2), 'lit'],
    [new TorusGeometry(0.085, 0.03, 5, 12), at(0, 0.19, 0), METAL + '#c0762a', true], [new CylinderGeometry(0.02, 0.02, 0.16, 5), at(0, -0.66, 0), DARK], [new SphereGeometry(0.095, 10, 8), at(0, -0.76, 0), METAL + '#8f5a24', true]
  ],
  arrow: () => [[new CylinderGeometry(0.03, 0.03, 0.9, 5), at(0, 0, -0.1, Math.PI / 2), WOOD], [spikeGeo(0.1, 0.26, 4), at(0, 0, 0.33, Math.PI / 2), 'lit'], [box(0.02, 0.2, 0.24), at(0, 0, -0.45)], [box(0.2, 0.02, 0.24), at(0, 0, -0.45)]],
  // The kick's foot, its sole to +z.
  foot: () => [[box(0.26, 0.5, 0.16), at(0, 0.02, 0.1), 'lit'], [box(0.22, 0.22, 0.4), at(0, -0.12, -0.14)]],
  eye: () => [[new SphereGeometry(0.34, 10, 8), null, '#f4f0ff'], [new SphereGeometry(0.2, 8, 7), at(0, 0, 0.19)], [new SphereGeometry(0.1, 6, 5), at(0, 0, 0.32), DARK]],
  // Stands on the ground, its points leaning.
  flame: () => [
    [new LatheGeometry([new Vector2(0.1, 0), new Vector2(0.27, 0.16), new Vector2(0.2, 0.5), new Vector2(0.001, 1.05)], 7), null], [new LatheGeometry([new Vector2(0.06, 0), new Vector2(0.15, 0.1), new Vector2(0.1, 0.32), new Vector2(0.001, 0.6)], 6), at(0.02, 0.02, 0.16), 'lit'],
    [spikeGeo(0.12, 0.55, 5), at(0.2, 0.05, 0, 0, 0, -0.3)], [spikeGeo(0.11, 0.48, 5), at(-0.2, 0.05, 0.02, 0, 0, 0.34)]
  ],
  bomb: () => [[new SphereGeometry(0.36, 10, 8), null, '#4a4458'], [new CylinderGeometry(0.1, 0.12, 0.14, 7), at(0, 0.36, 0), GOLD], [box(0.05, 0.24, 0.05), at(0.05, 0.5, 0, 0, 0, -0.4), WOOD], [new SphereGeometry(0.08, 6, 5), at(0.12, 0.64, 0), 'lit']],
  heart: () => [[plate([[0, -0.46], [0.4, -0.04], [0.44, 0.2], [0.32, 0.38], [0.14, 0.38], [0, 0.22], [-0.14, 0.38], [-0.32, 0.38], [-0.44, 0.2], [-0.4, -0.04]], 0.16, 0.06), null], [new SphereGeometry(0.08, 6, 5), at(-0.2, 0.18, 0.13), 'lit']],
  turret: () => [[box(0.5, 0.1, 0.5), at(0, 0.05, 0), DARK], [new CylinderGeometry(0.12, 0.2, 0.4, 6), at(0, 0.3, 0)], [box(0.4, 0.26, 0.42), at(0, 0.6, 0), 'lit'], [new CylinderGeometry(0.06, 0.06, 0.5, 6), at(0, 0.6, 0.4, Math.PI / 2), DARK]]
}

/** Ink line, metres (at size 1: it is kept the same however big the thing is drawn). */
const INK = 0.028

/** The pieces in one geometry, flat-shaded, with the ink hull behind them. `aTone`: 0 a colour of its own, 1 the attack's colour, 2 its lighter one, 3 ink; 10 more: metal. */
const forge = (pieces: Piece[]): BufferGeometry => {
  const pos: number[] = []
  const nor: number[] = []
  const col: number[] = []
  const tone: number[] = []
  const c = new Color()
  const hull: Array<{ p: number[]; n: number[] }> = []
  for (const [g0, m, tint0, smooth] of pieces) {
    const metal = !!tint0?.startsWith(METAL)
    const tint = metal ? tint0!.slice(1) || undefined : tint0
    const g1 = m ? g0.clone().applyMatrix4(m) : g0
    // The hull is pushed along the shape's own smooth normals (corners shared by position), so it never comes apart.
    const flat = g1.index ? g1.toNonIndexed() : g1
    const p = flat.attributes.position as BufferAttribute
    const sum = new Map<string, Vector3>()
    const key = (i: number): string => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`
    const a = new Vector3()
    const b = new Vector3()
    const e = new Vector3()
    const n = new Vector3()
    const face: Vector3[] = []
    for (let i = 0; i + 2 < p.count; i += 3) {
      a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); e.fromBufferAttribute(p, i + 2)
      n.copy(b).sub(a).cross(e.sub(a))
      if (n.lengthSq() < 1e-14) { face.push(new Vector3()); continue }
      n.normalize()
      face.push(n.clone())
      for (let j = 0; j < 3; j++) { const k = key(i + j); const s = sum.get(k) ?? new Vector3(); s.add(n); sum.set(k, s) }
    }
    const own = tint && tint !== 'lit'
    if (own) c.set(tint)
    else c.set('#ffffff')
    const h = { p: [] as number[], n: [] as number[] }
    for (let i = 0; i + 2 < p.count; i += 3) {
      const f = face[i / 3]!
      if (!f.lengthSq()) continue
      for (let j = 0; j < 3; j++) {
        pos.push(p.getX(i + j), p.getY(i + j), p.getZ(i + j))
        // A round piece takes the corner's shared normal, but not over a hard edge.
        const s = smooth ? sum.get(key(i + j))! : f
        const l = smooth ? s.length() || 1 : 1
        const soft_ = smooth && (s.x * f.x + s.y * f.y + s.z * f.z) / l > 0.72
        nor.push(...(soft_ ? [s.x / l, s.y / l, s.z / l] : [f.x, f.y, f.z]))
        col.push(c.r, c.g, c.b)
        tone.push((own ? 0 : tint === 'lit' ? 2 : 1) + (metal ? 10 : 0))
      }
      for (const j of [0, 2, 1]) {
        const s = sum.get(key(i + j))!
        const l = s.length() || 1
        h.p.push(p.getX(i + j), p.getY(i + j), p.getZ(i + j))
        h.n.push(s.x / l, s.y / l, s.z / l)
      }
    }
    hull.push(h)
  }
  for (const h of hull) {
    for (let i = 0; i < h.p.length; i++) { pos.push(h.p[i]!); nor.push(h.n[i]!); col.push(0) }
    for (let i = 0; i < h.p.length / 3; i++) tone.push(3)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3))
  g.setAttribute('aCol', new BufferAttribute(new Float32Array(col), 3))
  g.setAttribute('aTone', new BufferAttribute(new Float32Array(tone), 1))
  return g
}

const VERT = /* glsl */`
attribute vec3 aCol;
attribute float aTone;
attribute vec4 iTint;   // the attack's colour, how much it glows by itself
attribute vec3 iLit;
varying vec3 vCol;
varying float vTone;
varying float vDay;
varying float vGlow;
void main() {
  vTone = aTone;
  float tone = aTone > 9.0 ? aTone - 10.0 : aTone;
  vGlow = iTint.a;
  vCol = tone < 0.5 ? aCol : tone < 1.5 ? iTint.rgb : iLit;
  vec3 n = normalize(mat3(instanceMatrix) * normal);
  vDay = dot(n, normalize(vec3(0.4, 0.82, 0.42))) * 0.5 + 0.5;
  vec4 w = instanceMatrix * vec4(position, 1.0);
  if (tone > 2.5) w.xyz += n * ${INK.toFixed(3)} * clamp(length(instanceMatrix[1].xyz) * 1.6, 0.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * w;
}
`
const FRAG = /* glsl */`
varying vec3 vCol;
varying float vTone;
varying float vDay;
varying float vGlow;
void main() {
  vec3 col = vCol;
  if (vTone > 2.5 && vTone < 9.0) col = vec3(0.02, 0.014, 0.035);
  else if (vTone > 9.0) {
    // Metal: the dark ground, a warm middle, the sky, and a hard glint high up.
    float d = vDay;
    vec3 deep = col * vec3(0.34, 0.27, 0.3);
    vec3 m = mix(deep, col * 0.78, smoothstep(0.3, 0.36, d));
    m = mix(m, col * vec3(0.52, 0.45, 0.46), smoothstep(0.5, 0.54, d) * (1.0 - smoothstep(0.58, 0.63, d)));
    m = mix(m, min(col * 1.12, vec3(1.0)), smoothstep(0.62, 0.68, d));
    col = mix(m, mix(col, vec3(1.0), 0.72), smoothstep(0.935, 0.955, d));
  } else {
    // Three flat tones; what glows by itself keeps to the upper two.
    float lit = smoothstep(0.46, 0.5, vDay);
    float top = smoothstep(0.86, 0.9, vDay);
    vec3 shade = mix(vec3(0.5, 0.46, 0.62), vec3(0.8, 0.74, 0.82), vGlow);
    col = mix(col * shade, col, lit);
    col = mix(col, mix(col, vec3(1.0), 0.35), top * (0.6 + 0.4 * vGlow));
  }
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`

export interface PropSpec {
  kind: PropKind
  x: number
  /** Height over the ground. */
  y?: number
  z: number
  /** Metres. */
  size: number
  color: string
  light?: string
  dur: number
  delay?: number
  /** Heading (0: its front to +z), tilt, roll; and how fast each turns. */
  yaw?: number
  pitch?: number
  roll?: number
  spinYaw?: number
  spinPitch?: number
  spinRoll?: number
  vx?: number
  vy?: number
  vz?: number
  gravity?: number
  /** Travel to this point over its life instead, `arc` metres high in the middle; `ease`: 1 even, over 1 it gathers speed, under 1 it brakes. */
  to?: { x: number; y: number; z: number; arc?: number; ease?: number }
  /** How it comes (`grow`: up out of the ground, `pop`: all at once, past its size and back, `big`: from three times its size down) and goes. */
  enter?: 'grow' | 'pop' | 'big' | 'none'
  exit?: 'sink' | 'shrink' | 'none'
  tin?: number
  tout?: number
  /** 0: lit like a thing, 1: it shines by itself. */
  glow?: number
  /** Ride along with a body (x and z are then the offset from it), turning round it at `orbit` radians a second. */
  follow?: { x: number; z: number } | null
  orbit?: number
  /** Its nose follows the way it flies (up at first on an arc, down at the end). */
  lean?: boolean
  /** It swings from side to side (a bell): how far, radians, and how often a second. */
  swing?: [far: number, often: number]
  /** A stretch along its height only (a spike that stands taller). */
  tall?: number
}

/** One thing drawn for this frame only (a shot in flight). */
export interface Stamp { kind: PropKind; x: number; y: number; z: number; size: number; color: string; light?: string; yaw?: number; pitch?: number; roll?: number; glow?: number }

interface Live { s: PropSpec; t: number; vy: number; x: number; y: number; z: number; c: Color; l: Color }

const _m = new Matrix4()
const _q = new Quaternion()
const _e = new Euler()
const _p = new Vector3()
const _s = new Vector3()

const SHAPES = new Map<PropKind, BufferGeometry>()
const made = (kind: PropKind): BufferGeometry => {
  let g = SHAPES.get(kind)
  if (!g) SHAPES.set(kind, (g = forge(BUILD[kind]())))
  return g
}
const shapeOf = (kind: PropKind): BufferGeometry => made(kind).clone()
/** Every shape, one a job: made while nobody plays (before the film), they are only copied afterwards. */
export const shapeJobs = (): Array<() => void> => (Object.keys(BUILD) as PropKind[]).map(k => () => { made(k) })

class Pool {
  readonly mesh: InstancedMesh
  /** Drawn by somebody else: a flame is living fire (`Vfx`), only its way is worked out here. */
  elsewhere: ((x: number, y: number, z: number, size: number, color: Color, seed: number) => void) | null = null
  live: Live[] = []
  private now: Stamp[] = []
  private c = new Color()
  private tint: InstancedBufferAttribute
  private lit: InstancedBufferAttribute
  constructor(kind: PropKind, mat: ShaderMaterial, readonly cap: number) {
    // (A copy each: two places may stand side by side, and one that goes takes its buffers with it.)
    const g = shapeOf(kind)
    this.tint = instanced(cap, 4)
    this.lit = instanced(cap, 3)
    g.setAttribute('iTint', this.tint)
    g.setAttribute('iLit', this.lit)
    this.mesh = new InstancedMesh(g, mat, cap)
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    this.mesh.frustumCulled = false
    this.mesh.count = 0
    this.mesh.visible = false
  }

  add(s: PropSpec): void {
    if (this.live.length >= this.cap) this.live.shift()
    this.live.push({ s, t: -(s.delay ?? 0), vy: s.vy ?? 0, x: s.x, y: s.y ?? 0, z: s.z, c: new Color(s.color), l: new Color(s.light ?? '#ffffff') })
  }

  stamp(s: Stamp): void { if (this.now.length < this.cap) this.now.push(s) }
  get busy(): boolean { return this.live.length > 0 || this.now.length > 0 || this.mesh.visible }

  update(dt: number): void {
    let n = 0
    let keep = 0
    for (const p of this.live) {
      const s = p.s
      p.t += dt
      if (p.t >= s.dur) continue
      this.live[keep++] = p
      if (p.t < 0) continue
      const tin = s.tin ?? 0.12
      const tout = s.tout ?? 0.16
      const i = tin > 0 ? Math.min(1, p.t / tin) : 1
      const o = tout > 0 ? Math.min(1, (s.dur - p.t) / tout) : 1
      let k = 1
      let up = 1
      let down = 0
      if (s.enter === 'grow') up = i < 1 ? 1.16 * Math.sin(i * 1.92) / Math.sin(1.92) * i + (1 - i) * 0.02 : 1
      else if (s.enter === 'big') k = 1 + 2 * (1 - i) * (1 - i)
      else if (s.enter !== 'none') k = i < 1 ? i * (1 + 0.9 * (1 - i)) + 0.02 : 1
      if (s.exit === 'sink') down = (1 - o) * (1 - o) * s.size * (s.tall ?? 1) * 1.2
      else if (s.exit !== 'none') k *= Math.max(0.01, Math.sqrt(o))
      let x: number
      let y: number
      let z: number
      let nose = 0
      if (s.to) {
        const f = Math.pow(p.t / s.dur, s.to.ease ?? 1)
        x = s.x + (s.to.x - s.x) * f
        z = s.z + (s.to.z - s.z) * f
        y = (s.y ?? 0) + (s.to.y - (s.y ?? 0)) * f + Math.sin(f * Math.PI) * (s.to.arc ?? 0)
        if (s.lean) nose = -Math.atan2(s.to.y - (s.y ?? 0) + Math.cos(f * Math.PI) * Math.PI * (s.to.arc ?? 0), Math.hypot(s.to.x - s.x, s.to.z - s.z))
      } else {
        p.x += (s.vx ?? 0) * dt
        p.z += (s.vz ?? 0) * dt
        p.vy -= (s.gravity ?? 0) * dt
        p.y += p.vy * dt
        // What falls comes to rest on the ground.
        if (s.gravity && p.y < s.size * 0.18 && p.vy < 0) { p.y = s.size * 0.18; p.vy *= -0.3; if (s.vx) s.vx *= 0.4; if (s.vz) s.vz *= 0.4; if (s.spinPitch) s.spinPitch *= 0.4; if (s.spinRoll) s.spinRoll *= 0.4 }
        x = p.x
        y = p.y
        z = p.z
        if (s.follow) {
          if (s.orbit) {
            const a = s.orbit * p.t
            const c = Math.cos(a)
            const q = Math.sin(a)
            const ox = x * c - z * q
            z = x * q + z * c
            x = ox
          }
          x += s.follow.x
          z += s.follow.z
        }
      }
      _e.set((s.pitch ?? 0) + (s.spinPitch ?? 0) * p.t + nose, (s.yaw ?? 0) + (s.spinYaw ?? 0) * p.t - (s.orbit ?? 0) * p.t, (s.roll ?? 0) + (s.spinRoll ?? 0) * p.t + (s.swing ? s.swing[0] * Math.cos(p.t * s.swing[1] * Math.PI * 2) * Math.exp(-p.t * 0.5) : 0), 'YXZ')
      _q.setFromEuler(_e)
      const sz = s.size * k
      if (this.elsewhere) { this.elsewhere(x, y - down, z, sz * up * (s.tall ?? 1), p.c, (s.yaw ?? 0) + s.x * 1.7 + s.z * 2.3); continue }
      _s.set(sz * (0.6 + 0.4 * up), sz * up * (s.tall ?? 1), sz * (0.6 + 0.4 * up))
      _p.set(x, y - down + groundAt(x, z), z)
      this.mesh.setMatrixAt(n, _m.compose(_p, _q, _s))
      this.tint.setXYZW(n, p.c.r, p.c.g, p.c.b, s.glow ?? 0)
      this.lit.setXYZ(n, p.l.r, p.l.g, p.l.b)
      n++
    }
    this.live.length = keep
    for (const s of this.now) {
      if (n >= this.cap) break
      _e.set(s.pitch ?? 0, s.yaw ?? 0, s.roll ?? 0, 'YXZ')
      this.mesh.setMatrixAt(n, _m.compose(_p.set(s.x, s.y + groundAt(s.x, s.z), s.z), _q.setFromEuler(_e), _s.setScalar(s.size)))
      this.c.set(s.color)
      this.tint.setXYZW(n, this.c.r, this.c.g, this.c.b, s.glow ?? 0.5)
      this.c.set(s.light ?? '#ffffff')
      this.lit.setXYZ(n, this.c.r, this.c.g, this.c.b)
      n++
    }
    this.now.length = 0
    this.mesh.count = n
    this.mesh.visible = n > 0
    if (!n) return
    this.mesh.instanceMatrix.clearUpdateRanges()
    this.mesh.instanceMatrix.addUpdateRange(0, n * 16)
    this.mesh.instanceMatrix.needsUpdate = true
    for (const b of [this.tint, this.lit]) { b.clearUpdateRanges(); b.addUpdateRange(0, n * b.itemSize); b.needsUpdate = true }
  }
}



const instanced = (cap: number, w: number): InstancedBufferAttribute => { const a = new InstancedBufferAttribute(new Float32Array(cap * w), w); a.setUsage(DynamicDrawUsage); return a }

export const PROP_KINDS = Object.keys(BUILD) as PropKind[]
/** One kind's shape (the tests and the lab). */
export const propGeometry = (k: PropKind): BufferGeometry => forge(BUILD[k]())
/** One kind's pieces, each in its place (the tests: a piece turned inside out is black, for only its ink is seen). */
export const propPieces = (k: PropKind): BufferGeometry[] => BUILD[k]().map(([g, m]) => { const o = g.index ? g.toNonIndexed() : g.clone(); return m ? o.applyMatrix4(m) : o })

export class Props {
  readonly root = new Group()
  private pools = new Map<PropKind, Pool>()
  private mat: ShaderMaterial
  /** Kinds not made yet: one every few pictures, or the first shield of a fight costs its frame the building of a shield. */
  private todo = [...PROP_KINDS]
  private beat = 0

  constructor(parent: Scene | Group, private cap = 40, private flame: Pool['elsewhere'] = null, private links = 4 * cap) {
    this.mat = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: FrontSide })
    parent.add(this.root)
    // One made now, so the place's shader pass compiles the program before the first fight.
    this.pool('rock')
  }

  private pool(kind: PropKind): Pool {
    let p = this.pools.get(kind)
    if (!p) {
      p = new Pool(kind, this.mat, kind === 'link' ? this.links : this.cap)
      if (kind === 'flame') p.elsewhere = this.flame
      this.root.add(p.mesh)
      this.pools.set(kind, p)
    }
    return p
  }

  get count(): number { let n = 0; for (const p of this.pools.values()) n += p.live.length; return n }

  add(s: PropSpec): void { this.pool(s.kind).add(s) }

  /** Drawn in the next `update`, once. */
  stamp(s: Stamp): void { this.pool(s.kind).stamp(s) }

  update(dt: number): void {
    if (this.todo.length && ++this.beat % 8 === 0) this.pool(this.todo.pop()!)
    for (const p of this.pools.values()) if (p.busy) p.update(dt)
  }

  clear(): void { for (const p of this.pools.values()) { p.live.length = 0; p.mesh.count = 0; p.mesh.visible = false } }

  dispose(): void {
    for (const p of this.pools.values()) { p.mesh.geometry.dispose(); p.mesh.dispose() }
    this.mat.dispose()
    this.root.removeFromParent()
  }
}
