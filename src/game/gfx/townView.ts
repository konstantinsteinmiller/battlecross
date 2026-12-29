import { hasPart, setTownParts, stamp, type TownParts } from './sculpt/townParts'
import { Group, Mesh, MeshBasicMaterial, type BufferGeometry, type Material, type Object3D, type Scene, type ShaderMaterial } from 'three'
import type { Slice } from '../engine/slicer'
import { sceneQuality } from '../engine/quality'
import { CELL, SOLID_THIN, setBlocks, type Block } from '../sim/grid'
import { BED_TOP, FIELD_HALF, HOE_STAND, TC_DOOR, thinBlocks, townRoomAt, type TownPlan } from '../sim/town'
import { clearOfFurniture, townLife, townPose, type TownPoseView } from '../sim/townLife'
import type { ZonePlan } from '../sim/zoneGen'
import type { Sim } from '../sim/world'
import type { Unit } from '../sim/types'
import { Mesher, newKit, type Kit } from './archKit'
import { celVC, glowVC, outlineMat, rigOutline, rigToon, setCelOpacity, setOutlineOpacity, type CelMaterial } from './cel'
import { groundAt } from './ground'
import { buildHouse, roomPropsOf, type HouseOut } from './houses'
import { furnitureBlocks } from './roomLayout'
import { handProp } from './rigs/handProps'
import { EMPTY_HANDED, STOW_S, TWO_HANDED, holdThing, stowWeapon, unstow } from './rigs/townHold'
import { loopBeat, townLoop, type LoopClip } from './rigs/townClips'
import type { RigView } from './rigs'
import { Bubbles, Puffs } from './townFx'
import { buildFences, buildPaving, buildProp, buildTownStone, type PropCtx } from './townProps'
import type { Particles } from './particles'
import type { HandProp } from '../sim/townLife'
import { markStill, splitByTile } from './cull'
import { TownAnimals } from './townAnimals'

/**
 * ─── A town in the view (roadmap #41, #42) ───────────────────────────────────
 *
 * Builds what `sim/town.ts` planned — houses, props, fences, cobbles — merged
 * per quarter of the town into a few draws, and keeps it alive:
 *
 *   • the dollhouse cut: the front wall, upper storey and roof of the house
 *     the hero stands in (or talks into) fade and lift away, so the fixed
 *     camera sees the room and whoever works in it;
 *   • chimney smoke, the forge's embers, the lamps' glow;
 *   • townspeople's loops (`rigs/townClips.ts`), what they hold
 *     (`rigs/handProps.ts`), the beats of their work (sparks off the anvil, a
 *     puff of the pipe, a dummy rocking from a blow) and their emote bubbles;
 *   • its animals (`townAnimals.ts`): chickens, cats, dogs and squirrels.
 *
 * Nothing here decides anything: the sim says what everybody does.
 */

/** Side of a merged quarter of the town, metres: an instanced or merged mesh is culled as a whole. */
const CHUNK = 20

/** How long a hand takes to take a thing up or put it away (s). */
/** Where a hoe comes down, before the feet of whoever swings it (m): just inside the end of the field's strip. */
const HOE_AT = HOE_STAND - FIELD_HALF + 0.36
const HOLD_S = 0.3

interface Cut {
  house: number
  group: Group
  /** The room's furniture, and where its door is. */
  room: Group | null
  /** The room's small things (shown only while the front is lifted). */
  clutter: Group | null
  dx: number
  dz: number
  mat: CelMaterial
  line: ShaderMaterial
  glow: MeshBasicMaterial
  a: number
}

interface Person {
  held: Mesh | null
  /** What it is, how it is held (the loop's name, the hand), and how far the arm is on it (0..1: it comes and goes smoothly). */
  kind: HandProp
  pose: string
  left: boolean
  /** How far into the loop it was last held (put away, it stays there). */
  f: number
  w: number
  /** What it should be holding now ('': nothing), and in which hand. */
  want: HandProp
  wantLeft: boolean
  /** At work that takes both hands, with a weapon to put on the back for it. */
  away: boolean
  loop: LoopClip | null
  t: number
  scaled: boolean
}

