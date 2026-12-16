import { CELL, SOLID_LOW, isSolidAt, nearestOpen, setCellBit } from './grid'
import { K_GROUND } from './zoneFeatures'
import { spawnEnemy } from './spawn'
import { dealDamage } from './combat'
import { mulberry32 } from './rng'
import type { Dresser } from './dressing'
import type { GroupState, Sim } from './world'

/**
 * ─── The goblin shaman in the grass (the stretched first level, owner 2026-12-12) ────
 *
 * The room before the trapdoor looks like nothing: tall grass, the road through it. A goblin shaman crouches in one of the
 * patches, unseen. The moment the hero comes close to that patch, or has all but crossed the room toward the way on, it jumps
 * out of the grass in an arc, thorn hedges shoot up across the way in and the way on, and the first mini-boss fight begins:
 * fireballs from a distance, and two gnomes called to its side that fall to one blow each. Eight blows fell the shaman (`blows`,
 * `data/enemies.ts`); its gnomes go with it, and the hedges wither.
 *
 * Like the ambush after it, nobody exists before the jump: the group is empty and uncleared, so the road does not count it done.
 * The plan (`planShamanRoom`, `planHedges`) is the level's; this file is plain bookkeeping on the sim.
 */

/** The shaman's kind and its gnomes' (`data/enemies.ts`). */
export const SHAMAN_KIND = 'grassShaman'
export const SHAMAN_GNOME = 'shamanGnome'
/** The hero this near the patch it hides in (m): it jumps out. */
export const SHAMAN_NEAR_M = 3.6
/** …or this far up the room (a share of its radius past the middle, toward the way on). */
export const SHAMAN_EXIT_AT = 0.45
/** The jump: seconds in the air, metres high at its top, and how near the hero it lands at most. */
export const SHAMAN_LEAP = { fly: 0.62, lift: 2.1, far: 2.6, keep: 2.2 } as const
/** A hedge's cells are shut this long after the jump begins (s): it is seen growing before it stops anyone. */
export const HEDGE_SHUT_S = 0.25
/** How long a hedge takes to grow, and to wither (the view's), seconds. */
export const HEDGE_GROW_S = 0.55
export const HEDGE_WITHER_S = 0.9
/** The widest way a hedge shuts (cells): a corridor, never a room. */
const HEDGE_MAX = 7

export interface HedgePlan {
  /** The cells it shuts (a row across the corridor, rock to rock). */
  cells: number[]
  /** Its middle and its length along the row (m), for the view. */
  x: number
  z: number
  len: number
}

export interface ShamanPlan {
  /** The patch of tall grass it crouches in, and (a fallback when the hero stands on it) where it comes down. */
  hide: { x: number; z: number }
  land: { x: number; z: number }
  /** The way in (first) and the way on. */
  hedges: HedgePlan[]
  /** The room's middle and radius (m). */
  room?: { x: number; z: number; r: number }
}

/** The fight's state, on its group. */
export interface ShamanState {
  phase: 'hide' | 'leap' | 'fight' | 'done'
  hide: { x: number; z: number }
  land: { x: number; z: number }
  room: { x: number; z: number; r: number }
  hedges: Array<{ cells: number[]; x: number; z: number; len: number; shut: boolean }>
  /** The shaman's unit (0: not out yet), and the sim time it jumped. */
  unit: number
  t0: number
  /** Where the jump began and ends. */
  x0: number
  z0: number
  x1: number
  z1: number
}

// ─── The plan ────────────────────────────────────────────────────────────────

export interface ShamanRoomCtx {
  seed: number
  w: number
  h: number
  solid: Uint8Array
  kind: Uint8Array
  sealed: Uint8Array
  trail: Uint8Array
  /** The room (cells), the room the hero comes from and the one he goes on to. */
  room: { i: number; j: number; r: number }
  from: { i: number; j: number }
  to: { i: number; j: number }
}

/**
 * Lay the room's tall grass and pick the patch the shaman hides in: a ring of patches round the room and a few loose ones, so the
 * one it is in looks like any other; its own stands beside the road in the far half, so a hero who keeps to the road walks into
 * its reach. Seeded on a stream of its own.
 */
