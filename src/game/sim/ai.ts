import { ENEMY_BY_ID, MINIONS, type Fleeting } from '../data/enemies'
import { findPath, hasLineOfSight } from './grid'
import { abilityReady, startAbility } from './abilities'
import { setArena, stepBoss } from './bosses'
import { bossTeleLive } from './bosses/kit'
import { face, inAttackRange, setGoal, startAttack, stop, stride, walk } from './actors'
import { applyStatus, dealDamage, isControlled, wakeGroup } from './combat'
import { SIDE_AGGRO, SIDE_LEASH } from './interact'
import { SIDE_GROUP } from './world'
import { atPeace, findStatus, hasStatus, outOfReach, type Sim } from './world'
import type { Unit } from './types'
import { isSpirit } from './spawn'
import { SPIRIT_DECAY_PER_SEC } from '../data/relics'
import { siegeTarget } from './siege'
import { stepFrenzy } from './frenzy'
import { riding } from './hollowsRide'

/**
 * ─── Who does what ───────────────────────────────────────────────────────────
 *
 * Enemies sleep in their packs until the hero comes near (or one of them is
 * hit), then chase, use an ability when one is ready and in range, and
 * otherwise swing. Ranged ones keep their distance. The hero's minions follow
 * him, fight whatever is near, and obey a Command: Focus.
 */

/** Seconds between two abilities of the same unit (so a boss never chains). */
const ABILITY_GAP = 1.4
/** A pack gives up the chase this far from where it stood. */
const LEASH = 26

const pickTarget = (sim: Sim, u: Unit): Unit | null => {
  // Taunted: the taunter, whoever else is closer.
  const taunt = findStatus(u, 'taunt')
  if (taunt) {
    const t = sim.live(taunt.src)
    if (t && !outOfReach(t)) return t
  }
  if (hasStatus(u, 'confuse')) return sim.nearest(u.team, u.x, u.z, 9, u.id) ?? null
  // The siege (afterplay §8): the horde marches on the gate, fighting only who stands near.
  if (u.team === 1 && sim.siege) return siegeTarget(sim, u)
  const foe = u.team === 0 ? 1 : 0
  const cur = sim.live(u.targetId)
  // A Royal Guard in the way holds attention (GDD: it "taunts enemies").
  if (u.team === 1) {
    let guard: Unit | null = null
    let gd = 4.2
    for (const m of sim.units) {
      if (!m.alive || m.team !== 0 || !MINIONS[m.kind]?.taunts) continue
      const d = Math.hypot(m.x - u.x, m.z - u.z)
      if (d < gd) { gd = d; guard = m }
    }
    if (guard && u.rank !== 'boss') return guard
  }
  if (cur && cur.team === foe && !hasStatus(cur, 'stealth') && !outOfReach(cur)) return cur
  return sim.nearest(foe, u.x, u.z, 30) ?? null
}

/**
 * A fleeting helper (#136): every `every` seconds it loses `pct` of its health, and
 * when its `life` runs out nothing is left of it. True when it is gone.
 */
export const fadeAway = (sim: Sim, u: Unit, f: Fleeting, dt: number): boolean => {
  // The beats are read off the clock (`icd` timers are run down by the step itself).
  const beat = (): number => Math.floor((f.life - u.life) / f.every + 1e-6)
  const before = beat()
  u.life -= dt
  for (let k = before, to = u.life > 1e-6 ? beat() : Math.round(f.life / f.every); k < to; k++) {
    dealDamage(sim, null, u, u.s.maxHp * f.pct, { type: 'true', canCrit: false, dot: true })
    if (!u.alive) return true
  }
  // With the one that whistled them up gone, they scatter.
  const owner = u.ownerId ? sim.get(u.ownerId) : undefined
  if (u.life <= 1e-6 || (owner && !owner.alive)) dealDamage(sim, null, u, u.hp + u.s.maxHp, { type: 'true', canCrit: false, dot: true })
  return !u.alive
}

