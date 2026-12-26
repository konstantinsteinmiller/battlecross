import { Euler, Quaternion } from 'three'
import type { Rig } from '../kit'
import { TAU, clamp, clamp01, lerp, smooth } from './beats'
import { BEND, BENDY, BX, BY, BZ, F1, F2, F3, FOLD, FREE, FS, FY, FZ, HF, HX, HY, HZ, JAW, LEG, PER, PITCH, ROLL, TX, TY, YAW, ch, each, lieDown, pickGait, quadState, shuffle, show, stand, stride, strideOf, tick } from './quad'
import { HEN, type PetKind } from './pets'

/**
 * ─── How the town's animals move (owner, 2026-12-26) ─────────────────────────
 *
 * On the joints and the gaits of every four-legged one (`quad.ts`: paws stay where they stand, the back bends, the knees follow) come
 * the things a cat, a dog and a squirrel do that a wolf in a fight does not, and the hen, who has two legs and a neck:
 *
 *   cat       walks with its head level and its tail up; sits with its tail round its feet; washes (licks the paw, wipes it over its
 *             ear); stretches when it gets up (chest down, rump up); lies with its paws tucked in; an ear turns to a sound
 *   dog       trots, noses along the ground, sits and wags with the whole rump, bows to play, scratches its neck with a hind foot,
 *             shakes itself, lies down
 *   squirrel  goes in bounds, the back arched and stretched, the tail flowing after; stops dead; sits up and nibbles; flicks its tail
 *   hen       puts her feet down one after the other while her head stays where it is and then darts on; pecks; rakes the ground with
 *             one foot, then the other; runs with her wings out
 *
 * What it does is a set of weights (`PetMood`), eased, so one thing grows out of the other. View only.
 */
export type PetAct = 'none' | 'sit' | 'wash' | 'scratch' | 'lie' | 'stretch' | 'sniff' | 'bow' | 'shake' | 'upright' | 'nibble' | 'peck' | 'rake'

export interface PetMove {
  act: PetAct
  /** Seconds into it. */
  actT: number
  /** Metres a second along its heading. */
  speed: number
  /** Radians a second it turns. */
  yawRate: number
  /** Where it looks, from its own heading (rad, left and right; up is positive), and how much it cares. */
  lookY: number
  lookX: number
  look: number
  /** How glad it is, 0 … 1: the tail, and the rump with it. */
  glad: number
  /** The ground under each paw (FL, FR, BL, BR) against the ground under its middle, in metres; null: level. */
  ground: ((x: number, z: number) => number) | null
  /** Its size in the world: its rig's own scale. */
  size: number
}
export const petMove = (size: number): PetMove => ({ act: 'none', actT: 0, speed: 0, yawRate: 0, lookY: 0, lookX: 0, look: 0, glad: 0, ground: null, size })

interface PetState {
  w: Partial<Record<PetAct | 'go' | 'look' | 'glad', number>>
  lookX: number
  lookY: number
  /** The tail's joints, eased after the body: up-down and sideways. */
  tail: Float32Array
  lift: number
  tilt: number
  /** The hen's stride. */
  ph: number
  last: number
}
const states = new WeakMap<Rig, PetState>()
export const petState = (r: Rig): PetState => {
  let s = states.get(r)
  if (!s) states.set(r, s = { w: {}, lookX: 0, lookY: 0, tail: new Float32Array(6), lift: 0, tilt: 0, ph: 0, last: NaN })
  return s
}

const _e = new Euler(), _q = new Quaternion()
const turn = (rig: Rig, name: string, x: number, y: number, z: number): void => {
  const b = rig.bones[name], r = rig.rest[name]
  if (b && r) b.quaternion.copy(r.q).multiply(_q.setFromEuler(_e.set(x, y, z)))
}
/** Up fast, down fast, in between held: a paw's or a head's way there and back within one beat (0 … 1). */
const there = (p: number, a = 0.3, b = 0.7): number => smooth(0, a, p) * (1 - smooth(b, 1, p))
const fract = (x: number): number => x - Math.floor(x)

