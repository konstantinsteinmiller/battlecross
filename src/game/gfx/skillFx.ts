import { SKILL_BY_ID } from '../data/skills'
import { DECAL, type Decal } from './fxDecals'
import { rootsOf } from './rootFx'
import { surge } from './surgeFx'
import { elOf, elOfSkill, LOOK, type Body, type El, type FxEvent, type FxKit } from './fxKit'
import type { PropKind } from './fxProps'
import { SHAPE } from './particles'

/**
 * ─── What each skill shows (#322) ────────────────────────────────────────────
 *
 * One row a skill: what it does, said in things (`fxKit.ts`). A shield that is thrown is a shield; chains have links; the giant
 * palm is a palm. The key is the event the sim sends (`burst:*`: any burst); `null`: that beat is covered by another one. What a
 * row leaves out, and every enemy's attack, is drawn by `plainFx` in the attacker's element.
 */

/** One beat of an effect. `u`: the body the event names, `h` its height. */
type Beat = (k: FxKit, e: FxEvent, u: Body | null, h: number) => void
export type Signature = Readonly<Record<string, Beat | null>>

const TAU = Math.PI * 2
const mid = (): number => Math.random() - 0.5
const R = (e: FxEvent, d: number): number => e.r ?? d
const to = (e: FxEvent): [number, number] => [e.x2 ?? e.x, e.z2 ?? e.z]
const way = (e: FxEvent): number => Math.atan2((e.x2 ?? e.x) - e.x, (e.z2 ?? e.z) - e.z)
/** Which of four elements comes next (the elementalist's turns). */
const FOUR: readonly El[] = ['fire', 'ice', 'shock', 'earth']
const FOUR_THINGS: readonly PropKind[] = ['flame', 'crystal', 'bolt', 'rock']
let turn = 0

// ─── Beats many skills share ─────────────────────────────────────────────────

const wave = (el: El, more?: Beat): Beat => (k, e, u, h) => { k.wave(el, e.x, e.z, R(e, 6)); more?.(k, e, u, h) }
const blast = (el: El, more?: Beat): Beat => (k, e, u, h) => { k.blast(el, e.x, e.z, R(e, 2)); more?.(k, e, u, h) }
const pound = (el: El, more?: Beat): Beat => (k, e, u, h) => { k.pound(el, e.x, e.z, R(e, 3)); more?.(k, e, u, h) }
const gate = (el: El, kind?: PropKind): Beat => (k, e) => {
  k.gate(el, e.x, e.z)
  if (kind) k.prop({ kind, x: e.x, y: 0.4, z: e.z, size: 0.9, color: LOOK[el].c, light: LOOK[el].l, dur: 0.6, vy: 2.6, gravity: 2.4, spinYaw: 7, glow: 0.8 })
}
const rush = (el: El, w = 0.7, more?: Beat): Beat => (k, e, u, h) => { k.rush(el, e.x, e.z, ...to(e), w); more?.(k, e, u, h) }
const pop = (el: El, size = 1.2): Beat => (k, e) => { k.pop(el, e.x, 0.9, e.z, size); k.shed(el, e.x, 0.9, e.z, 1.3, 5) }
/** A wall of fire rolls out from him to the true reach, the ground burnt behind it as it goes. */
const firewall = (k: FxKit, x: number, z: number, r: number, h: number): void => {
  const dur = 0.4 + r * 0.045
  k.mark('fire', x, z, r, dur + 1.1, { open: dur, fade: 0.8 })
  k.v.firewall(x, z, r, h, k.look('fire').c, dur)
  k.v.flash(x, 0.9, z, '#ffd27a', 3, 0.14)
  for (let i = 0; i < k.n(6); i++) { const a = i * 1.05; k.gas(x + Math.sin(a) * 0.6, 0.5, z + Math.cos(a) * 0.6, 1.3, 0.45, Math.sin(a) * 5, 1, Math.cos(a) * 5) }
}
/** Something circles him as long as it lasts. */
const guard = (el: El, kind: PropKind, n: number, o: Parameters<FxKit['orbit']>[7] = {}, over?: PropKind): Beat => (k, e, u, h) => {
  const dur = Math.max(1.2, e.dur ?? 1.6)
  k.bless(el, u, e.x, e.z, h, Math.min(dur, 2.2))
  k.orbit(kind, el, u, e.x, e.z, n, dur, o)
  if (over) k.sign(over, el, u, e.x, e.z, h, Math.min(dur, 2.4))
}
/** A mark over somebody's head, and its pattern under him. */
const marked = (el: El, kind: PropKind, o: Parameters<FxKit['sign']>[7] = {}): Beat => (k, e, u, h) => {
  const dur = e.dur ?? 1.2
  k.mark(el, e.x, e.z, 1.15, dur, { follow: u })
  k.sign(kind, el, u, e.x, e.z, h, dur, o)
  k.pop(el, e.x, h * 0.6, e.z, 0.9)
}
/** It flies from A to B, seen as what it is. */
const flies = (kind: PropKind, el: El, size: number, speed = 24, o: { y?: number; arc?: number; spinYaw?: number; spinRoll?: number; pitch?: number; glow?: number } = {}): Beat => (k, e) => {
  const [x, z] = to(e)
  const { y = 0.95, arc = 0, ...rest } = o
  const dur = Math.max(0.12, Math.min(0.45, Math.hypot(x - e.x, z - e.z) / speed))
  k.prop({ kind, x: e.x, y, z: e.z, size, color: LOOK[el].c, light: LOOK[el].l, dur, yaw: way(e), to: { x, y, z, arc }, tin: 0.03, tout: 0.05, glow: 0.8, ...rest })
  k.bar(e.x, y, e.z, x, y, z, size * 0.22, LOOK[el].l, dur + 0.08, 1, 0.2)
}
/** A field: its pattern lies there as long as it does. */
const lies = (el: El, more?: Beat): Beat => (k, e, u, h) => {
  k.v.ring(e.x, e.z, R(e, 3) * 0.3, R(e, 3), LOOK[el].c, 0.4)
  k.mark(el, e.x, e.z, R(e, 3), e.dur ?? 3, { strength: 0.85, fade: 0.5 })
  k.shed(el, e.x, 0.3, e.z, 2, 5)
  more?.(k, e, u, h)
}
/** Things stand round the rim of a field while it lasts. */
const posts = (kind: PropKind, el: El, n: number, size: number, o: { glow?: number; spinYaw?: number; y?: number } = {}): Beat => (k, e) => {
  const r = R(e, 3)
  const m = k.v.weak ? Math.ceil(n * 0.6) : n
  for (let i = 0; i < m; i++) {
    const a = (i / m) * TAU
    k.prop({ kind, x: e.x + Math.sin(a) * r * 0.9, z: e.z + Math.cos(a) * r * 0.9, size, color: LOOK[el].c, light: LOOK[el].l, dur: e.dur ?? 3, delay: i * 0.02, yaw: a, enter: 'grow', exit: 'sink', tin: 0.16, tout: 0.3, glow: 0.7, ...o })
  }
}
/** Heads of beasts, side by side, running along the line. */
const herd = (kinds: PropKind[], el: El, size: number): Beat => (k, e) => {
  const [x, z] = to(e)
  const a = way(e)
  const dur = Math.max(0.3, Math.hypot(x - e.x, z - e.z) / 17)
  const kind = kinds[turn++ % kinds.length]!
  k.prop({ kind, x: e.x, y: 0.85, z: e.z, size, color: LOOK[el].c, light: LOOK[el].l, dur, yaw: a, to: { x, y: 0.85, z, arc: 0.35 }, glow: 0.75, tin: 0.06 })
  const n = k.n(7)
  for (let i = 0; i < n; i++) k.later((i / n) * dur, () => {
    const f = i / n
    k.cloud(e.x + (x - e.x) * f, 0.3, e.z + (z - e.z) * f, 0.9, '#d0c09c', 0.45, mid() * 2, 0.8, mid() * 2, 0.3)
    k.shed(el, e.x + (x - e.x) * f, 0.7, e.z + (z - e.z) * f, 0.9, 1)
  })
}
/** Notes climb round him and the strings of a chord swing under him. */
const plays = (r: number, dur: number, kind?: PropKind): Beat => (k, e, u, h) => {
  k.mark('song', e.x, e.z, R(e, r), dur, { follow: u })
  k.orbit('note', 'song', u, e.x, e.z, 4, dur, { size: 0.55, vy: 0.7 / dur, orbit: 3 })
  k.shed('song', e.x, 1.2, e.z, 2.4, 6)
  if (kind) k.sign(kind, 'song', u, e.x, e.z, h, 1.2)
}
/** The giant hand out of the sky. */
const palmFalls = (el: El, size: number, land: Beat | null): Beat => (k, e, u, h) => {
  k.fall('palm', el, e.x, e.z, size, { t: Math.max(0.2, (e.dur ?? 0.3) * 0.8), from: 9, y: size * 0.16, stay: 0.7, glow: 0.7 }, () => land?.(k, e, u, h))
}
/** All of it drawn inward, to the middle. */
const inward = (el: El, kind: PropKind | '' = ''): Beat => (k, e) => {
  const r = R(e, 5)
  k.mark(el, e.x, e.z, r, 0.7)
  k.v.ring(e.x, e.z, r, r * 0.15, LOOK[el].c, 0.4)
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + mid(); k.stream(el, e.x + Math.sin(a) * r * 0.9, e.z + Math.cos(a) * r * 0.9, e.x, e.z, 2, kind) }
}
const sheds = (el: El, n: number, y = 0.8): Beat => (k, e) => k.shed(el, e.x, y, e.z, R(e, 2), n)

/** A great star hangs or comes down (`star.ts`). `gold`: the sun's, not a fire's. */
const GOLDEN = '#ffb42a'

// ─── Time: every skill its own picture, no two of them a clock and a few gears ──

/** Grains of a moment that hang in the air and do not move. */
const motes = (k: FxKit, x: number, z: number, r: number, n: number, dur: number): void => {
  for (let i = 0; i < k.n(n); i++) {
    const a = i * 2.4, q = r * Math.sqrt((i + 0.5) / n)
    k.sp({ x: x + Math.sin(a) * q, y: 0.4 + Math.random() * 2, z: z + Math.cos(a) * q, vy: 0.04, color: i % 3 ? LOOK.time.l : LOOK.time.c, size: 0.2 + Math.random() * 0.16, sizeEnd: 0.14, rot: 0.78, life: dur * (0.75 + Math.random() * 0.25), shape: i % 2 ? SHAPE.star : SHAPE.shard, hold: 0.85 })
  }
}
/** A dart: a clock's hand that comes in from `a`, `far` metres off, sticks, and goes. */
const dart = (k: FxKit, x: number, z: number, a: number, far: number, size: number, o: { delay?: number; dur?: number; back?: boolean; color?: string } = {}): void => {
  const { delay = 0, dur = 0.13, back = false, color = LOOK.time.c } = o
  const out = { x: x + Math.sin(a) * far, y: 1.2 + far * 0.55, z: z + Math.cos(a) * far }
  const from = back ? { x, y: 0.9, z } : out
  const to_ = back ? out : { x, y: 0.9, z }
  // (Its tip toward the place it strikes, both ways: it goes back as it came.)
  k.prop({ kind: 'hand', x: from.x, y: from.y, z: from.z, size, color, light: LOOK.time.l, dur, delay, yaw: a + Math.PI, pitch: Math.PI / 2 + Math.atan2(far * 0.55 + 0.3, far), to: { ...to_, ease: back ? 0.7 : 1.5 }, glow: 0.9, tin: 0.03, tout: back ? 0.1 : 0.02, exit: back ? 'shrink' : 'none' })
}
/** A ribbon from one place to another, bowed to one side, drawn from its start. */
const ribbon = (k: FxKit, x0: number, z0: number, x1: number, z1: number, bow: number, color: string): void => {
  const n = k.v.weak ? 7 : 12
  const dx = x1 - x0, dz = z1 - z0
  const at = (f: number): [number, number, number] => { const b = Math.sin(f * Math.PI) * bow; return [x0 + dx * f - dz * b, 0.7 + Math.sin(f * Math.PI) * 0.8, z0 + dz * f + dx * b] }
  for (let i = 0; i < n; i++) k.later(i * 0.018, () => { const a = at(i / n), b = at((i + 1) / n); k.bar(...a, ...b, 0.2, color, 0.34, 0.8, 0.5) })
}

// ─── The rows ────────────────────────────────────────────────────────────────

