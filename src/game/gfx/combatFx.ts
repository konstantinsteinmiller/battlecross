import { Vector3 } from 'three'
import { ENEMY_BY_ID } from '../data/enemies'
import { SKILL_BY_ID } from '../data/skills'
import type { Unit } from '../sim/types'
import type { RigView } from './rigs'
import { sweepOf } from './rigs/dragon'
import { TYPE_COLOR, type Blow, type Vfx } from './vfx'
import { groundAt } from './ground'
import { trailStyleOf } from './trails'

/**
 * ─── What a unit's own motion leaves in the air ──────────────────────────────
 *
 * Called once a frame for every unit in view, right after its rig is posed.
 * Everything here is read off the POSE and the unit's action, never off an
 * event, because the sim does not announce these moments:
 *
 *   • the swing trail: the pose says when the weapon is cutting, and the trail
 *     is fed from the weapon bone as it is this frame;
 *   • the release of a shot or a spell (the action's hit time passing): a
 *     muzzle flash at the barrel, a ring of light at the staff's tip;
 *   • a melee swing that met nothing: its trail dims and nothing else happens;
 *   • a body that moved further in one step than legs could: the wind of it.
 *
 * A cancelled action simply stops feeding its trail, which then fades.
 */

const _p = new Vector3()

/** Where a unit's weapon tip (or its other hand's) is, in the world. Poses the matrices first. */
const tipOf = (v: RigView, off: boolean, out: Vector3): boolean => {
  const bone = v.rig.bones[off ? v.trailOffBone : v.trailBone] ?? v.rig.bones.head
  if (!bone) return false
  v.rig.root.updateMatrixWorld(true)
  out.set(0, 0, off ? v.offReach : v.reach).applyMatrix4(bone.matrixWorld)
  return true
}

/** How a physical blow from this attacker lands: an edge, a weight, or a point. */
export const blowOf = (v: RigView | undefined): Blow => {
  if (!v) return 'slash'
  if (v.family === 'beast' || v.family === 'spider' || v.family === 'dragon' || v.family === 'wyvern') return 'slash'
  const h = v.held
  return h === 'hammer' || h === 'club' || h === 'none' || h === 'staff' || h === 'cannon' || h === 'wand' ? 'blunt' : 'slash'
}

const trailColor = (v: RigView, u: Unit): string =>
  u.s.atkType === 'physical' || u.s.atkType === 'pierce' || u.s.atkType === 'true' ? v.color : TYPE_COLOR[u.s.atkType]

/** Puffs a second of a dragon's fire; down its lane it breathes with all it has. */
const PUFFS = 34
const DIVE_PUFFS = 62

/**
 * A dragon breathes: the fire comes out of its mouth, wherever the head is in this frame, and goes where the script burns the ground
 * (diving down its lane; across the cone, with the sweep).
 */
const breathe = (vfx: Vfx, v: RigView, u: Unit): void => {
  const b = u.boss, a = u.action
  const diving = b?.mode === 'air' && b.sub === 'pass'
  const blowing = !diving && !v.rig.bones.socket && a?.id === 'cone' && a.t >= a.hitAt && a.t < a.hitAt + (a.ability < 0 ? 1.5 : 0.4) && a.t < a.end
  if (!diving && !blowing) { v.fxPuff = -1; return }
  const n = Math.floor(diving ? b.modeT * (vfx.weak ? PUFFS : DIVE_PUFFS) : a!.t * PUFFS)
  if (n === v.fxPuff) return
  // (After a slow frame at most three at once.)
  const count = v.fxPuff < 0 || n < v.fxPuff ? 1 : Math.min(diving ? 5 : 3, n - v.fxPuff)
  v.fxPuff = n
  if (!tipOf(v, false, _p)) return
  const x = _p.x, z = _p.z, y = Math.max(0.4, _p.y - groundAt(x, z))
  const def = ENEMY_BY_ID[u.kind]
  const color = (a && a.ability >= 0 ? def?.abilities[a.ability]?.color : undefined) ?? def?.color ?? v.color
  vfx.kit.tinted('fire', color, () => {
    for (let k = 0; k < count; k++) {
      // (It strikes the ground under the head, for he flies as fast as it falls, and the lane burns from there.)
      if (diving) { vfx.kit.flames(x, y, z, b.dx * 11, -y / 0.24, b.dz * 11, 0.27, n + k, 1.9); if ((n + k) % 3 === 0) vfx.kit.later(0.22, () => vfx.kit.splash(x + b.dx * 2.8, z + b.dz * 2.8, b.dx, b.dz)) }
      else {
        const dir = u.facing + sweepOf(u), r = 13
        vfx.kit.flames(x, y, z, Math.sin(dir) * r, -y / 0.42, Math.cos(dir) * r, 0.4, n + k)
      }
    }
  })
}

