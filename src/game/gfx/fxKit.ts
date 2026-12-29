import type { TetherSpec } from './tether'
import type { BoltSpec } from './lightning'
import type { StarSpec } from './star'
import { Color } from 'three'
import type { DamageType, SimEvent } from '../sim/types'
import { ENEMY_BY_ID, MINIONS } from '../data/enemies'
import { SKILL_BY_ID } from '../data/skills'
import { skillElement } from '../data/skillSounds'
import type { Sector } from './fireWave'
import { DECAL, Decals, type Decal, type DecalSpec } from './fxDecals'
import type { PropSpec, Props } from './fxProps'
import { SHAPE, type Shape, type Sprites, type SpriteSpec } from './particles'

/**
 * ─── The language of the elements (#322) ─────────────────────────────────────
 *
 * Every skill, every enemy's attack and every boss's special speaks it, so a player knows WHAT struck before he reads a word:
 *
 *   colour     three flat tones an element, on ink
 *   ground     a pattern of its own, as wide as the attack reaches (`fxDecals.ts`)
 *   bits       what flies: tongues of flame, splinters of ice, forks, notes, leaves, gears
 *   things     what the attack IS, solid (`fxProps.ts`)
 *
 * This file is the grammar: how an element sheds bits, runs out in a wave, sweeps, links two bodies, blows in a cone, falls. What
 * a single skill says with it stands in `skillFx.ts`.
 */

export type El =
  | 'steel' | 'fire' | 'ice' | 'shock' | 'holy' | 'shadow' | 'poison' | 'blood' | 'earth' | 'wind' | 'nature' | 'arcane' | 'time' | 'spirit' | 'song'
  | 'tech' | 'command' | 'water' | 'sand'

export interface Look { c: string; l: string; d: string; mark: Decal; pop: Shape }

/** Colour, its light, its deep tone; the pattern on the ground; the shape a hit pops in. */
export const LOOK: Readonly<Record<El, Look>> = {
  steel: { c: '#f2e6c4', l: '#ffffff', d: '#8d8a94', mark: DECAL.dashes, pop: SHAPE.star },
  fire: { c: '#ff6a1c', l: '#ffd24a', d: '#a8240c', mark: DECAL.scorch, pop: SHAPE.blaze },
  ice: { c: '#6fc4ff', l: '#eefaff', d: '#2a6fb8', mark: DECAL.frost, pop: SHAPE.shard },
  shock: { c: '#ffe03a', l: '#ffffff', d: '#5a7cff', mark: DECAL.forks, pop: SHAPE.bolt },
  holy: { c: '#ffcf4a', l: '#fffbe0', d: '#c47a18', mark: DECAL.sun, pop: SHAPE.cross },
  shadow: { c: '#9a5cff', l: '#e4c8ff', d: '#2c1450', mark: DECAL.gloom, pop: SHAPE.claw },
  poison: { c: '#7be03a', l: '#e6ff9a', d: '#2f7a24', mark: DECAL.splat, pop: SHAPE.bubble },
  blood: { c: '#e8304e', l: '#ffb0b8', d: '#7a0e24', mark: DECAL.splat, pop: SHAPE.claw },
  earth: { c: '#b98448', l: '#f0d8a0', d: '#5e4028', mark: DECAL.cracks, pop: SHAPE.star },
  wind: { c: '#8fe6b8', l: '#f4fff4', d: '#2f8f78', mark: DECAL.spiral, pop: SHAPE.swoosh },
  nature: { c: '#5fc24a', l: '#d8ff8a', d: '#2a6e34', mark: DECAL.wreath, pop: SHAPE.claw },
  arcane: { c: '#e060f0', l: '#ffe0ff', d: '#6a2a9a', mark: DECAL.rune, pop: SHAPE.star },
  time: { c: '#3fc8f0', l: '#e4fcff', d: '#1d5f9a', mark: DECAL.clock, pop: SHAPE.ring },
  spirit: { c: '#7f9cff', l: '#e0f0ff', d: '#3a3f9c', mark: DECAL.wisps, pop: SHAPE.comet },
  song: { c: '#ff74c8', l: '#ffe6f6', d: '#a02a80', mark: DECAL.chord, pop: SHAPE.ring },
  tech: { c: '#34e0c0', l: '#e0fff8', d: '#14786e', mark: DECAL.hex, pop: SHAPE.ring },
  command: { c: '#ffa832', l: '#fff0b8', d: '#a84a10', mark: DECAL.crown, pop: SHAPE.star },
  water: { c: '#36b4e8', l: '#e4fbff', d: '#1a5c9c', mark: DECAL.ripple, pop: SHAPE.bubble },
  sand: { c: '#e0bc6c', l: '#fff0c4', d: '#8a6430', mark: DECAL.spiral, pop: SHAPE.star }
}

const OF_TYPE: Readonly<Record<DamageType, El>> = {
  physical: 'steel', pierce: 'steel', true: 'steel', fire: 'fire', frost: 'ice', holy: 'holy', poison: 'poison', acid: 'poison', temporal: 'time', beam: 'shock',
  shadow: 'shadow', blood: 'blood'
}
/** A thing in flight or a blast, by the name the sim gives it. */
const OF_SHOT: Readonly<Record<string, El>> = {
  fireball: 'fire', ember: 'fire', meteor: 'fire', bomb: 'fire', rocket: 'fire', aether: 'tech', blast: 'tech', bolt: 'arcane', rock: 'earth', shadow: 'shadow', curse: 'shadow',
  void: 'shadow', web: 'steel', water: 'water', geyser: 'water', holy: 'holy', venom: 'poison', icicle: 'ice', frost: 'ice', roots: 'nature', flask: 'blood', arrow: 'steel', spear: 'steel',
  bullet: 'steel', drill: 'earth', burning: 'fire', pillar: 'fire', poison: 'poison', haste: 'time', banner: 'command', orbital: 'shock', sinkhole: 'earth'
}
/** Who strikes with something the damage type does not say (a treant's slam is wood, a troll's is rock). */
export const OF_FOE: Readonly<Record<string, El>> = {
  treant: 'nature', elderTreant: 'nature', thornfather: 'nature',
  corruptedTreant: 'shadow', voidDragon: 'shadow', voidDrake: 'shadow', highDemon: 'shadow', doomKnight: 'shadow', necromancer: 'shadow',
  sphinx: 'sand', sphinxAcolyte: 'sand',
  cyclops: 'earth', cyclopsBrute: 'earth', boreMole: 'earth', cragMole: 'earth', ironGolem: 'earth', ironColossus: 'earth', gargoyle: 'earth', demonMiner: 'earth',
  leviathan: 'water', naga: 'water', nagaOracle: 'water', seaDemon: 'water', tideSerpent: 'water',
  archDemon: 'fire', pitLord: 'fire', imp: 'fire', elderDragon: 'fire', drakeHatchling: 'fire', wyvernMatriarch: 'fire', emberLord: 'fire',
  hydra: 'poison', spider: 'poison', broodSpider: 'poison', broodMother: 'poison', broodling: 'poison',
  frostGiant: 'ice', frostJarl: 'ice', frostThane: 'ice'
}
const OF_SKILL: Readonly<Record<string, El>> = {
  // The Shadowblade's steel is shadow steel; the monk's body is his chi (the dragon's green).
  starFan: 'shadow', danceOfBlades: 'shadow', grapplingHook: 'steel', sanguineFlask: 'blood', palmStrike: 'wind', flyingKick: 'wind', whirlwindKick: 'wind',
  tigerStance: 'command', craneStance: 'holy', risingDragon: 'nature', hundredFists: 'steel', shieldThrow: 'holy', shieldSlam: 'steel', shieldShove: 'steel',
  frostfireComet: 'fire', rocketJump: 'fire'
}