interface Dummy {
  obj: Group
  x: number
  z: number
  /** Rock angle and its speed (a spring). */
  w: number
  dw: number
  dir: number
}

/** A house's front, upper storey and roof at opacity `a`. */
const lid = (c: Cut, a: number): void => {
  setCelOpacity(c.mat, a)
  setOutlineOpacity(c.line, a)
  const tr = a < 0.999
  if (c.glow.transparent !== tr) { c.glow.transparent = tr; c.glow.depthWrite = !tr; c.glow.needsUpdate = true }
  c.glow.opacity = a
  c.group.visible = a > 0.01
  // It lifts a little as it goes, so the eye reads it as a lid coming off.
  c.group.position.y = (1 - a) * (1 - a) * 0.8
}

export class TownView {
  readonly root = new Group()
  private owned: BufferGeometry[] = []
  private mats: Material[] = []
  private cuts: Cut[] = []
  private chimneys: Array<[number, number, number]> = []
  private forges: Array<[number, number, number]> = []
  private dummies: Dummy[] = []
  private zoo: TownAnimals | null = null
  private people = new Map<number, Person>()
  private puffs: Puffs
  private bubbles: Bubbles
  private smokeT = 0
  private low = sceneQuality() === 'low'
  /** The house the cut is open on (-1: none). */
  open = -1

  private constructor(private readonly plan: ZonePlan, private readonly town: TownPlan, private readonly sim: Sim, private readonly particles: Particles) {
    this.puffs = new Puffs(this.low ? 32 : 110)
    this.bubbles = new Bubbles(16)
    this.root.add(this.puffs.mesh, this.bubbles.mesh)
  }

  /** Build a town's view, time-sliced. */
  static async build(plan: ZonePlan, sim: Sim, scene: Scene, slice: Slice, particles: Particles, parts: TownParts | null = null): Promise<TownView> {
    // The sculpted parts are there only while a town is built: nothing outside towns is made of them (#311 is to come).
    setTownParts(parts)
    try { return await TownView.put(plan, sim, scene, slice, particles) } finally { setTownParts(null) }
  }

  private static async put(plan: ZonePlan, sim: Sim, scene: Scene, slice: Slice, particles: Particles): Promise<TownView> {
    const t = plan.town!
    const v = new TownView(plan, t, sim, particles)
    const ctx: PropCtx = { style: t.style, ruined: t.ruined, low: v.low, gy: groundAt }
    const nx = Math.ceil((plan.w * CELL) / CHUNK)
    const nz = Math.ceil((plan.h * CELL) / CHUNK)
    const kits: Kit[] = []
    for (let k = 0; k < nx * nz; k++) kits.push(newKit())
    const kitAt = (x: number, z: number): Kit => kits[Math.min(nz - 1, Math.max(0, Math.floor(z / CHUNK))) * nx + Math.min(nx - 1, Math.max(0, Math.floor(x / CHUNK)))]!

    // ── Houses ──
    const blocks: Block[] = []
    for (let hi = 0; hi < t.houses.length; hi++) {
      const h = t.houses[hi]!
      const x = (h.i0 + h.cw / 2) * CELL
      const z = (h.j0 + h.cd / 2) * CELL
      const owner = t.people.find(p => p.npc && p.npc === h.owner)
      const out: HouseOut = buildHouse(kitAt(x, z), h, { style: t.style, ruined: t.ruined, low: v.low, x, y: groundAt(x, z), z, job: owner?.job ?? (h.owners.length ? undefined : undefined), cls: h.cls, inRoom: h.inside ? roomPropsOf(t, hi) : undefined })
      v.chimneys.push(...out.chimneys)
      if (out.forge) v.forges.push(out.forge)
      if (out.cut) v.addCut(hi, out.cut, out.room, out.clutter, (h.doorI + 0.5) * CELL, (h.j0 + h.cd) * CELL)
      if (out.layout) blocks.push(...furnitureBlocks(out.layout, x, z))
      blocks.push(...out.jambs)
      if ((hi & 1) === 1) await slice()
    }
    // The furniture stops the hero (roadmap #84): the room layout keeps its ways open.
    // (And what is thinner than its cell stops a body only where it stands: lanterns, rail fences.)
    const thin = thinBlocks(t)
    blocks.push(...thin.blocks)
    setBlocks(sim.grid, blocks)
    for (const k of thin.cells) sim.grid.solid[k]! |= SOLID_THIN
    clearOfFurniture(sim)
    // ── Props, fences, the yards' dummies ──
    for (const p of t.props) {
      if (p.kind === 'dummy' || p.kind === 'stone') v.addDummy(p.x, p.z, p.rot, p.kind === 'stone', t.ruined)
      buildProp(kitAt(p.x, p.z), p, ctx)
    }
    await slice()
    // Fences go into the kit of where they stand; one pass per quarter keeps them together.
    const fences = newKit()
    buildFences(fences, t, plan.w, plan.h, ctx)
    buildTownStone(fences, t, plan.w, plan.h, ctx)
    v.addKit(fences, true, 'fences', true)
    await slice()
    for (const k of kits) v.addKit(k, true)
    await slice()
    // ── The cobbles ──
    const paving = new Mesher()
    buildPaving(paving, plan, t, ctx, plan.seed)
    if (!paving.empty) {
      const all = paving.build()
      v.owned.push(all)
      for (const g of splitByTile(all, CHUNK)) {
        if (g !== all) v.owned.push(g)
        const m = markStill(new Mesh(g, celVC()))
        m.renderOrder = -1
        m.name = 'paving'
        v.root.add(m)
      }
    }
    // ── Its animals (roadmap #97); a burnt town has none ──
    if (!t.ruined) {
      v.zoo = new TownAnimals(t, plan.w, plan.h, sim.grid)
      v.zoo.populate(v.low, plan.seed)
      v.root.add(v.zoo.root)
    }
    scene.add(v.root)
    await slice()
    return v
  }

