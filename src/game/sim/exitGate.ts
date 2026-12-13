import type { ThemeId } from '../data/zones'
import { CELL } from './grid'
import { K_BLOCK, K_GROUND } from './zoneFeatures'
import type { Sim } from './world'

/**
 * ─── The way out through a gate (owner, 2026-12-12) ──────────────────────────────────────────────────────────────
 *
 * Every fighting place has a gate in the north rim of its boss's room, so a hero who has won walks out of the level as he would
 * walk out of a town, without looking for a button: a way two cells wide runs from the room's top edge a few steps into the rim,
 * and the gate stands at its mouth. What the gate is depends on the place (`EXIT_GATE_STYLE`): two big trees with the path between
 * them on the plains, in the woods and on the farms; a timbered adit in the caves and the mines; a stone arch in the temple, the
 * citadel and the fortress; two standing stones leaning together on the ash, the snow, the peak and in the rift.
 *
 * The way never reaches the map's own edge (the rim stays solid all round, as everything that walks or searches the grid expects),
 * and its sides and its end are the rim's own trees and rock: nothing there is an unseen wall. Before the place is won it is a
 * nook a few steps deep. Once it is won, walking into it leaves (`stepExitGate`, the scene decides: at once, or after a question
 * on the first level while the teachers are still caged or their lesson not taken). The Leave button and the way out's light
 * (`exitLight.ts`) stay as they were.
 *
 * The plan is the generator's (`planExitGate`, last of all: it only cuts plain rock nothing else uses); the state is one flag.
 */

export type ExitGateStyle = 'trees' | 'timber' | 'arch' | 'stones'

export const EXIT_GATE_STYLE: Readonly<Record<ThemeId, ExitGateStyle>> = {
  plains: 'trees', forest: 'trees', farm: 'trees', town: 'trees',
  cave: 'timber', mine: 'timber',
  temple: 'arch', void: 'arch', fortress: 'arch', ruin: 'arch', arena: 'arch',
  ash: 'stones', snow: 'stones', peak: 'stones', rift: 'stones'
}

/** The way is this many cells wide and up to this many deep (one where the rim above the room is only two rows thick). */
export const EXIT_GATE_W = 2
export const EXIT_GATE_ROWS = 2
/** Columns tried either side of the room's middle. */
const REACH = 7
/** Nothing of the plan's stands this near the mouth (m): a chest, a fire, a cage. */
export const EXIT_GATE_KEEP = 3
/** The hero this far into the way (m, from the mouth) has walked out; back this far in front of it, it may act again. */
export const EXIT_GATE_IN = 0.6
export const EXIT_GATE_REARM = 1.2

export interface ExitGatePlan {
  /** The mouth's middle: on the room's top edge, between the two columns (m). */
  x: number
  z: number
  /** The way's first column, and its rows (cells): rows `top` … `row` − 1 of columns `col`, `col` + 1 (`top` is never the map's
   *  edge row). The gate's two sides stand on the rim's cells left and right of its first row (`exitGatePost`). */
  col: number
  row: number
  top: number
  style: ExitGateStyle
  /** The rim behind the way's end is plain rock out to the map's edge, and for two columns either side: the way goes on, to the
   *  eye, as a lane out of the picture (`exitGateLane`). Unset where something else of the place lies behind it. */
  lane?: boolean
  /** No lane (more of the place lies behind the rock there: the peak's summit, ringed by its own path), but three rows of plain
   *  rock: the way goes on one row and into the dark mouth of a tunnel through the rock (`exitGateMouth`). */
  mouth?: boolean
}

export interface ExitGateState { x: number; z: number; armed: boolean; /** The place's win has been seen (it arms only a hero who stood outside the way then). */ won?: boolean }

export interface ExitGateCtx {
  w: number
  h: number
  solid: Uint8Array
  kind: Uint8Array
  sealed: Uint8Array
  trail: Uint8Array
  cave?: Uint8Array
  masonry?: Uint8Array
}

