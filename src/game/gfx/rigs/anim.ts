import { Group, Matrix4, Quaternion, Vector3, type Bone } from 'three'
import { setCelFlash, setCelOpacity, setCelTint } from '../cel'
import { INFERNAL_TINT } from '../corruption'
import { nudge, pose, scaleBone, type Rig } from '../kit'
import { ENEMY_BY_ID } from '../../data/enemies'
import { TONGUE_OUT } from '../chest'
import { SKILL_BY_ID } from '../../data/skills'
import { findStatus, hasStatus } from '../../sim/world'
import type { Action, Unit } from '../../sim/types'
import { stepCape, type CapeAir } from '../cloth/capeSim'
import { groundAt } from '../ground'
import { ABILITY_CAST, SKILL_CAST, castClip, steadyPalm, type CastName } from './clips'
import { BOW_BRACE, BOW_TIP, LID_FLAT, LID_OPEN, STAFF_FOOT, WEAPON_REACH } from './humanoid'
import { I, N, inOut, lerpPose, sample, snap, type Clip, type Pose } from './pose'
import { footwork, standOn } from './footwork'
import { gait, pace, stepStaff, strideTurn, type Load } from './gait'
import { DEEPER, bossCast, menace, windOf } from './windup'
import { TAU, beat, beatsOf, clamp, clamp01, lerp, smooth } from './beats'
import { posePet } from './petPose'
import { dragonBody, dragonFall, muleStride, quad, quadDeath, quadMule } from './quad'
import { spider, spiderDeath } from './spider'
import { flyer, flyerDeath } from './flyer'
import { limbsUp, lowest, TRUNK } from './contact'
import { fallSeconds, layDown, tumble } from './tumble'
import type { RigView } from './index'
import { BACK_AT, BACK_WAY, backZ } from './townHold'
import { sampleLoop } from './townClips'
import { pickaxeMesh } from './handProps'
import { DYING_FALL_S, TWITCH_S, WAVE_S } from '../../sim/fallen'
import { tipSword } from './wounds'

/**
 * ─── Animation ───────────────────────────────────────────────────────────────
 *
 * No clips on disk: every pose is computed from what the unit is doing in the
 * sim, so the art payload stays at zero and the animation stays honest — a
 * swing's hit frame IS the sim's hit time, and the blade connects exactly when
 * the number pops.
 *
 * What changed with the playtest pass (roadmap #38, decision D43): the pose is
 * no longer one of five buckets recomputed from nothing every frame. A
 * humanoid's frame is layered:
 *
 *   1. the stance its weapon is carried in (`clips.ts`), blended with a walk
 *      cycle by how fast it is moving;
 *   2. the CLIP of the action in hand: anticipation → hold → strike on the
 *      sim's hit time → follow-through → recovery, picked by weapon family
 *      for a basic attack and by skill / ability id for a cast;
 *   3. a short crossfade whenever the clip changes, so idle ↔ walk ↔ attack ↔
 *      hurt ease instead of popping;
 *   4. overlays that are added on top: breathing and weight shift at rest, a
 *      spring-driven recoil from a hit (away from the attacker), the wobble
 *      of a stun, a tremble in a held wind-up;
 *   5. secondary motion on springs: the cape, the hair, a plume, a tail;
 *   6. the face: brows, a blink on its own clock, a mouth that opens to shout.
 *
 * Since #306 no body moves as one piece: animals walk on planted feet and strike with trunk, neck and jaw (`quad.ts`, `spider.ts`,
 * `flyer.ts`, the dragon's trunk too), and whoever is felled goes down joint by joint (`tumble.ts`) onto the ground (`contact.ts`).
 *
 * The sim's timings are never touched: it is all read-only on `Unit`.
 *
 * The GDD's squash and stretch (§2.3.4) still lives here:
 *   • idle: Y 1.0 → 1.05, X 1.0 → 0.97 over 1.2 s, ping-pong;
 *   • a cast or a landing: Y down to 0.8 in 0.08 s, then an elastic spring back.
 */

const easeOut = (k: number): number => 1 - (1 - k) * (1 - k)
const easeIn = (k: number): number => k * k

/** Elastic-out: overshoots 1 and settles (the GDD names the easing). */
export const elasticOut = (k: number): number => {
  if (k <= 0) return 0
  if (k >= 1) return 1
  return Math.pow(2, -9 * k) * Math.sin(((k * 10 - 0.75) * TAU) / 3) + 1
}

/** GDD §2.3.4 squash: `depth` down in 0.08 s, elastic back over 0.42 s. */
export const squashCurve = (t: number, depth: number): number => {
  if (t < 0) return 1
  if (t < 0.08) return 1 - depth * (t / 0.08)
  const k = (t - 0.08) / 0.42
  if (k >= 1) return 1
  return 1 - depth + depth * elasticOut(k)
}

/** GDD §2.3.4 idle breath: 0..1..0 over 2.4 s. */
export const breath = (time: number): number => 0.5 - 0.5 * Math.cos((time * TAU) / 2.4)

export const squash = (v: RigView, depth = 0.2): void => {
  v.squashT = 0
  v.squashDepth = depth
}

const turn = (from: number, to: number, k: number): number => {
  let d = to - from
  while (d > Math.PI) d -= TAU
  while (d < -Math.PI) d += TAU
  return from + d * k
}

/**
 * A boss turns its body where it means to strike, and is seen doing it (owner, 2026-12-15: it "turns right on activation, making
 * unrealistic teleport and not giving the player a chance to react"; every body followed its facing within a tenth of a second).
 * It turns at `BOSS_TURN` rad/s, and faster only where the blow would otherwise land before it has come round: the turn is done
 * by `BOSS_TURN_BY` of the way to the blow.
 */
export const BOSS_TURN = 5.2
export const BOSS_TURN_BY = 0.55
export const bossTurn = (from: number, to: number, dt: number, t: number, hitAt: number): number => {
  const d = angleDiff(to, from)
  const left = hitAt > 0 ? Math.max(0.05, hitAt * BOSS_TURN_BY - t) : Infinity
  const rate = Math.max(BOSS_TURN, Math.abs(d) / left)
  return from + Math.sign(d) * Math.min(Math.abs(d), rate * dt)
}

/** A damped spring on one value: `s[i]` is the value, `s[i + 1]` its speed. */
const spring = (s: Float32Array, i: number, target: number, stiff: number, damp: number, dt: number): number => {
  const h = Math.min(dt, 1 / 30)
  const v = s[i + 1]! + (-stiff * (s[i]! - target) - damp * s[i + 1]!) * h
  s[i + 1] = v
  s[i] = s[i]! + v * h
  return s[i]!
}

// Channel indices used below (see `pose.ts`).
const {
  hipX, hipY, hipZ, hipRx, hipRy, hipRz, torRx, torRy, torRz, neckRx, headRx, headRy, headRz,
  aLx, aLy, aLz, eL, hLx, hLy, hLz, aRx, aRy, aRz, eR, hRx, hRy, hRz, wRx, wRy, wRz, oRx, oRy, oRz,
  lLx, lLz, kL, fL, lRx, lRz, kR, fR, fY, rootZ, rootY, pitch, roll, spin, brow, lid, mouth
} = I

// Spring slots (`RigView.sec`): value + speed each.
const S_CAPE = 0
const S_CAPE2 = 2
const S_HAIR = 4
const S_SWAY = 6
const S_HURT = 8
const S_TAIL = 10

const T = new Float32Array(N)
const W = new Float32Array(N)
const O = new Float32Array(N)

/** The channels a swing on the run takes from the walk cycle: the pelvis and the legs run on whatever the arms are doing. */
const RUN_LOWER = [hipX, hipY, hipZ, hipRx, hipRy, hipRz, lLx, lLz, kL, fL, lRx, lRz, kR, fR, fY] as const
/** The most the chest turns away from the legs (radians): past it the upper body is as round as it goes. */
const CHEST_TWIST_MAX = 1.35
const angleDiff = (to: number, from: number): number => {
  let d = to - from
  while (d > Math.PI) d -= TAU
  while (d < -Math.PI) d += TAU
  return d
}

/** A trail's strength at clip time `s`: on from the strike's start `S`, full until `t0`, gone by `t1`. */
const win = (s: number, S: number, t0: number, t1: number): number =>
  s < S ? 0 : s <= t0 ? 1 : 1 - clamp01((s - t0) / Math.max(0.01, t1 - t0))

// ─── Clips ───────────────────────────────────────────────────────────────────

/** Which clip an action plays. A basic attack takes the next of its style's
 *  set; a cast is looked up by the hero's skill id or the enemy's ability. */
const clipOf = (v: RigView, u: Unit, a: Action): Clip => {
  const set = v.set
  if (a.id === 'attack') return set.attacks[v.combo % set.attacks.length]!
  // Opening a chest (`sim/interact.ts`), mining an outcrop (`sim/ores.ts`).
  if (a.id === 'open') return castClip(set, 'open')
  if (a.id === 'mine') return castClip(set, 'mine')
  // A capstone (afterplay §2.3) is cast like the signature skill it raises.
  let name: CastName | undefined = SKILL_CAST[a.id] ?? SKILL_CAST[SKILL_BY_ID[a.id]?.capstone ?? '']
  if (!name) {
    name = bossCast(u, a.id) ?? ABILITY_CAST[a.id]
    // A cone of fire or frost is breathed, not swung; so is anything a caster cones.
    if (a.id === 'cone') {
      const def = ENEMY_BY_ID[u.kind]?.abilities[a.ability]
      if (def?.fx === 'breath' || set.style === 'caster' || set.style === 'wand' || set.style === 'staff') name = 'breath'
    }
    // An archer's volley is its own shot; a gunner's too.
    if ((a.id === 'shot' || a.id === 'volley') && (set.style === 'bow' || set.style === 'gun' || set.style === 'sling' || set.style === 'cannon')) return set.attacks[0]!
    // Unarmed monsters hit with what they have.
    if (a.id === 'blink' && set.style !== 'heavy' && set.style !== 'great') return set.attacks[0]!
  }
  if (!name) name = u.animStyle === 2 ? 'burst' : u.animStyle === 3 ? 'charge' : u.animStyle === 0 ? 'strike' : 'beam'
  return castClip(set, name)
}

const beginClip = (v: RigView, u: Unit, a: Action): void => {
  if (a.id === 'attack') v.combo++
  const c = clipOf(v, u, a)
  v.clip = c
  v.clipSrc = a
  // The strike takes at most `c.strike` seconds, and never more than the back
  // 45 % of a short wind-up; everything before it is anticipation.
  const hitAt = Math.max(0.02, a.hitAt)
  v.clipS = 1 - Math.min(0.45, c.strike / hitAt)
  v.clipAfter = -1
  v.clipFollow = Math.max(a.end - a.hitAt, c.tail)
  v.hopFrom = 1
}

const endClip = (v: RigView): void => {
  v.clip = null
  v.clipSrc = null
}

/** Where in its clip the unit is: 0..1 wind-up, 1..2 follow-through, −1 none. */
const clipTime = (v: RigView, u: Unit, dt: number, moving: boolean): number => {
  const c = v.clip
  if (!c) return -1
  const a = u.action
  if (a && a === v.clipSrc) {
    if (a.t < a.hitAt) return clamp01(a.t / Math.max(0.01, a.hitAt)) * 0.9999
    v.clipAfter = a.t - a.hitAt
    return 1 + Math.min(1, v.clipAfter / v.clipFollow)
  }
  // The sim has let go of it. A swing dropped in its wind-up is simply over;
  // one that landed plays out its follow-through unless he walks off.
  if (v.clipAfter < 0 || moving || !u.alive) { endClip(v); return -1 }
  v.clipAfter += dt
  if (v.clipAfter >= v.clipFollow) { endClip(v); return -1 }
  return 1 + v.clipAfter / v.clipFollow
}

// ─── The humanoid ────────────────────────────────────────────────────────────

const load: Load = { armed: false, shield: false, both: false }
const walkPose = (v: RigView, out: Pose): void => {
  const st = v.set.stance
  out.set(st)
  load.armed = v.held !== 'none' && v.stow <= 0
  // (A book or an orb on the palm goes along level, as a shield does.)
  load.shield = !!v.set.shield || !!v.set.palm
  load.both = v.set.style === 'great' || v.set.style === 'cannon' || v.set.style === 'scythe'
  gait(v, v.phase, pace(v, v.gaitV), Math.min(1, v.stride), st, load, v.push, out)
}

/** The trunk and the legs: what a boss goes deeper into its wind-up with. (Not the arms: they carry a weapon past his own body.) */
const DEEP = [hipX, hipZ, hipRx, hipRy, torRx, torRy, pitch, rootZ, lLx, lLz, kL, lRx, lRz, kR] as const
const deepen = (u: Unit, s: number, S: number, st: Pose): void => {
  const m = menace(u)
  if (!m || s >= 1) return
  const k = 1 + DEEPER * m * (1 - smooth(S, 1, s))
  for (const c of DEEP) T[c] = st[c]! + (T[c]! - st[c]!) * k
}