  /** A kit's lit, outline and glow meshes, culled by their boxes; `split`
   *  cuts a kit that spans the whole town (the fences) into quarters first. */
  private addKit(k: Kit, outline: boolean, name = 'town', split = false): void {
    const add = (all: BufferGeometry, mat: Material, label: string, order = 0): void => {
      this.owned.push(all)
      for (const g of split ? splitByTile(all, CHUNK) : [all]) {
        if (g !== all) this.owned.push(g)
        const m = markStill(new Mesh(g, mat))
        m.name = label
        m.renderOrder = order
        this.root.add(m)
      }
    }
    const lit = new Mesher().append(k.hull).append(k.detail)
    if (!lit.empty) add(lit.build(), celVC(), name)
    if (outline && !k.hull.empty) add(k.hull.welded(), outlineMat(), '', -1)
    if (!k.glow.empty) add(k.glow.build(), glowVC(), name + ':glow')
  }

  /** A house's front, upper storey and roof: their own materials, so they can fade. */
  private addCut(house: number, k: Kit, roomKit: Kit | null, clutterKit: Kit | null, dx: number, dz: number): void {
    const group = new Group()
    group.name = 'cut'
    const mat = rigToon()
    const line = rigOutline()
    const glow = new MeshBasicMaterial({ vertexColors: true, toneMapped: false })
    this.mats.push(mat, line, glow)
    const lit = new Mesher().append(k.hull).append(k.detail)
    if (!lit.empty) { const g = lit.build(); this.owned.push(g); group.add(new Mesh(g, mat)) }
    if (!k.hull.empty) { const g = k.hull.welded(); this.owned.push(g); const o = new Mesh(g, line); o.renderOrder = -1; group.add(o) }
    if (!k.glow.empty) { const g = k.glow.build(); this.owned.push(g); group.add(new Mesh(g, glow)) }
    this.root.add(group)
    let room: Group | null = null
    if (roomKit && (!roomKit.hull.empty || !roomKit.detail.empty)) {
      room = new Group()
      room.name = 'room'
      const lit = new Mesher().append(roomKit.hull).append(roomKit.detail)
      if (!lit.empty) { const g = lit.build(); this.owned.push(g); room.add(new Mesh(g, celVC())) }
      if (!roomKit.hull.empty) { const g = roomKit.hull.welded(); this.owned.push(g); const o = new Mesh(g, outlineMat()); o.renderOrder = -1; room.add(o) }
      if (!roomKit.glow.empty) { const g = roomKit.glow.build(); this.owned.push(g); room.add(new Mesh(g, glowVC())) }
      this.root.add(room)
    }
    // The room's small things: one more merged draw (two with their glow), only while the front is lifted.
    let clutter: Group | null = null
    if (clutterKit && (!clutterKit.hull.empty || !clutterKit.detail.empty || !clutterKit.glow.empty)) {
      clutter = new Group()
      clutter.name = 'clutter'
      const lit = new Mesher().append(clutterKit.hull).append(clutterKit.detail)
      if (!lit.empty) { const g = lit.build(); this.owned.push(g); clutter.add(new Mesh(g, celVC())) }
      if (!clutterKit.glow.empty) { const g = clutterKit.glow.build(); this.owned.push(g); clutter.add(new Mesh(g, glowVC())) }
      clutter.visible = false
      this.root.add(clutter)
    }
    this.cuts.push({ house, group, room, clutter, dx, dz, mat, line, glow, a: 1 })
  }

