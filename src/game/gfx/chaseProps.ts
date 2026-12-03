import { Mesh, Quaternion, Vector3, type BufferGeometry, type Scene } from 'three'
import { sfx } from '../audio/sfx'
import { sceneQuality } from '../engine/quality'
import { ARROW_S } from '../data/woodsChase'
import type { SimEvent } from '../sim/types'
import type { Sim } from '../sim/world'
import { celVC } from './cel'
import { groundAt } from './ground'
import { merge, paint, rbox, rcone, rcyl, xform } from './kit'
import type { Vfx } from './vfx'

/**
 * ─── The wagon chase, as the view draws it (roadmap #260) ────────────────────
 *
 * The arrows in flight (the sim keeps them, `sim/chase.ts`; here each is a shaft with a head and red fletching on a shallow arc from
 * the bow to the bandit), the dust the wagon's wheels and the running men kick up, and what each beat of the chase looks and sounds
 * like: the loose, the hit, a bandit hurled head over heels and the dust where he lands, the blows on the mule, the wagon's skid.
 * The wagon, the trader, the bandits and the hero are ordinary rigs.
 */

const P = (g: BufferGeometry, hex: string, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0]): BufferGeometry =>
  paint(xform(g, p, r), hex)
const arrowGeo = (): BufferGeometry => merge([
  P(rcyl(0.02, 0.86, 0.005, 5, 1), '#d8c49a', [0, 0, 0], [Math.PI / 2, 0, 0]),
  P(rcone(0.055, 0.005, 0.15, 0.01, 5), '#cfd6e0', [0, 0, 0.5], [Math.PI / 2, 0, 0]),
  P(rbox(0.11, 0.012, 0.17, 0.4, 3, 3), '#c23a2c', [0, 0, -0.38])
])

const _v = new Vector3()
const _q = new Quaternion()
const _fwd = new Vector3(0, 0, 1)
/** The bow's height over the wagon's bed, and a bandit's chest. */
const BOW_Y = 1.75
const CHEST_Y = 0.95

export class ChaseProps {
  private arrows: Mesh[] = []
  private geo: BufferGeometry | null = null
  private dustT = 0
  private readonly low = sceneQuality() === 'low'

  constructor(private sim: Sim, private vfx: Vfx, private trauma: (n: number) => void, private pan: (x: number) => number, private slowMo: () => void) {}

  build(scene: Scene): void {
    this.geo = arrowGeo()
    for (let q = 0; q < 6; q++) {
      const m = new Mesh(this.geo, celVC())
      m.visible = false
      m.frustumCulled = false
      scene.add(m)
      this.arrows.push(m)
    }
  }

  private dust(x: number, z: number, n: number, spread: number, up = 1, color = '#b9a888'): void {
    const k = this.low ? Math.ceil(n / 2) : n
    for (let q = 0; q < k; q++) {
      const a = Math.random() * Math.PI * 2
      const r = Math.random() * spread
      this.vfx.particles.emit({
        x: x + Math.cos(a) * r, y: groundAt(x, z) + 0.15 + Math.random() * 0.3, z: z + Math.sin(a) * r,
        vx: Math.cos(a) * (0.6 + Math.random() * 1.4), vy: (0.5 + Math.random() * 1.2) * up, vz: Math.sin(a) * (0.6 + Math.random() * 1.4),
        color: q % 3 ? color : '#8a6a48', size: 0.3 + Math.random() * 0.3, sizeEnd: 0.08, life: 0.6 + Math.random() * 0.5, gravity: 1.6, drag: 1.4
      })
    }
  }

