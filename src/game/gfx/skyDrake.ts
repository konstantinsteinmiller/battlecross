import { DoubleSide, Group, Mesh, MeshBasicMaterial, Shape, ShapeGeometry, type BufferGeometry, type Object3D } from 'three'
import { groundAt } from './ground'
import type { Vfx } from './vfx'

/**
 * ─── Something big crosses the sky (roadmap #277; owner's batches of 2026-12-05) ──
 *
 * The intro's drake is still out there, and the first level shows it only by its SHADOW: a dragon's silhouette that glides slowly
 * over the field when it comes by to set something alight. The owner's notes on the first build ("the dragon looks shitty and moves
 * abruptly; show only the shadow silhouette, slow but smooth; why does it follow the player the whole time, remove it") replaced a
 * flown rig and a far circle that held to the view.
 *
 * Its moves, each a straight, slightly curving glide at an even pace, the wings beating slowly and gliding between:
 *  - the swoop at about 0:08 of play (`fly`): across the field, a roar, a fireball from above into a tree, which burns on;
 *  - the strafe over the wolf pack (`strafe`): fire falls on each of its three doomed wolves as the shadow comes over them;
 *  - the farewell at the victory (`farewell`): up the screen over the cage, a roar, off toward the Goblin Hollows.
 * A view-only set piece, never a unit of the sim; the strafe's three wolves are the scene's to burn (`onHit`).
 */

/** Seconds of play in the first level (frozen lessons and windows do not count) at which it swoops over. */
export const SKY_PASSES_S: readonly number[] = [8]
/** Its pace over the ground, m/s: slow, a big thing high up. */
export const SKY_SPEED = 7
/** How far its swoop runs either side of the hero, metres (it starts and ends off the picture). */
export const SKY_HALF = 18
/** The silhouette's size: a wingspan of about 10 m. */
export const SHADOW_SCALE = 1.1
/** How dark the shadow is (0…1), and how long it fades in and out at the ends of a glide (s). */
export const SHADOW_OPACITY = 0.34
export const SHADOW_FADE_S = 0.7
/** A wingbeat (s), and how much of each glide is beating rather than gliding. */
export const FLAP_S = 1.6
/** How far its path bows sideways over a glide (m), so it never runs on rails. */
export const SKY_SWAY = 1.4
/** How long the struck tree burns, seconds. */
export const BURN_S = 28
/** How long the fire on the strafe's wolves burns (s): it gets smaller all the way and is out at the end (owner, 2026-12-12). */
export const WOLF_BURN_S = 5
/** How often a burning thing puts out new flames (s). */
export const FLAME_EVERY_S = 0.07
/** The breath's flight to the tree, seconds. */
export const TREE_FLIGHT = 0.8
/** Where the fire comes from: this high over the shadow, and this far up the screen (it is above the picture). */
export const FIRE_FROM_ALT = 7.5
export const FIRE_FROM_UP = 4
/** The strafe over the wolves: half its line (m), and how far ahead of a wolf the fire falls (m). */
export const STRAFE_HALF = 14
export const STRAFE_LEAD = 3
/** The fire's flight to a wolf, seconds (the wolf burns as it lands). */
export const STRAFE_FLIGHT = 0.45
/** The farewell: it comes in this far down the screen from the cage, and goes this far past it (m). */
export const FAREWELL_IN = 16
export const FAREWELL_OUT = 22

/** A fire: where, how long it has burned (negative: the breath is still on its way) of `dur`, how wide, how high it climbs (a tree),
 *  and how small it burns down to (0: out). */
interface Burn { x: number; z: number; t: number; next: number; dur: number; r: number; h: number; low: number }
interface Breath { id: number; x: number; z: number; t: number }

/** How much of a fire is left (1…`low`) `t` seconds into its `dur`: it shrinks evenly all the way. */
export const burnLeft = (t: number, dur: number, low = 0): number => 1 - Math.min(1, Math.max(0, t) / dur) * (1 - low)

/** The body, neck, head and tail as one flat outline (shape units: x across, y forward). */
const bodyShape = (): Shape => {
  const right: Array<[number, number]> = [
    [0, 3.7], [0.22, 3.45], [0.34, 3.1], [0.62, 3.5], [0.3, 2.85], [0.22, 2.3], [0.42, 1.6], [0.72, 1.0], [0.8, 0.2],
    [0.62, -0.8], [0.34, -1.7], [0.2, -2.8], [0.12, -3.6], [0.42, -3.9], [0, -4.6]
  ]
  const s = new Shape()
  s.moveTo(0, 3.7)
  for (const [x, y] of right.slice(1)) s.lineTo(x, y)
  for (const [x, y] of right.slice(1, -1).reverse()) s.lineTo(-x, y)
  s.closePath()
  return s
}

/** One wing, its root at the origin, its span along +x: a bat's wing, the trailing edge scalloped between its fingers. */
const wingShape = (): Shape => {
  const s = new Shape()
  const pts: Array<[number, number]> = [
    [0, 0.35], [1.4, 1.15], [2.9, 1.5], [4.3, 0.7], [3.7, 0.1], [3.2, -0.55], [2.75, -0.15], [2.1, -0.95], [1.6, -0.45], [0.9, -1.2], [0, -0.85]
  ]
  s.moveTo(pts[0]![0], pts[0]![1])
  for (const [x, y] of pts.slice(1)) s.lineTo(x, y)
  s.closePath()
  return s
}

