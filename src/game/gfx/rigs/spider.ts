import { Euler, Quaternion, Vector3 } from 'three'
import type { Unit } from '../../sim/types'
import type { Rig } from '../kit'
import { TAU, beat, beatsOf, clamp, clamp01, lerp, smooth } from './beats'
import { makeBlend, makeRecoil, recoil, settle, type Blend, type Recoil } from './blend'
import { SPIDER_LEGS, Y_TURN, type SpiderRig } from './spiderRig'
import type { RigView } from './index'

/**
 * ─── Spiders (#306) ──────────────────────────────────────────────────────────
 *
 * A low trunk slung between its knees, carried on feet that stay where they stand: three down while the other three swing over, quick
 * and unsteady, as spiders go. A strike rears it over the hind legs, the front pair high and the fangs bared, then drops it on the
 * bitten with both front feet; webs and eggs are thrown off the hind end's heave. A dead one drops, turns on its back and its legs
 * draw in over its belly, as they do when nothing holds them open. View only.
 */

const BX = 0, BY = 1, BZ = 2, PITCH = 3, YAW = 4, ROLL = 5, HX = 6, HY = 7, AX = 8, AY = 9
/** Per leg: its foot's offset from where it stands, and how far it is held in the trunk's own space (0 on the ground), there at x, y, z. */
const LEG = 10, PER = 7
const FX = 0, FY = 1, FZ = 2, OWN = 3, OX = 4, OY = 5, OZ = 6
const CHANNELS = LEG + PER * 6

interface State { ph: number; blend: Blend; recoil: Recoil; twitch: number }
const states = new WeakMap<Rig, State>()
const stateOf = (r: Rig): State => {
  let s = states.get(r)
  if (!s) states.set(r, s = { ph: 0, blend: makeBlend(CHANNELS), recoil: makeRecoil(), twitch: 0 })
  return s
}
const ch = new Float32Array(CHANNELS)

const _e = new Euler(), _qb = new Quaternion(), _qi = new Quaternion(), _q = new Quaternion(), _q2 = new Quaternion()
const _b = new Vector3(), _t = new Vector3(), _o = new Vector3()

const apply = (r: Rig, s: SpiderRig, c: Float32Array): void => {
  const body = r.bones.body!
  _b.set(c[BX]!, s.bodyY + c[BY]!, c[BZ]!)
  body.position.copy(_b)
  body.quaternion.copy(_qb.setFromEuler(_e.set(c[PITCH]!, c[YAW]!, c[ROLL]!)))
  _qi.copy(_qb).invert()
  for (let k = 0; k < 6; k++) {
    const l = s.legs[k]!, i = LEG + k * PER
    _t.set(l.foot.x + c[i + FX]!, l.foot.y + c[i + FY]!, l.foot.z + c[i + FZ]!).sub(_b).applyQuaternion(_qi)
    if (c[i + OWN]! > 0) _t.lerp(_o.set(c[i + OX]!, c[i + OY]!, c[i + OZ]!), c[i + OWN]!)
    _t.sub(l.hip)
    // The leg turns toward its foot, and lies in the upright plane through it, the knee over both.
    const yaw = Math.atan2(-l.side * _t.z, l.side * _t.x)
    const out = Math.hypot(_t.x, _t.z), up = _t.y
    const d = clamp(Math.hypot(out, up), Math.abs(l.l1 - l.l2) + 0.02, (l.l1 + l.l2) * 0.995)
    const way = Math.atan2(up, out)
    const a1 = way + Math.acos(clamp((l.l1 * l.l1 + d * d - l.l2 * l.l2) / (2 * l.l1 * d), -1, 1))
    const a2 = Math.atan2(Math.sin(way) * d - Math.sin(a1) * l.l1, Math.cos(way) * d - Math.cos(a1) * l.l1)
    // (Turned past the back, a leg would swing right round: it stays on its own side.)
    const y = clamp(yaw, -1.5, 1.5)
    r.bones['leg' + SPIDER_LEGS[k]!]!.quaternion.copy(Y_TURN(_q, y)).multiply(_q2.setFromEuler(_e.set(0, 0, l.side * (a1 - l.a1))))
    let bend = (a2 - l.a2) - (a1 - l.a1)
    if (bend > Math.PI) bend -= TAU
    else if (bend < -Math.PI) bend += TAU
    r.bones['knee' + SPIDER_LEGS[k]!]!.quaternion.setFromEuler(_e.set(0, 0, l.side * bend))
  }
  r.bones.head!.quaternion.setFromEuler(_e.set(c[HX]!, c[HY]!, 0))
  r.bones.abdomen?.quaternion.setFromEuler(_e.set(c[AX]!, c[AY]!, 0))
}

