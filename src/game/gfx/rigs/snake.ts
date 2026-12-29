import type { Unit } from '../../sim/types'
import { pose } from '../kit'
import type { RigView } from './index'
import { beat, beatsOf, clamp01, lerp, smooth } from './beats'

/**
 * ─── The snakes without arms (#324): the chimera's tail and the hydra's two-headed spawn ─────────────
 *
 * They have a neck and a jaw where the naga has arms and a trident, so nothing of a swordsman's clip fits them. The naga's
 * animator still moves the tail, takes the blows and lets them fall (`anim.ts`); this one lays the upper body over it: it sways at
 * rest, draws back into an S and strikes with its mouth. The spawn's two heads take turns: the green one spits venom, the other fire.
 */

interface SnakeState { action: unknown; lead: number }
const states = new WeakMap<RigView, SnakeState>()
const stateOf = (v: RigView): SnakeState => {
  let s = states.get(v)
  if (!s) states.set(v, s = { action: null, lead: 1 })
  return s
}
/** Has this figure a snake's neck and mouth? */
export const isSnake = (v: RigView): boolean => v.family === 'naga' && !!(v.rig.bones.jaw ?? v.rig.bones.jawR)

/** One neck, one head, one jaw. `k`: how much of the blow is this head's; `side`: 0 the only one, else 1 (R) or -1 (L). */
const layHead = (v: RigView, u: Unit, side: number, k: number, time: number, own: number, spits: boolean): void => {
  const r = v.rig, t = side ? (side > 0 ? 'R' : 'L') : ''
  const b = beatsOf(u)
  const p = time * 1.5 + v.phase * 0.2 + (side < 0 ? 2.1 : 0)
  const s = Math.sin(p) * 0.09, look = Math.sin(p * 0.6 + 1) * 0.16 * (b.on ? 0.3 : 1)
  // Up and back in the wind-up with the eyes kept on the mark, then all of it forward.
  const neck = 0.03 * Math.sin(p * 1.3) - 0.1 * v.walkK + k * (spits ? beat(b, -0.42, 0.3) : beat(b, -0.5, 0.62))
  const head = 0.04 * Math.sin(p * 1.3 - 0.7) + 0.06 * v.walkK + k * (spits ? beat(b, 0.42, -0.26) : beat(b, 0.62, -0.78))
  pose(r, 'neck' + t, own * neck, own * (look * 0.5 - side * 0.12 * (1 - k)), own * -s * 1.2)
  pose(r, 'head' + t, own * head, own * (look - side * 0.1 * k * b.coil), own * s * 0.8)
  // It bites shut on the blow; what spits stays open while it leaves the mouth.
  const gape = b.on ? spits ? 0.28 * b.hold + 0.8 * smooth(0.2, 0.8, b.hit) * (1 - smooth(0.1, 0.6, b.out)) : 0.2 * b.coil * (1 - b.hit) + 0.8 * b.hold * (1 - smooth(0.7, 1, b.hit)) : 0
  const hiss = 0.1 * Math.max(0, Math.sin(p * 0.37)) ** 6
  pose(r, 'jaw' + t, clamp01(Math.max(gape * (0.25 + 0.75 * k), hiss, 0.4 * (1 - own), u.flinch * 0.5)), 0, 0)
}

/** The upper body of a snake that stands. `tor`: how its torso leans by the naga's own pose (a blow, a daze), which it keeps when it is not its own master. */
export const poseSnake = (v: RigView, u: Unit, time: number, tor: readonly [number, number, number], hurt: number): void => {
  const st = stateOf(v), a = u.action
  const own = (1 - v.dazed) * (1 - v.down) * (1 - v.air)
  const twin = !!v.rig.bones.jawR
  const spits = twin || (!!a && a.ability >= 0)
  // A new blow is the other head's; a lob belongs to the head whose element it is.
  if (a !== st.action) {
    st.action = a
    if (a) st.lead = a.ability >= 0 ? (a.ability % 2 ? -1 : 1) : -st.lead
  }
  const b = beatsOf(u)
  const sway = Math.sin(time * 1.5 + v.phase * 0.2)
  const rx = 0.1 * v.walkK + hurt + (spits ? beat(b, -0.2, 0.24) : beat(b, -0.3, 0.5))
  pose(v.rig, 'torso', lerp(tor[0], rx, own), lerp(tor[1], twin ? st.lead * beat(b, 0.2, -0.16) : 0, own), lerp(tor[2], sway * 0.07, own))
  if (!twin) { layHead(v, u, 0, 1, time, own, spits); return }
  layHead(v, u, 1, st.lead > 0 ? 1 : 0.3, time, own, true)
  layHead(v, u, -1, st.lead < 0 ? 1 : 0.3, time, own, true)
}

/** Dead: the necks fall apart, the mouths hang open. */
export const snakeLies = (v: RigView, k: number): void => {
  const r = v.rig
  if (!r.bones.jawR) { pose(r, 'jaw', 0.4 * k, 0, 0); return }
  for (const [t, s] of [['R', 1], ['L', -1]] as const) {
    pose(r, 'neck' + t, -0.05 * k, 0, -s * 0.3 * k)
    pose(r, 'head' + t, -0.12 * k, s * 0.35 * k, 0)
    pose(r, 'jaw' + t, 0.4 * k, 0, 0)
  }
}
