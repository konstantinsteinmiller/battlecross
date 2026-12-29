import { SKILL_BY_ID } from '../data/skills'
import { Decals, DECAL } from './fxDecals'
import { elOf, elOfSkill, elOfType, FxKit, LOOK, type Body as Rider, type El, type KitHost } from './fxKit'
import { Cracker } from './cracker'
import { FireWave, type Sector } from './fireWave'
import { Phoenix } from './phoenix'
import { Lightning, MOST_PIECES, type BoltSpec } from './lightning'
import { landSpit, shedSpit, Spit, VENOM } from './spitFx'
import { Star, type StarSpec } from './star'
import { TimeBubble } from './timeBubble'
import { MOST_LINKS, Tethers, type TetherSpec } from './tether'
import { Props, type PropKind } from './fxProps'
import { drawCast, drawFx } from './skillFx'
import {
  AdditiveBlending, CircleGeometry, Color, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, NormalBlending,
  PlaneGeometry, SphereGeometry, Vector3, type Scene
} from 'three'
import type { DamageType, Projectile, SimEvent, Telegraph, Unit } from '../sim/types'
import { sceneQuality } from '../engine/quality'
import { fxLevel } from '../engine/effectsLadder'
import { fxLight, Particles, SHAPE, Sprites, type Shape } from './particles'
import { MARK, Telegraphs } from './telegraphs'
import { glowTexture, pillarTexture, softDisc } from './textures'
import { Trails } from './trails'
import { groundAt } from './ground'
import { LevelUpFx, type Follow } from './levelUpFx'
import { LootBeams } from './lootBeam'

/**
 * ─── Effects ─────────────────────────────────────────────────────────────────
 *
 * Everything that flashes, bursts, sweeps or glows. The sim says WHAT happened
 * (`SimEvent`); this turns it into light. A few pooled primitives carry all of
 * it, so a boss fight with meteors falling costs a fixed handful of draw calls
 * and allocates nothing per effect:
 *
 *   particles  one Points draw for every soft spark, ember and mote
 *   sprites    one instanced draw for every SHAPED one: the streak of a spark
 *              along its flight, a blade's cut mark, a blunt blow's star
 *   trails     one draw for every weapon's swing ribbon (`trails.ts`)
 *   telegraphs one instanced draw for every ground preview (`telegraphs.ts`)
 *   rings      shockwaves expanding on the ground
 *   arcs       the sweep of a blade or a cone of breath
 *   discs      ground fields, telegraphs' fills, craters
 *   beams      lines between two points (lasers, drains, dashes)
 *   orbs       projectiles and things falling from the sky
 *
 * Every blow lands with an IMPACT sized by its weight, shaped by its damage
 * type and thrown away from whoever dealt it (`impact`); a tick of damage
 * over time gets a small one of its own.
 */

/** What a blow of each damage type is drawn in. */
export const TYPE_COLOR: Record<DamageType, string> = {
  physical: '#ffffff', pierce: '#ffe9a8', fire: '#ff8a2a', frost: '#9fdcff', holy: '#fff2a8', poison: '#8dff5a',
  acid: '#c8ff4a', temporal: '#7fd8ff', beam: '#7ff4ff', shadow: '#c08aff', blood: '#ff4a6a', true: '#ffffff'
}

/** How a physical blow lands: an edge, a weight or a point. */
export type Blow = 'slash' | 'blunt' | 'pierce'

/** A target wears one full burst in this time (ms). */
const BURST_MS = 230

export interface ImpactOpts {
  x: number
  y: number
  z: number
  /** The way the blow travelled on the ground (unit length; 0, 0 if unknown). */
  dx: number
  dz: number
  type: DamageType
  blow: Blow
  heavy: boolean
  crit: boolean
  /** A tick of damage over time: a small effect, nothing else. */
  dot: boolean
  /** The target's radius, metres (a bigger body takes a bigger mark). */
  size: number
  toHero: boolean
  /** The skill that dealt it: the hit is drawn in its element. */
  skill?: string
  /** The struck unit: one full burst on it at a time (none given: every blow is drawn whole). */
  tgt?: number
  /** Draw it in this colour instead of the damage type's own. */
  color?: string
}

interface Pooled {
  mesh: Mesh
  mat: MeshBasicMaterial
  t: number
  dur: number
  active: boolean
}

const _n = new Vector3()
const _zAxis = new Vector3(0, 0, 1)

const basic = (additive: boolean, map = false): MeshBasicMaterial => new MeshBasicMaterial({
  color: 0xffffff, transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false,
  blending: additive ? AdditiveBlending : NormalBlending, map: map ? glowTexture() : null
})

/** Marks drawn by `Telegraphs.stamp`: no mesh of their own. */
interface Ring { x: number; z: number; y: number; r0: number; r1: number; t: number; dur: number; seed: number; color: Color }
interface Arc { x: number; z: number; a: number; r: number; half: number; breath: boolean; t: number; dur: number; color: Color }
/** Something standing on the ground for a while; `pillar`: the column of light over it, `light` how strong that is. */
interface Field { /** Fire that touches the next patch: one lane, no rim of its own. */ joined?: boolean; x: number; z: number; r: number; fx: string; foe: boolean; t: number; dur: number; color: Color; hex: string; pillar: Mesh | null; light: number; /** Its element, if somebody's: what rises off it. */ el?: El }
interface Disc extends Pooled { r: number }
interface Beam extends Pooled { w: number; seed: number }
interface Orb extends Pooled { x0: number; y0: number; z0: number; x1: number; y1: number; z1: number; trail: string; size: number; arc: number; kind: string; px: number; py: number; pz: number; el?: El }

/**
 * What a projectile is made of, built in layers the way a hand-made effect is:
 *
 *   energy  light: a soft halo, a body stretched along its flight with a
 *           white-hot head, a hot core, and for some a shape turning in it
 *   point   a thing with a tip (an arrow, a bullet, an icicle, a rocket): a
 *           needle along its flight and a glint on the point
 *   matter  a solid lump (a rock, a bomb, a flask): the mesh itself, opaque
 *           and tumbling, with a faint halo so it reads on dark ground
 *
 * Every one draws a RIBBON behind it (a short streak laid each frame along its
 * way and fading over a few frames: a continuous, tapering trail) and a WAKE
 * of its element (embers, smoke, frost, wisps of shadow, drops). It lands as
 * its element (`hit`) through the same `impact` as a blow.
 */
type Body = 'energy' | 'point' | 'matter' | 'slug' | 'soul'
type Wake = 'fire' | 'smoke' | 'frost' | 'shadow' | 'holy' | 'venom' | 'water' | 'arcane' | 'dust' | 'leaf' | 'blood' | 'air'
interface ShotLook {
  color: string
  size: number
  trail: string
  spark: string
  body: Body
  wake: Wake[]
  hit: DamageType
  blow?: Blow
  /** A shape that turns inside an energy body. */
  spin?: Shape
}
const SHOTS: Record<string, ShotLook> = {
  fireball: { color: '#ffb02a', size: 0.5, trail: '#ff6a1a', spark: '#ffd27a', body: 'energy', wake: ['fire', 'smoke'], hit: 'fire' },
  soul: { color: '#7f9cff', size: 0.34, trail: '#5a78ff', spark: '#e0f0ff', body: 'soul', wake: [], hit: 'holy' },
  aether: { color: '#7ff4ff', size: 0.26, trail: '#4ff0c8', spark: '#e8ffff', body: 'slug', wake: [], hit: 'beam' },
  bolt: { color: '#b8a8ff', size: 0.3, trail: '#8a6aff', spark: '#e8e0ff', body: 'energy', wake: ['arcane'], hit: 'beam', spin: SHAPE.star },
  bullet: { color: '#fff0c0', size: 0.2, trail: '#ffd27a', spark: '#ffffff', body: 'point', wake: ['air'], hit: 'pierce', blow: 'pierce' },
  arrow: { color: '#f4e8d0', size: 0.2, trail: '#e8dcc0', spark: '#ffffff', body: 'point', wake: ['air'], hit: 'pierce', blow: 'pierce' },
  spear: { color: '#d8c8a0', size: 0.3, trail: '#b8a878', spark: '#ffffff', body: 'point', wake: ['air'], hit: 'pierce', blow: 'pierce' },
  // The Bore Mole's drills (#251): a steel point with a spiral, dust in its wake.
  drill: { color: '#c8ccd8', size: 0.36, trail: '#8a8a98', spark: '#ffffff', body: 'point', wake: ['dust'], hit: 'pierce', blow: 'pierce' },
  rock: { color: '#b8b0a4', size: 0.28, trail: '#8a8278', spark: '#e8e2d8', body: 'matter', wake: ['dust'], hit: 'physical', blow: 'blunt' },
  ember: { color: '#ff8a2a', size: 0.36, trail: '#ff5a1a', spark: '#ffd27a', body: 'energy', wake: ['fire'], hit: 'fire' },
  shadow: { color: '#b06aff', size: 0.34, trail: '#6a2ad0', spark: '#e0b8ff', body: 'energy', wake: ['shadow'], hit: 'shadow', spin: SHAPE.claw },
  web: { color: '#f0f0ff', size: 0.3, trail: '#c8c8e8', spark: '#ffffff', body: 'matter', wake: ['air'], hit: 'poison' },
  water: { color: '#7fe8ff', size: 0.3, trail: '#3fc7e0', spark: '#e8ffff', body: 'energy', wake: ['water'], hit: 'poison', spin: SHAPE.bubble },
  holy: { color: '#fff2a8', size: 0.32, trail: '#ffd84a', spark: '#ffffff', body: 'energy', wake: ['holy'], hit: 'holy', spin: SHAPE.cross },
  rocket: { color: '#ffb04a', size: 0.36, trail: '#ff6a2a', spark: '#ffe0a8', body: 'point', wake: ['fire', 'smoke'], hit: 'fire' },
  blast: { color: '#7ff4ff', size: 0.5, trail: '#4fd8ff', spark: '#ffffff', body: 'energy', wake: ['arcane'], hit: 'beam', spin: SHAPE.ring },
  bomb: { color: '#3a3440', size: 0.42, trail: '#ff8a3a', spark: '#ffd27a', body: 'matter', wake: ['smoke', 'fire'], hit: 'fire', blow: 'blunt' },
  venom: { color: '#8dff5a', size: 0.4, trail: '#5fbf3a', spark: '#d8ffb8', body: 'energy', wake: ['venom'], hit: 'poison', spin: SHAPE.bubble },
  meteor: { color: '#ff7a1a', size: 0.9, trail: '#ff4a0a', spark: '#ffd27a', body: 'energy', wake: ['fire', 'smoke'], hit: 'fire' },
  icicle: { color: '#bfe6ff', size: 0.5, trail: '#7fc8ff', spark: '#ffffff', body: 'point', wake: ['frost'], hit: 'frost', blow: 'pierce' },
  geyser: { color: '#7fe8ff', size: 0.5, trail: '#3fc7e0', spark: '#ffffff', body: 'energy', wake: ['water'], hit: 'frost', spin: SHAPE.bubble },
  curse: { color: '#b06aff', size: 0.5, trail: '#6a2ad0', spark: '#e0b8ff', body: 'energy', wake: ['shadow'], hit: 'shadow', spin: SHAPE.claw },
  roots: { color: '#7a5a3a', size: 0.4, trail: '#5fae4a', spark: '#c8ff9a', body: 'matter', wake: ['leaf'], hit: 'physical', blow: 'blunt' },
  flask: { color: '#ff4a6a', size: 0.3, trail: '#c8283a', spark: '#ffb8c8', body: 'matter', wake: ['blood'], hit: 'blood' }
}
/** Every kind of projectile the effects know (the effects bench shoots them all). */
export const SHOT_KINDS = Object.keys(SHOTS)

/** What a shot IS: a solid thing drawn along its way (`fxProps.ts`). `point`: it stands along y and flies tip first; `roll`: turns a second. */
interface ShotThing { kind: PropKind; size: number; point?: boolean; yaw?: number; roll?: number; tumble?: number; flat?: boolean; tint?: string; glow?: number }
const THING_OF_SHOT: Readonly<Record<string, ShotThing>> = {
  arrow: { kind: 'arrow', size: 1, glow: 0.3 }, spear: { kind: 'lance', size: 1.2, glow: 0.3 }, drill: { kind: 'lance', size: 1.2, roll: 12, tint: '#c8ccd8', glow: 0.2 },
  rock: { kind: 'rock', size: 0.75, tumble: 8, glow: 0 }, bomb: { kind: 'bomb', size: 0.85, tumble: 5, glow: 0.2 }, rocket: { kind: 'rocket', size: 0.85, roll: 5, glow: 0.4 },
  flask: { kind: 'flask', size: 0.75, tumble: 8, glow: 0.5 }, icicle: { kind: 'crystal', size: 1.1, point: true, glow: 0.8 }, roots: { kind: 'root', size: 0.9, tumble: 6 },
  venom: { kind: 'drop', size: 0.85, point: true, glow: 0.6 }, water: { kind: 'drop', size: 0.75, point: true, glow: 0.7 }, geyser: { kind: 'drop', size: 0.9, point: true, glow: 0.7 },
  meteor: { kind: 'rock', size: 1.7, tumble: 5, tint: '#6a4034', glow: 0.3 }
}
const THING_OF_SKILL: Readonly<Record<string, ShotThing>> = {
  starFan: { kind: 'star', size: 0.95, flat: true, yaw: 22, glow: 0.7 }, echoBolt: { kind: 'hand', size: 1.05, point: true, glow: 0.9 }, echoVolley: { kind: 'gear', size: 0.7, yaw: 6, glow: 0.9 },
  sharpNote: { kind: 'note', size: 1.1, glow: 0.9 }, boulderRoll: { kind: 'rock', size: 2, tumble: 9, tint: '#9a7a54', glow: 0 }, rimeLance: { kind: 'crystal', size: 1.7, point: true, glow: 0.8 },
  sunbolt: { kind: 'sun', size: 1, roll: 8, glow: 1 }, galeArrow: { kind: 'arrow', size: 1.5, glow: 0.6 }, piercingGale: { kind: 'arrow', size: 1.8, glow: 0.7 }, galeSpirits: { kind: 'arrow', size: 1, glow: 0.7 },
  shockGrenade: { kind: 'bomb', size: 0.9, tumble: 6, glow: 0.4 }, exoSuit: { kind: 'rocket', size: 0.9, roll: 5, glow: 0.4 },
  droneSwarm: { kind: 'rocket', size: 0.7, roll: 5, glow: 0.5 }, hexBolt: { kind: 'skull', size: 0.8, glow: 0.8 }
}
const shotOf = (fx: string): ShotLook => SHOTS[fx] ?? SHOTS.bolt!
const _ink = new Color()
const inks = new Map<string, string>()
/** A colour's ink: the deep tone drawn UNDER a light (plain alpha), so on snow
 *  or a pale floor, where added light is only more white, the colour still shows. */
const inkOf = (c: string): string => {
  let k = inks.get(c)
  if (!k) {
    _ink.set(c)
    const hsl = { h: 0, s: 0, l: 0 }
    _ink.getHSL(hsl)
    k = '#' + _ink.setHSL(hsl.h, Math.min(1, hsl.s * 1.1 + 0.15), Math.min(0.42, hsl.l * 0.55)).getHexString()
    inks.set(c, k)
  }
  return k
}
/** A thing in flight with no kind of its own (a mote a prop throws): light in its colours. */
const moteLook = (color: string, trail: string, size: number): ShotLook =>
  ({ color, size, trail, spark: '#ffffff', body: 'energy', wake: ['arcane'], hit: 'beam' })

/** A bolt in each element's own colours. */
const OWN_TRAIL: Partial<Record<El, ShotLook>> = {}
/** Skills that bring a star of their own. */
const STARS = new Set(['supernova', 'sunfall', 'solarJudgment', 'blindingFlash'])
/** Beasts whose spit is a gush of their own. */
const SPITTERS = new Set(['hydra'])
/** A firecracker sticks this far before a body's middle, toward the camera. */
const STUCK = 0.34

export class Vfx implements KitHost {
  readonly root = new Group()
  readonly particles: Particles
  readonly sprites: Sprites
  readonly trails: Trails
  readonly teles: Telegraphs
  readonly loot: LootBeams
  /** Patterns on the ground, solid things, and the language that speaks with them (#322). */
  readonly decals: Decals
  readonly props: Props
  readonly kit: FxKit
  private risen = new LevelUpFx()
  /** The heads of everything in flight, redrawn from scratch each frame. */
  readonly heads: Sprites
  /** Full impacts still allowed this frame (the rest are a flash). */
  private impactsLeft = 0
  /** When each unit last wore a full burst (ms). */
  private burstAt = new Map<number, number>()
  private rings: Ring[] = []
  private arcs: Arc[] = []
  private discs: Disc[] = []
  private fields: Field[] = []
  private pillars: Mesh[] = []
  private beams: Beam[] = []
  private orbs: Orb[] = []
  private shots = new Map<Projectile, Mesh>()
  private shotPool: Mesh[] = []
  private discGeo = new CircleGeometry(1, 40)
  private planeGeo = new PlaneGeometry(1, 1)
  private orbGeo = new SphereGeometry(1, 10, 8)
  private pillarGeo = new CylinderGeometry(1, 1, 1, 16, 1, true)
  /** A budget device: smaller pools (fixed at boot). */
  private lowPools = sceneQuality() === 'low'
  /** Half the particles: a budget device, or the effects ladder stepped down (`engine/effectsLadder.ts`). */
  private get low(): boolean { return this.lowPools || fxLevel() >= 1 }
  /** Beats of an effect that come a moment after its first (smoke after the fire). */
  private queue: Array<{ at: number; fn: () => void }> = []
  private time = 0
  private tethers: Tethers
  private crackers: Cracker[] = []
  private birds: Phoenix[] = []
  private walls: FireWave[] = []
  /** Wisps called so far: the next one comes from another side. */
  private souls = 0
  private stars: Star[] = []
  private spits: Spit[] = []
  private bubbles: TimeBubble[] = []
  private storm: Lightning

  constructor(scene: Scene | Group) {
    this.particles = new Particles(this.lowPools ? 700 : 1500)
    this.sprites = new Sprites(this.lowPools ? 320 : 760)
    this.heads = new Sprites(this.lowPools ? 96 : 192)
    this.heads.mesh.renderOrder = 9
    this.root.add(this.particles.points, this.sprites.mesh, this.heads.mesh)
    scene.add(this.root)
    this.trails = new Trails(scene, this.lowPools)
    this.teles = new Telegraphs(scene)
    this.decals = new Decals(this.root, this.lowPools ? 40 : 72, this.bare)
    this.props = new Props(this.root, this.lowPools ? 28 : 44, (x, y, z, size, color, seed) => this.standingFlame(x, y, z, size, color, seed), MOST_LINKS[this.lowPools ? 'weak' : 'strong'])
    this.tethers = new Tethers(this.props, MOST_LINKS[this.lowPools ? 'weak' : 'strong'])
    this.storm = new Lightning(this.root, MOST_PIECES[this.lowPools ? 'weak' : 'strong'])
    this.kit = new FxKit(this)
    this.loot = new LootBeams(this.particles, this.sprites, this.lowPools)
    this.root.add(this.loot.root, this.risen.root)
    this.warmPools()
  }