/**
 * The sea-demon's dive: every `every` seconds of the fight it goes under for
 * `dur`, out of reach (nothing picks it, nothing hurts it), and comes up where
 * it went down. True while it is under (it does nothing else).
 */
const submerge = (sim: Sim, u: Unit, s: { every: number; dur: number }): boolean => {
  if (hasStatus(u, 'stealth')) return true
  const left = u.icd.submerge
  if (left === undefined) { u.icd.submerge = s.every * (0.3 + sim.rng() * 0.4); return false }
  if (left > 0) return false
  u.icd.submerge = s.every + s.dur
  stop(u)
  applyStatus(sim, u, 'stealth', s.dur, 1, u)
  applyStatus(sim, u, 'invulnerable', s.dur, 1, u)
  sim.emit({ t: 'fx', id: 'burst:water', x: u.x, z: u.z, r: 1.2, color: ENEMY_BY_ID[u.kind]?.color ?? '#2a8a9a' })
  return true
}

const walkWay: number[] = []
/** How far it is on foot from one point to another (m; Infinity: no way). */
export const walkLength = (sim: Sim, x0: number, z0: number, x1: number, z1: number): number => {
  if (findPath(sim.grid, x0, z0, x1, z1, walkWay) <= 0) return Infinity
  let l = 0
  let px = x0
  let pz = z0
  for (let k = 0; k + 1 < walkWay.length; k += 2) {
    l += Math.hypot(walkWay[k]! - px, walkWay[k + 1]! - pz)
    px = walkWay[k]!
    pz = walkWay[k + 1]!
  }
  return l
}

