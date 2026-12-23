import { plainStats } from '../sim/stats'
import type { Sim } from '../sim/world'
import type { Unit } from '../sim/types'
import type { ZonePlan } from '../sim/zoneGen'

/**
 * ─── The straw training dummy (roadmap #52) ──────────────────────────────────
 *
 * The very first visit of a new save opens on a calm beat before the goblins
 * wake: a dummy on a post by the road, to walk up to, pick and hit. It is a
 * unit of the enemy team (so every rule of picking, swinging and damage
 * numbers applies unchanged) of a kind no enemy table knows — so it never
 * acts, never pays the kill reward, and draws no rig. Its look is a level prop
 * (`gfx/dummyProp.ts`); its little reward (a handful of coins, as it bursts
 * into straw) is paid here.
 *
 * It never wakes: an asleep enemy is not one the hero auto-engages, so once
 * the player walks off toward the pack he is never pulled back to the post.
 * Nobody has to finish it: walking past it (the first pack waking) ends the
 * beat as surely as knocking it apart.
 */

export const DUMMY_KIND = 'trainingDummy'

/** The second dummy of the tutorial level: Nettle's shadowstep shows on it (`shadowDemo.ts`, #245). */
export const DEMO_DUMMY_KIND = 'demoDummy'

export const isDummy = (u: Unit | null | undefined): boolean => !!u && (u.kind === DUMMY_KIND || u.kind === DEMO_DUMMY_KIND)

/** How the beat ended (or that it is still on). */
export type DummyBeat = 'on' | 'fell' | 'passed'

interface DummyState {
  id: number
  x: number
  z: number
  /** The coins have been paid. */
  paid: boolean
  beat: DummyBeat
  /** Which way the hero began from its post along z (+1: from greater z, so "past" is smaller z). */
  side: 1 | -1
  /** The first pack stands before it on the road (the stretched first level's rush at the landing, owner's batch of 2026-12-05):
   *  the beat is walked past when the hero goes on beyond its row (`DUMMY_PAST_M`), not when that pack wakes. */
  line?: boolean
}

/** With the first pack before it: this many metres past its row (up toward the trapdoor) and the dummy is skipped. */
export const DUMMY_PAST_M = 2.5

const states = new WeakMap<Sim, DummyState>()

/** The hits a new hero's plain swing takes to knock it apart. */
export const DUMMY_HITS = 3.4

/** Put the dummy up where the plan stands it (the tutorial visit only). */
export const spawnDummy = (sim: Sim, plan: ZonePlan): Unit | null => {
  const at = plan.dummy
  if (!at) return null
  const hero = sim.hero.unit
  const hp = Math.max(24, Math.round(hero.s.baseDmg * DUMMY_HITS))
  const u = sim.addUnit({
    kind: DUMMY_KIND, team: 1, rank: 'weak', level: 1, x: at.x, z: at.z, r: 0.5, h: 1.7,
    // It faces the hero's way in, so the painted target is seen.
    s: plainStats({ hp, dmg: 0, speed: 0 }), facing: Math.atan2(plan.start.x - at.x, plan.start.z - at.z)
  })
  const side = plan.start.z >= at.z ? 1 : -1
  const p0 = plan.packs[0]
  // The pack stands before the dummy only when it is nearer the way in than the dummy is. (Judged by rows alone it was wrong once
  // the first level's road turned west, 2026-12-17: the two goblins west along the bank, level with the dummy, made the dummy wait
  // for them and the guide pointed west from the first step.)
  const line = !!p0 && !p0.finale && Math.hypot(p0.x - plan.start.x, p0.z - plan.start.z) < Math.hypot(at.x - plan.start.x, at.z - plan.start.z)
  states.set(sim, { id: u.id, x: u.x, z: u.z, paid: false, beat: 'on', side, ...(line ? { line } : {}) })
  return u
}

/**
 * The hero has walked past the dummy's line (the horizontal line across the screen through its post, seen from where he began):
 * the road teacher waits for this before she comes (`mentor.ts`). True when there is no dummy in the visit.
 */
export const heroPastDummy = (sim: Sim): boolean => {
  const s = states.get(sim)
  if (!s) return true
  return (sim.hero.unit.z - s.z) * s.side < 0
}

/** The first pack stands before the dummy on the road (`DummyState.line`): its lesson comes after that pack. */
export const dummyAfterPack = (sim: Sim): boolean => !!states.get(sim)?.line

/** The dummy of this visit, while it stands. */
export const dummyOf = (sim: Sim): Unit | null => {
  const s = states.get(sim)
  return s ? sim.live(s.id) ?? null : null
}

/** Where the beat is. 'on' with no dummy at all is never returned. */
export const dummyBeat = (sim: Sim): DummyBeat | null => states.get(sim)?.beat ?? null

/** The coins it holds: a token, not a farm. */
export const dummyPurse = (level: number): number => 6 + level * 2

/**
 * Each step: it stays planted on its post (knock-backs do not slide it), stays
 * asleep, and pays out once when it falls. Returns the beat's new state when
 * it changes this step, else null.
 */
export const stepDummy = (sim: Sim): DummyBeat | null => {
  const s = states.get(sim)
  if (!s || s.beat !== 'on') return null
  const u = sim.get(s.id)
  if (u && u.alive) {
    u.x = u.px = s.x
    u.z = u.pz = s.z
    u.vx = u.vz = 0
    u.kx = u.kz = 0
    u.awake = false
    // Walked past it: the first pack is up (or, where that pack came first, the hero has gone on beyond it), the lesson is moot.
    const past = s.line ? (sim.hero.unit.z - s.z) * s.side < -DUMMY_PAST_M || !!sim.groups[1]?.awake : !!sim.groups[0]?.awake
    if (past) { s.beat = 'passed'; return s.beat }
    return null
  }
  if (!s.paid) {
    s.paid = true
    const gold = dummyPurse(sim.level)
    sim.hero.gold += gold
    sim.emit({ t: 'loot', x: s.x, z: s.z, gold, item: '' })
  }
  s.beat = 'fell'
  return s.beat
}