const humanoid = (v: RigView, u: Unit, time: number, dt: number, speed: number): void => {
  const r = v.rig
  const set = v.set
  const a = u.action
  if (a !== v.lastAction) {
    v.lastAction = a
    if (a) beginClip(v, u, a)
  }
  const moving = v.go && speed > 0.3
  const s = clipTime(v, u, dt, moving && !a)
  const clip = v.clip
  v.walkK += ((moving && s < 0 ? 1 : 0) - v.walkK) * Math.min(1, dt * 12)

  // ── 1–2. Stance, walk, clip ──
  // A swing made on the run (VITE_APP_WALK_ATTACK): the swing is the upper body's, the stride is the legs'.
  const onRun = !!clip && s >= 0 && u.walkAtk && moving && clip === v.clip && v.clipSrc?.id === 'attack'
  if (clip && s >= 0) {
    sample(clip, s, v.clipS, T)
    deepen(u, s, v.clipS, set.stance)
    // Standing, the whole body goes into the blow: the back leg loads, a foot steps in and lands with it, the knee takes it.
    v.stepK += ((onRun || speed > 1 ? 0 : 1) - v.stepK) * (s < 0.02 ? 1 : Math.min(1, dt * 14))
    if (v.stepK > 0.01 && footwork(clip, s, v.clipS, set.stance, v, T, W)) lerpPose(T, W, v.stepK, T)
    if (onRun) {
      walkPose(v, W)
      for (const c of RUN_LOWER) T[c] = W[c]!
      // The body keeps the run's lean and bob; the swing's own lunge is a fraction of what it is standing.
      T[pitch] = W[pitch]! + T[pitch]! * 0.4
      T[torRx] = T[torRx]! + W[torRx]! * 0.5
      T[rootZ] = T[rootZ]! * 0.35
      T[rootY] = T[rootY]! * 0.5
      // The chest rides the stride's counter-turn a little, so the swing breathes with the steps.
      T[torRy] = T[torRy]! + (W[torRy]! - v.set.stance[torRy]! * 0.5) * 0.35
      v.walkK = 1
    } else if (v.pushK > 0.01) {
      // Shoved along by the crowd as he strikes: his feet step under him.
      walkPose(v, W)
      for (const c of RUN_LOWER) T[c] = T[c]! + (W[c]! - T[c]!) * v.pushK
    }
  } else {
    // A townsperson at work plays their loop in place of the plain stance (`townClips.ts`).
    if (v.loop) { sampleLoop(v.loop, v.loopT, T); if (v.loop.feet) standOn(T, v, v.loop.feet) }
    else T.set(set.stance)
    if (v.walkK > 0.01) {
      walkPose(v, W)
      lerpPose(T, W, v.walkK, T)
    }
  }

  if (set.palm && !(clip && clip === set.casts.roll)) steadyPalm(set, T)

  // ── 3. Crossfade when the clip changes ──
  const blendKey = clip ?? v.loop ?? null
  if (blendKey !== v.blendKey) {
    const outOf = (v.blendKey as { blendOut?: number } | null)?.blendOut
    v.blendKey = blendKey
    v.from.set(v.pose)
    // Whole turns are not unwound (a whirl, a sling's wind-up).
    v.from[spin] = v.from[spin]! - Math.round(v.from[spin]! / TAU) * TAU
    v.from[wRx] = v.from[wRx]! - Math.round(v.from[wRx]! / TAU) * TAU
    // ...nor is the dodge roll's somersault: it ends a full turn on and must not unwind.
    v.from[pitch] = v.from[pitch]! - Math.round(v.from[pitch]! / TAU) * TAU
    v.blendT = 0
    v.blendDur = clip && a ? Math.max(clip.blendIn ?? 0, Math.min(0.07, a.hitAt * 0.4)) : v.loop ? 0.32 : outOf ?? 0.18
    // Out of a clip with its own recovery (the roll's landing, #139) into a
    // swing: the recovery still plays, as far as the wind-up leaves room for it.
    if (clip && a && outOf) v.blendDur = Math.max(v.blendDur, Math.min(outOf, a.hitAt * 0.6))
  }
  if (v.blendT < v.blendDur) {
    v.blendT += dt
    lerpPose(v.from, T, inOut(clamp01(v.blendT / v.blendDur)), v.pose)
  } else v.pose.set(T)

  // ── The trail the weapon leaves, and the leap ──
  let trail = 0
  let trailOff = 0
  v.hopY = 0
  v.leapK = 0
  if (clip && s >= 0) {
    // A leap's strike is mostly flight: its trail is the last of the way down.
    const S = clip.hop > 0.5 ? Math.max(v.clipS, 0.86) : v.clipS
    if (clip.trail) trail = win(s, S, clip.trail[0], clip.trail[1])
    if (clip.trailOff) {
      const w = clip.trail ?? [1.1, 1.28]
      // A dual-wielder's follow-up cuts a beat after the main hand.
      trailOff = set.dual && set.style === 'dagger' && clip.trail ? (s < 1.2 ? 0 : s <= 1.4 ? 1 : 1 - clamp01((s - 1.4) / 0.18)) : win(s, S, w[0]!, w[1]!)
    }
    if (clip.hop > 0 && s < 1) {
      // Off the ground through the back half of the wind-up, down on the hit.
      const from = Math.min(S, 0.62)
      const k = clamp01((s - from) / (1 - from))
      v.hopY = clip.hop * Math.sin(k * Math.PI) * (1 - 0.25 * k)
      v.leapK = k * k * (3 - 2 * k)
    }
    // The blow lands: the heavy ones flatten him for a beat.
    if (s >= 1 && v.hopFrom < 1 && clip.heavy) squash(v, 0.16)
    v.hopFrom = s
  }
  v.trail = trail
  v.trailOff = trailOff
  v.trailHeavy = !!clip?.heavy

  // ── 4. Overlays ──
  O.set(v.pose)
  const t = time + v.phase
  const rest = (1 - v.walkK) * (s < 0 ? 1 : 0.2)
  if (rest > 0.01) {
    // Breathing, a slow shift of weight from foot to foot, a look around.
    const br = Math.sin(t * 2.6)
    const ws = Math.sin(t * 0.7) + 0.4 * Math.sin(t * 1.9 + 1)
    O[torRx] = O[torRx]! + 0.022 * br * rest
    O[aLz] = O[aLz]! + 0.02 * br * rest
    O[aRz] = O[aRz]! + 0.02 * br * rest
    O[hipRz] = O[hipRz]! + 0.045 * ws * rest
    O[torRz] = O[torRz]! - 0.03 * ws * rest
    O[headRz] = O[headRz]! - 0.02 * ws * rest
    O[lLz] = O[lLz]! + 0.02 * ws * rest
    O[lRz] = O[lRz]! - 0.02 * ws * rest
    O[headRy] = O[headRy]! + 0.14 * Math.sin(t * 0.53) * Math.sin(t * 0.31) * rest
    O[headRx] = O[headRx]! + 0.03 * Math.sin(t * 0.9) * rest
    O[wRx] = O[wRx]! + 0.04 * Math.sin(t * 1.3) * rest
    O[oRx] = O[oRx]! + 0.03 * Math.sin(t * 1.1 + 2) * rest
  }
  if (clip && s >= 0 && s < 1 && clip.tense > 0) {
    // Held strength shakes: more the closer the release.
    const k = smooth(v.clipS * 0.45, v.clipS, s) * clip.tense
    const sh = Math.sin(time * 47 + v.phase) * 0.018 * k
    O[torRz] = O[torRz]! + sh
    O[aRz] = O[aRz]! + sh * 1.6
    O[aLz] = O[aLz]! - sh * 1.6
    O[wRz] = O[wRz]! + sh * 2
    O[headRz] = O[headRz]! - sh * 0.7
  }

  // A hit rocks the body away from whoever dealt it, on a spring.
  // (How far: `v.kick`, set per blow for the hero by how hard it was, #284; 1 for everyone else.)
  if (u.flinch > v.lastFlinch + 0.3) v.sec[S_HURT + 1] = v.sec[S_HURT + 1]! + 9 * v.kick
  v.lastFlinch = u.flinch
  const h = spring(v.sec, S_HURT, 0, 150, 13, dt)
  let hurtPitch = 0
  let hurtRoll = 0
  if (Math.abs(h) > 0.004) {
    const rel = v.hitYaw - v.yaw
    hurtPitch = Math.cos(rel) * 0.42 * h
    hurtRoll = -Math.sin(rel) * 0.36 * h
    O[torRx] = O[torRx]! + hurtPitch * 0.9
    O[headRx] = O[headRx]! + hurtPitch * 1.1
    O[torRz] = O[torRz]! + hurtRoll * 0.6
    O[aLz] = O[aLz]! + Math.abs(h) * 0.35
    O[aRz] = O[aRz]! + Math.abs(h) * 0.35
    // The shoulder that was struck goes back, the hips give, the knees take it.
    const give = Math.abs(h) * (1 - v.walkK)
    O[torRy] = O[torRy]! + (Math.sin(rel) + 0.35 * v.fallSide) * 0.4 * h
    O[eL] = O[eL]! + Math.abs(h) * 0.4
    O[eR] = O[eR]! + Math.abs(h) * 0.3
    O[lLx] = O[lLx]! - 0.3 * give
    O[lRx] = O[lRx]! - 0.3 * give
    O[kL] = O[kL]! + 0.55 * give
    O[kR] = O[kR]! + 0.55 * give
    O[rootZ] = O[rootZ]! + Math.cos(rel) * 0.11 * h
  }
  // It comes into the world crouched and stands up out of it.
  if (v.crouch > 0) {
    const k = v.crouch
    O[lLx] = O[lLx]! - 1.0 * k
    O[lRx] = O[lRx]! - 0.85 * k
    O[kL] = O[kL]! + 1.85 * k
    O[kR] = O[kR]! + 1.7 * k
    O[torRx] = O[torRx]! + 0.55 * k
    O[headRx] = O[headRx]! + 0.3 * k
    O[aLx] = O[aLx]! - 0.3 * k
    O[eL] = O[eL]! + 0.5 * k
  }
  const pained = u.flinch > 0.35 || h > 0.3
  if (pained) {
    O[lid] = 1
    O[mouth] = Math.max(O[mouth]!, 0.7)
    O[brow] = 0.7
  }

  // Stunned, confused, afraid: derived here from the statuses (enemies never
  // get an animation state for them from the sim).
  const dazed = v.dazed
  if (dazed > 0.01) {
    const w = Math.sin(time * 4.2 + v.phase)
    const w2 = Math.cos(time * 4.2 + v.phase)
    O[headRz] = O[headRz]! + 0.34 * w * dazed
    O[headRx] = O[headRx]! + (0.22 + 0.12 * w2) * dazed
    O[torRz] = O[torRz]! + 0.12 * w * dazed
    O[torRx] = O[torRx]! + 0.16 * dazed
    O[aLx] = lerp(O[aLx]!, 0.1, dazed * 0.8)
    O[aRx] = lerp(O[aRx]!, 0.1, dazed * 0.8)
    O[eL] = lerp(O[eL]!, 0.25, dazed * 0.8)
    O[eR] = lerp(O[eR]!, 0.25, dazed * 0.8)
    O[wRx] = lerp(O[wRx]!, 0.9, dazed * 0.7)
    O[kL] = O[kL]! + 0.35 * dazed
    O[kR] = O[kR]! + 0.35 * dazed
    O[lLx] = O[lLx]! - 0.18 * dazed
    O[lRx] = O[lRx]! - 0.18 * dazed
    O[lid] = Math.max(O[lid]!, 0.62 * dazed)
    O[mouth] = Math.max(O[mouth]!, 0.45 * dazed)
    O[brow] = lerp(O[brow]!, 0.8, dazed)
    O[roll] = O[roll]! + 0.09 * w * dazed
    O[pitch] = O[pitch]! + 0.05 * w2 * dazed
  }
  if (v.scared > 0.01) {
    // Cowering: shoulders up, arms over the head, knees soft.
    const k = v.scared
    O[torRx] = O[torRx]! + 0.3 * k
    O[headRx] = O[headRx]! + 0.25 * k
    O[aLx] = lerp(O[aLx]!, -2.3, k)
    O[aRx] = lerp(O[aRx]!, -2.3, k)
    O[eL] = lerp(O[eL]!, 1.8, k)
    O[eR] = lerp(O[eR]!, 1.8, k)
    O[brow] = lerp(O[brow]!, 1, k)
    O[mouth] = Math.max(O[mouth]!, 0.8 * k)
  }
  // Off the ground with no say in it: limbs trail.
  if (v.air > 0.01) {
    const k = v.air
    O[aLx] = lerp(O[aLx]!, -2.6, k)
    O[aRx] = lerp(O[aRx]!, -2.4, k)
    O[aLz] = lerp(O[aLz]!, 0.7, k)
    O[aRz] = lerp(O[aRz]!, 0.7, k)
    O[lLx] = lerp(O[lLx]!, -0.5 + 0.3 * Math.sin(time * 11), k)
    O[lRx] = lerp(O[lRx]!, 0.3 - 0.3 * Math.sin(time * 11), k)
    O[kL] = lerp(O[kL]!, 0.9, k)
    O[kR] = lerp(O[kR]!, 0.6, k)
    O[mouth] = Math.max(O[mouth]!, k)
    O[brow] = lerp(O[brow]!, 1, k)
  }
  // Knocked down: he falls, lies there, and is getting up as it wears off.
  const kd = findStatus(u, 'knockdown')
  if (kd) {
    if (v.fallK <= 0) { v.fallBack = fallsBack(v); v.fallSide = u.id % 2 ? 1 : -1 }
    v.fallK = Math.min(1, v.fallK + dt / Math.min(fallSeconds(v.scale), kd.dur * 0.45))
    v.riseK = v.fallK < 1 ? 0 : Math.max(v.riseK, 1 - clamp01(kd.t / Math.min(0.5, kd.dur * 0.4)))
  } else if (v.fallK > 0) {
    v.riseK += dt / 0.3
    if (v.riseK >= 1) v.fallK = v.riseK = 0
  }
  const lies = v.fallK > 0 ? tumble(v, O, v.fallK, v.riseK, v.fallBack, v.fallSide) : 0

  // A caravan guard on the first level's road (#255): dead on his face, sitting up dying, or fallen onto his back.
  if (u.wounded) woundedPose(u, time, O)
  // A beaten boss on his knee before the hero (#321).
  if (u.beaten && u.beaten.k > 0) kneelPose(v, u, time, O)
  // The chase's trader on his wagon's bench (#261).
  if (u.seated) seatedPose(u, time, O)

  // ── 6. The face: a blink on its own clock ──
  v.blinkT -= dt
  if (v.blinkT <= 0) v.blinkT = 1.8 + Math.random() * 3.6
  if (v.blinkT < 0.13) O[lid] = Math.max(O[lid]!, Math.sin((v.blinkT / 0.13) * Math.PI))
  // The chest faces the foe while the legs run on: eased in and out (and no further than a body can turn).
  const twistTo = onRun ? clamp(angleDiff(u.aim, v.yaw), -CHEST_TWIST_MAX, CHEST_TWIST_MAX) : 0
  v.twist += (twistTo - v.twist) * Math.min(1, dt * (onRun ? 18 : 9))
  if (Math.abs(v.twist) > 0.002) {
    O[torRy] = O[torRy]! + v.twist
    // The head follows the chest, the pelvis gives a quarter of the turn back so the hips do not look nailed to the legs.
    O[hipRy] = O[hipRy]! - v.twist * 0.2
    O[torRy] = O[torRy]! + v.twist * 0.2
  }
  // A bow's draw (#261): side-on to the mark, the bow arm out at it, the head on it; the arms are solved after the pose.
  const bowS = v.held === 'bow' && s >= 0 && SHOTS.has(v.clipSrc?.id ?? '') ? s : -1
  const bowW = drawWeight(bowS)
  if (bowW > 0) {
    O[hipRy] = lerp(O[hipRy]!, STANCE_HIP, bowW)
    O[torRy] = lerp(O[torRy]!, STANCE_CHEST, bowW)
    O[headRy] = lerp(O[headRy]!, -(STANCE_HIP + STANCE_CHEST) * 0.9, bowW)
  }
  apply(v, r, O)
  const rise = lies > 0 ? settleDown(v, lies) : 0
  // A bow's string comes back with the drawing hand; the arrow on it leaves on the loose (#261).
  if (v.held === 'bow') drawBow(v, bowS)
  // A staff at rest stands on the ground beside him; a cast or a swing takes it up, and it comes back after.
  if (v.held === 'staff') {
    // (Knees up on the ground, by a fire, the arms are round them: there it stays in the hand.)
    const seat = !!v.loop && O[lRx]! < -1.3 && O[kR]! > 1.2 && O[kR]! < 1.7
    // (A knee folded in the stride is no knee folded to sit.)
    const calm = v.stow <= 0 && (s < 0 || v.clip?.planted) && v.fallK <= 0 && !u.seated && !u.wounded && (seat || O[kR]! < 1 || v.walkK > 0.2) ? 1 - dazed : 0
    v.staffK += (calm - v.staffK) * Math.min(1, dt * (calm < v.staffK ? 18 : 9))
    if (v.staffK > 0.002) holdStaff(v, inOut(clamp01(v.staffK)), seat)
    if (v.stow <= 0) slideStaff(r)
  }

  // ── 5. Secondary motion ──
  const lunge = dt > 1e-4 ? (O[rootZ]! - v.lastRootZ) / dt : 0
  v.lastRootZ = O[rootZ]!
  const fwd = clamp(v.fwd + lunge * v.scale, -6, 9)
  const lean = O[pitch]! + O[torRx]! + hurtPitch
  const cape = spring(v.sec, S_CAPE, clamp(0.1 + 0.1 * fwd - lean * 0.8, 0.03, 1.25), 46, 6.5, dt)
  const cape2 = spring(v.sec, S_CAPE2, clamp((cape - 0.1) * 0.55 + 0.05 * fwd, -0.4, 0.9), 30, 4.6, dt)
  const sway = spring(v.sec, S_SWAY, clamp(-v.yawRate * 0.05 - O[torRy]! * 0.25, -0.45, 0.45), 40, 6, dt)
  const hair = spring(v.sec, S_HAIR, clamp(0.07 * fwd - (O[headRx]! + lean) * 0.6, -0.5, 0.9), 70, 7, dt)
  pose(r, 'cape', cape, 0, sway)
  pose(r, 'cape2', cape2, 0, sway * 0.8)
  pose(r, 'hairB', hair, 0, sway * 0.7)
  pose(r, 'hairF', -hair * 0.5, 0, -sway * 0.5)
  // Wings beat, tails flick, a naga's coil sways.
  const flap = Math.sin(time * 6 + v.phase)
  pose(r, 'wingL', 0, -0.35 - flap * 0.25 - trail * 0.3, 0)
  pose(r, 'wingR', 0, 0.35 + flap * 0.25 + trail * 0.3, 0)
  const tail = spring(v.sec, S_TAIL, clamp(0.08 * fwd, -0.3, 0.6), 36, 5, dt)
  pose(r, 'tail', Math.sin(time * 3 + v.phase) * 0.2 + tail, Math.sin(time * 2.3) * 0.4 + sway, 0)
  if (v.family === 'naga') {
    v.coil += dt * (1.5 + (moving ? speed * 2.6 / v.scale : 0))
    const wind = clip && s >= 0 ? s < 1 ? smooth(0, v.clipS * 0.8, s) * (1 - smooth(v.clipS, 1, s)) : 0 : 0
    slither(v, O[hipRx]! + O[pitch]!, wind, clip && s >= 0 ? smooth(v.clipS, 1, s) * (1 - smooth(1.2, 1.9, s)) : 0, 0)
  }

  v.rootZ = O[rootZ]!
  v.rootY = O[rootY]! + rise
  v.pitch = O[pitch]!
  // In a roll he is on the ground all the way round, with whatever of him is lowest (standing, that is his soles).
  if (u.action?.id === 'roll' && s >= 0 && v.pitch > 0.3) v.rootY = -lowest(r, v.pitch)
  v.roll = O[roll]! + hurtRoll
  v.spin = O[spin]!
}

