import { chargeCapOf } from '../chargeCap'
import { ENEMY_BY_ID } from '../../data/enemies'
import { CELL, isSolidAt, isSolidCell, nearestOpen } from '../grid'
import { applyStatus, dealDamage, removeStatus } from '../combat'
import { cellIndex, face, raiseWall, setGoal, stop, walk } from '../actors'
import { hasStatus, newAction, type Sim } from '../world'
import type { Action, BossState, Team, Telegraph, Unit } from '../types'

/**
 * ─── The boss kit (#74) ──────────────────────────────────────────────────────
 *
 * The mechanics a scripted boss is built from, shared by every script:
 *
 *   lanes      how far a run goes before it meets rock (the warning shows
 *              exactly that far)
 *   charge     a run down a lane that carries whoever it hits until the wall
 *              (pinned, stunned) or, missing, rams the wall and is DAZED
 *              (stars, hurt more) — the punish window
 *   moves      a scripted wind-up (`move`): an action the script lands itself
 *   exit       leave the field by the way in, then be GONE (no body, no loot,
 *              not counted): a mount running off, a cameo leaving
 *   props      the arena's own solid things (pillars, hay wagons, support
 *              beams, islands, braziers, rune stones), raised round the boss's home for the fight: a run
 *              that meets one is the script's to judge (`propAt`)
 */

/** An action whose landing is the script's (`landScripted`), not the def's abilities. */
export const SCRIPTED = -2

export const newBossState = (script: string): BossState => ({
  script, phase: 1, mode: '', modeT: 0, sub: '', goalX: 0, goalZ: 0, dx: 0, dz: 1, speed: 0, left: 0, alt: 0, carry: 0, next: 0, n: 0, marks: [], cd: {}, guard: 1
})

export const other = (u: Unit): Team => (u.team === 0 ? 1 : 0)

/** Metres from (x, z) along (dx, dz) to the first rock or wall (capped at `max`). */
export const laneLength = (sim: Sim, x: number, z: number, dx: number, dz: number, max: number, pad = 0.4): number => {
  const step = 0.35
  for (let d = step; d <= max; d += step) {
    if (isSolidAt(sim.grid, x + dx * (d + pad), z + dz * (d + pad))) return Math.max(0, d - step)
  }
  return max
}

/** Raise a warning on the ground for `u`'s move. */
export const warn = (sim: Sim, u: Unit, t: Omit<Telegraph, 'team' | 'src'> & { team?: Team }): void => {
  sim.emit({ t: 'tele', tele: { team: u.team, src: u.id, ...t } })
}

/**
 * Begin a scripted move: an action named `id` (the animation reads the name:
 * 'charge', 'slam', 'cone', 'leap', 'lob', 'enrage' …) that lands after
 * `windup` through the script's `land`, and frees the unit after `recover`.
 */
export const move = (sim: Sim, u: Unit, id: string, windup: number, recover: number, tgt: Unit | null, x = tgt?.x ?? u.x, z = tgt?.z ?? u.z, style = 1, sfx?: string): Action => {
  stop(u)
  // It faces whom it strikes from the first moment of the wind-up (its body is seen coming round: `bossTurn`, `rigs/anim.ts`).
  // A move that names a place and no one is struck from where it stands (the Elder Dragon's tail sweeps behind it).
  if (tgt) face(u, tgt.x, tgt.z)
  const act = newAction(u, id, windup, windup + recover, tgt?.id ?? 0, x, z, SCRIPTED)
  u.action = act
  u.anim = 'cast'
  u.animT = 0
  u.animStyle = style
  sim.emit({ t: 'cast', src: u.id, skill: 'enemy:' + id, x: u.x, z: u.z, tx: x, tz: z, sfx })
  return act
}

/** Hit `t` as `u`'s ability would: a multiple of its base hit, heavy. */
export const strikeFor = (sim: Sim, u: Unit, t: Unit, mul: number, type = ENEMY_BY_ID[u.kind]?.type ?? 'physical', capped = false): number =>
  dealDamage(sim, u, t, u.s.baseDmg * mul, { type, heavy: true, canCrit: false, ...(capped ? chargeCapOf(u.level) : {}) })


