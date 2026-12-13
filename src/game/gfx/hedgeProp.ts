import { Group, Mesh, type BufferGeometry, type Scene } from 'three'
import { sfx } from '../audio/sfx'
import { sceneQuality } from '../engine/quality'
import { mulberry32 } from '../sim/rng'
import { HEDGE_GROW_S, HEDGE_WITHER_S } from '../sim/shaman'
import type { Sim } from '../sim/world'
import { celVC, outlineMat } from './cel'
import { groundAt } from './ground'
import { ell, merge, paint, rcone, rcyl, xform } from './kit'
import type { Vfx } from './vfx'

/**
 * ─── The thorn hedges of the shaman's room (`sim/shaman.ts`) ─────────────────────────────────────────────────────
 *
 * The moment the shaman leaps out of the grass a hedge of brambles shoots up across each of the room's two ways, rock to rock,
 * and stands until the shaman is down; then it withers back into the ground. The sim shuts and opens the cells (`shut`); this
 * draws each hedge as one mesh and its outline, grown and withered by scale, with a puff of leaves as it comes and goes.
 *
 * Geometry: bramble clumps along the row (a dark leafy body, arched canes out of it, thorns on the canes). Bodies and canes run
 * through each other at angles; nothing lies in a plane with anything else and nothing sits in the ground's plane (the bodies
 * dip well under it), so there is no surface to flicker (`tests/game/hedgeProp.test.ts`).
 */

const LEAF = ['#2f6a34', '#3a7c3c', '#27592e']
const CANE = '#5a3a26'
const THORN = '#d8c8a0'
/** Height of the grown hedge's tallest canes (m): over the hero's head, so it reads as a wall. */
export const HEDGE_H = 1.9

/** One hedge `len` metres long (along X, centred, standing on y = 0). */
export const hedgeGeo = (len: number, seed: number): BufferGeometry => {
  const rng = mulberry32((seed ^ 0x7e0d6e) >>> 0)
  const parts: BufferGeometry[] = []
  const n = Math.max(2, Math.round(len / 0.8))
  for (let q = 0; q < n; q++) {
    const x = -len / 2 + (q + 0.5) * (len / n) + (rng() - 0.5) * 0.12
    const z = (rng() - 0.5) * 0.3
    const r = 0.5 + rng() * 0.16
    const hgt = 0.62 + rng() * 0.28
    // The leafy body: its lower third under the ground.
    parts.push(xform(paint(ell(r, hgt, r * 0.92, 9, 6), LEAF[q % LEAF.length]!), [x, hgt * 0.42, z], [0, rng() * 3, 0]))
    // A second, smaller crown, off to one side and higher.
    parts.push(xform(paint(ell(r * 0.62, hgt * 0.6, r * 0.6, 8, 5), LEAF[(q + 1) % LEAF.length]!), [x + (rng() - 0.5) * 0.5, hgt * 0.95, z + (rng() - 0.5) * 0.4], [0, rng() * 3, 0]))
    // Two canes arching out of it, thorns along each.
    for (let c = 0; c < 2; c++) {
      const a = rng() * Math.PI * 2
      const lean = 0.28 + rng() * 0.3
      const ch = HEDGE_H * (0.72 + rng() * 0.28)
      const rot: [number, number, number] = [Math.sin(a) * lean, 0, -Math.cos(a) * lean]
      parts.push(xform(paint(rcone(0.055, 0.018, ch, 0.008, 6), CANE), [x + Math.cos(a) * 0.12, ch * 0.5, z + Math.sin(a) * 0.12], rot))
      for (let t = 0; t < 3; t++) {
        const k = 0.45 + t * 0.2
        const tx = x + Math.cos(a) * (0.12 + lean * ch * k * 0.5)
        const tz = z + Math.sin(a) * (0.12 + lean * ch * k * 0.5)
        const ta = a + (t % 2 ? 1.3 : -1.3)
        parts.push(xform(paint(rcone(0.03, 0.002, 0.2, 0.002, 5), THORN), [tx + Math.cos(ta) * 0.07, ch * k, tz + Math.sin(ta) * 0.07], [Math.sin(ta) * 1.25, 0, -Math.cos(ta) * 1.25]))
      }
    }
    // A stub of root at its foot.
    parts.push(xform(paint(rcyl(0.07, 0.3, 0.02, 6, 1), CANE), [x + (rng() - 0.5) * 0.3, 0.1, z + 0.2], [0.5, rng() * 3, 0.3]))
  }
  return merge(parts)
}

interface HedgeView {
  g: Group
  /** Grown: 0 in the ground … 1 standing. */
  t: number
  x: number
  z: number
  len: number
  shut: () => boolean
}

const ease = (t: number): number => 1 - (1 - t) * (1 - t) * (1 - t)

export class HedgeProps {
  private root = new Group()
  private views: HedgeView[] = []
  private geos: BufferGeometry[] = []
  private low = sceneQuality() === 'low'

  constructor(private sim: Sim, private vfx: Vfx, private pan: (x: number) => number) {}

  /** Build the level's hedges (nothing where it has no shaman's room). A saved visit's shut hedge stands at once. */
  build(scene: Scene, seed: number): boolean {
    for (const grp of this.sim.groups) {
      const s = grp.shaman
      if (!s) continue
      s.hedges.forEach((q, n) => {
        const geo = hedgeGeo(q.len, seed + n * 31)
        this.geos.push(geo)
        const g = new Group()
        const line = new Mesh(geo, outlineMat())
        line.renderOrder = -1
        g.add(new Mesh(geo, celVC()), line)
        g.position.set(q.x, groundAt(q.x, q.z), q.z)
        const v: HedgeView = { g, t: q.shut ? 1 : 0, x: q.x, z: q.z, len: q.len, shut: () => q.shut }
        this.pose(v)
        this.root.add(g)
        this.views.push(v)
      })
    }
    if (!this.views.length) return false
    scene.add(this.root)
    return true
  }

  private pose(v: HedgeView): void {
    const e = ease(v.t)
    v.g.visible = v.t > 0.001
    v.g.scale.set(0.55 + 0.45 * e, Math.max(0.001, e), 0.55 + 0.45 * e)
  }

  private leaves(v: HedgeView, color: string): void {
    const n = this.low ? 2 : 4
    for (let q = 0; q < n; q++) {
      const x = v.x - v.len / 2 + ((q + 0.5) / n) * v.len
      this.vfx.particles.riseRing(x, 0.15, v.z, color, 0.55, this.low ? 5 : 9)
    }
  }

  update(dt: number): void {
    for (const v of this.views) {
      const want = v.shut() ? 1 : 0
      if (v.t === want) continue
      // The moment it begins to come or go: leaves fly, the brambles creak.
      if (v.t === 0 || v.t === 1) {
        this.leaves(v, want ? '#5fae4a' : '#8a7a4a')
        sfx(want ? 'castWind' : 'summon', this.pan(v.x), 0.5)
      }
      v.t = want ? Math.min(1, v.t + dt / HEDGE_GROW_S) : Math.max(0, v.t - dt / HEDGE_WITHER_S)
      this.pose(v)
    }
  }

  dispose(): void {
    this.root.removeFromParent()
    for (const g of this.geos) g.dispose()
    this.geos.length = 0
    this.views.length = 0
  }
}
