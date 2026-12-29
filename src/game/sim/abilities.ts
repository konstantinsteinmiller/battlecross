import { chargeCapOf } from './chargeCap'
import { ENEMY_BY_ID, type AbilityDef } from '../data/enemies'
import { hasLineOfSight, isSolidAt, nearestOpen } from './grid'
import { addField, face, fire, stop } from './actors'
import { applyStatus, dealDamage, heal, isRooted, knockback } from './combat'
import { spawnEnemy } from './spawn'
import { barkKey } from '../data/dialogs/bosses'
import { angleTo, newAction, type Sim } from './world'
import type { Action, Team, Unit } from './types'

/**
 * ─── Enemy abilities ─────────────────────────────────────────────────────────
 *
 * A dozen behaviours, each a wind-up with a telegraph on the ground and a
 * release. The telegraph is drawn for exactly the wind-up, in exactly the
 * shape the hit will have: what the player sees is what will land.
 */

const hits: Unit[] = []
/** Half-width of one root's lane, and the angle of root `i` of a fan around the caster's facing (#242). */
const ROOT_HALF = 0.5
const rootAngle = (a: AbilityDef, facing: number, i: number): number => {
  const n = a.count ?? 5
  return facing + (n === 1 ? 0 : (i / (n - 1) - 0.5) * 2 * ((a.w ?? 24) * Math.PI) / 180)
}
const out2: [number, number] = [0, 0]
const rad = (deg: number): number => (deg * Math.PI) / 180

const other = (u: Unit): Team => (u.team === 0 ? 1 : 0)

/** Can `u` use this ability on `tgt` right now? */
export const abilityReady = (sim: Sim, u: Unit, a: AbilityDef, idx: number, tgt: Unit | null): boolean => {
  if (u.cds[idx]! > 0) return false
  if (a.phase && u.phase < a.phase) return false
  if (a.below !== undefined && u.hp > u.s.maxHp * a.below) return false
  if (a.champ && !u.champion && u.rank !== 'elite' && u.rank !== 'boss') return false
  if (a.kind === 'enrage' || a.kind === 'summon') return tgt !== null
  if (a.kind === 'heal') return true
  if (!tgt) return false
  const d = Math.hypot(tgt.x - u.x, tgt.z - u.z)
  if (d > a.range + tgt.r || (a.min !== undefined && d < a.min)) return false
  // One root on him at a time (#242).
  if (a.kind === 'root' && isRooted(tgt)) return false
  if (a.kind === 'rootLine') return hasLineOfSight(sim.grid, u.x, u.z, tgt.x, tgt.z)
  if (a.kind === 'shot' || a.kind === 'volley' || a.kind === 'line' || a.kind === 'charge' || a.kind === 'spears') {
    return hasLineOfSight(sim.grid, u.x, u.z, tgt.x, tgt.z)
  }
  return true
}

