import { ALT_BEAR, ALT_RIVER, ALT_VISTAS } from '../data/altTutorial'
import { face } from './actors'
import { applyStatus } from './combat'
import { CELL } from './grid'
import { plainStats } from './stats'
import type { Unit } from './types'
import type { Sim } from './world'

/**
 * ─── The first level's optional bear (owner, 2026-12-16) ─────────────────────────────────────────────────────────────
 *
 * A she-bear asleep in her den on the river's north bank, her cub beside her: seen across the water from the road along the south
 * bank (the view leans over to her there, `ALT_VISTAS`), reached only by a corridor south out of the four-with-the-key's room, a
 * dead goblin or two and a dead wolf at its mouth. Nobody has to go: she is a side pack, off the level's count.
 *
 *   • asleep she lies down (`Unit.lie`), and while the hero is not in her den nothing reaches her or her cub (`Unit.truce`: an arrow
 *     from across the river is no way to wake her); she looks up only for a hero who can walk to her (`GroupState.walkWake`);
 *   • awake she gets up and fights: a mini-boss of twelve blows (`data/enemies.ts`, `denBear`);
 *   • her cub falls to one blow; killed while she lives, it sends her into a rage for `ALT_BEAR.rageS` seconds (more damage, quicker
 *     blows and feet);
 *   • her golden chest stands behind her (`interact.ts`, role `bear`: an uncommon ring of three Intelligence).
 *
 * The play stats' rows (`zoneMode`, `docs/poki-play-stats.md`): `bear-seen` (the hero stood at the water's edge under her den),
 * `bear-way` (he walked into her corridor), `bear-fight` (she woke), `bear-cub` (the cub killed while she lived), `bear-down` (she
 * fell), `bear-ring` (her chest opened). Plain state, saved with the visit (`snapshot.ts`).
 */

/** The den and the dead at its corridor's mouth (m). */
export interface BearPlan {
  corpses: Array<{ kind: string; x: number; z: number; a: number }>
  /** The rats on the way down (2026-12-17): where each sleeps, and the dead it gnaws at (m). */
  rats?: Array<{ x: number; z: number; cx: number; cz: number }>
  /** The den's middle and radius. */
  x: number
  z: number
  r: number
  /** A point a little way into the corridor: the hero past it is on his way to her. */
  way: { x: number; z: number }
}

export interface BearState {
  bear: number
  cub: number
  group: number
  /** What has been said of it (each once): seen from the bank, the corridor walked into, she woke, the cub fell, she fell. */
  seen: boolean
  way: boolean
  woke: boolean
  raged: boolean
  down: boolean
  /** The den's middle and radius, and the corridor's point (m). */
  x: number
  z: number
  r: number
  wx: number
  wz: number
  /** The rats gnawing at the dead on the way down: each one's unit, its corpse (m), and the time to its next bite (s). */
  rats?: Array<{ id: number; cx: number; cz: number; t: number }>
}

export const BEAR_KIND = 'denBear'
/** A rat bites this often (s), the bite itself this long. */
const GNAW_S = 1.15
const BITE_S = 0.4
export const CUB_KIND = 'bearCub'
/** Getting up takes this long (s). */
const RISE_S = 0.7
/** The hero this near the corridor's point (m) is on his way to her. */
const WAY_M = 2.6
/** The view's lean under the den (the vistas' last): the hero within it, on the south bank, has her in the picture. */
const VIEW = ALT_VISTAS[ALT_VISTAS.length - 1]!