/** Weights toward what it does now. */
const ease = (s: PetState, m: PetMove, dt: number): void => {
  const seated = m.act === 'wash' || m.act === 'scratch' || m.act === 'sit' ? 1 : 0
  const raised = m.act === 'upright' || m.act === 'nibble' ? 1 : 0
  const to = (k: PetAct | 'go' | 'look' | 'glad', want: number, rate: number): void => {
    const was = s.w[k] ?? want
    s.w[k] = was + (want - was) * (1 - Math.exp(-dt * rate))
  }
  to('sit', seated, 7); to('upright', raised, 13)
  for (const k of ['wash', 'scratch', 'nibble', 'shake', 'peck', 'rake'] as const) to(k, m.act === k ? 1 : 0, 9)
  for (const k of ['lie', 'stretch', 'sniff', 'bow'] as const) to(k, m.act === k ? 1 : 0, 6)
  to('go', m.speed > 0.05 ? 1 : 0, 12)
  to('look', m.look, 5); to('glad', m.glad, 4)
  const k = 1 - Math.exp(-dt * 7)
  s.lookX += (m.lookX - s.lookX) * k
  s.lookY += (m.lookY - s.lookY) * k
}

/** Its paws on the ground under each of them, and its trunk along the slope. */
const terrain = (rig: Rig, s: PetState, m: PetMove, dt: number): void => {
  if (!m.ground) { s.lift = s.tilt = 0; return }
  const q = rig.quad!
  let fore = 0, hind = 0, zf = 0, zb = 0
  each((i, front) => {
    const l = q.legs[(['FL', 'FR', 'BL', 'BR'] as const)[(i - LEG) / PER]!]
    const x = rig.rest['leg' + (l.hind ? 'B' : 'F') + (l.side < 0 ? 'L' : 'R')]!.p.x, z = l.footZ + ch[i + FZ]!
    const g = m.ground!(x * m.size, z * m.size) / m.size
    ch[i + FY]! += g * (1 - ch[i + FREE]!)
    if (front) { fore += g / 2; zf += z / 2 } else { hind += g / 2; zb += z / 2 }
  })
  const k = Number.isFinite(s.last) && dt > 0 ? 1 - Math.exp(-dt * 14) : 1
  s.lift += ((fore + hind) / 2 - s.lift) * k
  s.tilt += (clamp(-Math.atan2(fore - hind, Math.max(0.1, zf - zb)), -0.45, 0.45) - s.tilt) * k
  ch[BY]! += s.lift
  ch[PITCH]! += s.tilt
}

/** The tail's joints: each follows the one before a little later. `down`: positive lowers it, `side`. */
const tail = (rig: Rig, s: PetState, dt: number, down: readonly number[], side: readonly number[]): void => {
  for (let i = 0; i < 3; i++) {
    const k = 1 - Math.exp(-dt * (16 - i * 4))
    s.tail[i]! += (down[i]! - s.tail[i]!) * k
    s.tail[i + 3]! += (side[i]! - s.tail[i + 3]!) * k
  }
  ch[TX] = -s.tail[0]!; ch[TY] = s.tail[3]!
  turn(rig, 'tail2', -s.tail[1]!, s.tail[4]!, 0)
  turn(rig, 'tail3', -s.tail[2]!, s.tail[5]!, 0)
}

const free = (i: number, k: number, a1: number, a2: number, a3: number, spread: number): void => {
  ch[i + FREE] = Math.max(ch[i + FREE]!, k)
  ch[i + F1] = a1; ch[i + F2] = a2; ch[i + F3] = a3; ch[i + FS] = spread
}

/** On its haunches: `lean` how upright. The hind feet flat beside the rump, the forelegs a pair of posts under the shoulders. */
const seat = (rig: Rig, k: number, lean: number, low: number): void => {
  const q = rig.quad!, H = q.H
  ch[PITCH] = lerp(ch[PITCH]!, -lean, k)
  ch[BEND] = lerp(ch[BEND]!, -0.32, k)
  ch[BY] = lerp(ch[BY]!, -low * H, k)
  ch[BZ] = lerp(ch[BZ]!, -0.16 * H, k)
  for (const c of [BX, ROLL, YAW, BENDY]) ch[c] = lerp(ch[c]!, 0, k)
  ch[HX]! += lean * 0.86 * k
  each((i, front) => { ch[i + FZ] = lerp(ch[i + FZ]!, (front ? -0.3 : 0.44) * H, k); ch[i + FY] = lerp(ch[i + FY]!, 0, k) })
}