/** Begin the wind-up: face the target, raise the telegraph. */
export const startAbility = (sim: Sim, u: Unit, a: AbilityDef, idx: number, tgt: Unit | null): void => {
  const tx = tgt?.x ?? u.x
  const tz = tgt?.z ?? u.z
  u.cds[idx] = a.cd
  stop(u)
  if (tgt) face(u, tx, tz)
  const act = newAction(u, a.kind, a.windup, a.windup + a.recover, tgt?.id ?? 0, tx, tz, idx)
  u.action = act
  u.anim = 'cast'
  u.animT = 0
  u.animStyle = a.pose ?? (a.kind === 'slam' || a.kind === 'leap' ? 2 : a.kind === 'charge' ? 3 : 1)
  const team = u.team
  const r = a.r ?? 2
  switch (a.kind) {
    case 'slam':
      sim.emit({ t: 'tele', tele: { shape: 'circle', x: u.x, z: u.z, r, w: 0, a: 0, dur: a.windup, team, src: u.id, wind: a.windup } })
      break
    case 'smash':
    case 'leap':
    case 'root':
      sim.emit({ t: 'tele', tele: { shape: 'circle', x: tx, z: tz, r, w: 0, a: 0, dur: a.windup, team, src: u.id, wind: a.windup } })
      break
    case 'rootLine':
      // Every root's own lane: a root that is not under the warning does not land.
      for (let i = 0; i < (a.count ?? 5); i++) sim.emit({ t: 'tele', tele: { shape: 'line', x: u.x, z: u.z, r, w: ROOT_HALF, a: rootAngle(a, act.a, i), dur: a.windup, team, src: u.id, wind: a.windup } })
      sim.emit({ t: 'fx', id: 'rootTell', x: u.x, z: u.z, a: act.a, r, dur: a.windup, color: a.color })
      break
    case 'lob':
      // The warning stays until the lob lands, a beat after the throw.
      sim.emit({ t: 'tele', tele: { shape: 'circle', x: tx, z: tz, r, w: 0, a: 0, dur: a.windup + LOB_FLIGHT, team, src: u.id, wind: a.windup } })
      break
    case 'rain':
      // The circle stays down for the whole rain: what is lit is what is hit, every time.
      sim.emit({ t: 'tele', tele: { shape: 'circle', x: tx, z: tz, r, w: 0, a: 0, dur: a.windup + rainSpan(a), team, src: u.id, wind: a.windup } })
      break
    case 'spears':
      sim.emit({ t: 'tele', tele: { shape: 'line', x: u.x, z: u.z, r, w: a.w ?? 1, a: act.a, dur: a.windup + spearSpan(a), team, src: u.id, wind: a.windup } })
      break
    case 'summon':
      // A whistle: the shout comes with the wind-up, the gnomes with its end.
      sim.emit({ t: 'fx', id: 'roar', x: u.x, z: u.z, r: 3, color: a.color ?? ENEMY_BY_ID[u.kind]?.color })
      if (a.bark && u.icd['bark:' + a.bark] === undefined) {
        u.icd['bark:' + a.bark] = 1e9 // a cooldown that never runs out
        sim.emit({ t: 'bark', unit: u.id, key: barkKey(u.kind, a.bark) })
      }
      break
    case 'cone':
      sim.emit({ t: 'tele', tele: { shape: 'cone', x: u.x, z: u.z, r, w: rad(a.w ?? 30), a: act.a, dur: a.windup, team, src: u.id, wind: a.windup, charged: a.charged } })
      break
    case 'charge':
    case 'line':
      sim.emit({ t: 'tele', tele: { shape: 'line', x: u.x, z: u.z, r, w: a.w ?? 1, a: act.a, dur: a.windup, team, src: u.id, wind: a.windup } })
      break
    case 'blink': {
      // Gone from here; behind the target before the strike.
      if (tgt) {
        sim.emit({ t: 'fx', id: 'blink', x: u.x, z: u.z, color: ENEMY_BY_ID[u.kind]?.color })
        const bx = tgt.x - Math.sin(tgt.facing) * (tgt.r + u.r + 0.4)
        const bz = tgt.z - Math.cos(tgt.facing) * (tgt.r + u.r + 0.4)
        if (!isSolidAt(sim.grid, bx, bz)) { u.x = bx; u.z = bz } else if (nearestOpen(sim.grid, bx, bz, out2, 3)) { u.x = out2[0]; u.z = out2[1] }
        u.px = u.x
        u.pz = u.z
        face(u, tgt.x, tgt.z)
        sim.emit({ t: 'fx', id: 'blink', x: u.x, z: u.z, color: ENEMY_BY_ID[u.kind]?.color })
      }
      break
    }
    default:
      break
  }
  sim.emit({ t: 'cast', src: u.id, skill: 'enemy:' + a.kind, x: u.x, z: u.z, tx, tz })
}