  update(dt: number): void {
    const c = this.sim.chase
    if (!c) return
    // The arrows in flight, each on its own mesh.
    let q = 0
    for (const a of c.arrows) {
      const m = this.arrows[q++]
      const u = this.sim.get(a.to)
      if (!m || !u) continue
      const k = Math.min(1, a.t / ARROW_S)
      const y0 = groundAt(a.x, a.z) + BOW_Y
      const y1 = groundAt(u.x, u.z) + CHEST_Y + (u.stunt?.lift ?? 0)
      const at = (s: number): [number, number, number] => [a.x + (u.x - a.x) * s, y0 + (y1 - y0) * s + 0.9 * s * (1 - s), a.z + (u.z - a.z) * s]
      const p = at(k)
      const n = at(Math.min(1, k + 0.05))
      m.position.set(p[0], p[1], p[2])
      _v.set(n[0] - p[0], n[1] - p[1], n[2] - p[2])
      if (_v.lengthSq() > 1e-8) m.quaternion.copy(_q.setFromUnitVectors(_fwd, _v.normalize()))
      m.visible = true
    }
    for (; q < this.arrows.length; q++) this.arrows[q]!.visible = false
    // Dust: the wagon's wheels on the road, the running men's heels.
    this.dustT -= dt
    if (this.dustT > 0) return
    this.dustT = this.low ? 0.16 : 0.08
    const w = this.sim.get(c.wagon)
    if (w && c.speed > 0.6) {
      const bx = Math.sin(w.facing)
      const bz = Math.cos(w.facing)
      for (const s of [-1, 1]) this.dust(w.x - bx * 1.0 + bz * 0.74 * s, w.z - bz * 1.0 - bx * 0.74 * s, 1, 0.15, 0.6)
    }
    for (const f of c.foes) {
      const u = this.sim.get(f.id)
      if (u && u.alive && u.anim === 'walk' && f.downT < 0 && Math.random() < 0.5) this.dust(u.x, u.z, 1, 0.2, 0.5)
    }
  }

  onEvent(e: SimEvent): void {
    if (e.t !== 'chase') return
    switch (e.id) {
      case 'hop':
        sfx('dodge', this.pan(e.x), 0.9)
        break
      case 'aboard':
        sfx('hitBlunt', this.pan(e.x), 0.45)
        this.dust(e.x, e.z, 4, 0.5, 0.6)
        break
      case 'loose':
        sfx('shootBow', this.pan(e.x), 0.95)
        break
      case 'hit':
        sfx('hitPierce', this.pan(e.x), 0.9)
        this.vfx.shotHit('arrow', e.x, groundAt(e.x, e.z) + CHEST_Y, e.z)
        this.trauma(e.leader ? 0.12 : 0.08)
        break
      case 'down':
        // The blow that fells him: a white star, a ring, and he is hurled on by his own run.
        sfx(e.leader ? 'crit' : 'hitHeavy', this.pan(e.x), 1)
        this.vfx.poof(e.x, e.z, e.leader ? '#ffcf5a' : '#ffffff', e.leader ? 1.4 : 1)
        this.trauma(e.leader ? 0.5 : 0.28)
        if (e.leader) this.slowMo()
        break
      case 'landed':
        // He hits the road: a cloud of it, and the thump.
        sfx('hitBlunt', this.pan(e.x), 0.8)
        this.dust(e.x, e.z, e.leader ? 14 : 9, 0.6, 1.2)
        this.vfx.ring(e.x, e.z, 0.3, e.leader ? 2.2 : 1.6, '#c8b090', 0.4)
        this.trauma(e.leader ? 0.25 : 0.12)
        break
      case 'strike':
        sfx('hitBlunt', this.pan(e.x), 0.85)
        this.vfx.shotHit('blunt', e.x, groundAt(e.x, e.z) + 0.9, e.z)
        this.trauma(0.06)
        break
      case 'muleDown':
        sfx('muleBray', this.pan(e.x), 0.9)
        this.dust(e.x, e.z, 12, 0.8, 1)
        this.trauma(0.45)
        break
      case 'stop':
        sfx('swingHeavy', this.pan(e.x), 0.5)
        break
      case 'ground':
        this.dust(e.x, e.z, 6, 0.5, 0.8)
        break
      case 'skip':
        sfx('dodge', this.pan(e.x), 0.9)
        break
      case 'reward':
        sfx('coin', this.pan(e.x), 1)
        this.vfx.coins(e.x, e.z, 12)
        break
      default:
        break
    }
  }

  dispose(): void {
    for (const m of this.arrows) m.removeFromParent()
    this.geo?.dispose()
    this.arrows = []
  }
}