const cat = (rig: Rig, s: PetState, m: PetMove, time: number, seed: number, dt: number): void => {
  const q = rig.quad!, H = q.H, w = s.w, go = w.go!
  const t = time + seed
  // At a walk the head goes level and low, the shoulders work, the back does not bob.
  ch[HX]! += 0.1 * go; ch[HF]! += 0.05 * H * go
  ch[ROLL]! *= 1 + 0.5 * go
  const sit = w.sit!, wash = w.wash!
  if (sit > 0.001) seat(rig, sit, 0.86, 0.2)
  if (w.lie! > 0.001) {
    // A loaf: the elbows on the ground, the paws tucked under the chest.
    const k = w.lie!
    lieDown(q, k, time * 0.8, seed)
    ch[HX] = lerp(ch[HX]!, 0.02, k); ch[HY]! *= 1 - 0.5 * k; ch[BY]! += 0.025 * k
    each((i, front) => { if (front) { ch[i + FZ] = lerp(ch[i + FZ]!, 0.12 * H, k); ch[i + FY]! += 0.035 * k; ch[i + FOLD] = lerp(ch[i + FOLD]!, 0.9, k) } })
  }
  if (w.stretch! > 0.001) {
    // Chest to the ground, forelegs far out, the rump high; then it draws itself forward over them.
    const k = w.stretch!, p = clamp01(m.actT / 1.7), out = there(p, 0.35, 0.7)
    ch[PITCH]! += 0.44 * k * out; ch[BY]! -= 0.2 * H * k * out; ch[BZ]! += (-0.34 * out + 0.2 * smooth(0.7, 0.95, p) * (1 - smooth(0.95, 1, p))) * H * k
    ch[BEND]! += 0.34 * k * out; ch[HX]! -= 0.6 * k * out
    each((i, front) => { if (front) ch[i + FZ]! += 0.5 * H * k * smooth(0, 0.3, p) * (1 - smooth(0.82, 1, p)) })
  }
  if (wash > 0.001) {
    // Three licks along the paw held to its mouth, then twice up over its cheek, the face rubbed down against it.
    const p = fract(m.actT / 3.6), lick = 1 - there(p, 0.55, 0.94), l = fract(p / 0.55 * 3), rub = Math.sin(Math.PI * fract((p - 0.55) / 0.45 * 2)) * (1 - lick)
    const dab = 0.07 * Math.sin(l * TAU) * lick
    // (The paw's places are solved for: on its mouth, and on its cheek; the shoulder is the hinge.)
    free(LEG + PER, wash, lerp(0.04, 0.48, lick) - dab - 0.12 * rub, lerp(-1.5, -1.17, lick) - 0.16 * rub, lerp(-0.96, -0.59, lick) - 0.3 * rub, lerp(0.9, 0.02, lick))
    ch[HX]! += wash * (lerp(0.36, 0.62, lick) + 1.4 * dab + 0.34 * rub)
    ch[HY] = lerp(ch[HY]!, lerp(0.42, 0.22, lick), wash)
    ch[HZ] = lerp(ch[HZ]!, lerp(-0.1 - 0.26 * rub, 0.05, lick), wash)
  }
  const look = w.look! * (1 - wash) * (1 - w.stretch!)
  ch[HY] = lerp(ch[HY]!, clamp(s.lookY, -1.15, 1.15), look)
  ch[HX]! -= clamp(s.lookX, -0.5, 0.5) * look
  // Tail: a mast with a crook walking, round the feet sitting, its end twitching.
  const flick = Math.max(0, Math.sin(t * 0.9)) ** 6 * Math.sin(t * 7)
  const sway = Math.sin(t * 2.1), lie = w.lie!, up = Math.max(0, 1 - sit - lie)
  // (Seated and lying: laid along the ground round its feet, solved for.)
  tail(rig, s, dt,
    [lerp(0.34, 0.02, go) * up + 0.77 * sit + 1.6 * lie, lerp(-0.3, 0.05, go) * up + 1.9 * sit + 1.52 * lie, (-0.25 + 0.2 * sway * (1 - go)) * up + 1.39 * sit + 1.22 * lie],
    [0.16 * sway * up + 1.43 * sit + 0.84 * lie, 0.2 * Math.sin(t * 2.1 - 0.7) * up - 0.27 * sit + 0.73 * lie, 0.24 * Math.sin(t * 2.1 - 1.4) * up + 0.3 * sit + 0.2 * lie + 0.3 * flick])
  // An ear turns, now one, now the other.
  const ear = (o: number): number => there(fract(t * 0.23 + o) * 6) * 0.7
  turn(rig, 'earL', 0, -ear(0), 0.12 * ear(0)); turn(rig, 'earR', 0, ear(0.43), -0.12 * ear(0.43))
}