  /**
   * One flash of each kind made now, hidden: the place's shader pass (`boot.ts precompile`) compiles hidden things too, so their
   * program is ready before play. Made on first use, it compiled on the frame the first goblins burst out (~0.1-0.3 s, measured
   * 2026-12-05 on the first level's rush). (The rings, fields and sweeps are the previews' own program.)
   */
  private warmPools(): void {
    for (const additive of [true, false]) {
      const mat = basic(additive, true)
      const disc = new Mesh(this.discGeo, mat)
      disc.rotation.x = -Math.PI / 2
      disc.renderOrder = 2
      disc.visible = false
      this.root.add(disc)
      this.discs.push({ mesh: disc, mat, t: 0, dur: 1, active: false, r: 1 })
    }
  }

  /**
   * The few big models with a program of their own. `prepare` makes the ones these skills need, hidden, while the place loads (its shader
   * pass compiles them); a skill learned on the way makes its own on the first cast.
   */
  prepare(skills: Iterable<string>, foes: Iterable<string> = []): void {
    // (Every elite's charged blow rolls out as one of these.)
    this.spare(this.walls, () => new FireWave())
    for (const id of skills) {
      if (id === 'firecracker') this.spare(this.crackers, () => new Cracker())
      if (id === 'phoenixFlight') this.spare(this.birds, () => new Phoenix())
      if (id === 'infernoWave' || id === 'fanTheFlames' || id === 'supernova') this.spare(this.walls, () => new FireWave())
      if (STARS.has(id)) this.spare(this.stars, () => new Star())
      if (id === 'timeBubble') this.spare(this.bubbles, () => new TimeBubble())
    }
    // (Two heads may spit at once, and each gush is thrown up again where it lands.)
    for (const id of foes) if (SPITTERS.has(id)) while (this.spits.length < 3) this.addSpit()
  }

  private addSpit(): Spit { const s = new Spit(); this.spits.push(s); this.root.add(s.mesh); return s }
  /** One that is free (never more than four: a fifth takes the oldest one's). */
  private spitOf(): Spit { return this.spits.find(s => !s.live) ?? (this.spits.length < 4 ? this.addSpit() : this.spits.reduce((a, b) => (b.t > a.t ? b : a))) }
  /** Is one still leaving this beast's mouth? */
  spitting(unit: number): boolean { return this.spits.some(s => s.live && s.flying && s.by === unit) }
  /** Its mouth is here in this frame (world). */
  spitFrom(unit: number, x: number, y: number, z: number): void { for (const s of this.spits) if (s.live && s.flying && s.by === unit) s.mouth(x, y, z) }

  private spare<T extends { live: boolean; readonly mesh: Mesh }>(pool: T[], make: () => T): T {
    let p = pool.find(q => !q.live)
    if (!p) { p = make(); pool.push(p); this.root.add(p.mesh) }
    return p
  }

  /** A chain from one to another, thrown out (`tether.ts`). */
  tether(s: TetherSpec): void { this.tethers.add(s) }

  /** A lit firecracker, stuck to a body or lying at x, z; the ring under it fills as the fuse burns. */
  fuse(body: Rider | null, x: number, z: number, h: number, r: number, dur: number): void {
    const c = this.spare(this.crackers, () => new Cracker())
    c.start(body, body ? 0 : x, Math.max(0.5, h * 0.62), (body ? 0 : z) + STUCK, dur)
    c.r = r
  }

  /** The phoenix flies from one place to another. */
  phoenix(x0: number, z0: number, x1: number, z1: number): void { this.spare(this.birds, () => new Phoenix()).start(x0, z0, x1, z1) }

  /** A wall of fire (or of what `s` says, in the wedge it says) runs out from a place, `h` metres high. */
  firewall(x: number, z: number, r: number, h: number, color: string, dur: number, s?: Sector): void { this.spare(this.walls, () => new FireWave()).start(x, z, r, h, color, dur, this.bare, s) }

  /** Lightning strikes from one point to another. */
  lightning(s: BoltSpec): void { this.storm.strike(s) }

  /** A star hangs in the air, or comes down. */
  star(s: StarSpec): void { this.spare(this.stars, () => new Star()).start(s) }

  /** A dome of slow time. */
  bubble(x: number, z: number, r: number, dur: number, color: string): void { this.spare(this.bubbles, () => new TimeBubble()).start(x, z, r, dur, color) }

  /** What the big models shed as they go. */
  private bigOnes(dt: number): void {
    const k = this.kit
    for (const c of this.crackers) {
      if (!c.live) continue
      const beat = c.update(dt, groundAt)
      if (!c.live) continue
      const e = c.ember
      // Its reach, and a ring that gets there with the bang.
      this.teles.stamp(MARK.field, c.px, c.pz - STUCK, 0, 0.045, c.r, 0, 0, 0, Math.min(1, c.k * 12), '#ff9a2a')
      this.teles.stamp(MARK.ring, c.px, c.pz - STUCK, 0, 0.05, Math.max(0.3, c.r * c.k), 0, 3, 0.15, 1, c.k > 0.8 ? '#fff0b8' : '#ffc24a')
      this.heads.stamp({ x: e.x, y: e.y, z: e.z, dx: 1, dy: 0, dz: 0, color: '#ffd24a', size: 0.6 + Math.random() * 0.4, aspect: 1, rot: Math.random() * 6, life: 1, shape: SHAPE.star })
      this.heads.stamp({ x: e.x, y: e.y, z: e.z, dx: 1, dy: 0, dz: 0, color: '#ffffff', size: 0.2 + Math.random() * 0.12, aspect: 1, rot: Math.random() * 6, life: 1, shape: SHAPE.star })
      if (Math.random() < dt * (this.low ? 30 : 80)) {
        const a = Math.random() * 6.283
        const v = 1.4 + Math.random() * 2.6
        this.sprites.emit({ x: e.x, y: e.y, z: e.z, vx: Math.sin(a) * v, vy: 1 + Math.random() * 3, vz: Math.cos(a) * v, color: Math.random() < 0.4 ? '#fff0b0' : '#ffa02a', size: 0.7, sizeEnd: 0.25, aspect: 0.26, align: true, life: 0.2 + Math.random() * 0.22, gravity: 9, shape: SHAPE.streak, hold: 0.5 })
      }
      if (beat && !this.bare) this.flash(e.x, e.y - 0.5, e.z, '#ff7a2a', 1.1, 0.1)
    }
    for (const b of this.birds) {
      if (!b.live) continue
      b.update(dt, groundAt)
      if (!b.live) continue
      const n = b.flying ? 3 : 1
      for (let i = 0; i < n; i++) if (Math.random() < dt * (this.low ? 20 : 42)) k.blaze(b.at.x + (Math.random() - 0.5) * 2.4, b.at.y - 0.1 + (Math.random() - 0.5) * 0.4, b.at.z + (Math.random() - 0.5) * 1.2, 0.8 + Math.random() * 0.7, 0.4, 0, 1.2, 0, Math.random() < 0.4)
      if (Math.random() < dt * 30) k.shed('fire', b.at.x + (Math.random() - 0.5) * 3, b.at.y, b.at.z + (Math.random() - 0.5) * 1.5, 0.5, 1)
    }
    this.storm.update(dt)
    for (const b of this.bubbles) b.update(dt)
    for (const s of this.spits) {
      if (!s.live) continue
      s.update(dt)
      if (s.live && s.flying) shedSpit(k, s, dt)
    }
    for (const s of this.stars) {
      if (!s.live) continue
      s.update(dt)
      if (!s.live) continue
      // Drops of fire off its skin.
      if (Math.random() < dt * (this.low ? 14 : 40)) {
        const a = Math.random() * 6.283, u = s.at, sx = Math.sin(a), sy = Math.cos(a)
        this.sprites.emit({ x: u.x + sx * u.r, y: u.y - groundAt(u.x, u.z) + sy * u.r, z: u.z + 0.2, vx: sx * 2.4, vy: sy * 2.4 + 0.6, color: Math.random() < 0.4 ? '#fff0b0' : '#ffa02a', size: 0.16, sizeEnd: 0.04, aspect: 0.4, align: true, life: 0.5, gravity: 3, shape: SHAPE.streak })
      }
    }
    for (const w of this.walls) {
      if (!w.live) continue
      const was = w.front
      w.update(dt)
      // (Only fire throws tongues of flame.)
      if (!w.live || w.front - was < dt || w.sector?.body) continue
      for (let i = 0; i < 3; i++) if (Math.random() < dt * (this.low ? 16 : 40)) {
        const a = w.sector ? w.sector.a + (Math.random() - 0.5) * 1.9 * w.sector.half : Math.random() * 6.283
        const s = Math.sin(a), c = Math.cos(a)
        const v = Math.min(9, (w.front - was) / Math.max(1e-3, dt))
        k.tinted('fire', w.sector ? w.hex : undefined, () => k.blaze(w.x + s * w.front, w.h * (0.5 + Math.random() * 0.5), w.z + c * w.front, 0.7 + Math.random() * 0.8, 0.42, s * v * 0.8, 2.2, c * v * 0.8, Math.random() < 0.3))
      }
    }
  }

  get weak(): boolean { return this.low }
  get bare(): boolean { return fxLevel() >= 2 }
  flash(x: number, y: number, z: number, color: string, size = 0.9, life = 0.12): void { this.particles.flash(x, y, z, color, size, life) }

  /** Run `fn` `delay` seconds from now, on the effects' own clock. */
  later(delay: number, fn: () => void): void {
    this.queue.push({ at: this.time + delay, fn })
  }

  /** Fewer particles on a weak device; the SHAPES of the effects stay. */
  private n(count: number): number {
    return this.low ? Math.max(2, Math.round(count * 0.5)) : count
  }

  // ─── Primitives ────────────────────────────────────────────────────────────

  /**
   * Lay a flat mark (a ring, a disc) on the ground round (x, z): tilted to the
   * slope across its radius and set `lift` above the higher of the centre and
   * the rim, so a ring on a hillside neither floats off it nor cuts into it.
   */
  private lay(mesh: Mesh, x: number, z: number, r: number, lift: number): void {
    const c = groundAt(x, z)
    const rr = Math.max(0.4, r)
    const ex = groundAt(x + rr, z)
    const wx = groundAt(x - rr, z)
    const sz = groundAt(x, z + rr)
    const nz = groundAt(x, z - rr)
    _n.set(-(ex - wx) / (2 * rr), 1, -(sz - nz) / (2 * rr)).normalize()
    mesh.quaternion.setFromUnitVectors(_zAxis, _n)
    mesh.position.set(x, Math.max(c, (ex + wx + sz + nz) / 4) + lift, z)
  }

  /** A ring running from `r0` to `r1` over the ground (`MARK.ring`): flat colour on ink, breaking up as it goes. */
  ring(x: number, z: number, r0: number, r1: number, color: string, dur = 0.45, y = 0.06): void {
    this.rings.push({ x, z, y, r0, r1, t: 0, dur, seed: (this.rings.length * 0.37) % 1, color: new Color(color) })
  }

  /** A sweep over the ground from (x, z) along angle `a`: a crescent, or (`breath`) the ground under a cone of flames. */
  arc(x: number, z: number, a: number, r: number, half: number, color: string, dur = 0.22, breath = false): void {
    this.arcs.push({ x, z, a, r, half, breath, t: 0, dur, color: new Color(color) })
  }

  /**
   * A flash on the ground (or, not `additive`, a scar): drawn through a soft map, never a hard edged disc; it writes no depth, so
   * it is a decal, never a face of its own.
   */
  disc(x: number, z: number, r: number, color: string, dur: number, additive = true): void {
    // (Light on snow is only white: there it is drawn as colour.)
    if (fxLight.value < 1) additive = false
    let p = this.discs.find(q => !q.active && (q.mat.blending === AdditiveBlending) === additive)
    if (!p) {
      const mat = basic(additive, true)
      const mesh = new Mesh(this.discGeo, mat)
      mesh.rotation.x = -Math.PI / 2
      mesh.renderOrder = 2
      this.root.add(mesh)
      p = { mesh, mat, t: 0, dur, active: false, r }
      this.discs.push(p)
    }
    p.active = true
    p.t = 0
    p.dur = dur
    p.r = r
    p.mat.map = additive ? glowTexture() : softDisc()
    p.mat.color.set(color)
    this.lay(p.mesh, x, z, r, 0.04)
    p.mesh.scale.setScalar(r)
    p.mesh.visible = true
  }

  /** Something that stands on the ground for `dur` seconds (`MARK.field`). `foe`: it hurts the hero, so it shows its teeth. */
  private stand(x: number, z: number, r: number, color: string, dur: number, fx: string, foe: boolean): Field {
    const f: Field = { x, z, r, fx, foe, t: 0, dur, color: new Color(color), hex: color, pillar: null, light: 1 }
    this.fields.push(f)
    return f
  }

  beam(x0: number, z0: number, x1: number, z1: number, w: number, color: string, dur = 0.3, y = 0.9): void {
    let p = this.beams.find(q => !q.active)
    if (!p) {
      const mat = basic(true, true)
      const mesh = new Mesh(this.planeGeo, mat)
      mesh.renderOrder = 6
      this.root.add(mesh)
      p = { mesh, mat, t: 0, dur, active: false, w, seed: Math.random() * 100 }
      this.beams.push(p)
    }
    const dx = x1 - x0
    const dz = z1 - z0
    const len = Math.hypot(dx, dz) || 0.01
    p.active = true
    p.t = 0
    p.dur = dur
    p.w = w
    p.mat.color.set(color)
    p.mesh.position.set((x0 + x1) / 2, y + groundAt((x0 + x1) / 2, (z0 + z1) / 2), (z0 + z1) / 2)
    // Turned in its own plane first (Z), then laid flat: local +X runs A → B.
    p.mesh.rotation.set(-Math.PI / 2, 0, -Math.atan2(dz, dx), 'XYZ')
    p.mesh.scale.set(len, w * 2, 1)
    p.mesh.visible = true
  }

  /**
   * Something that travels from A to B on its own clock (a lobbed flask, a
   * meteor from the sky, a mote a prop throws), drawn like a projectile of
   * `kind` (`SHOTS`); without one, as a mote of light in its colours.
   */
  orb(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, size: number, color: string, trail: string, dur: number, arc = 0, kind = '', el?: El): void {
    let p = this.orbs.find(q => !q.active)
    if (!p) {
      const mat = basic(false)
      const mesh = new Mesh(this.orbGeo, mat)
      mesh.renderOrder = 6
      this.root.add(mesh)
      p = { mesh, mat, t: 0, dur, active: false, x0, y0, z0, x1, y1, z1, trail, size, arc, kind, px: x0, py: y0, pz: z0 }
      this.orbs.push(p)
    }
    Object.assign(p, { active: true, t: 0, dur, x0, y0, z0, x1, y1, z1, trail, size, arc, kind, px: x0, py: y0, pz: z0, el })
    p.mat.color.set(color)
    p.mat.opacity = 1
    p.mesh.scale.setScalar(size)
    p.mesh.position.set(x0, y0 + groundAt(x0, z0), z0)
    // Only a lump of matter is a mesh; light is drawn by its head (`flight`).
    p.mesh.visible = !!kind && shotOf(kind).body === 'matter' && !THING_OF_SHOT[kind]
  }

  /**
   * A fire burning at (x, z), `r` wide (#277: what the sky drake set alight; owner, 2026-12-12: "like a real fire", the soft glowing
   * dots it was read as a lamp). Tongues of flame in three heats (red at the edge, orange, yellow at the heart) rising and licking,
   * sparks flying up out of it, dark smoke above. `k` (0…1) is how much of it is left: it gets narrower,
   * lower and thinner with it, down to a last few flames. `h` is how high up the burning thing it climbs (a tree; 0: on the ground).
   * Call about every 0.07 s while it burns.
   */
  flames(x: number, z: number, r: number, k = 1, h = 0): void {
    const sp = this.sprites
    const s = 0.3 + 0.7 * k
    const rr = r * (0.25 + 0.75 * k)
    const n = Math.max(1, Math.round(this.n(5) * (0.35 + 0.65 * k)))
    for (let q = 0; q < n; q++) {
      const a = Math.random() * Math.PI * 2
      const d = Math.sqrt(Math.random()) * rr
      // Taller at the heart, and hotter there.
      const mid = 1 - d / (rr + 1e-3)
      const len = (0.7 + Math.random() * 0.7) * s * (0.6 + 0.7 * mid)
      const heat = Math.random() * 0.6 + mid * 0.4
      const up = Math.random() * h * k
      sp.emit({
        x: x + Math.cos(a) * d, y: 0.04 + up + len * 0.5, z: z + Math.sin(a) * d,
        vx: (Math.random() - 0.5) * 0.5, vy: (1 + Math.random() * 1.2) * s, vz: (Math.random() - 0.5) * 0.3,
        color: heat > 0.78 ? '#ffb52e' : heat > 0.4 ? '#ff7a14' : '#dc3a0a',
        size: len, sizeEnd: len * 0.4, aspect: 0.62 + Math.random() * 0.16, align: true, life: 0.4 + Math.random() * 0.3, drag: 0.4, shape: SHAPE.flame, add: heat > 0.78 ? 0.45 : 0.2, hold: 0.35
      })
    }
    // Sparks out of it.
    if (Math.random() < 0.12 + 0.5 * k) {
      const a = Math.random() * Math.PI * 2
      sp.emit({ x: x + Math.cos(a) * rr * 0.6, y: 0.3 * s + Math.random() * (0.6 * s + h * k), z: z + Math.sin(a) * rr * 0.6, vx: (Math.random() - 0.5) * 1.6, vy: 2.2 + Math.random() * 2.2, vz: (Math.random() - 0.5) * 1.2, color: '#ffb450', size: 0.1, sizeEnd: 0.03, aspect: 0.45, align: true, stretch: 0.035, life: 0.6 + Math.random() * 0.5, drag: 0.7, shape: SHAPE.streak })
    }
    // Smoke above it: matter, not light.
    if (Math.random() < 0.26 * k) {
      sp.emit({ x: x + (Math.random() - 0.5) * rr, y: 1.2 * s + h * k + Math.random() * 0.4, z: z + (Math.random() - 0.5) * rr, vx: 0.3 + Math.random() * 0.2, vy: 1 + Math.random() * 0.5, vz: 0, color: '#3a332f', size: 0.5 * s, sizeEnd: 1.5 * s, life: 1.5, drag: 0.3, shape: SHAPE.puff, add: 0, hold: 0.1 })
    }
  }

  /**
   * A dragon's breath: a jet of fire from (x0, y0, z0) to (x1, y1, z1), the first of it landing `dur` seconds from now and the rest
   * streaming after it for a moment. Tongues of flame flying along it, widening as they go, sparks with them.
   */
  fireJet(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, dur: number): void {
    const dx = x1 - x0
    const dy = y1 - y0
    const dz = z1 - z0
    const steps = 6
    for (let q = 0; q < steps; q++) {
      this.later(q * 0.05, () => {
        const sp = this.sprites
        for (let m = 0; m < this.n(4); m++) {
          // Each tongue aims a little off the mark (a cone), and the later ones start further down the jet.
          const off = 0.55
          const tx = dx + (Math.random() - 0.5) * off * 2
          const tz = dz + (Math.random() - 0.5) * off * 2
          const sp0 = (0.85 + Math.random() * 0.3) / dur
          const heat = Math.random()
          sp.emit({
            x: x0, y: y0 - groundAt(x0, z0), z: z0, vx: tx * sp0, vy: dy * sp0, vz: tz * sp0,
            color: heat > 0.7 ? '#ffb52e' : heat > 0.3 ? '#ff7a14' : '#dc3a0a',
            size: 0.8, sizeEnd: 2.1, aspect: 0.46, align: true, life: dur * (0.95 + Math.random() * 0.2), shape: SHAPE.flame, add: heat > 0.7 ? 0.45 : 0.2, hold: 0.7
          })
        }
        sp.emit({ x: x0, y: y0 - groundAt(x0, z0), z: z0, vx: (dx + (Math.random() - 0.5) * 2) / dur, vy: dy / dur, vz: (dz + (Math.random() - 0.5) * 2) / dur, color: '#ffb450', size: 0.14, sizeEnd: 0.04, aspect: 0.4, align: true, stretch: 0.02, life: dur * 1.1, shape: SHAPE.streak })
      })
    }
  }

