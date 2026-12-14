import { MENTOR_NPC } from '../data/mentor'
import { ENEMY_BY_ID } from '../data/enemies'
import { CELL, isSolidAt, nearestOpen } from '../sim/grid'
import { face, setGoal, walk } from '../sim/actors'
import { mulberry32 } from '../sim/rng'
import { heroPastDummy } from './dummy'
import { cageCryDue, heroInTrouble } from '../sim/camp'
import { gorgeBusy, gorgeTaught } from '../sim/gorge'
import { plainStats } from '../sim/stats'
import type { Sim } from '../sim/world'
import type { Unit } from '../sim/types'

/**
 * ─── The road teacher's entrance (roadmap #136) ──────────────────────────────
 *
 * In the opening fight, a moment after the first pack (the two goblins) is
 * down, a stranger walks in from the top edge of the screen to the place the
 * goblins fell and stays there: Nettle Quickhand, who teaches the Shadow's
 * first skill, the teleport. The hero may talk to her or walk on; nothing
 * waits on her. This is a scene beat, like the straw dummy (`dummy.ts`): the
 * sim only stands her up and walks her; her words, her window and her gift
 * are the dialogue's and the trainer screen's.
 *
 * Deterministic and dice-free: a fixed delay, a fixed walk, no `sim.rng`, so
 * a seed's fights fall exactly as they did before she existed. She is a unit
 * of the `npc` rank (never a target, never hurt), found again by her NPC id,
 * so a saved visit that restored her needs no state of its own.
 */

/** Seconds of quiet after the first pack falls before she is seen (#271 had her at once, 0.3 s; after the goblin rush of #277 the
 *  owner saw her "mid-fight with the goblins": now a breath after the last of them, with no fight on the hero or about to be, and
 *  after the cut to the cages when that is owed, which comes at three seconds). */
export const MENTOR_DELAY = 3.5
/** How long, at most, she lets the cage's first cry and its cut go first (s, after her own quiet). */
export const MENTOR_CAGE_WAIT = 8
/** How far above her place (toward the top of the screen) she starts, at most. */
export const MENTOR_ENTRY = 15
/** …and at least this far, or she steps in on the spot instead. */
const ENTRY_MIN = 7
/** Her walking speed, m/s. */
const SPEED = 3.6
/** The walk is given up (she is simply there) after this long. */
const WALK_MAX = 14
/** (Before #playtest-weakspots #3 a hero this far from her had walked on and lost the cue; the cue now waits for him.) */
export const MENTOR_LEFT = 26
/** The shadow-violet of her class (the puffs). */
const COLOR = '#9c7bff'
/** A unit rolls two dice as it is born: hers come from a stream of her own. */
const SALT = 0x5ad0e1f7

export type MentorBeat = 'wait' | 'walk' | 'stand'

/**
 * The stretched first level (owner's batch of 2026-12-05): she comes after the raiders of the trapdoor, not the first pack, and walks
 * straight up to the hero to offer her skill: in from the top edge of the picture, or the bottom one when he stands by the cart across
 * the road (it would be in her way from the top). The group whose fall brings her: the ambush's, else the first pack.
 */
const cueGroup = (sim: Sim): number => {
  if (states.get(sim)?.post) return 0
  const k = sim.groups.findIndex(g => !!g.ambush)
  return k >= 0 ? k : 0
}
/** She walks up to the hero (the stretched level) and stops this far short of him, on her side. */
const BESIDE = 1.7
/** The hero this near the cart (m): she does not come down past it from the top. */
const CART_NEAR = 8
/**
 * Her ways in to the hero (the stretched level), in the order tried, each with how far out she starts (m). The view sees about
 * 8 m up the screen from the hero, 7 m to each side and only 4.5 m down: from the top or a side she is seen walking for most of
 * the way, from the bottom for under a second (owner, 2026-12-05: "Nettle appears out of nowhere, the player does not see her
 * walking up"). The bottom is the last resort; a way with less than `ENTRY_MIN` of open ground is passed over.
 */