const dog = (rig: Rig, s: PetState, m: PetMove, time: number, seed: number, dt: number): void => {
  const q = rig.quad!, H = q.H, w = s.w, go = w.go!
  const sit = w.sit!
  if (sit > 0.001) seat(rig, sit, 0.74, 0.17)
  if (w.lie! > 0.001) { lieDown(q, w.lie!, time, seed); ch[BY]! += 0.02 * w.lie!; ch[HX] = lerp(ch[HX]!, 0.5, w.lie! * (1 - w.look!)) }
  if (w.sniff! > 0.001) {
    // Nose to the ground, sweeping, drawing breath in little pulls; now and then it lifts it to think.
    const k = w.sniff!, up = there(fract((time + seed) * 0.14) * 4, 0.2, 0.8) * 0.7
    const d = k * (1 - up)
    ch[PITCH]! += 0.3 * d; ch[BY]! -= 0.12 * H * d; ch[BEND]! -= 0.18 * d
    ch[HX]! += (0.7 + 0.05 * Math.sin(time * 21)) * d; ch[HF]! += 0.1 * H * d
    ch[HY] = lerp(ch[HY]!, 0.42 * Math.sin((time + seed) * 1.9), d)
  }
  if (w.bow! > 0.001) {
    // Elbows down, rump up, a hop with the forehand: play.
    const k = w.bow!, hop = Math.max(0, Math.sin(m.actT * 6.5)) * 0.14
    ch[PITCH]! += (0.5 - hop) * k; ch[BY]! += (-0.24 + hop * 0.7) * H * k; ch[BZ]! -= 0.3 * H * k; ch[HX]! -= 0.6 * k
    each((i, front) => { if (front) ch[i + FZ]! += 0.34 * H * k })
  }
  if (w.scratch! > 0.001) {
    // Sat askew, the head turned down to the foot that beats at its neck.
    const k = w.scratch!, on = there(fract(m.actT / 2.6), 0.1, 0.85), beat = Math.sin(m.actT * 46) * on
    ch[ROLL]! -= 0.22 * k; ch[BX]! += 0.1 * H * k
    free(LEG + 3 * PER, k, -1.8 + 0.1 * beat, -1.61 + 0.2 * beat, -1.68 + 0.36 * beat, -0.53)
    ch[HZ] = lerp(ch[HZ]!, 0.5, k); ch[HY] = lerp(ch[HY]!, 0.36, k); ch[HX]! += (0.2 + 0.03 * beat) * k
  }
  if (w.shake! > 0.001) {
    // From the head back to the tail.
    const k = w.shake! * there(clamp01(m.actT / 0.9), 0.15, 0.75), f = m.actT * 40
    ch[HZ]! += 0.55 * Math.sin(f) * k; ch[ROLL]! += 0.2 * Math.sin(f - 0.9) * k; ch[BENDY]! += 0.12 * Math.sin(f - 1.8) * k; ch[BY]! -= 0.06 * H * k
    each((i, _f, side) => { ch[i + FZ]! += side * 0.04 * H * k })
  }
  const look = w.look! * (1 - w.sniff!) * (1 - w.scratch!) * (1 - w.shake!)
  ch[HY] = lerp(ch[HY]!, clamp(s.lookY, -1, 1), look)
  ch[HX]! -= clamp(s.lookX, -0.6, 0.6) * look
  // The head cocked, held, then to the other side.
  ch[HZ]! += look * sit * 0.3 * clamp(Math.sin(time * 0.9 + seed) * 4, -1, 1)
  // Glad: the rump goes with the tail.
  const glad = w.glad!, beat = Math.sin(time * lerp(5, 17, glad))
  ch[BENDY]! += 0.09 * glad * beat * (1 - 0.4 * sit); ch[BX]! += 0.015 * H * glad * beat
  ch[JAW] = 0.1 + 0.16 * glad + 0.06 * Math.sin(time * 13) * glad
  tail(rig, s, Math.min(dt * 3, 0.1),
    [lerp(-0.02 + 0.1 * go, 0.1, Math.max(sit * (1 - 0.5 * glad), w.lie!)) + 0.12 * w.sniff! + 0.75 * w.lie! - 0.05 * sit - 0.06 * w.scratch!, 0, 0], [beat * lerp(0.16, 0.72, glad) * (1 - 0.7 * w.lie! * (1 - glad)), 0, 0])
}