/** Lay the dead at the corridor's mouth and put the she-bear and her cub to sleep where the plan has them. */
export const populateBear = (sim: Sim, plan: BearPlan | undefined): void => {
  sim.bear = null
  if (!plan) return
  for (const c of plan.corpses) {
    const u = sim.addUnit({ kind: c.kind, team: 0, rank: 'npc', level: 1, x: c.x, z: c.z, r: 0.3, h: 0.4, s: plainStats({ hp: 1000, dmg: 0, speed: 0 }), facing: c.a })
    u.x = u.px = c.x
    u.z = u.pz = c.z
    u.rooted = true
    u.passable = true
    u.truce = true
    u.corpse = true
    // A goblin lies on his face; a wolf on its side.
    if (c.kind === 'wolf') u.lie = 1
    else u.wounded = { pose: 'prone', t: 60, wave: -1, talk: -1 }
  }
  // The rats on the way down: the side packs of one standing where the plan has them.
  const rats = (plan.rats ?? []).flatMap((r, k) => {
    const u = sim.units.find(q => q.kind === 'strayRat' && q.alive && Math.hypot(q.x - r.x, q.z - r.z) < 1.2)
    if (!u) return []
    // At its dead's side, where the plan has it (a pack's spawn spreads its members a little).
    u.x = u.px = u.homeX = r.x
    u.z = u.pz = u.homeZ = r.z
    face(u, r.cx, r.cz)
    return [{ id: u.id, cx: r.cx, cz: r.cz, t: 0.3 + k * 0.45 }]
  })
  const g = sim.sideGroups.find(q => q.members.some(id => sim.get(id)?.kind === BEAR_KIND))
  if (!g) return
  const bear = g.members.map(id => sim.get(id)).find(u => u?.kind === BEAR_KIND)
  const cub = g.members.map(id => sim.get(id)).find(u => u?.kind === CUB_KIND)
  if (!bear || !cub) return
  const put = (u: Unit, x: number, z: number, a: number): void => {
    u.x = u.px = u.homeX = x
    u.z = u.pz = u.homeZ = z
    u.facing = a
    u.lie = 1
    u.truce = true
  }
  // Both face the river (down the screen), the cub curled against her side.
  put(bear, ALT_BEAR.bear.i * CELL, ALT_BEAR.bear.j * CELL, 0.15)
  put(cub, ALT_BEAR.cub.i * CELL, ALT_BEAR.cub.j * CELL, 0.6)
  sim.bear = { bear: bear.id, cub: cub.id, group: g.id, seen: false, way: false, woke: false, raged: false, down: false, x: plan.x, z: plan.z, r: plan.r, wx: plan.way.x, wz: plan.way.z, rats }
}

/** The rats at the dead: asleep (their pack not yet woken), each bites at its corpse, now and then. */
const gnaw = (sim: Sim, b: BearState, dt: number): void => {
  for (const r of b.rats ?? []) {
    const u = sim.get(r.id)
    if (!u?.alive || u.awake || u.action) continue
    r.t -= dt
    if (r.t > 0) {
      if (u.anim === 'attack' && u.animT >= BITE_S) { u.anim = 'idle'; u.animT = 0 }
      continue
    }
    r.t = GNAW_S + sim.rng() * 0.5
    face(u, r.cx, r.cz)
    u.anim = 'attack'
    u.animT = 0
  }
}

/** Is the hero in her den (its disc, and the ground before it down to the water)? */
export const inDen = (b: BearState, x: number, z: number): boolean => Math.hypot(x - b.x, z - b.z) <= b.r + 1 && z <= (ALT_RIVER.j - ALT_RIVER.half) * CELL

/** Every step of the sim. */
export const stepBear = (sim: Sim, dt: number): void => {
  const b = sim.bear
  if (!b) return
  gnaw(sim, b, dt)
  const g = sim.groupById(b.group)
  const bear = sim.get(b.bear)
  const cub = sim.get(b.cub)
  const h = sim.hero.unit
  if (!g || !bear) return
  const say = (id: 'seen' | 'way' | 'wake' | 'rage' | 'down', u: Unit): void => sim.emit({ t: 'bear', id, x: u.x, z: u.z })
  // The rows: seen from the bank, the corridor walked into.
  if (!b.seen && h.alive && bear.alive && Math.hypot(h.x - VIEW.i * CELL, h.z - VIEW.j * CELL) <= VIEW.r * CELL && h.z > (ALT_RIVER.j + ALT_RIVER.half) * CELL) { b.seen = true; say('seen', bear) }
  if (!b.way && h.alive && Math.hypot(h.x - b.wx, h.z - b.wz) <= WAY_M) { b.way = true; say('way', h) }
  const home = h.alive && inDen(b, h.x, h.z)
  for (const u of [bear, cub]) {
    if (!u?.alive) continue
    if (!g.awake) {
      // Asleep: lying down, out of reach of all but a hero in the den.
      u.lie = 1
      if (home) delete u.truce
      else u.truce = true
    } else {
      delete u.truce
      if (u.lie) { u.lie = Math.max(0, u.lie - dt / RISE_S); if (!u.lie) delete u.lie }
    }
  }
  if (g.awake && !b.woke) { b.woke = true; say('wake', bear) }
  // The cub killed while she lives: her rage.
  if (cub && !cub.alive && bear.alive && !b.raged) {
    b.raged = true
    applyStatus(sim, bear, 'enrage', ALT_BEAR.rageS, ALT_BEAR.rage, cub)
    applyStatus(sim, bear, 'haste', ALT_BEAR.rageS, 0.3, cub, { quiet: true })
    sim.emit({ t: 'fx', id: 'roar', x: bear.x, z: bear.z, r: 6, color: '#e0563a' })
    say('rage', bear)
  }
  if (!bear.alive && !b.down) { b.down = true; say('down', bear) }
}