const LOB_FLIGHT = 0.65
/** A rain's arrows take this long to fall; a spear lane stays lit this much past the last throw. */
const RAIN_FALL = 0.3
const SPEAR_LINGER = 0.2
/** Seconds from the end of the wind-up to the last arrow's landing / the last spear's throw. */
export const rainSpan = (a: AbilityDef): number => ((a.hits ?? 4) - 1) * (a.gap ?? 0.5) + RAIN_FALL
export const spearSpan = (a: AbilityDef): number => ((a.hits ?? 3) - 1) * (a.gap ?? 0.3) + SPEAR_LINGER
const BARRAGE_GAP = 0.22
const BARRAGE_WARN = 0.95
/** A barrage hits any one body at most this often per volley (#playtest-weakspots round 2 #3). */
export const BARRAGE_HITS_MAX = 2

const strike = (sim: Sim, u: Unit, a: AbilityDef, t: Unit, mul = 1): void => {
  // A charged blow is a share of the target's health, not of the attacker's hit (#147).
  // A structure (the siege's gate, a ballista) is not a fighter: it takes the plain heavy blow.
  let base = a.pct && t.rank !== 'turret' ? t.s.maxHp * a.pct * mul : u.s.baseDmg * (a.dmg ?? 1) * mul
  // The tutorial level softens the big blows (charged cone, the lane charge) to a share of the hero's health.
  if (sim.chargedCap > 0 && t.rank === 'hero' && (a.charged || a.kind === 'charge')) base = Math.min(base, t.s.maxHp * sim.chargedCap)
  // Charged blows never take more than a share of the hero's current health (30-50 % by the foe's level, at least a fifth of his full bar).
  const cap = t.rank === 'hero' && (a.charged || a.kind === 'charge') ? chargeCapOf(u.level) : {}
  const dealt = dealDamage(sim, u, t, base, { type: a.type ?? 'physical', heavy: true, canCrit: false, ...(a.hits && a.hits > 1 ? { hits: a.hits } : {}), ...cap })
  if (dealt > 0 && a.status && t.alive) {
    const v = a.status.id === 'burn' || a.status.id === 'poison' || a.status.id === 'bleed' ? u.s.baseDmg * a.status.v : a.status.v
    applyStatus(sim, t, a.status.id, a.status.dur, v, u, { type: a.status.type })
  }
}

