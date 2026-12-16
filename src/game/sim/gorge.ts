import { ALT_LEDGE, ALT_RIVER } from '../data/altTutorial'
import { CELL } from './grid'
import { knockback, wakeGroup } from './combat'
import { hasStatus, type GroupState, type Sim } from './world'
import type { CrossingPlan } from './zoneFeatures'
import type { Unit } from './types'

/**
 * ─── The bridge under the archers' ledge (roadmap #279, #Event-Analysis round 5 A) ─────────────────────────────
 *
 * The first level's skill scene, right after its first fight: the road crosses a river on a plank bridge, and on a ledge over the
 * far bank stand two bandit archers. The hero on the bridge (or on the way beyond it) is shot at in volleys:
 *
 *   • each archer draws, and a red line runs from him to where the hero will be when the arrow lands (it follows him, a little
 *     ahead of his walk, until it LOCKS `GORGE.lock` s before the arrows fly); a hero who keeps walking straight is hit, one who
 *     rolls is not (the roll's own safe time and its length both carry him out), nor one who stands behind a stack of crates;
 *   • the FIRST volley is the lesson: as its arrows fly the scene (`zoneMode.ts`) slows the world and lights the dodge button, as it
 *     does at the trapdoor later;
 *   • a hit takes `GORGE.hit` of his health and knocks him a step back; it never takes him under `GORGE.floor` of it, so the bridge
 *     costs no run;
 *   • after the volleys Nettle Quickhand, behind the crates, hands over Shadowstep (`coach/mentor.ts`): the skill takes the hero up
 *     onto the ledge behind an archer. A player who does not use it walks on to the ramp at the ledge's north end.
 *
 * The archers are a side pack at their post (`OptionalPackPlan.gorge`). While the scene has them they are held asleep (they shoot
 * only its volleys); the moment the hero stands on the ledge, or one of them is struck, they are let go and fight as any archer.
 *
 * Pure rules: the view draws the lines and the arrows from the state here (`GorgeState.aim`, `.arrows`) and hears the events.
 */

export const GORGE = {
  /** The first volley's draw comes this long after the hero steps into the scene; then one every `every` s. */
  first: 0.55,
  every: 1.3,
  /** A draw lasts this long; the line stands still for the last `lock` s of it. */
  aim: 0.95,
  lock: 0.3,
  /** An arrow's speed (m/s); it flies on this far (m) past its mark, into the ground. */
  speed: 21,
  over: 1.6,
  /** The arrow strikes a hero within this far of its line (m) as it passes. */
  r: 0.6,
  /** A hit: this share of his full health, never leaving him less than `floor` of it; and the shove (m/s). */
  hit: 0.08,
  floor: 0.3,
  shove: 3.2,
  /** Volleys before Nettle's card is due (the hero may also simply reach her). */
  lesson: 3,
  /** How far ahead of a walking hero the line runs: the seconds left to the arrow's landing, times this. */
  lead: 1
} as const

/** The scene's ground (metres). */
export interface GorgePlan {
  /** Where the arrows fall: the bridge and the way under the ledge, from a step before the bridge's south end (the first arrows
   *  come down on its planks) to the ramp's north end. */
  zone: { x0: number; x1: number; z0: number; z1: number }
  /** The ledge's top: a hero in it is up there. */
  top: { x0: number; x1: number; z0: number; z1: number }
  /** The ramp's cells: a hero who came up over them walked (he did not step through the shadows). */
  ramp: { x0: number; x1: number; z0: number; z1: number }
  /** The stacks of crates (their cells' middles): cover. */
  crates: Array<{ x: number; z: number }>
  /** Where Nettle waits. */
  nettle: { x: number; z: number }
  /** The bridge's middle, and its south end's row (m): the scene begins as the hero steps onto its planks. */
  bridge: { x: number; z: number }
}