const WAYS_IN: ReadonlyArray<{ x: number; z: number; d: number; top?: true }> = [
  { x: 0, z: -1, d: 10.5, top: true },
  { x: -0.5, z: -0.87, d: 10.5, top: true },
  { x: 0.5, z: -0.87, d: 10.5, top: true },
  { x: -1, z: 0, d: 9.5 },
  { x: 1, z: 0, d: 9.5 },
  { x: -0.8, z: -0.6, d: 10 },
  { x: 0.8, z: -0.6, d: 10 },
  { x: -0.7, z: 0.7, d: 8 },
  { x: 0.7, z: 0.7, d: 8 },
  { x: 0, z: 1, d: 7.5 }
]
/**
 * Since 2026-12-12 (the owner's rework of the first rooms) she is in the level from its first frame: she stands in the corridor
 * past the two goblins' room (`MENTOR_POST_AT` of the way to the shaman's grass) and sets off toward the hero only once the two
 * goblins are down or he has walked up to within `MENTOR_POST_NEAR` of her, never into a fight.
 */
export const MENTOR_POST_AT = 0.45
export const MENTOR_POST_NEAR = 7.5
/**
 * Since 2026-12-14 (#279) her post is behind the crates past the bridge (`GorgePlan.nettle`), out of the arrows' ground, and she
 * keeps to it while the archers shoot: she sets off once the scene has had its say (`gorgeTaught`) or the hero has come up to
 * within this far of her (m), never while a volley is drawn or in the air. The volleys hold their breath while she is on her way
 * and for this long after (s; the scene keeps it up while her card is due).
 */
export const MENTOR_GORGE_NEAR = 3.4
export const MENTOR_GORGE_HUSH_S = 2.5

/** Her card opens this long after she has stopped beside the hero and turned to him (s): seen standing there first. */
export const MENTOR_OFFER_WAIT_S = 1.2

interface MentorState {
  beat: MentorBeat
  /** She walks up to the hero himself (`cueGroup` is the ambush's): the way she comes from (a unit vector, hero to her start). */
  toHero?: { x: number; z: number }
  /** Seconds in the beat (in `wait`: since the pack fell). */
  t: number
  /** Her place. */
  x: number
  z: number
  /** The hero has walked on (the next pack woke, or he is far away). */
  left: boolean
  /** Seconds to the next try at the way, when she is held up. */
  retry: number
  /** She waits here from the level's start (`MENTOR_POST_AT`). */
  post?: { x: number; z: number }
}

const states = new WeakMap<Sim, MentorState>()

/** Arm the beat for this visit (the tutorial visit only). */
export const armMentor = (sim: Sim, o: { post?: boolean } = {}): void => {
  const post = o.post ? postOf(sim) : null
  states.set(sim, { beat: 'wait', t: 0, x: 0, z: 0, left: false, retry: 0, ...(post ? { post } : {}) })
}

/** Her post in the corridor between the two goblins' room and the shaman's (null where the level has no such rooms). */
const postOf = (sim: Sim): { x: number; z: number } | null => {
  if (sim.gorge && !isSolidAt(sim.grid, sim.gorge.plan.nettle.x, sim.gorge.plan.nettle.z)) return { ...sim.gorge.plan.nettle }
  const a = sim.groups[0]
  const b = sim.groups[1]
  if (!a || !b?.shaman) return null
  const shut = new Set(b.shaman.hedges.flatMap(h => h.cells))
  const out: [number, number] = [0, 0]
  for (const at of [MENTOR_POST_AT, MENTOR_POST_AT - 0.08, MENTOR_POST_AT + 0.08, MENTOR_POST_AT - 0.16]) {
    let x = a.x + (b.x - a.x) * at
    let z = a.z + (b.z - a.z) * at
    if (isSolidAt(sim.grid, x, z)) {
      if (!nearestOpen(sim.grid, x, z, out, 4)) continue
      x = out[0]
      z = out[1]
    }
    if (shut.has(Math.floor(z / CELL) * sim.grid.w + Math.floor(x / CELL))) continue
    return { x, z }
  }
  return null
}

/** Where she waits from the level's start (the scene shows her at once); null when she walks in the old way. */
export const mentorPost = (sim: Sim): { x: number; z: number } | null => states.get(sim)?.post ?? null

/** Where the beat is; null when it was never armed. */
export const mentorBeat = (sim: Sim): MentorBeat | null => states.get(sim)?.beat ?? null

/** She, once she is in the scene. */
export const mentorUnit = (sim: Sim): Unit | null => {
  for (const u of sim.units) if (u.alive && u.npc === MENTOR_NPC) return u
  return null
}

