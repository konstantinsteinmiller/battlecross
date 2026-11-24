/**
 * What the small town map (#167, #243) and its fullscreen version (#244) share:
 * the painting of the town's cells and the list of people who are on it.
 */
import { CELL, isSolidAt } from '@/game/sim/grid'
import { TC_DOOR, TC_FENCE, TC_FLOOR, TC_GRASS, TC_GROUND, TC_PARAPET, TC_PROP, TC_RIM, TC_SQUARE, TC_STREET, TC_TOWNWALL, TC_WALL, TC_WATER, TC_YARD } from '@/game/sim/townCells'
import { npcById } from '@/game/flow'
import { dialogWorld, npcPin, type NpcPin } from '@/game/talk'
import { CLASSES, skillsOf } from '@/game/data/skills'
import type { NpcDef } from '@/game/data/zones'
import type { GameIconName } from '@/components/icons/iconNames'
import type { ZoneMode } from '@/game/modes/zoneMode'

export interface Dot { id: string; kind: NpcPin; icon: GameIconName; skill: string; color: string; x: number; y: number; def: NpcDef }

const ICON: Record<NpcPin, GameIconName | null> = { quest: 'chat', shop: 'anvil', trainer: 'book', healer: 'heart', alchemist: 'flask', gambler: 'coin', talk: null }

/** The icon a kind of person wears on the map (null: folk with no trade, not on it). */
export const pinIcon = (kind: NpcPin, def: NpcDef): GameIconName | null =>
  kind === 'shop' && def.stock && def.stock.slots.every(s => s === 'trinket') ? 'gem' : ICON[kind]

/** Everyone on the town's map, where they stand as a share (0..100) of its width and height. */
export const townDots = (zone: ZoneMode | null): Dot[] => {
  const out: Dot[] = []
  if (!zone || zone.setup.kind !== 'town') return out
  const g = zone.sim.grid
  const w = dialogWorld()
  for (const u of zone.sim.units) {
    const def = u.npc ? npcById(u.npc) : null
    if (!def) continue
    const pin = npcPin(def, w)
    const icon = pinIcon(pin.kind, def)
    // Folk with no trade, and masters not yet earned, are not on the map.
    if (!icon) continue
    const trains = pin.kind === 'trainer' && def.cls ? skillsOf(def.cls)[0] : undefined
    out.push({
      id: def.id, kind: pin.kind, icon, skill: trains?.id ?? '', color: def.cls ? CLASSES[def.cls].color : '',
      x: (100 * u.x) / (g.w * CELL), y: (100 * u.z) / (g.h * CELL), def
    })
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

/** Paint the town's cells (houses, streets, the trees round it) on a canvas laid out at its own css size; a place with no town plan keeps the bare solid ground. */
export const paintTown = (cv: HTMLCanvasElement, zone: ZoneMode): void => {
  const g = zone.sim.grid
  // Never below the display's own pixels (a 3x phone gets three canvas pixels per css pixel).
  const dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1))
  const px = Math.max(4, Math.ceil(((cv.clientWidth || 188) * dpr) / g.w))
  cv.width = g.w * px
  cv.height = g.h * px
  const ctx = cv.getContext('2d')
  if (!ctx) return
  const town = zone.plan.town
  if (!town) {
    const css = getComputedStyle(cv)
    ctx.fillStyle = css.getPropertyValue('--bc-paper-lo').trim() || 'rgb(230, 210, 170)'
    ctx.fillRect(0, 0, cv.width, cv.height)
    ctx.fillStyle = css.getPropertyValue('--bc-paper-ink').trim() || 'rgb(80, 60, 40)'
    ctx.globalAlpha = 0.55
    for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) if (isSolidAt(g, (i + 0.5) * CELL, (j + 0.5) * CELL)) ctx.fillRect(i * px, j * px, px, px)
    ctx.globalAlpha = 1
    return
  }
  const at = (i: number, j: number): number => (i < 0 || j < 0 || i >= g.w || j >= g.h ? TC_RIM : town.cell[j * town.w + i] ?? TC_GRASS)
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