  /** Where a breath of fire lands: it splashes out along the ground and up, sparks fly, smoke rolls off it. */
  fireBloom(x: number, z: number, r: number): void {
    const sp = this.sprites
    for (let q = 0; q < this.n(14); q++) {
      const a = (q / 14) * Math.PI * 2 + Math.random() * 0.5
      const out = (1.6 + Math.random() * 2.2) * r
      const heat = Math.random()
      const len = 0.8 + Math.random() * 0.7
      sp.emit({
        x: x + Math.cos(a) * 0.2, y: 0.25, z: z + Math.sin(a) * 0.2, vx: Math.cos(a) * out, vy: 1.4 + Math.random() * 2.6, vz: Math.sin(a) * out,
        color: heat > 0.7 ? '#ffb52e' : heat > 0.3 ? '#ff7a14' : '#dc3a0a',
        size: len, sizeEnd: len * 0.5, aspect: 0.6, align: true, life: 0.34 + Math.random() * 0.22, drag: 3, shape: SHAPE.flame, add: heat > 0.7 ? 0.45 : 0.2, hold: 0.3
      })
    }
    for (let q = 0; q < this.n(10); q++) {
      const a = Math.random() * Math.PI * 2
      const out = 2 + Math.random() * 4
      sp.emit({ x, y: 0.3, z, vx: Math.cos(a) * out, vy: 3 + Math.random() * 4, vz: Math.sin(a) * out, color: '#ffb450', size: 0.12, sizeEnd: 0.03, aspect: 0.45, align: true, stretch: 0.03, life: 0.5 + Math.random() * 0.4, gravity: 7, drag: 1, shape: SHAPE.streak })
    }
    for (let q = 0; q < this.n(3); q++) {
      sp.emit({ x: x + (Math.random() - 0.5) * r, y: 0.7 + Math.random() * 0.5, z: z + (Math.random() - 0.5) * r, vx: (Math.random() - 0.5) * 1.2, vy: 1.6 + Math.random(), vz: 0, color: '#3a332f', size: 0.7, sizeEnd: 1.9, life: 1.3, drag: 0.8, shape: SHAPE.puff, add: 0, hold: 0.1 })
    }
  }

  /** A column of light standing on the ground for `dur` seconds. `light` (0 to 1): how strong it is, for one with something to see inside. */
  pillar(x: number, z: number, r: number, h: number, color: string, dur: number, light = 1, foe = false): void {
    // It strikes: a flash where it lands, light streaming up, a ring at its foot.
    this.particles.flash(x, 0.6, z, '#ffffff', r * 2, 0.12)
    this.sprites.emit({ x, y: 0.15, z, color, size: r * 0.6, sizeEnd: r * 2.4, life: 0.3, shape: SHAPE.ring })
    for (let k = 0; k < this.n(Math.round(8 + r * 4)); k++) {
      const a = Math.random() * Math.PI * 2
      const d = Math.sqrt(Math.random()) * r * 0.7
      this.sprites.emit({ x: x + Math.cos(a) * d, y: 0.2 + Math.random() * h * 0.3, z: z + Math.sin(a) * d, vy: h * (0.9 + Math.random() * 0.8), color: Math.random() < 0.4 ? '#ffffff' : color, size: 0.5 + Math.random() * 0.4, sizeEnd: 0.1, aspect: 0.16, align: true, stretch: 0.02, life: 0.35 + Math.random() * 0.25, drag: 1, shape: SHAPE.streak })
    }
    this.sprites.emit({ x, y: h, z, color: '#ffffff', size: r * 1.6, sizeEnd: r * 0.4, life: 0.25, shape: SHAPE.star, hold: 0.2 })
    const f = this.stand(x, z, r, color, dur, '', foe)
    f.light = light
    let col = this.pillars.pop()
    if (!col) {
      const m = basic(true)
      m.map = pillarTexture()
      col = new Mesh(this.pillarGeo, m)
      col.renderOrder = 5
      this.root.add(col)
    }
    ;(col.material as MeshBasicMaterial).color.set(color)
    col.position.set(x, h / 2 + groundAt(x, z), z)
    col.scale.set(r * 0.8, h, r * 0.8)
    col.visible = true
    f.pillar = col
  }

  // ─── Telegraphs ────────────────────────────────────────────────────────────

  /** Raise a ground preview. `caster` is the unit winding the attack up, if any:
   *  the preview is withdrawn when it dies or loses the action. */
  telegraph(t: Telegraph, caster: Unit | null, simTime: number, follow: Unit | null = null): void {
    this.teles.add(t, caster, simTime, follow)
  }

  /** A line preview that follows a shot while it is aimed (`shot` is the sim's own, moved until it locks; `over`: metres on past its mark). */
  telegraphAim(t: Telegraph, caster: Unit | null, simTime: number, shot: { x0: number; z0: number; x1: number; z1: number }, over: number): void {
    this.teles.add(t, caster, simTime, null, shot, over)
  }

  /** One frame of an arrow in the air that is no projectile of the sim's (the first level's volleys, `sim/gorge.ts`). */
  arrowAt(x: number, y: number, z: number, vx: number, vy: number, vz: number, dt: number): void {
    const s = shotOf('arrow')
    this.flight(s, x, y, z, vx, vy, vz, s.size, s.color, dt)
  }

  // ─── Compound effects ──────────────────────────────────────────────────────

  /**
   * A spray of stretched sparks. With a direction they fan out along it (away
   * from the attacker); without one they go everywhere.
   */
  private spray(o: { x: number; y: number; z: number; dx: number; dz: number }, n: number, speed: number, color: string, spread = 0.9, len = 0.3, up = 2.4): void {
    const sp = this.sprites
    const has = o.dx !== 0 || o.dz !== 0
    for (let i = 0; i < n; i++) {
      const a = has ? (Math.random() - 0.5) * 2 * spread : Math.random() * Math.PI * 2
      const c = Math.cos(a)
      const s = Math.sin(a)
      const fx = has ? o.dx * c - o.dz * s : c
      const fz = has ? o.dx * s + o.dz * c : s
      const v = speed * (0.45 + Math.random() * 0.75)
      sp.emit({
        x: o.x, y: o.y, z: o.z, vx: fx * v, vy: up * (Math.random() - 0.15), vz: fz * v, color,
        size: len * (0.6 + Math.random() * 0.7), sizeEnd: 0.05, aspect: 0.2, align: true, stretch: 0.03,
        life: 0.16 + Math.random() * 0.18, gravity: 9, drag: 3.2, shape: SHAPE.streak, hold: 0.3
      })
    }
  }

  /** A tick of damage over time: one small thing in the type's shape. No flash. */
  private tick(o: ImpactOpts, col: string): void {
    const sp = this.sprites
    const x = o.x + (Math.random() - 0.5) * o.size
    const z = o.z + (Math.random() - 0.5) * o.size
    switch (o.type) {
      case 'fire':
        sp.emit({ x, y: o.y, z, vy: 2.4, color: Math.random() < 0.5 ? '#ffd27a' : col, size: 0.36, sizeEnd: 0.1, aspect: 0.45, align: true, life: 0.32, shape: SHAPE.streak })
        break
      case 'poison':
      case 'acid':
        sp.emit({ x, y: o.y, z, vy: 1.3, color: col, size: 0.24, sizeEnd: 0.34, life: 0.42, shape: SHAPE.bubble, add: 0.6 })
        break
      case 'physical':
      case 'blood':
        // A bleed: two drops.
        for (let i = 0; i < 2; i++) sp.emit({ x, y: o.y, z, vx: (Math.random() - 0.5) * 1.6, vy: 0.8, vz: (Math.random() - 0.5) * 1.6, color: '#ff4a6a', size: 0.2, sizeEnd: 0.08, aspect: 0.4, align: true, life: 0.34, gravity: 9, shape: SHAPE.streak, add: 0.25 })
        break
      default:
        sp.emit({ x, y: o.y, z, color: col, size: 0.24, sizeEnd: 0.55, life: 0.24, shape: SHAPE.ring })
    }
  }

  /**
   * A blow lands. Sized by its weight (and by how big the body is), shaped by
   * its damage type, and thrown along the way it travelled; a critical hit is
   * bigger and wears gold. At most a few FULL impacts a frame: a cleave through
   * a pack draws the rest as a flash.
   */
  impact(o: ImpactOpts): void {
    const ps = this.particles
    const sp = this.sprites
    // A plain blow is drawn warm, not white: white is nothing at all on snow.
    const col = o.color ?? (o.toHero && (o.type === 'physical' || o.type === 'pierce') ? '#ff6a6a' : o.type === 'physical' || o.type === 'true' ? '#ffe9a0' : TYPE_COLOR[o.type] ?? '#ffffff')
    if (o.dot) { this.tick(o, col); return }
    const el: El = o.skill ? elOfSkill(o.skill) : elOfType(o.type)
    const k = 1.25 * (o.crit ? 1.5 : o.heavy ? 1.22 : 1) * Math.min(1.5, Math.max(0.85, 0.7 + o.size * 0.55))
    // One burst per target at a time (#fix-3): a blow that lands while the last one still stands there, or one of a run of small
    // quick ones, is a dim spark. A critical hit always bursts.
    if (o.tgt) {
      const now = performance.now(), last = this.burstAt.get(o.tgt) ?? -1e9
      if (!o.crit && now - last < (o.heavy ? BURST_MS * 0.5 : BURST_MS)) { ps.flash(o.x, o.y, o.z, col, 0.5 * k, 0.07); return }
      if (this.burstAt.size > 300) this.burstAt.clear()
      this.burstAt.set(o.tgt, now)
    }
    // Everyone struck wears the mark, however many there are: the ground under him says "this one was hit", and by what.
    if (o.tgt) this.decals.add({ kind: DECAL.struck, x: o.x + o.dx * o.size * 0.55, z: o.z + o.dz * o.size * 0.55, r: Math.max(0.85, o.size * 2.1), color: o.toHero ? '#ff4a4a' : LOOK[el].c, light: LOOK[el].l, dur: o.heavy ? 0.42 : 0.3, open: 0.09, fade: 0.14 })
    if (this.impactsLeft <= 0) { ps.flash(o.x, o.y, o.z, col, 0.8 * k, 0.08); sp.emit({ x: o.x, y: o.y, z: o.z, color: LOOK[el].c, size: 0.8 * k, sizeEnd: 1.1 * k, rot: Math.random(), life: 0.16, shape: LOOK[el].pop, hold: 0.45 }); return }
    this.impactsLeft--
    const { x, y, z, dx, dz } = o
    // Across the blow, on the ground.
    const px = -dz
    const pz = dx
    const rnd = (): number => Math.random() - 0.5
    ps.flash(x, y, z, '#ffffff', 0.45 * k, 0.06)
    ps.flash(x, y, z, col, 0.8 * k, 0.11)
    // The pop: one hard white frame of a star the moment it lands (the "impact frame").
    sp.emit({ x, y, z, color: '#ffffff', size: 1.15 * k, sizeEnd: 0.4 * k, rot: Math.random() * 0.8, life: 0.07, shape: SHAPE.star, hold: 0.5 })
    // Heavy blows and blunt ones throw speed lines out of the point of contact.
    if (o.heavy || o.crit || o.blow === 'blunt') {
      const nl = this.n(o.crit ? 8 : 6)
      for (let i = 0; i < nl; i++) {
        const a = (i / nl) * Math.PI * 2 + Math.random() * 0.4
        sp.emit({ x, y, z, vx: Math.cos(a) * 14 * k, vy: Math.sin(a) * 9 * k, vz: Math.sin(a) * 4, color: '#ffffff', size: 0.9 * k, sizeEnd: 0.2, aspect: 0.06, align: true, life: 0.1, drag: 6, shape: SHAPE.streak, hold: 0.3 })
      }
    }

    if (el !== 'steel') { this.kit.pop(el, x, y, z, 0.85 * k); this.kit.shed(el, x, y, z, 0.9 * k, o.heavy || o.crit ? 5 : 3, dx, dz) }
    switch (el === 'steel' ? o.type : '') {
      case 'physical':
      case 'pierce':
      case 'true': {
        const blow: Blow = o.type === 'pierce' ? 'pierce' : o.blow
        if (blow === 'slash') {
          // The cut: a hard-edged mark across the blow, and sparks thrown off it.
          const tilt = rnd() * 1.4
          // Ink under the light: the cut reads on snow and sand too.
          sp.emit({ x, y, z, dx: px, dy: tilt, dz: pz, color: inkOf(col), size: 1.45 * k, sizeEnd: 1.75 * k, aspect: 0.7, life: 0.16, shape: SHAPE.slash, hold: 0.45, add: 0 })
          sp.emit({ x, y, z, dx: px, dy: tilt, dz: pz, color: col, size: 1.4 * k, sizeEnd: 1.75 * k, aspect: 0.55, life: 0.18, shape: SHAPE.slash, hold: 0.45, add: 0.6 })
          if (o.heavy) sp.emit({ x, y, z, dx: px, dy: -tilt * 0.5 + 0.6, dz: pz, color: '#ffffff', size: 1.1 * k, sizeEnd: 1.4 * k, aspect: 0.4, life: 0.14, shape: SHAPE.slash, hold: 0.45 })
          if (o.crit) sp.emit({ x, y, z, dx: px, dy: -tilt - 0.8, dz: pz, color: '#ffd700', size: 1.15 * k, sizeEnd: 1.5 * k, aspect: 0.5, life: 0.2, shape: SHAPE.slash, hold: 0.45 })
          this.spray(o, this.n(o.heavy ? 9 : 6), 8 * k, col, 0.8)
        } else if (blow === 'blunt') {
          // A star where it landed, a ring of dust kicked off the ground.
          sp.emit({ x, y, z, color: inkOf(col), size: 1.25 * k, sizeEnd: 1.6 * k, rot: 0.3, life: 0.12, shape: SHAPE.star, hold: 0.4, add: 0 })
          sp.emit({ x, y, z, color: col, size: 1.15 * k, sizeEnd: 1.6 * k, rot: 0.3, life: 0.15, shape: SHAPE.star, hold: 0.4, add: 0.6 })
          sp.emit({ x, y: 0.12, z, dx: 1, dy: 0, dz: 0, color: '#f0e4cc', size: 0.6 * k, sizeEnd: 2.0 * k, aspect: 0.5, life: 0.28, shape: SHAPE.ring, add: 0.3 })
          for (let i = 0; i < this.n(5); i++) {
            const a = Math.random() * Math.PI * 2
            sp.emit({ x: x + Math.cos(a) * 0.2, y: 0.18, z: z + Math.sin(a) * 0.2, vx: Math.cos(a) * 2.4 * k, vy: 0.9, vz: Math.sin(a) * 2.4 * k, color: '#d8cbb4', size: 0.45, sizeEnd: 0.95, life: 0.36, drag: 3, shape: SHAPE.puff, add: 0 })
          }
          this.spray(o, this.n(4), 6 * k, col, 1.2, 0.24)
        } else {
          // The point: a needle straight through, and little else.
          sp.emit({ x, y, z, dx: dx || 1, dy: 0, dz, color: col, size: 2 * k, sizeEnd: 2.5 * k, life: 0.12, shape: SHAPE.needle, hold: 0.5, add: 0.6 })
          sp.emit({ x, y, z, color: '#ffffff', size: 0.25 * k, sizeEnd: 0.7 * k, life: 0.15, shape: SHAPE.ring })
          this.spray(o, this.n(4), 11 * k, col, 0.25, 0.4, 1)
        }
        break
      }
      default:
    }
    if (o.crit) {
      // Gold on top of whatever it was.
      sp.emit({ x, y, z, color: '#ffd700', size: 1.2 * k, sizeEnd: 1.8 * k, rot: 0.4, life: 0.18, shape: SHAPE.star, hold: 0.4 })
      sp.emit({ x, y, z, color: '#ffd700', size: 0.5 * k, sizeEnd: 1.9 * k, life: 0.16, shape: SHAPE.ring })
      this.spray(o, this.n(7), 10, '#ffd700', 1.1, 0.3, 3.4)
    } else if (o.heavy) sp.emit({ x, y, z, color: col, size: 0.4 * k, sizeEnd: 1.5 * k, life: 0.16, shape: SHAPE.ring })
  }

  /**
   * A weapon cutting the air: now and then something off its edge (fed by
   * the swing, `combatFx.ts`): a blade's sparks, a club's dust, a scythe's
   * wisps of dark, a staff's motes.
   */
  edge(x: number, y: number, z: number, color: string, heavy: boolean, kind: 'blade' | 'blunt' | 'dark' | 'magic' | 'none' = 'blade'): void {
    if (kind === 'none' || Math.random() > (heavy ? 0.55 : 0.3) * (this.low ? 0.5 : 1)) return
    const a = Math.random() * Math.PI * 2
    const sp = this.sprites
    switch (kind) {
      case 'blunt':
        sp.emit({ x, y, z, vx: Math.cos(a) * 0.8, vy: 0.4, vz: Math.sin(a) * 0.8, color: '#d8cbb4', size: 0.3, sizeEnd: 0.7, life: 0.35, drag: 2, shape: SHAPE.puff, add: 0, hold: 0.1 })
        break
      case 'dark':
        sp.emit({ x, y, z, vx: Math.cos(a) * 0.6, vy: 0.6, vz: Math.sin(a) * 0.6, color: '#1c0f33', size: 0.35, sizeEnd: 0.7, life: 0.4, drag: 2, shape: SHAPE.puff, add: 0, hold: 0.1 })
        sp.emit({ x, y, z, vx: Math.cos(a) * 1.5, vy: 1, vz: Math.sin(a) * 1.5, color, size: 0.16, sizeEnd: 0.03, life: 0.4, shape: SHAPE.dot })
        break
      case 'magic':
        sp.emit({ x, y, z, vx: Math.cos(a) * 1.4, vy: 0.8 + Math.random(), vz: Math.sin(a) * 1.4, color: Math.random() < 0.5 ? '#ffffff' : color, size: 0.2, sizeEnd: 0.03, life: 0.45, drag: 1.5, shape: SHAPE.dot })
        break
      default:
        sp.emit({ x, y, z, vx: Math.cos(a) * 2.5, vy: 1 + Math.random() * 2, vz: Math.sin(a) * 2.5, color: Math.random() < 0.5 ? '#ffffff' : color, size: 0.24, sizeEnd: 0.04, aspect: 0.35, align: true, life: 0.22, gravity: 6, shape: SHAPE.streak })
    }
  }

  /** A shot leaves a barrel (or a string): a star at the muzzle and a tongue the way it points. */
  muzzle(x: number, y: number, z: number, dx: number, dz: number, color: string, heavy = false): void {
    const sp = this.sprites
    const k = heavy ? 1.7 : 1
    this.particles.flash(x, y, z, color, 0.9 * k, 0.08)
    sp.emit({ x, y, z, color, size: 0.75 * k, sizeEnd: 1.15 * k, rot: Math.random(), life: 0.09, shape: SHAPE.star, hold: 0.5 })
    sp.emit({ x: x + dx * 0.35 * k, y, z: z + dz * 0.35 * k, dx, dy: 0, dz, color: '#ffffff', size: 1.1 * k, sizeEnd: 1.5 * k, aspect: 0.45, life: 0.08, shape: SHAPE.streak, hold: 0.5 })
    this.spray({ x, y, z, dx, dz }, this.n(heavy ? 6 : 3), 9 * k, color, 0.35, 0.26, 1.2)
    if (heavy) for (let i = 0; i < this.n(4); i++) sp.emit({ x, y, z, vx: dx * 1.5 + (Math.random() - 0.5), vy: 0.8, vz: dz * 1.5 + (Math.random() - 0.5), color: '#b8b0a4', size: 0.5, sizeEnd: 1.1, life: 0.5, drag: 2, shape: SHAPE.puff, add: 0 })
  }

