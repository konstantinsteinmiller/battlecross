import { Euler, Quaternion, Vector3 } from 'three'
import type { Unit } from '../../sim/types'
import { hydraOf, type HydraNow } from '../../sim/bosses/hydra'
import { pose, type Rig } from '../kit'
import { TAU, beat, beatsOf, clamp, clamp01, lerp, smooth, type Beats } from './beats'
import { dragonState, ease, groundToes, rest, setToes, step, homeAt } from './dragon'
import { BEND, BENDY, BX, BY, BZ, FOLD, FX, FY, FZ, PITCH, ROLL, YAW, ch, dragonBody, dragonFall, each, quadState, type DragonBody } from './quad'
import type { QuadRig } from './quadRig'
import { LINK, NECKS, NECK_LONG, SOCKET_Q, ofNeck } from './hydraRig'
import type { RigView } from './index'

/**
 * ─── The Hydra moves (owner, 2026-12-29) ─────────────────────────────────────
 *
 * Every head has a mind of its own. A neck is posed by where its HEAD is to be: the four joints lie on the bow that reaches there from
 * the shoulder, the skull is kept level on whatever it looks at, and the head comes after its aim on a spring. So the heads sway out
 * of step, part for the one that strikes, flinch when they are hit, and stay put in the air while the great body steps under them.
 *
 * What the fight says (`sim/bosses/hydra.ts`: which necks have heads, which were cut, which were burnt shut, who strikes) is drawn as
 * it is: a cut neck falls limp and withers off its stump; two new ones push out; with none left the body goes down on its belly.
 */

interface Neck {
  p: Vector3
  v: Vector3
  /** 0 not there … 1 full grown. */
  grow: number
  /** Seconds since it was cut (big: long ago, or never). */
  limp: number
  sock: number
  cut: number
  sear: number
  yaw: number
  pitch: number
  jaw: number
  fresh: boolean
}
interface HydraState { necks: Neck[]; trail: number }
const states = new WeakMap<RigView, HydraState>()
const stateOf = (v: RigView): HydraState => {
  let s = states.get(v)
  if (!s) states.set(v, s = { trail: 0, necks: NECKS.map(() => ({ p: new Vector3(), v: new Vector3(), grow: 0, limp: 9, sock: 0, cut: 0, sear: 0, yaw: 0, pitch: 0, jaw: 0, fresh: true })) })
  return s
}

/** What the lab shows in place of a fight. */
export const hydraShown = new WeakMap<Unit, Partial<HydraNow>>()
const PLAIN: HydraNow = { heads: [1, 1, 1], stumps: [], window: 0, rising: 0, rounds: 0, on: [0, 1, 2], cut: [], shut: [], acting: 0, struck: -1, struckT: 9, turn: 0 }
const nowOf = (u: Unit): HydraNow => {
  const own = hydraOf(u)
  if (own?.heads.length || own?.window || own?.cut.length) return own
  const shown = hydraShown.get(u)
  return shown ? { ...PLAIN, ...shown } : own?.rounds ? own : PLAIN
}

/** Where each head likes to be, from the foot of its neck (as shares of the neck's length: across, up, forward). */
const HOME: ReadonlyArray<readonly [number, number, number]> = [
  [0, 0.84, 0.3], [-0.4, 0.74, 0.34], [0.4, 0.74, 0.34], [-0.74, 0.42, 0.36], [0.74, 0.42, 0.36], [-0.34, 0.9, 0.04], [0.34, 0.9, 0.04]
]

const Y = new Vector3(0, 1, 0)
const _b = new Vector3(), _c = new Vector3(), _u = new Vector3(), _d = new Vector3(), _t = new Vector3()
const _bi = new Quaternion(), _q = new Quaternion(), _last = new Quaternion(), _h = new Quaternion(), _e = new Euler()

/** How far a neck of links `l` reaches when each joint bends by `a`. */
const chord = (l: number, a: number): number => 2 * l * (Math.cos(1.5 * a) + Math.cos(0.5 * a))

