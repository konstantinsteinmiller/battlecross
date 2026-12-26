import { Group, Mesh, type BufferGeometry, type Scene } from 'three'
import { CELL } from '../sim/grid'
import { EXIT_GATE_W, exitGateHasLane, type ExitGatePlan, type ExitGateStyle } from '../sim/exitGate'
import type { Sim } from '../sim/world'
import { celVC, glowVC, outlineMat } from './cel'
import { sculptProp } from './sculpt/propDraw'
import type { Stamp } from './sculpt/townParts'
import { ease } from './descentProps'
import { groundAt } from './ground'
import { gradY, lineOf, merge, paint, rbox, rcone, rcyl, rock, sph, tone, torus, xform } from './kit'
import type { Theme } from './terrain'
import type { Vfx } from './vfx'

/**
 * ─── The gate of the way out (`sim/exitGate.ts`) ─────────────────────────────────────────────────────────────────
 *
 * What stands at the mouth of the way into the north rim of a boss's room, by the place: two big trees with the path between
 * them (plains, woods, farms; their crowns stand outward, so the lane behind them shows from the camera), a timbered adit between two banks of rock with a lantern (caves, mines), a stone arch on two
 * wide plinths (temple, citadel, fortress), two standing stones leaning together (ash, snow, peak, rift).
 *
 * Where the way goes on as a lane (`sim/exitGate.ts` `lane`), a low gate of two leaves bars it at the way's end until the place
 * is won, then swings open (`exitGateEndGeo`): pales of wood behind the trees, the adit and the standing stones, iron bars under
 * the stone arch. Where the lane cannot run on (`mouth`: the peak), it ends one row on in the dark mouth of a tunnel through the
 * rock (`exitGateMouthGeo`).
 *
 * Its two sides stand on the rim cells left and right of the way's first row, which the scenery leaves to it (`exitGatePost`),
 * and cover them from above: what the hero cannot walk through there is something he sees (`tests/game/exitGate.test.ts`).
 *
 * One mesh and its outline (and one for what glows), built once. Once the place is won, pale motes rise in the mouth: the way out
 * is open. Nothing here lies in a plane with anything else: every foot is sunk a hand into the ground and the parts run through
 * each other at angles.
 */

type V3 = [number, number, number]
const P = (g: BufferGeometry, hex: string, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 | number = 1): BufferGeometry => xform(paint(g, hex), p, r, s)

/** Half the way's width (m), and where a side stands: the middle of the rim cell beside the way's first row. */
const HALF = (EXIT_GATE_W * CELL) / 2
const POST_X = HALF + CELL / 2
const POST_Z = -CELL / 2
/** Feet go this far into the ground. */
const SINK = 0.08

export interface GateGeo { lit: BufferGeometry[]; glow: BufferGeometry[] }

const trees = (leaf: string, leaf2: string): GateGeo => {
  const lit: BufferGeometry[] = []
  for (const s of [-1, 1] as const) {
    const x = s * POST_X
    // Twice a tree of the edge: a thick trunk, roots, and a crown that stands OUTWARD of it. Nothing of it hangs over the path:
    // from the camera the gap between the two is open sky and the lane behind it (owner, 2026-12-12: with the crowns meeting
    // over the path the way out was a wall of leaves).
    lit.push(P(rcyl(0.38, 3.0, 0.08, 10, 2), '#6a4a30', [x - s * 0.12, 1.5 - SINK, POST_Z], [0, 0, -s * 0.05]))
    for (let q = 0; q < 3; q++) {
      const a = q * 2.1 + (s > 0 ? 0.4 : 1.3)
      lit.push(P(rcone(0.2, 0.06, 0.7, 0.03, 6), '#5c3f28', [x - s * 0.12 + Math.cos(a) * 0.4, 0.2, POST_Z + Math.sin(a) * 0.4], [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9]))
    }
    lit.push(P(sph(1.55, 12, 8), leaf, [x + s * 0.3, 3.85, POST_Z]))
    lit.push(P(sph(1.15, 10, 7), leaf2, [x + s * 1.3, 4.4, POST_Z + 0.25]))
    lit.push(P(sph(0.95, 10, 7), leaf2, [x + s * 0.25, 4.75, POST_Z - 0.5]))
    lit.push(P(sph(0.8, 9, 6), leaf, [x + s * 0.4, 2.95, POST_Z + 0.8]))
  }
  return { lit, glow: [] }
}