/** He lies: what he holds flat beside him, spikes or a pack on his back only a little in the grass, no limb under it. Returns how much he is raised. */
const settleDown = (v: RigView, lies: number): number => {
  layDown(v.rig, lies)
  const rise = lies * Math.max(0, -lowest(v.rig, 0, TRUNK) - 0.08)
  limbsUp(v.rig, lies, rise)
  return rise
}

/** Channels → bones. The feet are grounded here: the hips drop by however
 *  much the lower of the two feet has been lifted by the leg angles. */
const apply = (v: RigView, r: Rig, P: Pose): void => {
  let drop = 0
  if (v.l1 > 0) {
    const liftL = v.l1 * (1 - Math.cos(P[lLx]!) * Math.cos(P[lLz]!)) + v.l2 * (1 - Math.cos(P[lLx]! + P[kL]!))
    const liftR = v.l1 * (1 - Math.cos(P[lRx]!) * Math.cos(P[lRz]!)) + v.l2 * (1 - Math.cos(P[lRx]! + P[kR]!))
    drop = Math.min(liftL, liftR)
  }
  pose(r, 'hips', P[hipRx], P[hipRy], P[hipRz])
  nudge(r, 'hips', P[hipX]!, P[hipY]! - drop, P[hipZ])
  pose(r, 'torso', P[torRx], P[torRy], P[torRz])
  if (v.neck) {
    pose(r, 'neck', P[neckRx]! + P[headRx]! * 0.4, P[headRy]! * 0.4, 0)
    pose(r, 'head', P[headRx]! * 0.6, P[headRy]! * 0.6, P[headRz])
  } else pose(r, 'head', P[headRx], P[headRy], P[headRz])
  // No elbow on this rig (a golem, a treant): half the bend goes to the shoulder.
  const fe = v.fore ? 0 : 0.5
  pose(r, 'armL', P[aLx]! - P[eL]! * fe, P[aLy], -P[aLz]!)
  pose(r, 'armR', P[aRx]! - P[eR]! * fe, -P[aRy]!, P[aRz])
  pose(r, 'foreL', -P[eL]!, 0, 0)
  pose(r, 'foreR', -P[eR]!, 0, 0)
  pose(r, 'handL', P[hLx], P[hLy], -P[hLz]!)
  pose(r, 'handR', P[hRx], -P[hRy]!, P[hRz])
  pose(r, 'weapon', P[wRx], P[wRy], P[wRz])
  pose(r, 'offhand', P[oRx], P[oRy], P[oRz])
  pose(r, 'legL', P[lLx], 0, -P[lLz]!)
  pose(r, 'legR', P[lRx], 0, P[lRz])
  pose(r, 'shinL', P[kL], 0, 0)
  pose(r, 'shinR', P[kR], 0, 0)
  // Soles flat on the ground whatever the leg is doing (sideways as well), plus the heel's lift.
  // (Roots for feet are stiff at the ankle, but for the stride, which rolls over them.)
  const least = v.roots ? -0.8 - 2 * v.walkK : -9
  pose(r, 'footL', Math.max(least, -(P[lLx]! + P[kL]!) * 0.9 + P[fL]!), P[fY], P[lLz]! - P[hipRz]!)
  pose(r, 'footR', Math.max(least, -(P[lRx]! + P[kR]!) * 0.9 + P[fR]!), P[fY], -P[lRz]! - P[hipRz]!)
  if (v.face) {
    const b = P[brow]!
    pose(r, 'browL', 0, 0, b * 0.42)
    pose(r, 'browR', 0, 0, -b * 0.42)
    nudge(r, 'browL', 0, b * 0.02, 0)
    nudge(r, 'browR', 0, b * 0.02, 0)
    const l = clamp01(P[lid]!)
    scaleBone(r, 'lids', 1, LID_OPEN + (1 - LID_OPEN) * l, LID_FLAT + (1 - LID_FLAT) * l)
    const m = clamp01(P[mouth]!)
    if (v.jaw) nudge(r, 'mouth', 0, -m * 0.045, 0)
    else scaleBone(r, 'mouth', 1 - 0.2 * m, v.mouthRest + (1.55 - v.mouthRest) * m, 1)
  }
}

// ─── Creatures ───────────────────────────────────────────────────────────────

// ─── The dragon (#74) ───────────────────────────────────────────────────────
//
// Its own performance, not the wolf's: a body of chains (a neck of two, a tail
// of three, legs of shoulder or thigh, shin and foot) driven the way an animal
// moves, every channel eased by a spring so nothing snaps:
//
//   walk     a four-beat gait (hind, fore, hind, fore): a leg lifts, folds at
//            the knee and swings through, the foot stays flat; the body dips
//            on each footfall and rolls over the planted shoulder; the head is
//            held steady against it; a wave runs down the tail, and the tail
//            swings out wide on a turn
//   idle     it breathes (the chest rises, the neck lifts, the jaw parts on
//            the breath out), looks about slowly, the wings settle
//   bite     the neck draws back in an S with the jaw wide, then strikes
//            through, snaps shut, and the body follows the head
//   breath   it rears and draws breath (wings lift, chest swells), thrusts
//            the head down at the ground and sweeps it across the cone
//   stomp    it rears onto its hind legs, forelegs up and folded, wings flung
//            wide, then comes down with its whole weight, forelegs planted,
//            wings beating down, and the body rocks back up as it settles
//   charge   head low, horns first, wings folded tight, a fast gallop
//   roar     (meteors, a summons, rage) up on its haunches, wings spread,
//            head thrown back, jaw wide, the whole body shaking with it

interface DragonState { last: number; turn: number; ch: Record<string, number> }
const dragonStates = new WeakMap<RigView, DragonState>()

/** Ease channel `k` of `st` toward `to` at `rate` per second (a critically damped feel). */
const ease = (st: DragonState, k: string, to: number, rate: number, dt: number): number => {
  const cur = st.ch[k] ?? to
  const v = cur + (to - cur) * (1 - Math.exp(-rate * dt))
  st.ch[k] = v
  return v
}

const isElder = (u: Unit): boolean => u.kind === 'elderDragon'

const dragon = (v: RigView, u: Unit, time: number, speed: number): void => {
  const r = v.rig
  let st = dragonStates.get(v)
  if (!st) { st = { last: time, turn: 0, ch: {} }; dragonStates.set(v, st) }
  const dt = clamp(time - st.last, 0, 0.1)
  st.last = time
  const walking = v.go && speed > 0.3
  const a = u.action
  const kind = a ? a.id : ''
  const b = beatsOf(u, 0.16)
  const breathing = b.on && kind === 'cone'
  // (The Elder Dragon's tail sweep behind it: `elderDragon.ts` strikes from a place, `animStyle` 2, with no one before it.)
  const lash = b.on && kind === 'slam' && isElder(u) && u.animStyle === 2
  const stomp = b.on && !lash && (kind === 'slam' || kind === 'smash' || kind === 'leap')
  const roar = b.on && (kind === 'enrage' || kind === 'summon' || kind === 'heal' || kind === 'barrage')
  const charge = b.on && kind === 'charge'
  const bite = b.on && !breathing && !lash && !stomp && !roar && !charge
  const amp = ease(st, 'amp', walking || charge ? Math.min(1.25, speed / 3) : 0, 6, dt)
  const ph = v.phase * 0.5
  const cyc = ph / TAU
  // A turn swings the tail out the other way, and the neck leads into it.
  st.turn += (v.yawRate - st.turn) * (1 - Math.exp(-4 * dt))

  // ── The breath, and a slow look about ──
  const br = Math.sin(time * 1.9 + v.phase)
  const lookY = Math.sin(time * 0.37 + v.phase * 3) * 0.28 + Math.sin(time * 0.91) * 0.08

  // ── Targets: rest, then the gait, then the action on top ──
  let bodyX = 0
  let bodyY = br * 0.012
  let bodyZ = 0
  let bodyRoll = 0
  let neckX = -br * 0.03
  let neck2X = 0
  let neckY = lookY * 0.45
  let headX = br * 0.02
  let headY = lookY * 0.55
  let headZ = 0
  let jaw = 0.04 + Math.max(0, -br) * 0.07
  let wingUp = Math.sin(time * 0.8 + v.phase) * 0.04
  let wingBack = 0
  let wingFlap = 0
  let tailX = -0.06
  let tailLift = 0
  let tailY = 0
  let frontHip = 0
  let frontKnee = 0
  let hindHip = 0
  let hindKnee = 0
  let rear = 0
  let shake = 0

  // ── Flight (Skyfire): the script holds it in the air ──
  const fb = u.boss
  // (Or it flies off after its decision, `sim/spare.ts`: lifted like a stunt.)
  const off = !fb && !!u.beaten && (u.stunt?.lift ?? 0) > 0.05
  const flying = off || (!!fb && fb.alt > 0.15)
  if (flying) {
    const sub = fb ? fb.sub : 'climb'
    const diving = sub === 'pass'
    const landing = sub === 'land'
    // A wingbeat: slow and deep climbing and hovering, a glide with the wings swept back on the dive.
    const beat = Math.sin(time * (diving ? 3 : 6.2) + v.phase)
    wingUp = diving ? 0.2 + beat * 0.08 : 0.55 + beat * 0.75
    wingBack = diving ? 0.55 : landing ? -0.35 : -0.05
    wingFlap = 0
    // Legs drawn up under it; out for the landing.
    frontHip = landing ? -0.2 : -0.9
    frontKnee = landing ? 0.3 : 1.4
    hindHip = landing ? 0.1 : 0.8
    hindKnee = landing ? 0 : -0.5
    // Nose up as it climbs, down into the dive, flared for the landing.
    bodyX = sub === 'rise' || sub === 'climb' ? -0.3 : diving ? 0.22 : landing ? -0.38 : 0
    bodyY = beat * 0.06
    neckX = diving ? 0.35 : -0.15
    neck2X = diving ? 0.2 : 0
    headX = diving ? 0.35 : 0.1
    // Breathing fire down the lane.
    jaw = diving ? 0.75 : 0.12
    tailX = diving ? -0.2 : 0.15
    tailLift = 0
  }

  // (Its trunk's own gait and its feet: `dragonBody`.) The head held steady against it: the neck takes the sway out.
  neckY += -0.08 * amp * Math.sin(cyc * TAU * 2)
  headY += 0.06 * amp * Math.sin(cyc * TAU * 2)
  wingBack += 0.3 * amp
  wingUp += 0.05 * amp * Math.sin(cyc * TAU * 4)

  if (b.on && !flying) {
    if (bite) {
      // Draw back in an S, jaw wide; strike through; the body follows the head.
      neckX += beat(b, -0.42, 0.42)
      neck2X += beat(b, -0.3, 0.32)
      headX += beat(b, 0.38, -0.12)
      jaw = beat(b, 0.75, 0.02) + 0.04
      // The haunches load, then drive it forward over a step of all four feet.
      bodyX += beat(b, -0.1, 0.1)
      bodyY += beat(b, -0.07, -0.05)
      bodyZ += beat(b, -0.16, 0.44)
      wingUp += beat(b, 0.3, -0.12)
      tailLift += beat(b, -0.15, 0.2)
    } else if (breathing) {
      // Rear and draw breath, then thrust the head down at the ground and sweep it across.
      const sweep = b.hit > 0 ? Math.sin((a ? a.t - a.hitAt : 0) * 3.2) * 0.38 * (1 - b.out) : 0
      bodyX += beat(b, -0.2, 0.1)
      bodyY += beat(b, 0.07, 0)
      neckX += beat(b, -0.5, 0.3)
      neck2X += beat(b, -0.35, 0.25)
      headX += beat(b, -0.3, 0.22)
      neckY += sweep * 0.55
      headY += sweep * 0.45
      jaw = beat(b, 0.12, 0.85) + 0.04
      wingUp += beat(b, 0.45, 0.2)
      wingBack += beat(b, -0.25, 0)
      bodyZ += beat(b, -0.1, 0.1)
      shake += 0.6 * b.hit * (1 - b.out)
    } else if (lash) {
      // The tail is cocked high to one side, the head looking back over the shoulder at them; then it whips round, the body with it.
      neckY += beat(b, -0.55, 0.3)
      headY += beat(b, -0.6, 0.3)
      neckX += beat(b, -0.2, 0.1)
      jaw = beat(b, 0.4, 0.5) + 0.04
      bodyY += beat(b, -0.14, -0.04)
      bodyRoll += beat(b, 0.1, -0.08)
      wingUp += beat(b, 0.5, 0.1)
      tailLift += beat(b, -0.3, 0.05)
      tailY = beat(b, 0.62, -0.75)
    } else if (stomp) {
      // Up onto the hind legs, forelegs folded high, wings flung wide... then the whole weight down.
      bodyX += beat(b, -0.5, 0.14)
      bodyY += beat(b, 0.3, -0.1)
      rear = b.coil * (1 - Math.min(1, b.hit))
      bodyZ += beat(b, -0.12, 0.08)
      neckX += beat(b, -0.35, 0.4)
      neck2X += beat(b, -0.2, 0.2)
      headX += beat(b, -0.25, 0.25)
      jaw = beat(b, 0.45, 0.65) + 0.04
      wingUp += beat(b, 0.8, -0.45)
      wingBack += beat(b, -0.4, 0.1)
      wingFlap += beat(b, 0.3, -0.5)
      tailX += beat(b, 0.3, -0.15)
      tailLift += beat(b, -0.35, 0.25)
    } else if (charge) {
      // Head low, horns first, wings folded tight.
      neckX += beat(b, 0.15, 0.45)
      neck2X += beat(b, 0.1, 0.25)
      headX += beat(b, 0.3, 0.2)
      bodyX += beat(b, 0.12, 0.08)
      wingBack += beat(b, 0.5, 0.6)
      wingUp += beat(b, -0.2, -0.25)
      tailLift += beat(b, 0.1, 0.2)
      jaw = beat(b, 0.3, 0.45) + 0.04
      bodyZ += beat(b, -0.1, 0.1)
    } else if (roar) {
      // Up on its haunches, wings spread, head thrown back, jaw wide, shaking with it.
      bodyX += beat(b, -0.32, -0.22)
      bodyY += beat(b, 0.16, 0.1)
      neckX += beat(b, -0.45, -0.55)
      neck2X += beat(b, -0.25, -0.3)
      headX += beat(b, -0.2, -0.45)
      jaw = beat(b, 0.35, 0.95) + 0.04
      wingUp += beat(b, 0.7, 0.85)
      wingBack += beat(b, -0.3, -0.35)
      wingFlap += Math.sin(time * 14) * 0.08 * b.hit
      tailLift += beat(b, -0.2, -0.3)
      shake += 1.2 * b.hit * (1 - b.out)
    }
  }
  // Beaten (#321): down on its chest, the wings hanging, the neck low and the head up just enough to look at the hero.
  if (u.beaten && u.beaten.k > 0 && !flying) {
    const k = inOut(clamp01(u.beaten.k))
    bodyY -= 0.42 * k
    bodyX += 0.12 * k
    neckX = lerp(neckX, 0.72 - br * 0.05, k)
    neck2X = lerp(neck2X, 0.3, k)
    headX = lerp(headX, -0.62 + br * 0.03, k)
    neckY *= 1 - k
    headY *= 1 - 0.7 * k
    jaw = lerp(jaw, 0.2 + Math.max(0, -br) * 0.1, k)
    wingUp = lerp(wingUp, -0.55, k)
    wingBack = lerp(wingBack, 0.2, k)
    tailX = lerp(tailX, -0.2, k)
  }
  if (u.flinch > 0) { headX -= 0.3 * u.flinch; neckX -= 0.2 * u.flinch; jaw += 0.25 * u.flinch }
  if (v.dazed > 0.01) { headZ += Math.sin(time * 4.2 + v.phase) * 0.3 * v.dazed; neckX += 0.25 * v.dazed }
  const sh = shake > 0 ? Math.sin(time * 47) * 0.015 * shake : 0

  // ── Ease every channel: a body this size never snaps ──
  const fast = b.on ? 18 : 7
  const E = (k: string, to: number, rate = fast): number => ease(st!, k, to, rate, dt)
  const bx = E('bodyX', bodyX)
  const by = E('bodyY', bodyY)
  const bz = E('bodyZ', bodyZ)
  const roll = E('roll', bodyRoll, 8) + sh * 0.6
  if (flying) { pose(r, 'body', bx + sh, 0, roll); nudge(r, 'body', 0, by, bz) }
  else dragonBody(v, u, { x: 0, y: by, z: bz, pitch: bx + sh, roll, walk: walking || charge ? speed : 0, back: v.fwd < -0.3 * speed ? -1 : 1, rear: E('rear', rear, 22), far: bite || charge ? 0.55 : 0 }, b.on ? a : walking ? 1 : 0, dt)
  // The neck and head lag the body a little: the head arrives last.
  pose(r, 'neck', E('neckX', neckX - bx * 0.4), E('neckY', neckY + st.turn * 0.06, 6), 0)
  pose(r, 'neck2', E('neck2X', neck2X, fast * 0.8), E('neck2Y', neckY * 0.6, 5), 0)
  pose(r, 'head', E('headX', headX - bx * 0.3, fast * 0.7), E('headY', headY, 4), E('headZ', headZ, 6))
  pose(r, 'jaw', E('jaw', jaw, b.on ? 26 : 8), 0, 0)
  // Wings: spread or folded, a beat when it lands, a breath of their own.
  const wu = E('wingUp', wingUp, b.on ? 10 : 4)
  const wb = E('wingBack', wingBack, 5)
  const wf = E('wingFlap', wingFlap, 14)
  pose(r, 'wingL', 0, -wb, -(wu + wf))
  pose(r, 'wingR', 0, wb, wu + wf)
  // The tail: a wave down its length that follows the gait, swung out by a turn, lifted by the action.
  const swing = -st.turn * 0.12
  for (let k = 1; k <= 3; k++) {
    const lag = k * 0.65
    const wave = Math.sin(cyc * TAU * 2 - lag) * (0.12 + 0.06 * k) * amp + Math.sin(time * 1.3 - lag + v.phase) * 0.07 * k * (1 - amp)
    pose(r, 'tail' + k, E('tailX' + k, (tailX + tailLift) * (k === 1 ? 1 : 0.5), 6 - k), E('tailY' + k, wave + swing * k + tailY * (k === 1 ? 0.7 : 1), b.on && tailY ? 16 : 7 - k), 0)
  }
  // In the air its legs hang as the flight has them.
  if (flying) for (const leg of ['FL', 'FR', 'BL', 'BR']) {
    const front = leg[0] === 'F'
    const h = E('hip' + leg, front ? frontHip : hindHip, 16)
    const kn = E('knee' + leg, front ? frontKnee : hindKnee, 16)
    pose(r, 'leg' + leg, h, 0, 0)
    pose(r, 'shin' + leg, kn, 0, 0)
    pose(r, 'foot' + leg, -(h + kn) * 0.9, 0, 0)
  }

  v.rootZ = 0
  v.hopY = 0
  v.leapK = 0
  v.pitch = 0
  v.roll = 0
  v.trail = bite && b.hit > 0 && b.out < 0.25 ? 1 - b.out * 4 : 0
  v.trailOff = 0
  v.trailHeavy = true
  // The stomp lands: the whole body squashes into the ground.
  if (b.on && b.hit >= 1 && v.hopFrom < 1 && stomp) squash(v, 0.16)
  v.hopFrom = b.on ? Math.min(1, b.hit) : 0
}

