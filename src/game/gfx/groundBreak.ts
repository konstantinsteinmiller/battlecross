import { BufferGeometry, Group, Mesh, MeshBasicMaterial, type Scene } from 'three'
import { sceneQuality } from '../engine/quality'
import { mulberry32 } from '../sim/rng'
import type { SimEvent } from '../sim/types'
import { PER_STEP, STEPS, decal, discGeo, ease, ribbon, rgba } from './descentProps'
import { groundAt } from './ground'
import type { Vfx } from './vfx'

/**
 * Ground that is broken open and closes again (#251, the Bore Mole): the same cracks and the same black pit the descent opens under the
 * party (`descentProps.ts`: a black seam in a lip of turned earth in a halo of pressed ground, soft at every edge, laid on the ground like
 * a decal), but small and quick: cracks run out of the middle, the pit grows, it stays for the time the event gives (three seconds for a
 * dive) and shuts again. A few holes are pooled (a dive has two open at once: where the mole goes in and where it will come up). Also a long
 * crack that runs from one spot to another (the slam's tremor on its way to the hero).
 *
 * Events: `{ t: 'fx', id: 'hole', x, z, r, dur }` and `{ t: 'fx', id: 'crackLine', x, z, x2, z2, dur }`.
 */

const HOLES = 4
const MOUNDS = 14
const SEAMS = 6
/** The pit's life: the opening, and the last stretch it closes in (s). */
const OPEN_S = 0.4
const CLOSE_S = 0.7
/** The longest a seam runs, in pit radii. */
const REACH = 3.1

const COATS = [
  { w: 2.2, mid: rgba('#4a3a26', 0.5), edge: rgba('#4a3a26', 0), f: -1 },
  { w: 1.1, mid: rgba('#7a6038', 1), edge: rgba('#b69a68', 0.15), f: -2 },
  { w: 0.45, mid: rgba('#0b0604', 1), edge: rgba('#1a110a', 0.35), f: -3 }
] as const

interface Seam { meshes: Mesh[]; at: number; dur: number }
interface Hole {
  g: Group
  seams: Seam[]
  halo: Mesh
  rim: Mesh
  pit: Mesh
  well: Mesh
  mats: MeshBasicMaterial[]
  geos: BufferGeometry[]
  t: number
  dur: number
  r: number
  live: boolean
  dust: number
}
/** A small swelling of the earth where the mole passes under it: a soft dark patch with a lighter rim of turned soil, growing and sinking. */
interface Mound { g: Group; mats: MeshBasicMaterial[]; geos: BufferGeometry[]; t: number; dur: number; r: number; live: boolean }
interface Line { g: Group; meshes: Mesh[]; geos: BufferGeometry[]; mats: MeshBasicMaterial[]; t: number; dur: number; hold: number }

export class GroundBreaks {
  private root = new Group()
  private holes: Hole[] = []
  private lines: Line[] = []
  private mounds: Mound[] = []
  private nextMound = 0
  private low = sceneQuality() === 'low'
  private next = 0

  constructor(private vfx: Vfx, private seed: number) {}

  build(scene: Scene): void {
    const rng = mulberry32((this.seed ^ 0x6b0e51) >>> 0)
    for (let q = 0; q < HOLES; q++) this.holes.push(this.makeHole(rng))
    for (let q = 0; q < MOUNDS; q++) this.mounds.push(this.makeMound(rng))
    scene.add(this.root)
  }

  private makeHole(rng: () => number): Hole {
    const g = new Group()
    g.visible = false
    const mats: MeshBasicMaterial[] = []
    const geos: BufferGeometry[] = []
    const mat = (f: number): MeshBasicMaterial => { const m = decal(f); mats.push(m); return m }
    const seams: Seam[] = []
    const coatMats = COATS.map(c => mat(c.f))
    const n = this.low ? 4 : SEAMS
    for (let q = 0; q < n; q++) {
      const a = (q / n) * Math.PI * 2 + (rng() - 0.5) * 0.6
      const len = REACH * (0.55 + rng() * 0.45)
      const seed = Math.floor(rng() * 1e9)
      const meshes: Mesh[] = []
      COATS.forEach((c, k) => {
        const geo = ribbon(0, 0, a, len, 0.11 * c.w, mulberry32(seed >>> 0), 0, c.mid, c.edge, undefined, 0.7)
        geos.push(geo)
        const m = new Mesh(geo, coatMats[k]!)
        m.frustumCulled = false
        m.renderOrder = k
        m.geometry.setDrawRange(0, 0)
        g.add(m)
        meshes.push(m)
      })
      seams.push({ meshes, at: q * 0.04, dur: 0.35 + rng() * 0.25 })
    }
    const mk = (geo: BufferGeometry, f: number, order: number): Mesh => {
      geos.push(geo)
      const m = new Mesh(geo, mat(f))
      m.frustumCulled = false
      m.renderOrder = order
      g.add(m)
      return m
    }
    const halo = mk(discGeo(rng, 0.16, rgba('#3b2d1e', 0.7), rgba('#3b2d1e', 0), 1.7), -1, 10)
    const rim = mk(discGeo(rng, 0.2, rgba('#4a3724', 1), rgba('#a88c5e', 0), 1.3, 0.92), -2, 11)
    const pit = mk(discGeo(rng, 0.14, rgba('#080503', 1), rgba('#2a1c11', 1)), -3, 12)
    const well = mk(discGeo(rng, 0.1, rgba('#000000', 1), rgba('#0a0605', 1)), -4, 13)
    this.root.add(g)
    return { g, seams, halo, rim, pit, well, mats, geos, t: 0, dur: 0, r: 1, live: false, dust: 0 }
  }