export const planShamanRoom = (c: ShamanRoomCtx, dresser: Dresser): ShamanPlan => {
  const { w, h, solid, kind, sealed, trail, room } = c
  const rng = mulberry32((c.seed ^ 0x5a3a11e7) >>> 0)
  const open = (i: number, j: number): boolean => i > 1 && j > 1 && i < w - 2 && j < h - 2 && !solid[j * w + i] && kind[j * w + i] === K_GROUND && !sealed[j * w + i]
  const cx = (room.i + 0.5) * CELL
  const cz = (room.j + 0.5) * CELL
  const R = room.r * CELL
  // The way on, as a unit vector from the room's middle.
  const dl = Math.hypot(c.to.i - room.i, c.to.j - room.j) || 1
  const ux = (c.to.i - room.i) / dl
  const uz = (c.to.j - room.j) / dl
  const spots: Array<{ x: number; z: number }> = []
  const fits = (x: number, z: number, apart: number): boolean => {
    const i = Math.floor(x / CELL)
    const j = Math.floor(z / CELL)
    if (!open(i, j)) return false
    return spots.every(s => Math.hypot(s.x - x, s.z - z) >= apart)
  }
  // The shaman's own patch: beside the road, a third of the way up the far half.
  let hide = { x: cx + ux * R * 0.3 - uz * 2.2, z: cz + uz * R * 0.3 + ux * 2.2 }
  for (const [along, side] of [[0.3, 2.2], [0.3, -2.2], [0.2, 2.6], [0.2, -2.6], [0.4, 1.8], [0.4, -1.8], [0.1, 2.4], [0.1, -2.4], [0.3, 0]] as const) {
    const x = cx + ux * R * along - uz * side
    const z = cz + uz * R * along + ux * side
    if (!fits(x, z, 0)) continue
    hide = { x, z }
    break
  }
  spots.push(hide)
  // A ring of patches, and a few inside it. None on the road's middle line (the hero's eye follows the road; the grass frames it).
  const onRoad = (x: number, z: number): boolean => trail[Math.floor(z / CELL) * w + Math.floor(x / CELL)] === 1
  for (let q = 0; q < 40 && spots.length < 11; q++) {
    const a = rng() * Math.PI * 2
    const d = R * (q % 3 === 0 ? 0.25 + rng() * 0.3 : 0.55 + rng() * 0.3)
    const x = cx + Math.cos(a) * d
    const z = cz + Math.sin(a) * d
    if (!fits(x, z, 1.9) || onRoad(x, z)) continue
    spots.push({ x, z })
  }
  for (const s of spots) {
    dresser.lay('tallGrass', s.x, s.z, rng() * Math.PI * 2)
    // A second clump beside each, so a patch is a patch and not a tuft (the shaman's own gets a third).
    const a = rng() * Math.PI * 2
    dresser.lay('tallGrass', s.x + Math.cos(a) * 0.9, s.z + Math.sin(a) * 0.9, rng() * Math.PI * 2)
    if (s === hide) dresser.lay('tallGrass', s.x - Math.cos(a) * 0.8, s.z - Math.sin(a) * 0.8, rng() * Math.PI * 2)
  }
  // Where it comes down when the hero stands right on its patch: toward the room's middle.
  const ll = Math.hypot(cx - hide.x, cz - hide.z) || 1
  const land = { x: hide.x + ((cx - hide.x) / ll) * SHAMAN_LEAP.far, z: hide.z + ((cz - hide.z) / ll) * SHAMAN_LEAP.far }
  return { hide, land, hedges: [], room: { x: cx, z: cz, r: R } }
}

/**
 * The two hedges: a row of cells across each corridor, rock to rock, a little outside the room. Planned after the ways are widened
 * (a widening beside one would open a way round). Each must cut the room off from the room beyond it; where no row does, there is
 * no hedge on that side (and the fight is simply not shut in there).
 */
