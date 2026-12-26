/**
 * What the small town map (#167, #243) and its fullscreen version (#244) share: the picture of the town (#292: the real one, seen
 * from above; its cells, painted, until that is taken), the people and the ways out on it, and the goal among them.
 */
import { CELL, isSolidAt } from '@/game/sim/grid'
import { TC_DOOR, TC_FENCE, TC_FLOOR, TC_GRASS, TC_GROUND, TC_PARAPET, TC_PROP, TC_RIM, TC_SQUARE, TC_STREET, TC_TOWNWALL, TC_WALL, TC_WATER, TC_YARD } from '@/game/sim/townCells'
import { npcById } from '@/game/flow'
import { dialogWorld, npcPin, type NpcPin } from '@/game/talk'
import { townShot } from '@/game/state/townMap'
import { framePoint, townFrame } from '@/game/gfx/townPicture'
import { objectiveOf } from '@/game/coach/world'
import { SMITH_NPC, type Goal } from '@/game/coach/goal'
import { MARA_NPC } from '@/game/data/kingCall'
import type { ClassId } from '@/game/data/skills'
import type { NpcDef } from '@/game/data/zones'
import type { GameIconName } from '@/components/icons/iconNames'
import type { ZoneMode } from '@/game/modes/zoneMode'

export interface Dot { id: string; kind: NpcPin; icon: GameIconName; /** The class a teacher teaches. */ cls?: ClassId; x: number; y: number; def: NpcDef }

/** A way out of town on the map: where it meets the edge, and which way it leads (degrees, 0 north). */
export interface WayOut { x: number; y: number; turn: number }

const ICON: Record<NpcPin, GameIconName | null> = { quest: 'chat', shop: 'bag', trainer: 'book', healer: 'heart', alchemist: 'flask', gambler: 'coin', talk: null }

/** The icon a kind of person wears on the map (null: folk with no trade, not on it): a smith an anvil, a jeweller a gem, any other trader a bag. */
export const pinIcon = (kind: NpcPin, def: NpcDef): GameIconName | null =>
  kind !== 'shop' ? ICON[kind] : def.job === 'smith' ? 'anvil' : def.stock?.slots.every(s => s === 'trinket') ? 'gem' : ICON.shop

/** How far a way out's mark stands inside the map's edge (m). */
const OUT_IN = 1.8

/** The town's ways out, at the edge of its map. */
export const townWaysOut = (zone: ZoneMode | null): WayOut[] => {
  const exits = zone?.setup.kind === 'town' ? zone.plan.town?.exits ?? [] : []
  if (!zone) return []
  const f = townFrame(zone.plan)
  return exits.map((e) => {
    const x = Math.min(f.x + f.w - OUT_IN, Math.max(f.x + OUT_IN, e.dx ? (e.dx > 0 ? Infinity : -Infinity) : ((e.i0 + e.i1 + 1) / 2) * CELL))
    const z = Math.min(f.z + f.d - OUT_IN, Math.max(f.z + OUT_IN, e.dz ? (e.dz > 0 ? Infinity : -Infinity) : ((e.j0 + e.j1 + 1) / 2) * CELL))
    return { ...framePoint(f, x, z), turn: (Math.atan2(e.dx, -e.dz) * 180) / Math.PI }
  })
}

/**
 * Whom or what the goal of the moment is, on this map: a person's id, 'out' for a goal that lies beyond the town, '' for none here.
 * A teacher the hero asked to be led to comes first, as the chevrons on the ground have it.
 */
export const goalMark = (zone: ZoneMode | null, goal: Goal | null, sought = ''): string => {
  if (!zone || zone.setup.kind !== 'town') return ''
  if (sought && zone.sim.units.some(u => u.npc === sought)) return sought
  switch (goal?.id) {
    case 'trainer': return objectiveOf(zone.sim, 'trainer')?.npc ?? ''
    case 'smith': return SMITH_NPC
    case 'mara': return goal.place && goal.place !== zone.setup.town ? 'out' : MARA_NPC
    case 'leave': case 'king': return 'out'
    default: return ''
  }
}

/** Everyone on the town's map, where they stand as a share (0..100) of its width and height. */
export const townDots = (zone: ZoneMode | null): Dot[] => {
  const out: Dot[] = []
  if (!zone || zone.setup.kind !== 'town') return out
  const f = townFrame(zone.plan)
  const w = dialogWorld()
  for (const u of zone.sim.units) {
    const def = u.npc ? npcById(u.npc) : null
    if (!def) continue
    const pin = npcPin(def, w)
    const icon = pinIcon(pin.kind, def)
    // Folk with no trade, and masters not yet earned, are not on the map.
    if (!icon) continue
    out.push({ id: def.id, kind: pin.kind, icon, cls: pin.kind === 'trainer' ? def.cls : undefined, ...framePoint(f, u.x, u.z), def })
  }
  return out
}

/**
 * The town's cells, by what stands on them (#243): a map reads at a glance when
 * the trees at the rim are dark, the houses warm and outlined, and the ground
 * between them pale. Fixed colours, not theme tokens: the contrast between
 * neighbours is the point, and it must hold on any paper.
 */
const C = {
  grass: '#bcd48a', yard: '#93b872', street: '#f1e0b0', square: '#fff3d2', ground: '#d8b97d',
  roof: '#d9824f', roofDark: '#7a3a22', door: '#ffd24a', fence: '#8d6a3c', prop: '#5c4333',
  water: '#62aee6', stone: '#8d909a', parapet: '#bfc2cb', tree: '#2f6b3a', treeHi: '#46904f', treeLo: '#215029'
} as const

