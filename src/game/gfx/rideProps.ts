import { BoxGeometry, Group, Mesh, type BufferGeometry, type Scene } from 'three'
import { sfx } from '../audio/sfx'
import { sceneQuality } from '../engine/quality'
import { LEAP_S, railPoint, rideLift, RIDE_R, RIDE_SPEED, rideStation, type CrateState, type RideStage } from '../sim/hollowsRide'
import type { SimEvent } from '../sim/types'
import type { Sim } from '../sim/world'
import { BatFlights } from './batFlight'
import { celVC, outlineMat } from './cel'
import { groundAt } from './ground'
import { merge, rbox, rcyl, stripUv } from './kit'
import { carGeo, P, wheelGeo } from './undercroftProps'
import type { Vfx } from './vfx'

/**
 * The Hollows' cart run, drawn (`sim/hollowsRide.ts`): one long track up the tunnel to the King's hall (a ballast bed, a sleeper every
 * sixty centimetres, two steel rails, all on the ground's own height, a buffer at the top) and the one mine car on it, wheels turning
 * with the distance, both ways. The car is the Undercroft's (`undercroftProps.ts`), and so are the bats that sweep past twice a run
 * (`batFlight.ts`). On the first run up: the dynamite crate on the rails, its fuse spitting sparks once it is in sight; the cart's leap
 * over it (the crate knocked tumbling off the rails), or the blast, and the cart burning where it stands, charred, smoke rising for good.
 * Nothing is allocated per frame.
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
/** The rail's top over the ground (m): the crate stands a few centimetres above it (no face of it on the rails' own). */
const RAIL_TOP = 0.235
const CRATE_FOOT = RAIL_TOP + 0.04
/** The crate knocked off: how long it tumbles, and where it comes to rest beside the rails (m to the side, m along). */
const TUMBLE_S = 0.7
const REST_SIDE = 1.45
const REST_ALONG = 1.2
/** The wreck burns this long (s), then only smokes. */
const BURN_S = 14

/** A small crate of dynamite: a planked box with iron corners, a bundle of red sticks lashed on its lid, a fuse curling up from them. */
const crateGeo = (): BufferGeometry => {
  const parts: BufferGeometry[] = [
    P(rbox(0.72, 0.46, 0.56, 0.12, 4, 3), '#8a6338', [0, 0.23, 0]),
    // Planks: darker seams across the front and back, and the lid's edge.
    ...[-0.1, 0.1].flatMap(y => [P(stripUv(new BoxGeometry(0.73, 0.018, 0.57)), '#5a3e22', [0, 0.23 + y, 0])]),
    P(stripUv(new BoxGeometry(0.76, 0.05, 0.6)), '#6e4c2a', [0, 0.47, 0]),
    // Iron corners.
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz => P(stripUv(new BoxGeometry(0.07, 0.48, 0.07)), '#3b3740', [sx * 0.345, 0.24, sz * 0.265]))),
    // The sticks: four red cylinders on the lid, a cord round them.
    ...[-0.15, -0.05, 0.05, 0.15].map(x => P(rcyl(0.05, 0.46, 0.012, 10, 1), '#c8332a', [x, 0.55, 0], [Math.PI / 2, 0, 0])),
    P(stripUv(new BoxGeometry(0.42, 0.03, 0.06)), '#e8d4a0', [0, 0.6, 0.1]),
    P(stripUv(new BoxGeometry(0.42, 0.03, 0.06)), '#e8d4a0', [0, 0.6, -0.1]),
    // The fuse.
    P(rcyl(0.012, 0.22, 0.004, 5, 1), '#2a2420', [0.05, 0.68, -0.21], [0.5, 0, 0.2])
  ]
  const g = merge(parts)
  for (const p of parts) p.dispose()
  return g
}

/** The car burnt black: the same shapes, its colours gone to soot with a little of the iron's warmth left. */
const charred = (g: BufferGeometry): BufferGeometry => {
  const c = g.clone()
  const col = c.getAttribute('color')
  if (col) {
    for (let i = 0; i < col.count; i++) {
      const l = (col.getX(i) + col.getY(i) + col.getZ(i)) / 3
      col.setXYZ(i, 0.09 + l * 0.22, 0.075 + l * 0.17, 0.07 + l * 0.15)
    }
    col.needsUpdate = true
  }
  return c
}

