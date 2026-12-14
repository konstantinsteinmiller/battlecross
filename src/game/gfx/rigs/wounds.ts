import { Group, Mesh, Quaternion, Vector3, type BufferGeometry } from 'three'
import { celVC, outlineMat } from '../cel'
import { merge, paint, rbox, rcone, rcyl, xform } from '../kit'
import type { Rig } from '../kit'
import { SWORD_FALL_S, SWORD_HITS } from '../../sim/fallen'

/**
 * ─── What sticks out of the robbed caravan's guards (#255) ───────────────────
 *
 * The guard dead on his face has a spear in his back; the dying one a knife low in his belly; the one on his back by the bridge a
 * sword standing in his belly (owner, 2026-12-13), which tips over and clatters to the ground beside him once the first fight is
 * won (`tipSword`). Each is a small mesh put on the body's bone (the torso, the hips), so it goes where the body goes: the dying
 * guard's knife stays in him as he falls back. Authored along +Y from the point where it went in; the bone turns it out of the body.
 */

const P = (g: BufferGeometry, hex: string, p?: [number, number, number], r?: [number, number, number]): BufferGeometry =>
  xform(paint(g, hex), p, r, 1)

let spearGeo: BufferGeometry | null = null
let knifeGeo: BufferGeometry | null = null
let swordGeo: BufferGeometry | null = null

/** A spear: a long ash shaft with an iron collar where the head went in, and a frayed strip of cloth tied below it. */
const spear = (): BufferGeometry => (spearGeo ??= merge([
  P(rcyl(0.028, 1.25, 0.01, 8, 1), '#8a6440', [0, 0.66, 0]),
  P(rcyl(0.04, 0.1, 0.012, 8, 1), '#7c828c', [0, 0.07, 0]),
  P(rcone(0.03, 0.006, 0.08, 0.004, 6), '#a8aeb8', [0, -0.03, 0], [Math.PI, 0, 0]),
  P(rbox(0.05, 0.16, 0.012, 0.3, 4, 4), '#a8402c', [0.04, 0.24, 0], [0, 0, 0.25])
]))

/** A knife: a dark wooden grip, a brass guard, a hand's breadth of blade showing before it goes in. */
const knife = (): BufferGeometry => (knifeGeo ??= merge([
  P(rbox(0.05, 0.04, 0.012, 0.4, 4, 4), '#c8ccd4', [0, 0.02, 0]),
  P(rbox(0.09, 0.025, 0.035, 0.4, 4, 4), '#c9a24a', [0, 0.055, 0]),
  P(rcyl(0.02, 0.11, 0.008, 8, 1), '#3a2a1a', [0, 0.125, 0]),
  P(rcyl(0.026, 0.02, 0.008, 8, 1), '#c9a24a', [0, 0.185, 0])
]))

/** A raider's sword: a hand of the blade in him, the rest of it bright above, a dark iron guard, a leather grip, a round pommel. */
const sword = (): BufferGeometry => (swordGeo ??= merge([
  P(rbox(0.062, 0.6, 0.014, 0.3, 4, 6), '#c8ccd4', [0, 0.19, 0]),
  P(rbox(0.02, 0.5, 0.02, 0.3, 4, 4), '#9aa0aa', [0, 0.2, 0]),
  P(rcone(0.03, 0.004, 0.07, 0.004, 4), '#c8ccd4', [0, -0.14, 0], [Math.PI, 0, 0]),
  P(rbox(0.2, 0.03, 0.045, 0.4, 6, 4), '#4a4e58', [0, 0.505, 0]),
  P(rcyl(0.022, 0.15, 0.008, 8, 1), '#5a3a22', [0, 0.595, 0]),
  P(rcyl(0.034, 0.035, 0.012, 8, 1), '#4a4e58', [0, 0.685, 0])
]))

/** Where the sword stands in him (the hips' own frame: +Z is out of his belly), and where its point of entry has slid to once it
 *  lies beside him: off his flank and down to the ground he lies on. */