// ─── Dazed ──────────────────────────────────────────────────────────────────

/**
 * Stars over its head for `dur` seconds: it cannot act, and takes `vuln` more
 * damage. Applied straight (a boss shrugs off most stuns; this one is its own
 * mistake and is meant to be punished in full).
 */
export const daze = (sim: Sim, u: Unit, dur: number, vuln = 0.5): void => {
  const b = u.boss
  if (b) { b.mode = 'dazed'; b.modeT = 0 }
  stop(u)
  u.action = null
  removeStatus(u, 'stun')
  u.statuses.push({ id: 'stun', t: dur, dur, v: 1, n: 1, src: u.id, tick: 0.5 })
  if (vuln > 0) applyStatus(sim, u, 'vulnerable', dur, vuln, u, { quiet: true })
  sim.emit({ t: 'status', tgt: u.id, id: 'stun', x: u.x, z: u.z, h: u.h })
}

// ─── The charge ─────────────────────────────────────────────────────────────

export interface ChargeOpts {
  /** Run speed, m/s. */
  speed: number
  /** The longest run, metres. */
  max: number
  /** Damage (× base hit) to whoever it runs down, and when it pins them to the wall. */
  dmg: number
  pinDmg: number
  /** Seconds the pinned one stays stunned on the wall. */
  pinStun: number
  /** Seconds it stands dazed when it rams the wall with nobody on its horns (0: it just stops). */
  daze: number
  /** Carries whoever it hits (a gore); else knocks them aside and runs on (a dash). */
  carry: boolean
  /** What ramming the wall at (x, z) does: seconds dazed (0: it just stops). Overrides `daze`. */
  wallDaze?: (sim: Sim, x: number, z: number, u: Unit) => number
  /** The recorded sounds of the run (#249, `audio/bossSounds.ts`): the wind-up, the run, the pin on the wall, the ram that daze it, and by the kind of prop it rams (a pillar, an ice spike) instead. */
  sfx?: { wind?: string; run?: string; pin?: string; daze?: string; prop?: Readonly<Record<string, string>> }
}

const charges = new WeakMap<BossState, ChargeOpts>()

/** Wind up a charge at `tgt`: the lane to the wall shows for `windup` seconds, then it runs (`land` → `runCharge`). */
export const windCharge = (sim: Sim, u: Unit, tgt: Unit, windup: number, o: ChargeOpts): void => windChargeAt(sim, u, tgt.x, tgt.z, windup, o, tgt)

/** The same, at a spot (a blind boss charges at the last noise it heard). */
export const windChargeAt = (sim: Sim, u: Unit, x: number, z: number, windup: number, o: ChargeOpts, tgt: Unit | null = null): void => {
  const b = u.boss!
  const a = Math.atan2(x - u.x, z - u.z)
  const dx = Math.sin(a)
  const dz = Math.cos(a)
  const len = laneLength(sim, u.x, u.z, dx, dz, o.max, u.r)
  b.dx = dx
  b.dz = dz
  // A lane that ends at rock is run all the way into it; one that ends in the open just stops.
  b.left = len < o.max - 0.4 ? len + 2 : len
  charges.set(b, o)
  move(sim, u, 'charge', windup, 0, tgt, u.x + dx * len, u.z + dz * len, 3, o.sfx?.wind)
  if (!tgt) face(u, x, z)
  warn(sim, u, { shape: 'line', x: u.x, z: u.z, r: len + u.r, w: u.r * 0.9, a, dur: windup, wind: windup })
}

/** The wind-up is over: the run begins. */
export const runCharge = (sim: Sim, u: Unit): void => {
  const b = u.boss!
  const o = charges.get(b)
  if (!o) return
  b.mode = 'charge'
  b.modeT = 0
  b.speed = o.speed
  b.carry = 0
  u.action = null
  u.anim = 'walk'
  sim.emit({ t: 'fx', id: 'dash', x: u.x, z: u.z, x2: u.x + b.dx * b.left, z2: u.z + b.dz * b.left, color: ENEMY_BY_ID[u.kind]?.color, sfx: o.sfx?.run })
}

const hitsBuf: Unit[] = []
const out2: [number, number] = [0, 0]