  private addDummy(x: number, z: number, rot: number, stone: boolean, ruined: boolean): void {
    const k = newKit()
    const h = k.hull
    if (hasPart(stone ? 'runeStone' : 'dummy')) stamp(k, stone ? 'runeStone' : 'dummy', stone ? {} : { a: '#dba93c', dim: ruined ? 0.6 : 1 })
    else if (stone) {
      // A standing stone with a rune.
      h.cyl(0, 0, 0, 0.32, 0.22, 1.45, 6, '#8a8078', '#9a9088')
      h.cyl(0, 1.45, 0, 0.22, 0.12, 0.18, 6, '#8a8078', '#a49a92')
      k.glow.box(-0.08, 0.7, 0.27, 0.08, 1.05, 0.29, '#ffb04a', 'b')
    } else {
      // A straw dummy on a post: a sack body, a head, arms of a cross-bar.
      h.cyl(0, 0, 0, 0.06, 0.06, 0.9, 6, '#7a5030')
      h.cyl(0, 0.75, 0, 0.26, 0.3, 0.62, 8, ruined ? '#6a5a40' : '#e2b850', '#c99a3a')
      h.ball(0, 1.58, 0, 0.21, ruined ? '#7a6a50' : '#f0d8a0', 7, 5)
      k.detail.beam(-0.5, 1.2, 0, 0.5, 1.2, 0, 0.08, '#7a5030', 0.08)
      for (const s of [-1, 1]) k.detail.ball(s * 0.5, 1.2, 0, 0.1, '#e2b850', 5, 3)
      k.detail.cyl(0, 0.95, 0, 0.305, 0.305, 0.06, 8, '#8a4a2a')
      k.detail.box(-0.1, 1.6, 0.18, -0.04, 1.66, 0.21, '#3a2a28', 'b')
      k.detail.box(0.04, 1.6, 0.18, 0.1, 1.66, 0.21, '#3a2a28', 'b')
      // A painted target on its chest.
      k.detail.cyl(0, 1.0, 0.26, 0.12, 0.12, 0.02, 8, '#c9483a', '#c9483a')
    }
    const obj = new Group()
    const lit = new Mesher().append(k.hull).append(k.detail).build()
    const line = k.hull.welded()
    this.owned.push(lit, line)
    obj.add(new Mesh(lit, celVC()))
    const o = new Mesh(line, outlineMat())
    o.renderOrder = -1
    obj.add(o)
    if (!k.glow.empty) { const g = k.glow.build(); this.owned.push(g); obj.add(new Mesh(g, glowVC())) }
    obj.position.set(x, groundAt(x, z) + 0.06, z)
    obj.rotation.y = rot + Math.PI / 2
    // A dummy is a head shorter than a person.
    if (!stone) obj.scale.setScalar(0.8)
    this.root.add(obj)
    this.dummies.push({ obj, x, z, w: 0, dw: 0, dir: 1 })
  }

  // ─── Every frame ───────────────────────────────────────────────────────────

  /** Before the units are posed. */
  begin(): void {
    this.bubbles.begin()
  }

