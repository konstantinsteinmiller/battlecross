import { Bone, Matrix4, Quaternion, Vector3, type Skeleton } from 'three'
import type { Rig } from '../kit'
import type { Look } from '../rigs/humanoid'
import { ARROW_DIR } from '../rigs/anim'

/**
 * ─── The sculpts' fists (#300) ───────────────────────────────────────────────
 *
 * The clips turn a weapon INSIDE the hand (`clips.ts`: `wRx` 0 lies square to the forearm, 0.6 in the sword's stance, 1.2 in
 * the dagger's, ~2 in line with the arm at a blow). The drawn hand is a ball, so any angle looks held. A sculpted fist has
 * fingers round a grip, so it has to turn with the grip: it rides a bone of its own at the weapon's pivot, and only the wrist
 * under it rides the hand. The grip bone takes the weapon's rotation and not its scale (the animator folds the weapon's bone
 * to nothing while the pickaxe is out: the fist must stay).
 *
 * The fist is modelled round the bone's Z, as every weapon's shaft runs, in the bind pose below.
 */
export const GRIP_BONES = ['gripR', 'gripL'] as const
const AT: Readonly<Record<(typeof GRIP_BONES)[number], { hand: string; weapon: string }>> = {
  gripR: { hand: 'handR', weapon: 'weapon' }, gripL: { hand: 'handL', weapon: 'offhand' }
}
/** The weapon's pivot in the hand (`humanoid.ts`) and the angle a fist hangs at with nothing in it. */
const PIVOT = new Vector3(0, -0.05, 0.015)
const HANG = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -0.5)

/** A bow's grip runs along its limbs (its Y), its aim (Z) straight on from the forearm. */
const ON_BOW = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2)
/** The arrow lies through the other fist, its point on the thumb's side. */
const ON_ARROW = ((): Quaternion => {
  const z = new Vector3(...ARROW_DIR).normalize()
  const y = new Vector3(0, 1, 0).addScaledVector(z, -z.y).normalize()
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3().crossVectors(y, z), y, z))
})()

/** What is held along the fist's own line. (A gun's and a sling's grips cross it: their fists come with those parts.) */
const SHAFTS: ReadonlySet<string> = new Set(['sword', 'dagger', 'greatsword', 'axe', 'hammer', 'club', 'staff', 'wand', 'scythe', 'flask'])

export interface Grips { gripR: boolean | 'bow'; gripL: boolean | 'arrow' }
export const gripsOf = (l: Look): Grips => l.held === 'bow' ? { gripR: 'bow', gripL: 'arrow' } : ({ gripR: SHAFTS.has(l.held), gripL: SHAFTS.has(l.off) })

/** The bones a sculpted body is bound to: the rig's own, then the grips. */
export const withGrips = (names: readonly string[]): string[] => [...names, ...GRIP_BONES.filter(g => !names.includes(g))]

/** Give a rig (a clone, `rebindFace` done) its two grip bones; `g` says which turn with what the hand holds. */
export const addGrips = (rig: Rig, g: Grips): void => {
  if (rig.bones.gripR) return
  // A clone's hull has a skeleton of its own over the same bones.
  const sks = new Set<Skeleton>([rig.mesh.skeleton, ...(rig.outline ? [rig.outline.skeleton] : [])])
  for (const name of GRIP_BONES) {
    const at = AT[name]
    const hand = rig.bones[at.hand]
    if (!hand) continue
    const b = new Bone()
    b.name = name
    b.position.copy(PIVOT)
    const w = rig.bones[at.weapon]
    // The weapon bone's very quaternion: whatever turns the weapon, a clip or a solved bow arm, turns the fist.
    if (g[name] === 'arrow') b.quaternion.copy(ON_ARROW)
    else if (g[name] === 'bow' && w) {
      const q = new Quaternion()
      Object.defineProperty(b, 'quaternion', { configurable: true, enumerable: true, get: () => q.multiplyQuaternions(w.quaternion, ON_BOW) })
    } else if (g[name] && w) Object.defineProperty(b, 'quaternion', { configurable: true, enumerable: true, value: w.quaternion })
    else b.quaternion.copy(HANG)
    hand.add(b)
    rig.bones[name] = b
    const bind = new Matrix4().compose(PIVOT, HANG, new Vector3(1, 1, 1)).invert()
    for (const sk of sks) {
      sk.boneInverses.push(bind.clone().multiply(sk.boneInverses[sk.bones.indexOf(hand as Bone)]!))
      sk.bones.push(b)
    }
  }
  for (const sk of sks) {
    sk.boneTexture?.dispose()
    sk.boneTexture = null
    sk.init()
  }
}