/** Is the cell one of the two the gate's sides stand on (rim rock left and right of the way's first row)? The scenery leaves
 *  them to the gate (`gfx/terrain.ts`), whose sides cover them (`tests/game/exitGate.test.ts`). */
export const exitGatePost = (g: Pick<ExitGatePlan, 'col' | 'row'>, i: number, j: number): boolean =>
  j === g.row - 1 && (i === g.col - 1 || i === g.col + EXIT_GATE_W)

/**
 * The way goes on, to the eye, past its end: a lane through the border's trees, rocks and walls out of the picture, kept clear of
 * scenery (`gfx/terrain.ts`), and barred at the way's end by a gate that swings open when the place is won
 * (`gfx/exitGateProp.ts`). The owner on the first level (2026-12-12): "the exit gate is not present, but blocked by the level
 * border bushes; clear that area so it looks like a real passage out of the level"; and on every other place the same day: "so the
 * exits look like real pathways out of the level and not dead-ends with a gate opening". So it is for every kind of gate, wherever
 * nothing but plain rim lies behind the way (`ExitGatePlan.lane`). Where more of the place lies behind it (the peak: its summit is
 * ringed by its own path), the lane is one row long and ends in the dark mouth of a tunnel through the rock
 * (`ExitGatePlan.mouth`). The map's rim is as solid as ever: he has left long before he reaches it (`EXIT_GATE_IN`).
 */
export const exitGateHasLane = (g: Pick<ExitGatePlan, 'lane' | 'mouth'>): boolean => !!g.lane || !!g.mouth

type Lane = Pick<ExitGatePlan, 'col' | 'top' | 'lane' | 'mouth'>
const inWay = (g: Lane, i: number): boolean => i >= g.col && i < g.col + EXIT_GATE_W

/** Is the cell on that lane? The way's own columns from the row behind its end out past the map, and, from one row further out
 *  (those beside the end keep their scenery: the hero can touch them), the column either side. Before a tunnel's mouth: only the
 *  two cells behind the way's end. */
export const exitGateLane = (g: Lane, i: number, j: number): boolean =>
  g.lane ? (j < g.top && inWay(g, i)) || (j < g.top - 1 && i >= g.col - 1 && i <= g.col + EXIT_GATE_W)
    : !!g.mouth && j === g.top - 1 && inWay(g, i)

/** Is the cell one the tunnel's mouth stands on? The row behind that short lane, the way's columns and one either side (its
 *  jambs): the scenery leaves them to it (`gfx/exitGateProp.ts` `exitGateMouthGeo`). */
export const exitGateMouth = (g: Lane, i: number, j: number): boolean =>
  !!g.mouth && !g.lane && j === g.top - 2 && i >= g.col - 1 && i <= g.col + EXIT_GATE_W

/** Is the cell one of the two behind the way's end on such a lane? Rock with no scenery on it: the shut gate bars it. */
export const exitGateEnd = (g: Lane, i: number, j: number): boolean =>
  exitGateHasLane(g) && j === g.top - 1 && inWay(g, i)

/**
 * Cut the way: from the top edge of the boss's room (`room`, cells) `EXIT_GATE_ROWS` rows up into the rim, where the rock there,
 * beside it and behind it is plain and touches nothing else. The columns nearest the room's middle that allow it are taken. Null
 * (and nothing changed) where none does.
 */
