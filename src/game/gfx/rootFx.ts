import type { FxEvent } from './fxKit'
import type { FxKit } from './fxKit'
import { DECAL } from './fxDecals'

/**
 * The treants' roots (#242, #322): wood, not sparks. They break the ground open, stand up out of it as thick as an arm, and sink back.
 * Every treant has roots of its own bark.
 */
const TAU = Math.PI * 2
const R = Math.random
const BARK: Readonly<Record<string, readonly [bark: string, leaf: string]>> = {
  treant: ['#8a6540', '#6fc04a'], elderTreant: ['#6e5438', '#8fd45a'], corruptedTreant: ['#6a5560', '#a46ac0'], thornfather: ['#6a3f36', '#d8404a']
}
const barkOf = (e: FxEvent): readonly [string, string] => BARK[(e.by ?? '').split(':')[0]!] ?? BARK.treant!
const SOIL = '#4a3520'

/** Clods and leaves thrown up where the ground breaks. */
const clods = (k: FxKit, x: number, z: number, r: number, n: number, leaf: string): void => {
  const m = k.n(n)
  for (let i = 0; i < m; i++) {
    const a = (i / m) * TAU + R()
    const v = 1 + R() * 1.6
    const s = Math.sin(a)
    const c = Math.cos(a)
    const own = { x: x + s * r, y: 0.15, z: z + c * r, vx: s * v, vz: c * v, yaw: R() * 6, spinPitch: 5 + R() * 5 }
    if (i % 3 === 2) k.prop({ ...own, kind: 'leaf', size: 0.3, color: leaf, light: '#e6ffc0', dur: 0.9, vy: 3 + R() * 1.5, gravity: 6, spinYaw: 4, glow: 0.4, tin: 0.05 })
    else k.prop({ ...own, kind: 'rock', size: 0.16 + R() * 0.16, color: SOIL, dur: 0.75 + R() * 0.2, vy: 3 + R() * 2.4, gravity: 13, tin: 0.03 })
  }
}

/** They come up round the spot, bend over whoever stands there and close. `x2`, `z2`: the one they hold; a coil winds up round him. */
const grip = (k: FxKit, e: FxEvent): void => {
  const [bark, leaf] = barkOf(e)
  const r = e.r ?? 1.5
  const dur = Math.max(0.7, e.dur ?? 3)
  const held = e.x2 !== undefined
  k.v.decals.add({ kind: DECAL.cracks, x: e.x, z: e.z, r: r * 1.1, color: '#5a4028', light: '#1c120a', dur, open: 0.12, fade: 0.5 })
  const n = k.v.weak ? 5 : 7
  const off = R() * TAU
  for (let i = 0; i < n; i++) {
    const a = off + (i / n) * TAU + (R() - 0.5) * 0.35
    const size = (0.95 + R() * 0.45) * Math.min(1.5, r / 1.5)
    k.prop({
      kind: 'gripRoot', x: e.x + Math.sin(a) * r * 0.78, z: e.z + Math.cos(a) * r * 0.78, size, color: bark, light: leaf, yaw: a + Math.PI + (R() - 0.5) * 0.5,
      dur: dur + i * 0.02, delay: i * 0.025, enter: 'grow', exit: 'sink', tin: 0.2, tout: 0.4, swing: [0.05, 0.9 + R() * 0.5]
    })
  }
  if (held) k.prop({ kind: 'coilRoot', x: e.x2!, z: e.z2 ?? e.z, size: 1.05, color: bark, light: leaf, yaw: R() * 6, dur, delay: 0.1, enter: 'grow', exit: 'sink', tin: 0.3, tout: 0.35 })
  clods(k, e.x, e.z, r * 0.75, 12, leaf)
}

/** One root ploughs along its lane: hump after hump breaks out of the furrow, and its tip strikes at the end. */
const lane = (k: FxKit, e: FxEvent): void => {
  const [bark, leaf] = barkOf(e)
  const a = e.a ?? 0
  const r = e.r ?? 10
  const s = Math.sin(a)
  const c = Math.cos(a)
  const n = k.v.weak ? 4 : 6
  const step = (r - 2) / n
  const stay = (e.dur ?? 0.5) + 0.35
  k.v.decals.add({ kind: DECAL.rift, x: e.x + s * (r / 2 + 0.4), z: e.z + c * (r / 2 + 0.4), r: r / 2, a, color: '#7a5a36', light: '#1c120a', dur: stay + 0.7, open: n * 0.03, fade: 0.6 })
  for (let i = 0; i < n; i++) {
    const d = 1 + (i + 0.5) * step
    const x = e.x + s * d
    const z = e.z + c * d
    k.prop({ kind: 'humpRoot', x, z, size: step * 0.92 * (1 - i * 0.03), color: bark, light: leaf, yaw: a + (R() - 0.5) * 0.24, dur: stay, delay: i * 0.03, enter: 'grow', exit: 'sink', tin: 0.12, tout: 0.3, tall: 0.85 + R() * 0.4 })
    if (i % 2 === 0) k.later(i * 0.03, () => clods(k, x, z, 0.3, 3, leaf))
  }
  const d = r - 0.9
  k.prop({ kind: 'lashRoot', x: e.x + s * d, z: e.z + c * d, size: 1.25, color: bark, light: leaf, yaw: a, dur: stay, delay: n * 0.03, enter: 'grow', exit: 'sink', tin: 0.12, tout: 0.3 })
  k.later(n * 0.03, () => clods(k, e.x + s * d, e.z + c * d, 0.4, 4, leaf))
}