/** Lay neck `k` from its socket to `n.p` (the figure's space) and hold the head as it looks. */
const layNeck = (r: Rig, k: number, n: Neck, size: number, roll: number): void => {
  const body = r.bones.body!, slot = NECKS[k]!
  _bi.copy(body.quaternion).invert()
  // Everything in the body's own space.
  _b.set(slot.p[0], slot.p[1], slot.p[2])
  _c.copy(n.p).sub(body.position).applyQuaternion(_bi).sub(_b)
  const l = LINK * size, far = clamp(_c.length(), chord(l, 1.25), chord(l, 0.06))
  if (_c.lengthSq() < 1e-8) _c.copy(slot.dir)
  _c.normalize()
  let lo = 0, hi = 1.3
  for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (chord(l, m) > far) lo = m; else hi = m }
  const bend = (lo + hi) / 2
  // It bows up and back (a neck laid along the ground bows upward), and a little outward.
  _u.set(slot.p[0] * 0.8, 0.75, -0.62)
  _u.addScaledVector(_c, -_u.dot(_c))
  if (_u.lengthSq() < 1e-6) _u.set(0, 0, -1).addScaledVector(_c, _c.z)
  _u.normalize()
  _last.copy(SOCKET_Q[k]!).invert()
  for (let i = 0; i < 4; i++) {
    const a = (1.5 - i) * bend
    _d.copy(_c).multiplyScalar(Math.cos(a)).addScaledVector(_u, Math.sin(a))
    _q.setFromUnitVectors(Y, _d.normalize())
    r.bones[ofNeck((['neck', 'neck2', 'neck3', 'neck4'] as const)[i]!, k)]!.quaternion.copy(_last).multiply(_q)
    _last.copy(_q).invert()
  }
  _h.setFromEuler(_e.set(n.pitch, n.yaw, roll, 'YXZ'))
  r.bones[ofNeck('head', k)]!.quaternion.copy(_last).multiply(_bi).multiply(_h)
  pose(r, ofNeck('jaw', k), n.jaw, 0, 0)
}

/** The body behind a head's blow: back over the haunches, then all of it forward over a step of the forefeet. `up`: it rears first. */
const heave = (b: Beats, lead: number, far: number, up: number) => (q: QuadRig): void => {
  const H = q.H, h = Math.min(1, b.hit)
  ch[BY]! += beat(b, up * 0.5 - 0.1, -0.2) * H; ch[BZ]! += beat(b, -0.3, far) * H; ch[BX]! += lead * beat(b, -0.14, 0.1) * H
  ch[PITCH]! += beat(b, -up * 0.42, 0.13); ch[YAW]! += lead * beat(b, 0.1, -0.12); ch[ROLL]! += lead * beat(b, 0.07, -0.08)
  ch[BEND]! += beat(b, -0.2, 0.1); ch[BENDY]! += lead * beat(b, -0.12, 0.12)
  each((i, front, side) => {
    const first = side === lead
    step(q, i, side, front ? 0.12 : 0.05, front ? (first ? far * 1.05 : far * 0.55) : first ? far * 0.2 : far * 0.5, front ? smooth(first ? 0 : 0.3, 1, h) : smooth(0.45, 1, h), homeAt(b, front ? (first ? 3 : 1) : first ? 0 : 2), front && first ? 0.32 : 0.16)
    if (!front) ch[i + FOLD]! += 0.45 * h * (1 - smooth(0.6, 1, h))
    else if (first && up > 0) { const k = b.coil * (1 - h); ch[i + FY]! += 0.24 * H * k; ch[i + FOLD]! += 0.8 * k }
  })
}

/** Down on its belly, the legs slid out from under it. */
const sprawl = (k: number, time: number) => (q: QuadRig): void => {
  const H = q.H
  ch[BY]! -= 0.5 * H * k
  ch[PITCH]! += 0.05 * k + Math.sin(time * 1.7) * 0.012 * k; ch[ROLL]! += Math.sin(time * 1.1) * 0.03 * k
  each((i, front, side) => { ch[i + FX]! += side * 0.34 * H * k; ch[i + FZ]! += (front ? 0.3 : -0.24) * H * k })
}