/** The field gate at the end of such a way: where its two leaves hang (m from the middle), how long a leaf is, how high, how far
 *  it swings open (rad, away from the hero) and how long that takes (s). */
export const LEAF_HINGE = HALF - 0.1
export const LEAF_LEN = LEAF_HINGE - 0.06
export const LEAF_H = 1.12
export const LEAF_OPEN_RAD = 1.75
export const LEAF_OPEN_S = 0.9
/** A tunnel's mouth: how wide and how high the dark between its jambs is, and how far behind its front line it lies (m). */
export const MOUTH_W = 2.7
export const MOUTH_H = 2.35
export const MOUTH_BACK = 0.3

/**
 * The end gate's parts, about the middle of the way's end line, standing on y = 0: the two hinge posts (they stand still), and
 * one leaf (`side` −1 the left) about its own hinge, reaching toward the middle: two rails, five pales on the hero's side of them,
 * a brace behind. Wood, or iron bars under a stone arch. No two faces in a plane: the pales stand proud of the rails, the brace
 * behind them.
 */
export const exitGateEndGeo = (style: ExitGateStyle = 'trees'): { posts: BufferGeometry[]; leaf: (side: -1 | 1) => BufferGeometry[] } => {
  const iron = style === 'arch'
  const wood = iron ? '#55505e' : style === 'timber' ? '#7a5634' : '#8a6238'
  const dark = iron ? '#3a3440' : '#5c3f26'
  const hinges = sculptProp(...([-1, 1] as const).map((s): [string, Stamp] => ['gateHinge', { x: s * (LEAF_HINGE + 0.12), a: dark }]))
  if (hinges) {
    return { posts: hinges.lit, leaf: side => sculptProp([iron ? 'gateBars' : 'gateLeaf', { s: [-side, 1, 1], a: wood, b: dark }])!.lit }
  }
  const posts: BufferGeometry[] = []
  for (const s of [-1, 1] as const) {
    posts.push(P(rcyl(0.11, 1.6, 0.03, 8, 1), dark, [s * (LEAF_HINGE + 0.12), 0.8 - SINK, 0]))
    posts.push(P(sph(0.13, 7, 5), dark, [s * (LEAF_HINGE + 0.12), 1.56, 0]))
  }
  const leaf = (side: -1 | 1): BufferGeometry[] => {
    const d = -side
    const out: BufferGeometry[] = []
    out.push(P(rbox(LEAF_LEN, 0.09, 0.07, 0.3, 6, 3), dark, [d * LEAF_LEN / 2, 0.38, 0]))
    out.push(P(rbox(LEAF_LEN, 0.09, 0.07, 0.3, 6, 3), dark, [d * LEAF_LEN / 2, 0.86, 0]))
    for (let q = 0; q < 5; q++) {
      const h = LEAF_H - 0.12 - (q % 2) * 0.08 - (q === 4 ? 0.05 : 0)
      // Bars are thin and all of a height; pales are boards.
      out.push(P(rbox(iron ? 0.07 : 0.17, iron ? LEAF_H - 0.1 : h, 0.05, 0.3, 4, 4), tone(wood, q % 2 ? 0.94 : 1.06), [d * (0.13 + q * (LEAF_LEN - 0.26) / 4), 0.12 + (iron ? LEAF_H - 0.1 : h) / 2, 0.045]))
    }
    out.push(P(rbox(LEAF_LEN * 1.02, 0.07, 0.04, 0.3, 6, 3), dark, [d * LEAF_LEN / 2, 0.62, -0.032], [0, 0, d * 0.36]))
    return out
  }
  return { posts, leaf }
}