// ─── A rider in the saddle (#74) ────────────────────────────────────────────

/**
 * The rider of a mount (the Goblin King on Tusker): seated astride, thighs
 * forward and out round the beast, a hand on the reins, the club arm drawn
 * back and thrown when the mount's action is a barrage (the King's bombs),
 * leaning into a charge, rocking with the gait. Gone once it has leapt off.
 */
export const poseRider = (v: RigView, u: Unit, time: number): void => {
  const r = v.rider
  if (!r) return
  const b = u.boss
  const off = !u.alive || !!b && (b.marks.includes('dismounted') || b.mode === 'exit' || b.mode === 'gone')
  r.root.visible = !off
  if (off) return
  const a = u.action
  const throwing = a && a.id === 'barrage' ? clamp01(a.t / Math.max(0.05, a.hitAt)) : 0
  const thrown = a && a.id === 'barrage' && a.t > a.hitAt ? clamp01((a.t - a.hitAt) / 0.25) : 0
  const charging = b?.mode === 'charge' ? 1 : a?.id === 'charge' ? 0.5 : 0
  const horn = a && a.id === 'enrage' ? clamp01(a.t / Math.max(0.05, a.hitAt)) : 0
  const rock = Math.sin(time * 9 + v.phase) * (u.anim === 'walk' || charging ? 0.06 : 0.015)
  pose(r, 'legL', -1.3, 0, 0.62)
  pose(r, 'legR', -1.3, 0, -0.62)
  pose(r, 'shinL', 1.25, 0, 0)
  pose(r, 'shinR', 1.25, 0, 0)
  pose(r, 'torso', 0.12 + rock + charging * 0.35 - horn * 0.3, 0, 0)
  pose(r, 'head', -0.1 - charging * 0.2 - horn * 0.4, 0, 0)
  // The reins.
  pose(r, 'armL', -0.9 - charging * 0.3, 0, 0.25)
  pose(r, 'foreL', -0.7, 0, 0)
  // The club: raised, drawn back to throw, and thrown; held high to blow the horn.
  pose(r, 'armR', -0.6 - throwing * 2 + thrown * 2.6 - horn * 1.8, 0, -0.25)
  pose(r, 'foreR', -0.5 - throwing * 0.6, 0, 0)
}

/** The dragon dies: a last lift of the head, then the chest and the haunches come down, the wings after them, the neck and the head last. */
const dragonDeath = (v: RigView, u: Unit, dt: number): void => {
  const r = v.rig, side = u.id % 2 ? 1 : -1
  let st = dragonStates.get(v)
  if (!st) { st = { last: 0, turn: 0, ch: {} }; dragonStates.set(v, st) }
  const k = clamp01(u.deadT / 0.85)
  dragonFall(v, k, side, dt)
  const cry = Math.sin(Math.PI * smooth(0, 0.5, k)), neck = smooth(0.35, 0.92, k), lie = smooth(0.45, 1, k)
  const E = (n: string, to: number, rate = 16): number => ease(st, n, to, rate, dt)
  pose(r, 'neck', E('neckX', -0.35 * cry + 0.95 * neck), E('neckY', side * 0.22 * neck), 0)
  pose(r, 'neck2', E('neck2X', -0.2 * cry + 0.5 * neck), E('neck2Y', side * 0.25 * neck), 0)
  pose(r, 'head', E('headX', -0.25 * cry - 1.05 * neck), E('headY', side * 0.2 * neck), E('headZ', side * 0.2 * neck))
  pose(r, 'jaw', E('jaw', 0.75 * cry + 0.14 * neck), 0, 0)
  const wu = E('wingUp', 0.5 * cry - 0.8 * lie, 9), wb = E('wingBack', 0.25 * lie, 6)
  pose(r, 'wingL', 0, -wb, -wu); pose(r, 'wingR', 0, wb, wu)
  for (let n = 1; n <= 3; n++) pose(r, 'tail' + n, E('tailX' + n, n === 1 ? -0.34 * lie : 0.16 * lie, 8), E('tailY' + n, side * 0.18 * n * lie, 5), 0)
}

/**
 * A mule (`buildMule`), in a cart's shafts or by itself: `ph` how far it has come (in its own strides), `go` whether it moves, at a
 * trot, `down` how far it has fallen on its side (0 to 1), its head's nod and turn (rad). (`quad.ts`.)
 */
const mulePose = (m: Rig, ph: number, go: number, down: number, nod: number, turnY: number, time: number, seed = 0): void => quadMule(m, ph, go, 1, down, nod, turnY, time, seed)

/** The mule by itself (the 3D lab's): it stands, trots, falls; the robbed caravan's grazes, and looks up. */
const muleAlone = (v: RigView, u: Unit, time: number, speed: number): void => {
  const graze = u.variant === 'raidersMule', down = u.anim === 'stun', go = u.anim === 'walk' ? 1 : 0
  v.muleDown = (v.muleDown ?? 0) + ((down ? 1 : 0) - (v.muleDown ?? 0)) * 0.08
  if (graze) grazing(v, v.rig, u.anim === 'cast', time)
  else {
    const g = speed > 3 ? 1 : 0
    quadMule(v.rig, time * speed / (muleStride(v.rig, g) * v.scale), go, g, v.muleDown, go ? 0 : Math.sin(time * 0.9 + v.phase) * 0.05, 0, time, v.phase)
  }
  v.rootZ = v.hopY = v.leapK = v.pitch = v.roll = v.trail = v.trailOff = 0
}

/** The robbed caravan's mule (#254) grazes, head down, chewing; the hero near, its head comes up and turns a little, ears and all. */
const grazing = (v: RigView, m: Rig, up: boolean, time: number): void => {
  v.mulePitch = (v.mulePitch ?? 0.62) + ((up ? -0.2 : 0.62) - (v.mulePitch ?? 0.62)) * 0.12
  mulePose(m, 0, 0, 0, v.mulePitch + (up ? Math.sin(time * 9) * 0.03 : Math.sin(time * 7 + v.phase) * 0.04), up ? Math.sin(time * 1.7) * 0.25 : 0, time)
}

/** The caravan (#85): the mule trots and nods, the wheels turn with the road. */
const cart = (v: RigView, u: Unit, time: number): void => {
  const r = v.rig
  if (u.kind === 'traderWagon') { wagon(v, u, time); return }
  const going = u.anim === 'walk'
  const turn = going ? time * 3.7 : 0
  // (As fast as the wheels roll: 0.42 m of radius.)
  if (v.mule) {
    if (u.kind === 'mule') grazing(v, v.mule, u.anim === 'cast', time)
    else quadMule(v.mule, turn * 0.42 / muleStride(v.mule, 0), going ? 1 : 0, 0, 0, going ? 0 : Math.sin(time * 0.9 + v.phase) * 0.05, 0, time, v.phase)
  }
  pose(r, 'wheelL', turn, 0, 0)
  pose(r, 'wheelR', turn, 0, 0)
  v.rootZ = 0
  v.hopY = 0
  v.leapK = 0
  v.pitch = 0
  v.roll = 0
  v.trail = 0
  v.trailOff = 0
}

/**
 * The chase's wagon (#260): its wheels turn and its mule trots by the distance it has come up the road (it runs north, so that is
 * its depth falling), so nothing slides; struck down (`stun`), the mule lies on its side, its head on the ground.
 */
const wagon = (v: RigView, u: Unit, time: number): void => {
  const r = v.rig
  const run = -u.z
  pose(r, 'wheelL', run / 0.42, 0, 0)
  pose(r, 'wheelR', run / 0.42, 0, 0)
  pose(r, 'wheelFL', run / 0.34, 0, 0)
  pose(r, 'wheelFR', run / 0.34, 0, 0)
  const down = u.anim === 'stun'
  v.muleDown = (v.muleDown ?? 0) + ((down ? 1 : 0) - (v.muleDown ?? 0)) * 0.08
  const going = u.anim === 'walk'
  const ph = v.mule ? run / muleStride(v.mule, 1) : 0
  if (v.mule) mulePose(v.mule, ph, going ? 1 : 0, v.muleDown, going ? 0 : Math.sin(time * 0.9 + v.phase) * 0.05, 0, time, v.phase)
  v.rootZ = 0
  v.hopY = going ? Math.abs(Math.sin(ph * TAU)) * 0.012 : 0
  v.leapK = 0
  v.pitch = 0
  v.roll = 0
  v.trail = 0
  v.trailOff = 0
}

/**
 * The mimic (#225). Asleep (`awake` false) it is a chest and does nothing at all. Awake its mouth hangs open and trembles; walking is
 * a hop (the body squashes and leaps, the lid clacks open and shut with each landing); a bite throws the lid wide, then SLAMS it; a
 * leap tucks the lid open for the whole flight. The tongue comes out with the lid and is gone when it shuts (`chest.ts`).
 */
const mimic = (v: RigView, u: Unit, time: number): void => {
  const r = v.rig
  const a = u.action
  const air = !!a && (a.id === 'leap' || a.id === 'jump')
  const hunting = v.go || air
  // Shut: a chest. A real one (the lab's) lifts its lid when it is opened, and that is all it does.
  if (!u.awake || u.kind === 'chest') {
    const k = a?.id === 'open' ? easeOut(clamp01(a.t / Math.max(0.05, a.hitAt))) * (1 - clamp01((a.t - a.end + 0.3) / 0.3)) : 0
    pose(r, 'lid', -1.75 * k, 0, 0)
    pose(r, 'tongue', 0, 0, 0)
    r.bones.tongue?.scale.setScalar(0.001)
    pose(r, 'body', 0, 0, 0)
    v.rootZ = v.hopY = v.leapK = v.pitch = v.roll = v.trail = v.trailOff = 0
    return
  }
  // The hop: a short cycle of crouch and spring.
  const hop = hunting ? Math.abs(Math.sin(time * 9 + v.phase)) : 0
  const lunge = a ? clamp01(a.t / Math.max(0.05, a.hitAt)) : 0
  const bite = a && !air ? (a.t < a.hitAt ? lunge : 1 - clamp01((a.t - a.hitAt) / 0.18)) : 0
  const leaping = air ? (a!.t < a!.hitAt ? lunge : 1) : 0
  // Jaws: clack on the hop, wide before a bite, held open in a leap, ajar and trembling when still; flung open as it bursts out.
  const burst = u.anim === 'spawn' ? Math.sin(clamp01(u.animT / 0.55) * Math.PI) * 1.5 : 0
  const clack = hunting ? Math.max(0, Math.sin(time * 20 + v.phase)) * 0.95 : 0
  const still = !hunting && !a ? 0.50 + Math.max(0, Math.sin(time * 31)) * 0.05 + Math.sin(time * 2.3) * 0.05 : 0
  const open = Math.min(1.9, Math.max(burst, clack + bite * 1.5 + leaping * 1.4 + still) + (u.flinch > 0 ? u.flinch * 0.5 : 0))
  // (On its back it holds its mouth shut: the lid lies on the ground behind it.)
  pose(r, 'lid', -open * (1 - v.down) - 0.12 * Math.abs(Math.sin(time * 9)) * v.down, 0, 0)
  const out = clamp01((open - TONGUE_OUT[0]) / (TONGUE_OUT[1] - TONGUE_OUT[0]))
  pose(r, 'tongue', -out * 0.04 - Math.max(0, Math.sin(time * 11)) * out * 0.10, Math.sin(time * 5.3) * out * 0.10, 0)
  r.bones.tongue?.scale.setScalar(Math.max(0.001, out * out * (3 - 2 * out)))
  pose(r, 'body', hunting ? -0.12 + hop * 0.2 : 0, Math.sin(time * 40 + v.phase) * 0.02 * (still > 0 ? 1 : 0), Math.sin(time * 9 + v.phase) * 0.05 * (hunting ? 1 : 0))
  v.rootZ = bite * 0.25 - lunge * (a && a.id === 'leap' ? 0.0 : 0)
  v.hopY = hunting ? hop * 0.28 : 0
  v.leapK = a && a.id === 'leap' && !a.done ? clamp01(a.t / Math.max(0.05, a.hitAt + 0.4)) : a && a.id === 'jump' && !a.done ? clamp01(a.t / Math.max(0.05, a.hitAt)) : 0
  v.pitch = 0
  v.roll = 0
  v.trail = 0
  v.trailOff = 0
}

