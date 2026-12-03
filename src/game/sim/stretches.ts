import type { ZoneDef } from '../data/zones'
import { ENEMY_BY_ID } from '../data/enemies'
import { CELL } from './grid'
import type { Rng } from './rng'
import { K_GROUND, type OptionalPackPlan } from './zoneFeatures'

/**
 * ─── The stretches between the camps (#playtest-weakspots) ──────────────────
 *
 * A zone used to be its clearings, nearly touching: one camp's fight, then the next one's. Now a short way runs between each two
 * (`STRETCH` in `zoneGen.ts`), wide enough to fight in, and on it stands a small pack of the place's plainest foes: two or three of
 * them, two levels below the camps (`SNACK_LEVELS`), a taste of a fight on the way rather than another camp. They are side packs (`optionalPacks`): they never count toward the
 * zone's "camps beaten", their chests are nobody's, and they notice only who walks up to them (`SIDE_AGGRO`).
 */

/** Where a stretch's small pack stands (cells), and the clearing its way leads to (1..n). */
export interface StretchSite { i: number; j: number; k: number }

/** The plain foes a stretch's pack is made of: never a set piece's own kind (the healer, the bomber, the shield, a walking tree). */
const NOT_A_SNACK: ReadonlySet<string> = new Set(['goblinShaman', 'bombGoblin', 'shieldBrute', 'treant', 'goblinOverseer'])
/** Levels a small pack stands below the place's camps: a taste of a fight on the way, never the one that ends a run. */
export const SNACK_LEVELS = -2
/** Metres a small pack keeps from another side pack, a plate or a chest. */
const KEEP_CLEAR = 4.5

/** The kinds a zone's small packs are drawn from: its plain ones, weighted as the zone weights them. */
export const snackKinds = (def: ZoneDef): ZoneDef['kinds'] => {
  const plain = def.kinds.filter(k => ENEMY_BY_ID[k.kind]?.rank === 'normal' && !NOT_A_SNACK.has(k.kind))
  return plain.length ? plain : def.kinds.slice(0, 1)
}

const pick = (rng: Rng, kinds: ZoneDef['kinds']): string => {
  let total = 0
  for (const k of kinds) total += k.w
  let r = rng() * total
  for (const k of kinds) {
    r -= k.w
    if (r <= 0) return k.kind
  }
  return kinds[0]!.kind
}

/**
 * A laid shape's site between clearings `k - 1` and `k` (cells): the open cell of its road nearest the half-way point, at least two
 * cells clear of every clearing's rim and on dry ground. Null when the two lie too close for a stretch between them.
 */
export const siteOnRoad = (
  cs: ReadonlyArray<{ i: number; j: number; r: number }>, k: number, w: number, h: number,
  solid: Uint8Array, trail: Uint8Array, water: readonly number[]
): { i: number; j: number } | null => {
  const a = cs[k - 1]!
  const b = cs[k]!
  const wet = new Set(water)
  const mi = (a.i + b.i) / 2
  const mj = (a.j + b.j) / 2
  let best: { i: number; j: number } | null = null
  let bd = 7
  for (let j = Math.floor(mj - 7); j <= Math.ceil(mj + 7); j++) {
    for (let i = Math.floor(mi - 7); i <= Math.ceil(mi + 7); i++) {
      if (i < 3 || j < 3 || i >= w - 3 || j >= h - 3) continue
      const k = j * w + i
      if (solid[k] || !trail[k] || wet.has(k)) continue
      if (cs.some(c => Math.hypot(i - c.i, j - c.j) < c.r + 2)) continue
      const d = Math.hypot(i - mi, j - mj)
      if (d < bd) { bd = d; best = { i, j } }
    }
  }
  return best
}

/**
 * The stretches' small packs, on their own stream: two of the place's plain foes, sometimes three. A site that a feature has taken
 * since (water, a plate, a chest, another side pack close by) is left empty.
 */
export const appetizerPacks = (
  def: ZoneDef, sites: readonly StretchSite[], g: { w: number; solid: Uint8Array; kind: Uint8Array; sealed: Uint8Array },
  taken: ReadonlyArray<{ x: number; z: number }>, rng: Rng
): OptionalPackPlan[] => {
  const kinds = snackKinds(def)
  const out: OptionalPackPlan[] = []
  for (const s of sites) {
    const k = s.j * g.w + s.i
    // Rolled whatever becomes of the site, so one site's fate never shifts the next one's foes.
    const n = rng() < 0.4 ? 3 : 2
    const pack = Array.from({ length: n }, () => pick(rng, kinds))
    if (g.solid[k] || g.kind[k] !== K_GROUND || g.sealed[k]) continue
    const x = (s.i + 0.5) * CELL
    const z = (s.j + 0.5) * CELL
    if ([...taken, ...out].some(q => Math.hypot(q.x - x, q.z - z) < KEEP_CLEAR)) continue
    out.push({ x, z, r: 2.4 * CELL, kinds: pack, levelOffset: SNACK_LEVELS, champion: false, snack: true })
  }
  return out
}