/** The ground a stride covers, and how long of it a foot is down. */
const REACH = 0.34, DUTY = 0.6, LIFT = 0.13

const pose = (v: RigView, s: State, time: number, moving: number, dt: number): void => {
  const t = time + v.phase
  ch[BY] = Math.sin(t * 2.6) * 0.012
  ch[BX] = Math.sin(t * 1.1) * 0.015
  ch[AX] = Math.sin(t * 2.6 - 0.6) * 0.05
  ch[HX] = Math.sin(t * 1.9) * 0.04
  const turning = moving > 0 ? 0 : smooth(0.7, 2.5, Math.abs(v.yawRate))
  if (moving > 0) s.ph = (s.ph + moving * dt * DUTY / (REACH * v.scale) + 1) % 1
  else if (turning > 0) s.ph = (s.ph + dt * 3) % 1
  else {
    // Standing, it taps the ground with a front foot, now this one, now that.
    const beatNo = Math.floor(t * 0.7), w = t * 0.7 - beatNo
    if (beatNo % 3 !== 2) ch[LEG + (beatNo % 2) * PER + FY] = Math.max(0, Math.sin(w * Math.PI * 6)) * 0.07 * (w < 0.34 ? 1 : 0)
    return
  }
  for (let k = 0; k < 6; k++) {
    const i = LEG + k * PER, l = v.rig.spider!.legs[k]!
    // Left front, right middle, left hind; then the other three; the hind ones a touch later.
    const p = (((s.ph + (((l.row + (l.side > 0 ? 1 : 0)) % 2) ? 0.5 : 0) - l.row * 0.05) % 1) + 1) % 1
    const reach = moving > 0 ? REACH : 0
    if (p < DUTY) ch[i + FZ] = reach * (0.5 - p / DUTY)
    else {
      const d = (p - DUTY) / (1 - DUTY)
      ch[i + FZ] = reach * (-0.5 + smooth(0, 1, d))
      ch[i + FY] = LIFT * Math.sin(Math.PI * d) * (moving > 0 ? 1 : turning)
      ch[i + FX] = l.side * 0.04 * Math.sin(Math.PI * d)
    }
  }
  const w = TAU * s.ph
  ch[BY]! += Math.cos(w * 2) * 0.016 - 0.01
  ch[BX]! += Math.sin(w) * 0.022
  ch[ROLL] = Math.sin(w) * 0.05
  ch[YAW] = Math.cos(w) * 0.04
  ch[AX]! += Math.cos(w * 2 - 0.8) * 0.07
  ch[AY] = -Math.cos(w - 0.5) * 0.08
  ch[HY] = -ch[YAW]! + clamp(v.yawRate * 0.05, -0.25, 0.25)
}

