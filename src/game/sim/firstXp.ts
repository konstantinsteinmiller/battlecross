import { ALT_AMBUSH_KINDS, AMBUSH_WOLVES } from '../data/altTutorial'
import { ENEMY_BY_ID, RANK_REWARD } from '../data/enemies'
import { killXp, xpToNext } from '../data/progression'
import type { Unit } from './types'
import type { Sim } from './world'

/** The shaman in the grass (`shaman.ts`, not imported: that module needs `combat.ts`, which needs this one). */
const SHAMAN_KIND = 'grassShaman'

/**
 * ─── The first level's two level-ups (owner, 2026-12-12) ─────────────────────────────────────────────────────────
 *
 * On the stretched first level the hero's first level-up (level 2) comes with the second of the two archers on the ledge over the
 * bridge (#279, `gorge.ts`: the skill he was just handed pays at once), or, for a hero who walked on past them, with the second
 * of the trapdoor's three raiders as it did before, in the middle of the first fight that presses him; and level 3 exactly as the
 * last of the Chief's crew falls, when he has beaten everyone on the way (the archers on the ledge are not asked for: nobody is
 * sent back to them). Nothing in between takes him there early.
 *
 * What a kill pays is still the formula's (`killXp`), scaled so the road adds up: the kills up to the second raider share level 1's
 * bar, every kill after it shares level 2's. The two milestones then top the bar up to the point (the rounding's few points), and a
 * kill before one never fills it. A hero who walked past a pack reaches the Chief with less and levels later, in the next place.
 *
 * Stateless (a saved visit needs nothing): the shares are counted from the visit's own packs, and the phase is the hero's level.
 */

const shares = new WeakMap<Sim, { a: number; b: number }>()

const worth = (kind: string, level: number, heroLevel: number): number => {
  const def = ENEMY_BY_ID[kind]
  return def ? killXp(level, RANK_REWARD[def.rank] * def.reward, heroLevel) : 0
}

/** The level's raiders: the trapdoor's group's own foes (not the wolves that pounce after them). */
const isRaider = (sim: Sim, u: Unit): boolean => !!sim.groupById(u.group)?.ambush && ALT_AMBUSH_KINDS.includes(u.kind)

/** Is this the stretched first level with its trapdoor: the plan applies. */
export const firstXpOn = (sim: Sim): boolean => sim.firstXp && sim.groups.some(g => !!g.ambush)

const sharesOf = (sim: Sim): { a: number; b: number } => {
  let s = shares.get(sim)
  if (s) return s
  const L = sim.level
  let a = 0
  let b = 0
  const trap = sim.groups.findIndex(g => !!g.ambush)
  sim.groups.forEach((g, k) => {
    if (g.shaman) { a += worth(SHAMAN_KIND, L, 1); return }
    if (g.ambush) {
      g.ambush.kinds.forEach((kind, n) => { if (n < 2) a += worth(kind, L, 1); else b += worth(kind, L, 2) })
      for (const w of AMBUSH_WOLVES) b += worth(w.kind, L, 2)
      return
    }
    for (const id of g.members) {
      const u = sim.get(id)
      if (!u) continue
      if (k < trap) a += worth(u.kind, u.level, 1)
      else b += worth(u.kind, u.level, 2)
    }
  })
  for (const g of sim.sideGroups) if (g.post) for (const id of g.members) { const u = sim.get(id); if (!u) continue; if (g.gorge) a += worth(u.kind, u.level, 1); else b += worth(u.kind, u.level, 2) }
  s = { a: a > 0 ? xpToNext(1) / (a * sim.xpMul) : 1, b: b > 0 ? xpToNext(2) / (b * sim.xpMul) : 1 }
  shares.set(sim, s)
  return s
}

/** Everyone on the way is beaten and the Chief's crew with them (`u` is the kill being paid). */
const allDown = (sim: Sim, u: Unit): boolean => {
  const fin = sim.groupById(u.group)
  if (!fin?.finale || fin.members.some(id => id !== u.id && sim.get(id)?.alive)) return false
  for (const g of sim.groups) if (!g.finale && !g.cleared) return false
  for (const g of sim.sideGroups) if (g.post && !g.gorge && !g.cleared) return false
  return true
}

/** What the kill of `u` pays the hero on the first level, from what the formula gives (`raw`, the level's multiplier already in). */
export const firstXp = (sim: Sim, u: Unit, raw: number): number => {
  const h = sim.hero
  if (!h || !firstXpOn(sim) || raw <= 0 || h.level > 2) return raw
  const s = sharesOf(sim)
  const left = xpToNext(h.level) - h.xpInto
  if (h.level === 1) {
    // The second of the ledge's two archers.
    const gg = sim.groupById(u.group)
    if (gg?.gorge && gg.members.every(id => { const m = sim.get(id); return !m || !m.alive || m === u })) return Math.max(1, left)
    if (isRaider(sim, u)) {
      const g = sim.groupById(u.group)!
      const down = g.members.filter(id => { const m = sim.get(id); return (!m || !m.alive || m === u) && (!m || ALT_AMBUSH_KINDS.includes(m.kind)) }).length
      if (down >= 2) return Math.max(1, left)
    }
    return Math.max(0, Math.min(Math.round(raw * s.a), left - 1))
  }
  if (allDown(sim, u)) return Math.max(1, left)
  return Math.max(0, Math.min(Math.round(raw * s.b), left - 1))
}

/** Experience that is not a kill's (the rune plates' fifth of a bar): on the first level it never fills the bar by itself, so the
 *  two level-ups stay where they are. */
export const firstXpGift = (sim: Sim, amount: number): number => {
  const h = sim.hero
  if (!h || !firstXpOn(sim) || h.level > 2) return amount
  return Math.max(0, Math.min(amount, xpToNext(h.level) - h.xpInto - 1))
}

