import { Group, Mesh, type BufferGeometry, type Object3D } from 'three'
import { celVC } from './cel'
import { groundAt } from './ground'
import { ell, merge, paint, rbox, rcone, rcyl, sph, xform } from './kit'
import type { Vfx } from './vfx'

/**
 * ─── One surprise every 20–30 seconds (roadmap #277) ─────────────────────────
 *
 * Set dressing on the first level's existing road, no new system: a goblin balloon drifts over and drops a crate of loot ahead of
 * the hero; lightning strikes a tree of the edge and bares a little chest at its foot. Both rewards are the road's purses
 * (`sim/corridor.ts`, walked over: the hero's), so the sim needs nothing new. This module is the view and the timing of each;
 * `zoneMode` decides when one is due (a quiet stretch of `SURPRISE_GAP_S` seconds with nothing surprising in it).
 */

/** Seconds of play with nothing surprising after which the next surprise comes. */
export const SURPRISE_GAP_S = 24
/** The balloon's height and speed. */
const BALLOON_ALT = 8.5
const BALLOON_SPEED = 6.5
/** How far its line runs either side of the drop. */
const BALLOON_HALF = 26
/** The crate's fall (gravity, m/s²). */
const G = 22
/** The lightning's flash and how long the struck tree burns. */
const BOLT_BURN_S = 6

const P = (g: BufferGeometry, hex: string, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0]): BufferGeometry =>
  paint(xform(g, p, r), hex)

/** A goblin's patched balloon: a red-and-ochre envelope, a wicker basket, four ropes, a goblin peering over the side. */
const balloonGeo = (): BufferGeometry => merge([
  P(ell(1.7, 2.0, 1.7, 16, 12), '#c8443a', [0, 3.4, 0]),
  // Patches sewn on (each an ellipsoid sunk into the envelope: no face shared with it).
  P(ell(0.7, 0.8, 0.5, 10, 8), '#d9a441', [0.9, 3.8, 1.2], [0.2, 0.6, 0]),
  P(ell(0.55, 0.6, 0.45, 10, 8), '#7a8a3a', [-1.1, 3.1, 0.9], [0, -0.7, 0.2]),
  P(rcone(0.5, 0.18, 0.5, 0.05, 8), '#8a3a30', [0, 1.35, 0]),
  P(rbox(1.0, 0.62, 1.0, 0.3, 6, 4), '#9a6a3a', [0, 0, 0]),
  P(rbox(1.08, 0.1, 1.08, 0.5, 6, 3), '#6a4628', [0, 0.3, 0]),
  ...[[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]].map(([x, z]) => P(rcyl(0.022, 1.35, 0.005, 4, 1), '#5a4430', [x!, 0.98, z!], [-(z! * 0.5), 0, x! * 0.5])),
  // The goblin: a green head and two long ears over the rim.
  P(sph(0.26, 10, 8), '#6fae4a', [0.15, 0.6, 0.3]),
  P(rcone(0.07, 0.01, 0.34, 0.01, 5), '#6fae4a', [0.42, 0.66, 0.3], [0, 0, -1.3]),
  P(rcone(0.07, 0.01, 0.34, 0.01, 5), '#6fae4a', [-0.12, 0.66, 0.3], [0, 0, 1.3]),
  P(sph(0.05, 6, 4), '#ffe27a', [0.08, 0.66, 0.53]),
  P(sph(0.05, 6, 4), '#ffe27a', [0.24, 0.66, 0.53])
])

/** A crate of loot: planks, two iron bands, a goblin's daub on its side. */
const crateGeo = (): BufferGeometry => merge([
  P(rbox(0.72, 0.6, 0.72, 0.2, 5, 4), '#a8743e', [0, 0.3, 0]),
  P(rbox(0.76, 0.11, 0.76, 0.4, 5, 3), '#5a5a62', [0, 0.16, 0]),
  P(rbox(0.76, 0.11, 0.76, 0.4, 5, 3), '#5a5a62', [0, 0.46, 0]),
  P(sph(0.12, 8, 6), '#6fae4a', [0, 0.32, 0.37])
])

/** The chest at the struck tree's foot: a small one, gold-banded. */
const cacheGeo = (): BufferGeometry => merge([
  P(rbox(0.78, 0.44, 0.52, 0.25, 6, 4), '#8a5a2e', [0, 0.22, 0]),
  P(ell(0.39, 0.2, 0.26, 10, 6), '#9a6634', [0, 0.44, 0]),
  P(rbox(0.12, 0.62, 0.56, 0.4, 3, 4), '#e0b24a', [-0.22, 0.3, 0]),
  P(rbox(0.12, 0.62, 0.56, 0.4, 3, 4), '#e0b24a', [0.22, 0.3, 0]),
  P(sph(0.07, 6, 5), '#ffd84a', [0, 0.36, 0.28])
])

interface Balloon { g: Group; t: number; len: number; from: { x: number; z: number }; dir: { x: number; z: number }; drop: { x: number; z: number }; dropped: boolean }
interface Crate { g: Group; x: number; z: number; y: number; vy: number; landed: boolean; spin: number; onLand: () => void }
interface Cache { g: Group; x: number; z: number; t: number; burnT: number; tree: { x: number; z: number } }

export type SurpriseSound = 'whoosh' | 'land' | 'thunder' | 'pop'

export class Surprises {
  private balloons: Balloon[] = []
  private crates: Crate[] = []
  private caches: Cache[] = []
  private geos: Record<string, BufferGeometry> = {}

  constructor(
    private readonly root: Object3D,
    private readonly vfx: Vfx,
    private readonly say: (what: SurpriseSound, x: number) => void,
    private readonly flash: () => void
  ) {}

