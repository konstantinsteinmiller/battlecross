import { BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshBasicMaterial, type Scene } from 'three'
import { sfx } from '../audio/sfx'
import { sceneQuality } from '../engine/quality'
import { DESCENT_CRACK_AT, DESCENT_FALL_AT, DESCENT_OPEN_AT, DESCENT_PIT_R, DESCENT_QUAKE_AT } from '../data/descent'
import { quakeLevel } from '../sim/descent'
import { mulberry32 } from '../sim/rng'
import type { SimEvent } from '../sim/types'
import type { Sim } from '../sim/world'
import { celVC, outlineMat } from './cel'
import { groundAt } from './ground'
import { paint, rock } from './kit'
import type { Vfx } from './vfx'

/**
 * The descent's ground, drawn (roadmap #248, `sim/descent.ts`): cracks that run out of the middle of the road one after another (a
 * black seam in a lip of turned earth in a halo of pressed ground, with side cracks branching off, laid on the ground like a decal and
 * painted with vertex colours so every edge is soft and warm), the pit that opens (a jagged dark well growing out of them with a
 * rim of turned earth round it and a shadow on the grass beyond), pebbles jumping in the tremor and chunks of road thrown up by the collapse that
 * fall back into it, and the dust that hangs over all of it. The sounds and the camera's shakes are answered here too.
 */

const SEAMS = 9
export const STEPS = 10
/** Indices per step of a three-vertex-wide ribbon: two quads. */
export const PER_STEP = 12
const PEBBLES = 16
const CHUNKS = 14

export const ease = (k: number): number => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))

interface Crack { meshes: Mesh[]; at: number; dur: number }
interface Piece { m: Group; x: number; z: number; y: number; vx: number; vy: number; vz: number; spin: number; out: number; live: boolean; fell: boolean }

export const rgba = (hex: string, a: number): [number, number, number, number] => { const c = new Color(hex); return [c.r, c.g, c.b, a] }

/**
 * A crack as a soft painted ribbon from (x, z) along `a`, `len` long, `w0` half-wide at the root and tapering: three vertices across,
 * the middle `mid` (opaque), the two edges `edge` (transparent: a soft edge, torn a little by the dice). Revealed by draw range.
 * Returns its geometry and the points of its spine (side cracks start on those).
 */
export const ribbon = (x: number, z: number, a: number, len: number, w0: number, rng: () => number, y: number, mid: [number, number, number, number], edge: [number, number, number, number], spine?: Array<[number, number, number]>, wander = 0.85): BufferGeometry => {
  const pos: number[] = []
  const col: number[] = []
  const idx: number[] = []
  let px = x
  let pz = z
  let dir = a
  for (let i = 0; i <= STEPS; i++) {
    const k = i / STEPS
    // Full at the root, a point at the tip, a swelling and a pinching on the way: a crack opens and closes.
    const w = w0 * (1 - k * 0.9) * (0.78 + 0.45 * rng())
    const nx = Math.cos(dir + Math.PI / 2)
    const nz = Math.sin(dir + Math.PI / 2)
    pos.push(px + nx * w, y, pz + nz * w, px, y, pz, px - nx * w, y, pz - nz * w)
    const tip = 1 - k * 0.55
    col.push(...edge, mid[0], mid[1], mid[2], mid[3] * tip, ...edge)
    spine?.push([px, pz, dir])
    if (i < STEPS) {
      // Each step wanders off its line: a crack is never straight.
      dir += (rng() - 0.5) * wander
      px += Math.cos(dir) * (len / STEPS)
      pz += Math.sin(dir) * (len / STEPS)
    }
  }
  for (let i = 0; i < STEPS; i++) {
    const b = i * 3
    idx.push(b, b + 1, b + 3, b + 1, b + 4, b + 3, b + 1, b + 2, b + 4, b + 2, b + 5, b + 4)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 4))
  g.setIndex(idx)
  return g
}

/**
 * A disc (or a ring, `inner` > 0) flat in the x–z plane, radius ~1, its outline wavering (`jag`): painted from `c0` at its inner
 * edge (the middle for a disc) to `c1` at its outer edge.
 */
