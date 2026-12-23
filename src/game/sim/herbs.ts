import { HERBS_MAX, HERBS_MIN, plantsOf, type PlantId } from '../data/plants'
import type { ZoneId } from '../data/items'
import { BOSS_PIECE } from '../data/treasure'
import { CELL, cellOf, centerOf, nearestOpen } from './grid'
import { mulberry32, type Rng } from './rng'
import { KEY_DROP_T } from './camp'
import type { Sim } from './world'
import type { Unit } from './types'
import { K_GROUND } from './zoneFeatures'

/**
 * ─── Things lying in the wild, picked up by walking over them (#88, #89) ─────
 *
 * Herbs (three or four a visit) and, later, the pieces of a treasure map.
 * They are laid on a stream of their own after everything else, so a seed's
 * packs, chests and paths are exactly what they were; and only where the hero
 * can walk to from the start, off the road a little (found, not tripped over),
 * apart from one another and from the chests.
 */

export interface HerbPlan {
  x: number
  z: number
  kind: PlantId
}

export interface HerbState extends HerbPlan {
  id: number
  taken: boolean
}

/** A skill book lying in the wild (the first level's, owner 2026-12-15): walked over, it offers its skill on a card. */
export interface BookPlan {
  x: number
  z: number
  skill: string
}
export interface BookState extends BookPlan {
  taken: boolean
  /** Its card has been put up (or was not needed). */
  asked: boolean
}

/** A piece of the treasure map lying in the wild (roadmap #89). */
export interface PiecePlan {
  id: string
  x: number
  z: number
  /** The first level's gnomes leave it where their overseer stood, once he is down (#294, `gnomeMine.ts`). */
  gnomes?: boolean
}
export interface PieceState extends PiecePlan {
  /** A boss's scrap (#203): -1 waits for the finale's boss to fall, then 0..KEY_DROP_T while it arcs down;
   *  it can be picked up once it has landed. Absent: it lies on the ground from the start. */
  drop?: number
  taken: boolean
}

/** Walking this near picks one up (centre to centre). */
export const PICK_REACH = 1.05

const HERB_SALT = 0x6a09e667
const PIECE_SALT = 0x3c6ef372
const TREASURE_SALT = 0xa54ff53a

/** The cells a hero can walk to from `start` (doors shut), as a mask. */
export const walkableFrom = (w: number, h: number, solid: Uint8Array, sealed: Uint8Array, start: { x: number; z: number }): Uint8Array => {
  const seen = new Uint8Array(w * h)
  const si = cellOf(start.x)
  const sj = cellOf(start.z)
  if (si < 0 || sj < 0 || si >= w || sj >= h) return seen
  const q: number[] = [sj * w + si]
  seen[sj * w + si] = 1
  while (q.length) {
    const k = q.pop()!
    const i = k % w
    const j = (k - i) / w
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue
        const ni = i + di
        const nj = j + dj
        if (ni < 0 || nj < 0 || ni >= w || nj >= h) continue
        const nk = nj * w + ni
        if (seen[nk] || solid[nk] || sealed[nk]) continue
        // No cutting a corner between two rocks (as A* walks).
        if (di && dj && (solid[j * w + ni] || solid[nj * w + i])) continue
        seen[nk] = 1
        q.push(nk)
      }
    }
  }
  return seen
}

export interface SpotPlan {
  w: number
  h: number
  solid: Uint8Array
  sealed: Uint8Array
  trail: Uint8Array
  kind: Uint8Array
  start: { x: number; z: number }
  chests: ReadonlyArray<{ x: number; z: number }>
}

/**
 * Up to `n` spots for things to lie on: reachable ground, off the road, a few
 * metres from the start, the chests and each other. Pure: the same plan and
 * stream give the same spots.
 */