export const planHedges = (c: ShamanRoomCtx, blocked: (k: number) => boolean): HedgePlan[] => {
  const { w, h, room } = c
  const walks = (k: number): boolean => !blocked(k)
  /** Does `a` still reach `b` with `shut` closed? */
  const reaches = (a: { i: number; j: number }, b: { i: number; j: number }, shut: ReadonlySet<number>): boolean => {
    const s = Math.floor(a.j) * w + Math.floor(a.i)
    const t = Math.floor(b.j) * w + Math.floor(b.i)
    const seen = new Uint8Array(w * h)
    const q = [s]
    seen[s] = 1
    for (let n = 0; n < q.length; n++) {
      const k = q[n]!
      if (k === t) return true
      const i = k % w
      const j = (k - i) / w
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const ni = i + di
        const nj = j + dj
        if (ni < 1 || nj < 1 || ni >= w - 1 || nj >= h - 1) continue
        const nk = nj * w + ni
        if (seen[nk] || !walks(nk) || shut.has(nk)) continue
        seen[nk] = 1
        q.push(nk)
      }
    }
    return false
  }
  const out: HedgePlan[] = []
  for (const other of [c.from, c.to]) {
    const dir = other.j < room.j ? -1 : 1
    let made: HedgePlan | null = null
    // Rows from just outside the room toward the other room: the first that is a narrow way and cuts the two apart.
    for (let d = Math.ceil(room.r) + 1; d <= Math.ceil(room.r) + 5 && !made; d++) {
      const j = Math.round(room.j) + dir * d
      if (j < 2 || j >= h - 2) break
      // The road's column on this row: along the straight line between the two rooms.
      const t = (j - room.j) / ((other.j - room.j) || 1)
      const ri = Math.round(room.i + (other.i - room.i) * t)
      // The open run of the row through (or nearest) that column.
      let mid = -1
      for (let off = 0; off <= 4 && mid < 0; off++) for (const s of [1, -1]) { const i = ri + off * s; if (i > 0 && i < w - 1 && walks(j * w + i)) { mid = i; break } }
      if (mid < 0) continue
      let lo = mid
      let hi = mid
      while (lo - 1 > 0 && walks(j * w + lo - 1)) lo--
      while (hi + 1 < w - 1 && walks(j * w + hi + 1)) hi++
      if (hi - lo + 1 > HEDGE_MAX) continue
      const cells: number[] = []
      for (let i = lo; i <= hi; i++) cells.push(j * w + i)
      if (reaches(room, other, new Set(cells))) continue
      made = { cells, x: ((lo + hi + 1) / 2) * CELL, z: (j + 0.5) * CELL, len: (hi - lo + 1) * CELL }
    }
    if (made) out.push(made)
  }
  return out
}

// ─── The sim ─────────────────────────────────────────────────────────────────

/** The group's state from its plan (`populateZone`). */
export const armShaman = (p: ShamanPlan, pack: { x: number; z: number; r: number }): ShamanState => ({
  phase: 'hide', hide: { ...p.hide }, land: { ...p.land }, room: p.room ? { ...p.room } : { x: pack.x, z: pack.z, r: pack.r },
  hedges: p.hedges.map(q => ({ cells: [...q.cells], x: q.x, z: q.z, len: q.len, shut: false })),
  unit: 0, t0: 0, x0: p.hide.x, z0: p.hide.z, x1: p.land.x, z1: p.land.z
})

/** The shaman's group has not been beaten yet and is not an ordinary pack: nobody clears it by walking through (`director.ts`). */
export const shamanHolds = (g: GroupState): boolean => !!g.shaman && (g.shaman.phase === 'hide' || g.shaman.phase === 'leap')

/** The room is shut (the fight is on): the hero is held in it. */
export const shamanFight = (sim: Sim): boolean => sim.groups.some(g => g.shaman?.phase === 'leap' || g.shaman?.phase === 'fight')

const out2: [number, number] = [0, 0]

/** Shut or open a hedge's cells; whoever stands in them as they shut is set on the room's side. */
const setHedge = (sim: Sim, s: ShamanState, q: ShamanState['hedges'][number], shut: boolean): void => {
  if (q.shut === shut) return
  q.shut = shut
  const w = sim.grid.w
  for (const k of q.cells) setCellBit(sim.grid, k % w, Math.floor(k / w), SOLID_LOW, shut)
  if (!shut) return
  for (const u of sim.units) {
    if (!u.alive || !isSolidAt(sim.grid, u.x, u.z)) continue
    const k = Math.floor(u.z / CELL) * w + Math.floor(u.x / CELL)
    if (!q.cells.includes(k)) continue
    // Into the room: toward its middle until the ground is open.
    const dx = s.room.x - u.x
    const dz = s.room.z - u.z
    const d = Math.hypot(dx, dz) || 1
    for (let step = 0; step < 24 && isSolidAt(sim.grid, u.x, u.z); step++) { u.x = u.px = u.x + (dx / d) * 0.25; u.z = u.pz = u.z + (dz / d) * 0.25 }
  }
}