/** The element of a skill, as the eye should read it. */
export const elOfSkill = (id: string): El => {
  const own = OF_SKILL[id]
  if (own) return own
  const def = SKILL_BY_ID[id]
  if (!def) return 'arcane'
  const base = OF_SKILL[def.capstone ?? '']
  if (base) return base
  const s = skillElement(def)
  return s === 'physical' ? 'steel' : s
}
/** These say how it hurts, not what it is made of. */
const PLAIN: ReadonlySet<string> = new Set(['physical', 'pierce', 'true'])
const memo = new Map<string, El | ''>()
/** The element behind an effect: the skill or the enemy it comes from, else what flies in it. '' : nobody says (its own colour speaks). */
export const elOf = (by: string | undefined, id: string, type?: DamageType): El | '' => {
  const key = `${by ?? ''}|${id}|${type ?? ''}`
  const was = memo.get(key)
  if (was !== undefined) return was
  let el: El | '' = ''
  const what = id.slice(id.indexOf(':') + 1)
  if (by && SKILL_BY_ID[by]) el = elOfSkill(by)
  else if (id.includes(':') && OF_SHOT[what] && !(what === 'rock' && by && OF_FOE[by.split(':')[0]!])) el = OF_SHOT[what]!
  else if (by) {
    const [kind, ability] = by.split(':') as [string, string?]
    const def = ENEMY_BY_ID[kind] ?? MINIONS[kind]
    const a = ability ? ENEMY_BY_ID[kind]?.abilities.find(q => q.kind === ability && q.type && !PLAIN.has(q.type)) : undefined
    if (a) el = a.type === 'beam' && OF_FOE[kind] === 'earth' ? 'fire' : OF_TYPE[a.type!]
    else if (OF_FOE[kind]) el = OF_FOE[kind]
    else if (def && !PLAIN.has(def.type)) el = OF_TYPE[def.type]
    else if (id === 'slam' || id === 'quake') el = 'earth'
    else if (def) el = 'steel'
  }
  if (!el && type) el = OF_TYPE[type]
  memo.set(key, el)
  return el
}
export const elOfType = (t: DamageType): El => OF_TYPE[t]

export type FxEvent = Extract<SimEvent, { t: 'fx' }>
/** A body an effect may ride on. */
export interface Body { x: number; z: number; h: number; r: number }

/** What the kit draws with: the pools of `Vfx`. */
export interface KitHost {
  readonly sprites: Sprites
  readonly heads: Sprites
  readonly decals: Decals
  readonly props: Props
  readonly weak: boolean
  /** The lowest rungs: every pixel is dear. The shapes stay, what only lies over them goes. */
  readonly bare: boolean
  later(delay: number, fn: () => void): void
  ring(x: number, z: number, r0: number, r1: number, color: string, dur?: number, y?: number): void
  arc(x: number, z: number, a: number, r: number, half: number, color: string, dur?: number, breath?: boolean): void
  pillar(x: number, z: number, r: number, h: number, color: string, dur: number, light?: number, foe?: boolean): void
  flash(x: number, y: number, z: number, color: string, size?: number, life?: number): void
  tether(s: TetherSpec): void
  fuse(body: Body | null, x: number, z: number, h: number, r: number, dur: number): void
  phoenix(x0: number, z0: number, x1: number, z1: number): void
  firewall(x: number, z: number, r: number, h: number, color: string, dur: number, s?: Sector): void
  lightning(s: BoltSpec): void
  star(s: StarSpec): void
  bubble(x: number, z: number, r: number, dur: number, color: string): void
}

const TAU = Math.PI * 2
const hsl = { h: 0, s: 0, l: 0 }
const _c = new Color()
const tints = new Map<string, Look | null>()
/** The element in an attacker's own colour, where that is another hue than the element's. */
const tintOf = (el: El, color: string): Look | null => {
  const key = el + color
  let t = tints.get(key)
  if (t === undefined) {
    const own = _c.set(LOOK[el].c).getHSL(hsl).h
    const { h, s, l } = _c.set(color).getHSL(hsl)
    const off = Math.abs(((h - own + 1.5) % 1) - 0.5)
    t = s < 0.3 || off < 0.11 ? null : {
      ...LOOK[el], c: '#' + _c.setHSL(h, Math.max(0.7, s), Math.min(0.66, Math.max(0.5, l))).getHexString(),
      l: '#' + _c.setHSL(h, 0.9, 0.88).getHexString(), d: '#' + _c.setHSL(h, 0.6, 0.26).getHexString()
    }
    tints.set(key, t)
  }
  return t
}
const R = Math.random
const mid = (): number => R() - 0.5

export class FxKit {
  constructor(readonly v: KitHost) {}

  /** An attacker with a colour of his own (the sky drake's violet fire): the element keeps its shapes and takes his colour. */
  private tint: Look | null = null
  look(el: El): Look { return this.tint ?? LOOK[el] }
  /** Draw `fn` (and what it leaves for later) in this colour. */
  tinted(el: El, color: string | undefined, fn: () => void): void {
    const was = this.tint
    this.tint = color ? tintOf(el, color) : null
    fn()
    this.tint = was
  }

  /** Fewer on a weak device; never none. */
  n(count: number): number { return this.v.weak ? Math.max(1, Math.round(count * 0.5)) : count }

  sp(s: SpriteSpec): void { this.v.sprites.emit(s) }
  prop(s: PropSpec): void { this.v.props.add(s) }
  later(t: number, fn: () => void): void {
    const tint = this.tint
    this.v.later(t, () => { const was = this.tint; this.tint = tint; fn(); this.tint = was })
  }

  /** The element's own pattern on the ground (or another), `r` metres wide. */
  mark(el: El, x: number, z: number, r: number, dur: number, o: Partial<DecalSpec> = {}): void {
    const k = this.look(el)
    // (A burn from a stroke cools for a while; the other patterns are light and go with what made them.)
    const cools = k.mark === DECAL.forks && o.kind === undefined && dur < 1.4
    this.v.decals.add({ kind: k.mark, x, z, r, color: k.c, light: k.l, ...(cools ? { fade: dur + 0.5 } : {}), ...o, dur: (cools ? dur + 0.6 : dur) * (this.v.bare ? 0.65 : 1) })
  }

  // ─── Bits ──────────────────────────────────────────────────────────────────

  /** A toon cloud: dust, smoke, steam, spray. */
  cloud(x: number, y: number, z: number, size: number, color: string, life = 0.6, vx = 0, vy = 0.6, vz = 0, light = 0.5): void {
    this.sp({ x, y, z, vx, vy, vz, color, size: size * 0.55, sizeEnd: size * 1.25, rot: R() * TAU, spin: mid() * 1.4, life, drag: 2.6, shape: SHAPE.cloud, add: light, hold: 0.35 })
  }

  /** A tongue of flame. */
  blaze(x: number, y: number, z: number, size: number, life = 0.4, vx = 0, vy = 2.4, vz = 0, hot = false): void {
    this.sp({ x, y, z, vx, vy, vz, color: this.tint ? (hot ? this.tint.l : this.tint.c) : hot ? '#ffb02a' : '#ff6a1c', size, sizeEnd: size * 0.3, aspect: 0.62, align: true, rot: R() * 40, life, drag: 1.2, shape: SHAPE.blaze, add: 1, hold: 0.4 })
  }

  /** Cold fire: a soul's flame, blue with a pale heart. */
  ghost(x: number, y: number, z: number, size: number, life = 0.45, vx = 0, vy = 2, vz = 0): void {
    this.sp({ x, y, z, vx, vy, vz, color: this.look('spirit').c, size, sizeEnd: size * 0.35, aspect: 0.6, align: true, rot: R() * 40, life, drag: 1.4, shape: SHAPE.blaze, hold: 0.35 })
  }