/** The mimic dies: the lid is thrown off the body, spinning away, and the body slumps open. */
const mimicDeath = (v: RigView, u: Unit): void => {
  const r = v.rig
  const t = u.deadT
  const k = easeOut(clamp01(t / 0.5))
  // Off its hinge: up, back and away from the blow, turning over as it goes.
  nudge(r, 'lid', Math.sin(v.hitYaw - v.yaw) * 1.3 * k, 1.6 * Math.sin(clamp01(t / 0.9) * Math.PI) + 0.3 * k, -1.6 * k)
  pose(r, 'lid', -1.9 - 3.2 * k, 0.9 * k, 0.6 * k)
  pose(r, 'tongue', 0, 0, 0)
  r.bones.tongue?.scale.setScalar(1)
  pose(r, 'body', 0, 0, 0)
  v.hopY = 0
  v.leapK = 0
}

const turret = (v: RigView, u: Unit, time: number): void => {
  const r = v.rig
  const b = beatsOf(u, 0.03)
  const kick = b.on && b.hit >= 1 ? 1 - b.out : 0
  // It spools before it fires: a shiver that tightens.
  const spool = b.on ? Math.sin(time * 60) * 0.012 * b.coil * (1 - Math.min(1, b.hit)) : 0
  pose(r, 'head', -kick * 0.2 + spool, Math.sin(time * 1.2 + v.phase) * (u.targetId ? 0 : 0.5), spool)
  nudge(r, 'head', 0, 0, -kick * 0.07)
  v.rootZ = 0
  v.hopY = 0
  v.leapK = 0
  v.pitch = 0
  v.roll = 0
  v.trail = 0
  v.trailOff = 0
}

// ─── The frame ───────────────────────────────────────────────────────────────

/** The pickaxe into both hands, the weapon away, and back. */
const holdPick = (v: RigView, on: boolean): void => {
  const w = v.rig.bones.weapon
  const o = v.rig.bones.offhand
  if (!w || !w.parent) return
  if (on) {
    const g = new Group()
    g.position.copy(w.position)
    g.quaternion.copy(w.quaternion)
    g.add(pickaxeMesh())
    w.parent.add(g)
    v.pick = g
    w.scale.setScalar(0.001)
    o?.scale.setScalar(0.001)
  } else {
    v.pick?.removeFromParent()
    v.pick = null
    w.scale.setScalar(1)
    o?.scale.setScalar(1)
  }
}

/** Half a mimic's depth, from its middle to its hind edge (rig units). */
const MIMIC_HALF = 0.315

/** Those that fall and die with their own joints: no tilting of the whole body. */
const JOINTED: ReadonlySet<string> = new Set(['beast', 'spider', 'wyvern', 'humanoid', 'naga', 'dragon'])

/** Slower than this (m/s) the legs stand; faster than `SHOVE_MAX` it is no shove by the crowd but a leap, a blink or a ride. */
const SHOVE_MIN = 0.45
const SHOVE_MAX = 4

/**
 * What the legs go by, so that nobody glides (#298). The sim measures a body's speed over its step, but a scene that puts a figure
 * where it belongs (`u.x = u.px = …`, the gunslinger's run, the dance round the fire, whoever moves between two steps) leaves none:
 * the feet stood still under a figure that ran. So one who walks and has no speed is given the one he is seen to cover. And one who
 * stands or strikes and is shoved along by the crowd steps with it; a blow's knockback, a leap or a seat on a cart is no walk.
 */
const travel = (v: RigView, u: Unit, x: number, z: number, dt: number): void => {
  const sp = Math.hypot(u.vx, u.vz)
  if (dt > 1e-4) {
    let mx = (x - v.goX) / dt, mz = (z - v.goZ) / dt
    // Put elsewhere, or out of the picture until now: no way he went.
    if (!(Math.hypot(mx, mz) < 22)) mx = mz = 0
    const k = 1 - Math.exp(-dt * 14)
    v.wentX += (mx - v.wentX) * k
    v.wentZ += (mz - v.wentZ) * k
    v.goX = x
    v.goZ = z
  }
  const walks = u.anim === 'walk'
  const seen = walks && sp < 0.3
  v.vx = seen ? v.wentX : u.vx
  v.vz = seen ? v.wentZ : u.vz
  const shoved = u.alive && sp > SHOVE_MIN && sp < SHOVE_MAX && !u.stunt && !u.carried && Math.abs(u.kx) + Math.abs(u.kz) < 0.3 &&
    (u.action ? u.action.id === 'attack' && !u.walkAtk : u.anim === 'idle') && !u.statuses.some(s => OFF_FEET.has(s.id))
  v.pushT = Math.min(0.2, Math.max(0, v.pushT + (shoved ? dt : -dt * 2)))
  const pushed = v.pushT > 0.08
  v.go = walks || (pushed && !u.action)
  v.pushK += ((pushed && u.action ? 1 : 0) - v.pushK) * Math.min(1, dt * 12)
}

/** Not on his own feet: nothing steps. */
const OFF_FEET: ReadonlySet<string> = new Set(['knockup', 'knockdown', 'frozen', 'stasis', 'petrify', 'stun'])

/**
 * Pose a rig for this frame. `x`, `z` are the interpolated position; `dt` is
 * the frame's EFFECT time (slowed, never stopped, by a hit-stop).
 */
export const animate = (v: RigView, u: Unit, x: number, z: number, time: number, dt: number): void => {
  const rig = v.rig
  const root = rig.root
  travel(v, u, x, z, dt)
  const speed = Math.hypot(v.vx, v.vz)
  if (u.alive && v.l2 > 0) {
    // A body on two legs: its stride follows from its speed, so that no foot slides (`gait.ts`).
    const was = v.gaitV
    if (speed > 0.05) v.gaitV = was < 0.05 || v.walkK < 0.05 ? speed : was + (speed - was) * Math.min(1, dt * 10)
    const want = clamp((speed - v.lastSpeed) * 0.5, -0.6, 1)
    v.lastSpeed += (speed - v.lastSpeed) * Math.min(1, dt * 5)
    v.push += (want - v.push) * Math.min(1, dt * 12)
    // Setting off: from the nearer foot's middle of the stride, with the other one on its way.
    if (v.walkK < 0.02 && speed > 0.3 && was !== v.gaitV) v.phase = (Math.round(v.phase / Math.PI - 0.1) + 0.1) * Math.PI
    const back = v.vx * Math.sin(v.yaw) + v.vz * Math.cos(v.yaw) < -0.3 * speed ? -1 : 1
    v.phase += back * strideTurn(v, speed * dt, pace(v, v.gaitV))
  } else if (u.alive) v.phase += speed * dt * (v.family === 'beast' ? 3.4 : 4.2) / Math.max(0.6, v.scale)

  // Frozen in place: no pose update at all (the last pose holds, tinted).
  const stasis = hasStatus(u, 'stasis')
  const stone = hasStatus(u, 'petrify')
  const ice = hasStatus(u, 'frozen')
  const held = stasis || stone || ice

  // A new ability squashes the body before it springs into the move.
  if (u.action !== v.squashAction) {
    v.squashAction = u.action
    if (u.action && u.action.id !== 'attack' && u.action.id !== 'open' && u.action.id !== 'mine') squash(v, 0.16)
  }
  // The pickaxe (#99): the weapon and the off hand's piece are put away (their
  // bones folded to nothing) and the pick is in both hands while he mines.
  const mining = u.action?.id === 'mine'
  if (mining !== !!v.pick) holdPick(v, mining)
  if (v.squashT >= 0) {
    v.squashT += dt
    if (v.squashT > 0.6) v.squashT = -1
  }

  // What the body is going through, eased so nothing snaps.
  const k = Math.min(1, dt * 12)
  const stunned = u.alive && (u.anim === 'stun' || hasStatus(u, 'stun') || hasStatus(u, 'confuse'))
  v.dazed += ((stunned && !held ? 1 : 0) - v.dazed) * k
  v.scared += ((u.alive && hasStatus(u, 'fear') && !held ? 1 : 0) - v.scared) * k
  const up = findStatus(u, 'knockup')
  v.air += ((up ? 1 : 0) - v.air) * Math.min(1, dt * 16)
  const flat = hasStatus(u, 'knockdown')
  v.down += ((flat ? 1 : 0) - v.down) * Math.min(1, dt * (flat ? 14 : 6))

  // Heading, and how fast along it he is going (capes and hair trail by it).
  const yaw0 = v.yaw
  if (u.rank === 'boss' && u.alive && !held) v.yaw = bossTurn(v.yaw, u.facing, dt, u.action && !u.action.done ? u.action.t : 0, u.action && !u.action.done ? u.action.hitAt : 0)
  else v.yaw = turn(v.yaw, u.facing, held ? 0 : Math.min(1, dt * 16))
  let dy = v.yaw - yaw0
  if (dy > Math.PI) dy -= TAU
  else if (dy < -Math.PI) dy += TAU
  v.yawRate = dt > 1e-4 ? clamp(dy / dt, -12, 12) : 0
  v.fwd = v.vx * Math.sin(v.yaw) + v.vz * Math.cos(v.yaw)

  // (Its anim state may be taken over at once by a fight: it still stands up first.)
  v.crouch = u.anim === 'spawn' ? 1 - smooth(0.12, 0.6, u.animT) : Math.max(0, v.crouch - dt * 3)
  if (!held && u.alive) {
    switch (v.family) {
      case 'beast':
        quad(v, u, time, speed, dt)
        break
      case 'wyvern':
        flyer(v, u, time, speed, dt)
        break
      case 'dragon':
        dragon(v, u, time, speed)
        break
      case 'spider':
        spider(v, u, time, speed, dt)
        break
      case 'turret':
        turret(v, u, time)
        break
      case 'cart':
        cart(v, u, time)
        break
      case 'pet':
        v.pet!.move.speed = u.anim === 'walk' ? speed : 0
        v.pet!.move.yawRate = v.yawRate
        posePet(v.rig, v.pet!.kind, v.pet!.move, time, u.id * 1.7)
        break
      case 'mule':
        muleAlone(v, u, time, speed)
        break
      case 'mimic':
        mimic(v, u, time)
        break
      default:
        humanoid(v, u, time, dt, speed)
    }
    if (v.rider) poseRider(v, u, time)
    if (v.man) {
      // A centaur: the horse has the gait, the man over it stands and shoots.
      v.man.yawRate = v.yawRate
      v.man.fwd = v.fwd
      humanoid(v.man, u, time, dt, 0)
    }
  } else if (!u.alive && !held) {
    v.trail = v.trailOff = 0
    if (v.rider) v.rider.root.visible = false
    v.hopY = 0
    v.leapK = 0
    if (v.family === 'humanoid' || v.family === 'naga') limp(v, u, dt)
    if (v.man) sag(v.man, u)
    if (v.family === 'mimic') mimicDeath(v, u)
    if (v.family === 'beast') quadDeath(v, u, dt)
    if (v.family === 'spider') spiderDeath(v, u, dt)
    if (v.family === 'wyvern') flyerDeath(v, u, dt)
    if (v.family === 'dragon') dragonDeath(v, u, dt)
    if (v.family === 'beast' || v.family === 'dragon') {
      v.rootY = Math.max(0, -lowest(v.rig, 0, TRUNK) - 0.05)
      limbsUp(v.rig, smooth(0.15, 0.6, u.deadT), v.rootY)
    }
  } else {
    v.trail = v.trailOff = 0
  }

  // ── Placement ──
  let px = x
  let pz = z
  let y = v.float > 0 ? v.float + (v.family === 'wyvern' ? 0 : Math.sin(time * 2.4 + v.phase) * 0.07) : 0
  // Whatever hovers comes down when it falls.
  if (y > 0 && v.fallK > 0) y *= 1 - smooth(0.25, 0.85, v.fallK) * (1 - v.riseK)
  if (up) y += Math.sin(clamp01(1 - up.t / up.dur) * Math.PI) * 1.3
  y += (v.hopY + v.rootY) * v.scale
  // A boss in the air (#74): its script's height, in metres.
  if (u.boss && u.boss.alt !== 0) y += u.boss.alt
  if (u.stunt) y += u.stunt.lift
  // A leap is drawn travelling: the sim moves the body at the landing.
  const a = u.action
  if (v.leapK > 0 && a && (a.id === 'leap' || a.id === 'jump' || a.id === 'lunge') && !a.done) {
    // (A broodling's jump ends at its prey's side, not in it.)
    const far = Math.hypot(a.x - u.x, a.z - u.z), k = a.id === 'lunge' ? v.leapK * Math.max(0, 1 - 0.8 / Math.max(0.8, far)) : v.leapK
    px += (a.x - u.x) * k
    pz += (a.z - u.z) * k
  }
  const sy0 = Math.sin(v.yaw)
  const cy0 = Math.cos(v.yaw)
  px += sy0 * v.rootZ * v.scale
  pz += cy0 * v.rootZ * v.scale
  let tilt = v.pitch
  let roll = v.roll
  // A mine cart's lean rolls the rider with it.
  if (u.stunt?.lean) roll += u.stunt.lean
  if (u.stunt?.pitch) tilt += u.stunt.pitch
  // Those that fall with their own joints (`quad.ts`): no tilting of the whole body.
  const jointed = JOINTED.has(v.family)
  if (v.air > 0.01 && (!jointed || v.family === 'humanoid' || v.family === 'naga')) tilt -= 0.5 * v.air
  if (v.down > 0.001 && v.family === 'mimic') {
    // Over its hind edge onto its back (that edge stays on the ground), and up onto its feet again.
    const back = 1.53 * inOut(clamp01(v.down)), half = MIMIC_HALF * v.scale
    tilt -= back
    y += half * Math.sin(back)
    px -= sy0 * half * (1 - Math.cos(back))
    pz -= cy0 * half * (1 - Math.cos(back))
  } else if (v.down > 0.001 && !jointed) {
    // Thrown onto its back, a small bounce, and up again.
    tilt = lerp(tilt, -1.38, easeOut(v.down))
    y += Math.sin(clamp01(v.down) * Math.PI) * 0.12 * (flat ? 1 : 0)
  }
  // A caravan guard (#255): face down, sitting a little back, or fallen back (the fall gathers speed, and a small bounce).
  const wd = u.wounded
  if (wd) {
    if (wd.pose === 'prone') { tilt += PRONE_TILT; y += LIE_Y }
    else if (wd.pose === 'sit') tilt += SIT_TILT
    else {
      const f = fallK(wd.t)
      tilt += lerp(SIT_TILT, -BACK_TILT, f) + Math.sin(clamp01((wd.t - DYING_FALL_S * 0.8) / 0.25) * Math.PI) * 0.06
      y += LIE_Y * f
    }
  }

  // ── Squash and stretch ──
  // A wagon or a cart does not breathe (#261: a parked wagon swelled and shrank like a chest).
  // (Nor does a chest, or a mimic that plays one.)
  const idle = u.alive && u.anim === 'idle' && !u.action && !held && v.family !== 'cart' && v.family !== 'mule' && v.family !== 'pet' && !(v.family === 'mimic' && (!u.awake || u.kind === 'chest')) && (!wd || wd.pose === 'sit') ? 1 : 0
  const b = breath(time + v.phase) * idle
  let sy = (1 + 0.05 * b) * squashCurve(v.squashT, v.squashDepth)
  let sxz = (1 - 0.03 * b) * (1 + (1 - squashCurve(v.squashT, v.squashDepth)) * 0.5)
  let opacity = v.ghost ? 0.62 : 1
  // A boss gathers itself for the blow (#283).
  const gather = !held && u.alive ? windOf(u) : null
  if (gather) { sy *= 1 + gather.swell * 0.8; sxz *= 1 + gather.swell }

  // (The mimic does not grow out of nothing: it stood there all along.)
  if (u.anim === 'spawn' && v.family !== 'mimic') {
    // Out of the burst it comes in, at its own size before it is up: no bounce, a body is no balloon.
    const e = 0.2 + 0.8 * easeOut(clamp01(u.animT / 0.2))
    sy *= e
    sxz *= e
  }
  if (!u.alive) {
    // Thrown back by the blow that did it, a bounce, then into the ground.
    const fall = easeOut(clamp01(u.deadT / 0.34))
    const back = Math.cos(v.hitYaw - v.yaw) <= 0.2 ? -1 : 1
    if (!jointed && v.family !== 'mimic') {
      tilt = back * 1.5 * fall + Math.sin(clamp01((u.deadT - 0.34) / 0.25) * Math.PI) * 0.1 * back
      y += Math.sin(clamp01(u.deadT / 0.34) * Math.PI) * 0.32
    }
    const slide = easeOut(clamp01(u.deadT / 0.5)) * 0.5
    px += Math.sin(v.hitYaw) * slide * (v.hitYaw === 0 ? 0 : 1)
    pz += Math.cos(v.hitYaw) * slide * (v.hitYaw === 0 ? 0 : 1)
    const fade = clamp01((u.deadT - 1.1) / 0.9)
    opacity *= 1 - fade
    y -= fade * 0.25
    if (u.deadT > 2.1) v.gone = true
    if (u.rank === 'turret' || u.rank === 'minion') {
      // Summons do not die, they are dismissed: a quick shrink.
      const e = 1 - clamp01(u.deadT / 0.3)
      sy *= e
      sxz *= e
      tilt = 0
      if (u.deadT > 0.3) v.gone = true
    }
  }
  if (hasStatus(u, 'stealth')) opacity *= u.team === 0 ? 0.35 : 0.2

  // On the ground's height where the body stands (`gfx/ground.ts`).
  root.position.set(px, y + groundAt(px, pz), pz)
  // The sword in the guard on his back (`wounds.ts`): standing, tipping over, lying.
  if (wd && rig.bones.hips?.userData.sword) tipSword(rig, wd.stir)
  // A staged forward flip (#188): the whole body over its head, once.
  if (u.stunt && u.stunt.flip > 0) tilt += u.stunt.flip * Math.PI * 2
  root.rotation.set(tilt, v.yaw + v.spin, roll, 'YXZ')
  root.scale.set(v.scale * sxz, v.scale * sy, v.scale * sxz)
  v.x = px
  v.z = pz

  // ── Surface ──
  const dying = u.alive ? 0 : Math.max(0, 0.8 - u.deadT * 4)
  // Half strength and short (#fix-3): at full strength a boss under quick blows was one flat gold shape, his next wind-up unseen.
  const struck = Math.max(u.flinch * 0.42, v.flash * 0.55), burn = gather ? gather.glow : 0
  const flash = u.alive ? Math.max(struck, burn) : dying
  const flashHex = gather && burn > struck ? gather.hex : v.flash * 0.55 > u.flinch * 0.42 ? v.flashHex : '#ffffff'
  setCelFlash(rig.material, flash, flashHex)
  if (v.flash > 0) v.flash = Math.max(0, v.flash - dt * 11)
  const tint = stone ? '#a39d92' : ice ? '#a8dcff' : stasis ? '#9fb4ff' : hasStatus(u, 'poison') ? '#c8f0a8' : hasStatus(u, 'enrage') ? '#ffc8b8' : u.infernal ? INFERNAL_TINT : '#ffffff'
  setCelTint(rig.material, tint)
  setCelOpacity(rig.material, opacity)
  // (A centaur's man and a cart's mule are struck with the rest.)
  for (const on of [v.man?.rig, v.mule]) {
    if (!on) continue
    setCelFlash(on.material, flash, flashHex)
    setCelTint(on.material, tint)
    setCelOpacity(on.material, opacity)
    if (on.outline) on.outline.visible = opacity > 0.6
  }
  // The shared outline cannot fade per rig: it simply leaves with the body.
  if (rig.outline) rig.outline.visible = opacity > 0.6
  // Right down under the floor (the Bore Mole's dive): nothing of it shows through the ground.
  const deep = (u.boss && u.boss.alt < -3) || (u.stunt && u.stunt.lift < -2.5)
  rig.root.visible = !v.gone && !deep
  // Last, on the pose as it is drawn: a cape hangs, blows and lies on whoever wears it (#302). Frozen, it holds still with him.
  if (!held && rig.root.visible && (rig.cape || v.man?.rig.cape)) drape(v, u, x, z, time, dt)
}

