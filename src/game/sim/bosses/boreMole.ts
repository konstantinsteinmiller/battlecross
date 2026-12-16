import { MOLE } from '../../data/undercroft'
import { fire, raiseWall } from '../actors'
import { applyStatus, dealDamage, knockback, removeStatus } from '../combat'
import { CELL, hasLineOfSight, isSolidAt, nearestOpen } from '../grid'
import type { BossState } from '../types'
import type { Sim } from '../world'
import type { Unit } from '../types'
import type { BossScript } from './index'
import { daze, move, warn } from './kit'

/**
 * ─── The Bore Mole (the Smugglers' Undercroft, #251) ─────────────────────────
 *
 * A mole the size of a wagon, a steel drill on its forehead and razor claws. Three moves, no walking up to the hero (it never charges or
 * chases: what it does, it does from where it stands):
 *
 *   drills   a cone of five bore heads (seven below half health), the middle one on the hero's own spot when it lands: step out of the fan
 *   dive     it points the drill at the floor and bores a hole, goes in head first (the hole stays open three seconds, with its cracks), a mound
 *            running under the stone toward the hero; the last moment the place shows on the floor, a second hole breaks open there, and
 *            it comes up out of it drill first (a wide blow). It lies open a moment after: that is the window to hit it
 *   cage     it pounds the ground: a second later, whoever stands in the circle is shut in a ring of stone for three seconds, and the mole is
 *            already under the floor: the dive comes up in the middle of the cage. A hero who runs from it is not let off: the pound finds
 *            him far off too (a crack runs across the ground to his feet), and the dive follows whether it caught him or not
 *
 * Roll out of the cage's circle and there is no cage.
 */

interface MoleState {
  /** Under the floor: 'bore' (drilling in), 'dig' (running toward the hero), 'lock' (the spot is shown), 'up' (coming up), '' (up and about). */
  stage: '' | 'bore' | 'dig' | 'lock' | 'up'
  t: number
  tx: number
  tz: number
  /** Where the hole it goes in by is, and where it was when it began. */
  hx: number
  hz: number
  sx: number
  sz: number
  /** A cage that caught him, or a pound from afar: seconds until the dive that follows it (0: none coming). */
  follow: number
  mound: number
  /** The pound in flight is the far one (the dive follows it either way). */
  far: boolean
  /** Seconds to the next pulse of the coming-up place's ring. */
  ring: number
  /** It has come up for the kill (at `LAST_STAND` of its health it stays above ground, once dazed long). */
  last: boolean
}
const states = new WeakMap<BossState, MoleState>()
const state = (b: BossState): MoleState => {
  let s = states.get(b)
  if (!s) { s = { stage: '', t: 0, tx: 0, tz: 0, hx: 0, hz: 0, sx: 0, sz: 0, follow: 0, mound: 0, far: false, ring: 0, last: false }; states.set(b, s) }
  return s
}

const COLOR = '#9a8aa0'
/** Below this share of its health it no longer goes under the floor (#playtest-weakspots round 2 #11: at about 1 % it burrowed for
 *  another whole cycle): no dive, no cage; it lies open once for `LAST_OPEN_S`, then only throws its drills. */
export const LAST_STAND = 0.05
const LAST_OPEN_S = 3.5
const open2: [number, number] = [0, 0]
/** How far in front of it the hole is bored (m), and how steeply it noses down going in (rad). */
const HEAD_REACH = 1.9
const NOSE_DOWN = 1.32
const NOSE_UP = -1.3
const easeOut = (k: number): number => 1 - (1 - k) * (1 - k)
const ease = (k: number): number => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))

const aimAt = (u: Unit, x: number, z: number): number => Math.atan2(x - u.x, z - u.z)
/** The drills: the wind-up (s), and how long before they fly its red cone stops following him. */
export const VOLLEY_WIND = 0.9
export const VOLLEY_LOCK = 0.5

/** The body's pitch for the picture (+: nose down). */
const pose = (u: Unit, pitch: number): void => { u.stunt = pitch ? { lift: 0, flip: 0, pitch } : undefined }