  /**
   * A townsperson's frame, BEFORE `animate`: their loop, what they hold, the
   * beats of their work, their bubble.
   */
  pose(v: RigView, u: Unit, dt: number): void {
    const tp = townPose(this.sim, u.id)
    if (!tp) return
    let p = this.people.get(u.id)
    if (!p) { p = { held: null, kind: '', pose: 'stand', left: false, f: 0, w: 0, want: '', wantLeft: false, away: false, loop: null, t: 0, scaled: false }; this.people.set(u.id, p) }
    if (!p.scaled) { v.scale = tp.scale; p.scaled = true }
    const walking = u.anim === 'walk'
    // Which hand is free: the right unless it holds a weapon. An empty-handed
    // one turned east would hold a prop in the hand away from the camera (the
    // body hides it): it goes in the other hand then, the loop mirrored.
    // Work that takes both (a hoe, a broom): a staff goes on the back first, and comes back when it is done (`hold`).
    p.away = !walking && v.held !== 'none' && v.off === 'none' && (TWO_HANDED.has(tp.prop) || EMPTY_HANDED.has(tp.pose))
    if (v.stow > 0) unstow(v)
    const armed = v.held !== 'none' && !p.away
    const left = armed || (tp.prop !== '' && v.off === 'none' && Math.sin(u.facing) > 0.35)
    const free = !armed || v.off === 'none'
    const loop = walking ? null : townLoop(v.set, tp.pose, left && free && tp.prop !== '')
    const t0 = p.t
    const half = tp.pose === 'spar' && !tp.lead && loop ? loop.period / 2 : 0
    const t1 = tp.t + half
    v.loop = loop
    v.loopT = t1
    p.loop = loop
    p.t = t1
    // What goes in the free hand (`hold`, after the pose).
    p.want = walking || !free || (p.away && v.stow < 1) ? '' : tp.prop
    p.wantLeft = left
    if (p.want && (!p.held || p.kind === p.want && p.left === left)) { p.kind = p.want; p.left = left; p.pose = tp.pose }
    if (loop && !walking && t1 > t0 && t1 - t0 < 0.5) this.beat(v, u, tp, loop, t0, t1)
    if (tp.emote) this.bubbles.add(v.x, groundAt(v.x, v.z) + u.h * tp.scale + 0.85, v.z, tp.emote, tp.emoteT, tp.scale < 1 ? 0.85 : 1)
    void dt
  }

  /** AFTER `animate`: the thing in its place and the arm on it; put away, the arm goes back to the pose first. */
  hold(v: RigView, u: Unit, dt: number): void {
    const p = this.people.get(u.id)
    if (!p) return
    const on = p.want !== '' && p.want === p.kind && p.wantLeft === p.left
    p.w = Math.min(1, Math.max(0, p.w + (on ? dt : -dt) / HOLD_S))
    if (v.held !== 'none') v.stow = Math.min(1, Math.max(0, v.stow + (p.away ? dt : p.w > 0 ? 0 : -dt) / STOW_S))
    if (p.w <= 0) { p.held?.removeFromParent(); p.held = null; stowWeapon(v); return }
    if (p.held && p.held.userData.kind !== p.kind) { p.held.removeFromParent(); p.held = null }
    if (!p.held) { p.held = handProp(p.kind); p.held.userData.kind = p.kind }
    if (on && p.loop) p.f = (p.t / p.loop.period) % 1
    holdThing(v, p.held, p.kind, p.pose, p.f, p.left, p.w * p.w * (3 - 2 * p.w), p.kind === 'hoe' ? BED_TOP : 0)
    stowWeapon(v)
  }