/** Blades, hafts and staffs reach a cape; a bow, a flask or a bare hand does not. */
const LONG_ARMS: ReadonlySet<string> = new Set(['sword', 'greatsword', 'axe', 'hammer', 'club', 'staff', 'scythe', 'dagger'])
/** The horse under a centaur's man, along its back: from the rump to the withers, how high its middle is and how thick it is (`creatures.ts`). */
const HORSE = [-0.32, 0.08, 0.135, 0.2] as const
const air: { -readonly [K in keyof CapeAir]: CapeAir[K] } = { x: 0, z: 0, ground: 0, vx: 0, vz: 0, time: 0, dt: 0, weapon: null, sling: null }
const arm: [number, number] = [0, 0]
const sling: [number, number, number, number, number, number] = [0, 0, 0, 0, 0, 0]

const drape = (v: RigView, u: Unit, x: number, z: number, time: number, dt: number): void => {
  const w = v.man ?? v
  // His speed: what the sim says, or what he really covered when something else moves him (a dash, a shove).
  let vx = u.vx, vz = u.vz
  if (dt > 1e-4) {
    const mx = (x - v.capeX) / dt, mz = (z - v.capeZ) / dt, m = Math.hypot(mx, mz)
    if (m > Math.hypot(vx, vz) + 1.5 && m < 22) { vx = mx; vz = mz }
  }
  v.capeX = x
  v.capeZ = z
  if (!u.alive) vx = vz = 0
  air.x = x; air.z = z; air.ground = groundAt(v.x, v.z); air.vx = vx; air.vz = vz; air.time = time; air.dt = dt
  arm[0] = w.held === 'staff' ? -STAFF_FOOT : 0.05
  arm[1] = WEAPON_REACH[w.held]
  const long = LONG_ARMS.has(w.held)
  air.weapon = long && w.stow <= 0 ? arm : null
  // Slung on the back for two-handed work: it lies over the cape.
  air.sling = long && w.stow > 0.6 ? sling : null
  if (air.sling) {
    const side = Math.sign(w.rig.rest.armR?.p.x ?? 1) || 1
    for (let i = 0; i < 2; i++) { sling[i * 3] = (BACK_AT.x + BACK_WAY.x * arm[i]!) * side; sling[i * 3 + 1] = BACK_AT.y + BACK_WAY.y * arm[i]!; sling[i * 3 + 2] = backZ(w) + BACK_WAY.z * arm[i]! }
  }
  air.mount = v.man ? { rig: v.rig, body: HORSE } : undefined
  stepCape(w.rig, air)
}

/** A blow from the front puts it on its back, one from behind on its face. */
const fallsBack = (v: RigView): boolean => v.hitYaw === 0 || Math.cos(v.hitYaw - v.yaw) <= 0.2

/**
 * A naga's tail: a wave that runs from the hips to its end, flat along the ground, wide and quick when it goes somewhere. For a blow it
 * draws its coils together (`wind`) and drives out of them (`drive`). `tipped`: how far the hips lean, which the tail does not
 * follow; `limp`: 1 when it lies dead.
 */
const slither = (v: RigView, tipped: number, wind: number, drive: number, limp: number): void => {
  const r = v.rig, c = v.coil
  const wide = lerp(0.3, 0.62, v.walkK) * (1 - 0.6 * drive) * (1 - limp) + 0.5 * wind
  const lag = 1.15
  pose(r, 'tail1', -tipped, Math.sin(c) * wide * 0.8 + 0.25 * wind + 0.3 * limp, 0)
  pose(r, 'tail2', 0.06 * wind, Math.sin(c - lag) * wide * 1.35 + 0.55 * wind - 0.7 * limp, 0)
  pose(r, 'tail3', -0.12 * wind, Math.sin(c - lag * 2) * wide * 1.6 + 0.6 * wind + 0.9 * limp, 0)
}

/** A body with nobody in it: it falls as the blow sent it (`tumble.ts`) and lies still. */
const limp = (v: RigView, u: Unit, dt: number): void => {
  O.set(v.pose)
  if (u.deadT <= dt * 1.5 || v.fallK <= 0) {
    if (v.fallK <= 0) { v.fallBack = fallsBack(v) && !(v.hitYaw !== 0 && u.id % 4 === 0); v.fallSide = u.id % 2 ? 1 : -1 }
    // (Killed while he lay there: he stays down.)
    v.fallFrom = v.riseK > 0.4 ? 0 : v.fallK
    v.riseK = 0
  }
  // A naga has its own tail behind it: it goes forward, over nothing.
  if (v.family === 'naga') v.fallBack = false
  v.fallK = Math.max(0.001, v.fallFrom + (1 - v.fallFrom) * clamp01(u.deadT / fallSeconds(v.scale)))
  const lies = tumble(v, O, v.fallK, 0, v.fallBack, v.fallSide)
  const shut = smooth(0.25, 0.5, u.deadT)
  O[lid] = Math.max(O[lid]!, shut)
  apply(v, v.rig, O)
  const rise = settleDown(v, lies)
  if (v.family === 'naga') slither(v, O[hipRx]!, 0, 0, smooth(0.1, 0.5, u.deadT))
  // What trails him lies down with him.
  for (const [b, x] of [['cape', 0.05], ['cape2', 0]] as const) pose(v.rig, b, lerp(0.15, x, shut), 0, 0)
  v.rootZ = v.rootY = v.pitch = v.roll = v.spin = 0
  v.rootY = rise
}

/** A centaur's man goes down with his horse: he sags out of the waist, his arms and his bow falling to the side he falls to. */
const sag = (v: RigView, u: Unit): void => {
  const k = smooth(0.05, 0.5, u.deadT)
  O.set(v.pose)
  for (const [c, to] of [[torRx, 0.35], [torRy, 0], [hipRy, 0], [headRx, 0.35], [headRy, 0], [aLx, -0.5], [aRx, -0.45], [aLz, 0.12], [aRz, 0.12], [aLy, 0], [aRy, 0], [eL, 0.5], [eR, 0.45], [rootZ, 0], [pitch, 0], [spin, 0]] as const) O[c] = lerp(O[c]!, to, k)
  O[lid] = Math.max(O[lid]!, k); O[mouth] = 0.4
  apply(v, v.rig, O)
  v.rootZ = v.rootY = v.pitch = v.roll = v.spin = 0
}

// ─── A bow's draw, its string and its arrow (#261) ───────────────────────────

/** The actions a bow's draw is the clip of: the basic shot, an archer's volley and shot. */
const SHOTS = new Set(['attack', 'shot', 'volley'])
/** A full draw: the string this far behind the grip (m, the rig's own scale), at the anchor under the chin. */
const FULL_DRAW = 0.42
/** The anchor the string hand draws to: from the neck, a little out in front, to the chest's side (side-on, the chest faces left). */
const ANCHOR_UP = 0.0
const ANCHOR_FWD = 0.06
const ANCHOR_SIDE = 0.05
/** The grip's distance out in front of the anchor while the arrow is nocked (the bow arm bent); a full draw pushes it to FULL_DRAW. */
const GRIP_NOCK = 0.2
/** The arrow is put on the string low before the chest, the bow lying over; it comes up as the string is drawn. */
const NOCK_LOW = 0.17
const NOCK_AIM_DOWN = 0.5
const NOCK_CANT = 0.85
/** The arrow in the drawing hand: where the fist holds it, which way it points (the hand's own frame), how far up its shaft. */
const FIST: [number, number, number] = [0, -0.05, 0.015]
export const ARROW_DIR: [number, number, number] = [-0.12, -0.75, 0.65]
const ARROW_HOLD = 0.17
/** For the next arrow: the hand at the quiver's mouth behind the shoulder, then out past the shoulder with it (the body's frame). */
const QUIVER: [number, number, number] = [-0.17, 0.9, -0.17]
const QUIVER_OUT: [number, number, number] = [-0.36, 0.93, 0]
/** The arrow's line below level (the bow is aimed down at men on the ground), and the bow's cant off upright. */
const AIM_DOWN = 0.12
const CANT = 0.35
/** Side-on: the hips and the chest turned (the bow shoulder toward the mark); the head turns back onto it. */
const STANCE_HIP = -0.35
const STANCE_CHEST = -0.75
/** How much of the draw holds the body and the arms: in on the reach for the nock, held to the loose, out over the follow-through. */
const drawWeight = (s: number): number => (s < 0 ? 0 : s < 1 ? inOut(clamp01((s - 0.1) / 0.2)) : 1 - inOut(clamp01((s - 1) / 0.3)))
const X_AXIS = new Vector3(1, 0, 0)
const UP = new Vector3(0, 1, 0)
const DOWN = new Vector3(0, -1, 0)
const FWD = new Vector3(0, 0, 1)
const _s0 = new Vector3()
const _e0 = new Vector3()
const _h0 = new Vector3()
const _t0 = new Vector3()
const _hl = new Vector3()
const _a = new Vector3()
const _b = new Vector3()
const _A = new Vector3()
const _B = new Vector3()
const _C = new Vector3()
const _x0 = new Vector3()
const _y0 = new Vector3()
const _z0 = new Vector3()
const _aim = new Vector3()
const _side = new Vector3()
const _anchor = new Vector3()
const _grip = new Vector3()
const _pole = new Vector3()
const _nockW = new Vector3()
const _hand = new Vector3()
const _dir = new Vector3()
const _m1 = new Matrix4()
const _m2 = new Matrix4()
const _ql = new Quaternion()
const _qw = new Quaternion()
const _qp = new Quaternion()
const _q = new Quaternion()
const _held = new Vector3()
const _t1 = new Vector3()
const _goal = new Vector3()