/**
 * The mouth of a tunnel through the rock, about the middle of its front line (the far side of the two bare cells behind the way's
 * end; it faces +Z, the hero), standing on y = 0: the dark of the tunnel (a block of near-black set back between the jambs, its
 * top inside the lintel), two jambs of rock on the cells either side, a lintel rock across, a hump of rock behind. From the
 * camera (south, high) what shows of the dark is its front between the rocks: a hole into the mountain. Nothing in a plane with
 * anything: the dark's flat faces meet only rocks' round ones.
 */
export const exitGateMouthGeo = (theme: Pick<Theme, 'rim'>, seed: number): GateGeo => {
  const stone = tone(theme.rim, 1.35)
  const stone2 = tone(theme.rim, 1.05)
  const sculpt = sculptProp(['caveHole', { a: stone, b: stone2, c: tone(theme.rim, 0.3) }])
  if (sculpt) return sculpt
  const lit: BufferGeometry[] = []
  // (The first part, the dark: a little of the day falls in at its foot, none higher up.)
  lit.push(xform(gradY(rbox(MOUTH_W + 0.5, MOUTH_H, 1.1, 0.06, 6, 4), tone(theme.rim, 0.5), tone(theme.rim, 0.1)), [0, MOUTH_H / 2 - SINK, -MOUTH_BACK - 0.55]))
  // Two stones on its sill, so its foot is not a ruled line.
  lit.push(P(rock(0.24, seed + 59), stone2, [-0.92, 0.1, -0.24], [0, 0.7, 0], [1.25, 0.75, 0.9]))
  lit.push(P(rock(0.2, seed + 61), stone, [0.78, 0.08, -0.26], [0, 2.1, 0], [1.3, 0.7, 0.85]))
  for (const s of [-1, 1] as const) {
    lit.push(P(rock(1.0, seed + (s > 0 ? 31 : 37), 9, 7), stone, [s * (MOUTH_W / 2 + 0.62), 1.25, -0.72], [0, s * 0.4, s * 0.06], [0.82, 1.75, 0.95]))
    lit.push(P(rock(0.55, seed + (s > 0 ? 41 : 43)), stone2, [s * (MOUTH_W / 2 + 0.75), 0.3, -0.05], [0, s, 0], [1.0, 0.9, 0.7]))
  }
  lit.push(P(rock(1.0, seed + 47, 10, 7), stone2, [0.1, MOUTH_H + 0.42, -0.95], [0, 0.06, 0.03], [MOUTH_W / 2 + 1.0, 0.78, 0.82]))
  lit.push(P(rock(1.0, seed + 53, 10, 7), stone, [-0.15, 1.5, -1.95], [0, 0.1, 0], [MOUTH_W / 2 + 1.25, 2.3, 1.15]))
  return { lit, glow: [] }
}

const timber = (stone: string, stone2: string, seed: number): GateGeo => {
  const lit: BufferGeometry[] = []
  const wood = '#7a5634'
  const dark = '#5c3f26'
  const px = HALF + 0.2
  for (const s of [-1, 1] as const) {
    // The bank the frame is set into: rock over the whole of the side's cell.
    lit.push(P(rock(1.0, seed + (s > 0 ? 3 : 11), 9, 7), stone, [s * (POST_X + 0.12), 0.75, POST_Z], [0, s * 0.5, 0], [1.2, 1.5, 1.25]))
    lit.push(P(rock(0.55, seed + (s > 0 ? 5 : 17)), stone2, [s * (POST_X + 0.3), 0.3, POST_Z + 0.85], [0, s, 0], [1.1, 0.9, 0.8]))
    lit.push(P(rbox(0.36, 3.0, 0.36, 0.2, 8, 6), wood, [s * px, 1.5 - SINK, POST_Z + 0.35], [0, s * 0.1, 0]))
    // A brace from the post up to the beam.
    lit.push(P(rbox(0.2, 1.3, 0.2, 0.2, 8, 4), dark, [s * (px - 0.5), 2.35, POST_Z + 0.38], [0, 0, s * 0.8]))
  }
  lit.push(P(rbox(px * 2 + 0.9, 0.38, 0.42, 0.2, 8, 6), wood, [0, 3.0, POST_Z + 0.35], [0, 0, 0.02]))
  // The lantern on its hook under the beam.
  lit.push(P(rcyl(0.025, 0.42, 0.01, 5, 1), '#3a3440', [0, 2.6, POST_Z + 0.6]))
  lit.push(P(rbox(0.24, 0.3, 0.24, 0.25, 8, 4), '#3a3440', [0, 2.28, POST_Z + 0.6]))
  return { lit, glow: [P(sph(0.13, 8, 6), '#ffd27a', [0, 2.28, POST_Z + 0.6])] }
}