/** She was moved (the shadowstep): the walk to her place goes on from where she is, standing or walking, with no stop. */
export const mentorResume = (sim: Sim): void => {
  const s = states.get(sim)
  const u = mentorUnit(sim)
  if (!s || !u) return
  if (Math.hypot(s.x - u.x, s.z - u.z) < 0.6) return
  if (s.beat === 'stand') { s.beat = 'walk'; s.t = 0 }
  if (s.beat === 'walk') { u.hasGoal = false; u.path.length = 0; setGoal(sim, u, s.x, s.z) }
}

/** She has walked up to the hero himself (the stretched first level) and stands beside him: her offer is due. */
export const mentorBeside = (sim: Sim): boolean => {
  const s = states.get(sim)
  return !!s && !!s.toHero && s.beat === 'stand'
}

/** She stands in the scene and the hero has not walked on: the goal is her. */
export const mentorCue = (sim: Sim): boolean => {
  const s = states.get(sim)
  return !!s && s.beat === 'stand' && !s.left && !sim.ended
}

/**
 * Where she waits: the place the first pack stood (where its goblins fell),
 * a little further back when the hero happens to stand on it.
 */
const placeOf = (sim: Sim, side?: { x: number; z: number }): { x: number; z: number } | null => {
  const g = sim.groups[0]
  if (!g) return null
  const hero = sim.hero.unit
  let x = g.x
  let z = g.z
  // Up to the hero himself: beside him on the side she comes from.
  if (side) { x = hero.x + side.x * BESIDE; z = hero.z + side.z * BESIDE }
  else if (Math.hypot(hero.x - x, hero.z - z) < 1.8) z -= 2
  if (isSolidAt(sim.grid, x, z)) {
    const out: [number, number] = [x, z]
    if (!nearestOpen(sim.grid, x, z, out, 5)) return null
    x = out[0]
    z = out[1]
  }
  return { x, z }
}

/** Tilts from straight up the screen, tried in this order. */
const TILTS = [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9]

/**
 * The far end of her walk: up the screen from her place as far as the ground
 * is open, leaning off straight up only when a wall stands in the way.
 */
const entryOf = (sim: Sim, x: number, z: number, from: 1 | -1 = -1): { x: number; z: number } | null => {
  let best: { x: number; z: number } | null = null
  let bestD = 0
  for (const tilt of TILTS) {
    const dx = Math.sin(tilt)
    const dz = Math.cos(tilt) * from
    let reach = 0
    for (let d = CELL * 0.5; d <= MENTOR_ENTRY; d += CELL * 0.5) {
      if (isSolidAt(sim.grid, x + dx * d, z + dz * d)) break
      reach = d
    }
    if (reach > bestD + 0.01) { bestD = reach; best = { x: x + dx * reach, z: z + dz * reach } }
    // Straight up with room to spare: no need to look further.
    if (bestD >= MENTOR_ENTRY - CELL) break
  }
  return bestD >= ENTRY_MIN ? best : null
}

/** How far open ground runs from (x, z) along (dx, dz), up to `max` (m). */
const reachAlong = (sim: Sim, x: number, z: number, dx: number, dz: number, max: number): number => {
  let reach = 0
  for (let d = CELL * 0.5; d <= max; d += CELL * 0.5) {
    if (isSolidAt(sim.grid, x + dx * d, z + dz * d)) break
    reach = d
  }
  return reach
}

/**
 * Her way in to the hero (the stretched level): the first of `WAYS_IN` with room to walk, from the hero's own place (not from
 * the top past the cart when he stands by it); null when none has.
 */
const wayIn = (sim: Sim): { x: number; z: number; from: { x: number; z: number } } | null => {
  const hero = sim.hero.unit
  const cart = sim.cart
  const byCart = !!cart && !cart.open && Math.hypot(cart.x - hero.x, cart.z - hero.z) < CART_NEAR && cart.z < hero.z
  for (const w of WAYS_IN) {
    if (w.top && byCart) continue
    const l = Math.hypot(w.x, w.z)
    const dx = w.x / l
    const dz = w.z / l
    const reach = reachAlong(sim, hero.x, hero.z, dx, dz, w.d)
    if (reach < ENTRY_MIN + BESIDE) continue
    return { x: dx, z: dz, from: { x: hero.x + dx * reach, z: hero.z + dz * reach } }
  }
  return null
}

const puff = (sim: Sim, x: number, z: number): void => {
  sim.emit({ t: 'fx', id: 'blink', x, z, unit: 0, color: COLOR })
}