/**
 * Two-bone IK: the upper and lower arm turned so the wrist is at `target` (world), the elbow out toward `pole` (a world direction),
 * blended over the clip's own pose by `w`. The elbow folds about its own X (`apply`), so the arm's plane is its YZ plane.
 * With `inv` (the inverse of a frame's world matrix) target and pole are in that frame.
 */
export const reach = (r: Rig, up: string, lo: string, end: string, target: Vector3, pole: Vector3, w: number, inv?: Matrix4): void => {
  const U = r.bones[up]
  const L = r.bones[lo]
  const E = r.bones[end]
  const rest = r.rest[lo]
  if (!U || !L || !E || !rest || !U.parent) return
  U.getWorldPosition(_s0)
  L.getWorldPosition(_e0)
  E.getWorldPosition(_h0)
  if (inv) { _s0.applyMatrix4(inv); _e0.applyMatrix4(inv); _h0.applyMatrix4(inv) }
  const l1 = _s0.distanceTo(_e0)
  const l2 = _e0.distanceTo(_h0)
  _t0.copy(target).sub(_s0)
  const d = clamp(_t0.length(), Math.abs(l1 - l2) + 1e-4, (l1 + l2) * 0.998)
  const flex = Math.PI - Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1))
  _ql.setFromAxisAngle(X_AXIS, -flex).premultiply(rest.q)
  // The wrist in the upper arm's own space; the frame of its reach (toward the wrist, toward the elbow, the plane's normal).
  _hl.copy(E.position).applyQuaternion(_ql).add(L.position)
  _a.copy(_hl).normalize()
  _b.crossVectors(X_AXIS, _a)
  _A.copy(_t0).normalize()
  _B.copy(pole).addScaledVector(_A, -pole.dot(_A))
  if (_B.lengthSq() < 1e-8) return
  _B.normalize()
  _C.crossVectors(_A, _B)
  _m1.makeBasis(_A, _B, _C).multiply(_m2.makeBasis(_a, _b, X_AXIS).transpose())
  if (inv) _qp.setFromRotationMatrix(_m2.extractRotation(_rel.multiplyMatrices(inv, U.parent.matrixWorld)))
  else U.parent.getWorldQuaternion(_qp)
  _qw.setFromRotationMatrix(_m1).premultiply(_qp.invert())
  U.quaternion.slerp(_qw, w)
  L.quaternion.slerp(_ql, w)
  U.updateMatrixWorld(true)
}

/** The bow turned onto the arrow's line: its belly down the aim, its limbs up, canted a little off upright. */
const aimBow = (wb: Bone, aim: Vector3, w: number, cant = CANT): void => {
  if (!wb.parent) return
  _y0.copy(UP).addScaledVector(aim, -aim.y).normalize().applyAxisAngle(aim, cant)
  _x0.crossVectors(_y0, aim)
  _qw.setFromRotationMatrix(_m1.makeBasis(_x0, _y0, aim)).premultiply(wb.parent.getWorldQuaternion(_qp).invert())
  wb.quaternion.slerp(_qw, w)
  wb.updateMatrixWorld(true)
}

/** One half of the string, from its tip to the nock point: turned onto it and stretched to reach it. */
const halfString = (b: Bone, tipY: number, rest: Vector3, nx: number, ny: number, nz: number): void => {
  _dir.set(nx, ny - tipY, nz - BOW_BRACE)
  const len = Math.max(1e-4, _dir.length())
  b.quaternion.copy(_q.setFromUnitVectors(rest, _dir.divideScalar(len)))
  b.scale.set(1, len / BOW_TIP, 1)
}

/** How far the resting string keeps from the middle of the lower arm (m, the rig's scale): the drawn glove's cuff, the sculpted one's. */
const STRING_ARM = { drawn: 0.08, sculpted: 0.07 } as const
const _lie = new Vector3()
/**
 * Where the string lies while nobody draws it (into `_lie`, the bow's own space): against the INSIDE of the bow arm, as it does when a
 * bow is carried (owner, 2026-12-24: it ran through the arm). The bow's rest is turned a little so it nearly passes the arm by itself;
 * what is left, and all of it while the bow is held out straight on from the arm, the arm pushes the string aside.
 */
const lieString = (r: Rig, wb: Bone): void => {
  _lie.set(0, 0, BOW_BRACE)
  const { handR, foreR, armR } = r.bones
  if (!handR || !foreR || !armR) return
  const far = r.bones.gripR ? STRING_ARM.sculpted : STRING_ARM.drawn
  wb.worldToLocal(handR.getWorldPosition(_a))
  wb.worldToLocal(foreR.getWorldPosition(_b))
  // Where the arm crosses the string's depth: on the lower arm, or past the elbow on the upper one.
  if (_b.z > BOW_BRACE) { _a.copy(_b); wb.worldToLocal(armR.getWorldPosition(_b)) }
  const t = clamp01((BOW_BRACE - _a.z) / Math.min(-1e-4, _b.z - _a.z))
  _a.lerp(_b, t)
  // Its own +X is the outside in every pose (a bow is canted less than a quarter turn). Above or below the string there is no arm.
  const near = 1 - smooth(BOW_TIP * 0.7, BOW_TIP, Math.abs(_a.y))
  _lie.x = Math.min(0, _a.x - far) * near
  _lie.y = _a.y * near
}

/** The drawing hand brought so that its FIST, not its wrist, is at `goal` (world, or in the frame `inv` is the inverse of). */
const fistTo = (r: Rig, hl: Bone, goal: Vector3, pole: Vector3, w: number, inv?: Matrix4): void => {
  const arm = r.bones.armL
  const fore = r.bones.foreL
  if (!arm || !fore) return
  _armQ.copy(arm.quaternion)
  _foreQ.copy(fore.quaternion)
  _aimAt.copy(goal)
  for (let i = 0; i < 3; i++) {
    reach(r, 'armL', 'foreL', 'handL', _aimAt, pole, 1, inv)
    _at.set(...FIST).applyMatrix4(hl.matrixWorld)
    if (inv) _at.applyMatrix4(inv)
    _aimAt.add(goal).sub(_at)
  }
  arm.quaternion.copy(_armQ.slerp(arm.quaternion, w))
  fore.quaternion.copy(_foreQ.slerp(fore.quaternion, w))
  arm.updateMatrixWorld(true)
}

/**
 * An archer's shot, from where its clip is (0..1 the draw, 1..2 the follow-through, −1 none), as archers do it (owner, 2026-12-24):
 * at rest the bow hangs in the left hand, its aim along the forearm, and the arrow is in the right. Then: the arrow is brought to
 * the string low before the chest (nocked at 0.3), the bow comes up as the string is drawn to the anchor by the chin (full at
 * 0.82, held to the loose), the string snaps back and shivers (1), and the right hand goes over the shoulder to the quiver for the
 * next arrow. The clip has the body (the turn, the stance, the head on the mark); the arms are solved.
 */
const drawBow = (v: RigView, s: number): void => {
  const r = v.rig
  const bn = r.bones
  const wb = bn.weapon
  const hl = bn.handL
  const su = bn.strU
  const sl = bn.strL
  const nk = bn.nock
  const neck = bn.neck
  const space = bn.root?.parent
  if (!wb || !hl || !su || !sl || !nk || !neck || !space) return
  const w = drawWeight(s)
  const k = s < 0 || s >= 1 ? 0 : inOut(clamp01((s - 0.4) / 0.42))
  /** 0: the arrow in the hand, 1: on the string (after the loose too, unseen: the wagon chase's arrow flies off from there). */
  const on = s < 0 || s >= 1.5 ? 0 : inOut(clamp01((s - 0.12) / 0.18))
  let nx = 0
  let ny = 0
  let nz = BOW_BRACE
  let held = false
  r.root.updateMatrixWorld(true)
  if (w <= 0.001) lieString(r, wb)
  else {
    // The body's frame in the world (a frame old, the same for every bone of it, so nothing is out of step).
    r.root.matrixWorld.extractBasis(_x0, _y0, _z0)
    const sc = _x0.length()
    const up = s >= 1 ? 1 : inOut(clamp01((s - 0.34) / 0.3))
    _side.copy(_x0).setY(0).normalize()
    _aim.copy(_z0).setY(0).normalize()
    neck.getWorldPosition(_anchor)
    _anchor.addScaledVector(UP, (ANCHOR_UP - NOCK_LOW * (1 - up)) * sc).addScaledVector(_side, -ANCHOR_SIDE * sc)
    _aim.setY(-lerp(NOCK_AIM_DOWN, AIM_DOWN, up)).normalize()
    _anchor.addScaledVector(_aim, ANCHOR_FWD * sc)
    // The bow hand: out along the line, the elbow out and down.
    _grip.copy(_anchor).addScaledVector(_aim, lerp(GRIP_NOCK, FULL_DRAW, k) * sc)
    _pole.copy(_side).addScaledVector(UP, -0.7)
    reach(r, 'armR', 'foreR', 'handR', _grip, _pole, w)
    aimBow(wb, _aim, w, lerp(NOCK_CANT, CANT, up))
    // The string hand: on the string, as far back as the draw has come; the elbow back, out and up.
    lieString(r, wb)
    _nockW.set(_lie.x * (1 - k), _lie.y * (1 - k), -lerp(-BOW_BRACE, FULL_DRAW, k))
    wb.localToWorld(_nockW)
    _pole.copy(_aim).multiplyScalar(-1).addScaledVector(_side, -0.6).addScaledVector(UP, 0.3)
    fistTo(r, hl, _nockW, _pole, w)
    if (s >= 0.3 && s < 1) {
      // The string goes where the hand has it.
      _hand.set(...FIST).applyMatrix4(hl.matrixWorld)
      wb.worldToLocal(_hand)
      const hold = clamp01((s - 0.3) / 0.05)
      held = true
      nx = lerp(_lie.x, _hand.x, hold)
      ny = lerp(_lie.y, _hand.y, hold)
      nz = lerp(BOW_BRACE, clamp(_hand.z, -FULL_DRAW - 0.06, BOW_BRACE), hold)
    }
  }
  if (s >= 1 && s < 1.35) {
    // The twang: the string through its rest and back, a few times, dying away.
    const t = (s - 1) / 0.35
    nz = BOW_BRACE + Math.sin(t * 28) * 0.04 * (1 - t)
  }
  if (!held) { nx = _lie.x; ny = _lie.y }
  halfString(su, BOW_TIP, DOWN, nx, ny, nz)
  halfString(sl, -BOW_TIP, UP, nx, ny, nz)
  // The next arrow: over the shoulder to the quiver, out past the shoulder with it, and down.
  const fetch = s < 1.2 ? 0 : inOut(clamp01((s - 1.2) / 0.25)) * (1 - inOut(clamp01((s - 1.72) / 0.28)))
  const out = inOut(clamp01((s - 1.56) / 0.18))
  if (fetch > 0.001) {
    _inv.copy(space.matrixWorld).invert()
    _goal.set(...QUIVER).lerp(_t1.set(...QUIVER_OUT), out)
    _pole.set(-0.8, 0.5, 0.35)
    fistTo(r, hl, _goal, _pole, fetch, _inv)
  }
  nk.scale.setScalar(s >= 1 && s < 1.54 ? 0.001 : 1)
  // The arrow: in the fist, its point down and forward; on the string, from the nock through the grip; out of the quiver, point down.
  _held.set(...ARROW_DIR).transformDirection(hl.matrixWorld)
  if (fetch > 0.001) _held.lerp(_t1.set(-0.5 * out, -0.8 + 0.5 * out, -0.6 * out).transformDirection(space.matrixWorld), fetch * (1 - out * 0.4)).normalize()
  _hand.set(...FIST).applyMatrix4(hl.matrixWorld)
  _goal.copy(_hand).add(_held)
  wb.worldToLocal(_hand)
  wb.worldToLocal(_goal).sub(_hand).normalize()
  _dir.set(-nx, -ny, 0.02 - nz).normalize()
  _goal.lerp(_dir, on).normalize()
  nk.position.copy(_hand).addScaledVector(_goal, -ARROW_HOLD * (1 - on))
  if (on > 0) nk.position.lerp(_t1.set(nx, ny, nz), on * on)
  nk.quaternion.copy(_q.setFromUnitVectors(FWD, _goal))
}

// ─── A staff at rest ─────────────────────────────────────────────────────────

/** Where the fist holds a planted staff: out from the shoulder's side, in front of the body (m, the rig's own scale). */
const STAFF_OUT = 0.13
const STAFF_FWD = 0.18
/**
 * On a bench (owner, 2026-12-25: it went through the lap and the head): its foot on the ground in front of the plank, beside the
 * right knee, the fist round it over the thigh, the top leaning back past the shoulder and away from the head.
 */
const SEAT_STAFF = { out: 0.24, up: 0.47, fwd: 0.22, lean: 0.27, back: -0.3 } as const
const _inv = new Matrix4()
const _rel = new Matrix4()
const _want = new Vector3()
const _aimAt = new Vector3()
const _at = new Vector3()
const _armQ = new Quaternion()
const _foreQ = new Quaternion()

/**
 * A mage stands with the staff upright beside him, its foot on the ground, the fist closed round it at the chest, thumb up (owner,
 * 2026-12-24: it lay back over the shoulder, its foot in the air). The arm is solved onto that place, whatever the body does, and
 * the staff is turned upright in the hand; on the walk it is carried a hand's breadth off the ground and swings a little with the
 * stride. Worked out in the body's own frame (the group its bones hang in), so a mirrored rig and a tilted one hold it alike.
 */
const holdStaff = (v: RigView, w: number, seat = false): void => {
  const r = v.rig
  const wb = r.bones.weapon
  const hand = r.bones.handR
  const arm = r.bones.armR
  const fore = r.bones.foreR
  const space = r.bones.root?.parent
  const shoulder = r.rest.armR
  const wrist = r.rest.handR
  if (!wb || !hand || !arm || !fore || !space || !shoulder || !wrist) return
  r.root.updateMatrixWorld(true)
  _inv.copy(space.matrixWorld).invert()
  // On the way it is a walking staff: its foot stands on the road while he passes it (`gait.ts`).
  const step = stepStaff(v.phase, pace(v, v.gaitV), STAFF_FWD, v.robe)
  const fist = lerp(STAFF_FWD, step.fist, v.walkK)
  const lean = v.walkK * (step.fist - step.foot) / STAFF_FOOT
  // Past a wide brim, or a head that sways with the stride: a little further out, and leaning away from it.
  const out = v.brim ? 0.16 : 0.05 * v.walkK
  _want.set(shoulder.p.x + STAFF_OUT + out * 0.25, STAFF_FOOT / Math.hypot(1, lean) + step.lift * v.walkK, fist + out * 0.4)
  if (seat) _want.set(shoulder.p.x + SEAT_STAFF.out, SEAT_STAFF.up, SEAT_STAFF.fwd)
  _pole.set(0.7, -0.6, -0.35)
  hand.quaternion.slerp(wrist.q, w)
  // The staff goes through the fist, a little off the wrist: solved for the wrist, and again by what it missed.
  _armQ.copy(arm.quaternion)
  _foreQ.copy(fore.quaternion)
  _aimAt.copy(_want)
  for (let i = 0; i < 3; i++) {
    reach(r, 'armR', 'foreR', 'handR', _aimAt, _pole, 1, _inv)
    _aimAt.add(_want).sub(_at.setFromMatrixPosition(wb.matrixWorld).applyMatrix4(_inv))
  }
  arm.quaternion.copy(_armQ.slerp(arm.quaternion, w))
  fore.quaternion.copy(_foreQ.slerp(fore.quaternion, w))
  arm.updateMatrixWorld(true)
  // Upright, its edge to the forearm (`weaponHold.test.ts`).
  if (seat) _z0.set(SEAT_STAFF.lean, 1, SEAT_STAFF.back).normalize()
  else _z0.set(out * 0.8, 1, lean + out * 0.5).normalize()
  _h0.setFromMatrixPosition(hand.matrixWorld).applyMatrix4(_inv)
  _y0.setFromMatrixPosition(fore.matrixWorld).applyMatrix4(_inv).sub(_h0)
  _y0.addScaledVector(_z0, -_y0.dot(_z0))
  if (_y0.lengthSq() < 1e-6) _y0.set(0, 0, -1)
  _y0.normalize()
  _x0.crossVectors(_y0, _z0)
  _qw.setFromRotationMatrix(_m1.makeBasis(_x0, _y0, _z0)).premultiply(_qp.setFromRotationMatrix(_m2.extractRotation(_rel.multiplyMatrices(_inv, hand.matrixWorld))).invert())
  wb.quaternion.slerp(_qw, w)
  wb.updateMatrixWorld(true)
}

