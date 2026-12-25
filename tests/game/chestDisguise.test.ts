import { describe, expect, it } from 'vitest'
import { Vector3, type SkinnedMesh } from 'three'
import { chestParts, mawParts } from '@/game/gfx/chest'
import { animate } from '@/game/gfx/rigs/anim'
import { disposeRigView, makeRigView } from '@/game/gfx/rigs/index'
import { driveAnim, labAnims, labCharacters, labUnit } from '@/game/gfx/rigs/labCatalogue'
import { openEdges } from './outlineTools'
import { mawSeen } from './chestTools'
import { describe1, findFights, trisOf, type Tri } from './zfightTools'

/**
 * A mimic with its lid shut IS a chest (owner, 2026-12-24: "so the mimic is not detectable"): the same triangles in the same places
 * and colours, at the same size, standing as still, and nothing of the monster to be seen from any side.
 */
const TIERS = ['wood', 'iron', 'gold'] as const

/** The figure's triangles as they stand (nine numbers each), with their colours, after half a second of `anim`. */
const stand = (id: string, anim: string, variant?: string, at = 0.5): { tri: number[][]; col: number[][]; height: number } => {
  const c = labCharacters().find(x => x.id === id)!
  const u = { ...labUnit(c), ...(variant ? { variant } : {}), facing: 0 }
  const v = makeRigView(u)
  const a = labAnims(c, v).find(x => x.id === anim)!
  for (let t = 0; t <= at; t += 1 / 60) { driveAnim(c, v, u, a, t); animate(v, u, 0, 0, t, 1 / 60) }
  v.rig.root.position.set(0, 0, 0)
  v.rig.root.updateMatrixWorld(true)
  const m = v.rig.mesh as SkinnedMesh, g = m.geometry, p = new Vector3()
  m.skeleton.update()
  const pts = Array.from({ length: g.attributes.position!.count }, (_, i) => m.getVertexPosition(i, p).applyMatrix4(m.matrixWorld).toArray())
  const cs = Array.from({ length: pts.length }, (_, i) => [0, 1, 2].map(k => g.attributes.color!.getComponent(i, k)))
  expect(pts.flat().every(Number.isFinite)).toBe(true)
  const ix = Array.from(g.index!.array)
  const tri: number[][] = [], col: number[][] = []
  for (let t = 0; t < ix.length; t += 3) { tri.push([0, 1, 2].flatMap(k => pts[ix[t + k]!]!)); col.push([0, 1, 2].flatMap(k => cs[ix[t + k]!]!)) }
  disposeRigView(v)
  return { tri, col, height: Math.max(...pts.map(q => q[1]!)) }
}
const round = (a: number[][]): number[][] => a.map(t => t.map(n => Math.round(n * 1e4) / 1e4))

describe('a mimic with its lid shut is a chest', () => {
  it.each(TIERS)('%s: triangle for triangle, and nothing of the monster shows from any side', (tier) => {
    const chest = stand(`prop:${tier}Chest`, 'idle'), mimic = stand('enemy:mimic', 'disguise', tier)
    const n = chest.tri.length
    expect(mimic.tri.length).toBeGreaterThan(n)
    expect(round(mimic.tri.slice(0, n))).toEqual(round(chest.tri))
    expect(round(mimic.col.slice(0, n))).toEqual(round(chest.col))
    expect(mawSeen(mimic.tri, i => i >= n)).toEqual([])
  })

  it('shows its fangs, its eyes and its tongue once it is awake', () => {
    const n = stand('prop:ironChest', 'idle').tri.length
    expect(mawSeen(stand('enemy:mimic', 'idle', 'iron').tri, i => i >= n).length).toBeGreaterThan(4)
  })

  it('stands still: no breath, no twitch, at any moment', () => {
    const a = round(stand('enemy:mimic', 'disguise', 'iron', 0.2).tri)
    for (const at of [0.7, 1.3, 2.9]) expect(round(stand('enemy:mimic', 'disguise', 'iron', at).tri)).toEqual(a)
  })

  it('no two of its faces lie in one plane, shut or with the monster in it', () => {
    // At the golden chest's size, turned each way it stands in a level.
    for (const turn of [0, 0.5, 1, 1.5]) for (const parts of [...TIERS.map(q => chestParts(q)), [...chestParts('iron'), ...mawParts()]]) {
      const tris: Tri[] = []
      parts.forEach((q, i) => trisOf(q.solid.clone().scale(1.42, 1.42, 1.42).rotateY(turn * Math.PI), null, `chest#${i}`, tris))
      expect(findFights(tris, 0.006, 0.004, 40).map(describe1)).toEqual([])
    }
  })

  it('is made of closed solids', () => {
    for (const p of [...TIERS.flatMap(t => chestParts(t)), ...mawParts()]) {
      expect(openEdges(p.solid, 1e5)).toBe(0)
      expect(openEdges(p.hull, 1e5)).toBe(0)
    }
  })
})