export const discGeo = (rng: () => number, jag: number, c0: [number, number, number, number], c1: [number, number, number, number], outer = 1, inner = 0): BufferGeometry => {
  const n = 36
  const pos: number[] = []
  const col: number[] = []
  const idx: number[] = []
  const ph = rng() * 6.28
  const ph2 = rng() * 6.28
  const wob = (a: number): number => 1 - jag * (0.45 + 0.35 * Math.sin(a * 5 + ph) * Math.sin(a * 3 + ph2) + 0.2 * (rng() - 0.5) * 2)
  if (inner <= 0) { pos.push(0, 0, 0); col.push(...c0) }
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2
    const w = wob(a)
    if (inner > 0) { pos.push(Math.cos(a) * inner * w, 0, Math.sin(a) * inner * w); col.push(...c0) }
    pos.push(Math.cos(a) * outer * w, 0, Math.sin(a) * outer * w)
    col.push(...c1)
  }
  for (let k = 0; k < n; k++) {
    const m = (k + 1) % n
    if (inner > 0) idx.push(k * 2, k * 2 + 1, m * 2, k * 2 + 1, m * 2 + 1, m * 2)
    else idx.push(0, 1 + k, 1 + m)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 4))
  g.setIndex(idx)
  return g
}

export const decal = (factor: number): MeshBasicMaterial =>
  new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: factor, polygonOffsetUnits: factor, side: 2 })

export class DescentProps {
  private root = new Group()
  private geos: BufferGeometry[] = []
  private mats: MeshBasicMaterial[] = []
  private cracks: Crack[] = []
  private halo: Mesh | null = null
  private rim: Mesh | null = null
  private pit: Mesh | null = null
  private well: Mesh | null = null
  private pebbles: Piece[] = []
  private chunks: Piece[] = []
  private low = sceneQuality() === 'low'
  private shake = 0
  private rumble = 0
  private dust = 0
  private cx = 0
  private cz = 0

  constructor(private sim: Sim, private vfx: Vfx, private trauma: (n: number) => void) {}

  build(scene: Scene): void {
    const rng = mulberry32((this.sim.seed ^ 0x51ed270b) >>> 0)
    this.makeCracks(rng)
    // The pit: a shadow on the grass beyond, a rim of turned earth, the dark well, and a black middle.
    const haloM = decal(-1)
    const rimM = decal(-2)
    const pitM = decal(-3)
    const wellM = decal(-4)
    this.mats.push(haloM, rimM, pitM, wellM)
    const hg = discGeo(rng, 0.16, rgba('#3b2d1e', 0.7), rgba('#3b2d1e', 0), 1.7)
    const rg = discGeo(rng, 0.2, rgba('#4a3724', 1), rgba('#a88c5e', 0), 1.3, 0.92)
    const pg = discGeo(rng, 0.14, rgba('#080503', 1), rgba('#2a1c11', 1))
    const wg = discGeo(rng, 0.1, rgba('#000000', 1), rgba('#0a0605', 1))
    this.geos.push(hg, rg, pg, wg)
    this.halo = new Mesh(hg, haloM)
    this.rim = new Mesh(rg, rimM)
    this.pit = new Mesh(pg, pitM)
    this.well = new Mesh(wg, wellM)
    // Over the cracks (they run under the pit's edge): the transparent ones draw in this order.
    ;[this.halo, this.rim, this.pit, this.well].forEach((m, k) => { m.frustumCulled = false; m.visible = false; m.renderOrder = 10 + k; this.root.add(m) })
    // Pebbles hopping in the tremor, and the chunks the collapse throws up.
    const stone = paint(rock(0.5, 3, 6, 5), '#8a7864')
    this.geos.push(stone)
    const make = (n: number, size: [number, number], list: Piece[]): void => {
      for (let q = 0; q < n; q++) {
        const g = new Group()
        const m = new Mesh(stone, celVC())
        const o = new Mesh(stone, outlineMat())
        o.renderOrder = -1
        m.frustumCulled = o.frustumCulled = false
        g.add(m, o)
        g.scale.setScalar(size[0] + rng() * (size[1] - size[0]))
        g.visible = false
        this.root.add(g)
        list.push({ m: g, x: 0, z: 0, y: 0, vx: 0, vy: 0, vz: 0, spin: (rng() - 0.5) * 12, out: 1.8 + rng() * 4.5, live: false, fell: false })
      }
    }
    make(this.low ? 6 : PEBBLES, [0.16, 0.34], this.pebbles)
    make(this.low ? 6 : CHUNKS, [0.3, 0.62], this.chunks)
    scene.add(this.root)
    if (this.sim.descent) this.place(this.sim.descent.pit)
  }

