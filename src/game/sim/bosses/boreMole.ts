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
 * A mole the size of a wagon, a steel drill on its forehead and razor claws. Three moves, in turn:
 *
 *   drills   a cone of five bore heads (seven below half health), the middle one on the hero's own spot when it lands: step out of the fan
 *   dive     it sinks into the floor, a mound running under the stone toward the hero; the last moment the place shows on the floor and it
 *            comes up there with the drill first (a wide blow). It lies open a moment after: that is the window to hit it
 *   slam     it pounds the ground at the hero's feet: a quarter second later, whoever stands there is shut in a ring of stone for three
 *            seconds, and the mole is already under the floor: the dive comes up in the middle of the cage
 *
 * Roll out of the slam's circle and there is no cage.
 */

interface MoleState {
  /** Under the floor: 'dig' (running toward the hero), 'lock' (the spot is shown), '' (up). */
  stage: '' | 'dig' | 'lock'
  t: number
  tx: number
  tz: number
  /** A slam that caught him: seconds until the dive that follows it (0: none coming). */
  follow: number
  mound: number
}
const states = new WeakMap<BossState, MoleState>()
const state = (b: BossState): MoleState => {
  let s = states.get(b)
  if (!s) { s = { stage: '', t: 0, tx: 0, tz: 0, follow: 0, mound: 0 }; states.set(b, s) }
  return s
}

const COLOR = '#9a8aa0'
const open2: [number, number] = [0, 0]
/** How long the dive takes to sink in, and to come up (s). */
const SINK_S = 0.35

const aimAt = (u: Unit, x: number, z: number): number => Math.atan2(x - u.x, z - u.z)

/** Under it goes: out of reach, a burst of rock where it was. */
const dive = (sim: Sim, u: Unit, s: MoleState, tgt: Unit | null): void => {
  const b = u.boss!
  s.stage = 'dig'
  s.t = 0
  s.mound = 0
  s.tx = tgt?.x ?? u.x
  s.tz = tgt?.z ?? u.z
  b.mode = 'air'
  b.modeT = 0
  u.action = null
  u.anim = 'idle'
  applyStatus(sim, u, 'invulnerable', 99, 1, u, { quiet: true })
  sim.emit({ t: 'fx', id: 'burst:rock', x: u.x, z: u.z, r: 2.4, color: COLOR, sfx: 'rockfall' })
  sim.emit({ t: 'fx', id: 'quake', x: u.x, z: u.z, r: 3.2, color: COLOR, sfx: 'drillRun' })
}

/** Up it comes under the shown spot: the blow, then it lies open. */
const rise = (sim: Sim, u: Unit, s: MoleState): void => {
  const b = u.boss!
  s.stage = ''
  b.alt = 0
  b.mode = ''
  removeStatus(u, 'invulnerable')
  u.x = u.px = s.tx
  u.z = u.pz = s.tz
  sim.emit({ t: 'fx', id: 'quake', x: s.tx, z: s.tz, r: MOLE.dive.radius, color: COLOR, sfx: 'wardenSlam' })
  sim.emit({ t: 'fx', id: 'burst:rock', x: s.tx, z: s.tz, r: MOLE.dive.radius * 0.8, color: COLOR, sfx: 'drillJam' })
  const h = sim.hero.unit
  if (h.alive && Math.hypot(h.x - s.tx, h.z - s.tz) < MOLE.dive.radius + h.r) {
    dealDamage(sim, u, h, u.s.baseDmg * 2.2, { type: 'physical', heavy: true, canCrit: false })
    knockback(h, s.tx, s.tz, 9)
  }
  b.cd.dive = b.phase >= 2 ? 8 : 11
  daze(sim, u, MOLE.dive.open, 0.5)
}