  /** A spell leaves a hand: a ring that opens and motes that spin off it. */
  castFlash(x: number, y: number, z: number, color: string, big = false): void {
    const sp = this.sprites
    const k = big ? 1.5 : 1
    this.particles.flash(x, y, z, color, 1.1 * k, 0.12)
    sp.emit({ x, y, z, color, size: 0.3 * k, sizeEnd: 1.3 * k, life: 0.22, shape: SHAPE.ring })
    sp.emit({ x, y, z, color: '#ffffff', size: 0.6 * k, sizeEnd: 0.9 * k, rot: 0.78, life: 0.12, shape: SHAPE.star, hold: 0.5 })
    for (let i = 0; i < this.n(4); i++) {
      const a = (i / 4) * Math.PI * 2 + Math.random()
      sp.emit({ x, y, z, vx: Math.cos(a) * 2.2, vy: 1 + Math.random() * 1.5, vz: Math.sin(a) * 2.2, color, size: 0.2, sizeEnd: 0.04, life: 0.34, drag: 2, shape: SHAPE.dot })
    }
  }

  /** A skill begins: its element gathers at the caster's feet (and a song starts). */
  cast(skill: string, x: number, z: number, h: number, big: boolean, body?: Rider): void { drawCast(this.kit, skill, body ?? null, x, z, h, big) }