/** A hole breaks open in the floor for `MOLE.dive.hole` seconds. */
const hole = (sim: Sim, x: number, z: number): void => {
  sim.emit({ t: 'fx', id: 'hole', x, z, r: MOLE.dive.holeR, dur: MOLE.dive.hole, sfx: '-' })
}

/** The dive begins: it faces the hero, points the drill at the floor and bores. */
const dive = (sim: Sim, u: Unit, s: MoleState, tgt: Unit | null): void => {
  const b = u.boss!
  s.stage = 'bore'
  s.t = 0
  s.mound = 0
  s.tx = tgt?.x ?? u.x
  s.tz = tgt?.z ?? u.z
  if (tgt) u.facing = aimAt(u, tgt.x, tgt.z)
  s.sx = u.x
  s.sz = u.z
  // The hole is bored a body's length in front of it (on its own spot where the floor in front is rock).
  let hx = u.x + Math.sin(u.facing) * HEAD_REACH
  let hz = u.z + Math.cos(u.facing) * HEAD_REACH
  if (isSolidAt(sim.grid, hx, hz)) { hx = u.x; hz = u.z }
  s.hx = hx
  s.hz = hz
  b.mode = 'air'
  b.modeT = 0
  u.action = null
  u.anim = 'idle'
  applyStatus(sim, u, 'invulnerable', 99, 1, u, { quiet: true })
  hole(sim, hx, hz)
  sim.emit({ t: 'fx', id: 'burst:rock', x: hx, z: hz, r: 2.2, color: COLOR, sfx: 'moleBore' })
}

/** Up it comes under the shown place, drill first: the blow lands as it breaks out, then it lies open. */
const rise = (sim: Sim, u: Unit, s: MoleState): void => {
  const b = u.boss!
  s.stage = 'up'
  s.t = 0
  removeStatus(u, 'invulnerable')
  u.x = u.px = s.tx
  u.z = u.pz = s.tz
  sim.emit({ t: 'fx', id: 'quake', x: s.tx, z: s.tz, r: MOLE.dive.radius, color: COLOR, sfx: 'moleRise' })
  sim.emit({ t: 'fx', id: 'burst:rock', x: s.tx, z: s.tz, r: MOLE.dive.radius * 0.8, color: COLOR, sfx: 'drillJam' })
  const h = sim.hero.unit
  if (h.alive && Math.hypot(h.x - s.tx, h.z - s.tz) < MOLE.dive.radius + h.r) {
    dealDamage(sim, u, h, u.s.baseDmg * 2.2, { type: 'physical', heavy: true, canCrit: false })
    knockback(h, s.tx, s.tz, 9)
  }
  b.cd.dive = b.phase >= 2 ? 8 : 11
}

/**
 * The cage as it is shown and as it rises (owner, 2026-12-15: it was shown as a filled circle, the sign of a blow that hurts all
 * inside it; it is a wall): the middle of the cell under (x, z), half its outer width, and the wall's thickness. The warning is a
 * square frame over exactly the cells `cage` raises.
 */
export const cageAt = (x: number, z: number): { x: number; z: number; r: number; w: number } => ({
  x: (Math.floor(x / CELL) + 0.5) * CELL, z: (Math.floor(z / CELL) + 0.5) * CELL, r: (MOLE.slam.cage + 0.5) * CELL, w: CELL
})

/** The stone cage: a ring of spires two cells out round the cell of (x, z), the slam's shown middle, for `hold` seconds. */
const cage = (sim: Sim, x: number, z: number): void => {
  const g = sim.grid
  const ci = Math.floor(x / CELL)
  const cj = Math.floor(z / CELL)
  const R = MOLE.slam.cage
  const cells: number[] = []
  for (let dj = -R; dj <= R; dj++) {
    for (let di = -R; di <= R; di++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) !== R) continue
      const i = ci + di
      const j = cj + dj
      if (i < 1 || j < 1 || i >= g.w - 1 || j >= g.h - 1) continue
      cells.push(j * g.w + i)
    }
  }
  raiseWall(sim, cells, MOLE.slam.hold, 'spire')
}