const arch = (stone: string, stone2: string): GateGeo => {
  const lit: BufferGeometry[] = []
  const px = POST_X - 0.2
  for (const s of [-1, 1] as const) {
    // A plinth as wide as the side's cell, the pier on its inner half, a cap.
    lit.push(P(rbox(CELL + 0.2, 0.5, CELL + 0.2, 0.14, 12, 6), stone2, [s * POST_X, 0.25 - SINK, POST_Z]))
    lit.push(P(rbox(0.8, 2.5, 0.8, 0.15, 8, 6), stone, [s * px, 1.66, POST_Z]))
    lit.push(P(rbox(1.02, 0.26, 1.02, 0.2, 8, 4), stone2, [s * px, 3.02, POST_Z]))
  }
  // The ring: a half torus standing on the caps, a keystone at its crown.
  lit.push(P(torus(px, 0.34, 7, 16, Math.PI), stone, [0, 3.1, POST_Z]))
  lit.push(P(rbox(0.5, 0.62, 0.86, 0.2, 8, 4), stone2, [0, 3.1 + px, POST_Z]))
  return { lit, glow: [] }
}

const stones = (stone: string, stone2: string, seed: number): GateGeo => {
  const lit: BufferGeometry[] = []
  for (const s of [-1, 1] as const) {
    const x = s * POST_X
    lit.push(P(rock(1.0, seed + (s > 0 ? 3 : 11), 9, 7), stone, [x + s * 0.12, 1.9, POST_Z], [0, s * 0.6, -s * 0.08], [0.98, 2.4, 1.1]))
    lit.push(P(rock(0.6, seed + (s > 0 ? 5 : 17)), stone2, [x + s * 0.45, 0.3, POST_Z + 0.7], [0, s, 0], [1.1, 0.9, 1]))
    lit.push(P(rock(0.5, seed + (s > 0 ? 7 : 23)), stone2, [x + s * 0.4, 0.25, POST_Z - 0.7]))
  }
  return { lit, glow: [] }
}

/** The same out of its sculpts: each side the right one's, the left mirrored. */
const sculptedGate = (style: ExitGateStyle, theme: Pick<Theme, 'ground'>, a: string, b: string): GateGeo | null => {
  const sides = (id: string, x: number, o: Stamp): Array<[string, Stamp]> => ([-1, 1] as const).map(s => [id, { x: s * x, z: POST_Z, s: [s, 1, 1], ...o }])
  if (style === 'trees') return sculptProp(...sides('gateTree', POST_X, { a: tone(theme.ground[0], 0.86), b: tone(theme.ground[0], 1.12) }))
  if (style === 'timber') return sculptProp(...sides('gateBank', POST_X, { a, b }), ['gateFrame', { z: POST_Z + 0.35 }], ['gateLamp', { y: 2.28, z: POST_Z + 0.6 }])
  if (style === 'arch') return sculptProp(...sides('gatePier', POST_X - 0.2, { a, b }), ['gateRing', { y: 3.1, z: POST_Z, a, b }])
  return sculptProp(...sides('gateMonolith', POST_X, { a, b }))
}

/** The gate's geometry about its mouth's middle (the way runs toward −Z), standing on y = 0. */
export const exitGateGeo = (style: ExitGateStyle, theme: Pick<Theme, 'ground' | 'rim'>, seed: number): GateGeo => {
  const stone = tone(theme.rim, 1.35)
  const stone2 = tone(theme.rim, 1.05)
  const sculpt = sculptedGate(style, theme, stone, stone2)
  if (sculpt) return sculpt
  if (style === 'trees') return trees(tone(theme.ground[0], 0.86), tone(theme.ground[0], 1.12))
  if (style === 'timber') return timber(stone, stone2, seed)
  if (style === 'arch') return arch(stone, stone2)
  return stones(stone, stone2, seed)
}

