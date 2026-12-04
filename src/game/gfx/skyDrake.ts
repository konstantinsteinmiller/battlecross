import type { Mesh, Object3D } from 'three'
import { disposeRigView, makeRigView, type RigView } from './rigs/index'
import { animate } from './rigs/anim'
import { makeBlobShadow } from './markers'
import { groundAt } from './ground'
import type { Vfx } from './vfx'
import type { Unit } from '../sim/types'

/**
 * ─── Something big crosses the sky (roadmap #277) ───────────────────────────
 *
 * Twice in the first level (about 0:20 and 1:15 of play), the intro's void drake flies low over the plains: its shadow sweeps the
 * field, it roars, and halfway over it spits a fireball at a tree in the background, which burns on for a while. It ties the film
 * to the level ("it's still out there"). A view-only set piece: the drake is the intro's own rig, moved on a straight line by hand,
 * never a unit of the sim (no fight, no target, no dice), so nothing the player does is changed by it.
 */

/** Seconds of play in the first level (frozen lessons and windows do not count) at which it passes. */
export const SKY_PASSES_S: readonly number[] = [20, 75]
/** Its height over the ground, metres. */
export const SKY_ALT = 7.5
/** Its speed, m/s. */
export const SKY_SPEED = 14
/** How much bigger than the intro's drake it is drawn (a grown one, seen near). */
export const SKY_SCALE = 2.2
/** How long the struck tree burns, seconds. */
export const BURN_S = 28
/** How far its line runs either side of the hero, metres. */
export const SKY_HALF = 34

interface Burn { x: number; z: number; t: number; next: number }

/** The intro's dragon kind (`intro/script.ts`). */
const KIND = 'voidDrake'

export class SkyDrake {
  private v: RigView | null = null
  private unit: Unit | null = null
  private shadow: Mesh | null = null
  private t = 0
  private len = 0
  private from = { x: 0, z: 0 }
  private dir = { x: 1, z: 0 }
  private fireAt: { x: number; z: number } | null = null
  private fired = false
  private roared = false
  private burns: Burn[] = []

  constructor(
    private readonly root: Object3D,
    private readonly vfx: Vfx,
    private readonly say: (what: 'roar' | 'breath', x: number) => void
  ) {}

  get flying(): boolean { return !!this.v }

  /** Start a pass from `from` to `to` (ground metres); `fireAt` is the tree it sets alight (none: it only roars). */
  fly(template: Unit, from: { x: number; z: number }, to: { x: number; z: number }, fireAt: { x: number; z: number } | null): void {
    this.end()
    const dx = to.x - from.x
    const dz = to.z - from.z
    this.len = Math.hypot(dx, dz) || 1
    this.dir = { x: dx / this.len, z: dz / this.len }
    this.from = { ...from }
    this.fireAt = fireAt
    this.fired = false
    this.roared = false
    this.t = 0
    // A stand-in unit for the rig and its animator only: no sim ever sees it.
    this.unit = {
      ...template, id: -4277, kind: KIND, team: 1, rank: 'elite', r: 1.15, h: 2.4, alive: true, anim: 'idle', animT: 0, action: null,
      statuses: [], flinch: 0, stunt: undefined, vx: this.dir.x * SKY_SPEED, vz: this.dir.z * SKY_SPEED, facing: Math.atan2(this.dir.x, this.dir.z)
    } as Unit
    this.v = makeRigView(this.unit)
    this.v.float = 1
    this.shadow = makeBlobShadow(1)
    this.root.add(this.v.rig.root, this.shadow)
  }

  /** Each frame. Returns true while it is in the air. */
  update(dt: number, time: number): boolean {
    this.stepBurns(dt)
    const v = this.v
    const u = this.unit
    if (!v || !u) return false
    this.t += dt
    const d = this.t * SKY_SPEED
    if (d > this.len) { this.end(); return false }
    const x = this.from.x + this.dir.x * d
    const z = this.from.z + this.dir.z * d
    u.x = u.px = x
    u.z = u.pz = z
    animate(v, u, x, z, time, dt)
    const yaw = Math.atan2(this.dir.x, this.dir.z)
    const k = d / this.len
    // A gentle rise and fall over the pass, a slow bank.
    const alt = SKY_ALT + Math.sin(k * Math.PI) * 1.2
    v.rig.root.position.set(x, groundAt(x, z) + alt, z)
    v.rig.root.rotation.set(-0.12, yaw, Math.sin(k * Math.PI * 2) * 0.12, 'YXZ')
    v.rig.root.scale.setScalar(v.scale * SKY_SCALE)
    // The shadow: long, under it, a little down the light.
    if (this.shadow) {
      this.shadow.position.set(x + 1.2, groundAt(x + 1.2, z + 2) + 0.03, z + 2)
      this.shadow.rotation.set(-Math.PI / 2, 0, -yaw)
      this.shadow.scale.set(4.8, 3.2, 1)
    }
    if (!this.roared && k > 0.18) { this.roared = true; this.say('roar', x) }
    if (!this.fired && this.fireAt && k > 0.42) {
      this.fired = true
      const f = this.fireAt
      const mouthY = alt + 0.6
      this.vfx.orb(x + this.dir.x * 2.4, mouthY, z + this.dir.z * 2.4, f.x, 1.4, f.z, 0.9, '#ffb02a', '#ff6a1a', 0.75, 0, 'fireball')
      this.say('breath', x)
      this.burns.push({ x: f.x, z: f.z, t: -0.75, next: 0 })
    }
    return true
  }

  /** The tree it struck: a burst when the fireball lands, then flames for `BURN_S`. */
  private stepBurns(dt: number): void {
    for (const b of this.burns) {
      const was = b.t
      b.t += dt
      if (was < 0 && b.t >= 0) this.vfx.burst(b.x, b.z, 1.8, 'fireball')
      if (b.t < 0) continue
      b.next -= dt
      if (b.next <= 0) {
        b.next = 0.14
        // Weaker as it burns down.
        this.vfx.flames(b.x, b.z, 1.1, 1 - Math.min(1, b.t / BURN_S) * 0.7)
      }
    }
    this.burns = this.burns.filter(b => b.t < BURN_S)
  }

  private end(): void {
    if (this.v) { this.root.remove(this.v.rig.root); disposeRigView(this.v) }
    if (this.shadow) this.root.remove(this.shadow)
    this.v = null
    this.unit = null
    this.shadow = null
  }

  dispose(): void {
    this.end()
    this.burns = []
  }
}
