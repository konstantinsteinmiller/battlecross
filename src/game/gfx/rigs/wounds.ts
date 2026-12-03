import { Group, Mesh, type BufferGeometry } from 'three'
import { celVC, outlineMat } from '../cel'
import { merge, paint, rbox, rcone, rcyl, xform } from '../kit'
import type { Rig } from '../kit'

/**
 * ─── What sticks out of the robbed caravan's guards (#255) ───────────────────
 *
 * The guard dead on his face has a spear in his back; the dying one a knife low in his belly. Each is a small mesh put on the
 * body's bone (the torso, the hips), so it goes where the body goes: the dying guard's knife stays in him as he falls back.
 * Authored along +Y from the point where it went in; the bone turns it out of the body.
 */

const P = (g: BufferGeometry, hex: string, p?: [number, number, number], r?: [number, number, number]): BufferGeometry =>
  xform(paint(g, hex), p, r, 1)

let spearGeo: BufferGeometry | null = null
let knifeGeo: BufferGeometry | null = null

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
 * Put a guard's wound on his rig: `spear` (in his back, the shaft standing up and back out of it) or `dying` (a knife low in his
 * belly, the grip out in front). Anything else: nothing.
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
  }
}