  private makeMound(rng: () => number): Mound {
    const g = new Group()
    g.visible = false
    const mats: MeshBasicMaterial[] = []
    const geos: BufferGeometry[] = []
    const mk = (geo: BufferGeometry, f: number, order: number): void => {
      const m = decal(f)
      mats.push(m)
      geos.push(geo)
      const mesh = new Mesh(geo, m)
      mesh.frustumCulled = false
      mesh.renderOrder = order
      g.add(mesh)
    }
    mk(discGeo(rng, 0.22, rgba('#4a3a26', 0.55), rgba('#4a3a26', 0), 1.5), -1, 8)
    mk(discGeo(rng, 0.25, rgba('#8c7048', 0.8), rgba('#b69a68', 0), 1.1, 0.35), -2, 9)
    mk(discGeo(rng, 0.2, rgba('#3a2c1c', 0.9), rgba('#5a4630', 0.5), 0.55), -3, 10)
    this.root.add(g)
    return { g, mats, geos, t: 0, dur: 1, r: 1, live: false }
  }

  onEvent(e: SimEvent): void {
    if (e.t !== 'fx') return
    if (e.id === 'mound') this.mound(e.x, e.z, e.r ?? 0.8, e.dur ?? 1)
    else if (e.id === 'hole') this.open(e.x, e.z, e.r ?? 1.8, e.dur ?? 3)
    else if (e.id === 'crackLine' && e.x2 !== undefined && e.z2 !== undefined) this.line(e.x, e.z, e.x2, e.z2, e.dur ?? 1)
  }

  /** The earth swells at (x, z) for `dur` seconds: a small pile of turned soil that sinks back. */
  mound(x: number, z: number, r: number, dur: number): void {
    const m = this.mounds.find(v => !v.live) ?? this.mounds[this.nextMound++ % MOUNDS]!
    m.live = true
    m.t = 0
    m.dur = dur
    m.r = r
    m.g.visible = true
    m.g.position.set(x, groundAt(x, z) + 0.035, z)
    m.g.rotation.y = Math.random() * Math.PI * 2
    for (const mt of m.mats) mt.opacity = 1
    if (!this.low) {
      this.vfx.particles.emit({ x, y: 0.12, z, vx: (Math.random() - 0.5) * 0.6, vy: 0.7 + Math.random() * 0.5, vz: (Math.random() - 0.5) * 0.6, color: '#8a7860', size: 0.16, sizeEnd: 0.4, life: 0.7, gravity: -0.2, drag: 1 })
    }
  }

  /** A hole breaks open at (x, z), `r` wide, and is shut again after `dur` seconds. */
  open(x: number, z: number, r: number, dur: number): void {
    // The oldest goes when all are open.
    let h = this.holes.find(v => !v.live)
    if (!h) { h = this.holes[this.next++ % HOLES]!; }
    h.live = true
    h.t = 0
    h.dur = dur
    h.r = r
    h.dust = 0
    h.g.visible = true
    h.g.position.set(x, groundAt(x, z) + 0.03, z)
    h.g.rotation.y = Math.random() * Math.PI * 2
    for (const m of h.mats) m.opacity = 1
    this.vfx.ring(x, z, 0.3, r * 2.4, '#b9a88a', 0.55)
    this.vfx.ring(x, z, 0.2, r * 1.5, '#6f5738', 0.45)
    const n = this.low ? 6 : 16
    for (let q = 0; q < n; q++) {
      const a = Math.random() * Math.PI * 2
      const d = Math.random() * r
      this.vfx.particles.emit({
        x: x + Math.cos(a) * d, y: 0.15, z: z + Math.sin(a) * d, vx: Math.cos(a) * (0.6 + Math.random() * 1.6), vy: 0.9 + Math.random() * 1.8, vz: Math.sin(a) * (0.6 + Math.random() * 1.6),
        color: q % 3 ? '#7d6a4c' : '#5e4e38', size: 0.35 + Math.random() * 0.35, sizeEnd: 0.9 + Math.random() * 0.5, life: 1 + Math.random() * 0.6, gravity: -0.4, drag: 1.1
      })
    }
  }

