import { Group, Mesh, type MeshBasicMaterial, type BufferGeometry, type Scene } from 'three'
import { sfx } from '../audio/sfx'
import { sceneQuality } from '../engine/quality'
import type { SimEvent } from '../sim/types'
import type { Sim } from '../sim/world'
import { boulderAt, GALLERY_LIFT, LANE_OFFSETS, TRAP_CRACK_S } from '../sim/tricks'
import { celVC, glowVC, outlineMat } from './cel'
import { groundAt } from './ground'
import { merge, paint, rbox, rcyl, sph, xform } from './kit'
import { decal, discGeo, ease, rgba, ribbon } from './descentProps'
import { mulberry32 } from '../sim/rng'
import type { Vfx } from './vfx'

/**
 * The Hollows' section tricks, drawn (roadmap #EXT-2, `sim/tricks.ts`): the cook's iron stew pot on its three legs (a green glow
 * and steam while the cook lives, cold and dark once he is down), the lever post at the boulder lane's edge, and the three boulders
 * as they roll. Nothing is allocated per frame.
 */

const P = (g: BufferGeometry, hex: string, p?: [number, number, number], r?: [number, number, number], s?: number | [number, number, number]): BufferGeometry =>
  xform(paint(g, hex), p, r, s ?? 1)

const IRON = '#3e3a3a'
const OAK = '#7a5434'
const OAK2 = '#5d3e24'
const ROCK = '#8a847c'

const potGeo = (): BufferGeometry => merge([
  P(sph(0.62, 12, 9), IRON, [0, 0.82, 0], [0, 0, 0], [1, 0.8, 1]),
  P(rcyl(0.66, 0.12, 0.05, 12, 1), '#5b5656', [0, 1.24, 0]),
  ...[0, 1, 2].map(i => P(rcyl(0.07, 0.5, 0.02, 6, 1), OAK2, [Math.cos(i * 2.094) * 0.5, 0.25, Math.sin(i * 2.094) * 0.5])),
  P(rcyl(0.04, 1.1, 0.01, 6, 1), OAK, [0.5, 1.3, 0.2], [0, 0, 0.5])
])
/** The brew: a green disc a hand's breadth below the rim, lit. */
const brewGeo = (): BufferGeometry => P(rcyl(0.5, 0.05, 0.02, 12, 1), '#7dff8a', [0, 1.18, 0])
/** The slingers' scaffold: four posts, a plank deck and a rail, standing GALLERY_LIFT high. */
const scaffoldGeo = (): BufferGeometry => merge([
  ...[-1, 1].flatMap(sx => [-1, 1].map(sz => P(rcyl(0.11, GALLERY_LIFT - 0.3, 0.03, 8, 1), OAK2, [sx * 1.05, (GALLERY_LIFT - 0.3) / 2, sz * 0.75]))),
  P(rbox(2.5, 0.18, 1.95, 0.25, 8, 4), OAK, [0, GALLERY_LIFT - 0.09 - 0.1, 0]),
  P(rbox(2.4, 0.5, 0.1, 0.3, 6, 3), OAK2, [0, GALLERY_LIFT + 0.3, 0.9]),
  P(rbox(0.1, 0.5, 1.8, 0.3, 3, 6), OAK2, [-1.15, GALLERY_LIFT + 0.3, 0]),
  P(rbox(0.1, 0.5, 1.8, 0.3, 3, 6), OAK2, [1.15, GALLERY_LIFT + 0.3, 0]),
  P(rbox(0.12, 1.5, 0.1, 0.3, 3, 3), IRON, [0.0, 0.8, -0.9], [0.6, 0, 0])
])
/**
 * The false floor, broken: six to eight clods of its crust lying in the sunken pit and tipped on its lip, each sunk a little into the
 * earth and tilted toward the middle (where the floor dropped), in the ground's own browns (it was the ground until it gave). Built
 * round (0, 0), the trap's middle, `r` its radius.
 */
export const trapShardsGeo = (r: number, seed: number, n = 7): BufferGeometry => {
  const rng = mulberry32(seed >>> 0)
  const parts: BufferGeometry[] = []
  for (let q = 0; q < n; q++) {
    const a = (q / n) * Math.PI * 2 + (rng() - 0.5) * 0.7
    // Most lie down in the pit; every other one hangs on the lip, half over the edge.
    const d = r * (q % 2 ? 0.74 + rng() * 0.12 : 0.3 + rng() * 0.3)
    const w = 0.45 + rng() * 0.4
    const l = 0.3 + rng() * 0.35
    const h = 0.07 + rng() * 0.05
    const tip = (q % 2 ? 0.35 : 0.15) + rng() * 0.25
    parts.push(P(rbox(w, h, l, 0.25, 3, 3), q % 3 ? '#6b563f' : '#544230', [Math.cos(a) * d, h * 0.2 - 0.03, Math.sin(a) * d], [0, -a + (rng() - 0.5) * 0.6, tip]))
  }
  return merge(parts)
}

