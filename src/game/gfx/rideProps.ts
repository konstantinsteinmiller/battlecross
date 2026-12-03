import { BoxGeometry, Group, Mesh, type BufferGeometry, type Scene } from 'three'
import { sfx } from '../audio/sfx'
import { sceneQuality } from '../engine/quality'
import { railPoint, RIDE_SPEED, type RideStage } from '../sim/hollowsRide'
import type { Sim } from '../sim/world'
import { celVC, outlineMat } from './cel'
import { groundAt } from './ground'
import { merge, rbox, stripUv } from './kit'
import { carGeo, P, wheelGeo } from './undercroftProps'
import type { Vfx } from './vfx'

/**
 * The Hollows' cart run, drawn (`sim/hollowsRide.ts`): one track up the tunnel to the King's hall (a ballast bed, a sleeper every
 * sixty centimetres, two steel rails, all on the ground's own height, a buffer at the top) and the one mine car on it, wheels turning
 * with the distance. The car is the Undercroft's (`undercroftProps.ts`). Nothing is allocated per frame.
 */

const OAK = '#7a5434'
const OAK2 = '#5d3e24'
const IRON = '#4a4650'
const IRON2 = '#35323c'
const STEEL = '#9aa3b4'
const BALLAST = '#857b6e'
const GAUGE = 0.58
const SLEEPER_PITCH = 0.62
/** The rails are laid in pieces this long, each on the ground at its middle and pitched to its ends. */
const PIECE = 1.24

export class RideProps {
  private root = new Group()
  private geos: BufferGeometry[] = []
  private low = sceneQuality() === 'low'
  private car = new Group()
  private wheels: Mesh[] = []
  private sPrev = Number.NaN
  private sCur = Number.NaN
  private spin = 0
  private clack = 0
  private stage: RideStage = 'wait'
  private at = { x: 0, z: 0, yaw: 0 }

  constructor(private sim: Sim, private vfx: Vfx, private trauma: (n: number) => void) {}

  /** The track over the whole run as one merged mesh. */
  private buildRails(): BufferGeometry {
    const r = this.sim.ride!
    const parts: BufferGeometry[] = []
    const p = this.at
    for (let s = 0.2; s < r.len; s += SLEEPER_PITCH) {
      railPoint(r.path, s, p)
      parts.push(P(stripUv(new BoxGeometry(1.78, 0.05, 0.24)), OAK2, [p.x, groundAt(p.x, p.z) + 0.055, p.z], [0, p.yaw, 0]))
    }
    for (let s = 0; s < r.len - 0.01; s += PIECE) {
      const e = Math.min(r.len, s + PIECE)
      const len = e - s
      railPoint(r.path, s, p)
      const ax = p.x
      const az = p.z
      const ay = groundAt(ax, az)
      railPoint(r.path, e, p)
      const bx = p.x
      const bz = p.z
      const by = groundAt(bx, bz)
      const mx = (ax + bx) / 2
      const mz = (az + bz) / 2
      const my = (ay + by) / 2
      const yaw = p.yaw
      const pitch = -Math.atan2(by - ay, len)
      const cx = Math.cos(yaw)
      const sx = Math.sin(yaw)
      parts.push(P(stripUv(new BoxGeometry(1.8, 0.03, len + 0.02)), BALLAST, [mx, my + 0.015, mz], [pitch, yaw, 0]))
      for (const side of [-GAUGE, GAUGE]) {
        const x = mx + cx * side
        const z = mz - sx * side
        parts.push(P(stripUv(new BoxGeometry(0.26, 0.03, len + 0.02)), IRON, [x, my + 0.095, z], [pitch, yaw, 0]))
        parts.push(P(stripUv(new BoxGeometry(0.075, 0.085, len + 0.02)), IRON2, [x, my + 0.15, z], [pitch, yaw, 0]))
        parts.push(P(stripUv(new BoxGeometry(0.15, 0.045, len + 0.02)), STEEL, [x, my + 0.2125, z], [pitch, yaw, 0]))
      }
    }
    // The buffer at the top of the run.
    railPoint(r.path, r.len + 1.4, p)
    parts.push(P(rbox(1.5, 0.5, 0.3, 0.3, 3, 2), OAK, [p.x, groundAt(p.x, p.z) + 0.3, p.z], [0, p.yaw, 0]))
    const g = merge(parts)
    for (const q of parts) q.dispose()
    return g
  }

