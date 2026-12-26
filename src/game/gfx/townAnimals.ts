import { Group, type Object3D, type Skeleton } from 'three'
import { CELL, hasWalkLine, type Grid } from '../sim/grid'
import { TC_GRASS, TC_GROUND, TC_SQUARE, TC_STREET, TC_YARD, type TownPlan } from '../sim/town'
import { groundAt } from './ground'
import type { Rig } from './kit'
import { makePet } from './rigs/index'
import { petMove, posePet, type PetAct, type PetMove } from './rigs/petPose'
import { PET_COATS, PET_PACE, PET_SCALE, type PetKind } from './rigs/pets'

/**
 * ─── The town's animals (roadmap #97; owner, 2026-12-26) ─────────────────────
 *
 * Hens scratch about the gardens; cats sit on doorsteps, wash and sleep, and one strolls the lanes; a dog or two trot their rounds with
 * their noses down and run up to the hero to bow, sit and wag; squirrels bound about the trees, stop to nibble, and run up into the crown
 * when he comes near. All of it is the view's: nothing here touches the sim or the save, and it uses the sim's grid only to walk where a
 * body could.
 *
 * Here is what each of them does and where it goes; how its body does it is `rigs/petPose.ts`, on the rigs of `rigs/pets.ts`, dressed
 * in their sculpts by the level's own dresser. One skinned body each, so an animal is two draws (it was up to fourteen).
 */

export type AnimalKind = PetKind
/** `idle`: at rest, doing something (`Beast.move.act`). A squirrel's `sit` is up in its crown, out of sight. */
type Mode = 'idle' | 'walk' | 'greet' | 'flee' | 'climb' | 'up' | 'sit' | 'down'

export interface Beast {
  kind: AnimalKind
  /** A cat that keeps to its doorstep. */
  sitter: boolean
  rig: Rig
  obj: Group
  x: number
  z: number
  /** How high up its tree a squirrel is, in metres. */
  y: number
  tx: number
  tz: number
  hx: number
  hz: number
  yaw: number
  mode: Mode
  /** Seconds left in the mode. */
  t: number
  /** A dog's wait before it greets the hero again. */
  cool: number
  /** A squirrel's tree. */
  tree: [number, number] | null
  seed: number
  /** Its speed as it goes now (m/s): it sets off and pulls up. */
  speed: number
  /** What its body is told (`petPose.ts`). */
  move: PetMove
}

/** The street's and the square's stones lie this high above the ground. */
const COBBLES = 0.025
/** A paw stands this far above what is under it, so its sole never flickers with it. */
const SOLE = 0.004
/** Farther off than this nobody sees it: it goes on, but its body is not posed (m from the hero). */
const FAR = 26

const WALKABLE = new Set([TC_GRASS, TC_STREET, TC_SQUARE, TC_YARD, TC_GROUND])
const PAVED = new Set([TC_STREET, TC_SQUARE])

/** What each does when it rests: the act, how long at least and at most, and how often beside the others. */
type Rest = readonly [act: PetAct, least: number, most: number, often: number]
const RESTS: Readonly<Record<AnimalKind, readonly Rest[]>> = {
  cat: [['sit', 4, 9, 3], ['wash', 7.2, 10.8, 3], ['lie', 7, 14, 2], ['none', 1.5, 3, 1]],
  dog: [['sniff', 2.5, 5, 4], ['sit', 3, 7, 2], ['scratch', 2.6, 5.2, 1.4], ['lie', 6, 12, 1], ['shake', 0.9, 0.9, 0.8], ['none', 1.5, 3, 1.5]],
  squirrel: [['none', 0.5, 1.6, 3], ['nibble', 2, 4.5, 3], ['upright', 0.8, 2, 2]],
  hen: [['peck', 2.2, 6.6, 4], ['rake', 1.5, 4.5, 2], ['none', 0.8, 2, 2]]
}
/** How hard each sets off and pulls up (m/s²), and how fast it turns (rad/s). */
const LIMBER: Readonly<Record<AnimalKind, readonly [number, number]>> = { cat: [4, 4.5], dog: [5, 5], squirrel: [22, 14], hen: [5, 6] }

const angle = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a))
const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x))

export class TownAnimals {
  readonly root = new Group()
  readonly beasts: Beast[] = []
  private time = 0

  constructor(private readonly town: TownPlan, private readonly w: number, private readonly h: number, private readonly grid: Grid) {
    this.root.name = 'animals'
  }