/** Flat on the ground, the outline's forward (+y) along +z. */
const flat = (g: BufferGeometry): BufferGeometry => g.rotateX(-Math.PI / 2).rotateY(Math.PI)

export class SkyDrake {
  private readonly group = new Group()
  private readonly mat = new MeshBasicMaterial({
    color: '#0a0f1c', transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: DoubleSide, toneMapped: false
  })
  private readonly wings: Mesh[] = []
  private passing = false
  private t = 0
  private len = 0
  private from = { x: 0, z: 0 }
  private dir = { x: 1, z: 0 }
  private sway = 1
  private fireAt: { x: number; z: number } | null = null
  /** Where along the glide (0…1) it roars and fires. */
  private roarAt = 0.18
  private fireK = 0.42
  private fired = false
  private roared = false
  private burns: Burn[] = []
  /** The strafe's targets not yet breathed on, and the fire on its way. */
  private targets: Array<{ id: number; x: number; z: number }> = []
  private breaths: Breath[] = []
  private onHit: ((id: number) => void) | null = null
  private at = { x: 0, z: 0 }

  constructor(
    private readonly root: Object3D,
    private readonly vfx: Vfx,
    private readonly say: (what: 'roar' | 'breath', x: number) => void
  ) {
    const body = new Mesh(flat(new ShapeGeometry(bodyShape())), this.mat)
    this.group.add(body)
    for (const side of [1, -1]) {
      // A pivot at the shoulder, so a beat foreshortens the wing from its root.
      const pivot = new Group()
      pivot.position.set(-0.72 * side, 0, 0.55)
      const wing = new Mesh(flat(new ShapeGeometry(wingShape())), this.mat)
      wing.scale.x = side
      pivot.add(wing)
      this.group.add(pivot)
      this.wings.push(wing)
    }
    this.group.scale.setScalar(SHADOW_SCALE)
    // Drawn over the ground, the trees and the people it passes over, like the shadow of a thing far above.
    this.group.renderOrder = 3
    for (const c of this.group.children) c.renderOrder = 3
    this.group.visible = false
    this.root.add(this.group)
  }

  /** A glide is on (the swoop, the strafe or the farewell). */
  get flying(): boolean { return this.passing }
  /** A strafe is on and has wolves still to burn, or fire on its way. */
  get strafing(): boolean { return this.passing && (this.targets.length > 0 || this.breaths.length > 0) }
  /** Where its shadow is now (null: not over the field). */
  get pos(): { x: number; z: number } | null { return this.passing ? { ...this.at } : null }

  /** The swoop: a glide from `from` to `to` (ground metres); `fireAt` is the tree it sets alight. */
  fly(from: { x: number; z: number }, to: { x: number; z: number }, fireAt: { x: number; z: number } | null): void {
    this.start(from, to)
    this.fireAt = fireAt
  }

  /** The strafe (owner's batch of 2026-12-05): over the wolf pack, fire falling on each as the shadow comes over it. */
  strafe(targets: ReadonlyArray<{ id: number; x: number; z: number }>, dir: { x: number; z: number }, onHit: (id: number) => void): void {
    let mx = 0
    let mz = 0
    for (const q of targets) { mx += q.x; mz += q.z }
    mx /= Math.max(1, targets.length)
    mz /= Math.max(1, targets.length)
    const l = Math.hypot(dir.x, dir.z) || 1
    const ux = dir.x / l
    const uz = dir.z / l
    this.start({ x: mx - ux * STRAFE_HALF, z: mz - uz * STRAFE_HALF }, { x: mx + ux * STRAFE_HALF, z: mz + uz * STRAFE_HALF })
    this.roarAt = 0.12
    this.targets = targets.map(q => ({ ...q }))
    this.onHit = onHit
  }

  /** The victory: up the screen over `at` (the cage), a roar as it passes, and off toward the Hollows (up the screen). */
  farewell(at: { x: number; z: number }): void {
    this.start({ x: at.x - 3, z: at.z + FAREWELL_IN }, { x: at.x + 5, z: at.z - FAREWELL_OUT })
    this.roarAt = FAREWELL_IN / (FAREWELL_IN + FAREWELL_OUT)
  }

  private start(from: { x: number; z: number }, to: { x: number; z: number }): void {
    const dx = to.x - from.x
    const dz = to.z - from.z
    this.len = Math.hypot(dx, dz) || 1
    this.dir = { x: dx / this.len, z: dz / this.len }
    this.from = { ...from }
    this.sway = Math.random() < 0.5 ? -1 : 1
    this.fireAt = null
    this.fired = false
    this.roared = false
    this.roarAt = 0.18
    this.targets = []
    this.onHit = null
    this.t = 0
    this.passing = true
    this.group.visible = true
    this.place(0)
  }