const SWORD_IN = new Vector3(0.02, 0.09, 0.12)
const SWORD_OUT = new Vector3(-0.36, 0.05, -0.105)
/** The first hop takes it this far back up (a share of the quarter turn), the second this far. */
const HOP_1 = 0.2
const HOP_2 = 0.06

/**
 * How far over the sword is (0: standing in him, 1: flat on the ground), `s` seconds after it began to go: it leans slowly, then
 * falls ever faster; the flat of the blade meets the ground (`SWORD_HITS[0]`), hops a hand high, comes down again
 * (`SWORD_HITS[1]`), hops once more, barely, and lies still (`SWORD_FALL_S`).
 */
export const swordTip = (s: number): number => {
  if (s <= 0) return 0
  const [h1, h2] = SWORD_HITS
  if (s < h1) { const k = s / h1; return k * k * k }
  if (s < h2) { const k = (s - h1) / (h2 - h1); return 1 - HOP_1 * 4 * k * (1 - k) }
  if (s < SWORD_FALL_S) { const k = (s - h2) / (SWORD_FALL_S - h2); return 1 - HOP_2 * 4 * k * (1 - k) }
  return 1
}

const qy = new Quaternion()
const qx = new Quaternion()
const qr = new Quaternion()
const AX = new Vector3(1, 0, 0)
const AY = new Vector3(0, 1, 0)

/**
 * Set the sword of the guard on his back for this frame (`stir`: seconds since it began to tip, negative or absent: it stands).
 * It turns over toward his left flank about the point where it went in, and that point slides out of him and down to the ground
 * as it goes; in the air between the hops it also rolls a little about its own length and skews, as a dropped blade does.
 */
export const tipSword = (rig: Rig, stir: number | undefined): void => {
  const g = rig.bones.hips?.userData.sword as Group | undefined
  if (!g) return
  const s = stir ?? -1
  const k = swordTip(s)
  // Off the ground between the hops: 0 on it, 1 at the top of the first hop.
  const air = s > SWORD_HITS[0] && s < SWORD_FALL_S ? (1 - k) / HOP_1 : 0
  g.position.lerpVectors(SWORD_IN, SWORD_OUT, Math.min(1, k * 1.15))
  // Standing: out of the belly (+Y turned to +Z), leaning a little; lying: along −X.
  qx.setFromAxisAngle(AX, Math.PI / 2 - 0.1 * (1 - k))
  qy.setFromAxisAngle(AY, -(Math.PI / 2) * k + 0.22 * air)
  qr.setFromAxisAngle(AY, 0.12 * (1 - k) + 1.45 * Math.min(1, k * 1.4) + 0.5 * air)
  g.quaternion.copy(qy).multiply(qx).multiply(qr)
}

const piece = (g: BufferGeometry): Group => {
  const grp = new Group()
  const m = new Mesh(g, celVC())
  const ln = new Mesh(g, outlineMat())
  ln.renderOrder = -1
  m.frustumCulled = ln.frustumCulled = false
  grp.add(m, ln)
  return grp
}

/**
 * Put a guard's wound on his rig: `spear` (in his back, the shaft standing up and back out of it), `dying` (a knife low in his
 * belly, the grip out in front) or `gutted` (a sword standing in his belly, `tipSword` moves it). Anything else: nothing.
 */
export const stickWound = (rig: Rig, how: string | undefined): void => {
  if (how === 'spear' && rig.bones.torso) {
    const g = piece(spear())
    // Out of the back (−Z), leaning toward the head (+Y) and a little to one side.
    g.position.set(0.04, 0.12, -0.12)
    g.rotation.set(-1.25, 0, 0.22)
    rig.bones.torso.add(g)
  } else if (how === 'dying' && rig.bones.hips) {
    const g = piece(knife())
    // Low in the belly, on the right, the grip out in front (+Z) and tipped a little down.
    g.position.set(-0.06, 0.06, 0.15)
    g.rotation.set(1.75, 0, 0.15)
    rig.bones.hips.add(g)
  } else if (how === 'gutted' && rig.bones.hips) {
    const g = piece(sword())
    rig.bones.hips.add(g)
    rig.bones.hips.userData.sword = g
    tipSword(rig, -1)
  }
}