export const planGorge = (bridge: CrossingPlan, crates: ReadonlyArray<{ x: number; z: number }>): GorgePlan => {
  const L = ALT_LEDGE
  return {
    zone: { x0: L.road.i0 * CELL, x1: (L.road.i1 + 1) * CELL, z0: (L.ramp.j0 + 1) * CELL, z1: (bridge.j1 + 2.5) * CELL },
    top: { x0: (L.cliff.i + 1) * CELL, x1: (L.top.i1 + 1) * CELL, z0: L.top.j0 * CELL, z1: (L.top.j1 + 1) * CELL },
    ramp: { x0: L.cliff.i * CELL, x1: (L.cliff.i + 1) * CELL, z0: L.ramp.j0 * CELL, z1: (L.ramp.j1 + 1) * CELL },
    crates: crates.map(c => ({ x: c.x, z: c.z })),
    nettle: { x: L.nettle[0] * CELL, z: L.nettle[1] * CELL },
    bridge: { x: bridge.x, z: (ALT_RIVER.j + 0.5) * CELL }
  }
}

/** One archer's draw: from his bow to the mark. */
export interface GorgeShot { src: number; x0: number; z0: number; x1: number; z1: number }
/** An arrow in the air: its line, how far along it is (m) and how long the line is; `done`: it has struck or passed its mark. */
export interface GorgeArrow extends GorgeShot { d: number; len: number; done: boolean; struck: boolean }

export interface GorgeState {
  plan: GorgePlan
  /** The archers' side group. */
  group: number
  /** `wait`: nobody has come; `on`: the volleys; `fight`: the archers are let go; `over`: both are down. */
  phase: 'wait' | 'on' | 'fight' | 'over'
  /** Volleys loosed. */
  volleys: number
  /** Seconds to the next draw (counts only while the hero is where the arrows fall). */
  next: number
  /** The draw under way (null: none): seconds into it, each archer's line, whether it has locked. */
  aim: { t: number; shots: GorgeShot[]; locked: boolean } | null
  arrows: GorgeArrow[]
  /** The volley in the air struck the hero / he rolled as it flew. */
  struck: boolean
  rolled: boolean
  /** He has stood on the ramp (so he walked up). */
  walked: boolean
  /** Arrows that have struck him. */
  hits: number
  /** No new draw for this long (s): Nettle is on her way to him or her card is due (`coach/mentor.ts`, the scene). */
  hush: number
}

const inBox = (b: { x0: number; x1: number; z0: number; z1: number }, x: number, z: number): boolean => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1

/** The scene's state for a plan that has the bridge (null: the level has none). */
export const gorgeOf = (plan: GorgePlan | undefined, group: number): GorgeState | null =>
  plan && group >= 0 ? { plan, group, phase: 'wait', volleys: 0, next: GORGE.first, aim: null, arrows: [], struck: false, rolled: false, walked: false, hits: 0, hush: 0 } : null

const archers = (sim: Sim, g: GroupState): Unit[] => g.members.map(id => sim.get(id)).filter((u): u is Unit => !!u && u.alive)

/** Does a stack of crates stand between the bow and the point (the arrow would stop in it)? */
export const coveredAt = (plan: GorgePlan, x0: number, z0: number, x: number, z: number): boolean => {
  const dx = x - x0
  const dz = z - z0
  const len = Math.hypot(dx, dz)
  if (len < 1e-3) return false
  for (const c of plan.crates) {
    // The stack fills its cell: where along the shot is it nearest, and how near.
    const t = ((c.x - x0) * dx + (c.z - z0) * dz) / (len * len)
    if (t <= 0.05 || t >= 1) continue
    const px = x0 + dx * t
    const pz = z0 + dz * t
    if (Math.max(Math.abs(px - c.x), Math.abs(pz - c.z)) <= CELL * 0.5 && len * (1 - t) <= 2.4) return true
  }
  return false
}

/** Where the hero will be `s` seconds on, as he walks now (the line runs ahead of him). */
const ahead = (hero: Unit, s: number, dt: number): { x: number; z: number } => {
  const vx = dt > 0 ? (hero.x - hero.px) / dt : 0
  const vz = dt > 0 ? (hero.z - hero.pz) / dt : 0
  const sp = Math.hypot(vx, vz)
  // (A teleport or a shove is no walk.)
  const k = sp > 9 ? 0 : GORGE.lead * s
  return { x: hero.x + vx * k, z: hero.z + vz * k }
}