/** The stone cage: a ring of spires two cells out round the cell the hero stands in, for `hold` seconds. */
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
  // It opens with the drills; the slam and the dive come after a few seconds.
  arena(_sim, u) {
    const b = u.boss!
    b.cd.volley = 0
    b.cd.slam = 5
    b.cd.dive = 8
  },
  // Half way it is angrier: the cone is wider and denser, the dive comes sooner.
  onPhase(sim, u, phase) {
    if (phase !== 2) return
    sim.emit({ t: 'fx', id: 'quake', x: u.x, z: u.z, r: 8, color: COLOR, sfx: 'rockfall' })
    u.boss!.cd.dive = 1
  },
  tick(sim, u, dt) {
    const s = state(u.boss!)
    // The dive that follows a cage: it goes under a moment after the slam landed.
    if (s.follow > 0 && u.alive) {
      s.follow -= dt
      if (s.follow <= 0 && !s.stage) dive(sim, u, s, sim.hero.unit)
    }
  },
  /** Under the floor: running to the hero, then the place shown, then up. */
  air(sim, u, dt) {
    const b = u.boss!
    const s = state(b)
    if (!s.stage) { b.mode = ''; b.alt = 0; return false }
    s.t += dt
    // Sinking in, and rising at the end.
    b.alt = s.t < SINK_S ? MOLE.dive.sink * (s.t / SINK_S) : MOLE.dive.sink
    const h = sim.hero.unit
    const dig = MOLE.dive.under - MOLE.dive.lock
    if (s.stage === 'dig') {
      // Toward where he stands now, through the rock: the mound shows the way.
      const dx = h.x - u.x
      const dz = h.z - u.z
      const d = Math.hypot(dx, dz) || 1
      const step = Math.min(d, MOLE.dive.speed * dt)
      u.x = u.px = u.x + (dx / d) * step
      u.z = u.pz = u.z + (dz / d) * step
      s.mound -= dt
      if (s.mound <= 0) {
        s.mound = 0.22
        sim.emit({ t: 'fx', id: 'burst:rock', x: u.x, z: u.z, r: 0.9, color: COLOR, sfx: '-' })
      }
      if (s.t >= dig) {
        // Its place is fixed here, and shown on the floor.
        s.stage = 'lock'
        s.tx = h.x
        s.tz = h.z
        if (isSolidAt(sim.grid, s.tx, s.tz) && nearestOpen(sim.grid, s.tx, s.tz, open2, 3)) { s.tx = open2[0]; s.tz = open2[1] }
        u.x = u.px = s.tx
        u.z = u.pz = s.tz
        warn(sim, u, { shape: 'circle', x: s.tx, z: s.tz, r: MOLE.dive.radius, w: 0, a: 0, dur: MOLE.dive.lock })
        sim.emit({ t: 'fx', id: 'burst:rock', x: s.tx, z: s.tz, r: 1.6, color: COLOR, sfx: 'drillWind' })
      }
      return true
    }
    // Locked: the mound shakes the floor in the place until the time is up.
    s.mound -= dt
    if (s.mound <= 0) {
      s.mound = 0.18
      sim.emit({ t: 'fx', id: 'burst:rock', x: s.tx, z: s.tz, r: 1.1, color: COLOR, sfx: '-' })
    }
    if (s.t >= MOLE.dive.under) rise(sim, u, s)
    return true
  },
  think(sim, u, tgt) {
    const b = u.boss!
    const s = state(b)
    // A cage's dive is on its way: nothing else begins.
    if (s.follow > 0) return true
    const d = Math.hypot(tgt.x - u.x, tgt.z - u.z)
    const two = b.phase >= 2
    // The slam, close by: the circle shows on the hero's feet.
    if ((b.cd.slam ?? 0) <= 0 && d < 8) {
      b.cd.slam = two ? 11 : 14
      const act = move(sim, u, 'slam', 1.0, 0.7, tgt, tgt.x, tgt.z)
      warn(sim, u, { shape: 'circle', x: act.x, z: act.z, r: MOLE.slam.radius, w: 0, a: 0, dur: 1.0, wind: 1.0 })
      return true
    }
    if ((b.cd.dive ?? 0) <= 0) {
      b.cd.dive = two ? 8 : 11
      dive(sim, u, s, tgt)
      return true
    }
    if ((b.cd.volley ?? 0) <= 0 && d >= 2.5 && hasLineOfSight(sim.grid, u.x, u.z, tgt.x, tgt.z)) {
      b.cd.volley = two ? 3.8 : 5
      const act = move(sim, u, 'volley', 0.9, 0.6, tgt, tgt.x, tgt.z, 1, 'drillWind')
      warn(sim, u, { shape: 'cone', x: u.x, z: u.z, r: MOLE.cone.range, w: MOLE.cone.half, a: aimAt(u, act.x, act.z), dur: 0.9, wind: 0.9 })
      return true
    }
    return false
  },
  land(sim, u, act) {
    const b = u.boss!
    const h = sim.hero.unit
    if (act.id === 'volley') {
      // Aimed at where he stands as it lands: the middle drill on him, the others fanned either side.
      const n = b.phase >= 2 ? MOLE.cone.count2 : MOLE.cone.count
      const mid = aimAt(u, h.x, h.z)
      for (let i = 0; i < n; i++) {
        const ang = mid + (i / (n - 1) - 0.5) * 2 * MOLE.cone.half
        fire(sim, {
          fx: 'drill', src: u, tx: u.x + Math.sin(ang) * 12, tz: u.z + Math.cos(ang) * 12, speed: MOLE.cone.speed, dmg: u.s.baseDmg * 0.9, type: 'pierce',
          life: MOLE.cone.range / MOLE.cone.speed, r: 0.4, color: COLOR
        })
      }
      sim.emit({ t: 'fx', id: 'slam', x: u.x + Math.sin(mid) * 1.8, z: u.z + Math.cos(mid) * 1.8, r: 1.4, color: COLOR, sfx: '-' })
    } else if (act.id === 'slam') {
      sim.emit({ t: 'fx', id: 'slam', x: act.x, z: act.z, r: MOLE.slam.radius, color: COLOR, sfx: 'wardenSlam' })
      sim.emit({ t: 'fx', id: 'quake', x: act.x, z: act.z, r: MOLE.slam.radius + 1, color: COLOR, sfx: '-' })
      if (h.alive && Math.hypot(h.x - act.x, h.z - act.z) < MOLE.slam.radius + h.r) {
        dealDamage(sim, u, h, u.s.baseDmg * 1.2, { type: 'physical', heavy: true, canCrit: false })
        // Caught: the stone rises round him, and the dive comes up in the middle of it.
        cage(sim, h.x, h.z)
        state(b).follow = 0.6
      }
    }
  }
}

export const BOREMOLE_SCRIPTS: Record<string, BossScript> = { boreMole }
