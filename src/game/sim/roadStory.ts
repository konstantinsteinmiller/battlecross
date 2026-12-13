import { CELL } from './grid'
import { K_GROUND } from './zoneFeatures'
import { mulberry32 } from './rng'
import { plainStats } from './stats'
import type { DressPlan, Dresser } from './dressing'
import type { Sim } from './world'

/**
 * ─── The rest of the first level's story, told by what stands on its road (#254) ───
 *
 * After the robbed caravan (`fallen.ts`) and the digging under the road (`digging.ts`), the stretched first level's road says the
 * rest without a word:
 *
 *   • THE CROWNED SCRIBBLE (suggestion 7): a signpost just past the landing spot, three boards: a house under a sun (Sunford,
 *     behind), a tent (the camp ahead), and one broken and hanging by a nail with a red goblin face in a crown daubed over it;
 *   • THE RAIDERS' MARKS (suggestion 10, the owner's red hand): posts with the red hand and a rag past the cart toward the
 *     palisade, closer together nearer it, and on the palisade their trophies: the caravan guards' helmets hung on the logs, its
 *     blue pennant nailed upside down;
 *   • ONE LIVERY (suggestion 6): the caravan's blue pennant with Sunford's sun on the camp's wrecked wagon and over the cage, a
 *     guard's blue cloak left by the fire (and the sun on every grain sack, `setPieces.ts`);
 *   • THE ONE WHO STAYED (suggestion 9): the caravan's mule, still in harness, a bandit's hat on its head, grazing in the clearing
 *     before the palisade; when the hero comes near it lifts its head and brays, once, then goes back to its grass.
 *
 * Laid last of all, on a stream of its own (nothing else in the level moves for it): the posts and the signpost stand on a cell
 * each through the dresser (which takes either back if it would cut anything off); the rest blocks nothing.
 */

/** The mule's unit kind (its rig: the escort's cart, `gfx/rigs/creatures.ts`, with a bandit's hat). */
export const MULE_KIND = 'mule'
/** The hero this near (m): the mule lifts its head and brays. */
export const MULE_NOTICE_R = 5
/** How long its head stays up (s). */
export const MULE_LOOK_S = 2.6

/**
 * The mule and its cart are a body three metres long and one and a half wide (`gfx/rigs/creatures.ts` `buildCart`): two cells, end to
 * end, squared to the grid so the cells are exactly what is drawn (owner, 2026-12-12: the hero walked into the cart and through the
 * mule; its unit was a 0.6 m circle at its middle). The rig's middle lies this far behind the unit (m, along its facing).
 */
export const MULE_LEN_CELLS = 2
export const MULE_RIG_BACK = 0.075

export interface RoadStoryPlan {
  /** Where the mule's unit stands, its facing (a quarter turn: 0 looks down the map, +Z), and the two cells it and its cart block. */
  mule?: { x: number; z: number; a: number; cells: number[] }
  /** The signpost by the landing (#277: walked past, the cage's first cry may come though the dummy and the chest wait). */
  sign?: { x: number; z: number }
}

export interface MuleState { id: number; seen: boolean; t: number }

export interface RoadStoryCtx {
  seed: number
  w: number
  h: number
  solid: Uint8Array
  kind: Uint8Array
  sealed: Uint8Array
  /** Where the hero lands, and the road from there to the trapdoor's clearing (the hatch last). */
  start: { x: number; z: number }
  toHatch: ReadonlyArray<{ x: number; z: number }>
  /** The road from the hatch on to the palisade's gate (the gate last). */
  toGate: ReadonlyArray<{ x: number; z: number }>
  /** The cart across the long road. */
  cart?: { x: number; z: number }
  /** The clearing before the palisade (the four with the key fight in it). */
  gateClearing?: { x: number; z: number; r: number }
  /** The palisade: its gate, the side the hero comes from (a point there), its fence cells. */
  gate?: { x: number; z: number; from: { x: number; z: number }; fence: readonly number[] }
  /** The camp: its middle, its fire, the teachers' spots round it, the cage's cells. */
  camp?: { x: number; z: number; fire: { x: number; z: number }; spots: ReadonlyArray<{ x: number; z: number }>; cells: readonly number[] }
  /** Places nothing is laid on, each with its radius (m). */
  avoid: ReadonlyArray<{ x: number; z: number; r: number }>
}