/** Each step (`director.ts`): the hero near its patch or the way on springs it; it lands and fights; it falls and the hedges wither. */
export const stepShaman = (sim: Sim): void => {
  const hero = sim.hero?.unit
  for (const g of sim.groups) {
    const s = g.shaman
    if (!s || s.phase === 'done') continue
    if (s.phase === 'hide') {
      if (!hero?.alive || sim.ended) continue
      const near = Math.hypot(hero.x - s.hide.x, hero.z - s.hide.z) <= SHAMAN_NEAR_M
      // Up the room toward the way on (screen up is -Z): all but through it.
      const far = Math.hypot(hero.x - s.room.x, hero.z - s.room.z) <= s.room.r + 1 && hero.z <= s.room.z - s.room.r * SHAMAN_EXIT_AT
      if (!near && !far) continue
      // Out of the grass: toward the hero, never onto him.
      const dx = hero.x - s.hide.x
      const dz = hero.z - s.hide.z
      const d = Math.hypot(dx, dz)
      let x1 = s.land.x
      let z1 = s.land.z
      if (d > SHAMAN_LEAP.keep + 0.4) {
        const go = Math.min(SHAMAN_LEAP.far, d - SHAMAN_LEAP.keep)
        x1 = s.hide.x + (dx / d) * go
        z1 = s.hide.z + (dz / d) * go
      }
      if (isSolidAt(sim.grid, x1, z1) && nearestOpen(sim.grid, x1, z1, out2, 4)) { x1 = out2[0]; z1 = out2[1] }
      const u = spawnEnemy(sim, SHAMAN_KIND, s.hide.x, s.hide.z, g.id)
      if (!u) { s.phase = 'done'; continue }
      u.x = u.px = s.hide.x
      u.z = u.pz = s.hide.z
      u.scripted = true
      u.carried = true
      u.truce = true
      u.awake = true
      u.facing = Math.atan2(hero.x - u.x, hero.z - u.z)
      u.anim = 'cast'
      u.animStyle = 1
      u.animT = 0
      g.members.push(u.id)
      g.awake = true
      s.unit = u.id
      s.t0 = sim.time
      s.x0 = s.hide.x
      s.z0 = s.hide.z
      s.x1 = x1
      s.z1 = z1
      s.phase = 'leap'
      sim.emit({ t: 'shaman', id: 'leap', unit: u.id, x: u.x, z: u.z })
      sim.emit({ t: 'awake', group: g.id, boss: '' })
      continue
    }
    const u = sim.get(s.unit)
    if (s.phase === 'leap') {
      const t = sim.time - s.t0
      if (t >= HEDGE_SHUT_S) for (const q of s.hedges) setHedge(sim, s, q, true)
      if (!u?.alive) { s.phase = 'fight'; continue }
      const f = Math.min(1, t / SHAMAN_LEAP.fly)
      u.x = s.x0 + (s.x1 - s.x0) * f
      u.z = s.z0 + (s.z1 - s.z0) * f
      u.stunt = { lift: Math.sin(f * Math.PI) * SHAMAN_LEAP.lift, flip: 0, pitch: (f - 0.5) * 0.5 }
      if (f < 1) continue
      u.stunt = undefined
      u.scripted = false
      u.carried = false
      u.truce = false
      u.anim = 'idle'
      u.animT = 0
      if (hero) { u.targetId = hero.id; u.facing = Math.atan2(hero.x - u.x, hero.z - u.z) }
      s.phase = 'fight'
      for (const q of s.hedges) setHedge(sim, s, q, true)
      sim.emit({ t: 'fx', id: 'slam', x: u.x, z: u.z, r: 1.5, color: '#7dbb5a' })
      sim.emit({ t: 'shaman', id: 'land', unit: u.id, x: u.x, z: u.z })
      continue
    }
    // The fight: over when the shaman is down. Its gnomes go with it, and the hedges wither.
    if (u?.alive) continue
    for (const m of sim.units) {
      if (!m.alive || m.kind !== SHAMAN_GNOME || m.group !== g.id) continue
      dealDamage(sim, null, m, m.s.maxHp * 10 + 50, { type: 'true', canCrit: false })
      sim.emit({ t: 'fx', id: 'summon', x: m.x, z: m.z, color: '#7dbb5a' })
    }
    for (const q of s.hedges) setHedge(sim, s, q, false)
    s.phase = 'done'
    sim.emit({ t: 'shaman', id: 'down', unit: s.unit, x: s.room.x, z: s.room.z })
  }
}