export const hydra = (v: RigView, u: Unit, time: number, speed: number): boolean => {
  const r = v.rig, st = dragonState(v, time), hs = stateOf(v), now = nowOf(u)
  const dt = clamp(time - st.last, 0, 0.1)
  st.last = time
  st.turn += (clamp(v.yawRate, -3.5, 3.5) - st.turn) * (1 - Math.exp(-4 * dt))
  v.rootZ = v.hopY = v.leapK = v.pitch = v.roll = v.trail = v.trailOff = 0
  v.trailHeavy = true
  const a = u.action, kind = a?.id ?? '', b = beatsOf(u, 0.16)
  const on = now.on, walking = v.go && speed > 0.3
  const bite = b.on && kind === 'attack', spit = b.on && (kind === 'lob' || kind === 'shot' || kind === 'volley'), slam = b.on && !bite && !spit
  const act = !on.length ? -1 : bite ? on[u.swings % on.length]! : on.includes(now.acting) ? now.acting : on[0]!
  const down = ease(st, 'down', !on.length || now.window > 0 ? 1 : now.rising > 0 ? 0.25 : 0, now.window > 0 ? 7 : 2.4, dt)
  const lead = act < 0 ? 1 : Math.sign(NECKS[act]!.p[0]) || (u.swings % 2 ? 1 : -1)
  const amp = ease(st, 'amp', walking ? Math.min(1.25, speed / 3) : 0, 6, dt), cyc = quadState(r).ph
  const br = Math.sin(time * 1.5 + v.phase)

  // ── The body ──
  const d: DragonBody = { x: 0, y: br * 0.014 - 0.02 * amp, z: 0, pitch: 0, roll: 0, walk: walking ? speed : 0, back: v.fwd < -0.3 * speed ? -1 : 1 }
  if (down > 0.02) d.feet = sprawl(down, time)
  else if (bite) d.feet = heave(b, lead, 0.72, 0)
  else if (slam) d.feet = heave(b, lead, 0.5, 1)
  else if (spit) d.feet = heave(b, lead, 0.28, 0.35)
  else if (!walking) d.feet = rest(time * 0.8, v.phase)
  if (u.beaten && u.beaten.k > 0) d.feet = sprawl(0.7 * clamp01(u.beaten.k), time)
  dragonBody(v, u, d, b.on ? a : walking ? 1 : 0, dt)
  const q = quadState(r)
  if (q.rig) setToes(r, st, groundToes(q.blend.out, q.rig, slam || bite ? b.coil * (1 - b.out) : 0), dt)

  // ── The tail ──
  const sway = bite || slam ? lead * beat(b, 0.24, -0.34) : 0
  for (let k = 1; k <= 3; k++) {
    const lag = k * 0.7
    pose(r, 'tail' + k, ease(st, 'tailX' + k, (slam ? beat(b, 0.2, -0.16) : -0.04) * (k === 1 ? 1 : 0.6) - 0.12 * down, b.on ? 10 : 4, dt),
      ease(st, 'tailY' + k, Math.sin(cyc * TAU - lag) * (0.09 + 0.05 * k) * amp + Math.sin(time * 1.1 - lag + v.phase) * 0.09 * k * (1 - amp) * (1 - 0.7 * down) - st.turn * 0.11 * k + sway, b.on ? 12 - 2 * k : 6 - k, dt), 0)
  }

  // ── The heads ──
  const scale = v.scale * r.mesh.scale.y, body = r.bones.body!
  const jx = Math.sin(v.yaw), jz = Math.cos(v.yaw)
  hs.necks.forEach((n, k) => {
    const slot = NECKS[k]!, there = on.includes(k), side = Math.sign(slot.p[0])
    if (n.fresh) { n.grow = there ? 1 : 0; n.sock = there ? 1 : 0 }
    // Grown, cut, burnt shut.
    if (there) { if (n.limp < 9 && n.grow > 0.05 && n.limp < 1) n.grow = 0; n.limp = 9; n.grow = Math.min(1, n.grow + dt / 1.5) } else if (n.grow > 0) {
      n.limp = n.limp >= 9 ? 0 : n.limp + dt
      if (n.limp > 0.55) n.grow = Math.max(0, n.grow - dt / 0.35)
    }
    const stump = now.cut.indexOf(k), shut = now.shut.includes(k)
    n.sock += ((there || stump >= 0 || shut || n.grow > 0 ? 1 : 0) - n.sock) * (1 - Math.exp(-6 * dt))
    n.cut += ((stump >= 0 && n.grow <= 0 ? 1 : 0) - n.cut) * (1 - Math.exp(-14 * dt))
    n.sear += ((shut && n.grow <= 0 ? 1 : 0) - n.sear) * (1 - Math.exp(-14 * dt))
    // (Out of the stump with a push: a little too big, then right.)
    const g = n.grow >= 1 ? 1 : smooth(0, 0.85, n.grow) * (1 + 0.14 * Math.sin(Math.PI * n.grow))
    const size = Math.max(1e-3, g), long = NECK_LONG * slot.size * size
    r.bones[ofNeck('socket', k)]!.scale.setScalar(Math.max(1e-3, slot.size * n.sock))
    r.bones[ofNeck('neck', k)]!.scale.setScalar(size)
    const swell = stump >= 0 ? smooth(2.2, 0, now.stumps[stump] ?? 9) : 0
    r.bones[ofNeck('cut', k)]!.scale.setScalar(Math.max(1e-3, n.cut * (1 + swell * (0.25 + 0.12 * Math.sin(time * 17)))))
    r.bones[ofNeck('sear', k)]!.scale.setScalar(Math.max(1e-3, n.sear))
    if (n.grow <= 0) { n.fresh = false; n.p.set(0, 0, 0); return }

    // Where it wants to be.
    const f = v.phase + k * 2.4, w = time * (0.75 + 0.06 * k)
    _b.set(slot.p[0], slot.p[1], slot.p[2]).applyQuaternion(body.quaternion).add(body.position)
    const home = HOME[k]!
    _t.set(home[0] + Math.sin(w + f) * 0.1, home[1] + Math.sin(w * 1.45 + f * 1.7) * 0.05, home[2] + Math.sin(w * 1.15 + f * 0.6) * 0.09).multiplyScalar(long).add(_b)
    // Walking they swing after the step.
    _t.x += Math.sin(cyc * TAU - 0.8 - k * 0.5) * 0.06 * amp; _t.z += 0.1 * amp; _t.y -= 0.06 * amp
    let yaw = home[0] * 0.3 + Math.sin(time * 0.43 + f * 1.3) * 0.32 * (b.on ? 0.2 : 1), pitch = 0.1 + Math.sin(time * 0.9 + f) * 0.06, rate = 7, stiff = 70, roll = -home[0] * 0.12 + Math.sin(w * 0.8 + f) * 0.07
    // Now and then one snaps at the air.
    const snap = (time * 0.31 + k * 0.37 + v.phase) % 1
    let jaw = 0.05 + (snap < 0.09 ? Math.sin(snap / 0.09 * Math.PI) * 0.45 : 0) * (b.on ? 0 : 1)
    if (n.limp < 9) {
      // Cut: it drops where it hangs.
      _t.set(_b.x + home[0] * long * 1.1 + side * 0.1, 0.1, _b.z + long * 0.75); pitch = 0.5; jaw = 0.5; roll = side * 0.7 || 0.5; stiff = 46; yaw = home[0]
    } else if (k === act && b.on) {
      rate = 22; stiff = 0
      yaw *= 1 - b.coil; roll *= 1 - b.coil
      if (bite) {
        _t.x += beat(b, -lead * 0.12, -home[0] * long * 0.85); _t.y += beat(b, 0.1, 0.62 - _t.y); _t.z += beat(b, -0.42, _b.z + long * 0.96 - _t.z)
        pitch += beat(b, -0.34, 0.3); jaw = 0.05 + 0.85 * b.coil * (1 - smooth(0.6, 1, b.hit)) * (1 - b.out)
        // It tears.
        if (a && a.t >= a.hitAt) yaw += Math.sin((a.t - a.hitAt) * 25) * 0.24 * (1 - b.out)
      } else if (slam) {
        // Up as high as the neck goes, over the back; then down on the marked ground with all its length.
        const dx = a && a.ability < 0 && (a.x || a.z) ? (a.x - u.x) / scale : 0, dz = a && a.ability < 0 && (a.x || a.z) ? (a.z - u.z) / scale : 1.5
        const tx = dx * jz - dz * jx, tz = clamp(dx * jx + dz * jz, _b.z + long * 0.45, _b.z + long * 0.9)
        const fall = Math.pow(clamp01(b.hit), 2.2), over = Math.sin(Math.PI * clamp01(b.hit)) * 0.35 * (b.hit < 1 ? 1 : 0)
        const hx = _b.x * 0.6, hy = _b.y + long * 0.97, hz = _b.z - long * 0.2
        _t.x = lerp(_t.x, lerp(hx, tx, fall), b.coil * (1 - b.out)); _t.z = lerp(_t.z, lerp(hz, tz, clamp01(b.hit * 1.3)) + over * 0.3, b.coil * (1 - b.out))
        _t.y = lerp(_t.y, lerp(hy, 0.13, fall), b.coil * (1 - b.out))
        pitch += beat(b, -0.42, 0.34); jaw = 0.05 + beat(b, 0.75, 0.15); yaw += beat(b, Math.sin(time * 19) * 0.04, 0)
      } else {
        // The throat fills, the head drawn far back; then it is thrown out over the snout.
        _t.x += beat(b, -lead * 0.06, 0); _t.y += beat(b, -0.02, 0.06); _t.z += beat(b, -0.5, 0.42)
        pitch += beat(b, 0.38, -0.3); jaw = 0.05 + (b.hit > 0.4 ? 0.95 * (1 - b.out) : 0.12 * b.coil * (0.5 + 0.5 * Math.sin(time * 23)))
      }
    } else if (b.on && act >= 0) {
      // The others make room, hiss, and jerk along as it lands.
      const away = Math.sign(slot.p[0] - NECKS[act]!.p[0]) || (k % 2 ? 1 : -1)
      _t.x += away * beat(b, 0.12, 0.16); _t.z += beat(b, -0.1, bite ? 0.16 : 0.05); _t.y += beat(b, 0.02, slam ? -0.14 : 0.05)
      yaw += -away * 0.24 * b.coil * (1 - b.out); jaw = 0.05 + beat(b, 0.3 + 0.1 * (k % 3), 0.5)
      stiff = 95
    }
    if (now.struck === k && now.struckT < 0.7) {
      const s = Math.exp(-now.struckT * 6) * (1 - smooth(0.5, 0.7, now.struckT))
      _t.z -= 0.34 * s; _t.x += (side || (k % 2 ? 1 : -1)) * 0.16 * s; pitch -= 0.5 * s; jaw = Math.max(jaw, 0.7 * s); rate = 16; stiff = Math.max(stiff, 160)
    }
    if (n.grow < 1) { jaw = 0.55 * Math.sin(Math.PI * n.grow); pitch -= 0.3 * (1 - n.grow); _t.x += Math.sin(time * 13 + k) * 0.05 }
    if (v.dazed > 0.01) { _t.y -= 0.34 * v.dazed * long; _t.x += Math.sin(time * 2.6 + f) * 0.13 * v.dazed; _t.z += 0.1 * v.dazed; pitch += 0.3 * v.dazed; roll += Math.sin(time * 2.2 + f) * 0.3 * v.dazed; jaw = Math.max(jaw, 0.2 * v.dazed) }
    if (u.beaten && u.beaten.k > 0) {
      const m = clamp01(u.beaten.k)
      _t.set(lerp(_t.x, _b.x + home[0] * long * 0.8, m), lerp(_t.y, 0.3 + br * 0.02, m), lerp(_t.z, _b.z + long * 0.8, m)); pitch = lerp(pitch, 0.25, m); jaw = lerp(jaw, 0.14, m)
    }

    // The head comes after its aim; the one that strikes is on time.
    if (n.fresh) { n.p.copy(_t); n.v.set(0, 0, 0); n.yaw = yaw; n.pitch = pitch; n.jaw = jaw; n.fresh = false }
    else if (stiff === 0) {
      const e = 1 - Math.exp(-34 * dt)
      _c.copy(n.p); n.p.lerp(_t, e)
      if (dt > 1e-4) n.v.copy(n.p).sub(_c).multiplyScalar(0.5 / dt)
    } else for (let left = dt; left > 1e-5; left -= 1 / 90) {
      const h = Math.min(left, 1 / 90), damp = 1.35 * Math.sqrt(stiff)
      n.v.x += (stiff * (_t.x - n.p.x) - damp * n.v.x) * h; n.v.y += (stiff * (_t.y - n.p.y) - damp * n.v.y) * h; n.v.z += (stiff * (_t.z - n.p.z) - damp * n.v.z) * h
      n.p.addScaledVector(n.v, h)
    }
    if (n.p.y < 0.1) { n.p.y = 0.1; if (n.v.y < 0) n.v.y *= -0.2 }
    const e = 1 - Math.exp(-rate * dt)
    n.yaw += (yaw - n.yaw) * e; n.pitch += (pitch - n.pitch) * e; n.jaw += (jaw - n.jaw) * (1 - Math.exp(-24 * dt))
    layNeck(r, k, n, slot.size * size, roll - n.v.x * 0.06)
  })

  if (act >= 0) v.trailBone = v.trailOffBone = ofNeck('head', act)
  const thud = slam && b.hit >= 1 && v.hopFrom < 1
  v.hopFrom = b.on ? Math.min(1, b.hit) : 0
  return thud
}

