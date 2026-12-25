import { Matrix4, Vector3, type Skeleton } from 'three'
import type { Rig } from '../kit'

/**
 * ─── The sculpts' face pivots (#300, `art-style.md`) ─────────────────────────
 *
 * The sculpted cast wears a much smaller head than the drawn chibi one, on the SAME bones: hips, spine, neck, head, arms and
 * legs stay where the game has them, so every clip, reach and grip is unchanged. Only the pivots ON the head follow its
 * features: the lids fold down from the smaller eyes, the brows tilt where the brows are, the mouth opens round the mouth and
 * the hair swings from this head's crown and nape. The animator only turns, scales and nudges these from their rest place, so
 * moving the rest place (`rebindFace`) keeps them all working.
 *
 * Offsets from the head bone, in its own axes (which are the rig's: +Y up, +Z the front). Blender gets them through the
 * reference export (`reference.ts`), so a figure is sculpted on the pivots it will be driven by.
 */
export type FacePivots = Readonly<Record<string, readonly [number, number, number]>>
export const FACE_PIVOTS: FacePivots = {
  lids: [0, 0.172, 0.13],
  browL: [-0.066, 0.196, 0.155],
  browR: [0.066, 0.196, 0.155],
  mouth: [0, 0.05, 0.15],
  hairF: [0, 0.35, 0.03],
  hairB: [0, 0.15, -0.16]
}

const FEATURES = new Set(['lids', 'mouth', 'browL', 'browR'])
const HEAD_AT = 0.84

/**
 * Whether a point (bind pose, metres, riding `bone`) is a feature of the face: eyes, brows, nose, lips, teeth, and the fringe
 * over the forehead. The ink line runs round the basic head (skull, jaw, ears, the hair's outside) and never here.
 * `skin`: bare skin over the brows is the skull of a bald head, which has the line.
 */
export const onFace = (x: number, y: number, z: number, bone: string, pivots: FacePivots = FACE_PIVOTS, skin = false): boolean => {
  if (FEATURES.has(bone)) return true
  if (bone !== 'head' && bone !== 'hairF') return false
  const brow = pivots.browR
  if (!brow) return false                                // a creature: its eyes are flat, and flat faces have no line
  const h = y - HEAD_AT
  return z > 0.045 && Math.abs(x) < brow[0] * 1.6 && h > pivots.mouth![1] - 0.028 && h < brow[1] + (skin ? 0.032 : 0.1)
}

/** Move a rig's face pivots to the sculpted head's (its own bones, rest and bind; the template it was cloned from stays). */
export const rebindFace = (rig: Rig, pivots: FacePivots = FACE_PIVOTS): void => {
  const head = rig.bones.head
  if (!head) return
  const rest = { ...rig.rest }
  const moved = new Set<string>()
  for (const [name, p] of Object.entries(pivots)) {
    const b = rig.bones[name]
    const r = rest[name]
    if (!b || !r || b.parent !== head) continue
    rest[name] = { p: new Vector3(p[0], p[1], p[2]), q: r.q }
    b.position.set(p[0], p[1], p[2])
    moved.add(name)
  }
  rig.rest = rest
  // Cloned skeletons share their bind inverses with the template: each gets its own list before it is changed.
  const seen = new Set<Skeleton>()
  for (const m of [rig.mesh, rig.outline]) {
    const sk = m?.skeleton
    if (!sk || seen.has(sk)) continue
    seen.add(sk)
    const inv = sk.boneInverses.map(i => i.clone())
    const hi = sk.bones.findIndex(b => b.name === 'head')
    sk.bones.forEach((b, i) => {
      if (!moved.has(b.name)) return
      const p = pivots[b.name]!
      // Bind of a pivot = the head's bind, moved by the offset (none of these pivots is turned or scaled in the bind pose).
      inv[i] = new Matrix4().makeTranslation(-p[0], -p[1], -p[2]).multiply(sk.boneInverses[hi]!)
    })
    sk.boneInverses = inv
  }
}