export class ExitGateProp {
  private root = new Group()
  private geos: BufferGeometry[] = []
  private t = 0
  private open = false
  private x = 0
  private z = 0
  /** The gate at the way's end (where it goes on as a lane): its two leaves on their hinges, and how far open they are (0…1). */
  private leaves: Array<{ g: Group; side: -1 | 1 }> = []
  private swing = 0

  constructor(private sim: Sim, private vfx: Vfx, private theme: Theme, private low: boolean) {}

  build(scene: Scene, plan: ExitGatePlan, seed: number): void {
    const g = exitGateGeo(plan.style, this.theme, seed)
    const lit = merge(g.lit)
    this.geos.push(lit)
    const line = new Mesh(lineOf(lit), outlineMat())
    line.renderOrder = -1
    this.root.add(new Mesh(lit, celVC()), line)
    if (g.glow.length) {
      const glow = merge(g.glow)
      this.geos.push(glow)
      this.root.add(new Mesh(glow, glowVC()))
    }
    this.x = plan.x
    this.z = plan.z
    this.root.position.set(plan.x, groundAt(plan.x, plan.z - 0.75), plan.z)
    scene.add(this.root)
    if (exitGateHasLane(plan)) this.buildEnd(plan, seed)
  }

  /** The field gate across the way's end: shut until the place is won. */
  private buildEnd(plan: ExitGatePlan, seed: number): void {
    const end = new Group()
    const ez = plan.z - (plan.row - plan.top) * CELL
    end.position.set(plan.x, groundAt(plan.x, ez), ez)
    const eg = exitGateEndGeo(plan.style)
    const add = (into: Group, parts: BufferGeometry[]): void => {
      const geo = merge(parts)
      this.geos.push(geo)
      const line = new Mesh(lineOf(geo), outlineMat())
      line.renderOrder = -1
      into.add(new Mesh(geo, celVC()), line)
    }
    add(end, eg.posts)
    for (const side of [-1, 1] as const) {
      const g = new Group()
      g.position.set(side * LEAF_HINGE, 0, 0)
      add(g, eg.leaf(side))
      end.add(g)
      this.leaves.push({ g, side })
    }
    // (In the gate's own frame: the root stands at the mouth.)
    end.position.sub(this.root.position)
    this.root.add(end)
    if (!plan.mouth) return
    // A row on, the tunnel into the rock.
    const mz = ez - CELL
    const mg = exitGateMouthGeo(this.theme, seed)
    const hole = new Group()
    hole.position.set(plan.x, groundAt(plan.x, mz - 0.4), mz).sub(this.root.position)
    add(hole, mg.lit)
    this.root.add(hole)
  }

  update(dt: number): void {
    const won = this.sim.ended === 'victory' && !this.sim.leaving
    if (!won) return
    if (!this.open) {
      this.open = true
      this.vfx.ring(this.x, this.z - 0.6, 0.3, 2.6, '#fff2a8', 0.8)
    }
    // The field gate swings open, away from him.
    if (this.swing < 1) {
      this.swing = Math.min(1, this.swing + dt / LEAF_OPEN_S)
      for (const l of this.leaves) l.g.rotation.y = -l.side * LEAF_OPEN_RAD * ease(this.swing)
    }
    // Pale motes rising in the mouth: the way out is open.
    this.t -= dt
    if (this.t > 0) return
    this.t = this.low ? 0.5 : 0.22
    this.vfx.particles.emit({
      x: this.x + (Math.random() - 0.5) * (EXIT_GATE_W * CELL - 0.4), y: 0.15, z: this.z - 0.3 - Math.random() * 1.2,
      vx: 0, vy: 0.9 + Math.random() * 0.6, vz: -0.2, color: '#fff2a8', size: 0.12, sizeEnd: 0.02, life: 1.4 + Math.random() * 0.6, gravity: -0.2, drag: 0.4
    })
  }

  dispose(): void {
    this.root.removeFromParent()
    for (const g of this.geos) g.dispose()
    this.geos.length = 0
  }
}
