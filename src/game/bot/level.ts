import { botThink } from '../sim/bot'
import { findPath, isSolidAt } from '../sim/grid'
import { orderMove } from '../sim/hero'
import { riding } from '../sim/hollowsRide'
import { KEY_DROP_T } from '../sim/camp'
import { PLATE_R, chestLock, orderOpen } from '../sim/interact'
import type { Sim } from '../sim/world'
import { POLICY, wantedHerb } from './plan'

/**
 * ─── The training run in a level (roadmap #320) ──────────────────────────────
 *
 * The reference player's fighting (`sim/bot.ts`: walk up, use every skill, roll out of warnings, drink in need), with the run's own
 * route between the fights: every chest he can reach, every side pack, what lies on the ground for him, the finale last. Its state is
 * a few notes about this one visit; everything else is read from the level as it stands, so it may be switched on anywhere.
 *
 * It never stands still for good: no step forward for a while and the thing it was after is dropped for a time, and he walks a few
 * metres aside before he looks again.
 */

/** No way forward for this long (simulation seconds): the target is dropped. */
const STUCK_S = 9
/** …and so is one he has only gone to and fro for this long over, in one spot this wide (m). */
const DANCE_S = 25
const DANCE_M = 7
/** A dropped target is tried again after this long. */
const AGAIN_S = 60
/** A thing on the ground is his within this (m). */
const NEAR = 0.6

/** After the win he tidies up for this long at the most (simulation seconds). */
const TIDY_S = 90

interface Target { key: string; x: number; z: number; chest: number }

export interface LevelBot {
  think(sim: Sim): void
  /** After the win: is there still a chest, a key or a side pack he goes for? Then `think` takes him there. */
  tidying(sim: Sim): boolean
  /** What it is after ('' = the main road), and how often it was stuck. */
  state(): { target: string; stuck: number }
}