export class RideProps {
  private root = new Group()
  private geos: BufferGeometry[] = []
  private low = sceneQuality() === 'low'
  private car = new Group()
  private carBody: Mesh | null = null
  private carLine: Mesh | null = null
  private burnt: BufferGeometry | null = null
  private wheels: Mesh[] = []
  private crate = new Group()
  private bats: BatFlights | null = null
  private sPrev = Number.NaN
  private sCur = Number.NaN
  private spin = 0
  private clack = 0
  private stage: RideStage = 'wait'
  private crateState: CrateState | '' = ''
  /** Seconds since the crate was knocked off (it tumbles), and since the blast (the wreck burns). */
  private tumble = -1
  private burn = -1
  private fuse = 0
  private smoke = 0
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
    this.carBody = body
    this.carLine = line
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
    // The crate (a first run up still to come, or knocked off the rails beside them).
    const kg = crateGeo()
    this.geos.push(kg)
    const kb = new Mesh(kg, celVC())
    const kl = new Mesh(kg, outlineMat())
    kl.renderOrder = -1
    kb.frustumCulled = kl.frustumCulled = false
    this.crate.add(kb, kl)
    this.root.add(this.crate)
    this.bats = new BatFlights(this.root, this.low, n => this.trauma(n))
    scene.add(this.root)
    const r = this.sim.ride
    // A visit put back after the crate's moment: as it was left.
    this.crateState = r.crate?.state ?? ''
    if (r.crate?.state === 'cleared') this.tumble = TUMBLE_S
    if (r.crate?.state === 'blown' || r.stage === 'done') { this.burn = BURN_S; this.char() }
    this.placeCrate()
    this.place(r.s)
  }

  private char(): void {
    if (!this.carBody || this.burnt) return
    this.burnt = charred(this.carBody.geometry)
    this.geos.push(this.burnt)
    this.carBody.geometry = this.burnt
    for (const w of this.wheels) w.rotation.z = 0.35
  }

  private place(s: number): void {
    const r = this.sim.ride!
    const p = railPoint(r.path, s, this.at)
    const fx = Math.sin(p.yaw)
    const fz = Math.cos(p.yaw)
    const yF = groundAt(p.x + fx * 0.9, p.z + fz * 0.9)
    const yB = groundAt(p.x - fx * 0.9, p.z - fz * 0.9)
    const lift = rideLift(r)
    this.car.position.set(p.x, (yF + yB) / 2 + 0.045 + lift, p.z)
    // Over the crate the nose rises on the way up and drops on the way down.
    const air = r.air > 0 ? Math.cos(Math.PI * (1 - r.air / LEAP_S)) * 0.22 : 0
    // A burnt cart sits down on one side, off its wheels.
    const slump = this.burnt ? 0.12 : 0
    this.car.rotation.set(-Math.atan2(yF - yB, 1.8) - air, p.yaw, slump, 'YXZ')
  }

  /** The crate on the rails, tumbling off them, at rest beside them, or gone. */
  private placeCrate(): void {
    const r = this.sim.ride!
    const c = r.crate
    if (!c || c.state === 'blown') { this.crate.visible = false; return }
    this.crate.visible = true
    const p = railPoint(r.path, c.s, this.at)
    const y = groundAt(p.x, p.z) + CRATE_FOOT
    if (c.state !== 'cleared') {
      this.crate.position.set(p.x, y, p.z)
      this.crate.rotation.set(0, p.yaw + 0.3, 0)
      return
    }
    // Knocked by the back wheels: a hop and a roll off to the side, coming to rest on its side beside the rails.
    const k = Math.min(1, Math.max(0, this.tumble) / TUMBLE_S)
    const e = 1 - (1 - k) * (1 - k)
    const side = REST_SIDE * e
    const along = REST_ALONG * e
    const x = p.x + Math.cos(p.yaw) * side + Math.sin(p.yaw) * along
    const z = p.z - Math.sin(p.yaw) * side + Math.cos(p.yaw) * along
    const g = groundAt(x, z)
    this.crate.position.set(x, g + 0.02 + (y - groundAt(p.x, p.z) - 0.02) * (1 - e) + Math.sin(Math.PI * k) * 0.7, z)
    this.crate.rotation.set(0, p.yaw + 0.3 + e * 0.9, e * (Math.PI / 2))
  }

  private sparks(x: number, z: number, n: number, y = 0.3): void {
    for (let q = 0; q < (this.low ? Math.ceil(n / 2) : n); q++) {
      const a = Math.random() * Math.PI * 2
      this.vfx.particles.emit({ x, y, z, vx: Math.cos(a) * 2.4, vy: 1.4 + Math.random() * 2, vz: Math.sin(a) * 2.4, color: Math.random() < 0.4 ? '#ffe27a' : '#ff9a2a', size: 0.08, sizeEnd: 0.01, life: 0.45, gravity: 9, drag: 0.4 })
    }
  }

  /** The blast: a flash of fire, a shock ring, planks and smoke thrown up, the picture shaken hard. */
  private blast(x: number, z: number): void {
    const y = groundAt(x, z)
    sfx('explode', 0, 1)
    sfx('impactFire', 0, 0.9)
    this.trauma(1)
    this.vfx.ring(x, z, 0.4, 5.5, '#ffb347', 0.55)
    this.vfx.ring(x, z, 0.3, 3.2, '#ff6a2a', 0.4)
    const n = this.low ? 18 : 46
    for (let q = 0; q < n; q++) {
      const a = Math.random() * Math.PI * 2
      const v = 2 + Math.random() * 5
      const fire = q % 3 !== 0
      this.vfx.particles.emit({
        x: x + Math.cos(a) * 0.3, y: y + 0.5, z: z + Math.sin(a) * 0.3, vx: Math.cos(a) * v, vy: 2 + Math.random() * 5, vz: Math.sin(a) * v,
        color: fire ? (Math.random() < 0.5 ? '#ffd25a' : '#ff6a2a') : '#5a4636', size: fire ? 0.5 : 0.18, sizeEnd: fire ? 0.05 : 0.06,
        life: fire ? 0.6 + Math.random() * 0.4 : 1.1, gravity: fire ? -1 : 9, drag: fire ? 2 : 0.3
      })
    }
  }

  /** The burning wreck, each frame: flames licking out of the car, then (burnt down) a thin smoke for good. */
  private burnStep(dt: number): void {
    if (this.burn < 0) return
    this.burn += dt
    const p = this.car.position
    if (this.burn < BURN_S) {
      const fade = this.burn > BURN_S - 4 ? (BURN_S - this.burn) / 4 : 1
      if (Math.random() < dt * (this.low ? 10 : 26) * fade) {
        const ox = (Math.random() - 0.5) * 1.1
        const oz = (Math.random() - 0.5) * 1.6
        this.vfx.particles.emit({ x: p.x + ox, y: p.y + 0.9, z: p.z + oz, vx: ox * 0.3, vy: 1.6 + Math.random() * 1.4, vz: oz * 0.3, color: Math.random() < 0.45 ? '#ffd25a' : '#ff7a2a', size: 0.42, sizeEnd: 0.04, life: 0.55 + Math.random() * 0.35, gravity: -1.5, drag: 1.2 })
      }
    }
    this.smoke -= dt
    if (this.smoke <= 0) {
      this.smoke = this.burn < BURN_S ? 0.12 : 0.6
      this.vfx.particles.emit({ x: p.x + (Math.random() - 0.5) * 0.8, y: p.y + 1.1, z: p.z + (Math.random() - 0.5) * 1.2, vx: 0.2, vy: 1 + Math.random() * 0.6, vz: -0.15, color: '#3c3632', size: 0.45, sizeEnd: 1.1, life: 2.2, gravity: -0.3, drag: 0.6 })
    }
  }

  onEvent(e: SimEvent): void {
    if (e.t !== 'ride') return
    const r = this.sim.ride
    if (!r) return
    switch (e.id) {
      case 'bats':
        this.bats?.flight(e.x, e.z, e.n, r.dir === 1 ? -1 : 1)
        break
      case 'warn':
        sfx('alert', 0, 0.8)
        break
      case 'sight':
        sfx('telegraph', 0, 0.9)
        break
      case 'brace':
        sfx('dodge', 0, 0.6)
        break
      case 'leap':
        sfx('dodge', 0, 1)
        this.sparks(e.x, e.z, 10)
        break
      case 'land':
        sfx('cartLand', 0, 0.9)
        this.trauma(0.45)
        this.sparks(e.x, e.z, 16)
        break
      case 'clear':
        sfx('hitBlunt', 0, 0.7)
        this.tumble = 0
        break
      case 'blow':
        this.blast(e.x, e.z)
        this.crate.visible = false
        this.burn = 0
        this.char()
        break
      case 'thrown':
        sfx('hitHeavy', 0, 0.8)
        this.trauma(0.4)
        break
    }
  }

  /** `alpha`: how far the frame lies between the last sim step and the next (the hero is drawn there too). */
  /** Seconds to the waiting cart's next gold ring. */
  private ringT = 0

  update(dt: number, alpha: number): void {
    const r = this.sim.ride
    if (!r) return
    // The cart waiting at its foot, before the first run up: a gold ring round it while the hero is near, the size of the Ride
    // prompt's reach (#playtest-weakspots round 2 #7: three of four runs walked past it up the rails).
    this.ringT -= dt
    const st = rideStation(this.sim)
    const h = this.sim.hero.unit
    if (st && this.ringT <= 0 && Math.hypot(st.x - h.x, st.z - h.z) < 16) {
      this.ringT = 1.2
      this.vfx.ring(st.x, st.z, 0.6, RIDE_R, r.ready ? '#fff0a0' : '#ffc21a', 0.9, 0.12)
    }
    if (r.s !== this.sCur) { this.sPrev = Number.isNaN(this.sCur) ? r.s : this.sCur; this.sCur = r.s }
    const s = r.stage === 'ride' ? this.sPrev + (this.sCur - this.sPrev) * alpha : r.s
    this.place(s)
    if (!this.burnt) {
      this.spin += r.speed * dt / 0.26 * (r.dir === 1 ? 1 : -1)
      for (const w of this.wheels) w.rotation.x = this.spin
    }
    if (r.stage !== this.stage) {
      const h = this.sim.hero.unit
      if (r.stage === 'board') sfx('dodge', 0, 0.8)
      else if (r.stage === 'ride') { sfx('cartLand', 0, 0.8); this.trauma(0.3); this.sparks(h.x, h.z, 8) }
      else if (r.stage === 'alight') { sfx('hitHeavy', 0, 0.7); this.trauma(0.4); this.sparks(h.x, h.z - 0.8 * r.dir, 16) }
      this.stage = r.stage
      this.clack = 0
    }
    if (r.stage === 'ride') {
      const share = r.speed / RIDE_SPEED
      if (r.air <= 0) this.car.rotation.x += Math.sin(performance.now() * 0.021) * 0.008 * share
      this.clack += r.speed * dt
      if (this.clack >= 3.2 && r.air <= 0) { this.clack = 0; sfx('cartClack', 0, 0.35 + share * 0.25) }
      if (!this.low && r.speed > 4 && r.air <= 0 && Math.random() < dt * 4) this.sparks(this.car.position.x, this.car.position.z + 0.6 * r.dir, 2)
    }
    // The crate: its lit fuse while it waits in sight, its tumble once knocked off.
    const cs = r.crate?.state ?? ''
    if (cs !== this.crateState) this.crateState = cs
    if (this.tumble >= 0 && this.tumble < TUMBLE_S) this.tumble = Math.min(TUMBLE_S, this.tumble + dt)
    this.placeCrate()
    if (r.warn !== '' && (cs === 'set' || cs === 'braced') && this.crate.visible) {
      this.fuse -= dt
      if (this.fuse <= 0) {
        this.fuse = this.low ? 0.09 : 0.04
        const c = this.crate.position
        this.vfx.particles.emit({ x: c.x + 0.05, y: c.y + 0.8, z: c.z - 0.24, vx: (Math.random() - 0.5) * 1.6, vy: 1 + Math.random() * 1.4, vz: (Math.random() - 0.5) * 1.6, color: Math.random() < 0.5 ? '#fff2a8' : '#ffb347', size: 0.07, sizeEnd: 0.01, life: 0.35, gravity: 6, drag: 0.5 })
      }
    }
    this.burnStep(dt)
    this.bats?.update(dt)
  }

  dispose(): void {
    this.bats?.dispose()
    this.root.parent?.remove(this.root)
    for (const g of this.geos) g.dispose()
    this.geos.length = 0
  }
}