/** The wind-up is over: the ability lands. */
export const resolveAbility = (sim: Sim, u: Unit, act: Action): void => {
  const def = ENEMY_BY_ID[u.kind]
  const a = def?.abilities[act.ability]
  if (!a) return
  const foe = other(u)
  const r = a.r ?? 2
  const color = a.color ?? def!.color
  switch (a.kind) {
    case 'slam': {
      sim.emit({ t: 'fx', id: 'slam', x: u.x, z: u.z, r, color })
      for (const t of sim.inCircle(foe, u.x, u.z, r, hits)) { strike(sim, u, a, t); knockback(t, u.x, u.z, 5) }
      break
    }
    case 'smash': {
      sim.emit({ t: 'fx', id: a.fx ? 'burst:' + a.fx : 'slam', x: act.x, z: act.z, r, color })
      for (const t of sim.inCircle(foe, act.x, act.z, r, hits)) strike(sim, u, a, t)
      break
    }
    case 'root': {
      // Roots break out of the ground at the spot; whoever stands in them is held (one root on a hero at a time).
      const hold = a.status?.dur ?? 3
      let held: Unit | null = null
      for (const t of sim.inCircle(foe, act.x, act.z, r, hits)) {
        strike(sim, u, isRooted(t) ? { ...a, status: undefined } : a, t)
        if (t.alive && isRooted(t)) held ??= t
      }
      sim.emit({ t: 'fx', id: 'rootGrip', x: act.x, z: act.z, r, dur: held ? hold : 0.7, color, ...(held ? { x2: held.x, z2: held.z } : {}) })
      break
    }
    case 'rootLine': {
      // Five roots from the arms, one after another from the middle out; each lands on whoever is in its own lane.
      const n = a.count ?? 5
      const sx = u.x
      const sz = u.z
      const order = Array.from({ length: n }, (_, i) => i).sort((p, q) => Math.abs(p - (n - 1) / 2) - Math.abs(q - (n - 1) / 2))
      order.forEach((i, k) => {
        const ang = rootAngle(a, act.a, i)
        sim.after(k * 0.09, () => {
          if (!u.alive) return
          sim.emit({ t: 'fx', id: 'rootLane', x: sx, z: sz, a: ang, r, dur: 0.5, color })
          for (const t of sim.inLine(foe, sx, sz, ang, r, ROOT_HALF, hits)) strike(sim, u, a, t)
        })
      })
      break
    }
    case 'lunge': {
      // A spider's jump: no warning on the ground, the crouch is the only sign.
      const t = sim.live(act.targetId)
      if (!t || !t.alive || Math.hypot(t.x - u.x, t.z - u.z) > a.range + 2) break
      const ang = angleTo(u.x, u.z, t.x, t.z)
      const bx = t.x - Math.sin(ang) * (t.r + u.r)
      const bz = t.z - Math.cos(ang) * (t.r + u.r)
      sim.emit({ t: 'fx', id: 'dash', x: u.x, z: u.z, x2: bx, z2: bz, color })
      if (!isSolidAt(sim.grid, bx, bz)) { u.x = bx; u.z = bz }
      u.px = u.x
      u.pz = u.z
      strike(sim, u, a, t)
      break
    }
    case 'cone': {
      sim.emit({ t: 'fx', id: a.fx === 'breath' ? 'breath' : 'cleave', x: u.x, z: u.z, r, a: act.a, color, dur: rad(a.w ?? 30), ...(a.charged ? { charged: true as const } : {}) })
      for (const t of sim.inCone(foe, u.x, u.z, act.a, r, rad(a.w ?? 30), hits)) strike(sim, u, a, t)
      break
    }
    case 'line': {
      sim.emit({ t: 'fx', id: 'beam', x: u.x, z: u.z, x2: u.x + Math.sin(act.a) * r, z2: u.z + Math.cos(act.a) * r, r: a.w ?? 1, color })
      for (const t of sim.inLine(foe, u.x, u.z, act.a, r, a.w ?? 1, hits)) strike(sim, u, a, t)
      break
    }
    case 'charge': {
      for (const t of sim.inLine(foe, u.x, u.z, act.a, r, (a.w ?? 1) + 0.2, hits)) { strike(sim, u, a, t); knockback(t, u.x, u.z, 6) }
      // The body follows through: a shove that decays over the line's length.
      u.kx = Math.sin(act.a) * r * 8
      u.kz = Math.cos(act.a) * r * 8
      sim.emit({ t: 'fx', id: 'dash', x: u.x, z: u.z, x2: u.x + Math.sin(act.a) * r, z2: u.z + Math.cos(act.a) * r, color })
      break
    }
    case 'shot':
    case 'volley': {
      const n = a.kind === 'volley' ? (a.count ?? 3) : 1
      const spread = rad(a.w ?? 14)
      for (let i = 0; i < n; i++) {
        const off = n === 1 ? 0 : (i / (n - 1) - 0.5) * spread * (n - 1)
        const ang = act.a + off
        fire(sim, {
          fx: a.fx ?? 'bolt', src: u, tx: u.x + Math.sin(ang) * 12, tz: u.z + Math.cos(ang) * 12, speed: 12.5,
          dmg: u.s.baseDmg * (a.dmg ?? 1), type: a.type ?? 'pierce', life: 1.3, color,
          status: a.status ? { ...a.status, v: a.status.id === 'poison' || a.status.id === 'burn' ? u.s.baseDmg * a.status.v : a.status.v } : undefined
        })
      }
      break
    }
    case 'lob': {
      fire(sim, {
        fx: a.fx ?? 'bomb', src: u, tx: act.x, tz: act.z, speed: 0, lob: LOB_FLIGHT, aoe: r, dmg: u.s.baseDmg * (a.dmg ?? 1),
        type: a.type ?? 'physical', color, heavy: true,
        status: a.status ? { ...a.status, v: a.status.id === 'poison' || a.status.id === 'burn' ? u.s.baseDmg * a.status.v : a.status.v } : undefined
      })
      break
    }
    case 'rain': {
      // Several waves on the same ground: arrows fall all over the circle, then it is hit (a little each time).
      const n = a.hits ?? 4
      for (let k = 0; k < n; k++) {
        sim.after(k * (a.gap ?? 0.5), () => {
          if (!u.alive) return
          // A sunflower spread, no dice: the arrows are looks, and the fight's own rolls are not theirs to spend.
          for (let i = 0; i < 4; i++) {
            const j = k * 4 + i
            const ang = j * 2.399963
            const d = Math.sqrt((j + 0.5) / (n * 4)) * r * 0.9
            sim.emit({ t: 'fx', id: 'fall:' + (a.fx ?? 'arrow'), x: act.x + Math.cos(ang) * d, z: act.z + Math.sin(ang) * d, dur: RAIN_FALL, color })
          }
        })
        sim.after(k * (a.gap ?? 0.5) + RAIN_FALL, () => {
          if (!u.alive) return
          sim.emit({ t: 'fx', id: 'burst:' + (a.fx ?? 'arrow'), x: act.x, z: act.z, r, color })
          for (const v of sim.inCircle(foe, act.x, act.z, r, hits)) strike(sim, u, a, v)
        })
      }
      break
    }
    case 'spears': {
      // One spear after another down the lane the warning showed; each stops at the first body it meets.
      const n = a.hits ?? 3
      const sx = u.x
      const sz = u.z
      const speed = 17
      for (let k = 0; k < n; k++) {
        sim.after(k * (a.gap ?? 0.3), () => {
          if (!u.alive) return
          fire(sim, {
            fx: a.fx ?? 'spear', src: u, x: sx, z: sz, tx: sx + Math.sin(act.a) * 12, tz: sz + Math.cos(act.a) * 12, speed,
            dmg: u.s.baseDmg * (a.dmg ?? 1), type: a.type ?? 'pierce', life: r / speed, r: Math.max(0.3, (a.w ?? 1) - 0.4), color, heavy: true
          })
        })
      }
      break
    }
    case 'barrage': {
      const n = a.count ?? 4
      const t = sim.live(act.targetId)
      const cx = t?.x ?? act.x
      const cz = t?.z ?? act.z
      // One volley hits any one body at most BARRAGE_HITS_MAX times (#playtest-weakspots round 2 #3: the King's six bombs took a hero
      // from 248 to 106 in four seconds, each blow under the 20 % cap and the carpet far over it).
      const struck = new Map<number, number>()
      // The volley is one warning from its first bomb to its last: nobody of the pack lays another meanwhile (#playtest-weakspots #2).
      u.volleyUntil = Math.max(u.volleyUntil ?? 0, sim.time + (n - 1) * BARRAGE_GAP + BARRAGE_WARN)
      for (let i = 0; i < n; i++) {
        // The first circle is on the target; the rest scatter round it.
        const ang = sim.rng() * Math.PI * 2
        const d = i === 0 ? 0 : 1.6 + sim.rng() * 4.2
        const x = cx + Math.cos(ang) * d
        const z = cz + Math.sin(ang) * d
        const delay = i * BARRAGE_GAP
        sim.after(delay, () => {
          if (!u.alive) return
          sim.emit({ t: 'tele', tele: { shape: 'circle', x, z, r, w: 0, a: 0, dur: BARRAGE_WARN, team: u.team, src: u.id } })
          sim.emit({ t: 'fx', id: 'fall:' + (a.fx ?? 'bomb'), x, z, r, dur: BARRAGE_WARN, color })
        })
        sim.after(delay + BARRAGE_WARN, () => {
          if (!u.alive) return
          sim.emit({ t: 'fx', id: 'burst:' + (a.fx ?? 'bomb'), x, z, r, color })
          for (const v of sim.inCircle(other(u), x, z, r, hits)) {
            const k = struck.get(v.id) ?? 0
            if (k >= BARRAGE_HITS_MAX) continue
            struck.set(v.id, k + 1)
            strike(sim, u, a, v)
          }
        })
      }
      break
    }
    case 'leap': {
      if (!isSolidAt(sim.grid, act.x, act.z)) { u.x = act.x; u.z = act.z } else if (nearestOpen(sim.grid, act.x, act.z, out2, 3)) { u.x = out2[0]; u.z = out2[1] }
      sim.emit({ t: 'fx', id: 'slam', x: u.x, z: u.z, r, color })
      for (const t of sim.inCircle(foe, u.x, u.z, r, hits)) { strike(sim, u, a, t); knockback(t, u.x, u.z, 5) }
      break
    }
    case 'blink': {
      const t = sim.live(act.targetId)
      if (t && Math.hypot(t.x - u.x, t.z - u.z) < 3 + t.r) {
        sim.emit({ t: 'fx', id: 'cleave', x: u.x, z: u.z, r: 2.4, a: angleTo(u.x, u.z, t.x, t.z), color, dur: rad(50) })
        strike(sim, u, a, t)
      }
      break
    }
    case 'summon': {
      const n = a.count ?? 2
      // A summoner keeps at most six of its own alive (or its ability's own cap).
      let mine = 0
      for (const m of sim.units) if (m.alive && m.ownerId === u.id) mine++
      for (let i = 0; i < n && mine + i < (a.max ?? 6); i++) {
        const ang = sim.rng() * Math.PI * 2
        const d = u.r + 1.2 + sim.rng() * 1.5
        const m = spawnEnemy(sim, a.spawn ?? 'goblin', u.x + Math.cos(ang) * d, u.z + Math.sin(ang) * d, u.group, u)
        if (m) sim.emit({ t: 'fx', id: 'summon', x: m.x, z: m.z, color })
      }
      break
    }
    case 'heal': {
      // The most hurt ally in reach (itself included).
      let best: Unit | null = null
      let worst = 0.95
      for (const m of sim.units) {
        if (!m.alive || m.team !== u.team) continue
        if (Math.hypot(m.x - u.x, m.z - u.z) > a.range) continue
        const f = m.hp / m.s.maxHp
        if (f < worst) { worst = f; best = m }
      }
      if (best) {
        heal(sim, best, u.s.baseDmg * (a.dmg ?? 2) * 3)
        sim.emit({ t: 'fx', id: 'heal', x: best.x, z: best.z, unit: best.id, color: '#7dff8a' })
      }
      break
    }
    case 'enrage': {
      for (const m of sim.units) {
        if (!m.alive || m.team !== u.team || Math.hypot(m.x - u.x, m.z - u.z) > 9) continue
        applyStatus(sim, m, 'enrage', 9, 0.3, u, { quiet: m !== u })
      }
      sim.emit({ t: 'fx', id: 'roar', x: u.x, z: u.z, r: 6, color })
      break
    }
  }
  // Lingering ground from an element (a breath leaves fire, a spit leaves venom).
  if ((a.kind === 'smash' || a.kind === 'lob') && a.fx === 'venom') {
    addField(sim, { fx: 'venom', kind: 'poison', src: u, x: act.x, z: act.z, r: r * 0.8, dur: 4, every: 0.5, dmg: u.s.baseDmg * 0.18, type: 'poison', color })
  }
  // A hellhound's landing scorches (or freezes) the ground for a moment.
  if (a.patch === 'fire') addField(sim, { fx: 'burning', kind: 'burnGround', src: u, x: u.x, z: u.z, r: r * 0.8, dur: 3, every: 0.5, dmg: u.s.baseDmg * 0.15, type: 'fire', v: u.s.baseDmg * 0.1, color })
  else if (a.patch === 'frost') addField(sim, { fx: 'frost', kind: 'web', src: u, x: u.x, z: u.z, r: r * 0.8, dur: 3, every: 0.5, dmg: u.s.baseDmg * 0.08, type: 'frost', color })
  // A blow that throws the caster off balance (the cyclops brute): it reels, open to harder hits.
  if (a.daze) {
    applyStatus(sim, u, 'stun', a.daze, 1, u)
    applyStatus(sim, u, 'vulnerable', a.daze, DAZE_VULNERABLE, u)
  }
}

/** How much more a dazed caster takes (`AbilityDef.daze`). */
export const DAZE_VULNERABLE = 0.5