/** Felled: the bulk goes over, the heads drop round it one after the other. */
export const hydraDeath = (v: RigView, u: Unit, dt: number): void => {
  const r = v.rig, hs = stateOf(v), st = dragonState(v), side = u.id % 2 ? 1 : -1
  const k = clamp01(u.deadT / 0.95)
  dragonFall(v, k, side, dt)
  setToes(r, st, () => 0.4 * smooth(0.45, 1, k), dt)
  for (let n = 1; n <= 3; n++) pose(r, 'tail' + n, ease(st, 'tailX' + n, (n === 1 ? -0.3 : 0.14) * smooth(0.45, 1, k), 8, dt), ease(st, 'tailY' + n, side * 0.16 * n * smooth(0.45, 1, k), 5, dt), 0)
  const body = r.bones.body!, now = nowOf(u)
  hs.necks.forEach((n, i) => {
    // (Never seen alive: the necks it has.)
    if (n.fresh) {
      n.grow = now.on.includes(i) ? 1 : 0; n.fresh = false
      for (const [b, k] of [['socket', n.grow * NECKS[i]!.size], ['neck', n.grow], ['cut', 0], ['sear', 0]] as const) r.bones[ofNeck(b, i)]!.scale.setScalar(Math.max(1e-3, k))
      n.p.set(NECKS[i]!.p[0], 2, 1)
    }
    if (n.grow <= 0) return
    const slot = NECKS[i]!, home = HOME[i]!, long = NECK_LONG * slot.size * n.grow
    const late = 0.06 * ((i * 3) % 7), cry = Math.sin(Math.PI * clamp01((u.deadT - late) / 0.45)), fall = clamp01((u.deadT - 0.22 - late) / 0.5)
    _b.set(slot.p[0], slot.p[1], slot.p[2]).applyQuaternion(body.quaternion).add(body.position)
    _t.set(_b.x + (home[0] * 1.25 + side * 0.12) * long, 0.12, _b.z + long * (i > 4 ? 0.5 : 0.78 - Math.abs(home[0]) * 0.5))
    if (fall <= 0) { _t.copy(_b); _t.x += home[0] * long; _t.y += long * 0.92; _t.z -= long * 0.05 }
    const e = 1 - Math.exp(-(fall > 0 ? 6 + 10 * fall : 9) * dt)
    n.p.lerp(_t, e)
    n.pitch += ((fall > 0 ? 0.12 : -0.7 * cry) - n.pitch) * e; n.yaw += (home[0] * 0.8 + side * 0.3 - n.yaw) * e; n.jaw += ((fall > 0 ? 0.22 : 0.85 * cry) - n.jaw) * (1 - Math.exp(-14 * dt))
    layNeck(r, i, n, slot.size * n.grow, side * 0.5 * fall)
  })
}