export const trackUnit = (vfx: Vfx, v: RigView, u: Unit): void => {
  const key = u.id * 2
  const a = u.action

  // ── A new action, or none ──
  if (a !== v.fxAct) {
    v.fxAct = a
    v.fxDone = false
    v.fxHit = false
  }

  // ── The trail ──
  if (v.trail > 0.02 || v.trailWas) {
    vfx.trails.feed(key, v, false, v.trail, trailColor(v, u), v.trailHeavy)
    v.trailWas = v.trail > 0.02
    // The fast part of a swing throws a spark off the edge.
    if (v.trail > 0.5 && tipOf(v, false, _p)) vfx.edge(_p.x, _p.y - groundAt(_p.x, _p.z), _p.z, trailColor(v, u), v.trailHeavy, trailStyleOf(v).spark)
  }
  if (v.trailOff > 0.02 || v.trailOffWas) {
    vfx.trails.feed(key + 1, v, true, v.trailOff, trailColor(v, u), v.trailHeavy)
    v.trailOffWas = v.trailOff > 0.02
  }

  // ── The moment the action lands or lets fly ──
  if (a && a.done && !v.fxDone) {
    v.fxDone = true
    const dx = Math.sin(u.facing)
    const dz = Math.cos(u.facing)
    if (a.id === 'attack') {
      if (u.s.atkStyle === 'melee') {
        // Nothing was hit: the blade cut air.
        if (!v.fxHit) { vfx.trails.dim(key, 0.38); vfx.trails.dim(key + 1, 0.38) }
      } else if (tipOf(v, v.combo % 2 === 1 && v.set.dual && v.set.style === 'gun', _p)) {
        // The pose is in the world; an effect's height is over the ground.
        const py = _p.y - groundAt(_p.x, _p.z)
        if (u.s.atkStyle === 'magic') vfx.castFlash(_p.x, py, _p.z, TYPE_COLOR[u.s.atkType] === '#ffffff' ? v.color : TYPE_COLOR[u.s.atkType])
        else if (v.held === 'bow' || v.held === 'sling') vfx.wind(_p.x - dx * 0.2, _p.z - dz * 0.2, _p.x + dx * 1.1, _p.z + dz * 1.1, '#ffffff')
        else vfx.muzzle(_p.x, py, _p.z, dx, dz, v.color, v.held === 'cannon' || v.family === 'turret' && u.kind === 'rocketTurret')
      }
    } else if (a.slot >= 0) {
      // A hero's skill leaves his hands in its own colour.
      const def = SKILL_BY_ID[a.id]
      if (def && tipOf(v, false, _p)) vfx.castFlash(_p.x, _p.y - groundAt(_p.x, _p.z), _p.z, def.color, def.cast >= 0.4)
    } else if (a.ability >= 0 || v.rig.bones.socket) {
      // An enemy's ability that is thrown, shot or called down.
      const k = a.id
      if ((k === 'shot' || k === 'volley' || k === 'lob' || k === 'line' || k === 'barrage' || k === 'rain' || k === 'spears' || k === 'smash' || k === 'summon' || k === 'heal') && tipOf(v, k === 'lob' || k === 'smash', _p)) {
        const def = ENEMY_BY_ID[u.kind]
        const col = def?.abilities[a.ability]?.color ?? def?.color ?? v.color
        if ((k === 'shot' || k === 'volley') && (v.held === 'bow' || v.held === 'sling')) vfx.wind(_p.x, _p.z, _p.x + dx * 1.2, _p.z + dz * 1.2, '#ffffff')
        else if (!vfx.spitting(u.id)) vfx.castFlash(_p.x, _p.y - groundAt(_p.x, _p.z), _p.z, col, u.rank === 'boss')
      }
    }
  }

  if (v.family === 'dragon' && u.alive) breathe(vfx, v, u)
  // (What it spits leaves its mouth, wherever the head is while the gush lasts.)
  if (vfx.spitting(u.id) && tipOf(v, false, _p)) vfx.spitFrom(u.id, _p.x, _p.y, _p.z)

  // ── A jump no legs made (a blink, a shadowstep): the wind of it ──
  if (v.lastX !== v.lastX) { v.lastX = u.x; v.lastZ = u.z }
  const jx = u.x - v.lastX
  const jz = u.z - v.lastZ
  if (jx * jx + jz * jz > 9 && u.alive) vfx.wind(v.lastX, v.lastZ, u.x, u.z, v.color)
  v.lastX = u.x
  v.lastZ = u.z
}