  /** Burning gas: it rolls out white-hot and cools to smoke. */
  gas(x: number, y: number, z: number, size: number, life = 0.7, vx = 0, vy = 1.4, vz = 0): void {
    this.sp({ x, y, z, vx, vy, vz, color: this.tint ? this.tint.c : '#ff6a1c', size: size * 0.6, sizeEnd: size * 1.35, rot: R() * TAU, life, drag: 3.2, shape: SHAPE.gas, hold: 0.7 })
  }

  /** A straight stroke from one point to another, on ink. */
  bar(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, w: number, color: string, life: number, heart = 1, hold = 0.55): void {
    const dx = x1 - x0
    const dy = y1 - y0
    const dz = z1 - z0
    const len = Math.hypot(dx, dy, dz) || 0.01
    this.sp({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2, dx, dy, dz, color, size: len + w * 0.5, aspect: Math.min(1, w / len), life, shape: SHAPE.bar, add: heart, hold })
  }

  /** Light out of the sky: a sheaf of rays round the spot, and sparks climbing it. (One wide column would only hide the blow.) */
  shaft(el: El, x: number, z: number, r: number, h: number, dur: number): void {
    const k = this.look(el)
    const rays = 3 + this.n(3)
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2 + 0.5
      const px = x + Math.sin(a) * r * 1.15
      const pz = z + Math.cos(a) * r * 1.15
      this.bar(px, 0.05, pz, px, h * (0.45 + 0.4 * R()), pz, r * (i % 2 ? 0.2 : 0.34), i % 2 ? k.l : k.c, dur * (0.7 + 0.3 * R()), 0.9, 0.3)
    }
    const n = this.n(7)
    for (let i = 0; i < n; i++) { const a = i * 2.4; this.sp({ x: x + Math.sin(a) * r, y: 0.2 + R() * 1.4, z: z + Math.cos(a) * r, vy: 7 + R() * 4, color: i % 2 ? k.c : k.l, size: 0.8, sizeEnd: 0.2, aspect: 0.2, align: true, life: 0.4, shape: SHAPE.bar, hold: 0.4 }) }
  }

  /** Lightning between two points: one crooked channel and its branches (`lightning.ts`), `times` over along another way. `w`: how thick, metres. */
  bolt(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, w = 0.16, el: El = 'shock', times = 2): void {
    const k = this.look(el)
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0)
    // (The element's yellow is what it leaves on the ground; the air round a stroke glows blue.)
    const color = el === 'shock' && !this.tint ? '#5f6dff' : k.c
    for (let q = 0; q < times; q++) {
      const strike = (): void => this.v.lightning({ x0, y0, z0, x1, y1, z1, w: w * (q ? 0.18 : 0.24), color, branches: len > 2 ? this.n(Math.min(5, 1 + Math.round(len * 0.4))) : 0, dur: len > 2 ? 0.3 : 0.2, wild: 0.24 })
      if (q) this.later(q * 0.1, strike)
      else strike()
    }
  }

  /** What an element throws off: `n` bits out of (x, y, z), as far as about `r` metres. With (dx, dz) they go that way. */
  shed(el: El, x: number, y: number, z: number, r: number, n: number, dx = 0, dz = 0): void {
    const k = this.look(el)
    const has = dx !== 0 || dz !== 0
    const base = Math.atan2(dx, dz)
    const m = this.n(n)
    for (let i = 0; i < m; i++) {
      const a = has ? base + mid() * 1.3 : (i / m) * TAU + R() * 0.7
      const v = r * (1.1 + R() * 1.3)
      const vx = Math.sin(a) * v
      const vz = Math.cos(a) * v
      const sz = Math.min(1.3, 0.55 + r * 0.16)
      switch (el) {
        case 'fire':
          this.blaze(x + vx * 0.05, y, z + vz * 0.05, (0.7 + R() * 0.5) * sz, 0.32 + R() * 0.2, vx * 0.8, 2.2 + R() * 2.4, vz * 0.8, i % 3 === 0)
          if (i % 2) this.sp({ x, y, z, vx: vx * 1.2, vy: 3 + R() * 3, vz: vz * 1.2, color: k.l, size: 0.13, sizeEnd: 0.03, aspect: 0.3, align: true, stretch: 0.02, life: 0.6, gravity: 8, shape: SHAPE.streak })
          break
        case 'ice':
          if (i % 2) this.prop({ kind: 'crystal', x, y, z, size: (0.26 + R() * 0.22) * sz, color: k.c, light: k.l, dur: 0.65 + R() * 0.25, vx, vy: 2.6 + R() * 2.4, vz, gravity: 13, pitch: R() * 3, spinPitch: 9, spinRoll: 5, glow: 0.7, tin: 0.04 })
          else this.sp({ x, y, z, vx: vx * 1.5, vy: 0.8 + R(), vz: vz * 1.5, color: k.l, size: 0.6 * sz, sizeEnd: 0.1, aspect: 0.4, align: true, life: 0.28, drag: 4, shape: SHAPE.needle })
          break
        case 'shock':
          this.bolt(x, y, z, x + vx * 0.42, Math.max(0.15, y + mid() * 1.2), z + vz * 0.42, 0.1 * sz, 'shock', 1)
          break
        case 'holy':
          this.sp({ x: x + vx * 0.16, y: y * 0.4 + R() * 0.5, z: z + vz * 0.16, vy: 2.4 + R() * 2, color: i % 2 ? k.c : k.l, size: 0.42 * sz, sizeEnd: 0.12, life: 0.6, shape: SHAPE.cross, hold: 0.4 })
          break
        case 'shadow':
          this.cloud(x + vx * 0.08, y, z + vz * 0.08, 0.7 * sz, k.d, 0.42, vx * 0.7, 0.5 + R(), vz * 0.7, 0.25)
          if (i % 2) this.sp({ x, y, z, vx: vx * 0.9, vy: 1.4, vz: vz * 0.9, color: k.c, size: 0.6 * sz, sizeEnd: 0.2, rot: R() * TAU, spin: 7, life: 0.34, drag: 2, shape: SHAPE.claw, hold: 0.4 })
          break
        case 'poison':
          this.sp({ x: x + vx * 0.1, y, z: z + vz * 0.1, vx: vx * 0.45, vy: 1.2 + R() * 1.6, vz: vz * 0.45, color: k.c, size: 0.3 * sz + R() * 0.16, sizeEnd: 0.5 * sz, life: 0.6 + R() * 0.3, drag: 1.4, shape: SHAPE.bubble, add: 0.6 })
          if (i % 2) this.prop({ kind: 'drop', x, y, z, size: 0.26 * sz, color: k.c, light: k.l, dur: 0.6, vx, vy: 3 + R() * 2, vz, gravity: 13, glow: 0.5, tin: 0.03 })
          break
        case 'blood':
          this.prop({ kind: 'drop', x, y, z, size: (0.2 + R() * 0.18) * sz, color: k.c, light: k.l, dur: 0.6 + R() * 0.2, vx, vy: 2.6 + R() * 2.6, vz, gravity: 13, glow: 0.4, tin: 0.03 })
          break
        case 'earth':
          this.prop({ kind: 'rock', x, y: Math.max(0.1, y), z, size: (0.2 + R() * 0.3) * sz, color: i % 2 ? '#9a7a54' : '#7d6248', light: k.l, dur: 0.8 + R() * 0.4, vx: vx * 0.9, vy: 3.2 + R() * 3.4, vz: vz * 0.9, gravity: 13, pitch: R() * 3, spinPitch: 7, spinRoll: 4, tin: 0.03 })
          if (i % 2) this.cloud(x + vx * 0.12, 0.25, z + vz * 0.12, 0.85 * sz, '#d8c4a0', 0.55, vx * 0.8, 0.5, vz * 0.8, 0.3)
          break
        case 'sand':
          this.cloud(x + vx * 0.1, 0.3 + R() * 0.4, z + vz * 0.1, 0.8 * sz, i % 2 ? k.c : k.l, 0.55, vx, 0.6 + R(), vz, 0.4)
          break
        case 'wind': {
          // Strokes that turn round the middle as they leave.
          const s = Math.sin(a)
          const c = Math.cos(a)
          this.sp({ x: x + s * r * 0.35, y: 0.3 + R() * 1.1, z: z + c * r * 0.35, vx: c * v * 1.1 + s * v * 0.5, vy: 0.6, vz: -s * v * 1.1 + c * v * 0.5, color: i % 3 ? k.l : k.c, size: 1.1 * sz, sizeEnd: 0.5, aspect: 0.4, align: true, life: 0.34, drag: 2, shape: SHAPE.swoosh, hold: 0.35 })
          break
        }
        case 'nature':
          this.prop({ kind: 'leaf', x, y, z, size: (0.26 + R() * 0.14) * sz, color: i % 2 ? k.c : k.d, light: k.l, dur: 0.9 + R() * 0.3, vx, vy: 2.4 + R() * 1.6, vz, gravity: 5, yaw: R() * 6, spinYaw: 5, spinPitch: 6, glow: 0.4, tin: 0.05 })
          break
        case 'arcane':
          this.sp({ x: x + vx * 0.08, y: y + mid() * 0.5, z: z + vz * 0.08, vx: vx * 0.9, vy: 1 + R() * 2, vz: vz * 0.9, color: i % 3 === 0 ? k.l : i % 3 === 1 ? k.c : '#7fd8ff', size: 0.44 * sz, sizeEnd: 0.08, rot: R() * 2, spin: 5, life: 0.5, drag: 1.6, shape: SHAPE.star, hold: 0.35 })
          break
        case 'time':
          if (i % 3 === 0) this.prop({ kind: 'gear', x, y, z, size: 0.36 * sz, color: k.c, light: k.l, dur: 0.6, vx: vx * 0.7, vy: 2, vz: vz * 0.7, gravity: 5, yaw: R() * 3, spinRoll: 8, glow: 0.8, tin: 0.05 })
          else this.sp({ x, y, z, vx: vx * 1.1, vy: 0.6 + R(), vz: vz * 1.1, color: i % 2 ? k.l : k.c, size: 0.34 * sz, sizeEnd: 0.1, life: 0.4, drag: 3, shape: SHAPE.ring, hold: 0.3 })
          break
        case 'spirit':
          this.ghost(x + vx * 0.12, y * 0.5 + 0.15, z + vz * 0.12, 0.85 * sz, 0.5 + R() * 0.25, vx * 0.45, 1.7 + R() * 1.3, vz * 0.45)
          if (i % 2) this.sp({ x: x + vx * 0.1, y, z: z + vz * 0.1, vx: vx * 0.6, vy: 1 + R(), vz: vz * 0.6, color: k.l, size: 0.17, sizeEnd: 0.03, life: 0.7, drag: 1.5, shape: SHAPE.dot })
          break
        case 'song':
          this.prop({ kind: 'note', x: x + vx * 0.1, y, z: z + vz * 0.1, size: 0.5 * sz, color: i % 2 ? k.c : '#8ad0ff', light: k.l, dur: 0.75 + R() * 0.25, vx: vx * 0.55, vy: 1.4 + R(), vz: vz * 0.55, roll: mid(), spinRoll: mid() * 4, glow: 0.8 })
          break
        case 'tech':
          this.sp({ x, y, z, vx: vx * 1.2, vy: 1 + R() * 2.4, vz: vz * 1.2, color: i % 2 ? k.c : k.l, size: 0.42 * sz, sizeEnd: 0.1, aspect: 0.3, align: true, life: 0.36, gravity: 6, shape: SHAPE.bar, hold: 0.4 })
          break
        case 'command':
          this.sp({ x: x + vx * 0.08, y, z: z + vz * 0.08, vx, vy: 1.6 + R() * 2, vz, color: i % 2 ? k.c : k.l, size: 0.4 * sz, sizeEnd: 0.1, spin: 4, life: 0.5, drag: 2, shape: SHAPE.star, hold: 0.4 })
          break
        case 'water':
          if (i % 2) this.prop({ kind: 'drop', x, y: Math.max(0.2, y), z, size: (0.26 + R() * 0.16) * sz, color: k.c, light: k.l, dur: 0.7, vx, vy: 3.4 + R() * 3, vz, gravity: 13, glow: 0.6, tin: 0.03 })
          else this.cloud(x + vx * 0.1, 0.3, z + vz * 0.1, 0.75 * sz, k.l, 0.4, vx * 0.8, 1.6 + R() * 1.6, vz * 0.8, 1)
          break
        default:
          this.sp({ x, y, z, vx: vx * 1.7, vy: 1 + R() * 2.4, vz: vz * 1.7, color: i % 2 ? k.l : k.c, size: 0.5 * sz, sizeEnd: 0.08, aspect: 0.2, align: true, stretch: 0.02, life: 0.26, gravity: 7, drag: 2, shape: SHAPE.bar, hold: 0.4 })
      }
    }
  }

  /** The hit itself: one hard white frame, then the element's own shape, big. */
  pop(el: El, x: number, y: number, z: number, k = 1): void {
    const o = this.look(el)
    this.v.flash(x, y, z, o.l, 0.7 * k, 0.08)
    this.sp({ x, y, z, color: '#ffffff', size: 1.1 * k, sizeEnd: 0.4 * k, rot: R(), life: 0.07, shape: SHAPE.star, hold: 0.5 })
    if (el === 'fire') for (let i = 0; i < 3; i++) this.blaze(x + mid() * 0.4, y - 0.2, z, 1.05 * k, 0.3, (i - 1) * 1.6, 2.6, 0, i === 1)
    else if (el === 'shock') for (let i = 0; i < 4; i++) { const a = i * 1.57 + R(), v = 0.8 * k; this.bolt(x, y, z, x + Math.sin(a) * v, Math.max(0.1, y + mid() * v), z + Math.cos(a) * v, 0.11, 'shock', 1) }
    else if (el === 'nature' || el === 'shadow' || el === 'blood') for (let i = 0; i < 3; i++) this.sp({ x, y, z, color: i === 1 ? o.l : o.c, size: 1.15 * k, sizeEnd: 1.4 * k, rot: i * 2.1 + R(), spin: 3, life: 0.2, shape: SHAPE.claw, hold: 0.4 })
    else if (el === 'wind') for (let i = 0; i < 2; i++) this.sp({ x, y, z, color: i ? o.l : o.c, size: 1.4 * k, sizeEnd: 1.8 * k, aspect: 0.6, rot: i * 3 + R(), spin: 8, life: 0.2, shape: SHAPE.swoosh, hold: 0.4 })
    else if (el === 'song') this.prop({ kind: 'note', x, y, z, size: 0.75 * k, color: o.c, light: o.l, dur: 0.34, vy: 1.6, roll: mid() * 0.8, glow: 0.9 })
    else if (el === 'spirit') {
      // It bursts: cold flames all round, the tallest straight up, where the soul goes.
      const m = this.n(6)
      for (let i = 0; i < m; i++) { const a = (i / m) * TAU + R() * 0.5; this.ghost(x + Math.sin(a) * 0.15, y - 0.1, z + Math.cos(a) * 0.15, 0.95 * k, 0.34 + R() * 0.1, Math.sin(a) * 3 * k, 0.9 + R() * 1.6, Math.cos(a) * 3 * k) }
      this.ghost(x, y, z, 1.5 * k, 0.5, 0, 3, 0)
      this.sp({ x, y, z, color: o.c, size: 0.5 * k, sizeEnd: 1.9 * k, life: 0.24, shape: SHAPE.ring, hold: 0.2 })
    }
    else this.sp({ x, y, z, color: o.c, size: 0.95 * k, sizeEnd: 1.45 * k, rot: R() * 0.8, life: 0.2, shape: o.pop, hold: 0.45 })
  }

  // ─── Whole gestures ────────────────────────────────────────────────────────

  /** It runs out from the middle: the pattern opens to the true reach, a rim runs with it, bits fly off the rim. */
  wave(el: El, x: number, z: number, r: number, o: { dur?: number; n?: number; mark?: Decal; follow?: Body | null } = {}): void {
    const k = this.look(el)
    const dur = o.dur ?? 0.75
    const open = Math.min(0.32, 0.1 + r * 0.025)
    this.mark(el, x, z, r, dur, { open, wave: true, strength: r > 4 ? 0.85 : 1, fade: Math.max(0.2, dur - open * 0.7), ...(o.mark !== undefined ? { kind: o.mark } : {}), follow: o.follow ?? null })
    if (!this.v.bare) this.v.ring(x, z, r * 0.15, r, k.c, 0.42)
    if (!this.v.bare) this.v.flash(x, 0.8, z, k.l, Math.min(2.6, 1 + r * 0.25), 0.12)
    const n = this.n(o.n ?? Math.min(12, 5 + Math.round(r)))
    this.later(0.12, () => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R() * 0.3; this.shed(el, x + Math.sin(a) * r * 0.6, 0.35, z + Math.cos(a) * r * 0.6, Math.min(1.6, r * 0.3), 1, Math.sin(a), Math.cos(a)) } })
  }

  /** Something heavy comes down on the ground. */
  pound(el: El, x: number, z: number, r: number, k = 1): void {
    const o = this.look(el)
    this.mark(el, x, z, r, 1.3, { open: 0.12, fade: 0.6 })
    if (!this.v.bare && el !== 'earth' && el !== 'steel' && el !== 'fire') this.v.decals.add({ kind: DECAL.cracks, x, z, r: r * 0.8, color: o.d, light: o.c, dur: 1.5, open: 0.1, strength: 0.9 })
    this.v.ring(x, z, r * 0.2, r, o.c, 0.36)
    this.v.flash(x, 0.4, z, '#ffffff', Math.min(2.4, r * 0.8), 0.08)
    const nd = this.n(Math.round(6 + r * 1.6))
    const dust = el === 'ice' ? '#e4f4ff' : el === 'water' ? '#d8f6ff' : el === 'shadow' ? '#4a2a78' : '#d8c4a0'
    for (let i = 0; i < nd; i++) {
      const a = (i / nd) * TAU + R() * 0.4
      if (el === 'fire') { this.gas(x + Math.sin(a) * r * 0.4, 0.4, z + Math.cos(a) * r * 0.4, Math.min(2, 1 + r * 0.25), 0.5 + R() * 0.2, Math.sin(a) * r * 2, 1.2, Math.cos(a) * r * 2); continue }
      this.cloud(x + Math.sin(a) * r * 0.45, 0.3, z + Math.cos(a) * r * 0.45, Math.min(1.5, 0.8 + r * 0.14), dust, 0.55 + R() * 0.2, Math.sin(a) * r * 1.8, 0.7, Math.cos(a) * r * 1.8, 0.3)
    }
    this.shed(el === 'steel' ? 'earth' : el, x, 0.3, z, Math.min(3, r * 0.8), Math.round((5 + r) * k))
    // The ground stands up round the rim.
    if (el === 'earth' || el === 'steel' || el === 'nature') {
      const m = this.n(Math.min(9, 4 + Math.round(r)))
      for (let i = 0; i < m; i++) {
        const a = (i / m) * TAU + R() * 0.3
        this.prop({ kind: el === 'nature' ? 'root' : 'slab', x: x + Math.sin(a) * r * 0.66, z: z + Math.cos(a) * r * 0.66, size: 0.55 + Math.min(0.6, r * 0.12) + R() * 0.2, color: el === 'nature' ? o.c : '#8d7252', light: el === 'nature' ? o.l : '#b89a70', dur: 0.95 + R() * 0.25, yaw: a, enter: 'grow', exit: 'sink', tin: 0.1, tout: 0.3 })
      }
    }
    if (el === 'ice') this.grow('cluster', el, x, z, r, 5, 1.1)
    if (el === 'fire') this.grow('flame', el, x, z, r, 6, 0.6)
    if (el === 'water') this.grow('tentacle', el, x, z, r, 4, 0.7)
  }

  /** It goes up: an explosion of the element, as wide as it hurts. */
  blast(el: El, x: number, z: number, r: number): void {
    const o = this.look(el)
    this.mark(el, x, z, r, el === 'fire' ? 2.2 : el === 'poison' || el === 'blood' ? 1.8 : 1, { open: 0.09, fade: el === 'fire' ? 1.9 : 0.7 })
    if (el === 'fire') { this.burst(x, z, r); return }
    if (!this.v.bare) this.v.ring(x, z, r * 0.2, r, o.c, 0.34)
    if (!this.v.bare) this.v.flash(x, 0.8, z, o.l, Math.min(4, r * 1.5), 0.12)
    this.sp({ x, y: 0.9, z, color: '#ffffff', size: Math.min(3.4, r * 1.3), sizeEnd: r * 0.5, rot: R(), life: 0.09, shape: SHAPE.star, hold: 0.5 })
    const n = this.n(Math.round(6 + r * 2))
    const big = Math.min(1.9, 0.7 + r * 0.3)
    const smoke = el === 'shadow' ? '#3a2060' : el === 'poison' || el === 'blood' ? o.d : o.l
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + R() * 0.5
      const s = Math.sin(a)
      const c = Math.cos(a)
      const v = r * (1.1 + R() * 0.8)
      // Time has no smoke: splinters of it.
      if (el === 'time') { if (i % 3 === 0) this.prop({ kind: 'hand', x: x + s * r * 0.2, y: 0.7, z: z + c * r * 0.2, size: big * 0.4, color: o.c, light: o.l, dur: 0.55 + R() * 0.2, vx: s * v * 1.2, vy: 3 + R() * 2, vz: c * v * 1.2, gravity: 11, yaw: a, spinPitch: 9, spinYaw: 5, glow: 0.9, tin: 0.04 }); this.sp({ x: x + s * r * 0.2, y: 0.5 + R() * 0.6, z: z + c * r * 0.2, vx: s * v * 2.2, vy: 1 + R() * 2, vz: c * v * 2.2, color: i % 2 ? o.c : o.l, size: big * 0.8, sizeEnd: 0.15, aspect: 0.3, align: true, life: 0.42, drag: 2.6, shape: SHAPE.needle }) }
      else if (el === 'spirit') this.ghost(x + s * r * 0.25, 0.5, z + c * r * 0.25, big * (1 + R() * 0.5), 0.42 + R() * 0.16, s * v * 1.5, 1 + R() * 1.6, c * v * 1.5)
      else if (el !== 'steel' && el !== 'shock') this.cloud(x + s * r * 0.2, 0.6, z + c * r * 0.2, big * (0.8 + R() * 0.4), i % 3 ? o.c : o.l, 0.36 + R() * 0.12, s * v * 1.5, 1 + R() * 1.4, c * v * 1.5, 0.7)
    }
    if (el === 'shadow' || el === 'tech') this.later(0.14, () => { for (let i = 0; i < this.n(5); i++) this.cloud(x + mid() * r, 0.9 + R() * 0.5, z + mid() * r, big * 0.9, smoke, 0.9 + R() * 0.3, mid(), 1.1, mid(), 0.2) })
    this.shed(el, x, 0.7, z, Math.min(3.6, r), Math.round(7 + r * 2))
    if (el === 'ice') this.grow('cluster', el, x, z, r, 6, 1)
    else if (el === 'shock') for (let i = 0; i < 3; i++) this.later(i * 0.06, () => this.sky(el, x + mid() * r, z + mid() * r))
    else if (el === 'holy') this.shaft(el, x, z, Math.min(1.6, r * 0.45), 9, 0.36)
    else if (el === 'arcane' || el === 'time' || el === 'song' || el === 'spirit') this.pop(el, x, 1.1, z, Math.min(2.4, 1 + r * 0.35))
  }

  /** An explosion of fire: a flash, burning gas rolling out over what it hurts and cooling to smoke, flames thrown out of it, sparks. */
  private burst(x: number, z: number, r: number): void {
    const k = this.look('fire')
    if (!this.v.bare) this.v.flash(x, 0.9, z, k.l, Math.min(5, r * 2), 0.16)
    const bare = this.v.bare
    const n = bare ? 3 : this.n(Math.round(6 + r * 1.6))
    const big = Math.min(2.6, 0.9 + r * 0.5)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + R() * 0.6
      const s = Math.sin(a), c = Math.cos(a), v = r * (1.7 + R() * 0.9)
      this.gas(x + s * r * 0.12, 0.7 + R() * 0.3, z + c * r * 0.12, big * (0.75 + R() * 0.35), 0.52 + R() * 0.24, s * v, 1.2 + R() * 1.6, c * v)
    }
    for (let i = 0; i < (bare ? 1 : this.n(3)); i++) this.gas(x + mid() * r * 0.3, 1 + i * 0.35, z + mid() * r * 0.3, big * 1.15, 0.58 + R() * 0.2, mid(), 2.6 + R() * 1.4, mid())
    // (Flames and sparks a beat ahead of the gas: they outrun it.)
    for (let i = 0; i < n; i++) {
      const a = R() * TAU, s = Math.sin(a), c = Math.cos(a), v = r * (2 + R() * 1.4)
      this.blaze(x + s * r * 0.25, 0.6, z + c * r * 0.25, big * (0.6 + R() * 0.4), 0.3 + R() * 0.16, s * v, 2 + R() * 3, c * v, i % 3 === 0)
    }
    const m = this.n(Math.round(10 + r * 3))
    for (let i = 0; i < m; i++) {
      const a = R() * TAU, v = r * (1.6 + R() * 2.4)
      this.sp({ x, y: 0.8, z, vx: Math.sin(a) * v, vy: 3 + R() * 6, vz: Math.cos(a) * v, color: i % 3 ? k.l : k.c, size: 0.09 + R() * 0.08, sizeEnd: 0.03, aspect: 0.3, align: true, stretch: 0.02, life: 0.5 + R() * 0.5, gravity: 9, drag: 1, shape: SHAPE.streak, hold: 0.5 })
    }
  }

  /** A bolt out of the sky: the stroke with its branches, the ground lit and burnt where it stands, molten sparks thrown up, little arcs creeping away. */
  sky(el: El, x: number, z: number): void {
    const k = this.look(el)
    const color = el === 'shock' && !this.tint ? '#5f6dff' : k.c
    this.v.lightning({ x0: x + mid() * 4, y0: 13, z0: z - 3, x1: x, y1: 0.05, z1: z, w: 0.075, color, branches: this.n(7), dur: 0.5, wild: 0.17 })
    this.mark(el, x, z, 1.7, 1.5, { open: 0.05, fade: 1.3 })
    this.v.flash(x, 0.6, z, '#c4ccff', this.v.bare ? 1.6 : 3.4, 0.1)
    this.sp({ x, y: 0.35, z, color: '#ffffff', size: 1.5, sizeEnd: 0.5, rot: R(), life: 0.12, shape: SHAPE.star, hold: 0.4 })
    for (let i = 0; i < this.n(3); i++) { const a = i * 2.1 + R(); this.v.lightning({ x0: x, y0: 0.12, z0: z, x1: x + Math.sin(a) * 1.7, y1: 0.1, z1: z + Math.cos(a) * 1.7, w: 0.026, color, dur: 0.26, wild: 0.3 }) }
    const n = this.n(9)
    for (let i = 0; i < n; i++) { const a = R() * TAU, v = 1.5 + R() * 3.5; this.sp({ x, y: 0.15, z, vx: Math.sin(a) * v, vy: 3 + R() * 5, vz: Math.cos(a) * v, color: i % 3 ? '#ffe9a0' : '#ffffff', size: 0.1, sizeEnd: 0.03, aspect: 0.3, align: true, stretch: 0.025, life: 0.4 + R() * 0.35, gravity: 11, shape: SHAPE.streak }) }
  }

  /** Something great comes down out of the sky and lands (its `fn` then). Its point or its face is down. */
  fall(kind: PropSpec['kind'], el: El, x: number, z: number, size: number, o: { t?: number; from?: number; stay?: number; y?: number } & Partial<Pick<PropSpec, 'pitch' | 'yaw' | 'roll' | 'glow' | 'spinYaw' | 'spinPitch'>> = {}, fn?: () => void): void {
    const k = this.look(el)
    const { t = 0.2, from = 6, stay = 0.5, y = size * 0.35, ...turn } = o
    this.prop({ kind, x, y: from, z, size, color: k.c, light: k.l, dur: t, to: { x, y, z, ease: 2 }, tin: 0.05, exit: 'none', tout: 0, glow: 0.8, ...turn })
    this.bar(x, from, z, x, y + size, z, size * 0.3, k.l, t + 0.06, 1, 0.3)
    this.later(t, () => {
      this.prop({ kind, x, y, z, size, color: k.c, light: k.l, dur: stay, enter: 'none', tin: 0, tout: 0.22, glow: 0.8, ...turn, spinYaw: 0, spinPitch: 0 })
      fn?.()
    })
  }

  /** A whirlwind standing at (x, z): curls of wind climbing round its eye. */
  twister(el: El, x: number, z: number, r: number, dur: number): void {
    const k = this.look(el)
    this.mark(el, x, z, r, dur, { kind: DECAL.spiral })
    const turns = Math.round(dur / 0.09)
    for (let i = 0; i < turns; i++) this.v.later(i * 0.09, () => {
      const m = this.v.weak ? 1 : 2
      for (let j = 0; j < m; j++) {
        const up = ((i * 0.23 + j * 0.5) % 1)
        const rr = r * (0.22 + 0.55 * up)
        const a = i * 1.9 + j * Math.PI
        this.sp({ x: x + Math.sin(a) * rr, y: 0.2 + up * 2.8, z: z + Math.cos(a) * rr, vx: Math.cos(a) * 7, vy: 1.4, vz: -Math.sin(a) * 7, color: j ? k.c : k.l, size: 0.9 + rr * 0.7, sizeEnd: 0.8, aspect: 0.38, align: true, life: 0.26, drag: 1, shape: SHAPE.swoosh, hold: 0.4 })
      }
      if (i % 2 === 0) this.cloud(x + mid() * r, 0.25, z + mid() * r, 0.7, '#d8ccb0', 0.4, mid() * 3, 1.4, mid() * 3, 0.3)
    })
  }

  /** Things stand up out of the ground over an area, from the middle outward. */
  grow(kind: PropSpec['kind'], el: El, x: number, z: number, r: number, n: number, dur: number, size = 0.8, o: Partial<PropSpec> = {}): void {
    const k = this.look(el)
    const m = this.n(n)
    for (let i = 0; i < m; i++) {
      const a = i * 2.4 + R() * 0.4
      const d = r * Math.sqrt((i + 0.4) / m) * 0.88
      this.prop({ kind, x: x + Math.sin(a) * d, z: z + Math.cos(a) * d, size: size * (0.75 + R() * 0.45), color: k.c, light: k.l, dur: dur + R() * 0.15, delay: d * 0.035, yaw: a, pitch: 0.22, enter: 'grow', exit: 'sink', tin: 0.12, tout: 0.25, glow: 0.6, ...o })
    }
  }

  /** A sweep in front: the crescent, bits off its edge, gouges in the ground. */
  sweep(el: El, x: number, z: number, a: number, r: number, half: number, gouge = true): void {
    const k = this.look(el)
    this.v.arc(x, z, a, r, half, k.c, 0.24)
    this.later(0.05, () => this.v.arc(x, z, a, r * 0.8, half * 0.85, k.l, 0.18))
    if (gouge) this.v.decals.add({ kind: DECAL.gouge, x: x + Math.sin(a) * r * 0.62, z: z + Math.cos(a) * r * 0.62, r: Math.min(1.5, r * 0.4), a: a + 1.1, color: k.d, light: k.c, dur: 0.9, open: 0.1 })
    const n = this.n(Math.round(3 + half * 3))
    for (let i = 0; i < n; i++) {
      const b = a - half + (2 * half * (i + 0.5)) / n
      this.shed(el, x + Math.sin(b) * r * 0.8, 0.7, z + Math.cos(b) * r * 0.8, 1, 1, Math.sin(b), Math.cos(b))
    }
  }

  /** A strip from A to B that something fast has just crossed. */
  rush(el: El, x0: number, z0: number, x1: number, z1: number, w = 0.7): void {
    const k = this.look(el)
    const dx = x1 - x0
    const dz = z1 - z0
    const len = Math.hypot(dx, dz)
    if (len < 0.3) return
    const ux = dx / len
    const uz = dz / len
    // Long strokes that thin out behind him, the middle one the brightest.
    const n = this.v.weak ? 3 : 5
    if (el === 'fire') {
      // Fire leaves no strokes: a track of flames, licking up where it went, that dies from its start.
      const q = this.n(Math.min(22, Math.round(len * 2.2)))
      for (let i = 0; i < q; i++) {
        const f = (i + 0.5) / q
        const s = mid() * w * 1.2
        this.later(f * 0.16, () => this.blaze(x0 + dx * f - uz * s, 0.45 + R() * 0.5, z0 + dz * f + ux * s, 1 + R() * 0.8, 0.45 + R() * 0.2, ux * 1.5, 1.4, uz * 1.5, R() < 0.35))
      }
    } else for (let i = 0; i < n; i++) {
      const s = (i / (n - 1) - 0.5) * 2 * w
      const from = Math.abs(s) * 0.25 + R() * 0.15
      this.bar(x0 + dx * from - uz * s, 0.45 + R() * 0.9, z0 + dz * from + ux * s, x1 - ux * 0.2 - uz * s, 0.5 + R() * 0.8, z1 - uz * 0.2 + ux * s, i === (n >> 1) ? 0.2 : 0.09, i === (n >> 1) ? k.l : k.c, 0.2 + i * 0.02, 1, 0.3)
    }
    const m = this.n(Math.min(8, Math.round(len * 1.1)))
    for (let i = 0; i < m; i++) {
      const f = (i + 0.5) / m
      this.later(f * 0.08, () => this.shed(el, x0 + dx * f, 0.35, z0 + dz * f, 0.7, 1, -ux + mid(), -uz + mid()))
    }
    this.cloud(x0, 0.3, z0, 0.9, '#d8c8a8', 0.45, -ux * 1.5, 0.5, -uz * 1.5, 0.3)
  }

  /** A beam with an edge: ink, colour, a white heart, rings running along it. */
  lance(el: El, x0: number, z0: number, x1: number, z1: number, w: number, y = 0.95, dur = 0.4): void {
    const k = this.look(el)
    const dx = x1 - x0
    const dz = z1 - z0
    const len = Math.hypot(dx, dz) || 0.01
    this.bar(x0, y, z0, x1, y, z1, w * 1.7, k.d, dur, 0, 0.35)
    this.bar(x0, y, z0, x1, y, z1, w * 1.1, k.c, dur * 0.9, 1, 0.45)
    this.bar(x0, y, z0, x1, y, z1, w * 0.45, '#ffffff', dur * 0.75, 1, 0.5)
    const n = this.n(Math.min(7, 2 + Math.round(len / 2)))
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n
      this.sp({ x: x0 + dx * f, y, z: z0 + dz * f, vx: (dx / len) * 4, vz: (dz / len) * 4, color: i % 2 ? k.l : k.c, size: w * 1.6, sizeEnd: w * 2.8, life: 0.3, shape: SHAPE.ring, hold: 0.2 })
      this.shed(el, x0 + dx * f, y, z0 + dz * f, 0.8, 1)
    }
    this.v.flash(x0, y, z0, k.l, w * 2.2, 0.14)
    this.v.flash(x1, y, z1, k.c, w * 2.6, 0.18)
    this.sp({ x: x1, y, z: z1, color: k.l, size: w * 3, sizeEnd: w * 1.2, rot: R(), life: 0.24, shape: SHAPE.star, hold: 0.4 })
  }

  /** A chain thrown from one to another (a body: it goes with him), of links that hang in each other. */
  chain(el: El, from: { x: number; z: number }, to: { x: number; z: number }, dur = 0.5, o: Partial<TetherSpec> = {}): void {
    const k = this.look(el)
    this.v.tether({ from, to, color: k.c, light: k.l, dur, ...o })
  }

  /** Something of the element streams from A to B (life drawn out of a foe, a soul called home). */
  stream(el: El, x0: number, z0: number, x1: number, z1: number, n = 6, kind: PropSpec['kind'] | '' = '', y0 = 0.9, y1 = 0.9): void {
    const k = this.look(el)
    const m = this.n(n)
    for (let i = 0; i < m; i++) {
      const delay = i * 0.05
      const dur = 0.34 + R() * 0.1
      const ox = mid() * 0.6
      const oz = mid() * 0.6
      if (kind) this.prop({ kind, x: x0 + ox, y: y0 + mid() * 0.4, z: z0 + oz, size: 0.34, color: k.c, light: k.l, dur, delay, to: { x: x1, y: y1, z: z1, arc: 0.5 + R() * 0.8, ease: 1.6 }, glow: 0.7, spinYaw: 4, tin: 0.06, tout: 0.08 })
      else this.later(delay, () => {
        const v = 1 / dur
        this.sp({ ...(el === 'spirit' ? { rot: R() * 40 } : {}), x: x0 + ox, y: y0, z: z0 + oz, vx: (x1 - x0 - ox) * v, vy: (y1 - y0) * v + 1.2, vz: (z1 - z0 - oz) * v, gravity: 2.4 * v, color: i % 2 ? k.c : k.l, size: el === 'spirit' ? 1.1 : 0.75, sizeEnd: 0.4, aspect: 0.5, align: true, life: dur, shape: el === 'spirit' ? SHAPE.fireball : SHAPE.comet })
      })
    }
  }

  /** A breath, a gust, a spray: the element blown out in a cone. */
  cone(el: El, x: number, z: number, a: number, half: number, r: number): void {
    const k = this.look(el)
    this.v.arc(x, z, a, r, half, k.c, 0.5, true)
    const wave = (w: number): void => {
      const n = this.n(9)
      for (let i = 0; i < n; i++) {
        const b = a + ((i + R()) / n - 0.5) * 2 * half
        const s = Math.sin(b)
        const c = Math.cos(b)
        const v = r * (1.9 + R() * 0.9)
        const px = x + s * 0.5
        const pz = z + c * 0.5
        switch (el) {
          case 'fire':
            // One body of fire that fills the cone: tongues at its front, burning gas rolling after them and widening as it goes.
            this.blaze(px, 0.8, pz, 1.1 + r * 0.14, 0.44, s * v, 0.3 + R(), c * v, i % 3 === 0)
            if (i % 2 === 0 || !this.v.weak) this.gas(px + s * 0.4, 0.7, pz + c * 0.4, 0.9 + r * 0.17, 0.5 + R() * 0.15, s * v * 1.25, 0.7, c * v * 1.25)
            break
          case 'ice':
          case 'water':
            this.sp({ x: px, y: 0.8, z: pz, vx: s * v * 1.1, vy: 0.2, vz: c * v * 1.1, color: i % 2 ? k.l : k.c, size: 1, sizeEnd: 0.4, aspect: 0.4, align: true, life: 0.4, drag: 0.6, shape: SHAPE.needle })
            this.cloud(px, 0.7, pz, 0.9 + r * 0.08, k.l, 0.42, s * v * 0.9, 0.2, c * v * 0.9, 0.9)
            break
          case 'shadow': this.cloud(px, 0.8, pz, 0.9 + r * 0.1, i % 2 ? k.d : '#5a2fa0', 0.45, s * v, 0.2, c * v, 0.3); this.sp({ x: px, y: 0.8, z: pz, vx: s * v * 1.1, vy: 0.3, vz: c * v * 1.1, color: k.c, size: 0.8, sizeEnd: 0.4, rot: R() * 6, spin: 8, life: 0.36, shape: SHAPE.claw }); break
          case 'sand': this.cloud(px, 0.6, pz, 0.8 + r * 0.1, i % 2 ? k.c : k.l, 0.5, s * v, 0.2, c * v, 0.4); break
          default: this.shed(el, px, 0.8, pz, r * 0.85, 1, s, c)
        }
      }
      if (w === 1 && el === 'ice') {
        const m = this.n(6)
        for (let i = 0; i < m; i++) {
          const b = a + ((i + 0.5) / m - 0.5) * 1.7 * half
          const d = r * (0.45 + 0.5 * ((i * 0.618) % 1))
          this.prop({ kind: 'cluster', x: x + Math.sin(b) * d, z: z + Math.cos(b) * d, size: 0.6 + R() * 0.3, color: k.c, light: k.l, dur: 0.9, yaw: b, pitch: 0.25, enter: 'grow', exit: 'sink', glow: 0.7 })
        }
      }
    }
    wave(0)
    this.later(0.08, () => wave(1))
    this.later(0.16, () => wave(2))
  }

  /** One puff of the fire that streams out of a mouth: (vx, vy, vz) the way and speed it goes (m/s). Called again and again while it blows. */
  flames(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, n: number, big = 1): void {
    const j = (): number => (R() - 0.5) * 2.4
    this.blaze(x, y, z, (1 + R() * 0.5) * big, life, vx + j(), vy + j() * 0.5, vz + j(), n % 2 === 0)
    if (n % 2 === 0) this.gas(x, y, z, (0.75 + R() * 0.4) * big, life * 1.25, (vx + j()) * 1.2, vy * 1.1, (vz + j()) * 1.2)
    if (n % 3 === 0) this.sp({ x, y, z, vx: vx * 1.15 + j() * 2, vy: vy + 1 + j(), vz: vz * 1.15 + j() * 2, color: this.look('fire').l, size: 0.13, sizeEnd: 0.03, aspect: big > 1 ? 0.12 : 0.4, align: true, stretch: big > 1 ? 0.008 : 0.02, life: life * 1.5, gravity: 5, shape: SHAPE.streak })
  }

  /** A patch of ground catches fire: it flares up and smoke rolls off it. */
  flare(x: number, z: number, r: number): void {
    for (let i = 0; i < this.n(8); i++) {
      const a = R() * TAU, d = Math.sqrt(R()) * r
      this.blaze(x + Math.sin(a) * d, 0.3, z + Math.cos(a) * d, 1.3 + R() * 0.9, 0.5 + R() * 0.25, Math.sin(a), 2.6 + R() * 2.4, Math.cos(a), i % 4 === 0)
    }
    for (let i = 0; i < 2; i++) this.gas(x + mid() * r, 0.5, z + mid() * r, 1.5 + R() * 0.6, 0.7, mid() * 2, 1.8, mid() * 2)
  }

  /** Where such a stream meets the ground: it breaks and rolls on, up and to both sides. */
  splash(x: number, z: number, dx: number, dz: number): void {
    for (const s of [-1, 1]) {
      const v = R() * 3.6
      this.gas(x, 0.4, z, 1.5 + R() * 0.6, 0.6, dx * 6 + dz * s * v, 1.8, dz * 6 - dx * s * v)
      this.blaze(x, 0.4, z, 1.6 + R() * 0.6, 0.42, dx * 5 + dz * s * v, 2.6 + R() * 2, dz * 5 - dx * s * v, s > 0)
    }
  }

  /** It comes, or goes, through a hole in the air. */
  gate(el: El, x: number, z: number, r = 1.1): void {
    const k = this.look(el)
    this.mark(el, x, z, r, 0.7)
    this.v.flash(x, 0.9, z, k.l, 1.5, 0.14)
    this.sp({ x, y: 0.9, z, color: k.c, size: 0.5, sizeEnd: 2.2, life: 0.26, shape: SHAPE.ring })
    this.shed(el, x, 0.5, z, 1.2, 7)
  }

  /** Things that circle a body for as long as something lasts. */
  orbit(kind: PropSpec['kind'], el: El, u: Body | null, x: number, z: number, n: number, dur: number, o: Partial<PropSpec> & { r?: number } = {}): void {
    const k = this.look(el)
    const { r = 0.95, ...rest } = o
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU
      const f = u ?? { x, z }
      this.prop({ kind, x: Math.sin(a) * r, y: 0.85, z: Math.cos(a) * r, size: 0.5, color: k.c, light: k.l, dur, yaw: a, orbit: 2.2, follow: f, glow: 0.7, tin: 0.2, tout: 0.25, ...rest })
    }
  }

  /** A sign over a body's head, for as long as what it says is true. */
  sign(kind: PropSpec['kind'], el: El, u: Body | null, x: number, z: number, h: number, dur: number, o: Partial<PropSpec> = {}): void {
    const k = this.look(el)
    this.prop({ kind, x: u ? 0 : x, y: h + 0.75, z: u ? 0 : z, size: 0.55, color: k.c, light: k.l, dur, follow: u, spinYaw: 2.4, glow: 0.8, enter: 'big', tin: 0.2, tout: 0.2, ...o })
  }

  /** A good thing comes over somebody: the pattern under him, light climbing, his shape lit for a beat. */
  bless(el: El, u: Body | null, x: number, z: number, h: number, dur = 1): void {
    const k = this.look(el)
    this.mark(el, x, z, 1.35, dur, { follow: u, open: 0.2 })
    this.v.flash(x, h * 0.6, z, k.l, 1.5, 0.2)
    this.sp({ x, y: h * 0.6, z, color: k.c, size: 2.3, sizeEnd: 1.1, life: 0.28, shape: SHAPE.ring, hold: 0.3 })
    const n = this.n(9)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU
      this.later(i * 0.02, () => this.sp({ x: (u?.x ?? x) + Math.sin(a) * 0.7, y: 0.15, z: (u?.z ?? z) + Math.cos(a) * 0.7, vy: 3 + R(), color: i % 2 ? k.l : k.c, size: 0.75, sizeEnd: 0.2, aspect: 0.2, align: true, life: 0.42, shape: SHAPE.bar, hold: 0.4 }))
    }
  }
}
