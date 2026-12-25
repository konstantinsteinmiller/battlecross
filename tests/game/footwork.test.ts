import { describe, expect, it } from 'vitest'
import { Vector3 } from 'three'
import { castClip, clipSet, type CastName, type Style } from '@/game/gfx/rigs/clips'
import { footwork, stepOf } from '@/game/gfx/rigs/footwork'
import { I, N, sample, type Clip } from '@/game/gfx/rigs/pose'
import { labAnims, labCharacters, labUnit, driveAnim } from '@/game/gfx/rigs/labCatalogue'
import { animate } from '@/game/gfx/rigs/anim'
import { disposeRigView, makeRigView } from '@/game/gfx/rigs/index'

/**
 * The body behind a blow (owner, 2026-12-24: "an attack is a full body movement, stepping forward with one leg and going slightly
 * into a knee bend"): a foot steps in and lands with the blow, the knee takes it, and nobody slides over the ground.
 */
const LEGS = { l1: 0.165, l2: 0.15, hx: 0.095 }
const MELEE: Style[] = ['sword', 'dagger', 'great', 'heavy', 'scythe', 'unarmed']
const SOFT: Style[] = ['staff', 'wand', 'caster', 'flask']
const S = 0.6

const poseAt = (c: Clip, stance: Float32Array, s: number): Float32Array => {
  const src = new Float32Array(N)
  const out = new Float32Array(N)
  sample(c, s, S, src)
  expect(footwork(c, s, S, stance, LEGS, src, out)).toBe(true)
  return out
}

describe('the footwork of a blow', () => {
  it('steps in every melee and hand-cast basic attack, and in no shot, leap or whirl', () => {
    for (const st of [...MELEE, ...SOFT]) for (const c of clipSet(st, false, false).attacks) expect(stepOf(c), st).not.toBeNull()
    for (const st of ['bow', 'gun', 'cannon'] as Style[]) for (const c of clipSet(st, false, false).attacks) expect(stepOf(c), st).toBeNull()
    for (const n of ['whirl', 'leap', 'slam'] as CastName[]) expect(stepOf(castClip(clipSet('sword', false, false), n)), n).toBeNull()
  })

  it.each(MELEE)('%s: loads the back leg, goes in low on a bent knee with the chest over it, and comes home', (st) => {
    const set = clipSet(st, false, false)
    for (const c of set.attacks) {
      const right = stepOf(c)!.right
      const knee = right ? I.kR : I.kL
      const coil = poseAt(c, set.stance, S * 0.5)
      const hit = poseAt(c, set.stance, 1)
      expect(coil[I.rootZ]!).toBeLessThan(-0.01)
      expect(hit[I.rootZ]!).toBeGreaterThan(0.12)
      expect(hit[knee]!, 'the front knee').toBeGreaterThan(0.6)
      expect(hit[right ? I.lRx : I.lLx]!, 'the front thigh').toBeLessThan(-0.6)
      expect(hit[I.torRx]!, 'the lean').toBeGreaterThan(0.2)
      const end = poseAt(c, set.stance, 2)
      for (const k of [I.lLx, I.lRx, I.kL, I.kR, I.rootZ]) expect(end[k]!).toBeCloseTo(k === I.rootZ ? 0 : set.stance[k]!, 0)
    }
  })

  it('no bone jumps from one frame to the next', () => {
    for (const st of [...MELEE, ...SOFT]) {
      const set = clipSet(st, false, false)
      for (const c of set.attacks) {
        let was = poseAt(c, set.stance, 0)
        for (let s = 0.005; s <= 2; s += 0.005) {
          const now = poseAt(c, set.stance, s)
          for (const k of [I.lLx, I.lRx, I.kL, I.kR, I.lLz, I.lRz, I.rootZ]) {
            expect(Number.isFinite(now[k]!)).toBe(true)
            expect(Math.abs(now[k]! - was[k]!), `${st} ${s.toFixed(3)} channel ${k}`).toBeLessThan(0.16)
          }
          was = now
        }
      }
    }
  })

  it('on the rig: one foot stays put while the other steps, both are down at the blow, and nothing sinks into the ground', () => {
    const c = labCharacters().find(x => x.id === 'enemy:goblin')!
    const u = labUnit(c)
    u.facing = 0
    const v = makeRigView(u)
    const a = labAnims(c, v).find(x => x.kind === 'attack')!
    const rows: Array<{ R: Vector3; L: Vector3 }> = []
    for (let i = 0; i <= 13; i++) {
      driveAnim(c, v, u, a, i / 60)
      animate(v, u, 0, 0, i / 60, 1 / 60)
      v.rig.root.updateMatrixWorld(true)
      rows.push({ R: v.rig.bones.footR!.getWorldPosition(new Vector3()), L: v.rig.bones.footL!.getWorldPosition(new Vector3()) })
    }
    const step = stepOf(v.set.attacks[Number(a.id.split(':')[1])]!)!
    const lead = step.right ? 'R' : 'L'
    const rear = step.right ? 'L' : 'R'
    const base = rows[0]![rear].y
    expect(rows.at(-1)![lead].z - rows[3]![lead].z, 'the step').toBeGreaterThan(0.15 * v.scale)
    expect(Math.max(...rows.map(r => r[lead].y)) - base, 'it lifts').toBeGreaterThan(0.02)
    expect(Math.abs(rows.at(-1)![lead].y - base), 'and is down with the blow').toBeLessThan(0.02)
    for (const r of rows) for (const f of ['R', 'L'] as const) expect(r[f].y - base).toBeGreaterThan(-0.015)
    const still = rows.slice(4, 10).map(r => r[rear].z)
    expect(Math.max(...still) - Math.min(...still), 'the rear foot').toBeLessThan(0.05)
    disposeRigView(v)
  })
})

describe('a robed caster', () => {
  it('goes in and bends at the hips, its legs still under the robe', () => {
    const set = clipSet('staff', false, false)
    const src = new Float32Array(N)
    const out = new Float32Array(N)
    sample(set.attacks[0]!, 1, S, src)
    expect(footwork(set.attacks[0]!, 1, S, set.stance, { ...LEGS, robe: true }, src, out)).toBe(true)
    for (const k of [I.lLx, I.lRx, I.kL, I.kR]) expect(out[k]).toBe(set.stance[k])
    expect(out[I.rootZ]!).toBeGreaterThan(0.12)
    expect(out[I.torRx]! + out[I.hipRx]!).toBeGreaterThan(0.25)
  })
})