const squirrel = (rig: Rig, s: PetState, m: PetMove, time: number, seed: number, dt: number): void => {
  const q = rig.quad!, H = q.H, w = s.w, go = w.go!, up = w.upright!
  const st = quadState(rig)
  if (go > 0.01) {
    // Bounds: gathered under itself and thrown out long, clear of the ground in between.
    const c = Math.cos(TAU * (st.ph - 0.93))
    ch[BEND]! -= 0.24 * c * go; ch[BY]! += 0.24 * H * Math.max(0, c) * go; ch[PITCH]! += 0.1 * go * Math.cos(TAU * (st.ph - 0.72))
    each((i) => { ch[i + FY]! += 0.16 * H * Math.max(0, c) * go * (ch[i + FY]! > 0.02 * H ? 1 : 0) })
  } else {
    // It stands dead still, all but its breath.
    for (const c of [BX, BZ, ROLL]) ch[c]! *= 0.25
  }
  if (up > 0.001) {
    seat(rig, up, 1.08, -0.06)
    const eat = w.nibble!, n = eat * Math.sin(time * 30) * there(fract(time * 0.45 + seed), 0.1, 0.8)
    each((i, front, side) => {
      if (!front) return
      // The hands before the chest; eating, both at the mouth.
      free(i, up, lerp(0.5, 0.13, eat) + 0.05 * n, lerp(-0.99, -0.41, eat) + 0.06 * n, lerp(0.41, 0.09, eat), -side * lerp(0.6, 0.5, eat))
    })
    ch[HX]! += up * (eat * (0.34 + 0.05 * n) - 0.08)
  }
  const look = w.look! * (1 - go)
  ch[HY] = lerp(ch[HY]!, clamp(s.lookY, -1, 1), look)
  // Its glances are quick: a look, held, another.
  ch[HY]! += (1 - look) * (1 - go) * 0.55 * clamp(Math.sin((time + seed) * 1.7) * 6, -1, 1) * 0.6
  // The tail: an S up its back at rest, streaming level behind it in a bound, one beat late; flicked when it is uneasy.
  const f = Math.max(0, Math.sin((time + seed) * 1.1)) ** 4 * Math.sin((time + seed) * 15) * (1 - go)
  const wave = (d: number): number => Math.cos(TAU * (st.ph - 0.93 - d))
  tail(rig, s, dt,
    [lerp(0.02 - 0.26 * f - 0.9 * up, 0.72 + 0.34 * wave(0.12), go), lerp(-0.24 * f - 0.05 * up, 0.42 + 0.3 * wave(0.25), go), lerp(-0.2 * f + 0.1 * up, 0.12 + 0.34 * wave(0.38), go)],
    [0.06 * Math.sin(time * 1.3 + seed), 0.1 * Math.sin(time * 1.3 + seed - 0.8), 0.12 * Math.sin(time * 1.3 + seed - 1.6)])
}

const ACT = { cat, dog, squirrel }