export const SIGN: Readonly<Record<string, Signature>> = {
  // ── Aegis: a real shield, chains of light, hammers out of the sky
  shieldSlam: { shieldSlam: (k, e) => {
    const a = e.a ?? 0
    const s = Math.sin(a)
    const c = Math.cos(a)
    k.prop({ kind: 'shield', x: e.x - s * 1.5, y: 0.95, z: e.z - c * 1.5, size: 1.5, color: LOOK.holy.c, light: '#fff2c0', dur: 0.32, yaw: a, to: { x: e.x - s * 0.35, y: 0.95, z: e.z - c * 0.35, ease: 0.35 }, tin: 0.04, tout: 0.1, glow: 0.4 })
    k.pop('steel', e.x - s * 0.2, 1, e.z - c * 0.2, 1.6)
    k.mark('steel', e.x, e.z, 1.7, 0.5)
    k.shed('steel', e.x, 1, e.z, 1.8, 9, s, c)
  } },
  radiantStrike: { radiant: (k, e) => {
    const a = e.a ?? 0
    k.fall('sword', 'holy', e.x, e.z, 2, { t: 0.13, from: 4.5, y: 2.1, pitch: Math.PI, yaw: a, stay: 0.4 }, () => {
      k.mark('holy', e.x, e.z, 1.6, 0.8)
      k.shaft('holy', e.x, e.z, 0.6, 6, 0.3)
      k.pop('holy', e.x, 0.9, e.z, 1.4)
      k.stream('holy', e.x, e.z, e.x - Math.sin(a) * 1.8, e.z - Math.cos(a) * 1.8, 5)
    })
  } },
  shieldThrow: {
    dash: flies('shield', 'holy', 0.95, 22, { pitch: Math.PI / 2, spinYaw: 24, glow: 0.4 }),
    'impact:*': (k, e) => { k.pop('steel', e.x, 0.95, e.z, 1.3); k.shed('steel', e.x, 0.95, e.z, 1.5, 7); k.v.ring(e.x, e.z, 0.2, 1.3, LOOK.holy.c, 0.25) }
  },
  tauntingCry: { roar: wave('command', (k, e) => { k.sign('horn', 'command', null, e.x, e.z, 1.7, 0.9, { size: 0.9, spinYaw: 0 }); k.later(0.12, () => k.v.ring(e.x, e.z, 0.4, R(e, 8) * 0.8, LOOK.command.l, 0.4)) }) },
  shieldShove: {
    cleave: (k, e) => {
      const a = e.a ?? 0
      const r = R(e, 5)
      const half = e.dur ?? 0.7
      for (const o of [-0.55, 0, 0.55]) {
        const b = a + o * half
        k.prop({ kind: 'shield', x: e.x + Math.sin(b) * 0.7, y: 0.95, z: e.z + Math.cos(b) * 0.7, size: 1.15, color: LOOK.holy.c, light: '#fff2c0', dur: 0.34, yaw: b, to: { x: e.x + Math.sin(b) * r * 0.85, y: 0.95, z: e.z + Math.cos(b) * r * 0.85, ease: 0.5 }, tin: 0.05, tout: 0.1, glow: 0.5 })
      }
      k.sweep('steel', e.x, e.z, a, r, half, false)
      for (let i = 0; i < k.n(6); i++) { const b = a + mid() * 2 * half; k.cloud(e.x + Math.sin(b), 0.3, e.z + Math.cos(b), 0.9, '#d8c8a8', 0.4, Math.sin(b) * 9, 0.4, Math.cos(b) * 9, 0.3) }
    },
    shieldSlam: null
  },
  // (`u` is the one it catches: the chain goes with him as he is dragged in.)
  holyChains: { roar: wave('holy'), drain: (k, e, u) => { const [x, z] = to(e); k.chain('holy', { x, z }, u ?? { x: e.x, z: e.z }, 0.7, { size: 0.85, glow: 0.8 }); k.pop('holy', e.x, 0.9, e.z, 0.9) } },
  holyBastion: { bastion: guard('holy', 'shield', 4, { size: 0.85, r: 1.15, orbit: 1.6 }, 'halo') },
  retribution: {
    roar: wave('command'),
    bastion: guard('holy', 'sword', 4, { size: 0.7, r: 1.1, pitch: Math.PI, y: 1.4 }),
    radiant: null,
    quake: (k, e) => k.fall('hammer', 'holy', e.x, e.z, 1.7, { t: 0.14, y: 0.45 }, () => k.blast('holy', e.x, e.z, R(e, 5)))
  },
  earthsplitter: { quake: (k, e) => k.fall('hammer', 'earth', e.x, e.z, 1.9, { t: 0.1, from: 4, y: 0.5, glow: 0.3 }, () => k.pound('earth', e.x, e.z, R(e, 5), 1.5)) },
  guardiansVow: { bastion: guard('holy', 'shield', 5, { size: 1, r: 1.3, orbit: 1.1 }, 'halo') },
  judgmentHammer: { radiant: (k, e) => k.fall('hammer', 'holy', e.x, e.z, 2.4, { t: 0.18, from: 9, y: 0.6 }, () => { k.pound('holy', e.x, e.z, 2.4); k.shaft('holy', e.x, e.z, 0.9, 8, 0.4); k.pop('holy', e.x, 1, e.z, 1.8) }) },
  crusadersWrath: { roar: (k, e, u, h) => { k.wave('holy', e.x, e.z, R(e, 4)); k.orbit('sword', 'holy', u, e.x, e.z, 3, 1.4, { size: 0.9, pitch: Math.PI, y: 1.5, r: 1.2, orbit: 4 }); k.sign('halo', 'holy', u, e.x, e.z, h, 1.4) } },

  // ── Shadowblade: stars, chains, claws out of the dark
  shadowstep: { blink: gate('shadow'), cleave: (k, e) => { k.sweep('shadow', e.x, e.z, e.a ?? 0, R(e, 2.2), e.dur ?? 0.9); const a = e.a ?? 0; k.pop('shadow', e.x + Math.sin(a) * 1.2, 1, e.z + Math.cos(a) * 1.2, 1.5) } },
  venomousBlade: { buff: (k, e, u, h) => { k.bless('poison', u, e.x, e.z, h, 1.2); k.sign('sword', 'poison', u, e.x, e.z, h + 0.2, 1.3, { size: 0.8, pitch: Math.PI }); k.orbit('drop', 'poison', u, e.x, e.z, 4, 1.4, { size: 0.34 }) } },
  grapplingHook: {
    // Thrown out with its hook, and hauled in again with whoever hangs on it.
    drain: (k, e) => { const [x, z] = to(e); k.chain('steel', { x: e.x, z: e.z }, { x, z }, 0.42, { color: '#aab4c4', light: '#e4ecf6', size: 0.9, out: 0.05, glow: 0.1, hook: e.r ? 'over' : 'in' }); k.pop('steel', x, 0.9, z, 1) },
    // (No strokes: the chain says who is dragged where.)
    dash: (k, e) => { const [x, z] = to(e); k.cloud(e.x, 0.3, e.z, 0.9, '#d8c8a8', 0.45, (x - e.x) * 0.3, 0.5, (z - e.z) * 0.3, 0.3); k.shed('earth', x, 0.2, z, 0.7, 4) }
  },
  smokeBomb: { smoke: (k, e) => { k.gate('shadow', e.x, e.z, R(e, 3) * 0.8); for (let i = 0; i < k.n(16); i++) { const a = i * 2.4; const d = R(e, 3) * Math.sqrt(i / 16); k.cloud(e.x + Math.sin(a) * d * 0.4, 0.5 + (i % 3) * 0.35, e.z + Math.cos(a) * d * 0.4, 1.7, i % 3 ? '#4a3c66' : '#6e58a0', 1 + Math.random() * 0.4, Math.sin(a) * d * 2, 0.6, Math.cos(a) * d * 2, 0.35) } } },
  shadowMark: { mark: marked('shadow', 'eye', { size: 0.75, spinYaw: 0 }) },
  danceOfBlades: { dash: rush('shadow', 0.45), cleave: (k, e) => { const a = e.a ?? 0; k.sweep('shadow', e.x, e.z, a, R(e, 2.4), 1.1, false); k.prop({ kind: 'sword', x: e.x + Math.sin(a), y: 1, z: e.z + Math.cos(a), size: 1, color: LOOK.shadow.c, light: LOOK.shadow.l, dur: 0.22, yaw: a, pitch: Math.PI / 2, spinYaw: 16, glow: 0.8, tin: 0.03 }) } },
  nightshadeMist: { smoke: null, 'field:*': lies('poison', (k, e) => { for (let i = 0; i < k.n(10); i++) { const a = i * 2.4; const d = R(e, 4) * Math.sqrt(i / 10); k.cloud(e.x + Math.sin(a) * d, 0.5, e.z + Math.cos(a) * d, 1.8, i % 2 ? '#7a4ab0' : '#5f9a3a', 1.1, mid(), 0.5, mid(), 0.4) } }) },
  phantomRush: { dash: rush('shadow', 0.6, (k, e) => { const [x, z] = to(e); k.pop('shadow', x, 0.9, z, 1.4) }) },
  bladeVortex: { roar: (k, e, u) => { const r = R(e, 4); k.sweep('shadow', e.x, e.z, 0, r, Math.PI, false); k.orbit('sword', 'shadow', u, e.x, e.z, 6, 0.6, { size: 1.1, r: r * 0.7, pitch: Math.PI / 2, orbit: 14 }); k.mark('shadow', e.x, e.z, r, 0.6) } },
  veilOfNight: { smoke: (k, e) => { k.wave('shadow', e.x, e.z, R(e, 3.5)); for (let i = 0; i < k.n(12); i++) { const a = i * 2.4; k.cloud(e.x + Math.sin(a) * 1.4, 0.6 + (i % 3) * 0.4, e.z + Math.cos(a) * 1.4, 1.9, '#3a2a5c', 1.3, Math.sin(a) * 2, 0.4, Math.cos(a) * 2, 0.2) } } },
  execution: { 'impact:*': (k, e) => k.fall('sword', 'shadow', e.x, e.z, 2.6, { t: 0.1, from: 6, y: 2.6, pitch: Math.PI, stay: 0.45 }, () => { k.pound('shadow', e.x, e.z, 1.8); k.sign('skull', 'shadow', null, e.x, e.z, 1.8, 0.8, { size: 0.9 }) }) },

  // ── Pyromancer: tongues of flame, a cracker, a phoenix
  fireball: { 'burst:*': blast('fire') },
  flamePillar: { 'field:*': (k, e) => { k.mark('fire', e.x, e.z, R(e, 2.2), e.dur ?? 3); k.blast('fire', e.x, e.z, R(e, 2.2)); posts('flame', 'fire', 8, 1.3)(k, e, null, 1) } },
  combustion: { roar: wave('fire'), 'burst:*': blast('fire') },
  cataclysm: { 'burst:*': blast('fire', (k, e) => { k.shed('earth', e.x, 0.5, e.z, 2.4, 6); k.prop({ kind: 'rock', x: e.x, y: 0.2, z: e.z, size: 1.1, color: '#5a3a30', light: '#ff8a2a', dur: 1.1, exit: 'sink', glow: 0.3 }) }) },
  // A bundle of powder sticks with a fuse that burns down to the bang (`cracker.ts`).
  firecracker: {
    mark: (k, e, u, h) => k.v.fuse(u, e.x, e.z, h, R(e, 3), e.dur ?? 2),
    'burst:*': blast('fire', (k, e) => {
      const r = R(e, 3)
      k.v.flash(e.x, 1, e.z, '#fff2c8', 5, 0.14)
      k.v.ring(e.x, e.z, 0.4, r, '#ffd27a', 0.3)
      for (let i = 0; i < k.n(9); i++) { const a = i * 0.7 + Math.random() * 0.4; k.gas(e.x + Math.sin(a) * 0.5, 0.9 + Math.random() * 0.8, e.z + Math.cos(a) * 0.5, 1.9, 0.75, Math.sin(a) * r * 2.4, 2.4 + Math.random() * 2, Math.cos(a) * r * 2.4) }
      // Burning shreds of its paper, thrown wide.
      for (let i = 0; i < k.n(16); i++) { const a = i * 0.39 + Math.random(); const v = 5 + Math.random() * 5; k.sp({ x: e.x, y: 1, z: e.z, vx: Math.sin(a) * v, vy: 4 + Math.random() * 5, vz: Math.cos(a) * v, color: i % 3 ? '#ffb02a' : '#ff4a1a', size: 0.7, sizeEnd: 0.25, aspect: 0.2, align: true, life: 0.55 + Math.random() * 0.35, gravity: 11, drag: 1.6, shape: SHAPE.needle, hold: 0.7 }) }
    })
  },
  fanTheFlames: { roar: (k, e) => { const r = R(e, 6); firewall(k, e.x, e.z, r, 0.95); k.shed('wind', e.x, 0.8, e.z, r * 0.8, 9) }, 'burst:*': blast('fire') },
  ringOfFire: { roar: wave('fire'), 'field:*': (k, e) => { k.prop({ kind: 'flame', x: e.x, z: e.z, size: 1.15, color: LOOK.fire.c, light: LOOK.fire.l, dur: e.dur ?? 4, yaw: Math.random() * 6, enter: 'grow', exit: 'sink', tout: 0.35, glow: 1, spinYaw: 2 }) } },
  phoenixFlight: { dash: (k, e) => { const [x, z] = to(e); k.v.phoenix(e.x, e.z, x, z); k.rush('fire', e.x, e.z, x, z, 0.8) }, 'burst:*': blast('fire'), roar: null, rage: guard('fire', 'flame', 4, { size: 0.42, y: 0.7 }) },
  infernoWave: { roar: (k, e) => firewall(k, e.x, e.z, R(e, 8), 1.9) },
  sunSpear: { 'lob:*': (k, e) => { const [x, z] = to(e); k.prop({ kind: 'lance', x: e.x, y: 1.3, z: e.z, size: 2, color: LOOK.fire.c, light: LOOK.fire.l, dur: e.dur ?? 0.3, yaw: way(e), to: { x, y: 0.8, z }, tin: 0.05, tout: 0.03, glow: 1 }); k.bar(e.x, 1.3, e.z, x, 0.8, z, 0.4, LOOK.fire.l, (e.dur ?? 0.3) + 0.1, 1, 0.3) }, 'burst:*': blast('fire', (k, e) => k.prop({ kind: 'sun', x: e.x, y: 1.2, z: e.z, size: 1.6, color: LOOK.holy.c, light: LOOK.holy.l, dur: 0.45, spinRoll: 5, glow: 1 })) },
  ashenVeil: { shield: guard('fire', 'flame', 5, { size: 0.5, y: 0.6, r: 1 }), roar: (k, e) => { k.mark('fire', e.x, e.z, R(e, 3), 0.7); for (let i = 0; i < k.n(12); i++) { const a = i * 0.52; k.gas(e.x + Math.sin(a), 0.6, e.z + Math.cos(a), 1.6, 0.8, Math.sin(a) * 7, 0.8, Math.cos(a) * 7) } } },
  // A star is born over him, swells, boils, falls into itself, and goes up: a wall of fire runs to the end of its reach.
  supernova: {
    roar: (k, e) => {
      const r = R(e, 5)
      k.v.star({ x: e.x, y: 2.9, z: e.z, r: 1.35, dur: 1.22, swell: 0.75, collapse: 0.34, color: LOOK.fire.c })
      k.v.ring(e.x, e.z, r, 0.6, LOOK.fire.c, 1.15)
      // It drinks the light round it.
      const n = k.n(26)
      for (let i = 0; i < n; i++) k.later(i / n, () => { const a = Math.random() * TAU, s = Math.sin(a), c = Math.cos(a); k.sp({ x: e.x + s * 5, y: 0.6 + Math.random() * 2, z: e.z + c * 5, vx: -s * 12, vy: 3.4, vz: -c * 12, color: i % 2 ? '#ffd27a' : LOOK.fire.c, size: 1.3, sizeEnd: 0.3, aspect: 0.14, align: true, life: 0.36, shape: SHAPE.streak }) })
    },
    quake: blast('fire', (k, e) => { k.v.flash(e.x, 1.6, e.z, '#ffffff', 6, 0.2); firewall(k, e.x, e.z, R(e, 10), 1.7) }),
    'burst:*': null
  },

  // ── Sovereign: crowns, banners, horns
  royalGuard: { summon: gate('command', 'shield') },
  callArchers: { summon: gate('command', 'arrow') },
  armyOfTheRealm: { summon: gate('command', 'sword'), roar: wave('command', (k, e) => { k.prop({ kind: 'banner', x: e.x, z: e.z - 0.9, size: 1.5, color: '#c8323c', light: '#ffd86a', dur: 1.8, enter: 'grow', exit: 'sink' }); k.sign('horn', 'command', null, e.x, e.z, 1.9, 1, { spinYaw: 0, size: 0.9 }) }) },
  commandFocus: { mark: marked('command', 'sword', { size: 0.95, pitch: Math.PI, y: 3 }) },
  royalRally: { roar: wave('command', (k, e) => k.sign('horn', 'command', null, e.x, e.z, 1.8, 0.8, { size: 0.9, spinYaw: 0 })), blink: gate('command') },
  bannerOfVictory: { 'field:*': lies('command', (k, e) => k.prop({ kind: 'banner', x: e.x, z: e.z, size: 1.7, color: '#c8323c', light: '#ffd86a', dur: e.dur ?? 6, enter: 'grow', exit: 'sink', tin: 0.2 })) },
  royalDecree: { roar: (k, e) => k.fall('crown', 'command', e.x, e.z, 1.25, { t: 0.16, from: 6, y: 1.95, stay: 1.1, glow: 0.9 }, () => k.wave('command', e.x, e.z, R(e, 7))), radiant: null },
  summonChampion: { summon: gate('command', 'crown'), radiant: null, roar: wave('command') },
  standardBearer: { harvest: wave('command'), summon: gate('command', 'banner'), 'field:*': lies('command', (k, e) => k.prop({ kind: 'banner', x: e.x, z: e.z, size: 1.8, color: '#c8323c', light: '#ffd86a', dur: e.dur ?? 6, enter: 'grow', exit: 'sink' })) },
  summonVanguard: { summon: gate('command', 'shield') },
  // One stroke of a great bell, and after it nobody says a word.
  decreeOfSilence: { roar: wave('command', (k, e) => { k.sign('bell', 'command', null, e.x, e.z, 1.9, 1.5, { size: 1.7, y: 3.5, enter: 'pop', spinYaw: 0, swing: [0.62, 1.15] }); for (let i = 0; i < 3; i++) k.later(0.12 + i * 0.4, () => k.sp({ x: e.x, y: 2.5, z: e.z, color: i % 2 ? LOOK.command.l : LOOK.command.c, size: 1.2, sizeEnd: 5.5, life: 0.42, shape: SHAPE.ring })) }) },
  imperialAscension: { bastion: guard('command', 'sword', 5, { size: 0.8, pitch: Math.PI, y: 1.6, r: 1.25 }, 'crown') },

  // ── Chronomancer: clocks and gears
  // He hangs in the moment an hourglass runs: it turns over above him, sand falls on him, and nothing round him moves.
  temporalStasis: { stasis: (k, e, u, h) => {
    const d = e.dur ?? 2
    k.sign('hourglass', 'time', u, e.x, e.z, h, d, { size: 0.95, y: h + 1.05, spinYaw: 0.7, enter: 'pop' })
    k.v.ring(e.x, e.z, 1.6, 0.5, LOOK.time.l, 0.3)
    k.mark('sand', e.x, e.z, 0.95, d, { kind: DECAL.wisps, follow: u })
    motes(k, e.x, e.z, 1.1, 12, d)
    const n = Math.round(d / 0.09)
    for (let i = 0; i < n; i++) k.later(i * 0.09, () => k.sp({ x: (u?.x ?? e.x) + mid() * 0.12, y: h + 0.35, z: (u?.z ?? e.z) + mid() * 0.12, vy: -2.6, color: i % 2 ? '#ffd27a' : '#fff0c0', size: 0.5, sizeEnd: 0.3, aspect: 0.16, align: true, life: 0.34, shape: SHAPE.bar }))
  } },
  // What has struck strikes again: three hands of a clock, one behind the other, and rings that run back into the wound.
  echoBolt: { 'impact:*': (k, e) => { for (let i = 0; i < 3; i++) dart(k, e.x, e.z, turn * 1.9 + i * 0.35, 2.2, 0.95 - i * 0.18, { delay: i * 0.07, color: i ? LOOK.time.l : LOOK.time.c }); turn++; k.pop('time', e.x, 0.9, e.z, 1.2); k.mark('time', e.x, e.z, 1.6, 1.1, { kind: DECAL.echo }) } },
  // A race track: chevrons run round it, and streaks of speed fly round its rim.
  hasteField: { 'field:*': (k, e) => {
    const r = R(e, 4), d = e.dur ?? 6
    k.v.ring(e.x, e.z, r * 0.3, r, LOOK.time.c, 0.4)
    k.mark('time', e.x, e.z, r, d, { kind: DECAL.track, strength: 0.9, fade: 0.5 })
    const n = Math.round(d / (k.v.weak ? 0.24 : 0.12))
    for (let i = 0; i < n; i++) k.later(i * (d / n), () => { const a = Math.random() * TAU, q = r * (0.7 + Math.random() * 0.26), s = Math.sin(a), c = Math.cos(a); k.sp({ x: e.x + s * q, y: 0.25 + Math.random() * 0.7, z: e.z + c * q, vx: c * 13, vz: -s * 13, color: i % 2 ? LOOK.time.l : LOOK.time.c, size: 1.5, sizeEnd: 0.4, aspect: 0.09, align: true, life: 0.2, shape: SHAPE.streak }) })
  } },
  // A bubble you can see into: whatever is in it swims.
  timeBubble: { 'field:*': (k, e) => { const r = R(e, 3.5), d = e.dur ?? 5; k.v.bubble(e.x, e.z, r, d, LOOK.time.c); for (let i = 0; i < 3; i++) k.later(i * d / 3, () => motes(k, e.x, e.z, r * 0.85, 9, d / 3)) } },
  // Two change places: two ribbons cross on their way, and under each two arrows chase each other.
  paradoxShift: {
    blink: (k, e) => { const [x, z] = to(e); k.mark('time', e.x, e.z, 1.5, 1.1, { kind: DECAL.swap }); ribbon(k, e.x, e.z, x, z, 0.24, turn++ % 2 ? LOOK.time.c : '#ffd27a'); k.v.flash(e.x, 0.9, e.z, LOOK.time.l, 1.5, 0.12); k.sp({ x: e.x, y: 0.9, z: e.z, color: LOOK.time.l, size: 2.2, sizeEnd: 0.3, life: 0.24, shape: SHAPE.ring }) },
    roar: (k, e) => { const r = R(e, 4); k.v.ring(e.x, e.z, r * 0.2, r, LOOK.time.c, 0.4); k.mark('time', e.x, e.z, r, 0.9, { kind: DECAL.swap, open: 0.2 }) }
  },
  // Round and round: an arrow chases its tail under him, and hoops climb him again and again until it snaps back.
  timeLoop: {
    mark: (k, e, u, h) => {
      const d = e.dur ?? 3
      k.mark('time', e.x, e.z, 1.5, d, { kind: DECAL.loop, follow: u })
      const lap = 0.6, n = Math.floor(d / lap)
      for (let i = 0; i < n; i++) k.prop({ kind: 'halo', x: u ? 0 : e.x, y: 0.1, z: u ? 0 : e.z, size: 1.5, color: LOOK.time.c, light: i % 2 ? LOOK.time.l : LOOK.time.c, dur: lap * 1.15, delay: i * lap, vy: (h + 0.5) / lap, follow: u, spinYaw: 6, glow: 0.9, tin: 0.1, tout: 0.18 })
    },
    rewind: (k, e) => { const [x, z] = to(e); k.mark('time', e.x, e.z, 1.7, 0.9, { kind: DECAL.loop }); ribbon(k, e.x, e.z, x, z, 0.16, LOOK.time.c); ribbon(k, e.x, e.z, x, z, -0.16, LOOK.time.l); for (let i = 0; i < 3; i++) k.sp({ x: e.x, y: 0.4 + i * 0.5, z: e.z, color: LOOK.time.c, size: 2.4, sizeEnd: 0.2, life: 0.2 + i * 0.05, shape: SHAPE.ring }) },
    blink: null
  },
  // The way he came, run backward: a clock whose hands race the wrong way, and what he was at every step of it.
  chronoRewind: {
    rewind: (k, e) => {
      const [x, z] = to(e)
      const n = k.n(8)
      k.mark('time', e.x, e.z, 2, 1.1, { kind: DECAL.rewind })
      for (let i = 0; i <= n; i++) k.later(i * 0.035, () => { const f = i / n, px = e.x + (x - e.x) * f, pz = e.z + (z - e.z) * f; k.sp({ x: px, y: 0.95, z: pz, color: i % 2 ? LOOK.time.c : LOOK.time.l, size: 1.9, sizeEnd: 1.5, aspect: 0.5, rot: Math.PI / 2, life: 0.4, shape: SHAPE.ring, hold: 0.4 }); k.mark('time', px, pz, 0.7, 0.7, { kind: DECAL.rewind }) })
    },
    blink: (k, e) => k.later(0.24, () => { k.mark('time', e.x, e.z, 2.8, 1.3, { kind: DECAL.rewind }); k.v.flash(e.x, 0.9, e.z, LOOK.time.l, 2, 0.14); for (let i = 0; i < 3; i++) k.sp({ x: e.x, y: 0.9, z: e.z, color: LOOK.time.c, size: 3.4 - i * 0.7, sizeEnd: 0.3, life: 0.26 + i * 0.06, shape: SHAPE.ring }) })
  },
  // One great clock over all of it: its hands race, stop dead at twelve, and the world hangs still until it breaks.
  timeStop: {
    rupture: (k, e) => {
      const r = R(e, 12)
      k.mark('time', e.x, e.z, r, 3.2, { kind: DECAL.halt, open: 0.42, fade: 0.5 })
      k.later(0.4, () => { k.v.flash(e.x, 1, e.z, '#ffffff', 5, 0.14); k.v.ring(e.x, e.z, 0.5, r, LOOK.time.l, 0.3); motes(k, e.x, e.z, r * 0.9, 34, 2.6) })
    },
    stasis: (k, e, u, h) => { const d = e.dur ?? 2; k.sign('hand', 'time', u, e.x, e.z, h, d, { size: 0.85, y: h + 0.35, spinYaw: 0, enter: 'big' }); k.sp({ x: e.x, y: h * 0.6, z: e.z, color: LOOK.time.l, size: 2, sizeEnd: 0.9, life: 0.2, shape: SHAPE.ring }) },
    'burst:*': (k, e) => { k.blast('time', e.x, e.z, R(e, 1.8)); k.mark('time', e.x, e.z, 1.8, 0.6, { kind: DECAL.halt, open: 0.02 }) }
  },
  // Two hands close like shears over the place, and where they cut the air stays torn.
  timeShear: { 'burst:*': (k, e) => {
    const r = R(e, 3)
    for (const s of [1, -1]) k.prop({ kind: 'hand', x: e.x, y: 1.5 + s * 0.12, z: e.z + r * 0.75, size: r * 1.35, color: LOOK.time.c, light: LOOK.time.l, dur: 0.42, yaw: Math.PI + s * 1.15, pitch: Math.PI / 2, spinYaw: -s * 2.6, glow: 0.9, tin: 0.05, tout: 0.12 })
    k.later(0.12, () => {
      for (const s of [0.6, -0.6]) k.v.decals.add({ kind: DECAL.rift, x: e.x, z: e.z, r: r * 1.05, a: s, color: LOOK.time.l, light: '#0a0a2a', dur: 1.3, open: 0.1, fade: 0.8 })
      k.v.flash(e.x, 0.8, e.z, LOOK.time.l, 2.6, 0.12)
      k.v.ring(e.x, e.z, r * 0.6, r, LOOK.time.c, 0.3)
      for (let i = 0; i < k.n(12); i++) { const a = (i % 4) * Math.PI / 2 + 0.6 * (i % 2 ? 1 : -1), v = r * (1.5 + Math.random() * 1.5); k.sp({ x: e.x + Math.sin(a) * r * 0.3, y: 0.5, z: e.z + Math.cos(a) * r * 0.3, vx: Math.sin(a) * v, vy: 1 + Math.random() * 2, vz: Math.cos(a) * v, color: i % 2 ? LOOK.time.l : LOOK.time.c, size: 0.5, sizeEnd: 0.1, aspect: 0.35, align: true, life: 0.4, drag: 2, shape: SHAPE.needle }) }
    })
  } },
  // Hands of a clock fly in from all round; then they are drawn out again the way they came, and strike a second time.
  echoVolley: { 'burst:*': (k, e) => {
    const r = R(e, 2.5), n = k.v.weak ? 4 : 7
    const put = (delay: number, back: boolean, dur: number, color?: string): void => { for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.3, q = i % 2 ? r * 0.5 : r * 0.15; dart(k, e.x + Math.sin(a) * q, e.z + Math.cos(a) * q, a, 3.4, 0.85, { delay: delay + i * 0.015, dur, back, color }) } }
    k.v.flash(e.x, 0.8, e.z, LOOK.time.l, 2.2, 0.12)
    k.v.ring(e.x, e.z, r * 0.2, r, LOOK.time.c, 0.34)
    k.shed('time', e.x, 0.7, e.z, 2.2, 7)
    if (!e.dur) { k.mark('time', e.x, e.z, r, 0.7, { kind: DECAL.echo }); return }
    put(0, false, 0.1)
    k.mark('time', e.x, e.z, r, e.dur + 0.15, { kind: DECAL.echo })
    put(0.3, true, 0.5, LOOK.time.l)
    put(e.dur - 0.22, false, 0.16)
  } },
  // A sundial as wide as the field: its hand stands up, the shadow runs round once, and whoever it passes stands still.
  stasisField: { roar: (k, e) => {
    const r = R(e, 9)
    k.mark('time', e.x, e.z, r, 2.4, { kind: DECAL.dial, open: 1.1, fade: 0.5 })
    k.prop({ kind: 'hand', x: e.x, y: 0.3, z: e.z - 1.1, size: 2.3, color: LOOK.time.c, light: LOOK.time.l, dur: 2.1, pitch: -0.25, enter: 'grow', exit: 'sink', tin: 0.22, tout: 0.4, glow: 0.7 })
    const n = k.v.weak ? 6 : 12
    for (let i = 0; i < n; i++) { const a = i / n * TAU; k.prop({ kind: 'slab', x: e.x + Math.sin(a) * r * 0.94, z: e.z + Math.cos(a) * r * 0.94, size: i % 3 ? 0.75 : 1.15, color: '#a9b6c6', light: '#dfe8f2', dur: 1.9 - i * 0.02, delay: i / n * 0.75, yaw: a, enter: 'grow', exit: 'sink', tin: 0.14, tout: 0.3 }) }
    k.v.flash(e.x, 0.9, e.z, LOOK.time.l, 2, 0.14)
  } },
  // The spheres themselves: they turn faster and faster over the place, fall into one point, and that point goes up.
  timeCollapse: {
    roar: (k, e) => {
      const r = R(e, 8)
      k.prop({ kind: 'orrery', x: e.x, y: 2, z: e.z, size: r * 0.62, color: LOOK.time.c, light: LOOK.time.l, dur: 1.5, spinYaw: 5, spinPitch: 3.4, glow: 0.8, tin: 0.3, tout: 0.95 })
      k.mark('time', e.x, e.z, r, 1.5, { kind: DECAL.echo, open: 0.3, fade: 0.2 })
      for (let i = 0; i < k.n(26); i++) k.later(i * 1.25 / k.n(26), () => { const a = Math.random() * TAU, s = Math.sin(a), c = Math.cos(a), v = r * 2.4; k.sp({ x: e.x + s * r * 0.95, y: 0.4 + Math.random() * 1.6, z: e.z + c * r * 0.95, vx: -s * v, vz: -c * v, color: i % 2 ? LOOK.time.c : LOOK.time.l, size: 1.6, sizeEnd: 0.3, aspect: 0.14, align: true, life: 0.36, shape: SHAPE.needle }) })
    },
    quake: blast('time', (k, e) => { const r = R(e, 8); k.v.flash(e.x, 1.2, e.z, '#ffffff', 5, 0.16); k.v.ring(e.x, e.z, r * 0.1, r, LOOK.time.l, 0.3); k.mark('time', e.x, e.z, r, 0.9, { wave: true, open: 0.24, kind: DECAL.ripple }) }),
    'burst:*': null
  },

  // ── Blood alchemist: flasks, drops, hearts
  sanguineFlask: { 'burst:*': blast('blood') },
  enfeeblingTonic: { 'burst:*': blast('poison') },
  essenceWard: { shield: guard('blood', 'drop', 6, { size: 0.5 }, 'heart') },
  essenceHarvest: { harvest: inward('blood'), drain: (k, e) => k.stream('blood', e.x, e.z, ...to(e), 6, 'drop') },
  homunculus: { drain: (k, e) => k.stream('blood', e.x, e.z, ...to(e), 6, 'drop'), summon: (k, e) => { k.mark('blood', e.x, e.z, 1.2, 1.4); k.shed('blood', e.x, 0.4, e.z, 1.6, 9); k.v.flash(e.x, 0.5, e.z, LOOK.blood.l, 1.3, 0.12); for (let i = 0; i < k.n(7); i++) { const a = i * 0.9, v = 2.4; k.prop({ kind: 'crystal', x: e.x + Math.sin(a) * 0.5, y: 0.3, z: e.z + Math.cos(a) * 0.5, size: 0.22, color: '#d8f4f4', light: '#ffffff', dur: 0.7, vx: Math.sin(a) * v, vy: 3.4, vz: Math.cos(a) * v, gravity: 13, pitch: i, spinPitch: 9, spinRoll: 6, glow: 0.8, tin: 0.03 }) } } },
  mutagenicRage: { rage: guard('blood', 'fang', 4, { size: 0.55, orbit: 4 }, 'heart') },
  philosophersCrucible: { 'field:*': lies('blood', posts('flask', 'blood', 6, 0.6, { y: 0.2 })) },
  grandTransmutation: { harvest: (k, e, u, h) => { inward('blood', 'drop')(k, e, u, h); k.mark('blood', e.x, e.z, R(e, 10), 1.2, { kind: DECAL.rune }) }, drain: (k, e) => k.stream('blood', e.x, e.z, ...to(e), 6, 'heart') },
  bloodTide: { harvest: wave('blood', (k, e) => { const r = R(e, 6); for (let i = 0; i < k.n(12); i++) { const a = i * 0.52; k.prop({ kind: 'drop', x: e.x, y: 0.4, z: e.z, size: 0.7, color: LOOK.blood.c, light: LOOK.blood.l, dur: 0.4, yaw: a, to: { x: e.x + Math.sin(a) * r, y: 0.3, z: e.z + Math.cos(a) * r, arc: 1 }, glow: 0.6 }) } }) },
  leechingMist: { 'burst:*': (k, e) => { const r = R(e, 4); k.mark('blood', e.x, e.z, r, 1.4); for (let i = 0; i < k.n(14); i++) { const a = i * 2.4; const d = r * Math.sqrt(i / 14); k.cloud(e.x + Math.sin(a) * d, 0.6, e.z + Math.cos(a) * d, 1.6, i % 2 ? '#b02a48' : '#7a1c3c', 1, mid(), 0.6, mid(), 0.35) } } },
  sanguineAegis: { shield: guard('blood', 'shield', 4, { size: 0.85, r: 1.15 }, 'heart') },
  exsanguinate: { 'impact:*': (k, e) => { k.pop('blood', e.x, 1, e.z, 1.9); for (const s of [-1, 1]) k.prop({ kind: 'fang', x: e.x + s * 0.4, y: 2.6, z: e.z + 0.2, size: 1.2, color: LOOK.blood.c, light: '#fff0e0', dur: 0.35, to: { x: e.x + s * 0.25, y: 1, z: e.z + 0.2, ease: 2 }, exit: 'none' }); k.later(0.2, () => k.blast('blood', e.x, e.z, 1.8)) } },

  // ── Aether-tech: machines and lightning
  aetherPistol: { 'impact:*': pop('tech') },
  deployTurret: { deploy: gate('tech', 'gear') },
  // A sky rocket over the gap, its nose along its way, and it goes off where it comes down.
  rocketJump: {
    'burst:*': (k, e) => { if (e.dur) k.later(e.dur, () => k.blast('fire', e.x, e.z, R(e, 2.5))); else { k.blast('fire', e.x, e.z, R(e, 1.2)); for (let i = 0; i < k.n(6); i++) { const a = i * 1.05; k.gas(e.x + Math.sin(a) * 0.3, 0.3, e.z + Math.cos(a) * 0.3, 1.1, 0.6, Math.sin(a) * 6, 0.3, Math.cos(a) * 6) } } },
    dash: (k, e) => {
      const [x, z] = to(e)
      const d = e.dur ?? 0.36, arc = 2.6, y0 = 0.7
      k.prop({ kind: 'rocket', x: e.x, y: y0, z: e.z, size: 1.45, color: LOOK.tech.c, light: LOOK.tech.l, dur: d, yaw: way(e), to: { x, y: 0.5, z, arc }, lean: true, spinRoll: 5, glow: 0.35, tin: 0.03, tout: 0.02, exit: 'none' })
      const n = k.n(16)
      for (let i = 0; i < n; i++) k.later(i / n * d, () => {
        const f = i / n, px = e.x + (x - e.x) * f, py = y0 + (0.5 - y0) * f + Math.sin(f * Math.PI) * arc, pz = e.z + (z - e.z) * f
        k.blaze(px, py, pz, 1.1, 0.24, (e.x - x) * 1.2, 0.4 - Math.cos(f * Math.PI) * 5, (e.z - z) * 1.2, i % 2 === 0)
        k.gas(px, py, pz, 0.62, 0.5 + Math.random() * 0.2, mid(), 0.3, mid())
      })
    }
  },
  ventHeat: { breath: (k, e) => k.cone('fire', e.x, e.z, e.a ?? 0, e.dur ?? 0.5, R(e, 6)) },
  shockGrenade: { 'burst:*': blast('shock') },
  orbitalBeam: { 'field:*': (k, e) => { const r = R(e, 2.6); k.mark('tech', e.x, e.z, r, e.dur ?? 3); k.blast('shock', e.x, e.z, r); const n = Math.round((e.dur ?? 3) / 0.4); for (let i = 0; i < n; i++) k.later(i * 0.4, () => k.sky('shock', e.x + mid() * r, e.z + mid() * r)) } },
  arcCoil: { beam: (k, e) => { const [x, z] = to(e); k.bolt(e.x, 1, e.z, x, 0.9, z, 0.24); k.pop('shock', x, 0.9, z, 1.1) } },
  exoSuit: { exosuit: guard('tech', 'gear', 4, { size: 0.55, spinRoll: 4 }, 'turret') },
  plasmaCannon: { 'burst:*': blast('tech', (k, e) => k.blast('shock', e.x, e.z, R(e, 2) * 0.6)) },
  droneSwarm: { roar: (k, e) => { k.wave('tech', e.x, e.z, R(e, 6)); for (let i = 0; i < k.n(8); i++) { const a = i * 0.785; k.prop({ kind: 'rocket', x: e.x, y: 1.4, z: e.z, size: 0.8, color: LOOK.tech.c, light: LOOK.tech.l, dur: 0.4 + (i % 3) * 0.05, yaw: a, to: { x: e.x + Math.sin(a) * R(e, 6) * 0.8, y: 0.5, z: e.z + Math.cos(a) * R(e, 6) * 0.8, arc: 1.4 }, glow: 0.7 }) } } },
  gravityWell: { quake: (k, e, u, h) => { inward('tech', 'gear')(k, e, u, h); k.mark('shadow', e.x, e.z, R(e, 4), 1.1); k.later(0.25, () => k.pop('tech', e.x, 0.8, e.z, 2)) } },
  ionStorm: { 'burst:*': (k, e) => { k.sky('shock', e.x, e.z); k.mark('shock', e.x, e.z, R(e, 2.2), 0.6) } },

  // ── Geomancer: the ground itself
  stoneSpike: { spike: (k, e) => { k.pound('earth', e.x, e.z, 1.5); k.prop({ kind: 'spike', x: e.x, z: e.z, size: 1.7, color: '#a07a50', light: '#d8b884', dur: 0.95, yaw: Math.random() * 6, enter: 'grow', exit: 'sink', tin: 0.08, tout: 0.3 }) } },
  seismicShock: { quake: pound('earth') },
  sinkhole: { 'field:*': (k, e, u, h) => { k.mark('earth', e.x, e.z, R(e, 3.5), e.dur ?? 2, { strength: 1 }); k.mark('earth', e.x, e.z, R(e, 3.5) * 0.7, e.dur ?? 2, { kind: DECAL.spiral, color: LOOK.earth.d }); inward('earth', 'rock')(k, e, u, h) }, quake: pound('earth') },
  petrify: { petrify: (k, e, u, h) => { k.pop('earth', e.x, h * 0.6, e.z, 1.4); for (let i = 0; i < 6; i++) { const a = i * 1.05; k.prop({ kind: 'slab', x: e.x + Math.sin(a) * 1.7, z: e.z + Math.cos(a) * 1.7, size: 1.05, color: '#9a8a78', light: '#c8b89c', dur: Math.max(0.6, e.dur ?? 2), yaw: a, vx: 0, enter: 'grow', exit: 'sink', delay: i * 0.03 }) } k.mark('earth', e.x, e.z, 1.7, e.dur ?? 2) } },
  geodeShell: { shield: guard('earth', 'crystal', 6, { size: 0.65, r: 1 }), 'burst:*': (k, e) => { k.blast('earth', e.x, e.z, R(e, 5)); k.grow('cluster', 'arcane', e.x, e.z, R(e, 5), 8, 0.9) } },
  tectonicRupture: { quake: null, rupture: (k, e) => { const r = R(e, 9); k.pound('earth', e.x, e.z, r, 1.6); k.grow('spike', 'earth', e.x, e.z, r, 10, 1.1, 1.1, { color: '#a07a50', light: '#d8b884', glow: 0 }) } },
  boulderRoll: {}, earthBarrier: {}, starFan: {},
  aftershock: { quake: pound('earth', (k, e) => { for (const f of [0.6, 1]) k.later(f * 0.22, () => k.v.ring(e.x, e.z, R(e, 5) * f * 0.5, R(e, 5) * f, LOOK.earth.l, 0.3)) }) },
  crystalLance: { 'impact:*': (k, e) => { k.pop('earth', e.x, 0.9, e.z, 1.4); k.grow('cluster', 'arcane', e.x, e.z, 1.2, 4, 0.9, 1) } },
  mountainsEmbrace: { bastion: guard('earth', 'rock', 6, { size: 0.7, r: 1.15, orbit: 1.4, glow: 0 }) },
  cataclysmQuake: { quake: (k, e) => { k.pound('earth', e.x, e.z, R(e, 7), 1.6); k.grow('spike', 'earth', e.x, e.z, R(e, 7), 9, 1.1, 1.2, { color: '#a07a50', light: '#d8b884', glow: 0 }) } },

  // ── Windrunner: arrows, feathers, whirlwinds
  galeArrow: { 'impact:*': pop('wind') },
  zephyrDash: { dash: rush('wind', 0.9), buff: guard('wind', 'feather', 3, { orbit: 5 }) },
  piercingGale: { 'impact:*': pop('wind') },
  cycloneSnare: { 'field:*': (k, e) => k.twister('wind', e.x, e.z, R(e, 3), e.dur ?? 3) },
  updraftLeap: { roar: wave('wind', (k, e) => { for (let i = 0; i < k.n(10); i++) { const a = i * 0.63; k.prop({ kind: 'feather', x: e.x + Math.sin(a) * 1.4, y: 0.3, z: e.z + Math.cos(a) * 1.4, size: 0.5, color: LOOK.wind.c, light: LOOK.wind.l, dur: 0.9, vy: 6, gravity: 5, vx: Math.sin(a) * 1.5, vz: Math.cos(a) * 1.5, spinYaw: 6, glow: 0.6 }); k.sp({ x: e.x + Math.sin(a) * 1.6, y: 0.2, z: e.z + Math.cos(a) * 1.6, vy: 9, color: i % 2 ? LOOK.wind.l : LOOK.wind.c, size: 1.6, sizeEnd: 0.6, aspect: 0.3, align: true, life: 0.34, shape: 18, hold: 0.4 }) } }) },
  arrowStorm: { 'fall:*': (k, e) => { const dur = e.dur ?? 0.25; k.prop({ kind: 'arrow', x: e.x + 1.2, y: 8, z: e.z - 0.6, size: 1.25, color: LOOK.wind.c, light: '#fff6d0', dur, pitch: 1.4, yaw: -1.1, to: { x: e.x, y: 0.35, z: e.z }, tin: 0.02, exit: 'none', tout: 0 }); k.later(dur, () => { k.prop({ kind: 'arrow', x: e.x, y: 0.35, z: e.z, size: 1.25, color: LOOK.wind.c, light: '#fff6d0', dur: 0.7, pitch: 1.4, yaw: -1.1, enter: 'none', tin: 0 }); k.cloud(e.x, 0.2, e.z, 0.6, '#d8c8a8', 0.3, 0, 0.8, 0, 0.3) }) }, 'burst:*': (k, e) => k.mark('wind', e.x, e.z, R(e, 3.5), 0.7, { strength: 0.7 }) },
  galeSpirits: { buff: guard('wind', 'bird', 3, { size: 0.7, r: 1.2, y: 1.6, orbit: 3.4 }) },
  skyrender: { dash: (k, e) => { const [x, z] = to(e); k.lance('wind', e.x, e.z, x, z, 0.7, 1, 0.45); flies('arrow', 'wind', 2.4, 40)(k, e, null, 1); k.rush('wind', e.x, e.z, x, z, 1.5) }, roar: blast('wind') },
  zephyrBarrage: { 'burst:*': (k, e) => { const r = R(e, 3); k.blast('wind', e.x, e.z, r); for (let i = 0; i < k.n(9); i++) { const a = i * 2.4; const d = r * Math.sqrt(i / 9); k.later(i * 0.025, () => k.prop({ kind: 'arrow', x: e.x + Math.sin(a) * d, y: 0.35, z: e.z + Math.cos(a) * d, size: 1.2, color: LOOK.wind.c, light: '#fff6d0', dur: 0.7, pitch: 1.35, yaw: a, enter: 'big', tin: 0.08 })) } } },
  cycloneRip: { roar: (k, e) => { k.twister('wind', e.x, e.z, R(e, 4), 0.9); k.wave('wind', e.x, e.z, R(e, 4)) } },
  galeVeil: { rage: guard('wind', 'feather', 6, { orbit: 5, size: 0.6 }) },
  hurricaneRain: { 'burst:*': (k, e) => { k.twister('wind', e.x, e.z, R(e, 4), 0.7); for (let i = 0; i < k.n(6); i++) { const a = i * 2.4; const d = R(e, 4) * Math.sqrt(i / 6); k.prop({ kind: 'arrow', x: e.x + Math.sin(a) * d + 1, y: 6, z: e.z + Math.cos(a) * d, size: 1.2, color: LOOK.wind.c, light: '#fff6d0', dur: 0.25 + i * 0.03, pitch: 1.4, yaw: -1.1, to: { x: e.x + Math.sin(a) * d, y: 0.3, z: e.z + Math.cos(a) * d }, tin: 0.02 }) } } },

  // ── Frostwarden: ice that stands
  frostCleave: { cleave: (k, e) => { const a = e.a ?? 0; const r = R(e, 2.8); k.sweep('ice', e.x, e.z, a, r, e.dur ?? 1); for (let i = 0; i < 5; i++) { const b = a + (i / 4 - 0.5) * 1.8; k.prop({ kind: 'cluster', x: e.x + Math.sin(b) * r * 0.85, z: e.z + Math.cos(b) * r * 0.85, size: 0.7, color: LOOK.ice.c, light: LOOK.ice.l, dur: 0.7, delay: i * 0.025, yaw: b, pitch: 0.4, enter: 'grow', exit: 'sink', glow: 0.7 }) } } },
  rimeLance: { 'impact:*': pop('ice') },
  frostArmor: { shield: guard('ice', 'crystal', 6, { size: 0.6 }), 'burst:*': wave('ice') },
  glacialCharge: { dash: rush('ice', 0.6), 'burst:*': (k, e) => { k.blast('ice', e.x, e.z, 1.6); k.prop({ kind: 'cluster', x: e.x, z: e.z, size: 1.7, color: LOOK.ice.c, light: LOOK.ice.l, dur: 1, enter: 'grow', exit: 'sink', glow: 0.7 }) } },
  rimeField: { 'field:*': lies('ice', posts('cluster', 'ice', 9, 0.8)) },
  frostShatter: { quake: wave('ice'), 'burst:*': (k, e) => { k.pop('ice', e.x, 0.9, e.z, 1.7); k.shed('ice', e.x, 0.9, e.z, 2.4, 9) } },
  avalancheLeap: { quake: pound('ice', (k, e) => { for (let i = 0; i < k.n(10); i++) { const a = i * 0.63; k.cloud(e.x + Math.sin(a), 0.5, e.z + Math.cos(a), 1.7, '#f0faff', 0.7, Math.sin(a) * 6, 1.2, Math.cos(a) * 6, 0.8) } }), 'burst:*': null },
  absoluteZero: { roar: (k, e) => { const r = R(e, 10); k.wave('ice', e.x, e.z, r, { dur: 1.6 }); k.grow('cluster', 'ice', e.x, e.z, r, 18, 1.3, 1.1) }, stasis: null, 'burst:*': (k, e) => { k.pop('ice', e.x, 0.9, e.z, 1.1); k.prop({ kind: 'cluster', x: e.x, z: e.z - 0.3, size: 1.1, color: LOOK.ice.c, light: LOOK.ice.l, dur: 1.1, enter: 'grow', exit: 'sink', glow: 0.7 }) } },
  glacierSlam: { quake: pound('ice') },
  iceComet: { 'fall:*': (k, e) => { const d = e.dur ?? 0.5; k.prop({ kind: 'cluster', x: e.x + 2.4, y: 11, z: e.z - 1.6, size: 2, color: LOOK.ice.c, light: LOOK.ice.l, dur: d, pitch: 2.6, spinYaw: 5, to: { x: e.x, y: 0.8, z: e.z, ease: 1.4 }, exit: 'none', tout: 0, glow: 0.8 }) }, 'burst:*': blast('ice') },
  frozenBulwark: { bastion: (k, e, u, h) => { guard('ice', 'cluster', 6, { size: 0.9, y: 0, r: 1.25, orbit: 0.7 })(k, e, u, h) } },
  whiteout: { roar: (k, e) => { const r = R(e, 6); k.wave('ice', e.x, e.z, r); for (let i = 0; i < k.n(18); i++) { const a = i * 2.4; const d = r * Math.sqrt(i / 18); k.cloud(e.x + Math.sin(a) * d, 0.7, e.z + Math.cos(a) * d, 2, '#eef8ff', 0.9, 4, 0.4, 1, 0.8) } }, stasis: null },

  // ── Lightbringer: suns, halos, swords of light
  sunbolt: { 'impact:*': (k, e) => { k.pop('holy', e.x, 0.9, e.z, 1.3); k.mark('holy', e.x, e.z, 1.3, 0.6) } },
  mendingLight: { heal: (k, e, u, h) => { k.bless('holy', u, e.x, e.z, h, 1.6); k.sign('halo', 'holy', u, e.x, e.z, h - 0.35, 1.6, { size: 0.9 }); k.orbit('heart', 'holy', u, e.x, e.z, 3, 1.5, { size: 0.4, vy: 0.9 }) } },
  lanceOfLight: { beam: (k, e) => { const [x, z] = to(e); k.lance('holy', e.x, e.z, x, z, R(e, 1) * 0.6, 1, 0.45); flies('lance', 'holy', 2, 46)(k, e, null, 1) } },
  dawnShield: { shield: guard('holy', 'shield', 3, { size: 0.8, r: 1.1 }, 'sun') },
  dawnSanctuary: { 'field:*': lies('holy', posts('lantern', 'holy', 6, 0.75)) },
  blindingFlash: { roar: (k, e) => { k.wave('holy', e.x, e.z, R(e, 6)); k.v.flash(e.x, 1.2, e.z, '#ffffff', 5, 0.14); k.v.star({ x: e.x, y: 2.7, z: e.z, r: 0.95, dur: 0.6, swell: 0.12, collapse: 0.4, color: GOLDEN, gold: true }) }, 'burst:*': null },
  sunfall: { 'fall:*': (k, e) => { const d = e.dur ?? 0.6; k.v.star({ x: e.x, y: 12, z: e.z - 2, r: 1.05, dur: d, swell: 0.1, to: { x: e.x, y: 0.8, z: e.z, ease: 1.8 }, color: GOLDEN, gold: true }) }, radiant: (k, e) => k.shaft('holy', e.x, e.z, 1.2, 10, 0.5), 'burst:*': blast('holy') },
  haloOfDawn: { bastion: guard('holy', 'sun', 3, { size: 0.45, r: 1.1, y: 1.3 }, 'halo'), roar: (k, e) => { k.mark('holy', e.x, e.z, R(e, 6), 0.7, { strength: 0.8 }); k.v.ring(e.x, e.z, 0.5, R(e, 6), LOOK.holy.c, 0.45) } },
  divineSmite: { 'burst:*': (k, e) => k.fall('sword', 'holy', e.x, e.z, 2.4, { t: 0.1, from: 7, y: 2.4, pitch: Math.PI, stay: 0.45 }, () => k.blast('holy', e.x, e.z, R(e, 1.6))) },
  cleansingNova: { harvest: wave('holy', (k, e) => k.sign('halo', 'holy', null, e.x, e.z, 1.2, 0.9, { size: 1.6 })) },
  consecration: { bastion: (k, e) => { k.mark('holy', e.x, e.z, 4, e.dur ?? 4); posts('lantern', 'holy', 6, 0.7)(k, { ...e, r: 4 }, null, 1) }, 'burst:*': (k, e) => { k.mark('holy', e.x, e.z, R(e, 4), 0.6, { strength: 0.7 }); k.shed('holy', e.x, 0.3, e.z, R(e, 4), 8) } },
  solarJudgment: { 'fall:*': (k, e) => { const d = e.dur ?? 0.8; k.mark('holy', e.x, e.z, R(e, 4), d + 0.3); k.v.star({ x: e.x, y: 15, z: e.z - 3, r: 1.6, dur: d, swell: 0.1, to: { x: e.x, y: 1.1, z: e.z, ease: 2.2 }, color: GOLDEN, gold: true }) }, radiant: (k, e) => k.shaft('holy', e.x, e.z, 1.8, 12, 0.6), 'burst:*': blast('holy', sheds('fire', 8)) },

  // ── Beastcaller: beasts' heads, claws, leaves
  callWolf: { summon: gate('nature', 'wolf') },
  wolfPounce: { dash: (k, e) => { herd(['wolf'], 'nature', 1)(k, e, null, 1); const [x, z] = to(e); k.later(0.25, () => { k.pop('nature', x, 0.9, z, 1.4); k.v.decals.add({ kind: DECAL.gouge, x, z, r: 1.1, a: way(e), color: LOOK.nature.d, light: LOOK.nature.c, dur: 0.8 }) }) } },
  callHawk: { summon: gate('wind', 'feather'), dash: (k, e) => { flies('bird', 'wind', 1.5, 20, { y: 1.3, arc: 1.4 })(k, e, null, 1); k.rush('wind', e.x, e.z, ...to(e), 0.4) }, mark: marked('wind', 'eye', { size: 0.7, spinYaw: 0 }) },
  callBear: { summon: gate('nature', 'bear'), roar: wave('nature', (k, e) => k.sign('bear', 'nature', null, e.x, e.z, 1.9, 0.9, { size: 1.2, spinYaw: 0 })) },
  packBond: { buff: (k, e, u, h) => { k.bless('nature', u, e.x, e.z, h, 1.4); k.orbit('leaf', 'nature', u, e.x, e.z, 5, 1.6, { size: 0.45 }); k.sign('heart', 'nature', u, e.x, e.z, h, 1.2, { size: 0.5 }) } },
  spiritStampede: { dash: herd(['wolf', 'bear', 'wolf'], 'nature', 1.5), slam: pound('earth') },
  alphaHowl: { roar: wave('nature', (k, e) => k.sign('wolf', 'nature', null, e.x, e.z, 1.9, 1, { size: 1.4, spinYaw: 0, pitch: -0.7 })), rage: guard('nature', 'fang', 3, { size: 0.4, orbit: 4 }) },
  wildHunt: { summon: gate('nature', 'wolf'), roar: wave('nature', (k, e) => k.sign('horn', 'nature', null, e.x, e.z, 1.9, 1, { size: 1.1, spinYaw: 0 })) },
  rendingPounce: { dash: herd(['wolf'], 'nature', 1.2), 'impact:*': (k, e) => { k.prop({ kind: 'claw', x: e.x, y: 1.8, z: e.z + 0.3, size: 1.9, color: LOOK.nature.c, light: '#f4ffe0', dur: 0.24, to: { x: e.x + 0.4, y: 0.6, z: e.z + 0.5, ease: 0.7 }, tin: 0.03 }); k.pop('nature', e.x, 1, e.z, 1.7); k.v.decals.add({ kind: DECAL.gouge, x: e.x, z: e.z, r: 1.5, a: 0.6, color: LOOK.blood.d, light: LOOK.blood.c, dur: 1 }) } },
  thunderStampede: { dash: (k, e) => { herd(['bear', 'wolf'], 'nature', 1.7)(k, e, null, 1); const [x, z] = to(e); k.bolt(e.x, 0.6, e.z, x, 0.6, z, 0.18, 'shock', 1) }, slam: pound('earth') },
  summonPack: { summon: gate('nature', 'wolf') },
  spiritOfTheWild: { roar: wave('nature', (k, e) => k.sign('bear', 'nature', null, e.x, e.z, 2, 1.1, { size: 1.6, spinYaw: 0 })), rage: guard('nature', 'leaf', 5, { orbit: 4 }) },

  // ── Elementalist: all four, one after the other
  prismBolt: { beam: (k, e) => { const [x, z] = to(e); k.lance('arcane', e.x, e.z, x, z, 0.28, 1, 0.3); flies('crystal', 'arcane', 0.9, 40, { pitch: Math.PI / 2 })(k, e, null, 1) }, 'impact:*': (k, e) => { const el: El = e.id.endsWith('fireball') ? 'fire' : 'ice'; k.blast(el, e.x, e.z, 1.3); k.mark('arcane', e.x, e.z, 1.2, 0.5) } },
  frostLance: { beam: (k, e) => { const [x, z] = to(e); k.lance('ice', e.x, e.z, x, z, 0.5, 0.9, 0.4); const n = k.n(8); for (let i = 1; i <= n; i++) k.prop({ kind: 'cluster', x: e.x + (x - e.x) * (i / n) + mid() * 0.6, z: e.z + (z - e.z) * (i / n) + mid() * 0.6, size: 0.75, color: LOOK.ice.c, light: LOOK.ice.l, dur: 0.8, delay: i * 0.02, yaw: way(e), pitch: 0.5, enter: 'grow', exit: 'sink', glow: 0.7 }) } },
  chainSpark: { beam: (k, e) => { const [x, z] = to(e); k.bolt(e.x, 1, e.z, x, 0.9, z, 0.26); k.pop('shock', x, 0.9, z, 1.2); k.mark('shock', x, z, 1.1, 0.4) } },
  rollingBoulder: { 'burst:*': (k, e) => { k.prop({ kind: 'rock', x: e.x, y: 0.75, z: e.z, size: 1.6, color: '#8d7252', light: '#c8a878', dur: 0.16, spinPitch: 14, tin: 0, enter: 'none', tout: 0.02 }); k.mark('earth', e.x, e.z, 1.2, 0.9); k.shed('earth', e.x, 0.3, e.z, 1.2, 4) } },
  thunderSnow: { spike: (k, e) => k.sky('shock', e.x, e.z), 'field:*': lies('ice', (k, e) => { const r = R(e, 3.5); const n = Math.round((e.dur ?? 4) / 0.18); for (let i = 0; i < n; i++) k.later(i * 0.18, () => { k.cloud(e.x + mid() * r * 1.4, 3.2, e.z + mid() * r * 1.4 - 0.6, 1.7, '#c4d4f0', 0.8, 0.8, 0, 0, 0.5); k.sp({ x: e.x + mid() * r * 1.6, y: 3, z: e.z + mid() * r * 1.6, vx: 0.8, vy: -4, color: '#eefaff', size: 0.34, sizeEnd: 0.24, spin: 4, life: 0.7, shape: 5 }) }) }) },
  prismaticNova: { roar: wave('arcane'), beam: (k, e) => { const el = FOUR[turn++ % 3]!; const [x, z] = to(e); k.lance(el, e.x, e.z, x, z, 0.24, 1, 0.3); k.pop(el, x, 0.9, z, 1.3) } },
  frostfireComet: { 'burst:meteor': blast('fire'), 'burst:icicle': (k, e) => { k.grow('cluster', 'ice', e.x, e.z, R(e, 2.6), 7, 1.1, 1.1); k.mark('ice', e.x, e.z, R(e, 2.6), 1.1) } },
  elementalConvergence: { rage: (k, e, u, h) => { k.bless('arcane', u, e.x, e.z, h, 1.6); fourRound(k, e, u) }, beam: (k, e) => { const el = FOUR[turn++ % 4]!; const [x, z] = to(e); if (el === 'shock') k.bolt(e.x, 1.1, e.z, x, 0.9, z, 0.24); else k.lance(el, e.x, e.z, x, z, 0.26, 1.1, 0.3); k.pop(el, x, 0.9, z, 1.3) } },
  pyroclasm: { 'burst:*': blast('fire', sheds('earth', 7)) },
  stormcall: { 'burst:*': (k, e) => { k.sky('shock', e.x, e.z); k.blast('shock', e.x, e.z, R(e, 2.4)) } },
  primordialSurge: { rage: (k, e, u, h) => { k.bless('arcane', u, e.x, e.z, h, 1.6); fourRound(k, e, u) } },
  elementalCataclysm: { quake: (k, e) => { const r = R(e, 7); k.wave('arcane', e.x, e.z, r, { dur: 1.4 }); FOUR.forEach((el, i) => k.later(0.05 + i * 0.07, () => k.blast(el, e.x + Math.sin(i * 1.57 + 0.8) * r * 0.5, e.z + Math.cos(i * 1.57 + 0.8) * r * 0.5, r * 0.42))) }, 'burst:*': null },

  // ── Soulwarden: friendly skulls, lanterns, wisps
  wispBolt: { 'impact:*': pop('spirit') },
  callTheFallen: { harvest: inward('spirit'), summon: gate('spirit', 'skull') },
  soulBond: { drain: (k, e, u) => { { const [x, z] = to(e); k.chain('spirit', { x, z }, u ?? { x: e.x, z: e.z }, 0.7, { size: 0.75, glow: 0.8 }) }; k.stream('spirit', e.x, e.z, ...to(e), 5) }, mark: marked('spirit', 'heart') },
  spiritLantern: { 'field:*': lies('spirit', (k, e) => k.prop({ kind: 'lantern', x: e.x, z: e.z, size: 1.5, color: LOOK.spirit.c, light: LOOK.spirit.l, dur: e.dur ?? 6, enter: 'grow', exit: 'sink', glow: 0.7 })) },
  hauntingWail: { roar: wave('spirit', skullRoars(1.8)) },
  releaseSouls: { 'burst:*': blast('spirit') },
  wispSwarm: { 'impact:*': pop('spirit', 1.4) },
  processionOfSouls: { rage: guard('spirit', 'lantern', 4, { size: 0.45, y: 0.9, r: 1.15 }, 'skull') },
  soulRend: { 'burst:*': (k, e) => { k.blast('spirit', e.x, e.z, R(e, 1.6)); k.prop({ kind: 'skull', x: e.x, y: 0.8, z: e.z, size: 1, color: LOOK.spirit.c, light: LOOK.spirit.l, dur: 0.8, vy: 2, glow: 0.35, pitch: -0.75, swing: [0.12, 3] }) } },
  spectralLegion: { harvest: wave('spirit'), summon: gate('spirit', 'skull') },
  wailOfTheDamned: { roar: wave('spirit', skullRoars(2.4)) },
  reapersHarvest: { quake: (k, e) => { const r = R(e, 5); k.sweep('spirit', e.x, e.z, 0, r, Math.PI, false); k.mark('shadow', e.x, e.z, r, 1); inward('spirit')(k, e, null, 1) } },

  // ── Iron monk: palms, feet, fists, the dragon
  palmStrike: { shieldSlam: (k, e) => { const a = e.a ?? 0; const s = Math.sin(a); const c = Math.cos(a); k.prop({ kind: 'palm', x: e.x - s * 1.4, y: 1, z: e.z - c * 1.4, size: 1.1, color: LOOK.wind.c, light: LOOK.wind.l, dur: 0.3, yaw: a, pitch: -Math.PI / 2, to: { x: e.x - s * 0.1, y: 1, z: e.z - c * 0.1, ease: 0.4 }, tin: 0.03, tout: 0.1, glow: 0.8 }); k.pop('steel', e.x, 1, e.z, 1.3); k.shed('wind', e.x, 1, e.z, 1.8, 6, s, c) } },
  flyingKick: { dash: rush('wind', 0.6, (k, e) => { flies('foot', 'wind', 1.4, 26)(k, e, null, 1); const [x, z] = to(e); k.pop('steel', x, 1, z, 1.5) }) },
  tigerStance: { rage: guard('command', 'claw', 3, { size: 0.7, r: 1.05, orbit: 3 }, 'fang') },
  craneStance: { buff: guard('holy', 'feather', 5, { size: 0.6 }, 'bird') },
  hundredFists: { cleave: (k, e) => { const a = (e.a ?? 0) + mid() * 0.9; for (let i = 0; i < 2; i++) { const b = a + mid() * 0.6; const y = 0.6 + Math.random() * 0.8; k.prop({ kind: 'fist', x: e.x + Math.sin(b) * 0.4, y, z: e.z + Math.cos(b) * 0.4, size: 0.85, color: LOOK.command.c, light: LOOK.command.l, dur: 0.16, delay: i * 0.04, yaw: b, to: { x: e.x + Math.sin(b) * 1.7, y, z: e.z + Math.cos(b) * 1.7, ease: 0.6 }, tin: 0.02, tout: 0.05, glow: 0.6 }) } k.pop('steel', e.x + Math.sin(a) * 1.5, 0.9, e.z + Math.cos(a) * 1.5, 0.9) } },
  risingDragon: { radiant: (k, e) => { k.pound('wind', e.x, e.z, 1.8); k.prop({ kind: 'fist', x: e.x, y: 0.3, z: e.z, size: 1.7, color: LOOK.nature.c, light: LOOK.nature.l, dur: 0.5, pitch: -Math.PI / 2, yaw: e.a ?? 0, to: { x: e.x, y: 4.4, z: e.z, ease: 0.6 }, spinYaw: 6, glow: 0.8 }); for (let i = 0; i < 16; i++) k.later(i * 0.024, () => { const b = i * 0.75; const y = 0.2 + i * 0.27; k.sp({ x: e.x + Math.sin(b) * 0.95, y, z: e.z + Math.cos(b) * 0.95, vx: Math.cos(b) * 5, vy: 5, vz: -Math.sin(b) * 5, color: i % 2 ? LOOK.nature.c : LOOK.nature.l, size: 1.3, sizeEnd: 0.5, aspect: 0.42, align: true, life: 0.36, shape: 18, hold: 0.45 }) }) } },
  whirlwindKick: { cleave: (k, e) => { const a = e.a ?? 0; k.sweep('wind', e.x, e.z, a, R(e, 4), Math.PI, false); k.prop({ kind: 'foot', x: Math.sin(a) * R(e, 4) * 0.7, y: 0.9, z: Math.cos(a) * R(e, 4) * 0.7, size: 1.2, color: LOOK.wind.c, light: LOOK.wind.l, dur: 0.34, yaw: a, orbit: 13, follow: { x: e.x, z: e.z }, glow: 0.8, tin: 0.04 }) } },
  mountainPalm: { petrify: palmFalls('earth', 3.6, null), rupture: pound('earth') },
  dragonFist: { 'impact:*': (k, e) => { k.prop({ kind: 'fist', x: e.x, y: 1, z: e.z, size: 2.3, color: LOOK.nature.c, light: LOOK.nature.l, dur: 0.4, enter: 'big', tin: 0.08, yaw: Math.random() * 6, glow: 0.8 }); k.blast('nature', e.x, e.z, 1.9); k.pop('steel', e.x, 1, e.z, 1.7) } },
  stormOfBlows: { roar: (k, e) => { const r = R(e, 4); k.wave('wind', e.x, e.z, r); for (let i = 0; i < k.n(10); i++) { const a = i * 0.63; k.prop({ kind: i % 2 ? 'fist' : 'palm', x: e.x + Math.sin(a) * 0.6, y: 0.7 + (i % 3) * 0.3, z: e.z + Math.cos(a) * 0.6, size: 0.9, color: LOOK.command.c, light: LOOK.command.l, dur: 0.24, delay: i * 0.02, yaw: a, pitch: i % 2 ? 0 : -Math.PI / 2, to: { x: e.x + Math.sin(a) * r * 0.8, y: 0.9, z: e.z + Math.cos(a) * r * 0.8, ease: 0.6 }, tin: 0.03, tout: 0.06, glow: 0.6 }) } } },
  diamondBody: { bastion: guard('ice', 'crystal', 6, { size: 0.75, r: 1.05, color: '#bfe8ff' }) },
  celestialPalm: { quake: palmFalls('holy', 4.6, pound('holy')) },

  // ── Bard: notes, horns, bells
  sharpNote: { 'impact:*': pop('song', 1.4) },
  marchingSong: { cast: plays(7, 1.8, 'horn') },
  balladOfValor: { cast: plays(7, 1.8, 'sword') },
  hymnOfMending: { heal: plays(7, 1.8, 'heart') },
  lullaby: { breath: (k, e) => { k.cone('song', e.x, e.z, e.a ?? 0, e.dur ?? 0.6, R(e, 7)); k.sign('bell', 'song', null, e.x, e.z, 1.7, 1.1, { size: 0.95, y: 2.7, spinYaw: 0, swing: [0.5, 1.2] }) } },
  charmingSerenade: { mark: marked('song', 'heart'), roar: wave('song') },
  crescendo: { roar: wave('song', (k, e) => { for (let i = 1; i < 4; i++) k.later(i * 0.08, () => k.v.ring(e.x, e.z, 0.4, R(e, 6) * (0.4 + i * 0.2), i % 2 ? LOOK.song.l : LOOK.song.c, 0.35)); k.shed('song', e.x, 1, e.z, 5, 8) }) },
  grandFinale: { cast: plays(9, 2.4, 'horn'), rupture: blast('song', (k, e) => { for (let i = 0; i < k.n(16); i++) { const a = i * 0.39; k.sp({ x: e.x, y: 1.2, z: e.z, vx: Math.sin(a) * 9, vy: 4 + Math.random() * 4, vz: Math.cos(a) * 9, color: ['#ff74c8', '#ffd24a', '#8ad0ff', '#a0ff8a'][i % 4]!, size: 0.55, sizeEnd: 0.12, spin: 6, life: 0.7, gravity: 9, drag: 1.2, shape: 1, hold: 0.4 }) } }) },
  discordantChord: { roar: wave('song', (k, e) => k.bolt(e.x - 1, 1.2, e.z, e.x + 1, 1, e.z, 0.2, 'song', 2)) },
  anthemOfWar: { cast: plays(8, 2.2, 'banner') },
  sirenSong: { roar: wave('song', (k, e) => k.sign('heart', 'song', null, e.x, e.z, 1.8, 1.2, { size: 1 })) },
  magnumOpus: { roar: wave('song'), rupture: blast('song', (k, e) => { k.shed('song', e.x, 1.4, e.z, 7, 14); k.sign('crown', 'song', null, e.x, e.z, 1.9, 1.2, { size: 1 }) }) },

  // ── The four prestige classes
  huntersMark: { mark: marked('holy', 'eye', { size: 0.8, spinYaw: 0 }) },
  silverVolley: { dash: (k, e) => { const [x, z] = to(e); const a = way(e); k.lance('holy', e.x, e.z, x, z, 0.3, 1, 0.3); for (let i = 0; i < 5; i++) { const o = (i - 2) * 0.32; k.prop({ kind: 'arrow', x: e.x + Math.cos(a) * o, y: 0.95, z: e.z - Math.sin(a) * o, size: 1.3, color: '#dfe6f4', light: '#ffffff', dur: 0.34, delay: Math.abs(i - 2) * 0.03, yaw: a, to: { x: x + Math.cos(a) * o, y: 0.95, z: z - Math.sin(a) * o }, tin: 0.02, tout: 0.04, glow: 0.7 }) } } },
  skyfallLeap: { 'burst:geyser': (k, e) => { k.blast('wind', e.x, e.z, 1.4) }, quake: (k, e) => { k.prop({ kind: 'lance', x: e.x, y: 1.2, z: e.z, size: 2.4, color: '#5fb8ff', light: '#ffffff', dur: 0.8, pitch: Math.PI / 2, enter: 'big', tin: 0.08, exit: 'sink', glow: 0.7 }); k.pound('earth', e.x, e.z, R(e, 3.5)); k.v.ring(e.x, e.z, 0.4, R(e, 3.5), '#5fb8ff', 0.4) } },
  dragonLance: { dash: (k, e) => { const [x, z] = to(e); k.lance('time', e.x, e.z, x, z, 0.5, 1, 0.4); flies('lance', 'time', 2.8, 38)(k, e, null, 1) } },
  hexTurret: { deploy: gate('shadow', 'skull'), dash: (k, e) => { k.stream('shadow', e.x, e.z, ...to(e), 4); { const [x, z] = to(e); k.chain('shadow', { x: e.x, z: e.z }, { x, z }, 0.42, { size: 0.6, out: 0.07, glow: 0.5 }) } } },
  hexBolt: { dash: (k, e) => { const [x, z] = to(e); k.lance('blood', e.x, e.z, x, z, 0.28, 1, 0.32); flies('skull', 'shadow', 0.9, 30)(k, e, null, 1); k.pop('blood', x, 0.9, z, 1.4); k.later(0.12, () => k.stream('blood', x, z, e.x, e.z, 4, 'drop')) } },
  tidalWave: {
    dash: (k, e) => {
      // The wave itself: a wall of crests, side by side, rolling to the end of the line.
      const [x, z] = to(e)
      const a = way(e)
      const w = 2.2
      const dur = 0.5
      for (let i = 0; i < 5; i++) { const o = (i / 4 - 0.5) * 2 * w; const ox = Math.cos(a) * o; const oz = -Math.sin(a) * o; k.prop({ kind: 'tentacle', x: e.x + ox, y: 0, z: e.z + oz, size: 1.5 - Math.abs(o) * 0.18, color: LOOK.water.c, light: LOOK.water.l, dur, delay: Math.abs(o) * 0.03, yaw: a, to: { x: x + ox, y: 0, z: z + oz }, tin: 0.1, tout: 0.12, glow: 0.7 }) }
      for (let j = 0; j < 7; j++) k.later((j / 7) * dur, () => { const f = j / 7; const px = e.x + (x - e.x) * f; const pz = e.z + (z - e.z) * f; k.mark('water', px, pz, w, 0.6); for (let i = 0; i < k.n(4); i++) { const o = mid() * 2 * w; k.cloud(px + Math.cos(a) * o, 1 + Math.random() * 0.6, pz - Math.sin(a) * o, 1.2, LOOK.water.l, 0.4, Math.sin(a) * 6, 1.5, Math.cos(a) * 6, 1) } })
    },
    'burst:*': null
  },
  undertow: { 'burst:*': blast('water'), harvest: (k, e) => { const r = R(e, 4); k.mark('water', e.x, e.z, r, 0.8, { kind: DECAL.spiral }); k.v.ring(e.x, e.z, r, r * 0.2, LOOK.water.c, 0.4); k.grow('tentacle', 'water', e.x, e.z, r, 4, 0.7, 0.9) }, 'field:*': lies('water') }
}