/** A body pushed into rock (carried on a charge) is put back on the nearest open ground. */
const keepOut = (sim: Sim, c: Unit): void => {
  if (!isSolidAt(sim.grid, c.x, c.z) || !nearestOpen(sim.grid, c.x, c.z, out2, 3)) return
  c.x = out2[0]
  c.z = out2[1]
}

/** One step of a run: carry, ram, or stop. Returns false once the run is over. */
export const stepCharge = (sim: Sim, u: Unit, dt: number): boolean => {
  const b = u.boss!
  const o = charges.get(b)
  if (!o) { b.mode = ''; return false }
  const stepLen = Math.min(b.left, b.speed * dt)
  const subs = Math.max(1, Math.ceil(stepLen / 0.3))
  const carried = b.carry ? sim.live(b.carry) : undefined
  for (let s = 0; s < subs; s++) {
    const nx = u.x + b.dx * (stepLen / subs)
    const nz = u.z + b.dz * (stepLen / subs)
    // Rock ahead: the wall.
    if (isSolidAt(sim.grid, nx + b.dx * u.r, nz + b.dz * u.r)) {
      ram(sim, u, o, carried)
      return false
    }
    u.x = nx
    u.z = nz
    b.left -= stepLen / subs
    if (!b.carry) {
      for (const t of sim.inCircle(other(u), u.x + b.dx * u.r * 0.6, u.z + b.dz * u.r * 0.6, u.r * 0.7, hitsBuf)) {
        if (o.carry && t.rank === 'hero') {
          b.carry = t.id
          strikeFor(sim, u, t, o.dmg, undefined, true)
          // Caught on its tusks: helpless until the wall (or the end of the run).
          applyStatus(sim, t, 'stun', 6, 1, u, { quiet: true })
          sim.emit({ t: 'fx', id: 'slam', x: t.x, z: t.z, r: 1.4, color: '#ffffff' })
        } else {
          strikeFor(sim, u, t, o.dmg, undefined, true)
          t.kx += -b.dz * 7 * Math.sign((t.x - u.x) * -b.dz + (t.z - u.z) * b.dx || 1)
          t.kz += b.dx * 7 * Math.sign((t.x - u.x) * -b.dz + (t.z - u.z) * b.dx || 1)
        }
      }
    }
  }
  // The one it carries rides on its front.
  const c = b.carry ? sim.live(b.carry) : undefined
  if (c) {
    c.x = u.x + b.dx * (u.r + c.r * 0.8)
    c.z = u.z + b.dz * (u.r + c.r * 0.8)
    // Never into the rock: pressed against it, on open ground.
    keepOut(sim, c)
    c.facing = Math.atan2(-b.dx, -b.dz)
    c.action = null
  }
  if (b.left <= 0.05) {
    // The end of the run with no wall: it skids to a stop and lets go.
    if (c) { removeStatus(c, 'stun'); applyStatus(sim, c, 'stun', o.pinStun * 0.5, 1, u) }
    b.mode = ''
    b.carry = 0
    u.aiT = 0.8
    return false
  }
  u.anim = 'walk'
  face(u, u.x + b.dx, u.z + b.dz)
  return true
}

/** It reaches the wall: pin whoever it carries against it, or ram it and stand dazed. */
const ram = (sim: Sim, u: Unit, o: ChargeOpts, carried: Unit | undefined): void => {
  const b = u.boss!
  const color = ENEMY_BY_ID[u.kind]?.color
  // Which sound the blow on the wall makes: the pin, or the prop it rams (a pillar, an ice spike), or the plain stop.
  const prop = !carried && o.sfx?.prop ? propAt(sim, u.x + b.dx * (u.r + 0.4), u.z + b.dz * (u.r + 0.4)) : ''
  const blow = carried ? o.sfx?.pin : (prop && o.sfx?.prop?.[prop]) || o.sfx?.daze
  sim.emit({ t: 'fx', id: 'quake', x: u.x + b.dx * u.r, z: u.z + b.dz * u.r, r: 2.2, color, sfx: blow })
  b.mode = ''
  b.carry = 0
  if (carried && carried.alive) {
    // Pinned against the rock: the full blow, and held there.
    strikeFor(sim, u, carried, o.pinDmg, undefined, true)
    keepOut(sim, carried)
    removeStatus(carried, 'stun')
    applyStatus(sim, carried, 'stun', o.pinStun, 1, u)
    // It backs off the wall to come again.
    u.kx = -b.dx * 6
    u.kz = -b.dz * 6
    u.aiT = 1.2
    return
  }
  const d = o.wallDaze ? o.wallDaze(sim, u.x + b.dx * (u.r + 0.4), u.z + b.dz * (u.r + 0.4), u) : o.daze
  if (d > 0) daze(sim, u, d)
  else u.aiT = 0.6
}