  /** A crack runs across the ground from (x0, z0) to (x1, z1) in `dur` seconds and stays a moment. */
  line(x0: number, z0: number, x1: number, z1: number, dur: number): void {
    const len = Math.hypot(x1 - x0, z1 - z0)
    if (len < 0.5) return
    const a = Math.atan2(z1 - z0, x1 - x0)
    const g = new Group()
    const meshes: Mesh[] = []
    const geos: BufferGeometry[] = []
    const mats: MeshBasicMaterial[] = []
    const seed = Math.floor(Math.random() * 1e9)
    for (const [k, c] of COATS.entries()) {
      const geo = ribbon(0, 0, a, len, 0.5 * c.w, mulberry32(seed >>> 0), 0, c.mid, c.edge, undefined, 0.22)
      const m = decal(c.f)
      geos.push(geo)
      mats.push(m)
      const mesh = new Mesh(geo, m)
      mesh.frustumCulled = false
      mesh.renderOrder = k
      mesh.geometry.setDrawRange(0, 0)
      g.add(mesh)
      meshes.push(mesh)
    }
    g.position.set(x0, groundAt(x0, z0) + 0.03, z0)
    this.root.add(g)
    this.lines.push({ g, meshes, geos, mats, t: 0, dur, hold: dur + 0.8 })
  }

  update(dt: number): void {
    for (const h of this.holes) {
      if (!h.live) continue
      h.t += dt
      if (h.t >= h.dur) { h.live = false; h.g.visible = false; continue }
      const open = ease(h.t / OPEN_S)
      const fade = h.t > h.dur - CLOSE_S ? Math.max(0, (h.dur - h.t) / CLOSE_S) : 1
      for (const s of h.seams) {
        const p = ease((h.t - s.at) / s.dur)
        for (const m of s.meshes) {
          m.visible = p > 0
          if (p > 0) m.geometry.setDrawRange(0, Math.max(1, Math.floor(p * STEPS)) * PER_STEP)
        }
      }
      const R = h.r * open * (0.78 + 0.22 * fade)
      h.halo.scale.setScalar(Math.max(0.01, R))
      h.rim.scale.setScalar(Math.max(0.01, R))
      h.pit.scale.setScalar(Math.max(0.01, R))
      h.well.scale.setScalar(Math.max(0.01, R * 0.62))
      // The seams scale with the hole (the group's scale would grow the pit's own radius too).
      for (const s of h.seams) for (const m of s.meshes) m.scale.setScalar(h.r)
      for (const m of h.mats) m.opacity = fade
      // A little dust curls up out of an open hole.
      h.dust -= dt
      if (h.dust <= 0 && !this.low && fade > 0.5) {
        h.dust = 0.16
        const a = Math.random() * Math.PI * 2
        const d = Math.random() * h.r * 0.8
        this.vfx.particles.emit({ x: h.g.position.x + Math.cos(a) * d, y: 0.1, z: h.g.position.z + Math.sin(a) * d, vx: 0, vy: 0.7, vz: 0, color: '#8a7860', size: 0.22, sizeEnd: 0.6, life: 0.9, gravity: -0.3, drag: 1 })
      }
    }
    for (const m of this.mounds) {
      if (!m.live) continue
      m.t += dt
      if (m.t >= m.dur) { m.live = false; m.g.visible = false; continue }
      const k = m.t / m.dur
      // Up quickly, a moment at its height, then sinking back and fading.
      const swell = ease(Math.min(1, k / 0.25))
      const fade = k > 0.55 ? 1 - (k - 0.55) / 0.45 : 1
      m.g.scale.setScalar(Math.max(0.01, m.r * (0.4 + 0.6 * swell)))
      for (const mt of m.mats) mt.opacity = fade
    }
    for (let q = this.lines.length - 1; q >= 0; q--) {
      const l = this.lines[q]!
      l.t += dt
      const p = ease(l.t / l.dur)
      const fade = l.t > l.hold - 0.5 ? Math.max(0, (l.hold - l.t) / 0.5) : 1
      for (const m of l.meshes) m.geometry.setDrawRange(0, Math.max(1, Math.floor(p * STEPS)) * PER_STEP)
      for (const m of l.mats) m.opacity = fade
      if (l.t >= l.hold) {
        this.root.remove(l.g)
        for (const g of l.geos) g.dispose()
        for (const m of l.mats) m.dispose()
        this.lines.splice(q, 1)
      }
    }
  }

  dispose(): void {
    this.root.parent?.remove(this.root)
    for (const h of this.holes) { for (const g of h.geos) g.dispose(); for (const m of h.mats) m.dispose() }
    for (const l of this.lines) { for (const g of l.geos) g.dispose(); for (const m of l.mats) m.dispose() }
    for (const m of this.mounds) { for (const g of m.geos) g.dispose(); for (const mt of m.mats) mt.dispose() }
    this.holes.length = 0
    this.lines.length = 0
    this.mounds.length = 0
  }
}