  private makeCracks(rng: () => number): void {
    // Three coats, each over the last: a halo of pressed ground, the lip of turned earth, the black seam. The bottom one is
    // the widest and the faintest; each is painted soft at its edges.
    const coats = [
      { w: 2.6, mid: rgba('#4a3a26', 0.5), edge: rgba('#4a3a26', 0), f: -1 },
      { w: 1.25, mid: rgba('#7a6038', 1), edge: rgba('#b69a68', 0.15), f: -2 },
      { w: 0.5, mid: rgba('#0b0604', 1), edge: rgba('#1a110a', 0.35), f: -3 }
    ]
    const mats = coats.map(c => decal(c.f))
    this.mats.push(...mats)
    const lay = (a: number, len: number, w: number, seed: number, at: number, dur: number, x0: number, z0: number): Array<[number, number, number]> => {
      const spine: Array<[number, number, number]> = []
      const meshes: Mesh[] = []
      coats.forEach((c, k) => {
        const sp: Array<[number, number, number]> = []
        const g = ribbon(x0, z0, a, len, w * c.w, mulberry32(seed >>> 0), 0, c.mid, c.edge, sp)
        if (k === 0) spine.push(...sp)
        this.geos.push(g)
        const m = new Mesh(g, mats[k]!)
        m.frustumCulled = false
        m.visible = false
        m.geometry.setDrawRange(0, 0)
        m.renderOrder = k
        this.root.add(m)
        meshes.push(m)
      })
      this.cracks.push({ meshes, at, dur })
      return spine
    }
    for (let q = 0; q < SEAMS; q++) {
      // Out of the middle all round (a few of them run along the road, where the eye is), the long ones first.
      const a = (q / SEAMS) * Math.PI * 2 + (rng() - 0.5) * 0.5
      const len = 5.5 + rng() * 5.5 - (q % 3) * 1.2
      const seed = Math.floor(rng() * 1e9)
      const at = DESCENT_CRACK_AT + (q % 4) * 0.28 + rng() * 0.3
      const dur = 1.5 + rng() * 0.9
      const spine = lay(a, len, 0.17, seed, at, dur, 0, 0)
      // Two side cracks branch off each (they open as the main one reaches them).
      for (let b = 0; b < 2; b++) {
        const i = 3 + b * 3 + Math.floor(rng() * 2)
        const p = spine[Math.min(i, spine.length - 1)]!
        const frac = i / STEPS
        lay(p[2] + (b ? 1 : -1) * (0.55 + rng() * 0.5), len * (0.28 + rng() * 0.2), 0.12, Math.floor(rng() * 1e9), at + dur * frac, dur * 0.5, p[0], p[1])
      }
    }
  }

  private place(p: { x: number; z: number }): void {
    this.cx = p.x
    this.cz = p.z
    const y = groundAt(p.x, p.z) + 0.03
    for (const c of this.cracks) for (const m of c.meshes) m.position.set(p.x, y, p.z)
    for (const m of [this.halo, this.rim, this.pit, this.well]) m?.position.set(p.x, y, p.z)
  }

  onEvent(e: SimEvent): void {
    if (e.t !== 'descent') return
    switch (e.id) {
      case 'quake':
        sfx('quake', 0, 0.5)
        this.trauma(0.2)
        break
      case 'crack':
        sfx('hitHeavy', 0, 0.55)
        this.trauma(0.35)
        break
      case 'open': {
        sfx('quake', 0, 1)
        sfx('explode', 0, 0.45)
        this.trauma(0.9)
        this.vfx.ring(e.x, e.z, 0.6, DESCENT_PIT_R * 1.9, '#b9a88a', 0.8)
        this.vfx.ring(e.x, e.z, 0.3, DESCENT_PIT_R * 1.3, '#6f5738', 0.6)
        this.dustBurst(e.x, e.z, this.low ? 12 : 28, 3.2)
        // The chunks of road go up.
        for (const c of this.chunks) {
          const a = Math.random() * Math.PI * 2
          const r = 0.6 + Math.random() * DESCENT_PIT_R * 0.75
          c.x = e.x + Math.cos(a) * r
          c.z = e.z + Math.sin(a) * r
          c.y = 0.1
          c.vx = Math.cos(a) * (0.8 + Math.random() * 1.8)
          c.vz = Math.sin(a) * (0.8 + Math.random() * 1.8)
          c.vy = 4.5 + Math.random() * 4.5
          c.live = true
          c.fell = false
          c.m.visible = true
        }
        break
      }
      case 'fall':
        // One more goes down: a gulp of dust and a thud from below.
        sfx(e.n === 1 ? 'quake' : 'swingHeavy', 0, e.n === 1 ? 0.7 : 0.45)
        this.trauma(0.3)
        this.dustBurst(e.x, e.z, this.low ? 6 : 14, 2)
        break
    }
  }