const lengthOf = (road: ReadonlyArray<{ x: number; z: number }>): number => road.reduce((s, p, k) => (k ? s + Math.hypot(p.x - road[k - 1]!.x, p.z - road[k - 1]!.z) : 0), 0)

/** The point `d` metres along a road, and its way there. */
const along = (road: ReadonlyArray<{ x: number; z: number }>, d: number): { x: number; z: number; ux: number; uz: number } => {
  let left = Math.max(0, d)
  for (let k = 1; k < road.length; k++) {
    const a = road[k - 1]!
    const b = road[k]!
    const len = Math.hypot(b.x - a.x, b.z - a.z)
    if (len < 1e-3) continue
    const ux = (b.x - a.x) / len
    const uz = (b.z - a.z) / len
    if (left <= len || k === road.length - 1) { const t = Math.min(left, len); return { x: a.x + ux * t, z: a.z + uz * t, ux, uz } }
    left -= len
  }
  const p = road[road.length - 1]!
  return { x: p.x, z: p.z, ux: 0, uz: -1 }
}

/** How far along a road (m) its nearest point to (x, z) lies. */
const distAlong = (road: ReadonlyArray<{ x: number; z: number }>, x: number, z: number): number => {
  let best = Infinity
  let at = 0
  let walked = 0
  for (let k = 1; k < road.length; k++) {
    const a = road[k - 1]!
    const b = road[k]!
    const len = Math.hypot(b.x - a.x, b.z - a.z)
    if (len < 1e-3) continue
    const t = Math.max(0, Math.min(len, ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / len))
    const px = a.x + ((b.x - a.x) * t) / len
    const pz = a.z + ((b.z - a.z) * t) / len
    const d = Math.hypot(px - x, pz - z)
    if (d < best) { best = d; at = walked + t }
    walked += len
  }
  return at
}

/** The nearest distance (m) from (x, z) to a road. */
const offRoad = (road: ReadonlyArray<{ x: number; z: number }>, x: number, z: number): number => {
  let best = Infinity
  for (let k = 1; k < road.length; k++) {
    const a = road[k - 1]!
    const b = road[k]!
    const len2 = (b.x - a.x) ** 2 + (b.z - a.z) ** 2
    const t = len2 < 1e-6 ? 0 : Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / len2))
    best = Math.min(best, Math.hypot(a.x + (b.x - a.x) * t - x, a.z + (b.z - a.z) * t - z))
  }
  return best
}

