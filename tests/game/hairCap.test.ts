import { describe, expect, it } from 'vitest'
import { DoubleSide, Matrix4, Mesh, MeshBasicMaterial, Quaternion, Euler, Raycaster, Vector3 } from 'three'
import { dome } from '@/game/gfx/kit'
import { CY, HAIR_DOME_Z, HEAD_R, hairDomeR, headGeo } from '@/game/gfx/rigs/humanoid'

/**
 * The hero's hair over his face (the owner, 2026-12-15: "brownish outlines in his hair" on the first level). A bare head's
 * hair is a faceted dome round the head's own sphere; where a flat face of it sagged inside the skin, the face showed through
 * the hair. For every style's cap at every detail tier: a ray from the dome's middle through each vertex of the head reaches
 * the vertex before it reaches the hair, with a few millimetres to spare.
 */
const CAPS: Array<{ style: string; theta: number; tilt: number; grow: number }> = [
  { style: 'short', theta: 1.75, tilt: -0.3, grow: 1.065 },
  { style: 'long', theta: 1.8, tilt: -0.3, grow: 1.075 },
  { style: 'spiky', theta: 1.6, tilt: -0.25, grow: 1.05 },
  { style: 'bun', theta: 1.75, tilt: -0.3, grow: 1.065 },
  { style: 'ponytail', theta: 1.8, tilt: -0.3, grow: 1.07 }
]
const TIERS = [
  { q: 0, seg: 9, rings: 5, ws: 10, hs: 7 },
  { q: 1, seg: 11, rings: 5, ws: 12, hs: 9 },
  { q: 2, seg: 13, rings: 6, ws: 14, hs: 10 }
]
const CLEAR_M = 0.003

describe('the hair dome covers the head', () => {
  for (const c of CAPS) {
    for (const t of TIERS) {
      it(`${c.style}, detail ${t.q}: no skin through the hair`, () => {
        const centre = new Vector3(0, CY + 0.008, HAIR_DOME_Z)
        const hair = new Mesh(dome(hairDomeR(HEAD_R * c.grow, c.theta, t.seg, t.rings), c.theta, t.seg, t.rings), new MeshBasicMaterial({ side: DoubleSide }))
        hair.applyMatrix4(new Matrix4().compose(centre, new Quaternion().setFromEuler(new Euler(c.tilt, 0, 0)), new Vector3(1, 1, 1)))
        hair.updateMatrixWorld(true)
        // The cap's axis, for which head vertices it is over (the rim's own row is left to the fan that closes it).
        const axis = new Vector3(0, 1, 0).applyEuler(new Euler(c.tilt, 0, 0))
        const head = headGeo(t.ws, t.hs)
        const pos = head.attributes.position!
        const ray = new Raycaster()
        const v = new Vector3()
        const bad: string[] = []
        for (let i = 0; i < pos.count; i++) {
          v.set(pos.getX(i), pos.getY(i) + CY, pos.getZ(i))
          const dir = v.clone().sub(centre)
          const d = dir.length()
          dir.normalize()
          if (Math.acos(Math.min(1, dir.dot(axis))) > c.theta - c.theta / t.rings) continue
          ray.set(centre, dir)
          const hit = ray.intersectObject(hair, false)[0]
          if (!hit || hit.distance < d + CLEAR_M) bad.push(`(${v.x.toFixed(3)}, ${v.y.toFixed(3)}, ${v.z.toFixed(3)}) skin at ${d.toFixed(4)}, hair at ${hit?.distance.toFixed(4) ?? 'none'}`)
        }
        expect(bad).toEqual([])
      })
    }
  }
})