/** A great skull opens over him. */
function skullRoars(size: number): Beat {
  return (k, e) => { k.prop({ kind: 'skull', x: e.x, y: 1.4, z: e.z, size, color: LOOK.spirit.c, light: LOOK.spirit.l, dur: 0.8, vy: 1.6, enter: 'big', tin: 0.14, glow: 0.35, pitch: -0.75 }) }
}
/** The four elements circle him. */
function fourRound(k: FxKit, e: FxEvent, u: Body | null): void {
  const dur = Math.max(1.4, e.dur ?? 2)
  FOUR.forEach((el, i) => {
    const a = (i / 4) * TAU
    k.prop({ kind: FOUR_THINGS[i]!, x: (u ? 0 : e.x) + Math.sin(a) * 1.1, y: 1, z: (u ? 0 : e.z) + Math.cos(a) * 1.1, size: 0.55, color: LOOK[el].c, light: LOOK[el].l, dur, orbit: u ? 2.6 : 0, follow: u, glow: 0.8, tin: 0.2 })
  })
}

// ─── Everything else ─────────────────────────────────────────────────────────

const FIRST = ':'
/** Shots whose name says what they are, whoever sends them (a frost burst set off by a fireball is still frost). */
const SELF = new Set(['icicle', 'frost', 'ember', 'meteor', 'geyser', 'water', 'venom', 'poison', 'shadow', 'void', 'curse', 'web', 'roots'])

