import { BufferGeometry, Color, Float32BufferAttribute, Uint16BufferAttribute, type ShaderMaterial } from 'three'
import type { ChestTier } from '../data/loot'
import { celSoftVC, celVC, outlineMat, sculptLine, type CelMaterial } from './cel'
import { merge } from './kit'

/**
 * ─── The treasure chest (owner, 2026-12-24) ──────────────────────────────────
 *
 * One chest for the whole game, and the mimic is that same chest: `chestParts` is the only place its shape is written, so a mimic
 * with its lid shut cannot be told from a real one (`tests/game/chestDisguise.test.ts` holds the two to it). What makes it a monster
 * (`mawParts`: fangs, eyes, gums, the tongue) lies inside the shut box and shows only when the lid lifts.
 *
 * Built after its sheet (`art-3d/sculpt/concepts/prop-chest.png`): four rows of planks between wooden corner posts, a steel frame at
 * the foot and one at the rim with corner plates, two riveted straps up the front, over the domed lid and down the back, a brass lock
 * in two halves (the gem on the lid, the keyhole on the box), a ring on either side, four square wooden feet. Hollow, with a floor.
 *
 * With the sculpted cast (#300) both are the sculpted chest instead, again the same one: `chestGeo` and the mimic's rig take it from the
 * same dresser (`rigs/index.ts` `setRigDresser`), so there is never a level with one of them drawn and the other sculpted.
 *
 * Chest space: +Z the front, y 0 the ground, metres before `CHEST_LOOK.scale`. The lid turns about `CHEST_HINGE`.
 */

type V3 = readonly [number, number, number]

export interface ChestLook { plank: string; plank2: string; frame: string; band: string; lock: string; gem: string; inner: string; glow: string; scale: number }
export const CHEST_LOOK: Record<ChestTier, ChestLook> = {
  wood: { plank: '#8d5531', plank2: '#9c6138', frame: '#54321e', band: '#77747c', lock: '#e0a93a', gem: '#b97f24', inner: '#3a2114', glow: '#ffe27a', scale: 1.25 },
  iron: { plank: '#4b6386', plank2: '#577196', frame: '#654a3a', band: '#a9b1bf', lock: '#e6b83c', gem: '#5fd8ff', inner: '#2a2530', glow: '#c8ecff', scale: 1.32 },
  gold: { plank: '#cf8a1d', plank2: '#dd9a2a', frame: '#7c3d1c', band: '#ffd58a', lock: '#fff0cc', gem: '#ff3a5a', inner: '#4a2412', glow: '#fff2a8', scale: 1.42 }
}

export const CHEST_HINGE: V3 = [0, 0.606, -0.33]

/** The planks' outside (half width, half depth), the box's rim, where the lid begins, the dome's foot and its rise. */
const HX = 0.455, DZ = 0.315, RIM = 0.600, LID = 0.606, DOME = 0.660, RISE = 0.235
const WALL = 0.048

/** One closed solid: flat faces to be seen, and the same corners with one normal each for the ink hull (which would tear at hard edges). */
export interface ChestPart {
  on: 'base' | 'lid' | 'tongue'
  /** `glow`: lit from inside, without a line. */
  glow?: boolean
  /** A part of the monster in the chest. */
  maw?: boolean
  /** Small or inside: no line round it (round a rivet the line is all thorns). */
  bare?: boolean
  solid: BufferGeometry
  hull: BufferGeometry
}

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const mean = (p: readonly V3[]): V3 => { let m: V3 = [0, 0, 0]; for (const q of p) m = add(m, q, 1 / p.length); return m }

const tint = (hex: string, k: number): Color => {
  const c = new Color(hex)
  return k <= 1 ? c.multiplyScalar(k) : c.lerp(new Color('#ffffff'), k - 1)
}

type Face = [loop: number[], colour: Color]

