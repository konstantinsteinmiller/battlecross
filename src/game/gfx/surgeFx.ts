import type { FxEvent, FxKit } from './fxKit'
import { DECAL, type Decal } from './fxDecals'
import type { PropSpec } from './fxProps'
import { SHAPE } from './particles'
import { surgeRoots } from './rootFx'

/**
 * ─── The charged blow of an elite or a boss (#322, owner 2026-12-29) ─────────
 *
 * Every elite and every boss has one: wound up for two seconds, it takes the whole wedge in front of it. All of them threw the same handful
 * of violet strips. Now each one's is its own: a beast of fire breathes a rolling wall of flame, a brute tears the ground open, a blade
 * sends its cut across the field, a treant's roots break out row after row. One front leaves the attacker and runs to the true rim, inside
 * the wedge that was marked, and what it did to the ground stays a moment.
 */
export type Surge = 'fire' | 'void' | 'frost' | 'rubble' | 'blade' | 'roots' | 'flood' | 'dune' | 'venom'

/** Whose is which; anybody else's comes from the element. */
const OF: Readonly<Record<string, Surge>> = {
  chimera: 'fire', cinderGolem: 'fire', emberLord: 'fire', archDemon: 'fire', pitLord: 'fire', elderDragon: 'fire', wyvernMatriarch: 'fire',
  voidDragon: 'void', voidDrake: 'void', voidLord: 'void', voidWarden: 'void', doomKnight: 'void', riftKnight: 'void',
  frostJarl: 'frost', frostThane: 'frost', frostHowler: 'frost',
  outlawCaptain: 'blade', banditChief: 'blade', banditBaron: 'blade',
  grassShaman: 'roots', elderTreant: 'roots', thornfather: 'roots',
  nagaOracle: 'flood', leviathan: 'flood', tideSerpent: 'flood',
  sphinx: 'dune',
  broodSpider: 'venom', broodMother: 'venom', hydra: 'venom'
}
export const surgeOf = (by: string | undefined): Surge => OF[(by ?? '').split(':')[0]!] ?? 'rubble'

const R = Math.random
const mid = (): number => R() - 0.5
/** How long the front runs, by how far. */
export const runOf = (r: number): number => 0.3 + r * 0.012
/** When the front is `d` metres out (`fireWave.ts` moves it so). */
const reachAt = (d: number, r: number, dur: number): number => dur * (1 - Math.pow(1 - Math.min(0.99, d / r), 1 / 1.7))

/** Row after row across the wedge, each as the front gets there. `d`: metres out, `b`: its heading, `i`: which. */
const rows = (k: FxKit, e: FxEvent, r: number, half: number, dur: number, n: readonly number[], from: number, each: (x: number, z: number, b: number, d: number, i: number) => void): void => {
  const a = e.a ?? 0
  let i = 0
  n.forEach((m, row) => {
    const d0 = r * (from + (0.93 - from) * (row / Math.max(1, n.length - 1)))
    const count = k.v.weak ? Math.max(2, Math.ceil(m * 0.6)) : m
    for (let j = 0; j < count; j++) {
      const b = a + ((j + 0.5) / count - 0.5) * 2 * half * 0.94 + mid() * 0.08
      const d = Math.min(r - 0.35, d0 + mid() * r * 0.07)
      const at = i++
      k.later(reachAt(d, r, dur), () => each(e.x + Math.sin(b) * d, e.z + Math.cos(b) * d, b, d, at))
    }
  })
}
/** What is left of the ground in the whole wedge, opened by the front. */
const floor = (k: FxKit, e: FxEvent, r: number, half: number, dur: number, kind: Decal, color: string, light: string, stay: number): void => {
  k.v.decals.add({ kind, x: e.x, z: e.z, r, a: e.a ?? 0, color, light, dur: dur + stay, open: dur * 0.8, fade: stay * 0.6, strength: half })
}
/** Soft dust, spray or fumes, in the matter's own colour. */
const haze = (k: FxKit, x: number, z: number, b: number, size: number, color: string, life = 0.7, v = 2.5, y = 0.5): void => {
  k.sp({ x: x + mid() * 0.6, y, z: z + mid() * 0.6, vx: Math.sin(b) * v, vy: 0.8 + R() * 0.6, vz: Math.cos(b) * v, color, size: size * 0.7, sizeEnd: size * 1.7, rot: R() * 6, life, drag: 2.4, shape: SHAPE.puff, add: 0, hold: 0.15 })
}
const thrown = (k: FxKit, kind: PropSpec['kind'], x: number, z: number, b: number, v: number, size: number, color: string, light?: string): void => {
  k.prop({ kind, x, y: 0.2, z, vx: Math.sin(b) * v + mid() * 2, vz: Math.cos(b) * v + mid() * 2, vy: 3.5 + R() * 3, gravity: 13, size, color, light, yaw: R() * 6, spinPitch: 5 + R() * 5, dur: 0.7 + R() * 0.2, tin: 0.03 })
}