  private dustBurst(x: number, z: number, n: number, spread: number): void {
    for (let q = 0; q < n; q++) {
      const a = Math.random() * Math.PI * 2
      const r = Math.random() * spread
      this.vfx.particles.emit({
        x: x + Math.cos(a) * r, y: 0.15, z: z + Math.sin(a) * r, vx: Math.cos(a) * (0.6 + Math.random() * 1.6), vy: 0.8 + Math.random() * 1.8, vz: Math.sin(a) * (0.6 + Math.random() * 1.6),
        color: q % 3 ? '#7d6a4c' : '#5e4e38', size: 0.4 + Math.random() * 0.4, sizeEnd: 1.1 + Math.random() * 0.6, life: 1.2 + Math.random() * 0.8, gravity: -0.4, drag: 1.1
      })
    }
  }

  update(dt: number): void {
    const d = this.sim.descent
    if (!d) return
    if (d.pit.x !== this.cx || d.pit.z !== this.cz) this.place(d.pit)
    const t = d.t
    const q = quakeLevel(t)
    // The cracks run out, one after another.
    for (const c of this.cracks) {
      const p = ease((t - c.at) / c.dur)
      const on = p > 0
      for (const m of c.meshes) {
        m.visible = on
        if (on) m.geometry.setDrawRange(0, Math.max(1, Math.floor(p * STEPS)) * PER_STEP)
      }
    }
    // The pit.
    const open = ease((t - DESCENT_OPEN_AT) / 1.5)
    if (this.pit && this.rim && this.well && this.halo) {
      const on = open > 0.001
      this.pit.visible = this.rim.visible = this.well.visible = this.halo.visible = on
      const R = DESCENT_PIT_R * open
      this.halo.scale.setScalar(Math.max(0.01, R))
      this.rim.scale.setScalar(Math.max(0.01, R))
      this.pit.scale.setScalar(Math.max(0.01, R))
      this.well.scale.setScalar(Math.max(0.01, R * 0.62))
    }
    // The tremor: pebbles jump on the road, the dust rises off it, the camera shakes.
    if (t >= DESCENT_QUAKE_AT && t < DESCENT_FALL_AT + 2.4) {
      this.shake -= dt
      if (this.shake <= 0) { this.shake = 0.28; this.trauma(0.1 + q * 0.4) }
      this.rumble -= dt
      if (this.rumble <= 0 && t < DESCENT_OPEN_AT) { this.rumble = 0.85; sfx('quake', 0, 0.18 + q * 0.5) }
      this.dust -= dt
      if (this.dust <= 0 && !this.low) {
        this.dust = 0.09
        const a = Math.random() * Math.PI * 2
        const r = 1 + Math.random() * 7
        this.dustBurst(this.cx + Math.cos(a) * r, this.cz + Math.sin(a) * r, 1, 0.4)
      }
    }
    const R = DESCENT_PIT_R * open
    this.pebbles.forEach((p, k) => {
      if (t < DESCENT_QUAKE_AT + 0.2 || t > DESCENT_OPEN_AT + 0.2) { p.m.visible = false; return }
      if (!p.live) {
        const a = (k / this.pebbles.length) * Math.PI * 2 + k
        p.x = this.cx + Math.cos(a) * (1.6 + p.out)
        p.z = this.cz + Math.sin(a) * (1.6 + p.out)
        p.live = true
      }
      p.m.visible = true
      const hop = Math.abs(Math.sin(t * 17 + k * 2.3)) * 0.16 * q
      p.m.position.set(p.x, groundAt(p.x, p.z) + 0.08 + hop, p.z)
      p.m.rotation.y += p.spin * dt * q
    })
    for (const c of this.chunks) {
      if (!c.live) continue
      c.vy -= 13 * dt
      c.x += c.vx * dt
      c.z += c.vz * dt
      c.y += c.vy * dt
      const gy = groundAt(c.x, c.z)
      const inside = Math.hypot(c.x - this.cx, c.z - this.cz) < R * 0.92
      if (c.y < 0.12 && !inside) {
        // On the road: a bounce or two, and it lies there.
        c.y = 0.12
        c.vy = Math.abs(c.vy) > 1.2 ? -c.vy * 0.35 : 0
        c.vx *= 0.6
        c.vz *= 0.6
      } else if (inside) c.fell = true
      c.m.position.set(c.x, gy + c.y, c.z)
      c.m.rotation.x += c.spin * dt * 0.4
      c.m.rotation.z += c.spin * dt * 0.3
      // What drops into the pit goes under: gone.
      if (c.fell && c.y < -2.4) { c.m.visible = false; c.live = false }
    }
  }

  dispose(): void {
    this.root.parent?.remove(this.root)
    for (const g of this.geos) g.dispose()
    for (const m of this.mats) m.dispose()
    this.geos.length = 0
  }
}