const FILL: Record<number, string> = {
  [TC_GRASS]: C.grass, [TC_STREET]: C.street, [TC_SQUARE]: C.square, [TC_FLOOR]: C.roof, [TC_DOOR]: C.door,
  [TC_WALL]: C.roofDark, [TC_YARD]: C.yard, [TC_PROP]: C.prop, [TC_FENCE]: C.fence, [TC_GROUND]: C.ground,
  [TC_RIM]: C.treeLo, [TC_WATER]: C.water, [TC_TOWNWALL]: C.stone, [TC_PARAPET]: C.parapet
}

/** A cheap per-cell hash, so the canopies are scattered but never change between paints. */
const jitter = (i: number, j: number, k: number): number => {
  const x = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453
  return x - Math.floor(x)
}

/** Draw the town on a canvas laid out at its own css size: its picture from above (#292), or its cells until that is taken. */
export const paintTown = (cv: HTMLCanvasElement, zone: ZoneMode): void => {
  const shot = townShot.plan === zone.plan ? townShot.canvas : null
  if (!shot) { paintCells(cv, zone); return }
  // One canvas pixel per screen pixel.
  const dpr = Math.max(1, window.devicePixelRatio || 1)
  cv.width = Math.round((cv.clientWidth || 188) * dpr)
  cv.height = Math.round((cv.clientHeight || 188) * dpr)
  const ctx = cv.getContext('2d')
  if (!ctx) return
  // Halved until it is near its size: one big step down would skip pixels, and roofs and fences would break up.
  let src: HTMLCanvasElement = shot
  while (src.width > cv.width * 2 && src.height > cv.height * 2) {
    const half = document.createElement('canvas')
    half.width = src.width >> 1
    half.height = src.height >> 1
    half.getContext('2d')?.drawImage(src, 0, 0, half.width, half.height)
    src = half
  }
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(src, 0, 0, cv.width, cv.height)
}

/** The town's cells (houses, streets, the trees round it); a place with no town plan keeps the bare solid ground. */
const paintCells = (cv: HTMLCanvasElement, zone: ZoneMode): void => {
  const g = zone.sim.grid
  // Never below the display's own pixels (a 3x phone gets three canvas pixels per css pixel).
  const dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1))
  // The same part of the town as its picture shows, in whole cells.
  const f = townFrame(zone.plan)
  const cw = f.w / CELL
  const px = Math.max(4, Math.ceil(((cv.clientWidth || 188) * dpr) / cw))
  cv.width = cw * px
  cv.height = (f.d / CELL) * px
  const ctx = cv.getContext('2d')
  if (!ctx) return
  const town = zone.plan.town
  if (!town) {
    const css = getComputedStyle(cv)
    ctx.fillStyle = css.getPropertyValue('--bc-paper-lo').trim() || 'rgb(230, 210, 170)'
    ctx.fillRect(0, 0, cv.width, cv.height)
    ctx.translate((-f.x / CELL) * px, (-f.z / CELL) * px)
    ctx.fillStyle = css.getPropertyValue('--bc-paper-ink').trim() || 'rgb(80, 60, 40)'
    ctx.globalAlpha = 0.55
    for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) if (isSolidAt(g, (i + 0.5) * CELL, (j + 0.5) * CELL)) ctx.fillRect(i * px, j * px, px, px)
    ctx.globalAlpha = 1
    return
  }
  const at = (i: number, j: number): number => (i < 0 || j < 0 || i >= g.w || j >= g.h ? TC_RIM : town.cell[j * town.w + i] ?? TC_GRASS)
  ctx.translate((-f.x / CELL) * px, (-f.z / CELL) * px)
  // The ground first: every cell its own colour.
  for (let j = 0; j < g.h; j++) {
    for (let i = 0; i < g.w; i++) {
      ctx.fillStyle = FILL[at(i, j)] ?? C.grass
      ctx.fillRect(i * px, j * px, px, px)
    }
  }
  // A house's roof: its floor and walls as one block, outlined where it meets anything else, so the houses stand out from the street.
  ctx.fillStyle = C.roofDark
  const house = (c: number): boolean => c === TC_WALL || c === TC_FLOOR || c === TC_DOOR
  const edge = Math.max(1, Math.round(px * 0.28))
  for (let j = 0; j < g.h; j++) {
    for (let i = 0; i < g.w; i++) {
      if (!house(at(i, j))) continue
      const x = i * px, y = j * px
      if (!house(at(i, j - 1))) ctx.fillRect(x, y, px, edge)
      if (!house(at(i, j + 1))) ctx.fillRect(x, y + px - edge, px, edge)
      if (!house(at(i - 1, j))) ctx.fillRect(x, y, edge, px)
      if (!house(at(i + 1, j))) ctx.fillRect(x + px - edge, y, edge, px)
    }
  }
  // The doors, a bright gold step on the house's edge.
  ctx.fillStyle = C.door
  for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) if (at(i, j) === TC_DOOR) ctx.fillRect(i * px + edge, j * px + edge, px - 2 * edge, px - 2 * edge)
  // The trees at the town's border: round canopies over the dark rim, two shades, never in a ruled line.
  for (let j = 0; j < g.h; j++) {
    for (let i = 0; i < g.w; i++) {
      if (at(i, j) !== TC_RIM) continue
      for (let k = 0; k < 2; k++) {
        const cx = (i + 0.2 + 0.6 * jitter(i, j, k)) * px
        const cy = (j + 0.2 + 0.6 * jitter(j, i, k + 3)) * px
        const r = px * (0.5 + 0.25 * jitter(i, j, k + 7))
        ctx.fillStyle = k ? C.treeHi : C.tree
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }
}