/** Pose a cat, a dog or a squirrel for this frame. */
const four = (rig: Rig, kind: 'cat' | 'dog' | 'squirrel', m: PetMove, time: number, seed: number): void => {
  const q = rig.quad!, st = quadState(rig), s = petState(rig)
  const dt = tick(st, time)
  ch.fill(0)
  ease(s, m, dt)
  if (m.speed > 0.05) {
    if (kind === 'squirrel') st.mix = [0, 0, 1]
    else pickGait(st, m.speed, q.H * m.size, dt)
    st.ph = (st.ph + m.speed * dt / (strideOf(st) * q.H * m.size)) % 1
    stride(q, st)
    // Into a turn, the head first.
    const bend = clamp(m.yawRate * 0.06, -0.3, 0.3)
    ch[HY]! += bend; ch[BENDY]! -= bend * 0.8; ch[ROLL]! -= bend * 0.2
  } else {
    stand(q, time, seed)
    const turning = smooth(0.5, 2, Math.abs(m.yawRate)) * (1 - s.w.sit!) * (1 - s.w.upright!)
    if (turning > 0) shuffle(q, time, turning)
  }
  ACT[kind](rig, s, m, time, seed, dt)
  terrain(rig, s, m, dt)
  show(rig, q, st, m.speed > 0.05 ? 1 : 0, dt)
  s.last = time
}