/** Swung low, the long staff slides up through the fist, just as far as keeps its foot out of the ground. */
const slideStaff = (r: Rig): void => {
  const wb = r.bones.weapon
  const space = r.bones.root?.parent
  const rest = r.rest.weapon
  if (!wb || !wb.parent || !space || !rest) return
  wb.position.copy(rest.p)
  wb.parent.updateWorldMatrix(true, false)
  _rel.multiplyMatrices(_inv.copy(space.matrixWorld).invert(), wb.parent.matrixWorld)
  _dir.copy(FWD).applyQuaternion(wb.quaternion)
  // Its fist's height and how steeply it stands, in the body's frame, whose ground is 0.
  const y = _at.copy(rest.p).applyMatrix4(_rel).y
  const steep = _aimAt.copy(_dir).transformDirection(_rel).y
  const deep = steep * STAFF_FOOT - y
  if (deep > 0) wb.position.addScaledVector(_dir, Math.min(deep / steep, STAFF_FOOT * 0.7))
}

// ─── The chase's trader on his bench (#261) ──────────────────────────────────

/**
 * Sitting on a wagon's bench: thighs out level over the plank, shins down its front, the body rocked by the road, both hands
 * forward on the reins. A shout (`anim` 'cast': "hop on!") is a turn in the seat toward `aim` and the right arm up, waving.
 */
const seatedPose = (u: Unit, time: number, O: Pose): void => {
  O[hipY] = O[hipZ] = O[hipRx] = O[hipRy] = O[hipRz] = 0
  O[rootZ] = O[rootY] = O[pitch] = O[roll] = O[spin] = 0
  O[lLx] = O[lRx] = -1.5
  O[lLz] = O[lRz] = 0.12
  O[kL] = O[kR] = 1.42
  O[fL] = O[fR] = 0.1
  const jolt = Math.sin(time * 13.5 + u.id) * 0.025 + Math.sin(time * 5.2) * 0.02
  O[torRx] = 0.1 + jolt
  O[torRy] = O[torRz] = 0
  O[headRx] = -0.06 - jolt
  O[headRy] = O[headRz] = 0
  O[aLy] = O[aRy] = 0
  O[hLx] = O[hLy] = O[hLz] = O[hRx] = O[hRy] = O[hRz] = 0
  // Both hands on the reins, forward over his knees.
  O[aLx] = O[aRx] = -0.95
  O[aLz] = O[aRz] = 0.14
  O[eL] = O[eR] = 0.8
  if (u.anim === 'cast') {
    const turn = clamp(angleDiff(u.aim, u.facing), -1.3, 1.3)
    const sw = Math.sin(time * 9)
    O[torRy] = turn * 0.45
    O[headRy] = turn * 0.45
    O[headRx] = -0.12
    O[aRx] = -1.4
    O[aRz] = 1.6 + 0.25 * sw
    O[eR] = 0.5 + 0.45 * sw
    O[mouth] = 0.55 + 0.3 * Math.abs(Math.sin(time * 11))
    O[brow] = 0.7
  }
}

// ─── The caravan guards (#255) ───────────────────────────────────────────────

/** The whole body's pitch face down (+: the nose down), sitting (a lean back) and on its back; and how far a lying body is lifted
 *  so it lies on the ground, not in it. */
const PRONE_TILT = 1.47
const SIT_TILT = -0.12
const BACK_TILT = 1.45
const LIE_Y = 0.13
/** The fall onto the back: slow to start, faster as it goes (0..1 over `DYING_FALL_S`). */
const fallK = (t: number): number => { const k = clamp01(t / (DYING_FALL_S * 0.8)); return k * k }
/** A wave's reach (0..1): the arm rises, holds, and drops at the end. */
const waveK = (t: number): number => (t < 0 ? 0 : Math.min(clamp01(t / 0.35), clamp01((WAVE_S - t) / 0.4)))

/** Sitting in the grass against his pain: legs out, one knee up, the left hand pressed to the wound, the right propped beside him. */
const SIT: Partial<Record<'lLx' | 'lRx' | 'lLz' | 'lRz' | 'kL' | 'kR' | 'torRx' | 'torRz' | 'aLx' | 'aLz' | 'eL' | 'aRx' | 'aRz' | 'eR' | 'headRx' | 'headRy', number>> = {
  lLx: -1.35, lRx: -1.15, lLz: 0.16, lRz: 0.2, kL: 0.3, kR: 0.75, torRx: 0.18, torRz: 0.06,
  aLx: -0.55, aLz: -0.3, eL: 1.75, aRx: 0.25, aRz: 0.5, eR: 0.25, headRx: 0.35, headRy: 0
}
/** On his back: the legs out straight, the right hand on his chest, the left arm flung aside, the head turned away. */
const BACK: typeof SIT = {
  lLx: -0.08, lRx: 0.04, lLz: 0.26, lRz: 0.14, kL: 0.22, kR: 0.06, torRx: 0, torRz: 0,
  aLx: -0.2, aLz: 1.05, eL: 0.35, aRx: -1.15, aRz: -0.5, eR: 1.95, headRx: -0.15, headRy: 0.55
}
const CHI: Record<keyof typeof SIT, number> = { lLx, lRx, lLz, lRz, kL, kR, torRx, torRz, aLx, aLz, eL, aRx, aRz, eR, headRx, headRy }

/**
 * The guard on his back with a sword in him (owner, 2026-12-13), over the `BACK` pose. Until the sword goes (`stir` < 0) he is
 * all but gone: both hands at the blade, a shallow breath now and then. As it tips out of him his last moments run, `TWITCH_S`
 * long: the chest arches and the head comes up off the ground with a gasp and drops back; the right hand clutches at the wound,
 * loses its hold and slides off him to the ground; the left leg draws up at the knee and pushes out again, the heel dragging; the
 * other foot jerks; a tremor runs through him and dies away. Then he is stiff: legs straight, the arm where it fell, the head
 * rolled aside, the mouth a little open, nothing moving any more.
 */
const guttedPose = (stir: number, time: number, O: Pose): void => {
  // Both hands at the blade.
  O[aRx] = -0.95
  O[aRz] = -0.42
  O[eR] = 2.05
  O[aLx] = -0.8
  O[aLz] = 0.2
  O[eL] = 1.9
  O[headRy] = 0.3
  if (stir < 0) {
    const br = Math.max(0, Math.sin(time * 1.25))
    O[torRx] = O[torRx]! - 0.035 * br
    O[headRx] = O[headRx]! + 0.02 * br
    O[lid] = 0.82
    O[mouth] = 0.2 + 0.08 * br
    return
  }
  const s = stir
  const bump = (from: number, to: number): number => Math.sin(clamp01((s - from) / (to - from)) * Math.PI)
  const live = clamp01(1 - s / TWITCH_S)
  const done = easeOut(clamp01(s / TWITCH_S))
  // The jolt as the steel comes free, and a second, weaker heave.
  const jolt = bump(0, 0.5)
  const heave = bump(0.72, 1.2)
  O[torRx] = O[torRx]! - 0.2 * jolt - 0.08 * heave
  O[headRx] = O[headRx]! + 0.5 * jolt + 0.16 * heave
  O[headRy] = lerp(0.3, 0.8, done)
  O[lid] = Math.max(lerp(0.82, 1, done), 1 - 0.75 * jolt)
  O[mouth] = Math.max(lerp(0.2, 0.42, done), 0.9 * jolt, 0.55 * heave)
  O[brow] = lerp(0.95, 0.55, done)
  // The right hand: tighter on the wound, then it lets go and slides off him to the ground, the elbow opening.
  const clutch = bump(0.04, 0.6)
  const off = easeOut(clamp01((s - 0.55) / 0.6))
  O[aRx] = lerp(-0.95 - 0.12 * clutch, -0.28, off)
  O[aRz] = lerp(-0.42, 0.72, off)
  O[eR] = lerp(2.05 + 0.2 * clutch, 0.32, off)
  // The left: it falls away from the blade at once, and its forearm lifts once more and drops.
  const away = easeOut(clamp01(s / 0.45))
  O[aLx] = lerp(-0.8, -0.2, away)
  O[aLz] = lerp(0.2, 1.05, away)
  O[eL] = lerp(1.9, 0.3, away) + 0.5 * bump(0.6, 1.05)
  // The left leg draws up at the knee and pushes out straight again; the right foot jerks.
  const draw = bump(0.18, 1.25)
  O[lLx] = lerp(-0.08, -0.02, done) - 0.62 * draw
  O[kL] = lerp(0.22, 0.04, done) + 1.15 * draw
  O[kR] = lerp(0.06, 0.02, done) + 0.25 * bump(0.5, 0.85)
  O[lRz] = lerp(0.14, 0.2, done)
  O[fR] = 0.4 * Math.sin(s * 23) * live * bump(0.1, 1.4)
  O[fL] = 0.25 * Math.sin(s * 17 + 1) * live * draw
  // The tremor that runs through him and dies away.
  const tr = Math.sin(s * 31) * live * live
  O[torRz] = 0.03 * tr
  O[headRz] = 0.04 * tr
}

/**
 * Beaten (#321): down on the right knee, the left foot planted, the chest sunk, the face up to the hero, one fist on the ground and the other
 * arm across the knee, breathing hard. From whatever stance he was in, by `k`; one without legs (the naga) sinks onto her coil.
 */
const KNEEL: ReadonlyArray<readonly [number, number]> = [
  [lLx, -1.5], [lLz, 0.16], [kL, 1.42], [fL, 0.06], [lRx, 0.16], [lRz, 0.1], [kR, 1.5], [fR, 0.55],
  [hipRx, 0.08], [hipRy, 0], [hipRz, 0], [torRx, 0.26], [torRy, 0], [torRz, 0.05], [headRx, -0.34], [headRy, 0], [headRz, -0.04],
  [aLx, -0.8], [aLy, 0], [aLz, 0.22], [eL, 0.95], [aRx, -0.62], [aRy, 0], [aRz, 0.3], [eR, 0.12],
  [hLx, 0], [hLy, 0], [hLz, 0], [hRx, 0], [hRy, 0], [hRz, 0], [rootY, 0], [rootZ, 0], [pitch, 0], [roll, 0], [spin, 0]
]
const kneelPose = (v: RigView, u: Unit, time: number, O: Pose): void => {
  const k = inOut(clamp01(u.beaten!.k))
  for (const [c, to] of KNEEL) O[c] = lerp(O[c]!, to, k)
  const br = Math.sin(time * 3.4 + u.id)
  O[torRx]! += 0.05 * br * k
  O[headRx]! += 0.04 * Math.sin(time * 3.4 + u.id - 0.7) * k
  O[aLx]! += 0.03 * br * k
  O[brow] = lerp(O[brow]!, 0.85, k)
  O[lid] = lerp(O[lid]!, 0.35, k)
  O[mouth] = lerp(O[mouth]!, 0.22 + 0.08 * br, k)
  if (v.family === 'naga') { O[hipRx] = lerp(O[hipRx]!, 0.3, k); O[hipY]! -= 0.1 * k; O[aLx] = lerp(O[aLx]!, -0.35, k) }
}

const woundedPose = (u: Unit, time: number, O: Pose): void => {
  const wd = u.wounded!
  // Nothing of the stance's own sway, nor of a weapon: a body, not a fighter.
  O[hipRx] = O[hipRy] = O[hipRz] = O[torRy] = O[headRz] = 0
  O[aLy] = O[aRy] = O[hLx] = O[hLy] = O[hLz] = O[hRx] = O[hRy] = O[hRz] = 0
  O[rootZ] = O[rootY] = O[pitch] = O[roll] = O[spin] = 0
  O[fL] = O[fR] = 0
  if (wd.pose === 'prone') {
    // Face down, arms and legs flung wide, the cheek in the dirt.
    O[aLx] = O[aRx] = -0.35
    O[aLz] = 1.85
    O[aRz] = 1.65
    O[eL] = 0.45
    O[eR] = 0.3
    O[lLx] = 0.02
    O[lRx] = -0.04
    O[lLz] = 0.42
    O[lRz] = 0.36
    O[kL] = 0.12
    O[kR] = 0.35
    O[torRx] = O[torRz] = 0
    O[headRx] = -0.1
    O[headRy] = 1.05
    O[lid] = 1
    O[mouth] = 0.3
    O[brow] = 0.4
    return
  }
  const f = wd.pose === 'back' ? fallK(wd.t) : 0
  for (const k in SIT) { const c = CHI[k as keyof typeof SIT]; O[c] = lerp(SIT[k as keyof typeof SIT]!, BACK[k as keyof typeof SIT]!, f) }
  // A slow, laboured breath while he sits.
  const br = Math.sin(time * 1.7 + u.id) * (1 - f)
  O[torRx] = O[torRx]! + 0.04 * br
  O[headRx] = O[headRx]! + 0.03 * br
  O[lid] = lerp(0.55, 1, f)
  O[brow] = 0.75
  O[mouth] = lerp(0.12, 0.28, f)
  if (u.variant === 'gutted') guttedPose(wd.stir ?? -1, time + u.id, O)
  if (wd.pose !== 'sit') return
  // The wave: the right arm out and up to his side, the hand swung to and fro from the elbow; he leans off it a little and lifts his
  // head to the one he waves at. Measured from the game's camera: a chibi's arm is shorter than his head is tall, so a hand raised
  // straight up stays behind the head; out to the side it clears it by more than the head's own width.
  const w = waveK(wd.wave)
  if (w > 0) {
    const sw = Math.sin(wd.wave * 8.5)
    O[aRx] = lerp(O[aRx]!, -1.4, w)
    O[aRz] = lerp(O[aRz]!, 1.6 + 0.25 * sw, w)
    O[eR] = lerp(O[eR]!, 0.5 + 0.45 * sw, w)
    O[torRz] = lerp(O[torRz]!, -0.16, w)
    O[headRx] = lerp(O[headRx]!, -0.12, w)
    O[lid] = lerp(O[lid]!, 0.3, w)
    O[torRx] = lerp(O[torRx]!, 0.05, w)
  }
  // His last words: the head up to the hero, the right hand reaching weakly toward him, the mouth working, then sinking.
  if (wd.talk >= 0) {
    const k = clamp01(wd.talk / 0.4) * (1 - clamp01((wd.talk - 2.6) / 0.6))
    O[headRx] = lerp(O[headRx]!, -0.08, k)
    O[aRx] = lerp(O[aRx]!, -1.05, k)
    O[aRz] = lerp(O[aRz]!, 0.2, k)
    O[eR] = lerp(O[eR]!, 0.5, k)
    O[lid] = lerp(O[lid]!, 0.35, k)
    O[brow] = 0.95
    O[mouth] = Math.max(O[mouth]!, k * (0.2 + 0.3 * Math.abs(Math.sin(wd.talk * 9))))
  }
}

/** Tell a view where a blow came from (the direction it travelled, radians)
 *  and flash it: the recoil and a death both fall away from the attacker. */
export const struck = (v: RigView, yaw: number, flash = 0, hex = '#ffffff'): void => {
  v.hitYaw = yaw
  if (flash > v.flash) { v.flash = flash; v.flashHex = hex }
}

void easeIn