  /** What lands on a beat of a loop. */
  private beat(v: RigView, u: Unit, tp: TownPoseView, loop: LoopClip, t0: number, t1: number): void {
    if (!loopBeat(loop, t0, t1)) return
    const fx = Math.sin(v.yaw)
    const fz = Math.cos(v.yaw)
    const ps = this.particles
    switch (tp.pose) {
      case 'hammer': {
        // Sparks off the anvil.
        const x = v.x + fx * 0.62
        const z = v.z + fz * 0.62
        for (let i = 0; i < (this.low ? 4 : 9); i++) {
          const a = Math.random() * Math.PI * 2
          const s = 1.5 + Math.random() * 2.5
          ps.emit({ x, y: 0.85, z, vx: Math.cos(a) * s, vy: 1.5 + Math.random() * 2.5, vz: Math.sin(a) * s, color: Math.random() < 0.5 ? '#ffd24a' : '#ff8a2a', size: 0.12, sizeEnd: 0.02, life: 0.35 + Math.random() * 0.25, gravity: 9 })
        }
        break
      }
      case 'forms':
      case 'spar':
      case 'cast': {
        // A tick on the dummy (or between the partners) and the dummy rocks.
        const x = v.x + fx * (tp.pose === 'spar' ? 0.65 : 0.85)
        const z = v.z + fz * (tp.pose === 'spar' ? 0.65 : 0.85)
        ps.emit({ x, y: 1.05, z, color: tp.pose === 'cast' ? v.color : '#fff6c8', size: tp.pose === 'cast' ? 0.5 : 0.3, sizeEnd: 0.05, life: 0.22 })
        for (let i = 0; i < 4; i++) ps.emit({ x, y: 1.05, z, vx: (Math.random() - 0.5) * 3, vy: Math.random() * 2, vz: (Math.random() - 0.5) * 3, color: tp.pose === 'cast' ? v.color : '#ffe9a8', size: 0.1, sizeEnd: 0.02, life: 0.3, gravity: 4 })
        for (const d of this.dummies) {
          if (Math.hypot(d.x - v.x, d.z - v.z) > 2.2) continue
          d.dw += 4.5
          d.dir = Math.atan2(d.x - v.x, d.z - v.z)
        }
        break
      }
      case 'tinker':
        ps.emit({ x: v.x + fx * 0.55, y: 1.0, z: v.z + fz * 0.55, vy: 1, color: '#4ff0c8', size: 0.14, sizeEnd: 0.02, life: 0.3 })
        break
      case 'hoe':
        // The blade in the bed's bare end: a little dust, and crumbs of earth thrown toward him.
        if (!this.low) {
          const x = v.x + fx * HOE_AT
          const z = v.z + fz * HOE_AT
          const y = groundAt(v.x, v.z) + BED_TOP
          this.puffs.emit(x, y + 0.03, z, 0, 0.3, 0, 0.13, 0.24, 0.5, 0.5, 0.37, 0.25)
          for (let i = 0; i < 6; i++) {
            const s = 0.3 + Math.random() * 0.7
            const a = (Math.random() - 0.5) * 1.1
            ps.emit({ x: x + fz * a * 0.1, y: y + 0.03, z: z - fx * a * 0.1, vx: -fx * s + fz * a, vy: 0.9 + Math.random() * 0.9, vz: -fz * s - fx * a, color: i % 2 ? '#6a4a30' : '#4f3622', size: 0.07, sizeEnd: 0.045, life: 0.32 + Math.random() * 0.12, gravity: 7 })
          }
        }
        break
      default:
        // A puff of the pipe.
        if (tp.prop === 'pipe' && !this.low) {
          const y = groundAt(v.x, v.z) + u.h * tp.scale * 0.9
          this.puffs.emit(v.x + fx * 0.2, y, v.z + fz * 0.2, fx * 0.15, 0.45, fz * 0.15, 0.12, 0.3, 1.6, 0.95, 0.95, 0.98)
          this.puffs.emit(v.x + fx * 0.25, y + 0.1, v.z + fz * 0.25, fx * 0.1, 0.5, fz * 0.1, 0.09, 0.25, 1.9, 0.95, 0.95, 0.98)
        }
    }
  }