const release = (sim: Sim, st: GorgeState, g: GroupState, how: 'step' | 'climb' | 'struck'): void => {
  st.phase = 'fight'
  st.aim = null
  delete g.wakeR
  const first = archers(sim, g)[0]
  if (first && !g.awake) wakeGroup(sim, first)
  sim.emit({ t: 'gorge', id: how, x: st.plan.bridge.x, z: st.plan.bridge.z })
}

export const stepGorge = (sim: Sim, dt: number): void => {
  const st = sim.gorge
  if (!st || st.phase === 'over') return
  const g = sim.groupById(st.group)
  if (!g) return
  const live = archers(sim, g)
  const hero = sim.hero.unit
  // The arrows already loosed fly on whatever becomes of the archers.
  flyArrows(sim, st, dt)
  if (!live.length) {
    st.phase = 'over'
    st.aim = null
    sim.emit({ t: 'gorge', id: 'out', x: st.plan.bridge.x, z: st.plan.bridge.z })
    return
  }
  if (st.phase === 'fight') return
  // Held: they notice nobody by themselves.
  g.wakeR = 0
  if (!hero.alive || sim.ended) { st.aim = null; return }
  if (inBox(st.plan.ramp, hero.x, hero.z)) st.walked = true
  // Up on the ledge, or one of them struck (Shadowstep's blade wakes them itself): they are let go.
  if (g.awake || live.some(u => u.hp < u.s.maxHp)) { release(sim, st, g, inBox(st.plan.top, hero.x, hero.z) && !st.walked ? 'step' : 'struck'); return }
  if (inBox(st.plan.top, hero.x, hero.z)) { release(sim, st, g, st.walked ? 'climb' : 'step'); return }
  const here = inBox(st.plan.zone, hero.x, hero.z)
  if (st.phase === 'wait') {
    if (!here) return
    st.phase = 'on'
    st.next = GORGE.first
    sim.emit({ t: 'gorge', id: 'begin', x: st.plan.bridge.x, z: st.plan.bridge.z })
  }
  if (st.aim) {
    const a = st.aim
    a.t += dt
    // The line follows him until it locks.
    if (!a.locked) {
      const left = GORGE.aim - a.t
      for (const s of a.shots) {
        const u = sim.get(s.src)
        if (!u?.alive) continue
        const fly = Math.hypot(hero.x - u.x, hero.z - u.z) / GORGE.speed
        const m = ahead(hero, Math.max(0, left) + fly, dt)
        s.x0 = u.x
        s.z0 = u.z
        s.x1 = m.x
        s.z1 = m.z
        u.facing = Math.atan2(m.x - u.x, m.z - u.z)
      }
      if (left <= GORGE.lock) { a.locked = true; sim.emit({ t: 'gorge', id: 'lock', x: hero.x, z: hero.z }) }
    }
    if (a.t >= GORGE.aim) {
      st.volleys++
      st.struck = false
      st.rolled = false
      for (const s of a.shots) {
        const u = sim.get(s.src)
        if (!u?.alive) continue
        const len = Math.hypot(s.x1 - s.x0, s.z1 - s.z0) || 1
        const ux = (s.x1 - s.x0) / len
        const uz = (s.z1 - s.z0) / len
        st.arrows.push({ src: s.src, x0: s.x0, z0: s.z0, x1: s.x1 + ux * GORGE.over, z1: s.z1 + uz * GORGE.over, d: 0, len: len + GORGE.over, done: false, struck: false })
        u.anim = 'attack'
        u.animT = 0
      }
      st.aim = null
      st.next = GORGE.every
      sim.emit({ t: 'gorge', id: 'loose', x: hero.x, z: hero.z, n: st.volleys })
    }
    return
  }
  if (st.arrows.length) return
  if (st.hush > 0) { st.hush = Math.max(0, st.hush - dt); return }
  // No draw while he is out of the arrows' ground: the count waits.
  if (!here) return
  st.next -= dt
  if (st.next > 0) return
  st.aim = { t: 0, locked: false, shots: live.map(u => ({ src: u.id, x0: u.x, z0: u.z, x1: hero.x, z1: hero.z })) }
  sim.emit({ t: 'gorge', id: 'draw', x: hero.x, z: hero.z })
}