const boreMole: BossScript = {
  phases: [0.5],
  // It opens with the drills; the cage and the dive come after a few seconds.
  arena(_sim, u) {
    const b = u.boss!
    b.cd.volley = 0
    b.cd.slam = 5
    b.cd.dive = 8
    b.cd.run = 4
  },
  // Half way it is angrier: the cone is wider and denser, the dive comes sooner.
  onPhase(sim, u, phase) {
    if (phase !== 2) return
    sim.emit({ t: 'fx', id: 'quake', x: u.x, z: u.z, r: 8, color: COLOR, sfx: 'rockfall' })
    u.boss!.cd.dive = 1
  },
  tick(sim, u, dt) {
    const s = state(u.boss!)
    // The drills' cone follows him while it winds up, then stands still for its last `VOLLEY_LOCK` seconds: what is red then is
    // what the drills fly through (they used to be aimed afresh as they left, out of the cone drawn; owner, 2026-12-14).
    const act = u.action
    const mark = act && act.id === 'volley' ? sim.live(act.targetId) : undefined
    if (act && mark && act.t < VOLLEY_WIND - VOLLEY_LOCK) {
      act.x = mark.x
      act.z = mark.z
      act.a = aimAt(u, mark.x, mark.z)
      u.facing = act.a
    }
    // Down to its last: it comes up for the kill (and stays up).
    if (!s.last && u.alive && u.hp <= u.s.maxHp * LAST_STAND && !s.stage) {
      s.last = true
      s.follow = 0
      daze(sim, u, LAST_OPEN_S, 0.5)
    }
    // The dive that follows a pound: it goes down a moment after the stone has risen.
    if (s.follow > 0 && u.alive) {
      s.follow -= dt
      if (s.follow <= 0 && !s.stage) dive(sim, u, s, sim.hero.unit)
    }
  },
  /** Under the floor: boring in, running to the hero, the place shown, then up. */
  air(sim, u, dt) {
    const b = u.boss!
    const s = state(b)
    if (!s.stage) { b.mode = ''; b.alt = 0; pose(u, 0); return false }
    s.t += dt
    const h = sim.hero.unit
    const D = MOLE.dive
    if (s.stage === 'bore') {
      // The drill goes down first: the nose tips toward the floor, the body slides forward into the hole and out of sight.
      const k = s.t / D.bore
      pose(u, NOSE_DOWN * ease(k / 0.65))
      const into = ease((k - 0.3) / 0.7)
      b.alt = D.sink * into
      u.x = u.px = s.sx + (s.hx - s.sx) * into
      u.z = u.pz = s.sz + (s.hz - s.sz) * into
      s.mound -= dt
      if (s.mound <= 0) {
        s.mound = 0.12
        sim.emit({ t: 'fx', id: 'mound', x: s.hx, z: s.hz, r: 0.9, dur: 1.0, sfx: '-' })
      }
      if (s.t >= D.bore) {
        s.stage = 'dig'
        s.t = 0
        s.mound = 0
        pose(u, 0)
        // Off it goes under the stone, boring.
        sim.emit({ t: 'fx', id: 'burst:rock', x: u.x, z: u.z, r: 1.6, color: COLOR, sfx: 'moleBurrow' })
        sim.emit({ t: 'bossSfx', id: 'drillRun', x: u.x, z: u.z })
      }
      return true
    }
    b.alt = D.sink
    if (s.stage === 'dig') {
      // Toward where he stands now, through the rock: the mound shows the way.
      const dx = h.x - u.x
      const dz = h.z - u.z
      const d = Math.hypot(dx, dz) || 1
      const step = Math.min(d, D.speed * dt)
      u.x = u.px = u.x + (dx / d) * step
      u.z = u.pz = u.z + (dz / d) * step
      // The earth swells over it as it goes: a small pile of soil that sinks back behind it (where it is, a body's length ahead of the dodge).
      s.mound -= dt
      if (s.mound <= 0) {
        s.mound = 0.11
        sim.emit({ t: 'fx', id: 'mound', x: u.x, z: u.z, r: 0.8, dur: 1.0, sfx: '-' })
      }
      if (s.t >= D.under - D.bore - D.lock) {
        // Its place is fixed here, and shown on the floor: a second hole breaks open there.
        s.stage = 'lock'
        s.t = 0
        s.tx = h.x
        s.tz = h.z
        if (isSolidAt(sim.grid, s.tx, s.tz) && nearestOpen(sim.grid, s.tx, s.tz, open2, 3)) { s.tx = open2[0]; s.tz = open2[1] }
        u.x = u.px = s.tx
        u.z = u.pz = s.tz
        warn(sim, u, { shape: 'circle', x: s.tx, z: s.tz, r: MOLE.dive.radius, w: 0, a: 0, dur: D.lock })
        hole(sim, s.tx, s.tz)
        // "It's here!": a word over the place, once, and a ring pulsing on it (#playtest-weakspots round 2 #11).
        sim.emit({ t: 'fx', id: 'moleHereSay', x: s.tx, z: s.tz, sfx: '-' })
        s.ring = 0
        sim.emit({ t: 'fx', id: 'burst:rock', x: s.tx, z: s.tz, r: 1.6, color: COLOR, sfx: 'drillWind' })
      }
      return true
    }
    if (s.stage === 'lock') {
      // The mound shakes the floor in the place until the time is up.
      s.mound -= dt
      if (s.mound <= 0) {
        s.mound = 0.14
        sim.emit({ t: 'fx', id: 'mound', x: s.tx + Math.sin(s.t * 37) * 0.7, z: s.tz + Math.cos(s.t * 29) * 0.7, r: 1.1, dur: 0.9, sfx: '-' })
      }
      s.ring -= dt
      if (s.ring <= 0) { s.ring = 0.3; sim.emit({ t: 'fx', id: 'moleHere', x: s.tx, z: s.tz, r: MOLE.dive.radius, sfx: '-' }) }
      if (s.t >= D.lock) rise(sim, u, s)
      return true
    }
    // 'up': out of the hole drill first, a little above the ground, then down on all fours.
    const k = Math.min(1, s.t / D.up)
    pose(u, NOSE_UP * (1 - ease(k)))
    b.alt = D.sink * (1 - easeOut(Math.min(1, k * 1.7))) + 1.3 * Math.sin(Math.min(1, Math.max(0, (k - 0.25) / 0.75)) * Math.PI)
    if (k >= 1) {
      s.stage = ''
      b.alt = 0
      pose(u, 0)
      daze(sim, u, D.open, 0.5)
    }
    return true
  },
  think(sim, u, tgt) {
    const b = u.boss!
    const s = state(b)
    // A pound's dive is on its way: nothing else begins.
    if (s.follow > 0) return true
    // At its last it fights from where it stands: drills only.
    if (s.last) {
      if ((b.cd.volley ?? 0) <= 0 && hasLineOfSight(sim.grid, u.x, u.z, tgt.x, tgt.z)) {
        b.cd.volley = 3.8
        const act = move(sim, u, 'volley', VOLLEY_WIND, 0.6, tgt, tgt.x, tgt.z, 1, 'moleDrills')
        warn(sim, u, { shape: 'cone', x: u.x, z: u.z, r: MOLE.cone.range, w: MOLE.cone.half, a: aimAt(u, act.x, act.z), dur: VOLLEY_WIND, wind: VOLLEY_WIND, follow: tgt.id, lock: VOLLEY_WIND - VOLLEY_LOCK })
      }
      return true
    }
    const d = Math.hypot(tgt.x - u.x, tgt.z - u.z)
    const two = b.phase >= 2
    const far = d > MOLE.slam.far
    // The cage, close by; and from afar when he runs (every few seconds: he is not left alone, and not hammered either).
    if (((b.cd.slam ?? 0) <= 0 && d < 8) || (far && (b.cd.run ?? 0) <= 0)) {
      b.cd.slam = two ? 11 : 14
      b.cd.run = MOLE.slam.farEvery
      s.far = far
      const act = move(sim, u, 'slam', 1.0, 0.7, tgt, tgt.x, tgt.z)
      warn(sim, u, { shape: 'frame', ...cageAt(act.x, act.z), a: 0, dur: 1.0, wind: 1.0 })
      // The ground splits all the way to him.
      if (far) sim.emit({ t: 'fx', id: 'crackLine', x: u.x, z: u.z, x2: act.x, z2: act.z, dur: 1.0, sfx: '-' })
      return true
    }
    if ((b.cd.dive ?? 0) <= 0) {
      b.cd.dive = two ? 8 : 11
      dive(sim, u, s, tgt)
      return true
    }
    if ((b.cd.volley ?? 0) <= 0 && hasLineOfSight(sim.grid, u.x, u.z, tgt.x, tgt.z)) {
      b.cd.volley = two ? 3.8 : 5
      const act = move(sim, u, 'volley', VOLLEY_WIND, 0.6, tgt, tgt.x, tgt.z, 1, 'moleDrills')
      warn(sim, u, { shape: 'cone', x: u.x, z: u.z, r: MOLE.cone.range, w: MOLE.cone.half, a: aimAt(u, act.x, act.z), dur: VOLLEY_WIND, wind: VOLLEY_WIND, follow: tgt.id, lock: VOLLEY_WIND - VOLLEY_LOCK })
      return true
    }
    // Nothing is ready: it waits, drill up, where it stands (it never charges or claws its way over to him).
    return true
  },
  land(sim, u, act) {
    const b = u.boss!
    const h = sim.hero.unit
    if (act.id === 'volley') {
      // Down the cone as it was shown (fixed `VOLLEY_LOCK` seconds ago): the middle drill along its middle, the others fanned either side.
      const n = b.phase >= 2 ? MOLE.cone.count2 : MOLE.cone.count
      const mid = aimAt(u, act.x, act.z)
      for (let i = 0; i < n; i++) {
        const ang = mid + (i / (n - 1) - 0.5) * 2 * MOLE.cone.half
        fire(sim, {
          fx: 'drill', src: u, tx: u.x + Math.sin(ang) * 12, tz: u.z + Math.cos(ang) * 12, speed: MOLE.cone.speed, dmg: u.s.baseDmg * 0.9, type: 'pierce',
          life: MOLE.cone.range / MOLE.cone.speed, r: 0.4, color: COLOR
        })
      }
      sim.emit({ t: 'fx', id: 'slam', x: u.x + Math.sin(mid) * 1.8, z: u.z + Math.cos(mid) * 1.8, r: 1.4, color: COLOR, sfx: '-' })
    } else if (act.id === 'slam') {
      const s = state(b)
      sim.emit({ t: 'fx', id: 'slam', x: act.x, z: act.z, r: MOLE.slam.radius, color: COLOR, sfx: 'moleCage' })
      sim.emit({ t: 'fx', id: 'quake', x: act.x, z: act.z, r: MOLE.slam.radius + 1, color: COLOR, sfx: 'wardenSlam' })
      // Caught: he stands in the square that was shown (on its band or inside it). The stone rises on the band, round the place
      // shown (not round wherever he has got to: it used to close on him "even though the player moved around", owner
      // 2026-12-14). It strikes only who stands where it comes up (owner, 2026-12-15: a wall, "not a damaging attack to the
      // inside of the square"); whoever is inside is shut in and unhurt, and the dive comes up after it. A hero who got out of
      // the square altogether is not caged: nothing rises.
      const c = cageAt(act.x, act.z)
      const off = h.alive ? Math.max(Math.abs(h.x - c.x), Math.abs(h.z - c.z)) : Infinity
      const caught = off < c.r + h.r
      if (caught) {
        if (off > c.r - c.w - h.r) dealDamage(sim, u, h, u.s.baseDmg * 1.2, { type: 'physical', heavy: true, canCrit: false })
        cage(sim, act.x, act.z)
      }
      // Far off, the dive follows whether the stone caught him or not.
      if (caught || s.far) s.follow = 0.6
      s.far = false
    }
  }
}

export const BOREMOLE_SCRIPTS: Record<string, BossScript> = { boreMole }