/** Stand her up at `at`, facing the way she will walk. */
const arrive = (sim: Sim, at: { x: number; z: number }): Unit => {
  let u!: Unit
  sim.withStream(mulberry32((sim.seed ^ SALT) >>> 0), () => {
    u = sim.addUnit({
      kind: 'sfShadow', team: 0, rank: 'npc', level: 1, x: at.x, z: at.z, r: 0.5, h: 1.45,
      s: plainStats({ hp: 1000, dmg: 0, speed: SPEED }), facing: 0, npc: MENTOR_NPC
    })
  })
  u.x = u.px = at.x
  u.z = u.pz = at.z
  return u
}

/** Every step. Returns the beat's new state when it changes this step, else null. */
export const stepMentor = (sim: Sim, dt: number): MentorBeat | null => {
  const s = states.get(sim)
  // Once the opening is won and its camp waits (#156), the camp walks her to its fire (`sim/camp.ts`).
  if (!s || sim.ended === 'defeat' || (sim.ended === 'victory' && sim.camp)) return null
  const hero = sim.hero.unit
  let u = mentorUnit(sim)
  // A shadow the hero walks through: she stands beside him, often in the one way on (`Unit.passable`).
  if (u) u.passable = true

  if (s.beat === 'wait' && s.post) {
    // At her post from the first frame (a saved visit gave her back where she stood), turned to the hero.
    if (!u) u = arrive(sim, s.post)
    u.anim = 'idle'
    u.vx = u.vz = 0
    face(u, hero.x, hero.z)
    if (sim.ended || !hero.alive) return null
    const l = Math.hypot(u.x - hero.x, u.z - hero.z)
    // The bridge's scene first (#279): she waits behind the crates and never walks out under the arrows.
    const gorge = sim.gorge && sim.gorge.phase !== 'over' ? sim.gorge : null
    if (gorge && ((!gorgeTaught(sim) && l > MENTOR_GORGE_NEAR) || gorgeBusy(sim))) return null
    if (!sim.groups[0]?.cleared && l > MENTOR_POST_NEAR) return null
    // Never into a fight, nor while the view is away.
    if (heroInTrouble(sim) || sim.cutAway) return null
    s.toHero = l > 0.01 ? { x: (u.x - hero.x) / l, z: (u.z - hero.z) / l } : { x: 0, z: -1 }
    const spot = placeOf(sim, s.toHero)
    s.x = spot?.x ?? u.x
    s.z = spot?.z ?? u.z
    s.t = 0
    if (gorge) gorge.hush = MENTOR_GORGE_HUSH_S
    if (!spot || l < BESIDE + 0.8) { s.beat = 'stand'; return s.beat }
    setGoal(sim, u, s.x, s.z)
    s.beat = 'walk'
    return s.beat
  }

  if (s.beat === 'wait') {
    // A saved visit gave her back: pick the beat up where she stands.
    if (u) {
      s.x = u.hasGoal ? u.goalX : u.x
      s.z = u.hasGoal ? u.goalZ : u.z
      s.beat = Math.hypot(u.x - s.x, u.z - s.z) > 0.6 ? 'walk' : 'stand'
      s.t = 0
      if (s.beat === 'walk') setGoal(sim, u, s.x, s.z)
      return s.beat
    }
    const cue = cueGroup(sim)
    if (!sim.groups[cue]?.cleared || sim.ended || !hero.alive) return null
    // Not before the hero is past the training dummy's line: she comes to a hero who has walked on, not one still at the start.
    if (cue === 0 && !heroPastDummy(sim)) return null
    // A fight on him (a goblin of the rush still up, another pack he has walked into): the quiet starts again after it.
    if (heroInTrouble(sim) || sim.units.some(q => q.rush && q.alive)) { s.t = 0; return null }
    s.t += dt
    // The view is away on the cut to the cages (or it is owed): she comes a second after it is back.
    if (sim.cutAway) { s.t = Math.min(s.t, MENTOR_DELAY - 1); return null }
    // The cut is about to be owed (the cage's first cry is due): it goes first, for a while; then she comes anyway.
    if (s.t >= MENTOR_DELAY && cageCryDue(sim) && s.t < MENTOR_DELAY + MENTOR_CAGE_WAIT) return null
    if (s.t < MENTOR_DELAY) return null
    // Up to the hero himself after the raiders: in from wherever she is seen walking longest (`WAYS_IN`).
    const way = cue === 0 ? null : wayIn(sim)
    const side = way ? { x: way.x, z: way.z } : cue === 0 ? undefined : { x: 0, z: -1 }
    const spot = placeOf(sim, side)
    if (!spot) return null
    s.x = spot.x
    s.z = spot.z
    if (side) s.toHero = side
    const entry = way ? way.from : side ? null : entryOf(sim, spot.x, spot.z, -1)
    u = arrive(sim, entry ?? spot)
    puff(sim, u.x, u.z)
    s.t = 0
    if (!entry) {
      // No room to walk in: she steps in where she is to stand.
      s.beat = 'stand'
      return s.beat
    }
    setGoal(sim, u, s.x, s.z)
    s.beat = 'walk'
    return s.beat
  }

  if (!u) return null
  s.t += dt
  // The hero is in the next fight: the cue steps aside for it, and comes back once that pack is down (#playtest-weakspots #3: walking
  // past her never loses the goal; "Talk to a trainer" stays until she has been spoken to).
  const next = sim.groups[cueGroup(sim) + 1]
  s.left = !!next?.awake && !next.cleared

  if (s.beat === 'walk') {
    if (sim.gorge) sim.gorge.hush = Math.max(sim.gorge.hush, MENTOR_GORGE_HUSH_S)
    u.anim = 'walk'
    const near = Math.hypot(s.x - u.x, s.z - u.z) < 0.5
    // This runs after the sim step, which measured velocity before she moved:
    // give the rig the stride she just took, or it sees her glide in idle.
    const x0 = u.x
    const z0 = u.z
    const going = !near && walk(sim, u, dt)
    if (dt > 0) {
      u.px = x0
      u.pz = z0
      u.vx = (u.x - x0) / dt
      u.vz = (u.z - z0) / dt
    }
    // Walking up to the hero: her place follows him (beside him, on her side).
    if (s.toHero) {
      const tx = hero.x + s.toHero.x * BESIDE
      const tz = hero.z + s.toHero.z * BESIDE
      if (Math.hypot(tx - s.x, tz - s.z) > 0.9 && !isSolidAt(sim.grid, tx, tz)) { s.x = tx; s.z = tz; setGoal(sim, u, s.x, s.z) }
    }
    // Held up (a body in the way, the hero on her place): try the way again,
    // and after too long she is simply there, in a puff, as a teleporter would be.
    s.retry -= dt
    if (!going && !near && s.retry <= 0) { s.retry = 0.8; setGoal(sim, u, s.x, s.z) }
    if (near || s.t > WALK_MAX) {
      if (!near) { u.x = u.px = s.x; u.z = u.pz = s.z }
      u.hasGoal = false
      u.path.length = 0
      u.anim = 'idle'
      puff(sim, u.x, u.z)
      s.beat = 'stand'
      s.t = 0
      return s.beat
    }
    return null
  }

  // Standing: she turns to the hero and waits.
  u.anim = 'idle'
  u.vx = u.vz = 0
  face(u, hero.x, hero.z)
  return null
}