/** One enemy's turn. */
export const stepEnemy = (sim: Sim, u: Unit, dt: number): void => {
  const def = ENEMY_BY_ID[u.kind]
  if (!def) return
  const hero = sim.hero.unit
  if (u.boss && !u.boss.marks.includes('arena')) setArena(sim, u)
  if (!u.awake) {
    // Asleep: wake when the hero is seen. A silent hero gets closer first.
    if (!hero.alive || hasStatus(hero, 'stealth') || hero.truce) return
    // A side pack keeps to its corner: it notices only who walks up to it.
    const grp = sim.groupById(u.group)
    const cap = grp?.wakeR
    const aggro = Math.min(u.group >= SIDE_GROUP ? Math.min(def.aggro, SIDE_AGGRO) : def.aggro, cap ?? Infinity)
    const reach = aggro * (1 - Math.min(0.6, hero.s.mods.stealthy ?? 0))
    const d = Math.hypot(hero.x - u.x, hero.z - u.z)
    if (d < reach && hasLineOfSight(sim.grid, u.x, u.z, hero.x, hero.z)) {
      // A pack seen across water: only for a hero who can walk to it (looked at five times a second).
      if (grp?.walkWake !== undefined) {
        if (Math.floor(sim.time * 5) === Math.floor((sim.time - dt) * 5)) return
        if (walkLength(sim, u.x, u.z, hero.x, hero.z) > grp.walkWake) return
      }
      wakeGroup(sim, u)
    }
    return
  }
  for (let i = 0; i < u.cds.length; i++) if (u.cds[i]! > 0) u.cds[i]! -= dt
  if (u.aiT > 0) u.aiT -= dt
  if (def.fleeting && fadeAway(sim, u, def.fleeting, dt)) return
  // A scripted boss (#74): its script runs its phases and its moves; when it
  // lets the turn go, the generic fight below goes on with the def's abilities.
  if (u.boss) {
    let used = false
    sim.as(u.kind, () => { used = stepBoss(sim, u, dt, pickTarget(sim, u)) })
    if (used) return
  }
  if (isControlled(u) || u.action) return
  if (def.submerge && submerge(sim, u, def.submerge)) return

  // Bosses change gear at their phase line.
  if (def.phase2 && u.phase === 1 && u.hp <= u.s.maxHp * def.phase2) {
    u.phase = 2
    sim.emit({ t: 'bossPhase', unit: u.id, phase: 2 })
    for (let i = 0; i < def.abilities.length; i++) {
      const a = def.abilities[i]!
      if (a.phase === 2) u.cds[i] = a.first ?? 1
    }
  }

  // Feared: run from whoever scared it.
  const fear = findStatus(u, 'fear')
  if (fear) {
    const from = sim.get(fear.src) ?? hero
    stride(sim, u, u.x - from.x, u.z - from.z, dt)
    u.anim = 'walk'
    return
  }

  const tgt = pickTarget(sim, u)
  if (!tgt) {
    // Nobody to fight (the hero is dead or hidden): drift home.
    if (Math.hypot(u.homeX - u.x, u.homeZ - u.z) > 1.5) {
      if (!u.hasGoal) setGoal(sim, u, u.homeX, u.homeZ)
      u.anim = walk(sim, u, dt, 0.7) ? 'walk' : 'idle'
    } else u.anim = 'idle'
    return
  }
  u.targetId = tgt.id
  const d = Math.hypot(tgt.x - u.x, tgt.z - u.z)
  stepFrenzy(sim, u, tgt, d, dt)

  // Too far from home: a pack does not follow the hero across the map.
  if (sim.mode === 'zone' && (u.rank !== 'boss' || u.group >= SIDE_GROUP) && Math.hypot(u.homeX - u.x, u.homeZ - u.z) > (u.group >= SIDE_GROUP ? SIDE_LEASH : LEASH) && d > 8) {
    u.targetId = 0
    setGoal(sim, u, u.homeX, u.homeZ)
    return
  }

  // (A boss waits for his own last warning to land before the next: #playtest-weakspots #2.)
  if (u.aiT <= 0 && !bossTeleLive(sim, u)) {
    for (let i = 0; i < def.abilities.length; i++) {
      const a = def.abilities[i]!
      if (!abilityReady(sim, u, a, i, tgt)) continue
      sim.as(`${u.kind}:${a.kind}`, () => startAbility(sim, u, a, i, tgt))
      u.aiT = ABILITY_GAP
      return
    }
  }

  // Skittish (the harpy): a foe at arm's length sends it off before it shoots again.
  if (def.skittish && d < def.skittish + tgt.r) {
    stride(sim, u, u.x - tgt.x, u.z - tgt.z, dt)
    u.anim = 'walk'
    return
  }

  if (inAttackRange(sim, u, tgt)) {
    stop(u)
    face(u, tgt.x, tgt.z)
    if (u.attackCd <= 0) startAttack(sim, u, tgt, def.windup)
    else if (def.keep && d < def.keep * 0.55) {
      // A shooter with the hero in its face backs off between shots.
      stride(sim, u, u.x - tgt.x, u.z - tgt.z, dt, 0.8)
      face(u, tgt.x, tgt.z)
      u.anim = 'walk'
      return
    }
    if (!u.action) u.anim = 'idle'
    return
  }

  // Close the distance (a shooter only as far as it needs to see and reach).
  u.repathT -= dt
  if (u.repathT <= 0 || !u.hasGoal) {
    u.repathT = 0.45 + sim.rng() * 0.25
    setGoal(sim, u, tgt.x, tgt.z)
  }
  walk(sim, u, dt)
  u.anim = 'walk'
}