  /** Each frame. Returns true while a glide is on. */
  update(dt: number): boolean {
    this.stepBurns(dt)
    this.stepBreaths(dt)
    if (!this.passing) return false
    this.t += dt
    const d = this.t * SKY_SPEED
    if (d > this.len) { this.end(); return false }
    const k = d / this.len
    this.place(k)
    const { x, z } = this.at
    if (!this.roared && k >= this.roarAt) { this.roared = true; this.say('roar', x) }
    if (!this.fired && this.fireAt && k >= this.fireK) {
      this.fired = true
      const f = this.fireAt
      this.vfx.fireJet(x, groundAt(x, z) + FIRE_FROM_ALT, z - FIRE_FROM_UP, f.x, groundAt(f.x, f.z) + 1.4, f.z, TREE_FLIGHT)
      this.say('breath', x)
      this.burns.push({ x: f.x, z: f.z, t: -TREE_FLIGHT, next: 0, dur: BURN_S, r: 1.1, h: 2, low: 0.3 })
    }
    // The strafe: each wolf it comes over (a little ahead of the shadow) gets the fire, falling from above.
    for (let q = this.targets.length - 1; q >= 0; q--) {
      const w = this.targets[q]!
      const along = (w.x - this.from.x) * this.dir.x + (w.z - this.from.z) * this.dir.z
      if (d < along - STRAFE_LEAD) continue
      this.targets.splice(q, 1)
      this.vfx.fireJet(x + this.dir.x * 1.5, groundAt(x, z) + FIRE_FROM_ALT, z - FIRE_FROM_UP, w.x, groundAt(w.x, w.z) + 0.5, w.z, STRAFE_FLIGHT)
      this.say('breath', x)
      this.breaths.push({ id: w.id, x: w.x, z: w.z, t: 0 })
    }
    return true
  }

  /** The shadow at `k` (0…1) of its glide: on a gently bowed line, facing along it, the wings beating and gliding in turn. */
  private place(k: number): void {
    const d = k * this.len
    // The bow: a half sine sideways, so the heading turns smoothly from one side to the other.
    const off = Math.sin(k * Math.PI) * SKY_SWAY * this.sway
    const slope = Math.cos(k * Math.PI) * Math.PI * SKY_SWAY * this.sway / this.len
    const nx = -this.dir.z
    const nz = this.dir.x
    const x = this.from.x + this.dir.x * d + nx * off
    const z = this.from.z + this.dir.z * d + nz * off
    this.at = { x, z }
    const hx = this.dir.x + nx * slope
    const hz = this.dir.z + nz * slope
    this.group.position.set(x, groundAt(x, z) + 0.05, z)
    this.group.rotation.set(0, Math.atan2(hx, hz), 0)
    // Two slow beats, then a glide, over and over: the span foreshortens as the wings rise.
    const ph = (this.t / FLAP_S) % 3
    const beat = ph < 2 ? 0.5 - 0.5 * Math.cos(ph * Math.PI * 2) : 0
    for (const w of this.wings) w.scale.set(Math.sign(w.scale.x) * (1 - beat * 0.32), 1, 1 - beat * 0.08)
    // In and out softly at the ends of the glide (it starts and ends off the picture anyway).
    const ends = Math.min(this.t, this.len / SKY_SPEED - this.t)
    this.mat.opacity = SHADOW_OPACITY * Math.max(0, Math.min(1, ends / SHADOW_FADE_S))
  }

  /** The strafe's fire on its way: a wolf burns as it lands. */
  private stepBreaths(dt: number): void {
    for (let q = this.breaths.length - 1; q >= 0; q--) {
      const b = this.breaths[q]!
      b.t += dt
      if (b.t < STRAFE_FLIGHT) continue
      this.breaths.splice(q, 1)
      this.vfx.fireBloom(b.x, b.z, 1)
      this.burns.push({ x: b.x, z: b.z, t: 0, next: 0, dur: WOLF_BURN_S, r: 1, h: 0, low: 0 })
      this.onHit?.(b.id)
    }
  }

  /** The tree it struck and the strafe's wolves: the breath splashes as it lands, then the fire burns its time, smaller and smaller. */
  private stepBurns(dt: number): void {
    for (const b of this.burns) {
      const was = b.t
      b.t += dt
      if (was < 0 && b.t >= 0) this.vfx.fireBloom(b.x, b.z, 1.15)
      if (b.t < 0) continue
      b.next -= dt
      if (b.next <= 0) {
        b.next = FLAME_EVERY_S
        // Smaller and smaller as it burns down.
        this.vfx.flames(b.x, b.z, b.r, burnLeft(b.t, b.dur, b.low), b.h)
      }
    }
    this.burns = this.burns.filter(b => b.t < b.dur)
  }

  private end(): void {
    this.passing = false
    this.group.visible = false
    this.mat.opacity = 0
    this.targets = []
  }

  dispose(): void {
    this.end()
    this.burns = []
    this.breaths = []
    this.root.remove(this.group)
    this.group.traverse(o => { if ((o as Mesh).isMesh) (o as Mesh).geometry.dispose() })
    this.mat.dispose()
  }
}