/** A solid from its corners and its faces (convex loops, turned outward by themselves; seen from its own middle). */
const solid = (pts: readonly V3[], faces: readonly Face[]): { solid: BufferGeometry; hull: BufferGeometry } => {
  const mid = mean(pts)
  const pos: number[] = [], nor: number[] = [], col: number[] = [], ix: number[] = [], hix: number[] = []
  const hn = pts.map((): V3 => [0, 0, 0])
  for (const [raw, c] of faces) {
    let loop = raw
    let n = cross(sub(pts[loop[1]!]!, pts[loop[0]!]!), sub(pts[loop[2]!]!, pts[loop[0]!]!))
    if (dot(n, sub(mean(loop.map(i => pts[i]!)), mid)) < 0) { loop = [...loop].reverse(); n = [-n[0], -n[1], -n[2]] }
    const u = unit(n), at = pos.length / 3
    for (const i of loop) {
      pos.push(...pts[i]!)
      nor.push(...u)
      col.push(c.r, c.g, c.b)
      hn[i] = add(hn[i]!, u)
    }
    for (let k = 1; k + 1 < loop.length; k++) {
      ix.push(at, at + k, at + k + 1)
      hix.push(loop[0]!, loop[k]!, loop[k + 1]!)
    }
  }
  const make = (p: number[], n: number[], c: number[], i: number[]): BufferGeometry => {
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(p, 3))
    g.setAttribute('normal', new Float32BufferAttribute(n, 3))
    g.setAttribute('color', new Float32BufferAttribute(c, 3))
    g.setIndex(new Uint16BufferAttribute(i, 1))
    return g
  }
  const flat = (v: readonly V3[]): number[] => v.flatMap(q => [...q])
  return { solid: make(pos, nor, col, ix), hull: make(flat(pts), flat(hn.map(unit)), pts.flatMap(() => [1, 1, 1]), hix) }
}

/** A six-sided block from its outer loop and the inner one behind it; `bevel` cuts the outer edge back, darker, as a seam or a worn edge. */
const block = (outer: readonly V3[], inner: readonly V3[], hex: string, bevel = 0, back = hex): ReturnType<typeof solid> => {
  const n = outer.length
  const ring = (at: number): Face[] => Array.from({ length: n }, (_, i): Face => [[at + i, at + (i + 1) % n, at + n + (i + 1) % n, at + n + i], tint(hex, at || !bevel ? 0.84 : 0.66)])
  const loop = (at: number): number[] => Array.from({ length: n }, (_, i) => at + i)
  if (!bevel) return solid([...outer, ...inner], [[loop(0), tint(hex, 1)], ...ring(0), [loop(n), tint(back, 0.8)]])
  const face = outer.map((p, i) => add(add(p, unit(sub(outer[(i + 1) % n]!, p)), bevel), unit(sub(outer[(i + n - 1) % n]!, p)), bevel))
  const edge = outer.map((p, i) => add(p, unit(sub(inner[i]!, p)), bevel))
  return solid([...face, ...edge, ...inner], [[loop(0), tint(hex, 1)], ...ring(0), ...ring(n), [loop(2 * n), tint(back, 0.8)]])
}

/** A box between two corners, its worn edge on the side `to` faces. */
const box = (a: V3, b: V3, to: 'x' | '-x' | 'y' | 'z' | '-z', hex: string, bevel = 0): ReturnType<typeof solid> => {
  const [x0, y0, z0] = a, [x1, y1, z1] = b
  const rect = (o: 'x' | 'y' | 'z', v: number): V3[] => o === 'x' ? [[v, y0, z0], [v, y1, z0], [v, y1, z1], [v, y0, z1]] : o === 'y' ? [[x0, v, z0], [x1, v, z0], [x1, v, z1], [x0, v, z1]] : [[x0, y0, v], [x1, y0, v], [x1, y1, v], [x0, y1, v]]
  const o = to.replace('-', '') as 'x' | 'y' | 'z'
  const [lo, hi] = o === 'x' ? [x0, x1] : o === 'y' ? [y0, y1] : [z0, z1]
  return to.startsWith('-') ? block(rect(o, lo), rect(o, hi), hex, bevel) : block(rect(o, hi), rect(o, lo), hex, bevel)
}