/** Any other effect, in its attacker's element. True: it is drawn. */
export const plainFx = (k: FxKit, e: FxEvent, el: El, u: Body | null, h: number): boolean => {
  const id = e.id
  const cut = id.indexOf(FIRST)
  const head = cut < 0 ? id : id.slice(0, cut)
  switch (head) {
    case 'burst': case 'blast': k.blast(el, e.x, e.z, R(e, 2)); return true
    case 'impact': k.pop(el, e.x, 0.9, e.z, 1.3); k.shed(el, e.x, 0.9, e.z, 1.4, 6); return true
    case 'slam': case 'quake': k.pound(el, e.x, e.z, R(e, 3)); return true
    case 'rupture': k.pound(el, e.x, e.z, R(e, 8), 1.5); return true
    case 'cleave': k.sweep(el, e.x, e.z, e.a ?? 0, R(e, 2.4), e.dur ?? 0.9); return true
    case 'breath': k.cone(el, e.x, e.z, e.a ?? 0, e.dur ?? 0.5, R(e, 6)); return true
    case 'beam':
      if (el === 'shock' && R(e, 1) < 0.6) k.bolt(e.x, 1, e.z, e.x2 ?? e.x, 0.9, e.z2 ?? e.z, 0.24)
      else k.lance(el, e.x, e.z, ...to(e), Math.max(0.25, R(e, 1) * 0.55), 1, 0.4)
      return true
    case 'dash': k.rush(el, e.x, e.z, ...to(e)); return true
    case 'drain': k.stream(el, e.x, e.z, ...to(e), 6); return true
    case 'rewind': k.rush(el, e.x, e.z, ...to(e)); k.gate(el, e.x, e.z); return true
    case 'blink': case 'summon': case 'deploy': k.gate(el, e.x, e.z); return true
    case 'smoke': for (let i = 0; i < k.n(12); i++) { const a = i * 2.4; const d = R(e, 3) * Math.sqrt(i / 12); k.cloud(e.x + Math.sin(a) * d * 0.5, 0.5 + (i % 3) * 0.3, e.z + Math.cos(a) * d * 0.5, 1.6, i % 3 ? '#cfd4dc' : LOOK[el].l, 1, Math.sin(a) * d, 0.7, Math.cos(a) * d, 0.5) } return true
    case 'roar': k.wave(el, e.x, e.z, R(e, 6)); k.later(0.1, () => k.v.ring(e.x, e.z, 0.4, R(e, 6) * 0.75, k.look(el).l, 0.38)); return true
    case 'harvest': k.wave(el, e.x, e.z, R(e, 6)); return true
    case 'shieldSlam': case 'radiant': k.pop(el, e.x, 1, e.z, 1.5); k.mark(el, e.x, e.z, 1.6, 0.6); return true
    case 'spike': k.pound(el, e.x, e.z, R(e, 1.5)); k.prop({ kind: el === 'ice' ? 'cluster' : 'spike', x: e.x, z: e.z, size: Math.min(2.4, 0.9 + R(e, 1.5) * 0.5), color: k.look(el).c, light: k.look(el).l, dur: 0.9, enter: 'grow', exit: 'sink', tin: 0.09, tout: 0.3, glow: el === 'ice' ? 0.7 : 0.1 }); return true
    case 'heal': case 'buff': k.bless(el, u, e.x, e.z, h, 1.2); return true
    case 'shield': k.bless(el, u, e.x, e.z, h, 1); k.orbit('shield', el, u, e.x, e.z, 3, 1.2, { size: 0.7 }); return true
    case 'bastion': case 'exosuit': k.bless(el, u, e.x, e.z, h, 1.4); k.orbit('shield', el, u, e.x, e.z, 4, Math.max(1.2, e.dur ?? 1.6), { size: 0.75, r: 1.1 }); return true
    case 'rage': k.bless(el, u, e.x, e.z, h, 1.4); k.orbit('fang', el, u, e.x, e.z, 3, 1.6, { size: 0.5, orbit: 4 }); return true
    case 'mark': k.mark(el, e.x, e.z, 1.15, e.dur ?? 1.2, { follow: u }); k.sign('eye', el, u, e.x, e.z, h, e.dur ?? 1.2, { spinYaw: 0 }); return true
    case 'stasis': case 'petrify': k.mark(el, e.x, e.z, 1.3, e.dur ?? 1.5, { follow: u }); k.pop(el, e.x, h * 0.6, e.z, 1.4); return true
    // (Ground an enemy has set alight is drawn by `Vfx.field`: soot and flames, no ring a patch.)
    case 'field': if (e.foe && id === 'field:burning' && (e.dur ?? 3) < 60) return true; k.v.ring(e.x, e.z, R(e, 2) * 0.4, R(e, 2), k.look(el).c, 0.4); k.mark(el, e.x, e.z, R(e, 2), e.dur ?? 3, { strength: 0.8 }); return true
    default: return false
  }
}