const flame = (color: string) => (k: FxKit, e: FxEvent, r: number, half: number, dur: number): void => {
  const a = e.a ?? 0
  k.v.firewall(e.x, e.z, r, Math.min(2.6, 1.2 + r * 0.12), color, dur, { a, half })
  k.tinted('fire', color === FIRE ? undefined : color, () => {
    // Out of its mouth, or off its fist: the fire that feeds the wall.
    const jet = (): void => {
      for (let i = 0; i < k.n(7); i++) {
        const b = a + mid() * 1.7 * half
        const v = r * (1.7 + R())
        k.blaze(e.x + Math.sin(b) * 0.6, 0.9, e.z + Math.cos(b) * 0.6, 1.3 + r * 0.09, 0.4, Math.sin(b) * v, 0.4 + R(), Math.cos(b) * v, i % 3 === 0)
        if (i % 2 === 0) k.gas(e.x + Math.sin(b), 0.8, e.z + Math.cos(b), 1 + r * 0.1, 0.55, Math.sin(b) * v * 1.2, 0.8, Math.cos(b) * v * 1.2)
      }
    }
    jet(); k.later(0.07, jet); k.later(0.14, jet)
    floor(k, e, r, half, dur, DECAL.swathe, color, k.look('fire').l, 1.7)
    // What it ran over burns on for a moment.
    rows(k, e, r, half, dur, [2, 4, 6], 0.3, (x, z) => { for (let q = 0; q < 2; q++) k.later(q * 0.22 + R() * 0.15, () => k.tinted('fire', color === FIRE ? undefined : color, () => k.blaze(x + mid(), 0.25, z + mid(), 1 + R() * 0.5, 0.5, 0, 2.2 + R(), 0, q === 1))) })
  })
}
const FIRE = '#ff6a1c'