/** One of the hero's minions or machines. */
export const stepAlly = (sim: Sim, u: Unit, dt: number): void => {
  // A Soul Warden's spirit (#95) is an enemy kind on the hero's side.
  const def = MINIONS[u.kind] ?? ENEMY_BY_ID[u.kind]
  const hero = sim.hero.unit
  if (u.life > 0) {
    u.life -= dt
    if (u.life <= 0) {
      u.hp = 0
      u.alive = false
      u.deadT = 0
      u.anim = 'dead'
      u.animT = 0
      sim.emit({ t: 'death', unit: u.id, x: u.x, z: u.z, kind: u.kind, rank: u.rank, team: u.team })
      return
    }
  }
  // A raised soul (#175) has no clock, only a slow fade: it thins out unless healed.
  if (isSpirit(u, hero)) {
    u.icd.fade = (u.icd.fade ?? 1) - dt
    if (u.icd.fade <= 0) {
      u.icd.fade += 1
      dealDamage(sim, null, u, u.s.maxHp * SPIRIT_DECAY_PER_SEC, { type: 'true', canCrit: false, dot: true })
      if (!u.alive) return
    }
  }
  // A unit a script stages (the intro's pack, `unit.stunt`) is moved by hand: nothing here walks it to the hero.
  if (isControlled(u) || u.action || !def || u.stunt) return

  // Command: Focus names the target; otherwise the nearest threat around the
  // hero (so the guard fights WITH him rather than wandering off).
  const focus = findStatus(u, 'focus')
  let tgt = focus ? sim.live(focus.src) : sim.live(u.targetId)
  if (tgt && (tgt.team !== 1 || atPeace(sim, tgt))) tgt = undefined
  if (!tgt || !tgt.awake) {
    const cx = u.rank === 'turret' ? u.x : hero.x
    const cz = u.rank === 'turret' ? u.z : hero.z
    tgt = undefined
    let bd = u.rank === 'turret' ? def.range + 1 : 10
    for (const e of sim.units) {
      if (!e.alive || e.team !== 1 || !e.awake || atPeace(sim, e)) continue
      const d = Math.hypot(e.x - cx, e.z - cz)
      if (d < bd) { bd = d; tgt = e }
    }
  }
  if (tgt) {
    u.targetId = tgt.id
    if (inAttackRange(sim, u, tgt)) {
      stop(u)
      face(u, tgt.x, tgt.z)
      if (u.attackCd <= 0) startAttack(sim, u, tgt, def.style === 'melee' ? 0.28 : 0.22)
      if (!u.action) u.anim = 'idle'
      return
    }
    if (u.rank === 'turret') { face(u, tgt.x, tgt.z); u.anim = 'idle'; return }
    u.repathT -= dt
    if (u.repathT <= 0 || !u.hasGoal) {
      u.repathT = 0.4
      // A melee ally aims for its own place on a ring round the foe (by its id), so a band surrounds it instead of queueing into it.
      if (def.style === 'melee') {
        const slot = (u.id * 2.39996) % (Math.PI * 2)
        const ring = tgt.r + u.r + 0.25
        setGoal(sim, u, tgt.x + Math.cos(slot) * ring, tgt.z + Math.sin(slot) * ring)
      } else setGoal(sim, u, tgt.x, tgt.z)
    }
    walk(sim, u, dt)
    u.anim = 'walk'
    return
  }
  u.targetId = 0
  if (u.rank === 'turret') { u.anim = 'idle'; return }
  // Nothing to fight: keep close to the hero, without crowding him.
  const dh = Math.hypot(hero.x - u.x, hero.z - u.z)
  if (dh > 3.4) {
    u.repathT -= dt
    if (u.repathT <= 0 || !u.hasGoal) {
      u.repathT = 0.5
      // Each follower aims for its own spot behind him.
      const slot = (u.id * 2.39996) % (Math.PI * 2)
      setGoal(sim, u, hero.x + Math.cos(slot) * 2, hero.z + Math.sin(slot) * 2)
    }
    // (Left behind by the Hollows' cart, they run after it at their own pace: they fall behind, and come back in at its stop.)
    walk(sim, u, dt, dh > 9 && !riding(sim) ? 1.6 : 1)
    u.anim = 'walk'
  } else {
    stop(u)
    u.anim = 'idle'
  }
}