// ─── The arena's props ──────────────────────────────────────────────────────

/** The props a script may raise (`WallRocks` draws each; the view raises them without a quake). */
export const ARENA_PROPS: ReadonlySet<string> = new Set(['pillar', 'wagon', 'beam', 'isle', 'brazier', 'rune', 'throne'])
/** A prop stands the whole fight (until a run breaks it). */
const PROP_DUR = 1e6

/** Is the cell (i, j) open, with open ground all round it (a prop never closes a way)? */
const openAround = (sim: Sim, i: number, j: number): boolean => {
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (isSolidCell(sim.grid, i + di, j + dj)) return false
  return true
}

/**
 * Raise `n` props of kind `fx` round the boss's home, `rMin`-`rMax` metres
 * out and spread evenly round it: one cell each, on open ground with open
 * ground all round (the way through is never shut), clear of chests and of
 * anyone standing there. Returns how many stood up.
 */
export const raiseProps = (sim: Sim, u: Unit, fx: string, n: number, rMin: number, rMax: number): number => {
  const g = sim.grid
  const a0 = sim.rng() * Math.PI * 2
  let made = 0
  for (let k = 0; k < n; k++) {
    let done = false
    for (let t = 0; t < 24 && !done; t++) {
      const a = a0 + (k / n) * Math.PI * 2 + (t % 2 ? 1 : -1) * Math.ceil(t / 2) * 0.13
      const r = rMin + ((t * 0.37 + k * 0.19) % 1) * (rMax - rMin)
      const x = u.homeX + Math.sin(a) * r
      const z = u.homeZ + Math.cos(a) * r
      const i = Math.floor(x / CELL)
      const j = Math.floor(z / CELL)
      if (i < 1 || j < 1 || i >= g.w - 1 || j >= g.h - 1 || !openAround(sim, i, j)) continue
      const cx = (i + 0.5) * CELL
      const cz = (j + 0.5) * CELL
      if (sim.chests.some(c => Math.hypot(c.x - cx, c.z - cz) < 3 || Math.hypot(c.sx - cx, c.sz - cz) < 2)) continue
      if (sim.units.some(q => q.alive && Math.hypot(q.x - cx, q.z - cz) < CELL + q.r)) continue
      raiseWall(sim, [j * g.w + i], PROP_DUR, fx)
      made++
      done = true
    }
  }
  return made
}

/**
 * Raise one prop of kind `fx` `rMin`-`rMax` metres from the boss's home, as near the bearing `a` (radians, atan2(dx, dz)) as
 * the ground allows: the same rules as `raiseProps` (open all round, clear of chests and bodies). Where it stood, or null.
 */
export const raisePropToward = (sim: Sim, u: Unit, fx: string, a: number, rMin: number, rMax: number): { x: number; z: number } | null => {
  const g = sim.grid
  for (let t = 0; t < 40; t++) {
    const aa = a + (t % 2 ? 1 : -1) * Math.ceil(t / 2) * 0.16
    for (const f of [0, 0.5, 1]) {
      const r = rMin + f * (rMax - rMin)
      const i = Math.floor((u.homeX + Math.sin(aa) * r) / CELL)
      const j = Math.floor((u.homeZ + Math.cos(aa) * r) / CELL)
      if (i < 1 || j < 1 || i >= g.w - 1 || j >= g.h - 1 || !openAround(sim, i, j)) continue
      const cx = (i + 0.5) * CELL
      const cz = (j + 0.5) * CELL
      if (sim.chests.some(c => Math.hypot(c.x - cx, c.z - cz) < 3 || Math.hypot(c.sx - cx, c.sz - cz) < 2)) continue
      if (sim.units.some(q => q.alive && Math.hypot(q.x - cx, q.z - cz) < CELL + q.r)) continue
      raiseWall(sim, [j * g.w + i], PROP_DUR, fx)
      return { x: cx, z: cz }
    }
  }
  return null
}