/** On its back: `k` 0 standing, 1 lying; the legs draw in over it after it has turned. */
const over = (s: SpiderRig, k: number, side: number, curl: number): void => {
  const drop = smooth(0, 0.3, k), roll = smooth(0.18, 0.8, k)
  ch[BY] = lerp(lerp(ch[BY]!, -0.16, drop), s.back * 0.94 - s.bodyY, roll) + 0.16 * Math.sin(Math.PI * roll)
  ch[ROLL] = lerp(ch[ROLL]!, side * (Math.PI - 0.16), roll)
  ch[PITCH] = lerp(ch[PITCH]!, 0.08, roll)
  ch[HX] = lerp(ch[HX]!, -0.2, roll)
  ch[AX] = lerp(ch[AX]!, -0.12, roll)
  for (let n = 0; n < 6; n++) {
    const l = s.legs[n]!, i = LEG + n * PER
    ch[i + OWN] = Math.max(ch[i + OWN]!, smooth(0.15, 0.5, k))
    // From flung wide to folded over the belly, not all at once.
    const c = smooth(0, 1, clamp01(curl * 1.3 - n * 0.05))
    ch[i + OX] = lerp(l.side * 0.52, l.side * (0.07 + 0.03 * l.row), c)
    ch[i + OY] = lerp(0.02, -0.56 + 0.05 * ((n * 7) % 3), c)
    ch[i + OZ] = lerp(0.42 - l.row * 0.42, 0.12 - l.row * 0.12, c)
  }
}

