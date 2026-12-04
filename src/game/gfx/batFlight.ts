import { ExtrudeGeometry, Group, Mesh, Shape, type BufferGeometry } from 'three'
import { sfx } from '../audio/sfx'
import { celVC, outlineMat } from './cel'
import { groundAt } from './ground'
import { merge, paint, rbox, sph, stripUv, xform } from './kit'

/**
 * ─── A flight of bats ────────────────────────────────────────────────────────
 *
 * The Undercroft's bats (`undercroftProps.ts`) and the Hollows' cart run (`rideProps.ts`) share them: a few bats kept out of sight
 * until a flight is called, then they burst out behind the hero, sweep low across the picture past him and away ahead, wings beating,
 * with a screech and a flutter. Nothing is allocated per frame.
 */

const P = (g: BufferGeometry, hex: string, p?: [number, number, number], r?: [number, number, number], s?: number | [number, number, number]): BufferGeometry =>
  xform(paint(g, hex), p, r, s ?? 1)

/** A bat's wing: a scalloped membrane on bony fingers, flat in the x–z plane, root at the origin, tip out along +x. */
const wingGeo = (): BufferGeometry => {
  const s = new Shape()
  s.moveTo(0, 0.05)
  s.lineTo(0.2, 0.16)
  s.lineTo(0.5, 0.14)
  s.lineTo(0.72, 0.06)
  s.lineTo(0.62, -0.02)
  s.lineTo(0.55, -0.16)
  s.lineTo(0.42, -0.04)
  s.lineTo(0.32, -0.2)
  s.lineTo(0.2, -0.05)
  s.lineTo(0.08, -0.14)
  s.lineTo(0, -0.1)
  s.closePath()
  const g = new ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false, curveSegments: 2 })
  g.translate(0, 0, -0.01)
  g.rotateX(Math.PI / 2)
  g.computeVertexNormals()
  g.setIndex(Array.from({ length: g.attributes.position!.count }, (_, i) => i))
  return paint(stripUv(g), '#8a68a8')
}
const batBodyGeo = (): BufferGeometry => {
  const parts: BufferGeometry[] = [
    P(sph(0.1, 8, 6), '#54405e', [0, 0, 0], [0, 0, 0], [0.9, 0.85, 1.5]),
    P(sph(0.075, 8, 6), '#54405e', [0, 0.02, 0.17]),
    P(rbox(0.03, 0.1, 0.03, 0.4, 2, 2), '#54405e', [-0.04, 0.1, 0.17], [0, 0, 0.2]),
    P(rbox(0.03, 0.1, 0.03, 0.4, 2, 2), '#54405e', [0.04, 0.1, 0.17], [0, 0, -0.2]),
    P(sph(0.014, 4, 3), '#ff4a4a', [-0.03, 0.04, 0.23]),
    P(sph(0.014, 4, 3), '#ff4a4a', [0.03, 0.04, 0.23])
  ]
  const g = merge(parts)
  for (const p of parts) p.dispose()
  return g
}

interface Bat { g: Group; wingL: Mesh; wingR: Mesh; t: number; dur: number; x0: number; z0: number; x1: number; z1: number; yLow: number; ph: number }
const BAT_POOL = 5

export class BatFlights {
  private bats: Bat[] = []
  private geos: BufferGeometry[] = []
  private pulse = 0

  constructor(root: Group, private low: boolean, private trauma: (n: number) => void) {
    const bb = batBodyGeo()
    const wing = wingGeo()
    this.geos.push(bb, wing)
    for (let q = 0; q < BAT_POOL; q++) {
      const g = new Group()
      const body = new Mesh(bb, celVC())
      body.frustumCulled = false
      const line = new Mesh(bb, outlineMat())
      line.renderOrder = -1
      line.frustumCulled = false
      const wingL = new Mesh(wing, celVC())
      const wingR = new Mesh(wing, celVC())
      wingL.scale.x = -1
      wingL.frustumCulled = wingR.frustumCulled = false
      wingL.position.set(-0.05, 0.02, 0)
      wingR.position.set(0.05, 0.02, 0)
      g.add(body, line, wingL, wingR)
      g.visible = false
      root.add(g)
      this.bats.push({ g, wingL, wingR, t: 1, dur: 1, x0: 0, z0: 0, x1: 0, z1: 0, yLow: 1.5, ph: 0 })
    }
  }

  /**
   * A flight: out of the dark behind the hero, low across the picture past him and away ahead. `ahead`: the way he is heading along z
   * (-1: up the picture, the Undercroft's corridor and the Hollows' run up; 1: down it). `n` varies which side they come from.
   */
  flight(hx: number, hz: number, n: number, ahead: 1 | -1 = -1): void {
    const count = this.low ? 2 : n % 2 === 1 ? 4 : 3
    let started = 0
    for (const b of this.bats) {
      if (started >= count) break
      if (b.t < b.dur) continue
      const side = (started + n) % 2 ? 1 : -1
      b.t = 0
      b.dur = 1.5 + Math.random() * 0.5
      b.x0 = hx + side * (6 + Math.random() * 2)
      b.z0 = hz - ahead * (7 + started * 1.4)
      b.x1 = hx - side * (7 + Math.random() * 2)
      b.z1 = hz + ahead * (15 + Math.random() * 4)
      b.yLow = 1.6 + Math.random() * 0.7
      b.ph = Math.random() * 6
      b.g.visible = true
      b.g.scale.setScalar(1.8)
      started++
    }
    if (started) {
      sfx('batScreech', 0, 0.9)
      sfx('batFlutter', 0, 0.8)
      this.trauma(0.3)
    }
  }

  /** Each frame: a sweep from one side to the other, low past the hero, wings beating, a little weave. */
  update(dt: number): void {
    this.pulse += dt
    for (const b of this.bats) {
      if (b.t >= b.dur) { b.g.visible = false; continue }
      b.t += dt
      const k = Math.min(1, b.t / b.dur)
      const x = b.x0 + (b.x1 - b.x0) * k + Math.sin(k * 9 + b.ph) * 0.8
      const z = b.z0 + (b.z1 - b.z0) * k
      const y = b.yLow + 2.2 * (1 - Math.sin(Math.PI * Math.min(1, k * 1.15))) + Math.sin(k * 14 + b.ph) * 0.25
      b.g.position.set(x, groundAt(x, z) + y, z)
      b.g.rotation.set(Math.sin(k * 14 + b.ph) * 0.2, Math.atan2(b.x1 - b.x0, b.z1 - b.z0), Math.sin(k * 9 + b.ph) * 0.35)
      const flap = Math.sin(this.pulse * 38 + b.ph) * 0.95
      b.wingR.rotation.z = flap
      b.wingL.rotation.z = -flap
    }
  }

  dispose(): void {
    for (const g of this.geos) g.dispose()
    this.geos.length = 0
  }
}