export const planExitGate = (c: ExitGateCtx, room: { i: number; j: number; r: number }, avoid: ReadonlyArray<{ x: number; z: number }>, style: ExitGateStyle): ExitGatePlan | null => {
  const { w, solid, kind, sealed } = c
  const inb = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < w && j < c.h
  const open = (i: number, j: number): boolean => { const k = j * w + i; return inb(i, j) && !solid[k] && kind[k] === K_GROUND && !sealed[k] }
  // (Rock of any ground: the rift's rim is void under its stone. Never a level prop's cell, a sealed pocket or a cave's wall.)
  const rock = (i: number, j: number): boolean => { const k = j * w + i; return inb(i, j) && !!solid[k] && kind[k] !== K_BLOCK && !sealed[k] && !c.cave?.[k] }
  const mid = Math.round(room.i)
  for (let n = 0; n <= REACH * 2; n++) {
    const col = mid - 1 + (n % 2 ? (n + 1) / 2 : -n / 2)
    if (col < 2 || col + EXIT_GATE_W > w - 2) continue
    // The room's top edge in these two columns: up from its middle row while the ground is open. Where the edge is a step (a
    // round room), the higher column's rock down to the lower one's edge is cut too, and the mouth is the upper of the two.
    const tops: number[] = []
    for (let i = col; i < col + EXIT_GATE_W; i++) {
      let j = Math.round(room.j)
      if (!open(i, j)) break
      while (j > 0 && open(i, j - 1)) j--
      tops.push(j)
    }
    if (tops.length < EXIT_GATE_W) continue
    const row = Math.min(...tops)
    const low = Math.max(...tops)
    // (Row 0 is the map's rim and stays rock: the way ends a row short of it at the latest.)
    const top = Math.max(1, row - EXIT_GATE_ROWS)
    if (low - row > 2 || row - top < 1) continue
    // Plain rock: the way itself, the cells beside it and the row behind its end. The way opens into nothing.
    let ok = true
    for (let j = top - 1; j < row && ok; j++) for (let i = col - 1; i <= col + EXIT_GATE_W; i++) if (!rock(i, j)) { ok = false; break }
    for (let i = col; i < col + EXIT_GATE_W && ok; i++) for (let j = row; j < tops[i - col]!; j++) if (!rock(i, j)) { ok = false; break }
    if (!ok) continue
    const x = (col + EXIT_GATE_W / 2) * CELL
    const z = row * CELL
    if (avoid.some(p => Math.hypot(p.x - x, p.z - z) < EXIT_GATE_KEEP)) continue
    for (let i = col; i < col + EXIT_GATE_W; i++) {
      for (let j = top; j < tops[i - col]!; j++) { const k = j * w + i; solid[k] = 0; kind[k] = K_GROUND; c.trail[k] = 1; if (c.masonry) c.masonry[k] = 0 }
    }
    // The lane behind it: only where the rim from the way's end to the map's edge is rock nothing else uses, two columns either
    // side too (a cell cleared of its scenery there must not be one somebody can touch from another part of the place).
    const plain = (j0: number, j1: number): boolean => {
      for (let j = j0; j < j1; j++) for (let i = col - 2; i <= col + EXIT_GATE_W + 1; i++) if (!rock(i, j)) return false
      return true
    }
    const lane = plain(0, top)
    // Else a tunnel's mouth one row behind the end, where three rows of rock lie there (the mouth's own row and one behind it).
    const mouth = !lane && top >= 3 && plain(top - 3, top)
    return { x, z, col, row, top, style, ...(lane ? { lane } : mouth ? { mouth } : {}) }
  }
  return null
}

export const armExitGate = (p: ExitGatePlan | undefined): ExitGateState | null => (p ? { x: p.x, z: p.z, armed: true } : null)

/** Where a walk to the way out ends (the goal chip's tap, the chevrons): far enough in to leave. */
export const exitGateSpot = (g: ExitGateState): { x: number; z: number } => ({ x: g.x, z: g.z - EXIT_GATE_IN - 0.2 })

/**
 * One step: true at the moment the hero, the place won, has walked `EXIT_GATE_IN` into the way and it may act; again once he has
 * been back out in front of it. A hero who stood in the way as the place was won is not sent off at once: he steps out first.
 */
export const stepExitGate = (sim: Sim): boolean => {
  const g = sim.exitGate
  const h = sim.hero?.unit
  if (!g || !h?.alive || sim.leaving) return false
  const inWay = Math.abs(h.x - g.x) <= CELL * (EXIT_GATE_W / 2) + 0.2 && h.z <= g.z - EXIT_GATE_IN
  if (sim.ended !== 'victory') return false
  if (!g.won) { g.won = true; g.armed = !inWay }
  if (h.z > g.z + EXIT_GATE_REARM) g.armed = true
  if (g.armed && inWay) { g.armed = false; return true }
  return false
}