  /** Build the town's animals: fewer on a weak device. */
  populate(low: boolean, seed: number): void {
    const t = this.town
    let s = seed >>> 0
    const rnd = (): number => {
      s = (s + 0x6d2b79f5) >>> 0
      let x = Math.imul(s ^ (s >>> 15), 1 | s)
      x ^= x + Math.imul(x ^ (x >>> 7), 61 | x)
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296
    }
    const cats = PET_COATS.cat, dogsCoats = PET_COATS.dog
    const big = this.w >= 60
    const mountain = t.style === 'mountain'
    // Hens about the gardens and the hay, white ones and red ones.
    const homes: Array<[number, number]> = []
    for (const p of t.props) if (p.kind === 'garden' || p.kind === 'hay' || p.kind === 'cart') homes.push([p.x, p.z + 1.2])
    const hens = mountain ? 0 : low ? 2 : 4
    for (let i = 0; i < hens && homes.length; i++) {
      const [x, z] = homes[(i * 3) % homes.length]!
      if (!this.open(x, z)) continue
      this.add('hen', PET_COATS.hen[i % 3 === 1 ? 1 : 0]!, x, z, i * 0.7)
    }
    // Cats on doorsteps (and one that strolls the lanes).
    const doors = t.houses.filter(h => !h.inside && (h.kind === 'cottage' || h.kind === 'townhouse'))
    const sitters = Math.min(doors.length, low ? 1 : big ? 3 : 2)
    for (let i = 0; i < sitters; i++) {
      const h = doors[Math.floor(((i + 0.5) / sitters) * doors.length)]!
      const x = (h.doorI + 0.5) * CELL + 0.75
      const z = (h.j0 + h.cd) * CELL + 0.15
      const b = this.add('cat', mountain && i === 0 ? 'grey' : cats[Math.floor(rnd() * cats.length)]!, x, z, rnd() * 10)
      b.sitter = true
      b.yaw = 0.5 - rnd()
      this.rest(b, i % 2 ? 'lie' : 'sit', 5 + rnd() * 6)
    }
    const sq = t.square
    const mid: [number, number] = [((sq.i0 + sq.i1 + 1) / 2) * CELL, ((sq.j0 + sq.j1 + 1) / 2) * CELL]
    if (!low) {
      const p = this.spotNear(mid[0] + 6, mid[1] + 2, rnd)
      if (p) this.add('cat', cats[Math.floor(rnd() * cats.length)]!, p[0], p[1], rnd() * 10)
    }
    // A dog or two about the square and the streets.
    const dogs = big && !low ? 2 : 1
    for (let i = 0; i < dogs; i++) {
      const p = this.spotNear(mid[0] + (i ? -10 : 3), mid[1] + (i ? 1 : 3), rnd)
      if (p) this.add('dog', dogsCoats[(Math.floor(rnd() * dogsCoats.length) + i) % dogsCoats.length]!, p[0], p[1], rnd() * 10)
    }
    // Squirrels, one to a tree, spread along the town.
    const trees = t.props.filter(p => p.kind === 'tree').sort((a, b) => a.x - b.x)
    const nsq = Math.min(trees.length, low ? 2 : big ? 4 : 3)
    for (let i = 0; i < nsq; i++) {
      const tr = trees[Math.floor(((i + 0.5) / nsq) * trees.length)]!
      const p = this.spotNear(tr.x, tr.z + 0.9, rnd, 2)
      if (!p) continue
      const b = this.add('squirrel', '', p[0], p[1], rnd() * 10)
      b.tree = [tr.x, tr.z]
    }
    // Each in its first pose where it stands, before anybody sees it.
    for (const b of this.beasts) this.show(b)
  }

  private cellAt(x: number, z: number): number {
    const i = Math.floor(x / CELL), j = Math.floor(z / CELL)
    return i < 0 || j < 0 || i >= this.w || j >= this.h ? -1 : this.town.cell[j * this.w + i]!
  }

  /** A walkable town cell at a point. */
  private open(x: number, z: number): boolean {
    const i = Math.floor(x / CELL)
    const j = Math.floor(z / CELL)
    if (i < 1 || j < 1 || i >= this.w - 1 || j >= this.h - 1) return false
    return WALKABLE.has(this.town.cell[j * this.w + i]!)
  }