/** The ground a hen's stride covers (rig units, both feet). */
const HEN_STRIDE = 0.34
const L1 = Math.hypot(HEN.hock[1] - HEN.hip[1], HEN.hock[2] - HEN.hip[2]), L2 = Math.hypot(HEN.ankle[1] - HEN.hock[1], HEN.ankle[2] - HEN.hock[2])
const A1 = Math.atan2(-(HEN.hock[2] - HEN.hip[2]), HEN.hip[1] - HEN.hock[1]), A2 = Math.atan2(-(HEN.ankle[2] - HEN.hock[2]), HEN.hock[1] - HEN.ankle[1])
const hen = (rig: Rig, m: PetMove, time: number, seed: number): void => {
  const s = petState(rig), w = s.w
  const dt = Number.isFinite(s.last) ? clamp(time - s.last, 0, 0.1) : 0
  ease(s, m, dt)
  const go = w.go!, run = smooth(1.1, 1.9, m.speed) * go
  if (m.speed > 0.05) s.ph = (s.ph + m.speed * dt / (HEN_STRIDE * (1 + 0.5 * run) * m.size)) % 1
  const t = time + seed, breath = Math.sin(t * 2.4)
  // Peck: down, two or three quick strikes, up to look; rake: a foot scrapes back, the other, then she looks what is there.
  const pp = fract(m.actT / 2.2), peck = w.peck! * there(pp, 0.14, 0.78), jab = peck * Math.max(0, Math.sin(m.actT * 15))
  const rp = fract(m.actT / 1.5), rake = w.rake!
  const reach = HEN_STRIDE * (1 + 0.5 * run) * 0.6
  let bob = 0
  const foot: Array<{ z: number; y: number; toe: number }> = []
  for (let k = 0; k < 2; k++) {
    const p = fract(s.ph + k * 0.5), duty = lerp(0.6, 0.45, run)
    let z = 0, y = 0, toe = 0
    if (p < duty) { z = reach * (0.5 - p / duty); toe = 0.5 * smooth(0.75, 1, p / duty) } else {
      const d = (p - duty) / (1 - duty), e = d * d * (3 - 2 * d)
      z = reach * (e - 0.5); y = 0.075 * Math.sin(Math.PI * d); toe = 1.15 * Math.sin(Math.PI * Math.pow(d, 0.7)) + 0.5 * (1 - smooth(0, 0.2, d))
    }
    z *= go; y *= go; toe *= go
    if (rake > 0.001) {
      const r = clamp01(rp * 2.6 - k * 1.15)
      const f = Math.sin(Math.PI * r) * rake
      z += rake * (r < 0.4 ? 0.09 * smooth(0, 0.4, r) : lerp(0.09, -0.11, smooth(0.4, 0.75, r)) * (1 - smooth(0.8, 1, r))); y += 0.05 * f * (r < 0.45 ? 1 : 0.25); toe += 0.5 * f
    }
    // (She rolls off over her toes: the ankle comes up as they point down, so they never go into the ground.)
    foot.push({ z, y: Math.max(y, 0.075 * Math.sin(Math.min(toe, 1.5))), toe })
  }
  bob = -0.012 * go * (0.5 + 0.5 * Math.cos(TAU * 2 * (s.ph - 0.05)))
  const pitch = 0.92 * peck + 0.24 * rake - 0.05 * go + 0.16 * run
  const by = bob - 0.045 * peck + 0.003 * breath, bz = 0.012 * go * Math.cos(TAU * 2 * s.ph) - 0.03 * peck
  const base = rig.rest.body!.p
  const side = 0.02 * go * Math.sin(TAU * s.ph)
  const gz = (z: number): number => m.ground ? m.ground(0, z * m.size) / m.size : 0
  const level = (gz(0.08) + gz(-0.08)) / 2
  s.lift += (level - s.lift) * (dt > 0 ? 1 - Math.exp(-dt * 14) : 1)
  const body = rig.bones.body!
  body.position.set(base.x + side, base.y + by + s.lift, base.z + bz)
  turn(rig, 'body', pitch, 0, -side * 2.2)
  // The head: set down in the world and left there while the body goes past, then thrown forward to the next place, twice a stride.
  const h = fract(s.ph * 2 + 0.1), hold = h < 0.62 ? 0.5 - h / 0.62 : -0.5 + smooth(0, 1, (h - 0.62) / 0.38)
  const jut = hold * 0.09 * go * (1 - run)
  const neck = rig.bones.neck!, nr = rig.rest.neck!.p
  neck.position.set(nr.x, nr.y, nr.z + jut * 0.45)
  const glance = clamp(Math.sin(t * 1.3) * 5, -1, 1) * 0.5 * (1 - go) * (1 - peck)
  turn(rig, 'neck', -pitch * 0.35 + jut * 3.6 + 1.3 * peck + 0.3 * jab + 0.35 * run, glance * 0.4, 0)
  const look = w.look! * (1 - peck)
  turn(rig, 'head', -pitch * 0.55 - jut * 3.6 - 0.35 * peck - 0.3 * run, lerp(glance, clamp(s.lookY, -0.9, 0.9), look), glance * 0.25)
  turn(rig, 'tail', 0.12 * peck - 0.2 * run + 0.04 * breath, 0, 0.12 * go * Math.sin(TAU * s.ph))
  // Running, or startled: the wings out and beating.
  const beat = run * (0.75 + 0.35 * Math.sin(time * 26)), settle = there(fract(t * 0.11) * 8, 0.3, 0.7) * 0.22 * (1 - go)
  turn(rig, 'wingL', 0, -0.25 * beat, -beat - settle); turn(rig, 'wingR', 0, 0.25 * beat, beat + settle)
  // The legs: from the hips to where the feet are.
  for (const [k, T] of (['L', 'R'] as const).entries()) {
    const f = foot[k]!, sgn = k ? 1 : -1
    const cp = Math.cos(pitch), sp = Math.sin(pitch)
    const ry = HEN.hip[1] - base.y, rz = HEN.hip[2]
    const hy = base.y + by + s.lift + ry * cp - rz * sp, hz = bz + ry * sp + rz * cp
    const ty = HEN.ankle[1] + f.y + gz(HEN.ankle[2] + f.z) - hy, tz = HEN.ankle[2] + f.z - hz
    const d = clamp(Math.hypot(ty, tz), Math.abs(L1 - L2) + 0.01, (L1 + L2) * 0.998)
    const way = Math.atan2(-tz, -ty), open = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1))
    const a1 = way + open, ky = -Math.cos(a1) * L1, kz = -Math.sin(a1) * L1
    const a2 = Math.atan2(-(-Math.sin(way) * d - kz), -(-Math.cos(way) * d - ky))
    const r1 = a1 - A1, r2 = a2 - A2
    turn(rig, 'leg' + T, r1 - pitch, 0, side * 2.2 - side * sgn * 0)
    turn(rig, 'shin' + T, r2 - r1, 0, 0)
    turn(rig, 'foot' + T, f.toe - r2, 0, 0)
  }
  s.last = time
}

/** Pose any of them for this frame (`time` in seconds, always going on). */
export const posePet = (rig: Rig, kind: PetKind, m: PetMove, time: number, seed: number): void => {
  if (kind === 'hen') hen(rig, m, time, seed)
  else four(rig, kind, m, time, seed)
}