/** The sunken pit a false floor leaves (built round its middle): the layers, from the outside in (`halo`, the cracks' `seams`, the pit's
 *  own `inner` discs). */
interface Pit { g: Group; mats: MeshBasicMaterial[]; halo: MeshBasicMaterial; inner: MeshBasicMaterial[]; seams: Mesh[]; shards: Group; t: number }

const leverGeo = (): BufferGeometry => merge([
  P(rbox(0.5, 0.3, 0.5, 0.2, 4, 4), ROCK, [0, 0.15, 0]),
  P(rcyl(0.1, 1.3, 0.03, 8, 1), OAK2, [0, 0.9, 0]),
  P(rcyl(0.07, 0.8, 0.02, 6, 1), OAK, [0.2, 1.55, 0], [0, 0, 1.05]),
  P(sph(0.12, 8, 6), '#c9483a', [0.55, 1.78, 0])
])

export class HollowsTricks {
  private root = new Group()
  private geos: BufferGeometry[] = []
  private low = sceneQuality() === 'low'
  private pots: Array<{ g: Group; brew: Mesh }> = []
  private scaffolds: Group[] = []
  private posts: Group[] = []
  private pits: Pit[] = []
  private mats: MeshBasicMaterial[] = []
  private levers: Group[] = []
  private boulders: Mesh[][] = []
  private ringT = 0
  private pulse = 0
  private at: [number, number] = [0, 0]

  constructor(private sim: Sim, private vfx: Vfx, private trauma: (n: number) => void) {}

  private mesh(geo: BufferGeometry, glow = false): Mesh {
    this.geos.push(geo)
    const m = new Mesh(geo, glow ? glowVC() : celVC())
    m.frustumCulled = false
    return m
  }

  build(scene: Scene): void {
    const tr = this.sim.tricks
    if (!tr) return
    const pg = potGeo()
    this.geos.push(pg)
    for (const p of tr.pots) {
      const g = new Group()
      const body = new Mesh(pg, celVC())
      const line = new Mesh(pg, outlineMat())
      line.renderOrder = -1
      body.frustumCulled = line.frustumCulled = false
      const brew = this.mesh(brewGeo(), true)
      g.add(body, line, brew)
      g.position.set(p.x, groundAt(p.x, p.z), p.z)
      this.root.add(g)
      this.pots.push({ g, brew })
    }
    const lg = leverGeo()
    this.geos.push(lg)
    const bg = sph(0.8, 12, 9)
    paint(bg, ROCK)
    this.geos.push(bg)
    for (const ln of tr.lanes) {
      const g = new Group()
      const body = new Mesh(lg, celVC())
      const line = new Mesh(lg, outlineMat())
      line.renderOrder = -1
      body.frustumCulled = line.frustumCulled = false
      g.add(body, line)
      g.position.set(ln.lx, groundAt(ln.lx, ln.lz), ln.lz)
      this.root.add(g)
      this.levers.push(g)
      const row: Mesh[] = []
      for (let k = 0; k < LANE_OFFSETS.length; k++) {
        const m = new Mesh(bg, celVC())
        m.visible = false
        m.frustumCulled = false
        this.root.add(m)
        row.push(m)
      }
      this.boulders.push(row)
    }
    const sg = scaffoldGeo()
    this.geos.push(sg)
    for (const gl of tr.galleries) {
      const g = new Group()
      const body = new Mesh(sg, celVC())
      const line = new Mesh(sg, outlineMat())
      line.renderOrder = -1
      body.frustumCulled = line.frustumCulled = false
      g.add(body, line)
      g.position.set(gl.x, groundAt(gl.x, gl.z), gl.z)
      this.root.add(g)
      this.scaffolds.push(g)
      // The rope post.
      const pg = new Group()
      const pb = new Mesh(lg, celVC())
      const pl = new Mesh(lg, outlineMat())
      pl.renderOrder = -1
      pb.frustumCulled = pl.frustumCulled = false
      pg.add(pb, pl)
      pg.position.set(gl.px, groundAt(gl.px, gl.pz), gl.pz)
      this.root.add(pg)
      this.posts.push(pg)
    }
    // The false floor: nothing to see until the hero is on it (owner, 2026-12-12: the painted slab gave it away and stood out of the
    // picture). Then its cracks run out under his feet while it gives (`stepCrack`), and the pit is left (`stepPit`).
    for (const tp of tr.traps) {
      const pit = this.makePit(tp.x, tp.z, tp.r, this.pits.length)
      // Already given way when the place is built (a resumed visit): the pit as it lies, no fall.
      if (tp.state === 'gone') pit.t = 10
      this.pits.push(pit)
    }
    scene.add(this.root)
  }