/** The prop standing on the cell at (x, z), if any: its kind, or ''. */
export const propAt = (sim: Sim, x: number, z: number): string => {
  const k = cellIndex(sim, x, z)
  if (k < 0) return ''
  for (const w of sim.walls) if (w.cells.includes(k)) return w.fx
  return ''
}

// ─── Leaving the field ──────────────────────────────────────────────────────

/** Turn and leave by the way in (the zone's start), then be gone. */
export const exitField = (sim: Sim, u: Unit): void => {
  const b = u.boss!
  b.mode = 'exit'
  b.modeT = 0
  u.action = null
  removeStatus(u, 'stun')
  u.targetId = 0
  setGoal(sim, u, sim.start.x, sim.start.z)
}

export const stepExit = (sim: Sim, u: Unit, dt: number): void => {
  const b = u.boss!
  if (!u.hasGoal) setGoal(sim, u, sim.start.x, sim.start.z)
  u.anim = walk(sim, u, dt, 2.2) ? 'walk' : 'idle'
  // Out of sight down the way in (or stuck): gone.
  if (b.modeT > 5.5 || Math.hypot(u.x - sim.hero.unit.x, u.z - sim.hero.unit.z) > 22) despawn(sim, u)
}

/** Gone from the field: no body, no loot, no kill counted. */
export const despawn = (sim: Sim, u: Unit): void => {
  if (u.boss) { u.boss.mode = 'gone'; u.boss.carry = 0 }
  u.alive = false
  u.hp = 0
  u.action = null
  u.deadT = 99
  sim.emit({ t: 'fx', id: 'gone', x: u.x, z: u.z, unit: u.id })
}

/** Break the temporary wall (an ice spike) standing on the cell at (x, z), if any: its fx, or ''. */
export const shatterWallAt = (sim: Sim, x: number, z: number): string => {
  const k = cellIndex(sim, x, z)
  if (k < 0) return ''
  for (const w of sim.walls) {
    if (!w.cells.includes(k)) continue
    // It goes on the next step (`stepWalls`), and everyone may walk there again.
    w.dur = Math.min(w.dur, w.t)
    return w.fx
  }
  return ''
}

/** Shout the line of a beat (`data/dialogs/bosses.ts`) — once a fight. */
export const bark = (sim: Sim, u: Unit, boss: string, beat: string): void => {
  const b = u.boss
  if (b) {
    if (b.marks.includes('bark:' + beat)) return
    b.marks.push('bark:' + beat)
  }
  sim.emit({ t: 'bark', unit: u.id, key: `dlg.bark.${boss}.${beat}.1` })
}

/** Is it holding still as a mistake (the window to punish)? */
export const isDazed = (u: Unit): boolean => u.boss?.mode === 'dazed' && hasStatus(u, 'stun')

/**
 * A boss's own warning still on the ground (#playtest-weakspots #2): its pack (the boss and his mount, the King and Tusker) starts
 * no other until that one has landed, so meteors, rings and lanes are read one at a time and never overlap.
 */
export const bossTeleLive = (sim: Sim, u: Unit): boolean => {
  if (!u.boss) return false
  // A volley still being laid by one of the pack (the King's bombs, a beat apart): it is on the ground until its last one lands.
  // …or one of its other bosses winding up a barrage, whose bombs fall once the wind-up is over.
  for (const q of sim.units) {
    if (!q.alive || !q.boss || q.group !== u.group) continue
    if ((q.volleyUntil ?? 0) > sim.time) return true
    if (q !== u && q.action && !q.action.done && q.action.id === 'barrage' && q.action.t < q.action.hitAt) return true
  }
  for (const d of sim.dangers) {
    if (d.at < sim.time || d.tele.team !== u.team || !d.tele.src) continue
    const s = sim.get(d.tele.src)
    if (s && s.alive && s.boss && s.group === u.group) return true
  }
  return false
}