/** The arrows in the air: each flies its line; passing the hero it strikes him unless he is rolling, behind crates, or out of it. */
const flyArrows = (sim: Sim, st: GorgeState, dt: number): void => {
  if (!st.arrows.length) return
  const hero = sim.hero.unit
  if (hero.action?.id === 'roll') st.rolled = true
  for (const a of st.arrows) {
    if (a.done) continue
    const d0 = a.d
    a.d = Math.min(a.len, a.d + GORGE.speed * dt)
    const ux = (a.x1 - a.x0) / a.len
    const uz = (a.z1 - a.z0) / a.len
    // Where along the line the hero stands, and how far off it.
    const t = (hero.x - a.x0) * ux + (hero.z - a.z0) * uz
    const off = Math.abs((hero.x - a.x0) * uz - (hero.z - a.z0) * ux)
    if (hero.alive && !a.struck && t >= d0 - 0.2 && t <= a.d + 0.2 && off <= GORGE.r + hero.r * 0.5) {
      const safe = hero.action?.id === 'roll' || hasStatus(hero, 'invulnerable') || coveredAt(st.plan, a.x0, a.z0, hero.x, hero.z)
      // (One arrow of a volley is all that hurts: the second finds him already knocked aside.)
      if (st.struck) continue
      if (safe) {
        sim.emit({ t: 'miss', tgt: hero.id, x: hero.x, z: hero.z, h: hero.h, why: coveredAt(st.plan, a.x0, a.z0, hero.x, hero.z) ? 'block' : 'dodge' })
      } else {
        a.struck = true
        a.done = true
        strike(sim, st, a)
        continue
      }
    }
    // Into a stack of crates on its way: it stops there.
    const px = a.x0 + ux * a.d
    const pz = a.z0 + uz * a.d
    if (st.plan.crates.some(c => Math.max(Math.abs(px - c.x), Math.abs(pz - c.z)) <= CELL * 0.5)) { a.done = true; sim.emit({ t: 'fx', id: 'impact:arrow', x: px, z: pz }); continue }
    if (a.d >= a.len) { a.done = true; sim.emit({ t: 'fx', id: 'impact:arrow', x: a.x1, z: a.z1 }) }
  }
  if (st.arrows.every(a => a.done)) {
    st.arrows.length = 0
    sim.emit({ t: 'gorge', id: st.struck ? 'hit' : st.rolled ? 'roll' : 'clear', x: hero.x, z: hero.z, n: st.volleys })
  }
}

const strike = (sim: Sim, st: GorgeState, a: GorgeArrow): void => {
  const hero = sim.hero.unit
  const want = Math.min(hero.s.maxHp * GORGE.hit, Math.max(0, hero.hp - hero.s.maxHp * GORGE.floor))
  st.struck = true
  st.hits++
  if (want > 0) {
    hero.hp -= want
    sim.hero.taken += want
  }
  sim.emit({ t: 'hit', src: a.src, tgt: hero.id, x: hero.x, z: hero.z, h: hero.h, amount: Math.round(want), crit: false, type: 'pierce', heavy: false, toHero: true, killed: false, dot: false, skill: '' })
  knockback(hero, a.x0, a.z0, GORGE.shove)
}

/** Has the scene had its say (Nettle's card is due)? Its lesson's volleys are shot, or the hero has walked on north out of the
 *  arrows' ground, or the archers are let go or down. */
export const gorgeTaught = (sim: Sim): boolean => {
  const st = sim.gorge
  if (!st) return false
  if (st.phase === 'fight' || st.phase === 'over') return true
  if (st.phase === 'wait') return false
  return st.volleys >= GORGE.lesson || sim.hero.unit.z < st.plan.zone.z0
}

/** Is the scene shooting (a draw under way or arrows in the air)? */
/** Both archers are down and the hero stands north of the river: the bridge is behind him (the cage's one cry after it, `camp.ts`). */
export const gorgeWon = (sim: Sim): boolean =>
  !!sim.gorge && sim.gorge.phase === 'over' && sim.hero.unit.alive && sim.hero.unit.z < (ALT_RIVER.j - ALT_RIVER.half) * CELL

export const gorgeBusy = (sim: Sim): boolean => !!sim.gorge && (!!sim.gorge.aim || sim.gorge.arrows.length > 0)
