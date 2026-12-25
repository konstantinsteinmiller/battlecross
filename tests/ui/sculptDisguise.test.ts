import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { readSculpt, type SculptGeo } from '@/game/gfx/sculpt/partGeo'
import { FINE_PALETTE } from '@/game/gfx/sculpt/fine'
import { mawSeen } from '../game/chestTools'

/**
 * The sculpted mimic with its lid shut is the sculpted chest (owner, 2026-12-24): one model, and what lives in it cannot be seen from
 * any side. (The game draws the tongue in while the lid is shut, `anim.ts`: it is the one part modelled hanging out.)
 */
const read = async (id: string, dir: string): Promise<SculptGeo> => {
  const b = readFileSync(resolve(__dirname, `../../art-3d/sculpt/${dir}/enemy-mimic.glb`))
  return new Promise((res, rej) => new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '', g => res(readSculpt(id, g.scene)), rej))
}
const boneOf = (g: SculptGeo, t: number): string => g.joints[g.joint[g.index[t * 3]! * 4]!]!
const triOf = (g: SculptGeo, t: number): number[] => [0, 1, 2].flatMap(k => { const i = g.index[t * 3 + k]! * 3; return [g.pos[i]!, g.pos[i + 1]!, g.pos[i + 2]!] })

describe('the sculpted mimic is the sculpted chest with a monster inside', () => {
  it.each(['fine', 'low'])('%s: the same triangles, and nothing of the monster shows while the lid is shut', async (dir) => {
    const mimic = await read('enemy:mimic', dir), chest = await read('prop:ironChest', dir)
    const all = Array.from({ length: mimic.index.length / 3 }, (_, t) => t)
    const shell = all.filter(t => ['body', 'lid'].includes(boneOf(mimic, t)))
    expect(shell.length).toBeLessThan(all.length)
    expect(chest.index.length / 3).toBe(shell.length)
    expect(shell.map(t => triOf(mimic, t))).toEqual(shell.map((_, t) => triOf(chest, t)))
    const shut = all.filter(t => boneOf(mimic, t) !== 'tongue')
    expect(mawSeen(shut.map(t => triOf(mimic, t)), i => !['body', 'lid'].includes(boneOf(mimic, shut[i]!)), 0.006)).toEqual([])
  })

  it('wears the chest\'s colours', () => expect(FINE_PALETTE['enemy:mimic']).toEqual(FINE_PALETTE['prop:ironChest']))
})