export const placeRoadStory = (c: RoadStoryCtx, dresser: Dresser): RoadStoryPlan => {
  const { w, h, solid, kind, sealed } = c
  const rng = mulberry32((c.seed ^ 0x254f0a57) >>> 0)
  // The palisade and its gate were cut after the dresser was made: count the walkable ground as it is now.
  dresser.settle()
  const taken: Array<{ x: number; z: number; r: number }> = [...c.avoid]
  for (const p of dresser.pieces) taken.push({ x: p.x, z: p.z, r: p.cells.length ? 1.4 : 0.7 })
  const clear = (x: number, z: number, r: number): boolean => taken.every(t => Math.hypot(t.x - x, t.z - z) >= t.r + r)
  const open = (i: number, j: number): boolean => i >= 1 && j >= 1 && i < w - 1 && j < h - 1 && !solid[j * w + i] && kind[j * w + i] === K_GROUND && !sealed[j * w + i]
  /** Nothing tall between it and the camera (which looks north from the south): the cells in front of it are open. */
  const inView = (i: number, j: number): boolean => {
    for (let dj = 1; dj <= 3; dj++) for (let di = -1; di <= 1; di++) {
      const k = (j + dj) * w + i + di
      if (j + dj >= h || i + di < 0 || i + di >= w || solid[k]) return false
    }
    return true
  }
  /** Stand a one-cell piece at the side of a road, `d` metres along it: the side given first, a little along or further out. */
  const standBeside = (road: ReadonlyArray<{ x: number; z: number }>, d: number, kd: 'roadSign' | 'warnPost', side: number, a: (ux: number, uz: number, s: number) => number, views: readonly boolean[] = [true, false], verge = false): boolean => {
    const p = along(road, d)
    // In plain view if anywhere will do, else wherever it fits.
    for (const view of views) {
      for (const s of [side, -side]) {
        for (const slide of [0, 1.5, -1.5, 3]) {
          for (const off of verge ? [1.6, 2.0, 1.2, 2.4] : [2.3, 3.0, 3.8, 4.6, 5.5]) {
            const x = p.x - p.uz * off * s + p.ux * slide
            const z = p.z + p.ux * off * s + p.uz * slide
            const i = Math.floor(x / CELL)
            const j = Math.floor(z / CELL)
            if (!open(i, j) || (view && !inView(i, j)) || !clear((i + 0.5) * CELL, (j + 0.5) * CELL, 1.1)) continue
            if (!dresser.stand(kd, i, j, a(p.ux, p.uz, s), { clear: 0, verge })) continue
            taken.push({ x: (i + 0.5) * CELL, z: (j + 0.5) * CELL, r: 1.1 })
            return true
          }
        }
      }
    }
    return false
  }

  // ── The signpost, where the road leaves the landing's clearing (its boards face the camera; a = 0) ──
  const hatchLen = lengthOf(c.toHatch)
  let sign: { x: number; z: number } | undefined
  if (hatchLen > 12) {
    const side = rng() < 0.5 ? -1 : 1
    // Anywhere along those metres in plain view first; only then a spot the trees may hide.
    let placed = false
    for (const view of [true, false]) {
      for (const d of [7, 8.5, 5.5, 4.5, 3.5, 10, 11.5]) if (!placed && standBeside(c.toHatch, d, 'roadSign', side, () => 0, [view])) placed = true
      // …or on the road's outer edge, in front of the trees (the road keeps two cells of its three).
      if (view) for (const d of [7, 8.5, 5.5, 10]) if (!placed && standBeside(c.toHatch, d, 'roadSign', side, () => 0, [true], true)) placed = true
    }
    if (placed) { const t = taken[taken.length - 1]!; sign = { x: t.x, z: t.z } }
  }

  // ── The raiders' posts: from past the cart toward the palisade, closer together nearer it; three at most ──
  const gateLen = lengthOf(c.toGate)
  if (gateLen > 16) {
    const from = c.cart ? distAlong(c.toGate, c.cart.x, c.cart.z) + 7 : gateLen * 0.35
    const marks = [from, from + (gateLen - 5 - from) * 0.55, gateLen - 5].filter((d, k, all) => d < gateLen - 4 && (k === 0 || d - all[k - 1]! > 6))
    let side = rng() < 0.5 ? -1 : 1
    for (const d of marks) {
      // The post faces the camera, turned a little toward the road (a hand seen edge-on says nothing).
      const turn = (_ux: number, uz: number, s: number): number => Math.sign(uz * s || 1) * 0.35
      // In plain view beside the road, or on its outer edge, or wherever it fits.
      void (standBeside(c.toGate, d, 'warnPost', side, turn, [true]) || standBeside(c.toGate, d, 'warnPost', side, turn, [true], true) || standBeside(c.toGate, d, 'warnPost', side, turn, [false]))
      side = -side
    }
  }

  // ── The trophies on the palisade: two helmets and the upside-down pennant, on the logs nearest the gate, toward the road ──
  if (c.gate) {
    const g = c.gate
    const fx = g.from.x - g.x
    const fz = g.from.z - g.z
    const fl = Math.hypot(fx, fz) || 1
    const ox = fx / fl
    const oz = fz / fl
    const cells = g.fence
      .map(k => ({ x: ((k % w) + 0.5) * CELL, z: (Math.floor(k / w) + 0.5) * CELL }))
      .map(p => ({ ...p, d: Math.hypot(p.x - g.x, p.z - g.z), s: Math.sign((p.x - g.x) * oz - (p.z - g.z) * ox) }))
      .filter(p => p.d > 1.9 && p.d < 7)
      .sort((a, b) => a.d - b.d)
    // One each side of the gate where the fence runs both ways, the third the nearest left; a log apart at least.
    const pick: typeof cells = []
    const apart = (p: (typeof cells)[number]): boolean => pick.every(q => Math.hypot(q.x - p.x, q.z - p.z) > CELL * 0.9)
    for (const s of [-1, 1]) {
      const p = cells.find(q => q.s === s && apart(q))
      if (p) pick.push(p)
    }
    for (const p of cells) if (pick.length < 3 && !pick.includes(p) && apart(p)) pick.push(p)
    const face = Math.atan2(ox, oz)
    pick.forEach((p, q) => dresser.lay(q === 1 ? 'trophyPennant' : 'trophyHelm', p.x + ox * 0.22, p.z + oz * 0.22, face))
  }

  // ── One livery: the caravan's pennant on the camp's wreck and over the cage, a guard's cloak by the fire ──
  if (c.camp) {
    const camp = c.camp
    const wreck = dresser.pieces
      .filter((p): p is DressPlan => p.kind === 'wagon' && Math.hypot(p.x - camp.x, p.z - camp.z) < 14)
      .sort((a, b) => Math.hypot(a.x - camp.x, a.z - camp.z) - Math.hypot(b.x - camp.x, b.z - camp.z))[0]
    if (wreck) {
      const ca = Math.cos(wreck.a)
      const sa = Math.sin(wreck.a)
      dresser.lay('pennant', wreck.x + ca * 0.55 + sa * 1.0, wreck.z - sa * 0.55 + ca * 1.0, 0)
    }
    if (camp.cells.length) {
      const cs = camp.cells.map(k => ({ x: ((k % w) + 0.5) * CELL, z: (Math.floor(k / w) + 0.5) * CELL }))
      const back = cs.reduce((m, p) => (p.z < m.z || (p.z === m.z && p.x > m.x) ? p : m), cs[0]!)
      const right = cs.reduce((m, p) => (p.x > m.x ? p : m), cs[0]!)
      dresser.lay('pennant', right.x + 0.45, back.z - 0.5, 0)
    }
    for (let q = 0; q < 12; q++) {
      const a = (q / 12) * Math.PI * 2 + rng() * 0.3
      const x = camp.fire.x + Math.cos(a) * 1.35
      const z = camp.fire.z + Math.sin(a) * 1.35
      if (!open(Math.floor(x / CELL), Math.floor(z / CELL))) continue
      if (camp.spots.some(s => Math.hypot(s.x - x, s.z - z) < 1.0)) continue
      dresser.lay('guardCloak', x, z, a + Math.PI / 2)
      break
    }
  }

  // ── The mule: at the edge of the clearing before the palisade, as far off the road as that clearing goes ──
  let mule: RoadStoryPlan['mule']
  if (c.gateClearing) {
    const gc = c.gateClearing
    // Room round it, then as far off the road as the clearing goes; a crowded clearing takes a closer spot (a second, looser pass).
    // Squared to the grid, along the clearing's edge: its two cells are taken through the dresser (nothing is cut off by them).
    for (const [room, road] of [[1.6, 2.2], [1.2, 1.5], [0.9, 1.0]] as const) {
      if (mule) break
      const found: Array<{ i0: number; j0: number; q: number; x: number; z: number; s: number }> = []
      for (let n = 0; n < 24; n++) {
        const a = (n / 24) * Math.PI * 2
        for (const f of [0.75, 0.62, 0.88, 0.5, 0.95]) {
          const px = gc.x + Math.cos(a) * gc.r * f
          const pz = gc.z + Math.sin(a) * gc.r * f
          // Its facing: the quarter turn nearest the clearing's edge there (0: +Z, 1: +X, 2: −Z, 3: −X).
          const q = ((Math.round((a + Math.PI / 2) / (Math.PI / 2)) % 4) + 4) % 4
          const alongZ = q % 2 === 0
          const i0 = alongZ ? Math.floor(px / CELL) : Math.round(px / CELL) - 1
          const j0 = alongZ ? Math.round(pz / CELL) - 1 : Math.floor(pz / CELL)
          // The middle of its two cells.
          const x = (i0 + (alongZ ? 0.5 : 1)) * CELL
          const z = (j0 + (alongZ ? 1 : 0.5)) * CELL
          // Open ground under it and a cell all round (a way past it on every side).
          let ok = true
          for (let j = j0 - 1; j <= j0 + (alongZ ? 2 : 1) && ok; j++) for (let i = i0 - 1; i <= i0 + (alongZ ? 1 : 2) && ok; i++) if (!open(i, j)) ok = false
          if (!ok || !clear(x, z, room)) continue
          if (c.gate && Math.hypot(c.gate.x - x, c.gate.z - z) < 5) continue
          const s = Math.min(offRoad(c.toGate, x, z), 6)
          if (s < road) continue
          if (!found.some(o => o.i0 === i0 && o.j0 === j0 && o.q === q)) found.push({ i0, j0, q, x, z, s })
        }
      }
      found.sort((p, o) => o.s - p.s)
      for (const o of found) {
        const alongZ = o.q % 2 === 0
        const cells = dresser.hold(o.i0, o.j0, alongZ ? 1 : MULE_LEN_CELLS, alongZ ? MULE_LEN_CELLS : 1, { clear: 0 })
        if (!cells) continue
        const fa = o.q * (Math.PI / 2)
        mule = { x: o.x + Math.sin(fa) * MULE_RIG_BACK, z: o.z + Math.cos(fa) * MULE_RIG_BACK, a: fa, cells }
        taken.push({ x: o.x, z: o.z, r: 2.2 })
        // The sack it is eating from, split open in front of its nose.
        dresser.lay('grainSack', o.x + Math.sin(fa) * 1.95, o.z + Math.cos(fa) * 1.95, fa + 1)
        break
      }
    }
  }
  return { ...(mule ? { mule } : {}), ...(sign ? { sign } : {}) }
}