  private mesh(key: 'balloon' | 'crate' | 'cache'): Group {
    const geo = (this.geos[key] ??= key === 'balloon' ? balloonGeo() : key === 'crate' ? crateGeo() : cacheGeo())
    const g = new Group()
    g.add(new Mesh(geo, celVC()))
    this.root.add(g)
    return g
  }

  /** A goblin balloon over the view; its crate falls at `drop` and becomes a purse there (`onLand`). */
  balloon(near: { x: number; z: number }, drop: { x: number; z: number }, side: number, onLand: () => void): void {
    const from = { x: drop.x - BALLOON_HALF * side, z: near.z - 3 }
    const to = { x: drop.x + BALLOON_HALF * side, z: near.z - 9 }
    const len = Math.hypot(to.x - from.x, to.z - from.z)
    const b: Balloon = { g: this.mesh('balloon'), t: 0, len, from, dir: { x: (to.x - from.x) / len, z: (to.z - from.z) / len }, drop, dropped: false }
    b.g.userData.onLand = onLand
    this.balloons.push(b)
    this.say('whoosh', from.x)
  }

  /** Lightning on the tree at `tree`; a little chest at `at` (its foot), which becomes a purse there (`onBare`). */
  bolt(tree: { x: number; z: number }, at: { x: number; z: number }, onBare: () => void): void {
    this.flash()
    this.vfx.pillar(tree.x, tree.z, 0.45, 18, '#eaf6ff', 0.28)
    this.vfx.ring(tree.x, tree.z, 0.4, 3.2, '#cfe8ff', 0.45)
    this.vfx.burst(tree.x, tree.z, 1.4, 'fireball')
    this.say('thunder', tree.x)
    const g = this.mesh('cache')
    g.position.set(at.x, groundAt(at.x, at.z), at.z)
    g.scale.setScalar(0.01)
    this.caches.push({ g, x: at.x, z: at.z, t: 0, burnT: 0, tree })
    onBare()
  }

  /** A purse was picked up at (x, z): its crate or chest breaks open and goes. */
  taken(x: number, z: number): void {
    const k = this.crates.findIndex(c => Math.hypot(c.x - x, c.z - z) < 0.6)
    if (k >= 0) { this.drop(this.crates[k]!.g); this.vfx.poof(x, z, '#a8743e', 1.2); this.crates.splice(k, 1) }
    const q = this.caches.findIndex(c => Math.hypot(c.x - x, c.z - z) < 0.6)
    if (q >= 0) { this.drop(this.caches[q]!.g); this.vfx.poof(x, z, '#e0b24a', 1.2); this.caches.splice(q, 1) }
  }

  update(dt: number, time: number): void {
    for (const b of this.balloons) {
      b.t += dt
      const d = b.t * BALLOON_SPEED
      const x = b.from.x + b.dir.x * d
      const z = b.from.z + b.dir.z * d
      b.g.position.set(x, groundAt(x, z) + BALLOON_ALT + Math.sin(time * 1.3) * 0.25, z)
      b.g.rotation.set(Math.sin(time * 0.9) * 0.05, Math.sin(time * 0.3) * 0.4, Math.sin(time * 1.1) * 0.06)
      // Over the drop (its line's nearest point): the crate goes over the side.
      if (!b.dropped && (b.drop.x - x) * b.dir.x + (b.drop.z - z) * b.dir.z <= 0) {
        b.dropped = true
        const c: Crate = { g: this.mesh('crate'), x: b.drop.x, z: b.drop.z, y: BALLOON_ALT - 0.4, vy: 0, landed: false, spin: 2.6, onLand: b.g.userData.onLand as () => void }
        c.g.position.set(c.x, groundAt(c.x, c.z) + c.y, c.z)
        this.crates.push(c)
        this.say('pop', x)
      }
      if (d > b.len) this.drop(b.g)
    }
    this.balloons = this.balloons.filter(b => b.t * BALLOON_SPEED <= b.len)
    for (const c of this.crates) {
      if (c.landed) continue
      c.vy -= G * dt
      c.y = Math.max(0, c.y + c.vy * dt)
      c.g.position.y = groundAt(c.x, c.z) + c.y
      c.g.rotation.y += c.spin * dt
      if (c.y <= 0) {
        c.landed = true
        c.g.rotation.set(0, c.g.rotation.y, 0)
        this.vfx.particles.riseRing(c.x, 0.1, c.z, '#bda27a', 1.3, 8)
        this.vfx.ring(c.x, c.z, 0.3, 1.8, '#ffe28a', 0.4)
        this.say('land', c.x)
        c.onLand()
      }
    }
    for (const c of this.caches) {
      c.t += dt
      const k = Math.min(1, c.t / 0.45)
      // It pops up out of the split roots, a bounce.
      c.g.scale.setScalar(Math.max(0.01, k < 1 ? k * (1.25 - 0.25 * k) : 1))
      c.g.rotation.y = Math.sin(time * 1.5) * 0.08
      if (c.burnT < BOLT_BURN_S) {
        c.burnT += dt
        if (Math.random() < dt * 7) this.vfx.flames(c.tree.x, c.tree.z, 0.9, 1 - c.burnT / BOLT_BURN_S)
      }
    }
  }

  private drop(g: Object3D): void { this.root.remove(g) }

  dispose(): void {
    for (const b of this.balloons) this.drop(b.g)
    for (const c of this.crates) this.drop(c.g)
    for (const c of this.caches) this.drop(c.g)
    this.balloons = []
    this.crates = []
    this.caches = []
    for (const g of Object.values(this.geos)) g.dispose()
    this.geos = {}
  }
}