/** A flat shape (x, y) standing on the front, from z0 out to z1. */
const plate = (poly: ReadonlyArray<readonly [number, number]>, z0: number, z1: number, hex: string, bevel = 0): ReturnType<typeof solid> =>
  block(poly.map(([x, y]): V3 => [x, y, z1]), poly.map(([x, y]): V3 => [x, y, z0]), hex, bevel)

/** A rivet: a four-sided stud on a surface at `p`, pointing along `n`. */
const rivet = (p: V3, n: V3, r: number, hex: string): ReturnType<typeof solid> => {
  const d = unit(n), a = unit(cross(d, Math.abs(d[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0])), b = cross(d, a)
  const foot = add(p, d, -r * 0.6)
  const at = (k: number, w: number, h: number): V3 => add(add(add(foot, a, Math.cos(k) * w), b, Math.sin(k) * w), d, h)
  const q = [0, 1, 2, 3].map(i => i * Math.PI / 2)
  return block(q.map(k => at(k, r * 0.55, r * 1.5)), q.map(k => at(k, r, 0)), hex)
}

/** The dome's section: seven points from the front foot over the top to the back one, `by` further in. */
const dome = (by: number): Array<readonly [number, number]> => Array.from({ length: 7 }, (_, i) => {
  const t = Math.PI * i / 6, c = Math.cos(t), s = Math.sin(t)
  return [DOME + (RISE - by) * Math.abs(s) ** 0.8, (DZ - by) * Math.sign(c) * Math.abs(c) ** 0.8] as const
})

const STRAP = 0.262, STRAP_W = 0.040

/** Every part of the chest, wood, steel and brass; the same list for the chest and for the mimic. */
export const chestParts = (tier: ChestTier): ChestPart[] => {
  const k = CHEST_LOOK[tier]
  const out: ChestPart[] = []
  const put = (on: ChestPart['on'], ...g: Array<ReturnType<typeof solid>>): void => { for (const q of g) out.push({ on, ...q }) }
  const plain = (on: ChestPart['on'], ...g: Array<ReturnType<typeof solid>>): void => { for (const q of g) out.push({ on, bare: true, ...q }) }
  const studs = tint(k.band, 0.72).getStyle()

  // ── The box: four walls of four planks, a little fat in the middle ──
  const rows = [0.150, 0.250, 0.348, 0.446, 0.545]
  const fat = (y: number): number => 0.013 * (1 - ((y - 0.348) / 0.2) ** 2)
  for (let r = 0; r < 4; r++) {
    const y0 = rows[r]!, y1 = rows[r + 1]!, f0 = fat(y0), f1 = fat(y1)
    const [front, side] = [r % 2 ? k.plank2 : k.plank, r % 2 ? k.plank : k.plank2]
    for (const s of [1, -1]) {
      put('base', block([[-HX, y0, s * (DZ + f0)], [HX, y0, s * (DZ + f0)], [HX, y1, s * (DZ + f1)], [-HX, y1, s * (DZ + f1)]],
        [[-HX, y0, s * (DZ - WALL)], [HX, y0, s * (DZ - WALL)], [HX, y1, s * (DZ - WALL)], [-HX, y1, s * (DZ - WALL)]], front, 0.009, k.inner))
      const z = DZ - WALL
      put('base', block([[s * (HX + f0), y0, -z], [s * (HX + f0), y0, z], [s * (HX + f1), y1, z], [s * (HX + f1), y1, -z]],
        [[s * (HX - WALL), y0, -z], [s * (HX - WALL), y0, z], [s * (HX - WALL), y1, z], [s * (HX - WALL), y1, -z]], side, 0.009, k.inner))
    }
  }
  plain('base', box([-HX + 0.02, 0.110, -DZ + 0.02], [HX - 0.02, 0.163, DZ - 0.02], 'y', k.inner))
  for (const sx of [1, -1]) for (const sz of [1, -1]) {
    const cx = sx * HX, cz = sz * DZ
    const span = (a: number, b: number): [number, number] => a < b ? [a, b] : [b, a]
    const [px0, px1] = span(cx - sx * 0.036, cx + sx * 0.024), [pz0, pz1] = span(cz - sz * 0.036, cz + sz * 0.024)
    put('base', box([px0, 0.150, pz0], [px1, 0.553, pz1], sz > 0 ? 'z' : '-z', k.frame, 0.007))
    // A square foot under each corner.
    const [fx0, fx1] = span(cx - sx * 0.115, cx + sx * 0.004), [fz0, fz1] = span(cz - sz * 0.105, cz + sz * 0.004)
    put('base', box([fx0, 0, fz0], [fx1, 0.100, fz1], sz > 0 ? 'z' : '-z', k.frame, 0.007))
    // The corner plates of the three steel frames.
    const [bx0, bx1] = span(cx - sx * 0.042, cx + sx * 0.043), [bz0, bz1] = span(cz - sz * 0.042, cz + sz * 0.043)
    put('base', box([bx0, 0.077, bz0], [bx1, 0.190, bz1], sz > 0 ? 'z' : '-z', tint(k.band, 1.06).getStyle(), 0.012))
    put('base', box([bx0, 0.500, bz0], [bx1, RIM - 0.0055, bz1], sz > 0 ? 'z' : '-z', tint(k.band, 1.06).getStyle(), 0.012))
    put('lid', box([bx0, LID + 0.0055, bz0], [bx1, 0.678, bz1], sz > 0 ? 'z' : '-z', tint(k.band, 1.06).getStyle(), 0.012))
  }
  // ── The three steel frames: the foot, the rim, the lid's own ──
  const frame = (on: 'base' | 'lid', y0: number, y1: number): void => {
    for (const s of [1, -1]) {
      const [z0, z1] = s > 0 ? [DZ - 0.054, DZ + 0.030] : [-DZ - 0.030, -DZ + 0.054]
      put(on, box([-HX - 0.030, y0, z0], [HX + 0.030, y1, z1], s > 0 ? 'z' : '-z', k.band, 0.008))
      const [x0, x1] = s > 0 ? [HX - 0.054, HX + 0.030] : [-HX - 0.030, -HX + 0.054]
      put(on, box([x0, y0, -DZ + 0.054], [x1, y1, DZ - 0.054], s > 0 ? 'x' : '-x', k.band, 0.008))
    }
  }
  frame('base', 0.086, 0.157)
  frame('base', 0.537, RIM)
  frame('lid', LID, 0.667)
  // A collar inside the rim, standing up into the lid: no slit to look through between the two.
  for (const s of [1, -1]) {
    const [z0, z1] = s > 0 ? [DZ - 0.074, DZ - 0.059] : [-DZ + 0.059, -DZ + 0.074]
    plain('base', box([-HX + 0.059, 0.520, z0], [HX - 0.059, 0.648, z1], s > 0 ? 'z' : '-z', k.frame))
    const [x0, x1] = s > 0 ? [HX - 0.074, HX - 0.059] : [-HX + 0.059, -HX + 0.074]
    plain('base', box([x0, 0.520, -DZ + 0.074], [x1, 0.648, DZ - 0.074], s > 0 ? 'x' : '-x', k.frame))
  }

  // ── The lid: six long planks round a dome, a wooden arch at either end and a panel set back in it ──
  const o = dome(0), i = dome(WALL)
  const bar = (a: readonly [number, number], b: readonly [number, number], c: readonly [number, number], d: readonly [number, number], x0: number, x1: number, hex: string, bevel: number, back = hex): ReturnType<typeof solid> =>
    block([[x0, a[0], a[1]], [x1, a[0], a[1]], [x1, b[0], b[1]], [x0, b[0], b[1]]], [[x0, c[0], c[1]], [x1, c[0], c[1]], [x1, d[0], d[1]], [x0, d[0], d[1]]], hex, bevel, back)
  for (let q = 0; q < 6; q++) put('lid', bar(o[q]!, o[q + 1]!, i[q]!, i[q + 1]!, -HX, HX, q % 2 ? k.plank2 : k.plank, 0.009, k.inner))
  const ao = dome(0.034), ai = dome(0.078), panel = dome(0.050)
  for (const s of [1, -1]) {
    for (let q = 0; q < 6; q++) {
      const [x0, x1] = s > 0 ? [HX, HX + 0.012] : [-HX - 0.012, -HX]
      const loop = (x: number): V3[] => [[x, ao[q]![0], ao[q]![1]], [x, ao[q + 1]![0], ao[q + 1]![1]], [x, ai[q + 1]![0], ai[q + 1]![1]], [x, ai[q]![0], ai[q]![1]]]
      put('lid', block(loop(s > 0 ? x1 : x0), loop(s > 0 ? x0 : x1), k.frame))
    }
    const wall = (x: number): V3[] => panel.map(([y, z]): V3 => [x, y - 0.004, z])
    put('lid', block(wall(s * (HX - 0.012)), wall(s * (HX - WALL)), k.plank2, 0, k.inner))
  }

  // ── The straps: up the front, over the lid, down the back, riveted ──
  const so = dome(-0.019), si = dome(0)
  for (const s of [1, -1]) {
    const x0 = s * STRAP - STRAP_W, x1 = s * STRAP + STRAP_W
    for (const z of [1, -1]) {
      const [z0, z1] = z > 0 ? [DZ - 0.02, DZ + 0.036] : [-DZ - 0.036, -DZ + 0.02]
      put('base', box([x0, 0.152, z0], [x1, 0.539, z1], z > 0 ? 'z' : '-z', k.band, 0.007))
      for (const y of [0.225, 0.348, 0.470]) plain('base', rivet([s * STRAP, y, z * (DZ + 0.036)], [0, 0, z], 0.017, studs))
    }
    for (let q = 0; q < 6; q++) {
      put('lid', bar(so[q]!, so[q + 1]!, si[q]!, si[q + 1]!, x0, x1, k.band, 0.006))
      if (q === 2 || q === 3) continue
      const a = so[q]!, b = so[q + 1]!
      plain('lid', rivet([s * STRAP, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [0, a[1] - b[1], b[0] - a[0]], 0.017, studs))
    }
  }

  // ── The lock: a half on the lid with the gem, a half on the box with the keyhole ──
  const front = DZ + 0.056
  put('lid', plate([[-0.082, LID + 0.0055], [0.082, LID + 0.0055], [0.082, 0.705], [0.046, 0.742], [-0.046, 0.742], [-0.082, 0.705]], DZ - 0.03, front, k.lock, 0.009))
  put('base', plate([[-0.082, 0.505], [-0.034, 0.462], [0.034, 0.462], [0.082, 0.505], [0.082, RIM - 0.0055], [-0.082, RIM - 0.0055]], DZ, front, k.lock, 0.009))
  plain('base', plate([[0.023, 0.548], [0.014, 0.568], [-0.014, 0.568], [-0.023, 0.548], [-0.014, 0.528], [0.014, 0.528]], front - 0.01, front + 0.0055, '#1d1620'))
  plain('base', plate([[-0.010, 0.528], [-0.020, 0.488], [0.020, 0.488], [0.010, 0.528]], front - 0.01, front + 0.0055, '#1d1620'))
  const ring = (r: number, z: number): V3[] => Array.from({ length: 6 }, (_, q): V3 => [Math.cos(q * Math.PI / 3) * r, 0.676 + Math.sin(q * Math.PI / 3) * r, z])
  plain('lid', block(ring(0.018, front + 0.024), ring(0.034, front - 0.006), k.gem))

  // ── A ring on either side, hung from a lug ──
  const iron = tint(k.band, 0.42).getStyle()
  for (const s of [1, -1]) {
    const x = s * (HX + 0.036)
    plain('base', box([Math.min(s * HX, x + s * 0.019), 0.408, -0.026], [Math.max(s * HX, x + s * 0.019), 0.462, 0.026], s > 0 ? 'x' : '-x', iron))
    const at = (a: number, r: number, dx: number): V3 => [x + dx, 0.352 + Math.sin(a) * r, Math.cos(a) * r]
    for (let q = 0; q < 6; q++) {
      const a = (q + 0.5) * Math.PI / 3, b = (q + 1.5) * Math.PI / 3
      const loop = (dx: number): V3[] => [at(a, 0.086, dx), at(b, 0.086, dx), at(b, 0.060, dx), at(a, 0.060, dx)]
      plain('base', block(loop(s * 0.012), loop(-s * 0.012), iron))
    }
  }
  return out
}

/** Box and lid, each with its ink hull; the lid about its hinge. */
export interface ChestGeo {
  base: BufferGeometry
  baseInk: BufferGeometry
  lid: BufferGeometry
  lidInk: BufferGeometry
  /** Sculpted: lit softly, with half the line (`chestMats`). */
  soft?: boolean
}
/** What makes the chests in place of the drawn one, or null. */
export type ChestSculptor = (tier: ChestTier) => ChestGeo | null
let sculptor: ChestSculptor | null = null
/** Set with the level's dresser, never by itself (`setRigDresser`): the mimic must be the same chest. */
export const setChestSculptor = (s: ChestSculptor | null): void => { sculptor = s }

/** The chest as the level draws it now; the caller disposes of it. */
export const chestGeo = (tier: ChestTier): ChestGeo => sculptor?.(tier) ?? drawnChest(tier)
/** What a chest's body and its line are drawn with. */
export const chestMats = (g: ChestGeo): { body: CelMaterial; ink: ShaderMaterial } => g.soft ? { body: celSoftVC(), ink: sculptLine() } : { body: celVC(), ink: outlineMat() }

export const drawnChest = (tier: ChestTier): ChestGeo => {
  const parts = chestParts(tier)
  const of = (on: ChestPart['on'], k: 'solid' | 'hull'): BufferGeometry => merge(parts.filter(p => p.on === on && (k === 'solid' || !p.bare)).map(p => p[k]))
  const back = (g: BufferGeometry): BufferGeometry => g.translate(-CHEST_HINGE[0], -CHEST_HINGE[1], -CHEST_HINGE[2])
  return { base: of('base', 'solid'), baseInk: of('base', 'hull'), lid: back(of('lid', 'solid')), lidInk: back(of('lid', 'hull')) }
}

/** Bone, tongue and gums. */
const IVORY = '#f0e6cd', TONGUE = '#d9596f', GUM = '#5a1526', EYE = '#ffe04a'

/** Where the tongue is rooted (chest space): it is drawn in to nothing there while the lid is shut. */
export const TONGUE_ROOT: V3 = [0, 0.500, 0.02]
/** From this much lid (radians) the tongue begins to come out, and by this much it hangs over the rim. */
export const TONGUE_OUT = [0.10, 0.34] as const

const fang = (at: V3, tip: V3, r: number): ReturnType<typeof solid> => {
  const mid = add(at, sub(tip, at), 0.42)
  const loop = (c: V3, w: number): V3[] => [[c[0] - w, c[1], c[2]], [c[0], c[1], c[2] + w * 0.8], [c[0] + w, c[1], c[2]], [c[0], c[1], c[2] - w * 0.8]]
  const top = loop(tip, r * 0.12), m = loop(mid, r * 0.86), b = loop(at, r)
  const c = [tint(IVORY, 1), tint(IVORY, 0.9)]
  const faces: Face[] = [[[0, 1, 2, 3], c[0]!], [[8, 9, 10, 11], c[1]!]]
  for (const o of [0, 4]) for (let q = 0; q < 4; q++) faces.push([[o + q, o + (q + 1) % 4, o + 4 + (q + 1) % 4, o + 4 + q], c[q % 2]!])
  return solid([...top, ...m, ...b], faces)
}

/** The lower fangs [x, z, how far over the rim, thickness] and the lid's, hanging between them. */
const LOWER: ReadonlyArray<readonly [number, number, number, number]> = [
  [-0.345, 0.205, 0.095, 0.046], [-0.205, 0.225, 0.070, 0.039], [0.200, 0.225, 0.078, 0.041], [0.345, 0.205, 0.090, 0.046],
  [-0.368, 0.040, 0.120, 0.043], [0.368, 0.055, 0.110, 0.043], [-0.368, -0.130, 0.095, 0.038], [0.368, -0.115, 0.100, 0.038]
]
const UPPER: ReadonlyArray<readonly [number, number, number, number]> = [
  [-0.275, 0.228, 0.110, 0.042], [-0.130, 0.238, 0.080, 0.035], [0.128, 0.238, 0.084, 0.036], [0.272, 0.228, 0.105, 0.042],
  [-0.372, 0.122, 0.090, 0.036], [0.372, 0.135, 0.090, 0.036]
]

/** The monster inside: nothing of it reaches past the shut chest's planks. */
export const mawParts = (): ChestPart[] => {
  const out: ChestPart[] = []
  const put = (on: ChestPart['on'], g: ReturnType<typeof solid>, glow = false): void => { out.push({ on, maw: true, glow, bare: glow, ...g }) }
  // Gums along the inside of the walls, and a dark throat over the floor.
  put('base', box([-0.392, 0.200, -0.255], [0.392, 0.470, 0.255], 'y', GUM, 0.02))
  for (const [x, z, h, r] of LOWER) put('base', fang([x, 0.455, z], [x * 0.97, RIM + h, z * 0.97], r))
  for (const [x, z, h, r] of UPPER) put('lid', fang([x, 0.690, z], [x * 0.98, LID - h, z * 0.96], r))
  // The eyes, glaring up out of the throat (the game looks down on them), and a scowl over each.
  for (const s of [1, -1]) {
    const c: V3 = [s * 0.165, 0.592, 0.085]
    const oval = (z: number, w: number, h: number): V3[] => Array.from({ length: 8 }, (_, q): V3 => [c[0] + Math.cos(q * Math.PI / 4) * w, c[1] + Math.sin(q * Math.PI / 4) * h, z])
    put('base', block(oval(c[2] + 0.030, 0.040, 0.030), oval(c[2] - 0.020, 0.062, 0.048), EYE), true)
    put('base', block([[c[0] - 0.012, c[1] - 0.026, c[2] + 0.038], [c[0] + 0.012, c[1] - 0.026, c[2] + 0.038], [c[0] + 0.012, c[1] + 0.026, c[2] + 0.038], [c[0] - 0.012, c[1] + 0.026, c[2] + 0.038]],
      [[c[0] - 0.012, c[1] - 0.026, c[2] + 0.010], [c[0] + 0.012, c[1] - 0.026, c[2] + 0.010], [c[0] + 0.012, c[1] + 0.026, c[2] + 0.010], [c[0] - 0.012, c[1] + 0.026, c[2] + 0.010]], '#1d1620'))
    // (The inner end hangs lower: it glares.)
    const lid = (z: number): V3[] => [[c[0] - s * 0.075, c[1] + 0.012, z], [c[0] + s * 0.070, c[1] + 0.034, z], [c[0] + s * 0.062, c[1] + 0.066, z - 0.02], [c[0] - s * 0.075, c[1] + 0.056, z - 0.02]]
    put('base', block(lid(c[2] + 0.058), lid(c[2] - 0.010), GUM))
  }
  // The tongue: out of the throat, over the rim, down the front.
  const line: Array<[y: number, z: number, w: number, t: number]> = [[0.500, 0.00, 0.085, 0.022], [0.606, 0.16, 0.100, 0.022], [0.634, 0.33, 0.104, 0.021], [0.590, 0.405, 0.100, 0.019], [0.480, 0.425, 0.084, 0.017], [0.405, 0.418, 0.040, 0.012]]
  const pts: V3[] = [], faces: Face[] = [], red = [tint(TONGUE, 1.08), tint(TONGUE, 0.9), tint(TONGUE, 0.72)]
  line.forEach(([y, z, w, t], q) => {
    const a = line[Math.max(0, q - 1)]!, b = line[Math.min(line.length - 1, q + 1)]!
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ny = (b[1] - a[1]) / l * t, nz = -(b[0] - a[0]) / l * t
    // A fold down its middle: five corners round.
    pts.push([-w, y, z], [-w * 0.45, y + ny, z + nz], [0, y + ny * 0.35, z + nz * 0.35], [w * 0.45, y + ny, z + nz], [w, y, z], [0, y - ny, z - nz])
  })
  // (Its cross-section is not convex, so its faces are turned by hand: the loop runs the same way at every ring.)
  const n = 6
  for (let q = 0; q + 1 < line.length; q++) for (let e = 0; e < n; e++) faces.push([[q * n + e, (q + 1) * n + e, (q + 1) * n + (e + 1) % n, q * n + (e + 1) % n], red[e === 4 || e === 5 ? 2 : e === 1 || e === 2 ? 1 : 0]!])
  put('tongue', strip(pts, faces, n, line.length))
  return out
}

/** A closed tube of rings, wound by its order (`solid` turns faces from the middle, which a bent tube has none of). */
const strip = (pts: readonly V3[], faces: readonly Face[], n: number, rings: number): ReturnType<typeof solid> => {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], ix: number[] = [], hix: number[] = []
  const hn = pts.map((): V3 => [0, 0, 0])
  const tri = (a: number, b: number, c: number, k: Color): void => {
    const u = unit(cross(sub(pts[b]!, pts[a]!), sub(pts[c]!, pts[a]!)))
    for (const v of [a, b, c]) { ix.push(pos.length / 3); pos.push(...pts[v]!); nor.push(...u); col.push(k.r, k.g, k.b); hn[v] = add(hn[v]!, u); hix.push(v) }
  }
  for (const [[a, b, c, d], k] of faces as ReadonlyArray<[number[], Color]>) { tri(a!, b!, c!, k); tri(a!, c!, d!, k) }
  // Which way round the rings run, from the volume they would enclose.
  let volume = 0
  for (const [[a, b, c, d]] of faces as ReadonlyArray<[number[], Color]>) volume += dot(pts[a!]!, cross(pts[b!]!, pts[c!]!)) + dot(pts[a!]!, cross(pts[c!]!, pts[d!]!))
  const end = tint(TONGUE, 0.8)
  // (Fanned from the last corner, the middle of its underside: from any other the fold makes the triangles overlap.)
  for (const [at, turn] of [[0, 1], [(rings - 1) * n, -1]] as const) for (let e = 0; e + 2 < n; e++) if (turn > 0) tri(at + n - 1, at + e, at + e + 1, end); else tri(at + n - 1, at + e + 1, at + e, end)
  const make = (p: number[], q: number[], c: number[], i: number[]): BufferGeometry => {
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(p, 3))
    g.setAttribute('normal', new Float32BufferAttribute(q, 3))
    g.setAttribute('color', new Float32BufferAttribute(c, 3))
    g.setIndex(new Uint16BufferAttribute(i, 1))
    return g
  }
  return { solid: make(pos, nor, col, ix), hull: make(pts.flatMap(p => [...p]), hn.flatMap(p => [...unit(p)]), pts.flatMap(() => [1, 1, 1]), hix) }
}