  /**
   * What the false floor leaves (instead of a flat black disc): the slab dropped into a shallow pit of loose dark earth. A halo of
   * stirred ground, a lip of turned soil, the slope going dark toward the middle (never a bottomless black: the earth and the rubble
   * still read), cracks run out into the floor round it, and the slab's broken pieces lie in it and on its edge. Laid on the ground as
   * decals (no depth write, pulled toward the camera; the ground itself cannot be cut), the pieces as small solid stones.
   */
  private makePit(x: number, z: number, r: number, q: number): Pit {
    const rng = mulberry32((0x7a11 + q * 977) >>> 0)
    const g = new Group()
    g.visible = false
    g.position.set(x, groundAt(x, z) + 0.03, z)
    const mats: MeshBasicMaterial[] = []
    const lay = (geo: BufferGeometry, f: number, order: number): Mesh => {
      this.geos.push(geo)
      const mat = decal(f)
      mat.opacity = 0
      mats.push(mat)
      this.mats.push(mat)
      const m = new Mesh(geo, mat)
      m.frustumCulled = false
      m.renderOrder = order
      g.add(m)
      return m
    }
    lay(discGeo(rng, 0.16, rgba('#3b2d1e', 0.6), rgba('#3b2d1e', 0), r * 1.45), -1, 10)
    const halo = mats[0]!
    const seams: Mesh[] = []
    const n = this.low ? 4 : 7
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + (rng() - 0.5) * 0.6
      const len = r * (0.45 + rng() * 0.6)
      const sx = Math.cos(a) * r * 0.82
      const sz = Math.sin(a) * r * 0.82
      const seed = Math.floor(rng() * 1e9)
      const wide = lay(ribbon(sx, sz, a, len, 0.12, mulberry32(seed >>> 0), 0, rgba('#5e4830', 0.85), rgba('#8c7048', 0), undefined, 0.7), -2, 11)
      const deep = lay(ribbon(sx, sz, a, len, 0.05, mulberry32(seed >>> 0), 0, rgba('#120c07', 1), rgba('#1a110a', 0.3), undefined, 0.7), -3, 12)
      seams.push(wide, deep)
    }
    // And the cracks across the false floor itself, from its middle out to the lip: what shows first, under his feet (the pit's own
    // discs lie over them once it has dropped).
    const ni = this.low ? 3 : 5
    for (let k = 0; k < ni; k++) {
      const a = (k / ni) * Math.PI * 2 + (rng() - 0.5) * 0.8
      const from = r * (0.06 + rng() * 0.1)
      const seed = Math.floor(rng() * 1e9)
      const len = r * (0.62 + rng() * 0.2)
      const wide = lay(ribbon(Math.cos(a) * from, Math.sin(a) * from, a, len, 0.11, mulberry32(seed >>> 0), 0, rgba('#5e4830', 0.85), rgba('#8c7048', 0), undefined, 0.7), -2, 11)
      const deep = lay(ribbon(Math.cos(a) * from, Math.sin(a) * from, a, len, 0.05, mulberry32(seed >>> 0), 0, rgba('#120c07', 1), rgba('#1a110a', 0.5), undefined, 0.7), -3, 12)
      seams.push(wide, deep)
    }
    const at = mats.length
    lay(discGeo(rng, 0.2, rgba('#56402a', 1), rgba('#a2865a', 0), r * 1.1, r * 0.82), -2, 13)
    lay(discGeo(rng, 0.14, rgba('#1d150d', 1), rgba('#4b3824', 1), r * 0.88), -3, 14)
    lay(discGeo(rng, 0.12, rgba('#0d0906', 1), rgba('#1d150d', 0), r * 0.5), -4, 15)
    const inner = mats.slice(at)
    const sg = trapShardsGeo(r, 0x5a1b + q * 131, this.low ? 5 : 7)
    this.geos.push(sg)
    const shards = new Group()
    const body = new Mesh(sg, celVC())
    const line = new Mesh(sg, outlineMat())
    line.renderOrder = -1
    body.frustumCulled = line.frustumCulled = false
    shards.add(body, line)
    g.add(shards)
    this.root.add(g)
    return { g, mats, halo, inner, seams, shards, t: -1 }
  }

  onEvent(e: SimEvent): void {
    if (e.t !== 'trick') return
    switch (e.id) {
      case 'pot': {
        const n = this.low ? 1 : 3
        for (let q = 0; q < n; q++) {
          this.vfx.particles.emit({
            x: e.x + (Math.random() - 0.5) * 0.4, y: 1.4, z: e.z + (Math.random() - 0.5) * 0.4, vx: (Math.random() - 0.5) * 0.3, vy: 0.9 + Math.random() * 0.5, vz: (Math.random() - 0.5) * 0.3,
            color: '#a8f0b0', size: 0.28, sizeEnd: 0.6, life: 1.4, gravity: -0.2, drag: 0.5
          })
        }
        break
      }
      case 'potOut':
        sfx('hitHeavy', 0, 0.5)
        this.vfx.ring(e.x, e.z, 0.3, 2.4, '#7dff8a', 0.5)
        break
      case 'lever':
        sfx('chest', 0, 0.9)
        sfx('quake', 0, 0.6)
        this.trauma(0.3)
        this.vfx.ring(e.x, e.z, 0.3, 1.8, '#ffd24a', 0.4)
        break
      case 'galleryDown':
        sfx('quake', 0, 0.9)
        sfx('hitHeavy', 0, 0.8)
        this.trauma(0.5)
        this.vfx.ring(e.x, e.z, 0.4, 3.4, '#e8d9b0', 0.5)
        for (let q = 0; q < (this.low ? 6 : 16); q++) {
          const a = Math.random() * Math.PI * 2
          this.vfx.particles.emit({ x: e.x + Math.cos(a) * 1, y: 0.4 + Math.random() * 1.5, z: e.z + Math.sin(a) * 1, vx: Math.cos(a) * 2, vy: 1 + Math.random() * 2, vz: Math.sin(a) * 2, color: q % 2 ? '#b3a48c' : '#7a5434', size: 0.3, sizeEnd: 0.06, life: 0.9, gravity: 4, drag: 0.8 })
        }
        break
      case 'galleryLand':
        sfx('hitHeavy', 0, 0.6)
        this.vfx.ring(e.x, e.z, 0.3, 2.2, '#e8d9b0', 0.4)
        break
      case 'trapCrack':
        sfx('quake', 0, 0.6)
        this.trauma(0.2)
        break
      case 'trapFall':
        sfx('hitHeavy', 0, 0.8)
        this.trauma(0.45)
        this.vfx.ring(e.x, e.z, 0.4, 3, '#8a6a4a', 0.5)
        for (let q = 0; q < (this.low ? 6 : 14); q++) {
          const a = Math.random() * Math.PI * 2
          this.vfx.particles.emit({ x: e.x + Math.cos(a) * 1.2, y: 0.2, z: e.z + Math.sin(a) * 1.2, vx: Math.cos(a) * 1.5, vy: 2.5 + Math.random() * 2, vz: Math.sin(a) * 1.5, color: '#8a6a4a', size: 0.25, sizeEnd: 0.05, life: 0.8, gravity: 8, drag: 0.6 })
        }
        break
      case 'boulderHit':
        sfx('hitHeavy', 0, 0.7)
        this.trauma(0.25)
        this.vfx.ring(e.x, e.z, 0.3, 2, '#e8d9b0', 0.4)
        break
    }
  }

  update(dt: number): void {
    const tr = this.sim.tricks
    if (!tr) return
    this.pulse += dt
    tr.pots.forEach((p, q) => {
      const v = this.pots[q]
      if (v) v.brew.visible = p.lit
    })
    tr.galleries.forEach((gl, q) => {
      const sc = this.scaffolds[q]
      const po = this.posts[q]
      if (sc) {
        // The scaffold comes down with its rope: it tilts and drops to the ground, and stays a wreck.
        const k = gl.state === 'down' ? Math.min(1, gl.t / 0.6) : 0
        sc.rotation.z = -0.5 * k * k
        sc.position.y = groundAt(gl.x, gl.z) - GALLERY_LIFT * 0.75 * k * k
      }
      if (po) po.rotation.z = gl.state === 'up' ? 0 : -0.5
      if (gl.state === 'up' && this.ringT <= 0 && po) this.vfx.ring(gl.px, gl.pz, 0.25, 1.7, '#ffd24a', 0.8, 0.07)
    })
    tr.traps.forEach((tp, q) => {
      const pit = this.pits[q]
      if (!pit) return
      // At rest it is the floor like any other. Stepped on, cracks run out from under his feet and the ground sags; then it drops, and
      // the pit it leaves comes up in its place.
      if (tp.state === 'armed') { pit.g.visible = false; return }
      if (tp.state === 'cracking') this.stepCrack(pit, Math.min(1, tp.t / TRAP_CRACK_S))
      else {
        pit.t = pit.t < 0 ? 0 : pit.t + dt
        this.stepPit(pit)
      }
      if (tp.state === 'cracking' && !this.low && Math.random() < dt * 16) {
        const a = Math.random() * Math.PI * 2
        const d = Math.sqrt(Math.random()) * tp.r
        this.vfx.particles.emit({ x: tp.x + Math.cos(a) * d, y: 0.1, z: tp.z + Math.sin(a) * d, vx: 0, vy: 0.8 + Math.random() * 0.8, vz: 0, color: Math.random() < 0.5 ? '#8a7256' : '#b3a48c', size: 0.2, sizeEnd: 0.05, life: 0.5, gravity: 2 })
      }
    })
    this.ringT -= dt
    tr.lanes.forEach((ln, q) => {
      // The lever's handle: down once pulled.
      const g = this.levers[q]
      if (g) g.rotation.z = ln.state === 'ready' ? 0 : -0.5
      // A ring where the hero can act, so the lever is found.
      if (ln.state === 'ready' && this.ringT <= 0) { this.ringT = 1.6; this.vfx.ring(ln.lx, ln.lz, 0.25, 1.7, '#ffd24a', 0.8, 0.07) }
      const row = this.boulders[q]
      if (!row) return
      for (let k = 0; k < row.length; k++) {
        const m = row[k]!
        const on = ln.state === 'roll' && boulderAt(ln, k, ln.t, this.at)
        m.visible = on
        if (!on) continue
        m.position.set(this.at[0], groundAt(this.at[0], this.at[1]) + 0.8, this.at[1])
        m.rotation.x += dt * 7
        if (!this.low && Math.random() < dt * 14) {
          this.vfx.particles.emit({ x: this.at[0], y: 0.3, z: this.at[1], vx: (Math.random() - 0.5) * 2, vy: 0.8 + Math.random(), vz: (Math.random() - 0.5) * 2, color: '#b3a48c', size: 0.3, sizeEnd: 0.06, life: 0.6, gravity: 2.5, drag: 1.1 })
        }
      }
    })
  }

  /** The floor gives under him (`k` 0…1 of its warning): the cracks run out from the middle, the ground round them darkens and sags. */
  private stepCrack(p: Pit, k: number): void {
    p.g.visible = true
    p.shards.visible = false
    for (const m of p.mats) m.opacity = 1
    p.halo.opacity = 0.55 * k
    for (const m of p.inner) m.opacity = 0.32 * k * k
    const run = ease(k * 1.15)
    for (const s of p.seams) {
      const n = s.geometry.index?.count ?? 0
      s.geometry.setDrawRange(0, Math.floor((n * run) / 3) * 3)
    }
  }

  /** The floor drops: the pit comes up (0.4 s) from whatever the cracking had shown of it, and the pieces drop into it. */
  private stepPit(p: Pit): void {
    const k = ease(p.t / 0.4)
    p.g.visible = true
    for (const m of p.mats) m.opacity = m === p.halo || p.inner.includes(m) ? Math.max(m.opacity, k) : 1
    for (const s of p.seams) s.geometry.setDrawRange(0, Infinity)
    const drop = ease(p.t / 0.35)
    p.shards.position.y = 0.35 * (1 - drop)
    p.shards.visible = p.t > 0.05
  }

  dispose(): void {
    this.root.parent?.remove(this.root)
    for (const g of this.geos) g.dispose()
    for (const m of this.mats) m.dispose()
    this.geos.length = 0
    this.mats.length = 0
  }
}

/** The pot and the lever as the poke-through audit reads them. */
export const hollowsTrickParts = (): Record<'pot' | 'lever' | 'scaffold' | 'trapShards', { lit: BufferGeometry[]; glow: BufferGeometry[] }> =>
  ({ pot: { lit: [potGeo()], glow: [brewGeo()] }, lever: { lit: [leverGeo()], glow: [] }, scaffold: { lit: [scaffoldGeo()], glow: [] }, trapShards: { lit: [trapShardsGeo(2.1, 0x5a1b)], glow: [] } })