export const pickSpots = (p: SpotPlan, rng: Rng, n: number, apart = 7, avoid: ReadonlyArray<{ x: number; z: number }> = []): Array<{ x: number; z: number }> => {
  const reach = walkableFrom(p.w, p.h, p.solid, p.sealed, p.start)
  const cand: number[] = []
  for (let j = 1; j < p.h - 1; j++) {
    for (let i = 1; i < p.w - 1; i++) {
      const k = j * p.w + i
      if (!reach[k] || p.kind[k] !== K_GROUND || p.trail[k]) continue
      // Room round it: a plant is not pressed into a wall.
      let open = 0
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (!p.solid[(j + dj) * p.w + i + di]) open++
      if (open < 7) continue
      const x = centerOf(i)
      const z = centerOf(j)
      if (Math.hypot(x - p.start.x, z - p.start.z) < 6) continue
      if (p.chests.some(c => Math.hypot(c.x - x, c.z - z) < 3)) continue
      cand.push(k)
    }
  }
  const out: Array<{ x: number; z: number }> = []
  for (let tries = 0; out.length < n && cand.length && tries < 400; tries++) {
    const k = cand[Math.floor(rng() * cand.length)]!
    const i = k % p.w
    const x = centerOf(i) + (rng() - 0.5) * CELL * 0.4
    const z = centerOf((k - i) / p.w) + (rng() - 0.5) * CELL * 0.4
    if (out.some(o => Math.hypot(o.x - x, o.z - z) < apart)) continue
    if (avoid.some(o => Math.hypot(o.x - x, o.z - z) < 3)) continue
    out.push({ x, z })
  }
  return out
}

/** Moonbells every visit to the Whispering Woods holds, whatever the roll: the teachers' errands ask for them. */
export const WOODS_MOONBELLS = 2

/** The herbs a visit holds: 6–7 of what grows in this zone (its habitats); the woods always hold two moonbells. */
export const placeHerbs = (p: SpotPlan & { seed: number }, zone: ZoneId, limit?: number, avoid: ReadonlyArray<{ x: number; z: number }> = []): HerbPlan[] => {
  const pool = plantsOf(zone)
  if (!pool.length) return []
  const rng = mulberry32((p.seed ^ HERB_SALT) >>> 0)
  const drawn = HERBS_MIN + Math.floor(rng() * (HERBS_MAX - HERBS_MIN + 1))
  // The first visit holds just two (#178): a hint that the world has more than fights.
  const n = limit ?? drawn
  const total = pool.reduce((s, q) => s + q.weight, 0)
  return pickSpots(p, rng, n, undefined, avoid).map((s, i) => {
    let r = rng() * total
    // The roll is still drawn, so the other herbs of a seed stay as they were.
    if (zone === 'woods' && i < WOODS_MOONBELLS) return { x: s.x, z: s.z, kind: 'moonbell' as PlantId }
    let kind = pool[pool.length - 1]!.id
    for (const q of pool) {
      r -= q.weight
      if (r <= 0) { kind = q.id; break }
    }
    return { x: s.x, z: s.z, kind }
  })
}

/** The treasure map's pieces still lying in this zone: on a stream of their
 *  own, off the herbs. */
export const placePieces = (p: SpotPlan & { seed: number }, ids: readonly string[], herbs: ReadonlyArray<{ x: number; z: number }>): PiecePlan[] => {
  if (!ids.length) return []
  const rng = mulberry32((p.seed ^ PIECE_SALT) >>> 0)
  return pickSpots(p, rng, ids.length, 9, herbs).map((s, i) => ({ id: ids[i]!, x: s.x, z: s.z }))
}

/** Open ground in all eight cells round (i, j): a chest there cuts nothing off. */
const openRound = (p: SpotPlan, i: number, j: number): boolean => {
  for (let dj = -1; dj <= 1; dj++) {
    for (let di = -1; di <= 1; di++) {
      const k = (j + dj) * p.w + i + di
      if (p.solid[k] || p.sealed[k] || p.kind[k] !== K_GROUND) return false
    }
  }
  return true
}

/** Where the treasure is buried: reachable ground well along the way, but
 *  short of the end (the finale's clearing is a fight, not a dig). */