/** The beat of a skill's own row for this event: a function, `null` (covered by another beat) or undefined (no row says). */
export const beatOf = (skill: string, id: string): Beat | null | undefined => {
  const own = SIGN[skill] ?? SIGN[SKILL_BY_ID[skill]?.capstone ?? '']
  if (!own) return undefined
  if (id in own) return own[id]
  const cut = id.indexOf(FIRST)
  if (cut < 0) return undefined
  // Another element's burst inside the skill (a reaction) keeps its own look, unless the skill always bursts that way.
  const any = own[id.slice(0, cut) + ':*']
  if (any === undefined) return undefined
  const what = id.slice(cut + 1)
  if (SELF.has(what) && id.startsWith('burst') && elOf(undefined, id) !== elOfSkill(skill) && !OWN_BURST.has(skill)) return undefined
  return any
}
/** Skills whose burst is named after another element than theirs. */
const OWN_BURST = new Set(['geodeShell', 'firecracker', 'rocketJump', 'iceComet', 'avalancheLeap', 'elementalCataclysm', 'tidalWave', 'undertow'])

/**
 * One effect event of the sim, drawn. False: nobody says whose it is and nothing here knows it (a prop of the world): the caller
 * draws it the plain way.
 */
export const drawFx = (k: FxKit, e: FxEvent, u: Body | null, h: number): boolean => {
  const skill = e.by && SKILL_BY_ID[e.by] ? e.by : ''
  if (skill) {
    const beat = beatOf(skill, e.id)
    if (beat === null) return true
    if (beat) { beat(k, e, u, h); return true }
  }
  // Wood out of the ground: always the treant's own roots.
  const roots = skill ? undefined : rootsOf(e)
  if (roots) { roots(k, e); return true }
  if (!e.by) return false
  // An enemy mends its friend: leaves and hearts, whatever it strikes with (poison on the healed one said the opposite).
  if (!skill && e.id === 'heal') { k.bless('nature', u, e.x, e.z, h, 1.1); k.orbit('heart', 'nature', u, e.x, e.z, 3, 1.1, { size: 0.55 }); return true }
  // The charged blow of an elite or a boss is its own (`surgeFx.ts`).
  if (!skill && e.charged) { surge(k, e); return true }
  // The sky drake's lane catches fire patch by patch, each where the last one ends: flames only, for a ring a patch made it a row of rings.
  if (!skill && e.id === 'burst:ember' && e.color) { k.tinted('fire', e.color, () => k.flare(e.x, e.z, R(e, 2))); return true }
  const cut = e.id.indexOf(FIRST)
  const what = cut < 0 ? '' : e.id.slice(cut + 1)
  const el = elOf(SELF.has(what) && skill ? undefined : e.by, e.id)
  if (!el) return false
  let drawn = false
  // An enemy strikes in its own colour, a hero's skill in its element's.
  k.tinted(el, skill ? undefined : e.color, () => { drawn = plainFx(k, e, el, u, h) })
  return drawn
}