export const levelBot = (): LevelBot => {
  let target: Target | null = null
  let looked = -9
  const dropped = new Map<string, number>()
  let stuck = 0
  // The last sign of progress: where he stood, what still stood, when.
  let px = 0
  let pz = 0
  let mark = ''
  let since = 0
  // The spot he has been about, since when, and what was done there.
  let dx0 = 0
  let dz0 = 0
  let did = ''
  let about = 0
  const way: number[] = []

  /** The walk there in metres (Infinity: no way). */
  const walk = (sim: Sim, x: number, z: number): number => {
    const u = sim.hero.unit
    const n = findPath(sim.grid, u.x, u.z, x, z, way)
    if (n <= 0) return Infinity
    return Math.hypot(x - u.x, z - u.z)
  }

  const choose = (sim: Sim): Target | null => {
    const found: Target[] = []
    const add = (key: string, x: number, z: number, chest = -1): void => { if ((dropped.get(key) ?? -Infinity) < sim.time) found.push({ key, x, z, chest }) }
    for (const c of sim.chests) if (c.role !== 'finale' && c.state === 'closed' && chestLock(sim, c) === '') add(`chest${c.id}`, c.sx, c.sz, c.id)
    const herb = wantedHerb()
    if (herb) for (const h of sim.herbs) if (!h.taken && h.kind === herb) add(`herb${h.id}`, h.x, h.z)
    for (const p of sim.pieces) if (!p.taken && (p.drop ?? KEY_DROP_T) >= KEY_DROP_T) add(`piece${p.id}`, p.x, p.z)
    const key = sim.cageKey
    if (key && !key.taken && (key.drop ?? KEY_DROP_T) >= KEY_DROP_T) add('cageKey', key.x, key.z)
    // The side packs, and with them the chests they guard; one that stands too far above him is left alone.
    for (const g of sim.sideGroups) {
      if (g.cleared || g.members.some(id => (sim.live(id)?.level ?? 0) > sim.hero.level + POLICY.gap)) continue
      add(`side${g.id}`, g.x, g.z)
    }
    // The plates before a sealed door, in the order the stone beside them shows.
    const pz2 = sim.puzzle
    const plate = pz2 && !pz2.solved ? sim.plates.find(q => q.id === pz2.order[pz2.step]) : undefined
    if (plate) add('plate', plate.x, plate.z)
    // The road itself: its next pack stands in the same list, so what lies beyond it waits until it is down.
    const road = sim.groups.find(g => !g.cleared)
    if (road && !road.finale && !sim.ended) add('road', road.x, road.z)
    const u = sim.hero.unit
    found.sort((a, b) => Math.hypot(a.x - u.x, a.z - u.z) - Math.hypot(b.x - u.x, b.z - u.z))
    return found.find(t => t.key === 'road' || walk(sim, t.x, t.z) < Infinity) ?? null
  }

  const still = (sim: Sim, t: Target): boolean => {
    if (t.chest >= 0) { const c = sim.chests[t.chest]; return !!c && c.state === 'closed' && chestLock(sim, c) === '' }
    if (t.key.startsWith('side')) return !sim.groupById(Number(t.key.slice(4)))?.cleared
    if (t.key.startsWith('herb')) return !sim.herbs.find(h => `herb${h.id}` === t.key)?.taken
    if (t.key.startsWith('piece')) return !sim.pieces.find(p => `piece${p.id}` === t.key)?.taken
    if (t.key === 'plate') { const p = sim.puzzle; const q = p && !p.solved ? sim.plates.find(x => x.id === p.order[p.step]) : undefined; return !!q && q.x === t.x && q.z === t.z }
    if (t.key === 'cageKey') return !sim.cageKey?.taken
    return false
  }

  /** Between fights: the nearest thing worth the walk. False: the main road (its gates, carts and rides are the reference player's). */
  const errand = (sim: Sim): boolean => {
    const h = sim.hero
    if (h.opening >= 0) return true
    if (!target || !still(sim, target) || sim.time - looked > 3) { target = choose(sim); looked = sim.time }
    if (!target || target.key === 'road') return false
    if (target.chest >= 0) { if (h.order.kind !== 'chest' || h.order.targetId !== target.chest) orderOpen(sim, target.chest); return true }
    const [tx, tz] = target.key === 'plate' ? step(sim, target) : [target.x, target.z]
    if (Math.hypot(tx - h.unit.x, tz - h.unit.z) > (target.key === 'plate' ? 0.15 : NEAR) && (h.order.kind !== 'move' || Math.hypot(h.order.x - tx, h.order.z - tz) > 0.4)) orderMove(sim, tx, tz)
    return true
  }

  /** The next step to a plate: the shortest way round every other plate not lit (out of turn it would put them all out). */
  const step = (sim: Sim, t: Target): [number, number] => {
    const u = sim.hero.unit
    const clear = PLATE_R + 0.3
    const off = sim.plates.filter(q => !q.lit && !(q.x === t.x && q.z === t.z))
    /** Is the straight line from a to b clear of them? (One he stands on already is only left.) */
    const free = (ax: number, az: number, bx: number, bz: number): boolean => off.every((q) => {
      const dx = bx - ax
      const dz = bz - az
      const k = Math.max(0, Math.min(1, ((q.x - ax) * dx + (q.z - az) * dz) / (dx * dx + dz * dz || 1)))
      return Math.hypot(q.x - ax, q.z - az) < clear ? Math.hypot(q.x - bx, q.z - bz) > Math.hypot(q.x - ax, q.z - az) : Math.hypot(q.x - ax - dx * k, q.z - az - dz * k) >= clear
    })
    if (free(u.x, u.z, t.x, t.z)) return [t.x, t.z]
    // Eight spots round each of them, and the shortest chain of clear lines from him to the plate.
    const at: [number, number][] = [[u.x, u.z], [t.x, t.z]]
    for (const q of off) for (let k = 0; k < 8; k++) {
      const x = q.x + Math.sin(k * Math.PI / 4) * (clear + 0.35)
      const z = q.z + Math.cos(k * Math.PI / 4) * (clear + 0.35)
      if (!isSolidAt(sim.grid, x, z) && off.every(o => Math.hypot(o.x - x, o.z - z) >= clear)) at.push([x, z])
    }
    const cost = at.map((_, n) => (n ? Infinity : 0))
    const from = at.map(() => -1)
    const done = at.map(() => false)
    for (let n = 0; n >= 0;) {
      done[n] = true
      if (n === 1) break
      for (let m = 1; m < at.length; m++) {
        if (done[m]) continue
        const c = cost[n]! + Math.hypot(at[m]![0] - at[n]![0], at[m]![1] - at[n]![1])
        if (c < cost[m]! && free(at[n]![0], at[n]![1], at[m]![0], at[m]![1])) { cost[m] = c; from[m] = n }
      }
      n = -1
      for (let m = 1; m < at.length; m++) if (!done[m] && cost[m]! < Infinity && (n < 0 || cost[m]! < cost[n]!)) n = m
    }
    let n = 1
    if (from[1]! < 0) return [t.x, t.z]
    while (from[n]! > 0) n = from[n]!
    return at[n]!
  }

  /** Nothing has moved for a while: what he was after waits, and he goes a few steps aside. True: he is on his way there. */
  const unstick = (sim: Sim): boolean => {
    const u = sim.hero.unit
    // Progress: the ground covered, a foe hurt or felled, a chest opening.
    const now = `${sim.hero.kills}|${Math.round(sim.hero.dealt)}|${sim.hero.opening >= 0}|${Math.round(sim.hero.taken)}`
    const deed = `${sim.hero.kills}|${Math.round(sim.hero.dealt)}|${sim.hero.chests}`
    if (Math.hypot(u.x - dx0, u.z - dz0) > DANCE_M || deed !== did || riding(sim)) { dx0 = u.x; dz0 = u.z; did = deed; about = sim.time }
    const dance = sim.time - about > DANCE_S
    if (!dance && (Math.hypot(u.x - px, u.z - pz) > 1.2 || now !== mark || riding(sim))) { px = u.x; pz = u.z; mark = now; since = sim.time; return false }
    if (!dance && sim.time - since < STUCK_S) return false
    about = sim.time
    stuck++
    since = sim.time
    if (target) dropped.set(target.key, sim.time + AGAIN_S)
    target = null
    for (let k = 0; k < 12; k++) {
      const a = (k * 5 + stuck * 3) * (Math.PI / 6)
      const x = u.x + Math.sin(a) * (3 + (stuck % 4))
      const z = u.z + Math.cos(a) * (3 + (stuck % 4))
      if (walk(sim, x, z) < Infinity) { orderMove(sim, x, z); aside = sim.time + 1.6; return true }
    }
    return false
  }
  let aside = 0
  let wonAt = -1
  const tidying = (sim: Sim): boolean => {
    if (sim.ended !== 'victory') { wonAt = -1; return false }
    if (wonAt < 0) wonAt = sim.time
    if (sim.time - wonAt > TIDY_S || !sim.hero.unit.alive) return false
    return sim.hero.opening >= 0 || (!!target && still(sim, target)) || !!choose(sim)
  }

  return {
    tidying,
    think(sim) {
      if (!sim.hero.unit.alive) return
      if (sim.time < looked - 1) { looked = -9; since = sim.time; about = sim.time; dropped.clear(); target = null; aside = 0 }
      const tidy = tidying(sim)
      if ((!sim.ended || tidy) && (sim.time < aside || unstick(sim))) return
      if (tidy && errand(sim)) return
      botThink(sim, false, errand)
    },
    state: () => ({ target: target?.key ?? '', stuck })
  }
}