export const placeTreasure = (p: SpotPlan & { seed: number; end: { x: number; z: number } }, avoid: ReadonlyArray<{ x: number; z: number }>): { x: number; z: number } | null => {
  const rng = mulberry32((p.seed ^ TREASURE_SALT) >>> 0)
  // The chest stands in the middle of its cell and blocks it (a chest is
  // walked round): open ground all round it, so it cuts no way off, and the
  // cell in front of it to dig from.
  const spots = pickSpots(p, rng, 8, 4, [...avoid, p.end])
    .map(s => ({ x: (Math.floor(s.x / CELL) + 0.5) * CELL, z: (Math.floor(s.z / CELL) + 0.5) * CELL }))
    .filter(s => Math.hypot(s.x - p.end.x, s.z - p.end.z) > 12 && openRound(p, Math.floor(s.x / CELL), Math.floor(s.z / CELL)))
  if (!spots.length) return null
  const far = (s: { x: number; z: number }): number => Math.hypot(s.x - p.start.x, s.z - p.start.z)
  // The farthest of those: the X is out along the way, not by the gate.
  return spots.reduce((a, b) => (far(b) > far(a) ? b : a))
}

/** Lay the visit's herbs in the sim. */
export const populateHerbs = (sim: Sim, herbs: readonly HerbPlan[], pieces: readonly PiecePlan[] = []): void => {
  sim.herbs = herbs.map((h, id) => ({ ...h, id, taken: false }))
  sim.pieces = pieces.map(p => ({ ...p, taken: false, ...(!sim.invaded && BOSS_PIECE[sim.zone as ZoneId] === p.id ? { drop: -1 } : {}) }))
}

/**
 * A boss's scrap of the map (#203): once the finale is won it falls where the boss lay (the last of
 * the finale pack's bosses to go down, else the planned spot), and lands after `KEY_DROP_T`.
 */
export const stepPieceDrop = (sim: Sim, dt: number): void => {
  for (const p of sim.pieces) {
    if (p.taken || p.drop === undefined) continue
    if (p.drop < 0) {
      // The gnomes' (#294) falls when they are free (`gnomeMine.ts`), not at the victory.
      if (p.gnomes || sim.ended !== 'victory') continue
      const g = sim.groups.find(q => q.boss)
      let boss: Unit | undefined
      for (const u of sim.units) {
        if (!g || u.group !== g.id || u.alive || u.rank !== 'boss') continue
        if (!boss || u.id > boss.id) boss = u
      }
      let x = boss?.x ?? p.x
      let z = boss?.z ?? p.z
      const out: [number, number] = [x, z]
      if (nearestOpen(sim.grid, x, z, out, 4)) { x = out[0]; z = out[1] }
      p.x = x
      p.z = z
      p.drop = 0
      sim.emit({ t: 'pieceDrop', id: p.id, x, z })
      continue
    }
    if (p.drop < KEY_DROP_T) p.drop = Math.min(KEY_DROP_T, p.drop + dt)
  }
}

/** The hero walks over one: it is his (this step's pick-ups). */
export const stepPickups = (sim: Sim): void => {
  const h = sim.hero
  if (!h || (!sim.herbs.length && !sim.pieces.length && !sim.cageKey && !sim.books.length) || !h.unit.alive) return
  const u = h.unit
  // A skill book.
  for (const book of sim.books) {
    if (book.taken || Math.hypot(book.x - u.x, book.z - u.z) > PICK_REACH) continue
    book.taken = true
    sim.emit({ t: 'book', skill: book.skill, x: book.x, z: book.z })
  }
  // A cage's key (#100).
  const key = sim.cageKey
  // A key the boss drops lies still only once it has landed (#182).
  if (key && !key.taken && (key.drop === undefined || key.drop >= KEY_DROP_T) && Math.hypot(key.x - u.x, key.z - u.z) <= PICK_REACH) {
    key.taken = true
    sim.emit({ t: 'cageKey', x: key.x, z: key.z })
  }
  for (const p of sim.pieces) {
    if (p.taken || Math.hypot(p.x - u.x, p.z - u.z) > PICK_REACH) continue
    // A boss's scrap lies still only once it has landed (#203).
    if (p.drop !== undefined && p.drop < KEY_DROP_T) continue
    p.taken = true
    h.pieces.push(p.id)
    sim.emit({ t: 'piece', id: p.id, x: p.x, z: p.z })
  }
  for (const p of sim.herbs) {
    if (p.taken || Math.hypot(p.x - u.x, p.z - u.z) > PICK_REACH) continue
    p.taken = true
    h.herbs[p.kind] = (h.herbs[p.kind] ?? 0) + 1
    sim.emit({ t: 'herb', id: p.id, kind: p.kind, x: p.x, z: p.z })
  }
}