/** The cast itself: the element gathers at his feet; a song begins. */
/** What gathers under him says already which one comes (the others of a school share its pattern). */
const CAST_MARK: Partial<Record<string, Decal>> = {
  echoBolt: DECAL.echo, echoVolley: DECAL.echo, hasteField: DECAL.track, timeBubble: DECAL.ripple, paradoxShift: DECAL.swap, timeLoop: DECAL.loop, chronoRewind: DECAL.rewind,
  timeStop: DECAL.halt, stoppedHour: DECAL.halt, stasisField: DECAL.dial, timeCollapse: DECAL.wisps
}
export const drawCast = (k: FxKit, skill: string, u: Body | null, x: number, z: number, h: number, slow: boolean): void => {
  const el = elOfSkill(skill)
  // (Where every pixel is dear the ring alone says it: the mark lies under his own feet.)
  // (Fire does not burn the ground he stands on: flames lick up round him instead.)
  if (!k.v.bare && el !== 'fire') k.mark(el, x, z, slow ? 1.7 : 1.25, slow ? 0.5 : 0.36, { follow: u, open: 0.12, ...(CAST_MARK[skill] === undefined ? {} : { kind: CAST_MARK[skill]! }) })
  k.v.ring(x, z, slow ? 2.1 : 1.5, 0.4, LOOK[el].c, slow ? 0.34 : 0.24)
  k.shed(el, x, 0.5, z, 0.8, slow ? 6 : 3)
  const cast = beatOf(skill, 'cast')
  if (cast) cast(k, { t: 'fx', id: 'cast', x, z, by: skill }, u, h)
}