  build(scene: Scene): void {
    if (!this.sim.ride) return
    const rails = this.buildRails()
    this.geos.push(rails)
    const rm = new Mesh(rails, celVC())
    rm.frustumCulled = false
    this.root.add(rm)
    const cg = carGeo()
    const wg = wheelGeo()
    this.geos.push(cg, wg)
    const body = new Mesh(cg, celVC())
    body.frustumCulled = false
    const line = new Mesh(cg, outlineMat())
    line.renderOrder = -1
    line.frustumCulled = false
    this.car.add(body, line)
    for (const sx of [-0.72, 0.72]) {
      for (const sz of [-0.62, 0.62]) {
        const w = new Mesh(wg, celVC())
        w.frustumCulled = false
        w.position.set(sx, 0.26, sz)
        this.car.add(w)
        this.wheels.push(w)
      }
    }
    this.root.add(this.car)
    scene.add(this.root)
    this.place(this.sim.ride.s)
  }

  private place(s: number): void {
    const r = this.sim.ride!
    const p = railPoint(r.path, s, this.at)
    const fx = Math.sin(p.yaw)
    const fz = Math.cos(p.yaw)
    const yF = groundAt(p.x + fx * 0.9, p.z + fz * 0.9)
    const yB = groundAt(p.x - fx * 0.9, p.z - fz * 0.9)
    this.car.position.set(p.x, (yF + yB) / 2 + 0.045, p.z)
    this.car.rotation.set(-Math.atan2(yF - yB, 1.8), p.yaw, 0, 'YXZ')
  }

  private sparks(x: number, z: number, n: number): void {
    for (let q = 0; q < (this.low ? Math.ceil(n / 2) : n); q++) {
      const a = Math.random() * Math.PI * 2
      this.vfx.particles.emit({ x, y: 0.3, z, vx: Math.cos(a) * 2.4, vy: 1.4 + Math.random() * 2, vz: Math.sin(a) * 2.4, color: Math.random() < 0.4 ? '#ffe27a' : '#ff9a2a', size: 0.08, sizeEnd: 0.01, life: 0.45, gravity: 9, drag: 0.4 })
    }
  }

  /** `alpha`: how far the frame lies between the last sim step and the next (the hero is drawn there too). */
  update(dt: number, alpha: number): void {
    const r = this.sim.ride
    if (!r) return
    if (r.s !== this.sCur) { this.sPrev = Number.isNaN(this.sCur) ? r.s : this.sCur; this.sCur = r.s }
    const s = r.stage === 'ride' ? this.sPrev + (this.sCur - this.sPrev) * alpha : r.s
    this.place(s)
    this.spin += r.speed * dt / 0.26
    for (const w of this.wheels) w.rotation.x = this.spin
    if (r.stage !== this.stage) {
      const h = this.sim.hero.unit
      if (r.stage === 'board') sfx('dodge', 0, 0.8)
      else if (r.stage === 'ride') { sfx('cartLand', 0, 0.8); this.trauma(0.3); this.sparks(h.x, h.z, 8) }
      else if (r.stage === 'alight') { sfx('hitHeavy', 0, 0.7); this.trauma(0.4); this.sparks(h.x, h.z - 0.8, 16) }
      this.stage = r.stage
      this.clack = 0
    }
    if (r.stage === 'ride') {
      const share = r.speed / RIDE_SPEED
      this.car.rotation.x += Math.sin(performance.now() * 0.021) * 0.008 * share
      this.clack += r.speed * dt
      if (this.clack >= 3.2) { this.clack = 0; sfx('cartClack', 0, 0.35 + share * 0.25) }
      if (!this.low && r.speed > 4 && Math.random() < dt * 4) this.sparks(this.car.position.x, this.car.position.z + 0.6, 2)
    }
  }

  dispose(): void {
    this.root.parent?.remove(this.root)
    for (const g of this.geos) g.dispose()
    this.geos.length = 0
  }
}