const STONE = ['#8a7a66', '#6f6254', '#9a8a72'] as const
const SURGE: Readonly<Record<Surge, (k: FxKit, e: FxEvent, r: number, half: number, dur: number) => void>> = {
  fire: flame(FIRE),
  void: flame('#a050ff'),
  // The blow goes into the ground and comes up in front of it: fissures run out, slabs are thrown on edge, dust rolls ahead of them.
  rubble: (k, e, r, half, dur) => {
    const a = e.a ?? 0
    k.v.flash(e.x + Math.sin(a), 0.5, e.z + Math.cos(a), '#fff2d0', 2, 0.08)
    k.v.firewall(e.x, e.z, r, Math.min(1.7, 0.7 + r * 0.08), '#c9ad84', dur, { a, half, body: 1, deep: '#6b5238', crest: '#efe0c2' })
    floor(k, e, r, half, dur, DECAL.torn, '#8a6d4c', '#d8bd90', 1.7)
    rows(k, e, r, half, dur, [2, 4, 5, 7], 0.24, (x, z, b, d, i) => {
      const big = 0.65 + (d / r) * 0.75
      k.prop({ kind: i % 3 ? 'slab' : 'spike', x, z, size: big * (0.85 + R() * 0.4), color: STONE[i % 3]!, light: '#d8c8a8', yaw: b + mid() * 0.7, pitch: 0.35 + R() * 0.3, roll: mid() * 0.5, dur: 1 + R() * 0.35, enter: 'grow', exit: 'sink', tin: 0.09, tout: 0.35 })
      haze(k, x, z, b, 1.3 + d * 0.07, '#c9b28c')
      if (i % 2 === 0) thrown(k, 'rock', x, z, b, 3.5, 0.2 + R() * 0.2, STONE[(i + 1) % 3]!)
    })
  },
  // The cut itself flies: a bright edge from flank to flank, and the ground scored under it.
  blade: (k, e, r, half, dur) => {
    const a = e.a ?? 0
    const fast = dur * 0.85
    k.v.firewall(e.x, e.z, r, 1.7, '#cfe4f4', fast, { a, half, body: 2, deep: '#6f8fb0', crest: '#ffffff' })
    k.later(0.08, () => k.v.firewall(e.x, e.z, r * 0.8, 1, '#cfe4f4', fast, { a, half: half * 0.8, body: 2, deep: '#6f8fb0', crest: '#ffffff' }))
    k.v.flash(e.x + Math.sin(a), 1, e.z + Math.cos(a), '#ffffff', 1.8, 0.09)
    floor(k, e, r, half, fast, DECAL.scored, '#8a7450', '#d9c49a', 1.3)
    rows(k, e, r, half, fast, [3, 5, 7], 0.4, (x, z, b, _d, i) => {
      haze(k, x, z, b, 1.1, '#d9cdb0', 0.5, 4, 0.3)
      if (i % 2) thrown(k, 'rock', x, z, b, 4, 0.13 + R() * 0.1, '#7a6a50')
      else k.shed('steel', x, 0.6, z, 1.1, 1, Math.sin(b), Math.cos(b))
    })
  },
  // Cold rolls out as a white wall, and where it has been the ice stands.
  frost: (k, e, r, half, dur) => {
    const a = e.a ?? 0
    k.v.firewall(e.x, e.z, r, Math.min(2.1, 1 + r * 0.09), '#bfe6ff', dur, { a, half, body: 1, deep: '#4f9ad8', crest: '#ffffff' })
    floor(k, e, r, half, dur, DECAL.rime, '#6fc4ff', '#eefaff', 1.8)
    rows(k, e, r, half, dur, [2, 4, 5, 7], 0.26, (x, z, b, d, i) => {
      k.prop({ kind: i % 4 === 3 ? 'crystal' : 'cluster', x, z, size: (0.7 + (d / r) * 0.8) * (0.85 + R() * 0.35), color: '#6fc4ff', light: '#eefaff', yaw: b, pitch: 0.3 + R() * 0.2, dur: 1.1 + R() * 0.35, enter: 'grow', exit: 'sink', tin: 0.09, tout: 0.35, glow: 0.6 })
      haze(k, x, z, b, 1.5, '#e6f5ff', 0.8, 2)
      if (i % 3 === 0) thrown(k, 'crystal', x, z, b, 4, 0.28, '#8fd2ff', '#ffffff')
    })
  },
  roots: (k, e, r, half, dur) => {
    k.v.firewall(e.x, e.z, r, 0.9, '#9a7a50', dur, { a: e.a ?? 0, half, body: 1, deep: '#4a3520', crest: '#c8ac7c' })
    floor(k, e, r, half, dur, DECAL.torn, '#6e5236', '#a88a5c', 1.7)
    surgeRoots(k, e, (n, each) => rows(k, e, r, half, dur, n, 0.24, each), r)
  },
  // A wave off a deep sea: it stands up, breaks at the rim and runs out as foam.
  flood: (k, e, r, half, dur) => {
    const slow = dur * 1.15
    k.v.firewall(e.x, e.z, r, Math.min(2.7, 1.3 + r * 0.12), '#2fa4e0', slow, { a: e.a ?? 0, half, body: 1, deep: '#125a9c', crest: '#f0fdff' })
    floor(k, e, r, half, slow, DECAL.wash, '#36b4e8', '#eefcff', 1.4)
    rows(k, e, r, half, slow, [3, 5, 8], 0.4, (x, z, b, d, i) => {
      haze(k, x, z, b, 1.2 + d * 0.05, '#e6f8ff', 0.55, 4, 0.9)
      if (i % 2 === 0) thrown(k, 'drop', x, z, b, 4.5, 0.26, '#5cc8f0', '#ffffff')
    })
  },
  dune: (k, e, r, half, dur) => {
    const slow = dur * 1.2
    k.v.firewall(e.x, e.z, r, Math.min(2.8, 1.4 + r * 0.12), '#e0bc6c', slow, { a: e.a ?? 0, half, body: 1, deep: '#96692e', crest: '#fff2cc' })
    k.later(0.1, () => k.v.firewall(e.x, e.z, r * 0.75, 1.3, '#d4ab58', slow, { a: e.a ?? 0, half: half * 0.9, body: 1, deep: '#8a6430', crest: '#f6e0a8' }))
    floor(k, e, r, half, slow, DECAL.dunes, '#d8b266', '#f6e2ae', 1.5)
    rows(k, e, r, half, slow, [2, 4, 6, 8], 0.25, (x, z, b, d, i) => {
      haze(k, x, z, b, 1.9 + d * 0.08, i % 2 ? '#dcb868' : '#ecd394', 0.85, 3)
      if (i % 3 === 0) thrown(k, 'rock', x, z, b, 4, 0.15 + R() * 0.12, '#c49a56')
    })
  },
  // A gush of poison: it slops over the ground, stands in pools and smokes.
  venom: (k, e, r, half, dur) => {
    k.v.firewall(e.x, e.z, r, Math.min(1.9, 0.9 + r * 0.08), '#78cc34', dur, { a: e.a ?? 0, half, body: 1, deep: '#2a6a1c', crest: '#eaff9c' })
    floor(k, e, r, half, dur, DECAL.slime, '#7be03a', '#f0ffb8', 1.9)
    rows(k, e, r, half, dur, [3, 5, 7], 0.3, (x, z, b, _d, i) => {
      k.shed('poison', x, 0.3, z, 0.9, 2)
      haze(k, x, z, b, 1.4, i % 2 ? '#86c94a' : '#4f8f2c', 0.95, 1.5)
      if (i % 2 === 0) thrown(k, 'drop', x, z, b, 4, 0.24, '#8ee84a', '#f4ffc0')
    })
  }
}

/** Draw it. */
export const surge = (k: FxKit, e: FxEvent): void => { const r = e.r ?? 9; SURGE[surgeOf(e.by)](k, e, r, e.dur ?? 0.87, runOf(r)) }