/** It gathers itself: the ground cracks at its feet, small roots feel their way out toward where they will go. */
const tell = (k: FxKit, e: FxEvent): void => {
  const [bark, leaf] = barkOf(e)
  const dur = e.dur ?? 1.2
  k.v.decals.add({ kind: DECAL.cracks, x: e.x, z: e.z, r: 2, color: '#5a4028', light: '#1c120a', dur: dur + 0.3, open: dur * 0.8, fade: 0.3 })
  for (let i = 0; i < 5; i++) {
    const a = (e.a ?? 0) + (i - 2) * 0.42
    k.prop({ kind: 'lashRoot', x: e.x + Math.sin(a) * 1.3, z: e.z + Math.cos(a) * 1.3, size: 0.6, color: bark, light: leaf, yaw: a, dur: dur - 0.1, delay: 0.1 + i * 0.06, enter: 'grow', exit: 'sink', tin: dur * 0.6, tout: 0.15, swing: [0.12, 2.2] })
  }
}

/** A thicket shoots up out of the marked ground: tall ones in the middle, lower ones leaning out to its rim. */
const thicket = (k: FxKit, e: FxEvent): void => {
  const [bark, leaf] = barkOf(e)
  const r = e.r ?? 2.2
  k.v.decals.add({ kind: DECAL.cracks, x: e.x, z: e.z, r, color: '#5a4028', light: '#1c120a', dur: 1.7, open: 0.1, fade: 0.6 })
  k.v.ring(e.x, e.z, r * 0.3, r, leaf, 0.34)
  const n = k.v.weak ? 5 : 8
  for (let i = 0; i < n + 3; i++) {
    const inner = i >= n
    const a = (i / (inner ? 3 : n)) * TAU + (R() - 0.5) * 0.4
    const d = r * (inner ? 0.16 : 0.62)
    k.prop({
      kind: 'gripRoot', x: e.x + Math.sin(a) * d, z: e.z + Math.cos(a) * d, size: (inner ? 1.35 : 0.95) + R() * 0.3, color: bark, light: leaf, yaw: a + (R() - 0.5) * 0.7,
      dur: 0.95 + R() * 0.2, delay: inner ? 0 : 0.03 + R() * 0.05, enter: 'grow', exit: 'sink', tin: 0.12, tout: 0.32, tall: inner ? 1.25 : 1
    })
  }
  clods(k, e.x, e.z, r * 0.4, 14, leaf)
}

/** Its fists come down: the ground bursts in a ring, and roots stab outward from under it as far as the blow reaches. */
const slam = (k: FxKit, e: FxEvent): void => {
  const [bark, leaf] = barkOf(e)
  const r = e.r ?? 4
  k.v.decals.add({ kind: DECAL.cracks, x: e.x, z: e.z, r, color: '#5a4028', light: '#1c120a', dur: 1.8, open: 0.14, fade: 0.7 })
  k.v.ring(e.x, e.z, r * 0.25, r, leaf, 0.36)
  const rows = k.v.weak ? 1 : 2
  for (let j = 0; j < rows; j++) {
    const n = j ? 6 : 9
    for (let i = 0; i < n; i++) {
      const a = ((i + j * 0.5) / n) * TAU + (R() - 0.5) * 0.3
      const d = r * (j ? 0.4 : 0.7)
      k.prop({ kind: 'lashRoot', x: e.x + Math.sin(a) * d, z: e.z + Math.cos(a) * d, size: (j ? 0.85 : 1.1) * r / 4 + R() * 0.2, color: bark, light: leaf, yaw: a + (R() - 0.5) * 0.3, dur: 1 + R() * 0.2, delay: j ? 0 : 0.07, enter: 'grow', exit: 'sink', tin: 0.12, tout: 0.32 })
    }
  }
  clods(k, e.x, e.z, r * 0.45, 18, leaf)
}
/** Its charged blow: roots break out row after row, taller the further they get, bent over the way they run. */
export const surgeRoots = (k: FxKit, e: FxEvent, rows: (n: readonly number[], each: (x: number, z: number, b: number, d: number, i: number) => void) => void, r: number): void => {
  const [bark, leaf] = barkOf(e)
  rows([2, 4, 5, 7], (x, z, b, d, i) => {
    k.prop({ kind: i % 3 === 1 ? 'gripRoot' : 'lashRoot', x, z, size: (0.8 + (d / r) * 0.6) * (0.9 + R() * 0.25), color: bark, light: leaf, yaw: b + (R() - 0.5) * 0.5, dur: 1.1 + R() * 0.3, enter: 'grow', exit: 'sink', tin: 0.11, tout: 0.35 })
    if (i % 2 === 0) clods(k, x, z, 0.3, 3, leaf)
  })
}

/** Whose roots (a treant's other blows are its own, too). */
export const rootsOf = (e: FxEvent): ((k: FxKit, e: FxEvent) => void) | undefined => ROOTS[e.id] ?? (e.id === 'slam' && BARK[(e.by ?? '').split(':')[0]!] ? slam : undefined)

const ROOTS: Readonly<Record<string, (k: FxKit, e: FxEvent) => void>> = { rootGrip: grip, rootLane: lane, rootTell: tell, 'burst:roots': thicket }