export const spider = (v: RigView, u: Unit, time: number, speed: number, dt0: number): void => {
  const r = v.rig, g = r.spider!, s = stateOf(r)
  const dt = clamp(dt0, 0, 0.1)
  ch.fill(0)
  const a = u.action, kind = a ? a.id : ''
  const b = beatsOf(u, 0.09)
  const walking = u.anim === 'walk' && speed > 0.3 && !b.on
  pose(v, s, time, walking ? speed : 0, dt)
  v.hopY = v.leapK = 0
  const h = Math.min(1, b.hit), back = 1 - b.out
  if (b.on && a) {
    if (kind === 'shot' || kind === 'lob' || kind === 'summon') {
      // It braces wide, the hind end swells and rises over its back, and is flung down as the web or the eggs leave.
      const pump = kind === 'summon' ? Math.sin(time * 22) * 0.1 * b.coil * back : 0
      ch[BY]! += beat(b, -0.07, 0.05); ch[BZ]! += beat(b, -0.12, 0.14)
      ch[PITCH]! += beat(b, 0.24, -0.2)
      ch[AX]! += beat(b, 0.75, -0.35) + pump
      ch[HX]! += beat(b, -0.25, 0.15)
      for (let k = 0; k < 6; k++) ch[LEG + k * PER + FX]! += g.legs[k]!.side * beat(b, 0.07, 0.05)
    } else {
      const jump = kind === 'leap' || kind === 'lunge' || kind === 'jump'
      // Up over its hind legs, front feet high and apart, fangs bare; then down on them.
      const up = b.coil * (1 - h) * back
      ch[PITCH]! += beat(b, jump ? 0.12 : -0.62, 0.2) - (jump ? 0.35 * Math.sin(Math.PI * h) * back : 0)
      ch[BY]! += beat(b, jump ? -0.17 : 0.13, -0.1) + 0.14 * Math.sin(Math.PI * h) * (b.hit < 1 ? 1 : 0)
      ch[BZ]! += beat(b, -0.17, 0.42)
      ch[HX]! += beat(b, jump ? -0.15 : -0.1, 0.4)
      ch[AX]! += beat(b, -0.22, 0.3)
      for (let k = 0; k < 6; k++) {
        const l = g.legs[k]!, i = LEG + k * PER
        const go = l.row === 0 ? h : smooth(0.4, 1, h), home = smooth(l.row * 0.12, 0.7 + l.row * 0.12, b.out)
        ch[i + FZ]! += (l.row === 0 ? 0.52 : 0.36) * go * (1 - home)
        ch[i + FY]! += 0.12 * Math.sin(Math.PI * go) + 0.1 * Math.sin(Math.PI * home)
        if (l.row === 0 && !jump) {
          ch[i + OWN] = up
          ch[i + OX] = l.side * 0.34; ch[i + OY] = 0.42 + Math.sin(time * 26 + k) * 0.02 * b.hold; ch[i + OZ] = 0.52
        }
      }
      if (jump && a.t < a.hitAt) { v.leapK = smooth(0.4, 1, a.t / a.hitAt); v.hopY = 0.5 * Math.sin(Math.PI * v.leapK) }
    }
    ch[BZ]! += Math.sin(time * 44) * 0.008 * b.hold
  }
  if (v.crouch > 0) { ch[BY]! -= 0.16 * v.crouch; ch[AX]! += 0.3 * v.crouch }
  const c = s.recoil, hurt = recoil(c, u.flinch, v.hitYaw, v.yaw, dt)
  if (hurt > 1e-3) {
    ch[BZ]! += c.z * 0.75; ch[BX]! += c.x * 0.75; ch[BY]! -= hurt * 0.4
    ch[ROLL]! -= c.x * 0.9; ch[PITCH]! += c.z * 0.9; ch[AX]! += hurt * 1.2; ch[HX]! += hurt * 0.8
  }
  if (v.dazed > 0.01) {
    const k = v.dazed, t = time * 4.2
    ch[BY]! -= 0.12 * k; ch[BX]! += Math.sin(t) * 0.07 * k; ch[BZ]! += Math.cos(t * 0.8) * 0.05 * k
    ch[ROLL]! += Math.sin(t + 0.5) * 0.16 * k; ch[PITCH]! += 0.12 * k; ch[HX]! += 0.2 * k; ch[HY]! += Math.sin(t - 0.8) * 0.3 * k
    for (let n = 0; n < 6; n++) ch[LEG + n * PER + FX]! += g.legs[n]!.side * 0.1 * k
  }
  if (v.scared > 0.01) { ch[BY]! -= 0.12 * v.scared; ch[BX]! += Math.sin(time * 47) * 0.008 * v.scared }
  const side = u.id % 2 ? 1 : -1
  if (v.down > 0.001) {
    over(g, v.down, side, 0)
    // On its back and alive: every leg beats the air.
    for (let n = 0; n < 6; n++) { ch[LEG + n * PER + OY]! -= (0.16 + 0.14 * Math.sin(time * 16 + n * 2.1)) * v.down; ch[LEG + n * PER + OX]! *= 1 - 0.3 * v.down }
  }
  if (v.air > 0.01) {
    ch[ROLL]! += side * 0.6 * v.air
    for (let n = 0; n < 6; n++) {
      const l = g.legs[n]!, i = LEG + n * PER
      ch[i + OWN] = Math.max(ch[i + OWN]!, v.air)
      ch[i + OX] = l.side * 0.45; ch[i + OY] = -0.12 + 0.16 * Math.sin(time * 18 + n * 1.9); ch[i + OZ] = 0.4 - l.row * 0.4
    }
  }
  apply(r, g, settle(s.blend, ch, b.on ? a : walking ? 1 : 0, dt, 0.15))
  v.rootZ = v.pitch = v.roll = 0
  v.trail = b.on && kind !== 'shot' && kind !== 'lob' && kind !== 'summon' && b.hit > 0 && b.out < 0.25 ? 1 - b.out * 4 : 0
  v.trailOff = 0
  v.trailHeavy = false
}

export const spiderDeath = (v: RigView, u: Unit, dt: number): void => {
  const r = v.rig, g = r.spider!, s = stateOf(r)
  ch.fill(0)
  over(g, clamp01(u.deadT / 0.45), u.id % 2 ? 1 : -1, smooth(0.35, 1.05, u.deadT))
  // The last of it: a leg or two still move.
  const last = Math.max(0, 1 - u.deadT / 1.1)
  for (let n = 0; n < 6; n++) ch[LEG + n * PER + OY]! += Math.sin(u.deadT * 31 + n * 2.3) * 0.03 * last
  apply(r, g, settle(s.blend, ch, 'dead', dt, 0.15))
}