  /** Something else begins: its colour gathers on the ground, and light spirals in. */
  castStart(x: number, z: number, color: string, big = false): void {
    this.ring(x, z, big ? 2.2 : 1.5, 0.35, color, big ? 0.34 : 0.24, 0.07)
    this.disc(x, z, big ? 1.8 : 1.2, color, big ? 0.4 : 0.28)
    for (let i = 0; i < this.n(big ? 8 : 5); i++) {
      const a = (i / (big ? 8 : 5)) * Math.PI * 2
      const r = big ? 1.4 : 1
      this.sprites.emit({ x: x + Math.cos(a) * r, y: 0.5 + Math.random() * 0.8, z: z + Math.sin(a) * r, vx: -Math.cos(a) * r * 3 - Math.sin(a) * 2, vy: 0.6, vz: -Math.sin(a) * r * 3 + Math.cos(a) * 2, color: i % 2 ? '#ffffff' : color, size: 0.2, sizeEnd: 0.05, life: 0.32, drag: 1, shape: SHAPE.dot })
    }
    const n = this.n(big ? 10 : 6)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      const r = big ? 1.5 : 1.1
      this.sprites.emit({ x: x + Math.cos(a) * r, y: 0.15, z: z + Math.sin(a) * r, vx: -Math.cos(a) * r * 3, vy: 2.6, vz: -Math.sin(a) * r * 3, color, size: 0.34, sizeEnd: 0.08, aspect: 0.3, align: true, life: 0.3, shape: SHAPE.streak })
    }
  }

  /** The air a dash leaves behind: streaks along the way it went. */
  wind(x0: number, z0: number, x1: number, z1: number, color: string): void {
    // (Not where a phoenix carries him: that leaves fire.)
    if (this.birds.some(b => b.live && b.flying)) return
    const dx = x1 - x0
    const dz = z1 - z0
    const len = Math.hypot(dx, dz)
    if (len < 0.3) return
    const ux = dx / len
    const uz = dz / len
    const n = this.n(Math.min(9, 3 + Math.round(len)))
    for (let i = 0; i < n; i++) {
      const k = Math.random()
      const side = (Math.random() - 0.5) * 0.9
      this.sprites.emit({
        x: x0 + dx * k - uz * side, y: 0.35 + Math.random() * 1.1, z: z0 + dz * k + ux * side, vx: ux * 5, vz: uz * 5,
        color: i % 3 ? '#ffffff' : color, size: 1.1 + Math.random() * 1.2, sizeEnd: 0.3, aspect: 0.07, align: true, life: 0.2 + Math.random() * 0.12, drag: 4, shape: SHAPE.streak
      })
    }
  }

  /**
   * An explosion of `fx` (a fireball landing, a bomb, a meteor, a burst of
   * venom), built the way a hand-made one is, in beats:
   *
   *   flash    one white frame, the size of the blast
   *   body     hot puffs of the element that swell and cool
   *   shock    a ring racing out over the ground and one in the air
   *   debris   sparks thrown high that fall; for fire, smoke that lingers
   *   element  embers, shards of ice, bubbles, claws of shadow, rays, forks
   *   scar     a dark mark on the ground that fades over a few seconds
   */
  burst(x: number, z: number, r: number, fx: string, color?: string): void {
    const s = shotOf(fx)
    const c = color || s.color
    const ps = this.particles
    const sp = this.sprites
    const el = s.hit
    const rnd = (): number => Math.random() - 0.5
    // ── flash ──
    ps.flash(x, 0.8, z, '#ffffff', r * 1.5, 0.1)
    sp.emit({ x, y: 0.9, z, color: '#ffffff', size: r * 1.2, sizeEnd: r * 2, life: 0.09, shape: SHAPE.dot, hold: 0.3 })
    ps.flash(x, 0.8, z, c, r * 2.4, 0.26)
    // ── body ──
    const nb = this.n(Math.round(5 + r * 2))
    for (let i = 0; i < nb; i++) {
      const a = Math.random() * Math.PI * 2
      const d = Math.random() * r * 0.35
      sp.emit({
        x: x + Math.cos(a) * d, y: 0.5 + Math.random() * 0.7, z: z + Math.sin(a) * d,
        vx: Math.cos(a) * r * (1 + Math.random()), vy: 1 + Math.random() * 2.2, vz: Math.sin(a) * r * (1 + Math.random()),
        color: i % 3 === 0 ? s.spark : i % 3 === 1 ? c : s.trail, size: r * 0.55, sizeEnd: r * 1.3, life: 0.26 + Math.random() * 0.16,
        drag: 4, shape: SHAPE.puff, add: 1, hold: 0.15
      })
    }
    // ── shock ──
    this.disc(x, z, r, c, 0.3)
    this.ring(x, z, r * 0.2, r * 1.3, c, 0.36)
    this.ring(x, z, r * 0.1, r * 0.9, '#ffffff', 0.22)
    sp.emit({ x, y: 0.8, z, color: s.spark, size: r * 0.4, sizeEnd: r * 2.6, life: 0.26, shape: SHAPE.ring })
    // ── debris ──
    const n = this.n(Math.round(10 + r * 5))
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2
      const v = (0.5 + Math.random()) * r * 2.6
      sp.emit({
        x, y: 0.4, z, vx: Math.cos(a) * v, vy: 3 + Math.random() * 6, vz: Math.sin(a) * v,
        color: Math.random() < 0.4 ? s.spark : s.trail, size: 0.3 + Math.random() * 0.25, sizeEnd: 0.05, aspect: 0.3, align: true, stretch: 0.025,
        life: 0.45 + Math.random() * 0.35, gravity: 11, drag: 1.2, shape: SHAPE.streak
      })
    }
    if (el === 'fire' || s.wake.includes('smoke')) this.later(0.12, () => {
      for (let k = 0; k < this.n(Math.round(4 + r * 2)); k++) {
        const a = Math.random() * Math.PI * 2
        const d = Math.random() * r * 0.6
        sp.emit({ x: x + Math.cos(a) * d, y: 0.8 + Math.random() * 0.5, z: z + Math.sin(a) * d, vx: Math.cos(a) * 0.8, vy: 0.9 + Math.random() * 0.8, vz: Math.sin(a) * 0.8, color: '#5a524c', size: r * 0.7, sizeEnd: r * 1.6, life: 0.9 + Math.random() * 0.6, drag: 1.4, shape: SHAPE.puff, add: 0, hold: 0.15 })
      }
    })
    // ── element ──
    switch (el) {
      case 'fire':
        for (let k = 0; k < this.n(10); k++) sp.emit({ x: x + rnd() * r, y: 0.3, z: z + rnd() * r, vx: rnd() * 2, vy: 2.5 + Math.random() * 3.5, vz: rnd() * 2, color: Math.random() < 0.5 ? '#ffd27a' : '#ff8a2a', size: 0.22, sizeEnd: 0.05, aspect: 0.4, align: true, life: 0.7 + Math.random() * 0.5, drag: 0.8, shape: SHAPE.streak })
        break
      case 'frost':
        for (let k = 0; k < this.n(10); k++) {
          const a = (k / 10) * Math.PI * 2
          sp.emit({ x, y: 0.6, z, vx: Math.cos(a) * r * 3, vy: 1 + Math.random() * 2, vz: Math.sin(a) * r * 3, color: k % 2 ? '#ffffff' : c, size: 0.5, sizeEnd: 0.12, rot: Math.random() * 3, spin: 6, life: 0.5, drag: 3, shape: SHAPE.shard, hold: 0.3 })
        }
        break
      case 'poison':
      case 'acid':
        for (let k = 0; k < this.n(12); k++) sp.emit({ x: x + rnd() * r * 1.4, y: 0.2 + Math.random() * 0.4, z: z + rnd() * r * 1.4, vy: 0.8 + Math.random() * 1.6, color: c, size: 0.18 + Math.random() * 0.24, sizeEnd: 0.4, life: 0.6 + Math.random() * 0.4, shape: SHAPE.bubble, add: 0.6 })
        for (let k = 0; k < this.n(4); k++) sp.emit({ x: x + rnd() * r, y: 0.4, z: z + rnd() * r, vy: 0.4, color: inkOf(c), size: r * 0.6, sizeEnd: r * 1.3, life: 1, shape: SHAPE.puff, add: 0, hold: 0.2 })
        break
      case 'shadow':
        // It swallows the light, then claws out of it.
        sp.emit({ x, y: 0.9, z, color: '#14081f', size: r * 2, sizeEnd: r * 0.5, life: 0.3, shape: SHAPE.puff, add: 0, hold: 0.3 })
        for (let k = 0; k < 4; k++) sp.emit({ x: x + rnd() * r * 0.5, y: 0.9 + rnd() * 0.4, z: z + rnd() * r * 0.5, color: c, size: r * 0.9, sizeEnd: r * 1.3, rot: (k / 4) * Math.PI * 2, spin: 3, life: 0.24, shape: SHAPE.claw, hold: 0.4 })
        break
      case 'holy':
        sp.emit({ x, y: 1.1, z, color: '#fff2a8', size: r * 1.3, sizeEnd: r * 1.8, life: 0.3, shape: SHAPE.cross, hold: 0.4 })
        for (let k = 0; k < this.n(8); k++) sp.emit({ x: x + rnd() * r, y: 0.2, z: z + rnd() * r, vy: 5 + Math.random() * 3, color: '#ffffff', size: 0.7, sizeEnd: 0.1, aspect: 0.14, align: true, life: 0.4, shape: SHAPE.streak })
        break
      case 'beam':
      case 'temporal':
        for (let k = 0; k < this.n(6); k++) sp.emit({ x, y: 0.9, z, color: k % 2 ? '#ffffff' : c, size: r * 1.1, sizeEnd: r * 1.4, aspect: 0.5, rot: (k / 6) * Math.PI * 2 + Math.random() * 0.5, life: 0.12 + Math.random() * 0.06, shape: SHAPE.bolt, hold: 0.5 })
        break
      case 'blood':
        for (let k = 0; k < this.n(10); k++) sp.emit({ x, y: 0.6, z, vx: rnd() * 6, vy: 2 + Math.random() * 3, vz: rnd() * 6, color: c, size: 0.26, sizeEnd: 0.1, aspect: 0.4, align: true, life: 0.5, gravity: 12, shape: SHAPE.streak, add: 0.3 })
        break
      default:
        break
    }
    // ── scar ── where something burned or pooled (a decal: no depth write)
    if (el === 'fire' || el === 'poison' || el === 'acid') this.disc(x, z, r * 0.9, el === 'fire' ? '#1a120c' : inkOf(c), 3, false)
  }

  /** Dust and rock kicked up by something heavy landing: rings, a cloud, stones, cracks. */
  slam(x: number, z: number, r: number, color: string): void {
    const ps = this.particles
    const sp = this.sprites
    this.ring(x, z, r * 0.2, r, color, 0.38)
    this.ring(x, z, r * 0.1, r * 0.7, '#ffffff', 0.26)
    this.disc(x, z, r, color, 0.25)
    ps.flash(x, 0.4, z, '#ffffff', r * 0.9, 0.08)
    // The cloud, rolling out from the edge of the blow (a wide slam: more puffs, not bigger ones).
    const rc = Math.min(r, 2.4)
    const nd = this.n(Math.round(8 + r * 3))
    for (let k = 0; k < nd; k++) {
      const a = (k / nd) * Math.PI * 2 + Math.random() * 0.4
      const d = r * (0.3 + Math.random() * 0.3)
      sp.emit({ x: x + Math.cos(a) * d, y: 0.25, z: z + Math.sin(a) * d, vx: Math.cos(a) * r * 2.2, vy: 0.5 + Math.random() * 0.7, vz: Math.sin(a) * r * 2.2, color: Math.random() < 0.5 ? '#d8cbb4' : '#b8a890', size: 0.6 + rc * 0.2, sizeEnd: 1.2 + rc * 0.35, life: 0.5 + Math.random() * 0.3, drag: 3.2, shape: SHAPE.puff, add: 0, hold: 0.05 })
    }
    // Stones thrown up that fall back.
    for (let k = 0; k < this.n(Math.round(5 + r * 2)); k++) {
      const a = Math.random() * Math.PI * 2
      const v = r * (1 + Math.random() * 1.4)
      sp.emit({ x, y: 0.2, z, vx: Math.cos(a) * v, vy: 4 + Math.random() * 4, vz: Math.sin(a) * v, color: '#6a5a48', size: 0.2 + Math.random() * 0.2, sizeEnd: 0.16, rot: Math.random() * 3, spin: 8, life: 0.7, gravity: 16, shape: SHAPE.shard, add: 0, hold: 0.7 })
    }
    // Cracks running out over the ground (a big slam has more of them, not bigger ones).
    const cr = Math.min(1.8, r * 0.8)
    for (let k = 0; k < this.n(6); k++) {
      const a = (k / 6) * Math.PI * 2 + Math.random() * 0.5
      sp.emit({ x: x + Math.cos(a) * r * 0.45, y: 0.06, z: z + Math.sin(a) * r * 0.45, dx: Math.cos(a), dy: 0, dz: Math.sin(a), color: '#5a4a38', size: cr, sizeEnd: cr * 1.05, aspect: 0.4, life: 0.9, shape: SHAPE.bolt, add: 0, hold: 0.35 })
    }
    // A few sparks of its colour.
    const n = this.n(Math.round(6 + r * 2))
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2
      const v = r * (1.6 + Math.random())
      ps.emit({ x: x + Math.cos(a) * 0.4, y: 0.15, z: z + Math.sin(a) * 0.4, vx: Math.cos(a) * v, vy: 1.5 + Math.random() * 3, vz: Math.sin(a) * v, color, size: 0.3 + Math.random() * 0.2, sizeEnd: 0.05, life: 0.4 + Math.random() * 0.3, gravity: 7, drag: 2.2 })
    }
  }


  /** A poof where something appeared or vanished: a flash, a ring, a curl of smoke, motes. */
  poof(x: number, z: number, color: string, scale = 1): void {
    const ps = this.particles
    const sp = this.sprites
    ps.flash(x, 0.8, z, color, 1.8 * scale, 0.2)
    sp.emit({ x, y: 0.9, z, color: '#ffffff', size: 0.8 * scale, sizeEnd: 0.2, life: 0.16, shape: SHAPE.star, hold: 0.3 })
    sp.emit({ x, y: 0.8, z, color, size: 0.4 * scale, sizeEnd: 2.2 * scale, life: 0.3, shape: SHAPE.ring })
    for (let k = 0; k < this.n(7); k++) {
      const a = (k / 7) * Math.PI * 2
      sp.emit({ x: x + Math.cos(a) * 0.3, y: 0.3 + Math.random() * 0.8, z: z + Math.sin(a) * 0.3, vx: Math.cos(a) * 1.6 * scale, vy: 0.6, vz: Math.sin(a) * 1.6 * scale, color: k % 2 ? inkOf(color) : '#8a8090', size: 0.5 * scale, sizeEnd: 1.1 * scale, life: 0.5 + Math.random() * 0.2, drag: 3, shape: SHAPE.puff, add: 0, hold: 0.15 })
    }
    ps.riseRing(x, 0.1, z, color, 0.6 * scale, this.n(12))
    ps.sparks(x, 0.9, z, color, this.n(10), 4 * scale, 0.2)
  }

  /**
   * The burst of a death: the body's light goes out of it. A flash, a ring of
   * dust, the soul rising as a streak; a boss goes with a column of light, a
   * shockwave that crosses the field and embers that hang in the air.
   */
  death(x: number, z: number, h: number, color: string, big: number): void {
    const ps = this.particles
    const sp = this.sprites
    ps.flash(x, h * 0.5, z, '#ffffff', 1.6 * big, 0.16)
    ps.flash(x, h * 0.5, z, color, 2.6 * big, 0.3)
    ps.sparks(x, h * 0.5, z, color, this.n(Math.round(14 * big)), 6.5 * big, 0.22 * big)
    this.ring(x, z, 0.3, 1.8 * big, color, 0.4)
    // Dust where it falls.
    for (let k = 0; k < this.n(6); k++) {
      const a = (k / 6) * Math.PI * 2
      sp.emit({ x: x + Math.cos(a) * 0.4, y: 0.2, z: z + Math.sin(a) * 0.4, vx: Math.cos(a) * 1.8 * big, vy: 0.4, vz: Math.sin(a) * 1.8 * big, color: '#cbbca4', size: 0.5 * big, sizeEnd: 1.2 * big, life: 0.6, drag: 3, shape: SHAPE.puff, add: 0, hold: 0.1 })
    }
    // The soul: a streak of its colour rising out of it, and motes after.
    sp.emit({ x, y: h * 0.6, z, vy: 5, color, size: 1.1 * big, sizeEnd: 0.2, aspect: 0.25, align: true, life: 0.55, drag: 0.5, shape: SHAPE.streak, hold: 0.2 })
    for (let k = 0; k < this.n(6); k++) sp.emit({ x: x + (Math.random() - 0.5) * 0.6, y: h * 0.5, z: z + (Math.random() - 0.5) * 0.6, vy: 2 + Math.random() * 2.5, color: Math.random() < 0.5 ? '#ffffff' : color, size: 0.18, sizeEnd: 0.04, life: 0.8 + Math.random() * 0.4, shape: SHAPE.dot })
    if (big > 1.5) {
      this.ring(x, z, 0.5, 4 * big, '#ffffff', 0.7)
      this.ring(x, z, 0.5, 7 * big, color, 1.1)
      this.pillar(x, z, 1.2 * big, 9, color, 0.6)
      sp.emit({ x, y: h * 0.6, z, color: '#ffffff', size: 2.4 * big, sizeEnd: 0.4, rot: 0.4, life: 0.4, shape: SHAPE.star, hold: 0.2 })
      for (let k = 0; k < this.n(40); k++) {
        const a = Math.random() * Math.PI * 2
        const sp2 = 3 + Math.random() * 9
        ps.emit({ x, y: h * 0.4, z, vx: Math.cos(a) * sp2, vy: 4 + Math.random() * 9, vz: Math.sin(a) * sp2, color: Math.random() < 0.4 ? '#ffffff' : color, size: 0.4 + Math.random() * 0.4, sizeEnd: 0.04, life: 0.7 + Math.random() * 0.6, gravity: 10, drag: 0.8 })
      }
      // Embers that hang in the air after it.
      for (let k = 0; k < this.n(18); k++) sp.emit({ x: x + (Math.random() - 0.5) * 4 * big, y: 0.3 + Math.random() * 2, z: z + (Math.random() - 0.5) * 4 * big, vx: (Math.random() - 0.5) * 0.6, vy: 0.5 + Math.random() * 0.8, vz: (Math.random() - 0.5) * 0.6, color: Math.random() < 0.5 ? '#ffd27a' : color, size: 0.16, sizeEnd: 0.04, life: 1.6 + Math.random() * 1.2, shape: SHAPE.dot, hold: 0.4 })
      this.disc(x, z, 1.4 * big, inkOf(color), 3, false)
    }
  }


  /** Gold and loot sparkle rising out of a kill. */
  coins(x: number, z: number, n: number): void {
    const ps = this.particles
    for (let k = 0; k < this.n(Math.min(12, 3 + n)); k++) {
      const a = Math.random() * Math.PI * 2
      ps.emit({ x, y: 0.4, z, vx: Math.cos(a) * 1.6, vy: 4.5 + Math.random() * 2, vz: Math.sin(a) * 1.6, color: '#ffd84a', size: 0.24, sizeEnd: 0.1, life: 0.7, gravity: 11, drag: 0.6 })
    }
  }

  /** An item of `tier` dropped at (x, z): its beam of light (`lootBeam.ts`). */
  lootBeam(x: number, z: number, tier: number): void {
    this.loot.add(x, z, tier)
  }

  /**
   * A level gained (roadmap #6, #307): the sun on the ground, the ribbons and the climbing arrows round him (`levelUpFx.ts`), and the
   * sparks: thrown out as it opens, and over his head as the ribbons leave. `who`: he is followed while it lasts.
   */
  levelUp(x: number, z: number, who: Follow = { x, z }): void {
    this.risen.play(who)
    this.disc(x, z, 2.6, '#ffd84a', 0.5)
    this.ring(x, z, 0.4, 6.5, '#ffd84a', 0.9)
    this.sprites.emit({ x, y: 1.1, z, color: '#fff2b8', size: 2.6, sizeEnd: 0.4, life: 0.4, shape: SHAPE.star, spin: 1.5, hold: 0.12 })
    this.particles.riseRing(x, 0.1, z, '#ffd84a', 1.2, this.n(20))
    // Stars thrown out and up, turning as they go.
    const stars = (n: number, y: number, out: number, up: number): void => {
      for (let k = 0; k < this.n(n); k++) {
        const a = (k / n) * Math.PI * 2 + (k % 2) * 0.25
        this.sprites.emit({
          x: who.x, y, z: who.z, vx: Math.cos(a) * out, vy: up + (k % 3) * 0.6, vz: Math.sin(a) * out,
          color: k % 3 === 0 ? '#ffffff' : k % 3 === 1 ? '#ffe28a' : '#ffb02a', size: 0.72, sizeEnd: 0.1, life: 0.95 + (k % 4) * 0.12,
          shape: SHAPE.star, spin: 2.4, drag: 1.1, hold: 0.4
        })
      }
    }
    stars(14, 0.6, 3.6, 2.4)
    // (The effects' own clock runs slow in the slow motion: this is about 0.7 s on the wall.)
    this.later(0.3, () => {
      stars(12, 2.3, 2.6, 2.2)
      this.sprites.emit({ x: who.x, y: 2.4, z: who.z, color: '#fff6d0', size: 0.6, sizeEnd: 3.4, life: 0.4, shape: SHAPE.star, spin: 1.2, hold: 0.1 })
      this.ring(who.x, who.z, 1.2, 5.2, '#fff2b8', 0.8)
    })
  }

  /** Play a sim `fx` event. */
  play(e: Extract<SimEvent, { t: 'fx' }>, heightOf: (unit: number) => number, bodyOf?: (unit: number) => Rider | undefined): void {
    const id = e.id
    // A great beast's gush of venom or fire, out of its own mouth (`spitFx.ts`).
    if (id.startsWith('spit:') || id.startsWith('spat:')) {
      const body = id.endsWith('fire') ? 'fire' : 'venom'
      if (id.startsWith('spit:')) this.spitOf().spit(body, body === 'fire' ? e.color ?? '#ff7a2a' : VENOM, e.unit ?? 0, e.x, 2.6, e.z, e.x2 ?? e.x, e.z2 ?? e.z, e.dur ?? 0.5, 1.22)
      else landSpit(this.kit, this.spitOf(), body, e.x, e.z, e.r ?? 2.2, e.color ?? '#ff7a2a')
      return
    }
    // What a skill, an enemy or a boss does is drawn in its element's own language (#322); the rest of the world's effects below.
    const dressed = drawFx(this.kit, e, (e.unit ? bodyOf?.(e.unit) : undefined) ?? null, e.unit ? heightOf(e.unit) : 1.2)
    if (dressed && !id.startsWith('field:')) return
    const c = e.color ?? '#ffffff'
    const ps = this.particles
    if (id.startsWith('burst:')) { this.burst(e.x, e.z, e.r ?? 2, id.slice(6), e.color); return }
    if (id.startsWith('impact:')) { this.shotHit(id.slice(7), e.x, 0.9, e.z, e.color); return }
    if (id.startsWith('fall:')) {
      const el = e.by && SKILL_BY_ID[e.by] ? elOfSkill(e.by) : undefined
      if (el === 'spirit') {
        // A wisp does not drop: it comes out of the dusk round about and swoops down in a curve, each from another side.
        const a = (this.souls++ * 2.4) % (Math.PI * 2)
        this.orb(e.x + Math.sin(a) * 4.2, 3.4, e.z + Math.cos(a) * 3.4, e.x, 0.8, e.z, SHOTS.soul!.size * 0.9, LOOK[el].c, LOOK[el].c, e.dur ?? 0.4, 0.3, 'soul', el)
        return
      }
      const s = shotOf(id.slice(5))
      this.orb(e.x + 3, 15, e.z - 2, e.x, 0.4, e.z, s.size, el ? LOOK[el].c : s.color, el ? LOOK[el].c : s.trail, e.dur ?? 0.9, 0, id.slice(5), el)
      return
    }
    if (id.startsWith('lob:')) {
      const el = e.by && SKILL_BY_ID[e.by] ? elOfSkill(e.by) : undefined
      if (el === 'spirit') { this.orb(e.x, 1.2, e.z, e.x2 ?? e.x, 0.9, e.z2 ?? e.z, SHOTS.soul!.size, LOOK[el].c, LOOK[el].c, e.dur ?? 0.4, 0.5, 'soul', el); return }
      const s = shotOf(id.slice(4))
      this.orb(e.x, 1.2, e.z, e.x2 ?? e.x, 0.3, e.z2 ?? e.z, s.size, el ? LOOK[el].c : s.color, el ? LOOK[el].c : s.trail, e.dur ?? 0.4, 3, id.slice(4), el)
      return
    }
    if (id.startsWith('field:')) {
      const el = elOf(e.by, id)
      const own = !!el && !!e.by && !!SKILL_BY_ID[e.by]
      this.field(id.slice(6), e.x, e.z, e.r ?? 2, e.dur ?? 3, own ? LOOK[el].c : c, e.foe, el || undefined, !dressed)
      return
    }
    const h = e.unit ? heightOf(e.unit) : 1.2
    if (id.startsWith('cameo:')) { this.cameo(id.slice(6), e, c, h); return }
    switch (id) {
      case 'moleHere':
        // The Bore Mole's coming-up place (#playtest-weakspots round 2 #11): a gold ring swelling outward, sent again and again while it is fixed.
        this.ring(e.x, e.z, (e.r ?? 2.4) * 0.35, e.r ?? 2.4, '#ffd24a', 0.55, 0.09)
        break
      case 'webLay': {
        // Strands fly from the spider to the spot and settle as a web: spokes and rings that stay as long as the web does.
        const x2 = e.x2 ?? e.x
        const z2 = e.z2 ?? e.z
        const R = e.r ?? 2.3
        const dur = e.dur ?? 5
        const dx = x2 - e.x
        const dz = z2 - e.z
        const len = Math.hypot(dx, dz) || 1
        for (let k = 0; k < this.n(5); k++) {
          this.sprites.emit({ x: e.x, y: 0.9, z: e.z, vx: (dx / len) * len * 3.2 + (Math.random() - 0.5), vy: 0.3, vz: (dz / len) * len * 3.2 + (Math.random() - 0.5), color: '#f4f4ff', size: 0.8, sizeEnd: 0.4, aspect: 0.12, life: 0.3, align: true, stretch: 0.02, drag: 0.2, shape: SHAPE.streak })
        }
        this.later(0.3, () => {
          for (let k = 0; k < 8; k++) {
            const a = (k / 8) * Math.PI * 2
            this.sprites.emit({ x: x2 + Math.cos(a) * R * 0.5, y: 0.08, z: z2 + Math.sin(a) * R * 0.5, color: '#e8e8f4', size: R, sizeEnd: R, aspect: 0.025, life: dur, dx: Math.cos(a), dy: 0, dz: Math.sin(a), add: 0.4, hold: 0.9, shape: SHAPE.streak })
          }
          for (const f of [0.35, 0.7, 1]) this.sprites.emit({ x: x2, y: 0.09, z: z2, color: '#e8e8f4', size: R * 2 * f, sizeEnd: R * 2 * f, life: dur, add: 0.4, hold: 0.9, shape: SHAPE.ring })
        })
        break
      }
      case 'crawlOut': {
        // Something climbs out of the ground: cracks, a ring of soil, clods thrown up, dust.
        this.ring(e.x, e.z, 0.3, 1.6, '#6b5a3a', 0.5)
        for (let k = 0; k < this.n(10); k++) {
          const a = Math.random() * Math.PI * 2
          const v = 1.5 + Math.random() * 2
          this.sprites.emit({ x: e.x, y: 0.15, z: e.z, vx: Math.cos(a) * v, vy: 3 + Math.random() * 3, vz: Math.sin(a) * v, color: Math.random() < 0.5 ? '#4a3a22' : '#6b5a3a', size: 0.28, sizeEnd: 0.1, aspect: 0.6, life: 0.6, gravity: 12, drag: 0.4, shape: SHAPE.streak, align: true, add: 0 })
        }
        for (let k = 0; k < this.n(4); k++) this.sprites.emit({ x: e.x + (Math.random() - 0.5) * 0.6, y: 0.2, z: e.z + (Math.random() - 0.5) * 0.6, vy: 0.9, color: '#7a6a48', size: 0.6, sizeEnd: 1.5, life: 0.8, drag: 1.5, shape: SHAPE.puff, add: 0, hold: 0.15 })
        break
      }
      case 'slam':
      case 'quake':
        this.slam(e.x, e.z, e.r ?? 3, c)
        break
      case 'rupture': {
        // The ground gives: a wide ring, a cloud, stones and cracks (a slam the size of the field).
        const R = e.r ?? 12
        this.ring(e.x, e.z, 1, R, c, 0.8)
        this.disc(e.x, e.z, R, c, 0.3)
        this.slam(e.x, e.z, Math.min(5, R * 0.4), c)
        break
      }

      case 'cleave':
        this.arc(e.x, e.z, e.a ?? 0, e.r ?? 2.4, e.dur ?? 0.9, c, 0.2)
        break
      case 'breath': {
        // A cone of the element: tongues that race out and swell, smoke at the end.
        const half = e.dur ?? 0.5
        const R = e.r ?? 6
        this.arc(e.x, e.z, e.a ?? 0, R, half, c, 0.45, true)
        const a = e.a ?? 0
        const sp = this.sprites
        const wave = (): void => {
        for (let k = 0; k < this.n(12); k++) {
          const off = a + (Math.random() - 0.5) * half * 2
          const v = R * (1.6 + Math.random() * 1.1)
          // Hot at the mouth, the element's colour as it swells, its ink at the far end.
          sp.emit({ x: e.x + Math.sin(off) * 0.4, y: 0.9, z: e.z + Math.cos(off) * 0.4, vx: Math.sin(off) * v, vy: Math.random() * 1.2, vz: Math.cos(off) * v, color: k % 6 === 0 ? '#fff4d8' : c, size: 0.8, sizeEnd: 1.5 + R * 0.25, life: 0.38 + Math.random() * 0.22, drag: 2.2, shape: SHAPE.puff, add: 1, hold: 0.25 })
        }
        for (let k = 0; k < this.n(14); k++) {
          const off = a + (Math.random() - 0.5) * half * 2
          const v = R * (2 + Math.random() * 1.4)
          sp.emit({ x: e.x, y: 0.9, z: e.z, vx: Math.sin(off) * v, vy: 0.5 + Math.random(), vz: Math.cos(off) * v, color: Math.random() < 0.5 ? '#ffffff' : c, size: 0.6, sizeEnd: 0.1, aspect: 0.25, align: true, stretch: 0.02, life: 0.3 + Math.random() * 0.15, drag: 2.5, shape: SHAPE.streak })
        }
        for (let k = 0; k < this.n(3); k++) {
          const off = a + (Math.random() - 0.5) * half * 2
          const d = R * (0.6 + Math.random() * 0.4)
          sp.emit({ x: e.x + Math.sin(off) * d, y: 0.6, z: e.z + Math.cos(off) * d, vy: 0.8, color: inkOf(c), size: 0.8, sizeEnd: 1.8, life: 0.8, drag: 1.5, shape: SHAPE.puff, add: 0, hold: 0.2 })
        }
        }
        wave()
        this.later(0.08, wave)
        this.later(0.16, wave)
        break
      }
      case 'beam': {
        // A glow, a white core, sparks along its length and a flare at each end.
        const x2 = e.x2 ?? e.x
        const z2 = e.z2 ?? e.z
        const w = e.r ?? 1
        this.beam(e.x, e.z, x2, z2, w * 1.2, c, 0.4)
        this.beam(e.x, e.z, x2, z2, w * 0.5, '#ffffff', 0.3)
        const sp = this.sprites
        const len = Math.hypot(x2 - e.x, z2 - e.z) || 0.01
        const mx = (e.x + x2) / 2
        const mz = (e.z + z2) / 2
        const ux = (x2 - e.x) / len
        const uz = (z2 - e.z) / len
        sp.emit({ x: mx, y: 0.9, z: mz, dx: ux, dy: 0, dz: uz, color: c, size: len, aspect: Math.min(1, w * 1.1 / len), life: 0.38, shape: SHAPE.band, hold: 0.35 })
        sp.emit({ x: mx, y: 0.9, z: mz, dx: ux, dy: 0, dz: uz, color: '#ffffff', size: len, aspect: Math.min(1, w * 0.35 / len), life: 0.3, shape: SHAPE.band, hold: 0.4 })
        for (let k = 0; k < this.n(12); k++) {
          const t = Math.random()
          sp.emit({ x: e.x + (x2 - e.x) * t, y: 0.9, z: e.z + (z2 - e.z) * t, vx: (Math.random() - 0.5) * 3, vy: 1 + Math.random() * 2, vz: (Math.random() - 0.5) * 3, color: Math.random() < 0.5 ? '#ffffff' : c, size: 0.2, sizeEnd: 0.04, life: 0.35, drag: 2, shape: SHAPE.dot })
        }
        sp.emit({ x: e.x, y: 0.9, z: e.z, color: '#ffffff', size: w * 1.4, sizeEnd: w * 0.6, rot: Math.random(), life: 0.2, shape: SHAPE.star, hold: 0.4 })
        sp.emit({ x: x2, y: 0.9, z: z2, color: c, size: w * 0.5, sizeEnd: w * 2.4, life: 0.3, shape: SHAPE.ring })
        this.particles.flash(x2, 0.9, z2, c, w * 2.2, 0.2)
        break
      }

      case 'dash':
        this.beam(e.x, e.z, e.x2 ?? e.x, e.z2 ?? e.z, 0.45, c, 0.28, 0.6)
        this.wind(e.x, e.z, e.x2 ?? e.x, e.z2 ?? e.z, c)
        break
      case 'drain':
        this.beam(e.x, e.z, e.x2 ?? e.x, e.z2 ?? e.z, 0.22, c, 0.4)
        ps.sparks(e.x, 1, e.z, c, this.n(6), 3, 0.18)
        break
      case 'rewind':
        if (e.x2 !== undefined && e.z2 !== undefined) this.beam(e.x, e.z, e.x2, e.z2, 0.35, c, 0.5)
        this.poof(e.x, e.z, c, 1.2)
        break
      case 'blink':
      case 'summon':
      case 'deploy':
        this.poof(e.x, e.z, c)
        break
      case 'reveal': {
        // Somebody steps out of a cloud (the trapdoor's raiders): seven big soft puffs that swell and hang, in the sprite batch
        // that is drawn anyway. No light, no ring, no sparks, the same count on every device: it costs nothing to speak of.
        const R = e.r ?? 2
        for (let k = 0; k < 7; k++) {
          const a = (k / 6) * Math.PI * 2 + 0.4
          const d = k === 6 ? 0 : R * 0.42
          this.sprites.emit({ x: e.x + Math.cos(a) * d, y: 0.55 + (k % 3) * 0.35, z: e.z + Math.sin(a) * d, vx: Math.cos(a) * d * 0.9, vy: 0.35 + (k % 2) * 0.25, vz: Math.sin(a) * d * 0.9, color: k % 2 ? '#6a6272' : '#8a8494', size: 1.3, sizeEnd: 2.9, life: 0.95 + (k % 3) * 0.2, drag: 2.2, shape: SHAPE.puff, add: 0, hold: 0.4 })
        }
        break
      }
      case 'smoke':
        // A cloud that billows out and hangs: plain smoke, not light.
        for (let k = 0; k < this.n(20); k++) {
          const a = Math.random() * Math.PI * 2
          const d = Math.random() * (e.r ?? 3)
          this.sprites.emit({ x: e.x + Math.cos(a) * d * 0.5, y: 0.3 + Math.random(), z: e.z + Math.sin(a) * d * 0.5, vx: Math.cos(a) * d * 1.4, vy: 0.5 + Math.random() * 0.6, vz: Math.sin(a) * d * 1.4, color: k % 3 ? '#5a5466' : c, size: 1 + Math.random() * 0.6, sizeEnd: 2.4 + Math.random(), life: 1.1 + Math.random() * 0.7, drag: 2.4, shape: SHAPE.puff, add: 0, hold: 0.35 })
        }
        this.particles.flash(e.x, 0.6, e.z, '#ffffff', 2, 0.1)
        break

      case 'roar':
      case 'harvest': {
        // Waves of it: three rings one after the other, and the air shaken.
        const R = e.r ?? 6
        this.ring(e.x, e.z, 0.5, R, c, 0.55)
        this.ring(e.x, e.z, 0.2, R * 0.7, '#ffffff', 0.4)
        this.ring(e.x, e.z, 0.3, R * 0.45, c, 0.3)
        for (let k = 0; k < this.n(10); k++) {
          const a = (k / 10) * Math.PI * 2
          this.sprites.emit({ x: e.x + Math.cos(a) * 0.8, y: 1, z: e.z + Math.sin(a) * 0.8, vx: Math.cos(a) * R * 1.6, vz: Math.sin(a) * R * 1.6, color: '#ffffff', size: 0.8, sizeEnd: 0.2, aspect: 0.1, align: true, life: 0.3, drag: 2, shape: SHAPE.streak })
        }
        break
      }

      case 'blast':
        this.burst(e.x, e.z, e.r ?? 2.4, 'ember', c)
        break
      case 'shieldSlam':
      case 'radiant':
        this.arc(e.x, e.z, e.a ?? 0, 2.4, 1.1, c, 0.22)
        if (id === 'radiant') this.pillar(e.x, e.z, 0.8, 6, '#fff2a8', 0.45)
        break
      case 'swordFall':
      case 'swordBounce': {
        // Steel on packed earth (the sword out of the fallen guard, `sim/fallen.ts`): a little dust knocked up where it lands.
        const n = id === 'swordFall' ? 5 : 3
        for (let k = 0; k < n; k++) {
          const a = k * 2.4 + 0.7
          this.sprites.emit({ x: e.x + Math.cos(a) * 0.25, y: 0.12, z: e.z + Math.sin(a) * 0.25, vx: Math.cos(a) * 0.9, vy: 0.5, vz: Math.sin(a) * 0.9, color: k % 2 ? '#b8a888' : '#9a8c70', size: 0.3, sizeEnd: 0.85, life: 0.5, drag: 2.4, shape: SHAPE.puff, add: 0 })
        }
        break
      }
      case 'pitFall':
        // A raider gone down the trapdoor's pit (`sim/ambush.ts`): dust out of the hole.
        for (let k = 0; k < 6; k++) {
          const a = k * 1.05
          this.sprites.emit({ x: e.x + Math.cos(a) * 0.7, y: 0.2, z: e.z + Math.sin(a) * 0.7, vx: Math.cos(a) * 0.6, vy: 1.1, vz: Math.sin(a) * 0.6, color: k % 2 ? '#8a7a62' : '#a09078', size: 0.6, sizeEnd: 1.7, life: 0.8, drag: 2, shape: SHAPE.puff, add: 0 })
        }
        break
      case 'spike':
        this.pillar(e.x, e.z, 0.5, 2.6, c, 0.35)
        this.slam(e.x, e.z, 1.4, c)
        break
      case 'heal': {
        // Light gathers and rises: a ring on the ground, crosses and motes going up.
        ps.riseRing(e.x, 0.1, e.z, c, 0.7, this.n(16))
        ps.flash(e.x, h * 0.6, e.z, c, 1.8, 0.3)
        this.ring(e.x, e.z, 1.4, 0.4, c, 0.4)
        for (let k = 0; k < this.n(6); k++) {
          const a = (k / 6) * Math.PI * 2
          this.sprites.emit({ x: e.x + Math.cos(a) * 0.55, y: 0.3 + Math.random() * 0.5, z: e.z + Math.sin(a) * 0.55, vy: 1.6 + Math.random(), color: k % 2 ? '#ffffff' : c, size: 0.36, sizeEnd: 0.1, life: 0.7, shape: SHAPE.cross, hold: 0.4 })
        }
        break
      }

      case 'manaPotion':
        // The blue twin of a health potion's glow: a ring opens at the chest and
        // bubbles rise (the level props add the ring of motes on the ground).
        ps.flash(e.x, h * 0.6, e.z, c, 1.6, 0.3)
        this.sprites.emit({ x: e.x, y: h * 0.6, z: e.z, color: c, size: 0.4, sizeEnd: 1.5, life: 0.32, shape: SHAPE.ring })
        for (let k = 0; k < this.n(5); k++) this.sprites.emit({ x: e.x + (Math.random() - 0.5) * 0.8, y: 0.4 + Math.random() * 0.8, z: e.z + (Math.random() - 0.5) * 0.8, vy: 1.6 + Math.random(), color: '#cfe8ff', size: 0.22, sizeEnd: 0.4, life: 0.5, shape: SHAPE.bubble, add: 0.7 })
        break
      case 'buff':
      case 'shield':
      case 'fatalSave':
      case 'mark':
        // A ring that closes round the body, a shell of light, motes rising.
        this.ring(e.x, e.z, 0.3, 1.8, c, 0.5)
        this.sprites.emit({ x: e.x, y: h * 0.6, z: e.z, color: c, size: 2.4, sizeEnd: 1.2, life: 0.3, shape: SHAPE.ring, hold: 0.2 })
        this.sprites.emit({ x: e.x, y: h * 0.6, z: e.z, color: '#ffffff', size: 1, sizeEnd: 0.3, rot: 0.78, life: 0.2, shape: SHAPE.star, hold: 0.3 })
        ps.riseRing(e.x, 0.1, e.z, c, 0.7, this.n(12))
        break
      case 'bastion':
      case 'exosuit':
      case 'rage':
      case 'stasis':
      case 'petrify':
        this.pillar(e.x, e.z, 0.9, 3.2, c, 0.5)
        this.ring(e.x, e.z, 0.3, 2.6, c, 0.6)
        this.ring(e.x, e.z, 2.6, 0.6, '#ffffff', 0.35)
        ps.riseRing(e.x, 0.1, e.z, c, 0.9, this.n(18))
        break

      case 'chest':
        this.levelUp(e.x, e.z)
        break
      default:
        break
    }
  }

  /**
   * The gunslinger on the plains (#210, `coach/cameo.ts`): each beat of the scene in the game's own effects, drawn in the
   * hunter's teal or the beast's fire so the player sees whose it is.
   */
  private cameo(id: string, e: Extract<SimEvent, { t: 'fx' }>, c: string, h: number): void {
    const ps = this.particles
    const sp = this.sprites
    const R = e.r ?? 2
    switch (id) {
      case 'land': {
        // The superhero landing: the ground cracks in his light, a ring of dust runs out, grit flies.
        this.slam(e.x, e.z, R * 0.4, c)
        this.ring(e.x, e.z, 0.4, R * 0.75, '#b8a47c', 0.45)
        for (let k = 0; k < this.n(14); k++) {
          const a = (k / 14) * Math.PI * 2
          sp.emit({ x: e.x + Math.cos(a) * 0.5, y: 0.25, z: e.z + Math.sin(a) * 0.5, vx: Math.cos(a) * R * 2.2, vy: 0.4 + Math.random() * 0.6, vz: Math.sin(a) * R * 2.2, color: k % 3 ? '#c8b48c' : '#efe2c4', size: 0.7, sizeEnd: 1.4, life: 0.7 + Math.random() * 0.3, drag: 3, shape: SHAPE.puff, add: 0, hold: 0.2 })
        }
        ps.flash(e.x, 0.4, e.z, c, 1.5, 0.14)
        break
      }
      case 'thud':
        // The beast comes down: a heavy ring of dust, no light.
        this.ring(e.x, e.z, 0.6, R, '#d0bc94', 0.5)
        for (let k = 0; k < this.n(8); k++) {
          const a = (k / 8) * Math.PI * 2 + 0.3
          sp.emit({ x: e.x + Math.cos(a) * 0.9, y: 0.2, z: e.z + Math.sin(a) * 0.9, vx: Math.cos(a) * 3, vy: 0.5, vz: Math.sin(a) * 3, color: '#c8b48c', size: 0.9, sizeEnd: 1.6, life: 0.8, drag: 3, shape: SHAPE.puff, add: 0, hold: 0.2 })
        }
        break
      case 'roar':
        this.ring(e.x, e.z, 0.5, R, c, 0.5)
        this.ring(e.x, e.z, 0.3, R * 0.6, '#ffffff', 0.35)
        break
      case 'tower':
        // The turret unfolds out of a flash: a column of teal light and a ring on the ground.
        this.poof(e.x, e.z, c)
        this.pillar(e.x, e.z, 0.45, 2.6, c, 0.45)
        this.ring(e.x, e.z, 0.2, R, c, 0.45)
        break
      case 'towerOut':
        // It folds itself away: the ring closes in, a last spark.
        this.ring(e.x, e.z, R, 0.15, c, 0.4)
        this.poof(e.x, e.z, c, 0.8)
        ps.sparks(e.x, 0.6, e.z, c, this.n(8), 3, 0.2)
        break
      case 'shield':
        // The shield enhancement: a shell of light closes round him and a column runs up through it.
        this.ring(e.x, e.z, 0.3, R + 0.6, c, 0.55)
        this.pillar(e.x, e.z, 0.7, 2.6, c, 0.5)
        sp.emit({ x: e.x, y: h * 0.6, z: e.z, color: c, size: 2.8, sizeEnd: 1.6, life: 0.45, shape: SHAPE.ring, hold: 0.3 })
        sp.emit({ x: e.x, y: h * 0.6, z: e.z, color: '#ffffff', size: 1.1, sizeEnd: 0.3, rot: 0.78, life: 0.25, shape: SHAPE.star, hold: 0.3 })
        ps.riseRing(e.x, 0.1, e.z, c, 0.8, this.n(16))
        break
      case 'shieldHit':
        // A blow on the shield: the shell flares where it is struck, and holds.
        sp.emit({ x: e.x, y: h * 0.55, z: e.z, color: c, size: 1.4, sizeEnd: 2.6, life: 0.3, shape: SHAPE.ring, hold: 0.2 })
        ps.flash(e.x, h * 0.55, e.z, c, 1.8, 0.14)
        ps.sparks(e.x, h * 0.55, e.z, '#ffffff', this.n(6), 4, 0.15)
        break
      case 'claw':
        this.arc(e.x, e.z, (e.a ?? 0) + Math.PI, R, 0.8, c, 0.2)
        break
      case 'breath': {
        // The chimera's breath begins (the boss's `breath` look, drawn as one stream): a tongue of fire laid along the ground
        // to the shell, and a burst of it at the jaws.
        const x2 = e.x2 ?? e.x
        const z2 = e.z2 ?? e.z
        const L = Math.hypot(x2 - e.x, z2 - e.z) || 1
        this.arc(e.x, e.z, e.a ?? Math.atan2(x2 - e.x, z2 - e.z), L, 0.2, c, 1.2, true)
        ps.flash(e.x, 1.05, e.z, '#fff0c8', 1.4, 0.12)
        break
      }
      case 'flame': {
        // One gust of the stream, a 16th of the cue: tongues racing from the jaws, dying where the shell is, and the fire
        // breaking on it (spread sideways and back, hot white at the heart of it).
        const x2 = e.x2 ?? e.x
        const z2 = e.z2 ?? e.z
        const dx = x2 - e.x
        const dz = z2 - e.z
        const L = Math.hypot(dx, dz) || 1
        const a = Math.atan2(dx, dz)
        for (let k = 0; k < this.n(7); k++) {
          const off = a + (Math.random() - 0.5) * 0.3
          const v = L * (2.4 + Math.random() * 0.9)
          sp.emit({ x: e.x, y: 1.05, z: e.z, vx: Math.sin(off) * v, vy: -0.25 + Math.random() * 0.4, vz: Math.cos(off) * v, color: k % 3 === 0 ? '#fff4d8' : c, size: 0.45, sizeEnd: 1.25, life: L / v, shape: SHAPE.puff, add: 1, hold: 0.3 })
        }
        for (let k = 0; k < this.n(4); k++) {
          const off = a + (Math.random() - 0.5) * 0.2
          const v = L * (3 + Math.random())
          sp.emit({ x: e.x, y: 1.05, z: e.z, vx: Math.sin(off) * v, vy: 0, vz: Math.cos(off) * v, color: '#ffffff', size: 0.5, sizeEnd: 0.12, aspect: 0.25, align: true, stretch: 0.02, life: L / v, shape: SHAPE.streak })
        }
        // The splash on the shell: out to both sides of the line and a little back toward the beast.
        const px = Math.cos(a)
        const pz = -Math.sin(a)
        for (let k = 0; k < this.n(5); k++) {
          const side = k % 2 ? 1 : -1
          const s2 = 1.6 + Math.random() * 1.6
          sp.emit({ x: x2, y: 0.9 + Math.random() * 0.4, z: z2, vx: px * side * s2 - Math.sin(a) * 0.8, vy: 0.6 + Math.random() * 0.8, vz: pz * side * s2 - Math.cos(a) * 0.8, color: k % 2 ? c : '#ffd27a', size: 0.5, sizeEnd: 1.1, life: 0.3 + Math.random() * 0.15, drag: 3, shape: SHAPE.puff, add: 1, hold: 0.25 })
        }
        ps.flash(x2, 1.0, z2, '#ffb05a', 1.1, 0.1)
        break
      }
      case 'lash': {
        // The serpent tail whips over the beast's back and cracks on the shell: a green whip drawn along its arc in a tenth of
        // a second (tail root high behind the beast → over its head → the shell), a spark of venom where it lands.
        const x2 = e.x2 ?? e.x
        const z2 = e.z2 ?? e.z
        const a = e.a ?? Math.atan2(x2 - e.x, z2 - e.z)
        const y0 = 1.9
        const y2 = 1.1
        // The arc's top: above the beast's head, halfway along.
        const cx = e.x + Math.sin(a) * 1.9
        const cz = e.z + Math.cos(a) * 1.9
        const cy = 2.9
        const N = 22
        for (let i = 0; i <= N; i++) {
          const k = i / N
          const u0 = (1 - k) * (1 - k)
          const u1 = 2 * k * (1 - k)
          const u2 = k * k
          const x = u0 * e.x + u1 * cx + u2 * x2
          const y = u0 * y0 + u1 * cy + u2 * y2
          const z = u0 * e.z + u1 * cz + u2 * z2
          this.later(k * 0.1, () => {
            sp.emit({ x, y, z, color: i % 4 === 0 ? '#d8ff7a' : c, size: 0.5 - k * 0.16, sizeEnd: 0.1, life: 0.26, shape: SHAPE.dot, hold: 0.4 })
            sp.emit({ x, y, z, color: '#f4ffe0', size: 0.2 - k * 0.06, sizeEnd: 0.05, life: 0.18, shape: SHAPE.dot, hold: 0.4 })
            if (i === N) {
              sp.emit({ x, y, z, color: '#ffffff', size: 1.1, sizeEnd: 0.3, rot: Math.random(), life: 0.18, shape: SHAPE.star, hold: 0.3 })
              ps.sparks(x, y, z, '#d8ff7a', this.n(10), 4.5, 0.2)
              ps.flash(x, y, z, c, 1.6, 0.12)
            }
          })
        }
        break
      }
      case 'shot':
      case 'bigShot': {
        // A pistol shot: the flash at the barrel, a tracer to the beast, the hit on it.
        const x2 = e.x2 ?? e.x
        const z2 = e.z2 ?? e.z
        const dx = x2 - e.x
        const dz = z2 - e.z
        const l = Math.hypot(dx, dz) || 1
        const big = id === 'bigShot'
        this.muzzle(e.x, 1.0, e.z, dx / l, dz / l, c, big)
        this.beam(e.x, e.z, x2, z2, big ? 0.32 : 0.1, c, big ? 0.3 : 0.14, 1.0)
        if (big) this.beam(e.x, e.z, x2, z2, 0.12, '#ffffff', 0.22, 1.0)
        this.shotHit('bullet', x2, 1.2, z2, c)
        if (big) ps.flash(x2, 1.2, z2, c, 3, 0.22)
        break
      }
      case 'leap':
        // Off the ground in one bound: a puff of dust where the feet were.
        this.ring(e.x, e.z, 0.3, R, '#d9c9a4', 0.4)
        for (let k = 0; k < this.n(6); k++) {
          const a = Math.random() * Math.PI * 2
          sp.emit({ x: e.x, y: 0.2, z: e.z, vx: Math.cos(a) * 2, vy: 0.6, vz: Math.sin(a) * 2, color: '#c8b48c', size: 0.6, sizeEnd: 1.2, life: 0.6, drag: 3, shape: SHAPE.puff, add: 0, hold: 0.2 })
        }
        break
      case 'step':
        sp.emit({ x: e.x, y: 0.12, z: e.z, vy: 0.3, color: '#c8b48c', size: 0.35, sizeEnd: 0.7, life: 0.4, drag: 2, shape: SHAPE.puff, add: 0, hold: 0.2 })
        break
    }
  }

  /** A lingering ground field's standing visual (its life is in `fieldLife`). */
  field(fx: string, x: number, z: number, r: number, dur: number, color: string, foe = false, el?: El, open = true): void {
    const alight = fx === 'burning' && foe && dur < 60
    if (open && !alight) this.ring(x, z, r * 0.5, r, color, 0.4)
    // What an enemy sets alight is burnt ground with fire standing on it, inside its toothed rim; where patches meet they are one, without (#322: a lane
    // the dragon had burnt was a row of drawn discs).
    if (alight) this.decals.add({ kind: DECAL.scorch, x, z, r: r * 1.08, color: color === '#ffffff' ? '#ff6a1c' : color, light: '#ffd24a', dur: Math.min(dur, 30), open: 0.16, fade: Math.min(0.8, dur * 0.3) })
    if (fx === 'orbital') {
      // (The column stands on the field's own mark: one rim, not two.)
      this.pillar(x, z, r, 16, color, dur, 0.4, foe)
      this.fields[this.fields.length - 1]!.fx = fx
    } else {
      const f = this.stand(x, z, r, color, dur, fx, foe)
      f.el = el
      if (alight) for (const o of this.fields) if (o !== f && o.fx === fx && o.foe && o.dur < 60 && Math.hypot(o.x - x, o.z - z) < (o.r + r) * 0.8) o.joined = f.joined = true
    }
  }

  // ─── Per frame ─────────────────────────────────────────────────────────────

  /**
   * Mirror the sim's projectiles. Light is drawn as layered sprites (`flight`);
   * only a lump of matter keeps a mesh. Call once a frame, before `update`
   * (whatever is stamped into the heads between two updates is drawn once).
   */
  syncProjectiles(list: Projectile[], alpha: number, dt: number): void {
    for (const [p, m] of this.shots) {
      if (p.active) continue
      m.visible = false
      this.shotPool.push(m)
      this.shots.delete(p)
    }
    // Lead by the part of a step the render is ahead of the sim.
    const lead = alpha * (1 / 60)
    for (let i = 0; i < list.length; i++) {
      const p = list[i]!
      if (!p.active) continue
      const s = shotOf(p.fx)
      const size = s.size * (p.aoe > 0 ? 1.15 : 1)
      const x = p.x + p.vx * lead
      const z = p.z + p.vz * lead
      // A lob climbs and falls: its flight has a vertical part (`sim/actors.ts`).
      let vy = 0
      if (p.lob > 0) {
        const k = Math.min(1, p.lobT / p.lob)
        vy = Math.cos(k * Math.PI) * Math.PI * (2.2 + p.lob * 2.4) / p.lob
      }
      const thing = THING_OF_SKILL[p.skill] ?? THING_OF_SHOT[p.fx]
      if (s.body === 'matter' && !thing) {
        let m = this.shots.get(p)
        if (!m) {
          m = this.shotPool.pop()
          if (!m) {
            m = new Mesh(this.orbGeo, basic(false))
            m.renderOrder = 6
            this.root.add(m)
          }
          m.visible = true
          ;(m.material as MeshBasicMaterial).color.set(p.color || s.color)
          m.scale.setScalar(size)
          this.shots.set(p, m)
        }
        // A shot's height is over the ground under it: it climbs a hill with the hill.
        m.position.set(x, p.y + groundAt(x, z), z)
        m.rotation.x += dt * 9
        m.rotation.z += dt * 5
      }
      const el = p.skill ? elOfSkill(p.skill) : null
      // (A plain bolt trails its caster's element, not the violet of the first one ever thrown.)
      this.flight(el === 'spirit' && s.body === 'energy' ? SHOTS.soul! : s === SHOTS.bolt && el && el !== 'steel' ? (OWN_TRAIL[el] ??= { ...s, trail: LOOK[el].c, spark: LOOK[el].l }) : s, x, p.y, z, p.vx, vy, p.vz, size, el && el !== 'steel' ? LOOK[el].c : p.color || s.color, dt, thing, i, el ?? undefined)
    }
  }

  /**
   * One frame of something in flight at (x, y, z) going (vx, vy, vz): its head
   * (stamped for this frame only), the ribbon it leaves and its wake.
   */
  private flight(s: ShotLook, x: number, y: number, z: number, vx: number, vy: number, vz: number, size: number, color: string, dt: number, thing?: ShotThing, n = 0, el?: El): void {
    const hd = this.heads
    const sp = this.sprites
    const speed = Math.hypot(vx, vy, vz) || 1
    const ux = vx / speed
    const uy = vy / speed
    const uz = vz / speed
    const t = this.time
    // ── The head ──
    if (thing) {
      const yaw = Math.atan2(ux, uz)
      const k = LOOK[el ?? elOf(undefined, 'lob:' + (s.wake.includes('fire') ? 'ember' : s.hit === 'physical' ? 'rock' : s.hit === 'poison' ? 'venom' : s.hit === 'frost' ? 'frost' : 'arrow')) as El] ?? LOOK.steel
      const turn = t + n * 0.7
      this.props.stamp({
        kind: thing.kind, x, y, z, size: thing.size * (size > s.size ? 1.1 : 1), color: thing.tint ?? color, light: k.l, glow: thing.glow ?? 0.5,
        yaw: thing.flat ? turn * (thing.yaw ?? 0) : yaw + (thing.yaw ? turn * thing.yaw : 0),
        pitch: thing.flat ? Math.PI / 2 : thing.point ? Math.PI / 2 - Math.asin(uy) : thing.tumble ? turn * thing.tumble : -Math.asin(uy),
        roll: thing.roll ? turn * thing.roll : 0
      })
      if (s.wake.includes('fire')) hd.stamp({ x: x - ux * (0.3 + thing.size * 0.75), y: y - uy * (0.3 + thing.size * 0.75), z: z - uz * (0.3 + thing.size * 0.75), dx: -ux, dy: -uy, dz: -uz, color: s.trail, size: 1.2 + thing.size * 1.7, aspect: 0.62, rot: (t % 200) * -1.1 + n * 3.7, life: 1, shape: SHAPE.blaze })
    } else if (s.wake.includes('fire') && s.body === 'energy') {
      // A ball of fire: it churns, and its flames are torn off backwards. (`rot` is its clock; its middle lies 0.27 of its length before the sprite's.)
      const len = size * 5 * (0.97 + 0.03 * Math.sin(t * 31 + n))
      hd.stamp({ x: x - ux * len * 0.27, y: y - uy * len * 0.27, z: z - uz * len * 0.27, dx: ux, dy: uy, dz: uz, color, size: len, aspect: 0.5, rot: (t % 200) + n * 3.7, life: 1, shape: SHAPE.fireball })
    } else if (s.body === 'energy') {
      const flick = 0.9 + 0.1 * Math.sin(t * 47 + x * 3)
      const len = (size * 3.4 + speed * 0.04) * flick
      // A dark rim, the coloured body, a white-hot eye: it holds its shape before snow and sky (light alone does not).
      hd.stamp({ x: x - ux * len * 0.18, y: y - uy * len * 0.18, z: z - uz * len * 0.18, dx: ux, dy: uy, dz: uz, color, size: len, aspect: 0.6, life: 1, shape: SHAPE.comet })
      if (s.spin !== undefined) hd.stamp({ x, y, z, color: s.spark, size: size * 1.9, rot: t * (s.spin === SHAPE.claw ? 9 : 4), life: 1, shape: s.spin, add: s.spin === SHAPE.bubble ? 0.6 : 1 }, 0.85)
    } else if (s.body === 'soul') {
      // A will-o'-the-wisp: cold fire round a pale heart, and somebody looking out of it. (The ball lies 0.27 of its length before the sprite's middle.)
      const len = size * 5.4 * (0.95 + 0.05 * Math.sin(t * 19 + n))
      hd.stamp({ x: x - ux * len * 0.27, y: y - uy * len * 0.27, z: z - uz * len * 0.27, dx: ux, dy: uy, dz: uz, color, size: len, aspect: 0.56, rot: (t * 0.7) % 200 + size * 9 + n * 3.7, life: 1, shape: SHAPE.fireball })
      for (const side of [-1, 1]) hd.stamp({ x: x + ux * 0.06 + side * size * 0.27, y: y + size * 0.16, z: z + uz * 0.06 + 0.12, dx: 0, dy: 1, dz: 0, color: '#10164a', size: size * 0.62, aspect: 0.6, life: 1, shape: SHAPE.dot, add: 0 })
      const r = this.low ? 0.5 : 1
      // Licks of it stay hanging in the air and go out, one after another; sparks of its light drift down.
      if (Math.random() < dt * 40 * r) sp.emit({ x: x - ux * 0.5 + (Math.random() - 0.5) * 0.2, y: y + (Math.random() - 0.5) * 0.2, z: z - uz * 0.5 + (Math.random() - 0.5) * 0.2, vx: ux * 1.2, vy: 0.9 + Math.random() * 0.6, vz: uz * 1.2, color, size: size * 2.1, sizeEnd: size * 0.5, aspect: 0.6, align: true, rot: Math.random() * 40, life: 0.34 + Math.random() * 0.14, drag: 1, shape: SHAPE.blaze, hold: 0.3 })
      if (Math.random() < dt * 26 * r) sp.emit({ x: x - ux * 0.6, y, z: z - uz * 0.6, vx: (Math.random() - 0.5) * 0.9, vy: -0.3, vz: (Math.random() - 0.5) * 0.9, color: s.spark, size: 0.16, sizeEnd: 0.03, life: 0.55, shape: SHAPE.dot })
      return
    } else if (s.body === 'slug') {
      // A round of aether, and rings of split air it leaves standing. (Its foot is where it is; the strands trail behind.)
      const len = size * 10.5
      hd.stamp({ x: x - ux * len * 0.2, y: y - uy * len * 0.2, z: z - uz * len * 0.2, dx: ux, dy: uy, dz: uz, color, size: len, aspect: 0.3, rot: (t * 1.4 + n * 0.37) % 10, life: 1, shape: SHAPE.slug })
      if (Math.random() < dt * (this.low ? 16 : 34)) sp.emit({ x: x - ux * 0.7, y: y - uy * 0.7, z: z - uz * 0.7, color, size: 0.16, sizeEnd: 0.62, life: 0.24, shape: SHAPE.ring, hold: 0.1 })
      return
    } else if (s.body === 'point') {
      // The shaft along the flight, the point a glint.
      hd.stamp({ x: x - ux * 0.35, y: y - uy * 0.35, z: z - uz * 0.35, dx: ux, dy: uy, dz: uz, color, size: Math.max(0.9, size * 4.2), aspect: 0.75, life: 1, shape: SHAPE.needle, add: 0.55 })
      hd.stamp({ x, y, z, color: s.spark, size: size * 1.6, life: 1, shape: SHAPE.star, rot: t * 6 }, 0.9)
      if (s.wake.includes('fire')) {
        // A rocket's exhaust: a flame out of its tail.
        hd.stamp({ x: x - ux * 0.6, y: y - uy * 0.6, z: z - uz * 0.6, dx: -ux, dy: -uy, dz: -uz, color: s.trail, size: 1.1 * (0.85 + Math.random() * 0.3), aspect: 0.45, life: 1, shape: SHAPE.streak })
      }
    } else {
      // Matter: its mesh, and a ring of its trail's colour round it so it reads on dark ground.
      hd.stamp({ x, y, z, color: s.trail, size: size * 2.3, life: 1, shape: SHAPE.ring })
      if (s.wake.includes('fire')) hd.stamp({ x, y: y + size * 0.9, z, color: '#ffd27a', size: 0.5 * (0.7 + Math.random() * 0.6), rot: Math.random() * 3, life: 1, shape: SHAPE.star })
    }
    // ── The ribbon: a short streak along the way it went, fading over a few frames ──
    const seg = speed * dt * 2.2 + 0.2
    const width = s.body === 'point' ? 0.1 : size * 1.2
    const plain = s.body === 'point' && !s.wake.includes('fire')
    // (A ball of fire trails flames, no ribbon.)
    if (!s.wake.includes('fire') || s.body === 'point') sp.emit({
      x: x - ux * seg * 0.5, y: y - uy * seg * 0.5, z: z - uz * seg * 0.5, dx: ux, dy: uy, dz: uz,
      color: plain ? '#ffffff' : s.trail, size: seg, sizeEnd: seg,
      aspect: Math.min(1, width / seg), life: plain ? 0.12 : 0.2, hold: 0, shape: SHAPE.band, add: plain ? 0.25 : 0
    })
    // ── The wake ──
    const r = this.low ? 0.5 : 1
    const chance = (perSecond: number): boolean => Math.random() < dt * perSecond * r
    const jx = (): number => (Math.random() - 0.5) * size
    for (const w of s.wake) {
      switch (w) {
        case 'fire':
          if (chance(45)) sp.emit({ x: x + jx(), y: y + jx(), z: z + jx(), vx: -ux * 2 + (Math.random() - 0.5) * 1.5, vy: 1.4 + Math.random() * 2, vz: -uz * 2 + (Math.random() - 0.5) * 1.5, color: Math.random() < 0.5 ? s.spark : s.trail, size: 0.6 * (0.6 + size), sizeEnd: 0.12, aspect: 0.62, align: true, rot: Math.random() * 40, life: 0.28 + Math.random() * 0.2, drag: 2, shape: SHAPE.blaze, hold: 0.4 })
          if (chance(40)) this.particles.emit({ x, y, z, vx: (Math.random() - 0.5) * 0.8, vy: 0.5 + Math.random() * 0.6, vz: (Math.random() - 0.5) * 0.8, color: s.trail, size: size * 1.7, sizeEnd: 0.05, life: 0.22 + Math.random() * 0.12 })
          break
        case 'smoke':
          if (chance(16)) sp.emit({ x: x - ux * size, y, z: z - uz * size, vx: (Math.random() - 0.5) * 0.6, vy: 0.5 + Math.random() * 0.5, vz: (Math.random() - 0.5) * 0.6, color: '#4a4440', size: size * 1.1 + 0.2, sizeEnd: size * 2.6 + 0.5, life: 0.55 + Math.random() * 0.3, drag: 1.2, shape: SHAPE.puff, add: 0, hold: 0.1 })
          break
        case 'frost':
          if (chance(28)) sp.emit({ x: x + jx(), y: y + jx(), z: z + jx(), vx: (Math.random() - 0.5) * 1.2, vy: -0.4 - Math.random(), vz: (Math.random() - 0.5) * 1.2, color: Math.random() < 0.5 ? '#ffffff' : s.trail, size: 0.2 + Math.random() * 0.16, sizeEnd: 0.04, rot: Math.random() * 3, spin: 4, life: 0.4, shape: SHAPE.shard, hold: 0.3 })
          break
        case 'shadow':
          if (chance(26)) sp.emit({ x: x + jx(), y: y + jx(), z: z + jx(), vx: (Math.random() - 0.5) * 0.8, vy: 0.3 + Math.random() * 0.6, vz: (Math.random() - 0.5) * 0.8, color: '#1c0f33', size: size * 1.4, sizeEnd: size * 2.2, life: 0.4, drag: 1.5, shape: SHAPE.puff, add: 0, hold: 0.1 })
          if (chance(24)) sp.emit({ x: x + jx(), y: y + jx(), z: z + jx(), vx: (Math.random() - 0.5) * 2, vy: 0.8 + Math.random(), vz: (Math.random() - 0.5) * 2, color: s.spark, size: 0.16, sizeEnd: 0.03, life: 0.4, shape: SHAPE.dot })
          break
        case 'holy':
          if (chance(18)) sp.emit({ x: x + jx(), y: y + jx(), z: z + jx(), vy: 0.6 + Math.random() * 0.6, color: Math.random() < 0.5 ? '#ffffff' : s.trail, size: 0.3, sizeEnd: 0.05, life: 0.42, shape: SHAPE.cross, hold: 0.3 })
          break
        case 'venom':
          if (chance(22)) sp.emit({ x: x + jx(), y: y + jx(), z: z + jx(), vx: (Math.random() - 0.5) * 0.8, vy: 0.2, vz: (Math.random() - 0.5) * 0.8, color: s.color, size: 0.14 + Math.random() * 0.14, sizeEnd: 0.08, life: 0.5, gravity: 5, shape: SHAPE.bubble, add: 0.6 })
          break
        case 'water':
          if (chance(30)) sp.emit({ x: x + jx(), y: y + jx(), z: z + jx(), vx: -ux * 1.5 + (Math.random() - 0.5) * 1.5, vy: 0.6 + Math.random(), vz: -uz * 1.5 + (Math.random() - 0.5) * 1.5, color: Math.random() < 0.5 ? '#ffffff' : s.color, size: 0.16, sizeEnd: 0.05, aspect: 0.5, align: true, life: 0.4, gravity: 9, shape: SHAPE.streak, add: 0.7 })
          break
        case 'arcane':
          if (chance(30)) {
            const a = t * 9 + Math.random() * 6.28
            sp.emit({ x: x + Math.cos(a) * size * 0.8, y: y + Math.sin(a) * size * 0.8, z, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 1.4, vz: (Math.random() - 0.5), color: Math.random() < 0.4 ? '#ffffff' : s.spark, size: 0.16, sizeEnd: 0.03, life: 0.35, drag: 2, shape: SHAPE.dot })
          }
          if (chance(5)) sp.emit({ x, y, z, color: s.color, size: size * 2.2, sizeEnd: size * 2.6, rot: Math.random() * 6, life: 0.08, shape: SHAPE.bolt, hold: 0.4 })
          break
        case 'dust':
          if (chance(10)) sp.emit({ x, y, z, vx: (Math.random() - 0.5) * 0.4, vy: 0.2, vz: (Math.random() - 0.5) * 0.4, color: '#c8bca8', size: 0.25, sizeEnd: 0.6, life: 0.4, shape: SHAPE.puff, add: 0 })
          break
        case 'leaf':
          if (chance(14)) sp.emit({ x: x + jx(), y, z: z + jx(), vx: (Math.random() - 0.5) * 1.6, vy: 0.6, vz: (Math.random() - 0.5) * 1.6, color: Math.random() < 0.5 ? s.trail : s.spark, size: 0.2, sizeEnd: 0.14, aspect: 0.5, rot: Math.random() * 6, spin: 6, life: 0.6, gravity: 3, drag: 1.5, shape: SHAPE.slash, add: 0.3 })
          break
        case 'blood':
          if (chance(20)) sp.emit({ x, y, z, vx: (Math.random() - 0.5), vy: 0.5, vz: (Math.random() - 0.5), color: s.color, size: 0.16, sizeEnd: 0.08, aspect: 0.45, align: true, life: 0.45, gravity: 10, shape: SHAPE.streak, add: 0.35 })
          break
        case 'air':
          break
      }
    }
  }

  /**
   * What a body is under, shown on the body (called once a frame per unit in
   * view): flames licking up a burning one, bubbles off a poisoned one, stars
   * circling a stunned head, ice round a frozen one, a shell of light round an
   * invulnerable or shielded one, frost at the feet of a slowed one.
   */
  statusTells(u: Pick<Unit, 'x' | 'z' | 'r' | 'h' | 'vx' | 'vz' | 'statuses' | 'shield'>, dt: number): void {
    const sp = this.sprites
    const hd = this.heads
    const t = this.time
    const rate = this.low ? 0.5 : 1
    const chance = (perSecond: number): boolean => Math.random() < dt * perSecond * rate
    const around = (k = 0.8): [number, number] => { const a = Math.random() * Math.PI * 2; return [u.x + Math.cos(a) * u.r * k, u.z + Math.sin(a) * u.r * k] }
    let shell = ''
    for (const s of u.statuses) {
      switch (s.id) {
        case 'burn':
          if (chance(24)) { const [x, z] = around(1.05); sp.emit({ x, y: 0.2 + Math.random() * u.h * 0.7, z, vx: (Math.random() - 0.5) * 0.4, vy: 1.8 + Math.random() * 1.4, vz: (Math.random() - 0.5) * 0.4, color: '#ff6a1c', size: 0.6 + u.r * 0.7, sizeEnd: 0.2, aspect: 0.62, align: true, rot: Math.random() * 40, life: 0.42, drag: 1.4, shape: SHAPE.blaze, hold: 0.5 }) }
          if (chance(3)) { const [x, z] = around(0.5); sp.emit({ x, y: u.h * 0.9, z, vy: 1, color: '#4a4440', size: 0.4, sizeEnd: 0.9, life: 0.8, shape: SHAPE.puff, add: 0, hold: 0.2 }) }
          break
        case 'poison':
          if (chance(12)) { const [x, z] = around(1.1); sp.emit({ x, y: 0.4 + Math.random() * u.h * 0.5, z, vy: 0.7 + Math.random() * 0.6, color: '#8dff5a', size: 0.22 + Math.random() * 0.18, sizeEnd: 0.42, life: 0.7, shape: SHAPE.bubble, add: 0.6 }) }
          if (chance(4)) { const [x, z] = around(0.6); sp.emit({ x, y: u.h * 0.6, z, vy: -0.4, color: '#5fbf3a', size: 0.16, sizeEnd: 0.08, aspect: 0.45, align: true, life: 0.5, gravity: 7, shape: SHAPE.streak, add: 0.4 }) }
          break
        case 'bleed':
          if (chance(7)) { const [x, z] = around(0.6); sp.emit({ x, y: u.h * 0.6, z, vx: (Math.random() - 0.5), vy: 0.4, vz: (Math.random() - 0.5), color: '#ff4a6a', size: 0.18, sizeEnd: 0.08, aspect: 0.45, align: true, life: 0.45, gravity: 9, shape: SHAPE.streak, add: 0.3 }) }
          break
        case 'stun':
        case 'confuse': {
          // Stars (or swirls) circling the head: drawn every frame, never a puff.
          const col = s.id === 'stun' ? '#ffe04a' : '#d28bff'
          for (let i = 0; i < 3; i++) {
            const a = t * 5 + (i / 3) * Math.PI * 2
            hd.stamp({ x: u.x + Math.cos(a) * 0.45 * Math.max(0.8, u.r), y: u.h + 0.35 + Math.sin(a * 2) * 0.05, z: u.z + Math.sin(a) * 0.45 * Math.max(0.8, u.r), color: col, size: 0.46, rot: t * 4 + i, life: 1, shape: s.id === 'stun' ? SHAPE.star : SHAPE.ring })
          }
          break
        }
        case 'slow':
          // Frost holding the feet: low crystals round them.
          for (let i = 0; i < 3; i++) {
            const a = (i / 3) * Math.PI * 2 + 1.2
            hd.stamp({ x: u.x + Math.cos(a) * u.r * 1.1, y: 0.15, z: u.z + Math.sin(a) * u.r * 1.1, color: '#cfeeff', size: 0.45, rot: a, life: 1, shape: SHAPE.shard, add: 0.5 }, 0.8)
          }
          if (chance(6)) { const [x, z] = around(1); sp.emit({ x, y: 0.1, z, vy: 0.5, color: '#e8f8ff', size: 0.2, sizeEnd: 0.04, rot: Math.random() * 3, life: 0.6, shape: SHAPE.shard }) }
          break
        case 'frozen':
          // Held in ice: crystals round it, a glint off them now and then.
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + 0.4
            hd.stamp({ x: u.x + Math.cos(a) * u.r * 1.15, y: 0.3 + (i % 3) * u.h * 0.25, z: u.z + Math.sin(a) * u.r * 1.15, color: i % 2 ? '#e8f8ff' : '#9fd4ff', size: 0.85 + (i % 3) * 0.2, rot: a, life: 1, shape: SHAPE.shard, add: 0.45 }, 0.9)
          }
          if (chance(5)) sp.emit({ x: u.x + (Math.random() - 0.5) * u.r, y: 0.3 + Math.random() * u.h, z: u.z + (Math.random() - 0.5) * u.r, color: '#ffffff', size: 0.5, sizeEnd: 0.05, life: 0.25, shape: SHAPE.star, hold: 0.3 })
          break
        case 'fear':
          if (chance(5)) { const a = Math.random() * Math.PI * 2; sp.emit({ x: u.x, y: u.h * 0.9, z: u.z, vx: Math.cos(a) * 1.6, vy: 1.4, vz: Math.sin(a) * 1.6, color: '#9fdcff', size: 0.18, sizeEnd: 0.06, aspect: 0.5, align: true, life: 0.4, gravity: 7, shape: SHAPE.streak }) }
          break
        case 'haste':
        case 'accelerate':
          if (chance(10)) { const [x, z] = around(0.8); sp.emit({ x, y: 0.3 + Math.random() * u.h * 0.6, z, vx: -u.vx * 0.6, vz: -u.vz * 0.6, color: Math.random() < 0.5 ? '#ffffff' : '#7fd8ff', size: 0.7, sizeEnd: 0.2, aspect: 0.08, align: true, life: 0.25, shape: SHAPE.streak }) }
          break
        case 'damageUp':
        case 'enrage': {
          const col = s.id === 'enrage' ? '#ff4a3a' : '#ffb04a'
          if (chance(12)) { const [x, z] = around(0.8); sp.emit({ x, y: 0.1, z, vy: 2.4 + Math.random(), color: col, size: 0.55, sizeEnd: 0.1, aspect: 0.3, align: true, life: 0.45, shape: SHAPE.streak }) }
          break
        }
        case 'frenzy':
          // Red bubbles streaming up round the body.
          if (chance(22)) { const [x, z] = around(0.9); sp.emit({ x, y: 0.1 + Math.random() * u.h * 0.4, z, vy: 2.2 + Math.random() * 1.6, color: Math.random() < 0.5 ? '#ff2a2a' : '#ff6a4a', size: 0.32 + Math.random() * 0.25, sizeEnd: 0.1, life: 0.8, shape: SHAPE.bubble }) }
          break
        case 'regen':
          if (chance(5)) { const [x, z] = around(0.8); sp.emit({ x, y: 0.2, z, vy: 1.4, color: '#7dff8a', size: 0.26, sizeEnd: 0.08, life: 0.7, shape: SHAPE.cross, hold: 0.4 }) }
          break
        case 'invulnerable':
        case 'reflect':
          shell = '#fff2a8'
          break
        case 'overheat':
          if (chance(6)) sp.emit({ x: u.x, y: u.h * 0.8, z: u.z, vx: (Math.random() - 0.5), vy: 1.6, vz: (Math.random() - 0.5), color: '#d8d0c8', size: 0.4, sizeEnd: 1, life: 0.6, shape: SHAPE.puff, add: 0, hold: 0.2 })
          break
        case 'stealth':
          if (chance(5)) { const [x, z] = around(0.6); sp.emit({ x, y: 0.3 + Math.random() * u.h * 0.5, z, vy: 0.4, color: '#5a5466', size: 0.5, sizeEnd: 1, life: 0.6, shape: SHAPE.puff, add: 0, hold: 0.2 }) }
          break
        default:
          break
      }
    }
    if (!shell && u.shield > 0) shell = '#ffe9a8'
    if (shell) {
      // A shell of light round the body, breathing.
      const k = 1 + 0.05 * Math.sin(t * 5)
      hd.stamp({ x: u.x, y: u.h * 0.55, z: u.z, color: shell, size: Math.max(u.h, u.r * 2.4) * 1.25 * k, life: 1, shape: SHAPE.bubble, add: 0.7 }, 0.45)
    }
  }

  /**
   * A boss's presence on the ground (#74): two broken rings of its colour that
   * turn under it, and motes rising off it. Call every frame it stands.
   */
  aura(x: number, z: number, r: number, color: string, dt: number): void {
    this.teles.stamp(MARK.presence, x, z, 0, 0.05, r, 0, 0, 0, 0.85, color)
    if (Math.random() < dt * (this.low ? 4 : 9)) {
      const ang = Math.random() * Math.PI * 2
      const d = r * (0.55 + Math.random() * 0.4)
      this.sprites.emit({ x: x + Math.cos(ang) * d, y: 0.1, z: z + Math.sin(ang) * d, vy: 1.2 + Math.random() * 1.4, color: Math.random() < 0.35 ? '#ffffff' : color, size: 0.2, sizeEnd: 0.04, life: 0.9 + Math.random() * 0.5, shape: SHAPE.dot, hold: 0.3 })
    }
  }

  /** A projectile of `kind` lands at (x, y, z): as its element, with a ring of light. */
  shotHit(kind: string, x: number, y: number, z: number, color?: string): void {
    const s = shotOf(kind)
    const col = color || s.color
    this.impact({ x, y, z, dx: 0, dz: 0, type: s.hit, blow: s.blow ?? 'slash', heavy: s.size >= 0.45, crit: false, dot: false, size: 0.4 + s.size, toHero: false, color: s.hit === 'physical' || s.hit === 'pierce' ? undefined : col })
    this.sprites.emit({ x, y, z, color: s.spark, size: s.size * 1.2, sizeEnd: s.size * 4.5, life: 0.22, shape: SHAPE.ring })
  }

  /** A flame that stands (a post of the fire pillar, the ring of fire): a tall one and a smaller, hotter one before it, both alive. */
  private standingFlame(x: number, y: number, z: number, size: number, color: Color, seed: number): void {
    const clock = -(this.time % 200) * 0.9 + (seed % 7)
    const hd = this.heads
    hd.stamp({ x, y: y + size * 0.72, z, dx: Math.sin(this.time * 3 + seed) * 0.12, dy: 1, dz: 0, color, size: size * 1.9, aspect: 0.62, rot: clock, life: 1, shape: SHAPE.blaze })
    if (!this.low) hd.stamp({ x: x + size * 0.12, y: y + size * 0.42, z: z + 0.12, dx: Math.sin(this.time * 4 + seed + 2) * 0.16, dy: 1, dz: 0, color, size: size * 1.2, aspect: 0.7, rot: clock * 1.3 + 3, life: 1, shape: SHAPE.blaze })
  }

  /** Ground an enemy has set alight: flames stand on it in its own colour, one lit after the other, and smoke goes up. */
  private burnOn(p: Field, dt: number): void {
    const edge = Math.min(1, p.t / 0.3, (p.dur - p.t) / 0.6)
    const own = p.hex !== '#ffffff'
    if (Math.random() < dt * (this.low ? 7 : 15) * Math.min(2.4, 0.4 + p.r * 0.45) * Math.max(0, edge)) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * p.r * 0.95
      const size = (0.95 + Math.random() * 0.75) * (1.15 - 0.4 * d / p.r)
      this.kit.tinted('fire', own ? p.hex : undefined, () => this.kit.blaze(p.x + Math.cos(a) * d, 0.2 + size * 0.2, p.z + Math.sin(a) * d, size, 0.45 + Math.random() * 0.25, 0, 1.7 + Math.random() * 1.3, 0, Math.random() < 0.3))
    }
    if (!this.low && Math.random() < dt * 0.9) this.sprites.emit({ x: p.x + (Math.random() - 0.5) * p.r, y: 0.8, z: p.z + (Math.random() - 0.5) * p.r, vy: 1.1, color: '#2e2830', size: 0.6, sizeEnd: 1.7, life: 1.1, shape: SHAPE.puff, add: 0, hold: 0.15 })
  }

  /** What a standing field does each frame, by its kind. */
  private fieldLife(p: Field, dt: number): void {
    if (p.fx === 'pillar') {
      // The column itself: great tongues of flame climbing out of it, one after the other.
      if (Math.random() < dt * (this.low ? 16 : 30)) {
        const a = Math.random() * Math.PI * 2
        const d = Math.sqrt(Math.random()) * p.r * 0.7
        this.kit.blaze(p.x + Math.cos(a) * d, 0.4 + Math.random() * 0.6, p.z + Math.sin(a) * d, 1.7 + Math.random(), 0.5, 0, 7 + Math.random() * 3, 0, Math.random() < 0.35)
      }
      return
    }
    if (p.fx === 'burning' && p.foe && p.dur < 60) {
      this.burnOn(p, dt)
      return
    }
    if (p.el && p.el !== 'fire' && p.el !== 'poison' && p.fx !== 'orbital') {
      // Its element rises off it, a little at a time.
      if (Math.random() < dt * (this.low ? 2.5 : 5) * Math.min(2, 0.5 + p.r * 0.3)) {
        const a = Math.random() * Math.PI * 2
        const d = Math.sqrt(Math.random()) * p.r * 0.9
        this.kit.shed(p.el, p.x + Math.cos(a) * d, 0.3, p.z + Math.sin(a) * d, 0.6, 1)
      }
      return
    }
    const x = p.x
    const z = p.z
    const r = p.r
    const area = Math.min(3, 0.5 + r * 0.4)
    const rate = (this.low ? 0.5 : 1) * area
    const chance = (perSecond: number): boolean => Math.random() < dt * perSecond * rate
    const at = (): [number, number] => { const a = Math.random() * Math.PI * 2; const d = Math.sqrt(Math.random()) * r; return [x + Math.cos(a) * d, z + Math.sin(a) * d] }
    const col = p.hex
    const sp = this.sprites
    switch (p.fx) {
      case 'burning':
      case 'pillar':
      case 'ember':
        if (chance(26)) { const [fx, fz] = at(); sp.emit({ x: fx, y: 0.1, z: fz, vx: (Math.random() - 0.5) * 0.6, vy: 1.8 + Math.random() * 2, vz: (Math.random() - 0.5) * 0.6, color: '#ff6a1c', size: 0.9 + Math.random() * 0.5, sizeEnd: 0.3, aspect: 0.62, align: true, rot: Math.random() * 40, life: 0.42 + Math.random() * 0.2, drag: 1.5, shape: SHAPE.blaze, hold: 0.5 }) }
        if (chance(5)) { const [fx, fz] = at(); sp.emit({ x: fx, y: 0.5, z: fz, vy: 0.8, color: '#3a3430', size: 0.6, sizeEnd: 1.5, life: 1, shape: SHAPE.puff, add: 0, hold: 0.2 }) }
        break
      case 'venom':
      case 'poison':
        if (chance(14)) { const [fx, fz] = at(); sp.emit({ x: fx, y: 0.1, z: fz, vy: 0.5 + Math.random() * 0.6, color: col, size: 0.16 + Math.random() * 0.2, sizeEnd: 0.36, life: 0.7, shape: SHAPE.bubble, add: 0.6 }) }
        if (chance(4)) { const [fx, fz] = at(); sp.emit({ x: fx, y: 0.3, z: fz, vy: 0.3, color: inkOf(col), size: 0.9, sizeEnd: 1.8, life: 1.4, shape: SHAPE.puff, add: 0, hold: 0.3 }) }
        break
      case 'haste': {
        // Wind circling the ground.
        if (chance(10)) {
          const a = Math.random() * Math.PI * 2
          const d = r * (0.4 + Math.random() * 0.5)
          sp.emit({ x: x + Math.cos(a) * d, y: 0.3 + Math.random() * 0.8, z: z + Math.sin(a) * d, vx: -Math.sin(a) * 5, vz: Math.cos(a) * 5, color: Math.random() < 0.5 ? '#ffffff' : col, size: 1, sizeEnd: 0.3, aspect: 0.06, align: true, life: 0.3, drag: 1, shape: SHAPE.streak })
        }
        break
      }
      case 'banner':
        if (chance(10)) { const [fx, fz] = at(); sp.emit({ x: fx, y: 0.1, z: fz, vy: 1.4 + Math.random(), color: Math.random() < 0.5 ? '#ffffff' : col, size: 0.24, sizeEnd: 0.06, life: 0.9, shape: SHAPE.cross, hold: 0.3 }) }
        break
      case 'orbital':
        if (chance(16)) { const [fx, fz] = at(); sp.emit({ x: fx, y: 7, z: fz, vy: -16, color: Math.random() < 0.5 ? '#ffffff' : col, size: 1.2, sizeEnd: 0.4, aspect: 0.1, align: true, life: 0.4, shape: SHAPE.streak }) }
        break
      default:
        if (chance(12)) { const [fx, fz] = at(); this.particles.emit({ x: fx, y: 0.1, z: fz, vy: 1.5 + Math.random() * 2, color: col, size: 0.24, sizeEnd: 0.04, life: 0.7 }) }
    }
  }
  /** `simTime` is the sim's own clock: ground previews fill by it (see `telegraphs.ts`). */
  update(dt: number, simTime = 0): void {
    this.time += dt
    if (this.queue.length) {
      const due = this.queue.filter(q => q.at <= this.time)
      if (due.length) {
        this.queue = this.queue.filter(q => q.at > this.time)
        for (const q of due) q.fn()
      }
    }
    let live = 0
    for (const p of this.rings) {
      p.t += dt
      const k = p.t / p.dur
      if (k >= 1) continue
      const e = 1 - (1 - k) * (1 - k)
      this.teles.stamp(MARK.ring, p.x, p.z, 0, p.y, p.r0 + (p.r1 - p.r0) * e, 0, p.seed, k, 1, p.color)
      this.rings[live++] = p
    }
    this.rings.length = live
    live = 0
    for (const p of this.arcs) {
      p.t += dt
      const k = p.t / p.dur
      if (k >= 1) continue
      const e = 1 - (1 - k) * (1 - k)
      if (p.breath) this.teles.stamp(MARK.breath, p.x, p.z, p.a, 0.05, p.r * (0.3 + 0.7 * e), p.half, 0, k, 1, p.color)
      else this.teles.stamp(MARK.crescent, p.x, p.z, p.a, 0.7, p.r * (0.7 + 0.3 * e), p.half, 0, k, 1, p.color)
      this.arcs[live++] = p
    }
    this.arcs.length = live
    for (const p of this.discs) {
      if (!p.active) continue
      p.t += dt
      const k = p.t / p.dur
      if (k >= 1) { p.active = false; p.mesh.visible = false; continue }
      p.mat.opacity = (1 - k) * (p.mat.blending === AdditiveBlending ? 0.7 : 0.5)
    }
    live = 0
    for (const p of this.fields) {
      p.t += dt
      if (p.t >= p.dur) {
        if (p.pillar) { p.pillar.visible = false; this.pillars.push(p.pillar) }
        continue
      }
      // It fades in and out at its ends.
      const edge = Math.max(0, Math.min(1, p.t / 0.18, (p.dur - p.t) / 0.4))
      if (!p.joined) this.teles.stamp(MARK.field, p.x, p.z, 0, 0.045, p.r, p.foe ? 1 : 0, 0, p.t / p.dur, edge * (0.5 + 0.5 * p.light), p.color)
      if (p.pillar) {
        ;(p.pillar.material as MeshBasicMaterial).opacity = (0.55 + 0.15 * Math.sin(this.time * 14)) * p.light * edge
        p.pillar.rotation.y += dt * 2.5
      }
      this.fieldLife(p, dt)
      this.fields[live++] = p
    }
    this.fields.length = live
    for (const p of this.beams) {
      if (!p.active) continue
      p.t += dt
      const k = p.t / p.dur
      if (k >= 1) { p.active = false; p.mesh.visible = false; continue }
      p.mat.opacity = 1 - k
      // A beam is never steady: its width shivers.
      p.mesh.scale.y = p.w * 2 * (1 - k * 0.6) * (0.82 + 0.18 * Math.sin(this.time * 71 + p.seed) * Math.sin(this.time * 23 + p.seed))
    }
    for (const p of this.orbs) {
      if (!p.active) continue
      p.t += dt
      const k = Math.min(1, p.t / p.dur)
      // (A wisp never flies straight: it swings out to its side and home again.)
      const off = p.kind === 'soul' ? Math.sin(k * Math.PI) * Math.sin(k * Math.PI * 1.5 + 0.5) * 0.2 : 0
      const x = p.x0 + (p.x1 - p.x0) * k + (p.z1 - p.z0) * off
      const z = p.z0 + (p.z1 - p.z0) * k - (p.x1 - p.x0) * off
      const y = p.y0 + (p.y1 - p.y0) * k + Math.sin(k * Math.PI) * p.arc
      p.mesh.position.set(x, y + groundAt(x, z), z)
      p.mesh.rotation.x += dt * 7
      const hex = '#' + p.mat.color.getHexString()
      const look = p.kind ? shotOf(p.kind) : moteLook(hex, p.trail, p.size)
      const inv = 1 / Math.max(1e-4, dt)
      this.flight(look, x, y, z, (x - p.px) * inv, (y - p.py) * inv, (z - p.pz) * inv, p.size, hex, dt, p.kind ? THING_OF_SHOT[p.kind] : undefined, 0, p.el)
      p.px = x
      p.py = y
      p.pz = z
      if (k >= 1) { p.active = false; p.mesh.visible = false }
    }
    this.decals.update(dt)
    this.tethers.update(dt)
    this.bigOnes(dt)
    this.props.update(dt)
    this.particles.update(dt)
    this.sprites.update(dt)
    this.trails.update(dt)
    this.teles.update(dt, simTime)
    this.loot.update(dt)
    this.risen.update(performance.now())
    // Draw what was stamped since the last update, and start the next frame's list.
    this.heads.end()
    this.heads.begin()
    this.impactsLeft = this.low ? 3 : 6
  }

  setViewport(heightPx: number, fovDeg: number): void {
    this.particles.setScale(heightPx, fovDeg)
  }

  clear(): void {
    for (const list of [this.discs, this.beams, this.orbs] as Pooled[][]) {
      for (const p of list) { p.active = false; p.mesh.visible = false }
    }
    for (const f of this.fields) if (f.pillar) { f.pillar.visible = false; this.pillars.push(f.pillar) }
    this.fields.length = this.rings.length = this.arcs.length = 0
    this.queue = []
    for (const [, m] of this.shots) { m.visible = false; this.shotPool.push(m) }
    this.shots.clear()
    this.decals.clear()
    this.props.clear()
    this.tethers.clear()
    this.storm.clear()
    for (const p of [...this.crackers, ...this.birds, ...this.walls, ...this.stars, ...this.bubbles, ...this.spits]) p.stop()
    this.particles.clear()
    this.sprites.clear()
    this.heads.clear()
    this.trails.clear()
    this.teles.clear()
    this.loot.clear()
    this.risen.clear()
  }

  dispose(): void {
    this.discGeo.dispose()
    this.planeGeo.dispose()
    this.orbGeo.dispose()
    this.pillarGeo.dispose()
    this.decals.dispose()
    this.props.dispose()
    this.storm.dispose()
    for (const p of [...this.crackers, ...this.birds, ...this.walls, ...this.stars, ...this.bubbles, ...this.spits]) p.dispose()
    this.particles.dispose()
    this.sprites.dispose()
    this.heads.dispose()
    this.trails.dispose()
    this.teles.dispose()
    this.loot.dispose()
    this.risen.dispose()
    this.root.traverse((o) => { const m = (o as Mesh).material as MeshBasicMaterial | undefined; if (m && m.dispose) m.dispose() })
    this.root.removeFromParent()
  }
}