  /** After the units: the cut, smoke, dummies, animals. `hx, hz`: the hero; `talk`: the unit he speaks to. */
  update(dt: number, hx: number, hz: number, talk: Unit | undefined, camX: number, camZ: number): void {
    const t = this.town
    // ── The dollhouse: open the house he is in, or talks into, or stands at the door of ──
    let open = townRoomAt(t, hx, hz).room
    if (open < 0 && talk) open = townRoomAt(t, talk.x, talk.z).room
    if (open < 0) {
      const i = Math.floor(hx / CELL)
      const j = Math.floor(hz / CELL)
      for (let k = 0; k < this.cuts.length; k++) {
        const h = t.houses[this.cuts[k]!.house]!
        if (i === h.doorI && j === h.j0 + h.cd && t.cell[(j - 1) * t.w + i] === TC_DOOR) { open = this.cuts[k]!.house; break }
      }
    }
    this.open = open
    for (const c of this.cuts) {
      const target = c.house === open ? 0 : 1
      c.a += Math.sign(target - c.a) * Math.min(Math.abs(target - c.a), dt * 4.5)
      const a = c.a
      lid(c, a)
      // The room is only seen through the open roof, or through the doorway from
      // its doorstep (from farther, the doorway shows a step of floor at most).
      if (c.room) c.room.visible = a < 0.999 || Math.abs(hx - c.dx) < 4 && hz - c.dz < 5 && hz - c.dz > -1
      if (c.clutter) c.clutter.visible = a < 0.999
    }
    // ── Smoke from the chimneys near the camera ──
    if (!this.low) {
      this.smokeT -= dt
      if (this.smokeT <= 0) {
        this.smokeT = 0.32
        for (const [x, y, z] of this.chimneys) {
          if (Math.abs(x - camX) > 22 || Math.abs(z - camZ) > 26) continue
          if (Math.random() < 0.35) continue
          this.puffs.emit(x + (Math.random() - 0.5) * 0.1, y, z, 0.05, 0.55 + Math.random() * 0.25, 0, 0.28, 0.65, 3 + Math.random(), 0.92, 0.9, 0.9)
        }
      }
      for (const [x, y, z] of this.forges) {
        if (Math.random() > dt * 3 || Math.abs(x - camX) > 20 || Math.abs(z - camZ) > 24) continue
        this.particles.emit({ x: x + (Math.random() - 0.5) * 0.5, y: y - groundAt(x, z), z: z + (Math.random() - 0.5) * 0.3, vy: 0.8 + Math.random(), color: Math.random() < 0.5 ? '#ffb02a' : '#ff6a1a', size: 0.1, sizeEnd: 0.02, life: 0.8 })
      }
    }
    this.puffs.update(dt)
    this.bubbles.end()
    // ── Dummies rock on a spring ──
    for (const d of this.dummies) {
      d.dw += (-d.w * 90 - d.dw * 7) * Math.min(dt, 1 / 30)
      d.w += d.dw * Math.min(dt, 1 / 30)
      d.obj.rotation.x = Math.cos(d.dir) * d.w * 0.12
      d.obj.rotation.z = -Math.sin(d.dir) * d.w * 0.12
    }
    // ── Animals ──
    this.zoo?.update(dt, hx, hz)
  }

  /**
   * Run `shoot` with the town as its map shows it (`gfx/townPicture.ts`): every roof on, no animals, smoke or bubbles. All of it
   * is put back before this returns.
   */
  asPicture(shoot: () => void): void {
    const away = [this.puffs.mesh, this.bubbles.mesh, ...(this.zoo ? [this.zoo.root] : [])]
    const was = away.map(o => o.visible)
    for (const o of away) o.visible = false
    const open = this.cuts.filter(c => c.a < 0.999)
    for (const c of open) lid(c, 1)
    try { shoot() } finally {
      for (const c of open) lid(c, c.a)
      away.forEach((o, k) => { o.visible = was[k]! })
    }
  }

  /** The animals at their places (the z-fighting test, the probes). */
  get animals(): Array<{ obj: Object3D; x: number; z: number }> { return this.zoo?.objects ?? [] }

  /** DEV probes: the town's people as the sim has them, and how one is posed. */
  people_(): ReturnType<typeof townLife> { return townLife(this.sim) }
  pose_(id: number): TownPoseView | undefined { return townPose(this.sim, id) }

  /** A unit's view is gone: forget what it held. */
  drop(id: number): void {
    const p = this.people.get(id)
    if (!p) return
    p.held?.removeFromParent()
    this.people.delete(id)
  }

  dispose(): void {
    this.root.removeFromParent()
    for (const g of this.owned) g.dispose()
    for (const m of this.mats) m.dispose()
    this.puffs.dispose()
    this.zoo?.dispose()
    this.bubbles.dispose()
  }
}