// ─── The sim ─────────────────────────────────────────────────────────────────

/** The mule, standing in its harness (an npc: nothing fights it, nothing pushes it). */
export const populateRoadStory = (sim: Sim, plan: RoadStoryPlan | undefined): void => {
  sim.mule = null
  sim.roadSign = plan?.sign ? { ...plan.sign } : null
  const m = plan?.mule
  if (!m) return
  const u = sim.addUnit({ kind: MULE_KIND, team: 0, rank: 'npc', level: 1, x: m.x, z: m.z, r: 0.6, h: 1.4, s: plainStats({ hp: 1000, dmg: 0, speed: 0 }), facing: m.a })
  u.x = u.px = m.x
  u.z = u.pz = m.z
  u.rooted = true
  u.anim = 'idle'
  sim.mule = { id: u.id, seen: false, t: 0 }
}

/** One step of the mule: the hero comes near, its head goes up (true that step: the mode plays the bray), then down again. */
export const stepMule = (sim: Sim, dt: number): boolean => {
  const m = sim.mule
  if (!m) return false
  const u = sim.get(m.id)
  if (!u) return false
  if (m.seen) {
    m.t += dt
    if (m.t >= MULE_LOOK_S && u.anim === 'cast') u.anim = 'idle'
    return false
  }
  const h = sim.hero.unit
  if (!h.alive || Math.hypot(h.x - u.x, h.z - u.z) > MULE_NOTICE_R) return false
  m.seen = true
  m.t = 0
  u.anim = 'cast'
  return true
}