/**
 * The skill's price (D-table, `OPENING.skillHp`): once the hero knows the free
 * teleport, the fight's foes carry `mul` times the health, so the opening stays
 * as close as it was without it. Living foes are scaled in proportion (a foe
 * half-dead stays half-dead); foes born later come with it (`spawnEnemy`).
 * Applied once: a second call is a no-op. Returns whether it applied.
 */
export const boostOpeningFoes = (sim: Sim, mul: number): boolean => {
  if (sim.enemyHpMul !== 1 || mul === 1) return false
  sim.enemyHpMul = mul
  for (const e of sim.units) {
    // Only the bestiary's own (not the straw dummy, not her).
    // (Nor the first level's goblin rush, #277: one blow fells each.)
    if (!e.alive || e.team !== 1 || e.npc || e.rush || !ENEMY_BY_ID[e.kind]) continue
    e.s.maxHp *= mul
    e.hp *= mul
  }
  return true
}

/**
 * The hero's loadout reached the scene: a skill learned on the way (hers) fills
 * its slot in the live hero, ready at once. Only empty slots are filled, and a
 * slot that already holds something is left alone.
 */
export const syncHeroSkills = (sim: Sim, ids: readonly string[]): boolean => {
  const h = sim.hero
  let changed = false
  for (let i = 0; i < h.skills.length; i++) {
    const id = ids[i] ?? ''
    if (id && !h.skills[i]) {
      h.skills[i] = id
      h.cd[i] = 0
      h.cdMax[i] = 1
      changed = true
    }
  }
  return changed
}