  /** Can it walk straight from a to b, over the town's open ground? */
  private canWalk(ax: number, az: number, bx: number, bz: number): boolean {
    if (!this.open(bx, bz) || !hasWalkLine(this.grid, ax, az, bx, bz)) return false
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.6)
    for (let k = 1; k < n; k++) if (!this.open(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n)) return false
    return true
  }

  /** An open point near (x, z), searching outward. */
  private spotNear(x: number, z: number, rnd: () => number, reach = 6): [number, number] | null {
    for (let k = 0; k < 40; k++) {
      const r = (k / 40) * reach
      const a = rnd() * Math.PI * 2
      const px = x + Math.cos(a) * r
      const pz = z + Math.sin(a) * r
      if (this.open(px, pz)) return [px, pz]
    }
    return null
  }

  private add(kind: AnimalKind, coat: string, x: number, z: number, clock: number): Beast {
    const rig = makePet(kind, coat)
    const move = petMove(PET_SCALE[kind])
    const b: Beast = {
      kind, sitter: false, rig, obj: rig.root, x, z, y: 0, tx: x, tz: z, hx: x, hz: z, yaw: clock, mode: 'idle', t: 1 + (clock % 2), cool: 0, tree: null, seed: clock, speed: 0, move
    }
    // Each paw stands on what is under ITSELF: on a street that climbs the leading paws reach up to it, and at its kerb onto the stones.
    move.ground = (lx, lz) => {
      const s = Math.sin(b.yaw), c = Math.cos(b.yaw)
      const px = b.x + lx * c + lz * s, pz = b.z - lx * s + lz * c
      return groundAt(px, pz) - groundAt(b.x, b.z) + SOLE + (PAVED.has(this.cellAt(px, pz)) ? COBBLES : 0)
    }
    rig.root.name = `animal-${kind}`
    this.root.add(rig.root)
    this.beasts.push(b)
    return b
  }

  /** Begin a rest: this, or whatever it feels like (not what it did last). */
  private rest(b: Beast, act?: PetAct, secs?: number): void {
    b.mode = 'idle'
    if (act === undefined) {
      const all = RESTS[b.kind].filter(r => r[0] !== b.move.act && !(b.sitter && r[0] === 'none'))
      let roll = Math.random() * all.reduce((n, r) => n + r[3], 0)
      const r = all.find(x => (roll -= x[3]) <= 0) ?? all[0]!
      act = r[0]
      secs = r[1] + Math.random() * (r[2] - r[1])
    }
    if (b.move.act !== act) { b.move.act = act; b.move.actT = 0 }
    b.t = secs ?? 2
  }

  /** It gets up and goes: a cat that lay or sat stretches first. */
  private setOff(b: Beast, mode: Mode, act: PetAct = 'none'): void {
    b.mode = mode
    b.t = 12
    if (b.move.act !== act) { b.move.act = act; b.move.actT = 0 }
  }

  /** Every frame: (px, pz) is the hero. */
  update(dt: number, px: number, pz: number): void {
    // A frame with no time in it (two rAF callbacks on one timestamp, as iOS delivers them) would make a speed of 0 / 0.
    if (!(dt > 0)) return
    const step = Math.min(dt, 1 / 20)
    this.time += step
    for (const b of this.beasts) {
      const m = b.move, yaw0 = b.yaw
      b.t -= step
      b.cool -= step
      m.actT += step
      m.look = m.glad = 0
      m.lookX = 0
      const near = Math.hypot(px - b.x, pz - b.z)
      if (b.kind === 'hen') this.hen(b, step, px, pz, near)
      else if (b.kind === 'cat') this.cat(b, step, px, pz, near)
      else if (b.kind === 'dog') this.dog(b, step, px, pz, near)
      else this.squirrel(b, step, near)
      if (b.mode === 'idle' || b.mode === 'sit') b.speed = 0
      m.speed = b.speed
      m.yawRate += (angle(b.yaw - yaw0) / step - m.yawRate) * Math.min(1, step * 12)
      if (b.obj.visible && near < FAR) this.show(b)
      else if (b.obj.visible) b.obj.position.set(b.x, groundAt(b.x, b.z), b.z)
    }
  }

  /** Its body where and as it is now. */
  private show(b: Beast): void {
    const o = b.obj
    if (b.mode === 'up' || b.mode === 'down') {
      // On the bark, belly to it: head up, or head first down again.
      o.position.set(b.x, groundAt(b.tree![0], b.tree![1]) + b.y, b.z)
      o.rotation.set(b.mode === 'up' ? -Math.PI / 2 : Math.PI / 2, b.yaw, 0, 'YXZ')
      const g = b.move.ground
      b.move.ground = null
      posePet(b.rig, b.kind, b.move, this.time, b.seed)
      b.move.ground = g
      return
    }
    o.position.set(b.x, groundAt(b.x, b.z), b.z)
    o.rotation.set(0, b.yaw, 0, 'YXZ')
    posePet(b.rig, b.kind, b.move, this.time, b.seed)
  }

  private turnTo(b: Beast, yaw: number, dt: number, k = 1): number {
    const d = angle(yaw - b.yaw), most = LIMBER[b.kind][1] * k * dt
    b.yaw += clamp(d * Math.min(1, dt * 14), -most, most)
    return Math.abs(d)
  }

  /** Walk toward (tx, tz) at up to `pace`; true when there. It turns first, sets off, and pulls up before it stands. */
  private walk(b: Beast, dt: number, pace: number): boolean {
    const dx = b.tx - b.x
    const dz = b.tz - b.z
    const d = Math.hypot(dx, dz)
    if (d < 0.04) { b.speed = 0; return true }
    const off = this.turnTo(b, Math.atan2(dx, dz), dt)
    const acc = LIMBER[b.kind][0]
    const want = Math.min(pace * Math.max(0, Math.cos(Math.min(off, Math.PI / 2))), Math.sqrt(2 * acc * d) + 0.12)
    b.speed += clamp(want - b.speed, -acc * 2 * dt, acc * dt)
    const s = Math.min(d, dt * b.speed)
    b.x += (dx / d) * s
    b.z += (dz / d) * s
    return false
  }

  /** Somewhere to go within `r` of home it can walk to in a line. */
  private wander(b: Beast, r: number, min = 0): boolean {
    for (let k = 0; k < 8; k++) {
      const a = Math.random() * Math.PI * 2
      const d = min + Math.random() * (r - min)
      const nx = b.hx + Math.cos(a) * d
      const nz = b.hz + Math.sin(a) * d
      if (Math.hypot(nx - b.x, nz - b.z) < 0.5) continue
      if (this.canWalk(b.x, b.z, nx, nz)) { b.tx = nx; b.tz = nz; return true }
    }
    return false
  }

  /** Out of his way: `far` metres straight from him, or to either side of that. */
  private away(b: Beast, px: number, pz: number, far: number): boolean {
    const a0 = Math.atan2(b.x - px, b.z - pz)
    for (const da of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
      const nx = b.x + Math.sin(a0 + da) * far, nz = b.z + Math.cos(a0 + da) * far
      if (this.canWalk(b.x, b.z, nx, nz)) { b.tx = nx; b.tz = nz; return true }
    }
    return false
  }

  /** Its eyes on a point: from its own heading, `up` metres above its own head. */
  private look(b: Beast, x: number, z: number, up = 0): void {
    b.move.look = 1
    b.move.lookY = clamp(angle(Math.atan2(x - b.x, z - b.z) - b.yaw), -1.2, 1.2)
    b.move.lookX = Math.atan2(up, Math.max(0.6, Math.hypot(x - b.x, z - b.z)))
  }

  private hen(b: Beast, dt: number, px: number, pz: number, near: number): void {
    if (near < 1.3 && b.mode !== 'flee' && this.away(b, px, pz, 2.2)) this.setOff(b, 'flee')
    if (b.mode === 'flee' || b.mode === 'walk') {
      if (this.walk(b, dt, PET_PACE.hen[b.mode === 'flee' ? 1 : 0]) || b.t < 0) this.rest(b)
      return
    }
    if (near < 3) this.look(b, px, pz)
    if (b.t <= 0) { if (Math.random() < 0.6 && this.wander(b, 2.2)) this.setOff(b, 'walk'); else this.rest(b) }
  }

  private cat(b: Beast, dt: number, px: number, pz: number, near: number): void {
    const m = b.move
    if (b.sitter) {
      // On its step: washes, sleeps, watches the hero go by.
      if (near < 5) {
        this.look(b, px, pz, 0.7)
        if (near < 2.6 && m.act !== 'sit') this.rest(b, 'sit', 4)
      }
      if (b.t <= 0) this.rest(b)
      return
    }
    // A cat out for a stroll keeps out of reach.
    if (near < 2.2 && b.mode !== 'flee' && this.away(b, px, pz, 3)) this.setOff(b, 'flee')
    if (b.mode === 'walk' || b.mode === 'flee') {
      if (this.walk(b, dt, PET_PACE.cat[b.mode === 'flee' ? 1 : 0]) || b.t < 0) this.rest(b)
      return
    }
    if (near < 5) this.look(b, px, pz, 0.7)
    if (b.t > 0) return
    // Up again: a long stretch first, if it sat or lay.
    if (m.act === 'lie' || m.act === 'sit' || m.act === 'wash') this.rest(b, 'stretch', 1.7)
    else if (this.wander(b, 8, 2)) this.setOff(b, 'walk')
    else this.rest(b)
  }

  private dog(b: Beast, dt: number, px: number, pz: number, near: number): void {
    const m = b.move
    const fromHome = Math.hypot(px - b.hx, pz - b.hz)
    // The hero is about: over to him, a bow, then he sits at his feet and wags.
    if (b.mode !== 'greet' && b.cool <= 0 && near < 7 && fromHome < 16) { this.setOff(b, 'greet'); b.t = 9 }
    if (b.mode === 'greet') {
      m.glad = 1
      this.look(b, px, pz, 1)
      const ax = b.x - px
      const az = b.z - pz
      const l = Math.hypot(ax, az) || 1
      const gx = px + (ax / l) * 1.15
      const gz = pz + (az / l) * 1.15
      if (Math.hypot(gx - b.tx, gz - b.tz) > 0.4) {
        if (this.canWalk(b.x, b.z, gx, gz)) { b.tx = gx; b.tz = gz } else { b.tx = b.x; b.tz = b.z }
      }
      const seated = m.act === 'bow' || m.act === 'sit'
      if (near < (seated ? 2.1 : 1.45) || (!seated && this.walk(b, dt, PET_PACE.dog[1]))) {
        b.speed = 0
        this.turnTo(b, Math.atan2(px - b.x, pz - b.z), dt)
        if (!seated) { m.act = 'bow'; m.actT = 0 } else if (m.act === 'bow' && m.actT > 1.5) { m.act = 'sit'; m.actT = 0 }
      } else if (seated) { m.act = 'none'; m.actT = 0 }
      if (b.t <= 0 || near > 9) { b.cool = 22 + Math.random() * 10; this.rest(b, 'shake', 0.9) }
      return
    }
    if (b.mode === 'walk') {
      // His rounds: at a trot, or slowly with his nose along the ground.
      const nosing = m.act === 'sniff'
      if (this.walk(b, dt, nosing ? 0.7 : PET_PACE.dog[0] * (b.seed % 1 > 0.5 ? 1.7 : 1.35)) || b.t < 0) this.rest(b)
      return
    }
    if (near < 6) this.look(b, px, pz, 1)
    if (b.t <= 0) {
      if (Math.random() < 0.6 && this.wander(b, 12, 3)) this.setOff(b, 'walk', Math.random() < 0.4 ? 'sniff' : 'none')
      else this.rest(b)
    }
  }

  private squirrel(b: Beast, dt: number, near: number): void {
    const tree = b.tree!
    // On the trunk: the side the camera sees, back out, belly to the bark.
    const tx = tree[0]
    const tz = tree[1] + 0.2
    if ((b.mode === 'idle' || b.mode === 'walk') && near < 4) { this.setOff(b, 'climb'); b.tx = tx; b.tz = tz }
    switch (b.mode) {
      case 'climb':
        // A dash to the foot of its tree, then up.
        if (this.walk(b, dt, PET_PACE.squirrel[1]) || b.t < 0) { b.mode = 'up'; b.x = tx; b.z = tz; b.yaw = Math.PI; b.y = 0.12 }
        break
      case 'up':
        b.speed = 1.9
        b.y += dt * b.speed
        if (b.y > 1.15) { b.mode = 'sit'; b.t = 3; b.obj.visible = false }
        break
      case 'sit':
        // Up in the crown, out of sight, until the hero has gone.
        if (near > 6.5 && b.t <= 0) { b.mode = 'down'; b.obj.visible = true; b.yaw = 0 } else if (near <= 6.5) b.t = 3
        break
      case 'down':
        b.speed = 1.3
        b.y -= dt * b.speed
        // At the foot of the trunk it lands level, not nose-first in the ground (#161), a step out from the bark.
        if (b.y <= 0.25) { b.y = 0; b.z = tree[1] + 0.42; this.rest(b, 'none', 0.8) }
        break
      case 'walk':
        if (this.walk(b, dt, PET_PACE.squirrel[0]) || b.t < 0) this.rest(b)
        break
      default:
        if (b.t <= 0) {
          b.hx = tree[0]
          b.hz = tree[1] + 0.4
          if (Math.random() < 0.55 && this.wander(b, 3.5, 1)) this.setOff(b, 'walk'); else this.rest(b)
        }
    }
  }

  /** Every animal, for the z-fighting test (at its home). */
  get objects(): Array<{ obj: Object3D; x: number; z: number }> {
    return this.beasts.map(b => ({ obj: b.obj, x: b.x, z: b.z }))
  }

  /** What each holds of its own on the GPU (its body is the template's). */
  dispose(): void {
    for (const b of this.beasts) {
      b.rig.material.dispose()
      b.obj.traverse((o) => { (o as Object3D & { skeleton?: Skeleton }).skeleton?.dispose() })
    }
  }
}
