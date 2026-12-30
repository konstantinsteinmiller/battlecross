import { gzipSync } from 'node:zlib'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { packSculpts, unpackGently, unpackSculpts } from '@/game/gfx/sculpt/pack'
import type { SculptGeo } from '@/game/gfx/sculpt/partGeo'
import { readPack, unzipped } from '@/game/gfx/sculpt/readPack'

const tri = (id: string): SculptGeo => ({
  id, joints: ['root'], pos: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), role: new Float32Array(3), shade: new Float32Array([1, 1, 1]), col: new Float32Array(9).fill(1),
  joint: new Uint16Array(12), weight: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]), index: new Uint32Array([0, 1, 2]), mat: new Uint8Array(1)
} as unknown as SculptGeo)

/** Poki's server unpacks our gzipped model files by itself: nobody there ever saw a sculpt (playtest of 2026-12-30). */
describe('a file of sculpts, however the host hands it over', () => {
  const plain = packSculpts([['enemy-a', tri('enemy-a')], ['enemy-b', tri('enemy-b')]])
  afterEach(() => { vi.unstubAllGlobals() })

  it('is read packed as we ship it, and unpacked as Poki serves it', async () => {
    for (const served of [new Uint8Array(gzipSync(plain)), plain]) {
      expect([...await unzipped(served)]).toEqual([...plain])
      vi.stubGlobal('fetch', async () => new Response(served as BodyInit))
      expect([...unpackSculpts(await readPack('first.bin')).keys()]).toEqual(['enemy-a', 'enemy-b'])
    }
  })

  it('nobody unpacks a model file any other way', async () => {
    const { readdirSync, readFileSync } = await import('node:fs')
    const files = (readdirSync('src', { recursive: true }) as string[]).filter(f => /\.(ts|vue)$/.test(f) && readFileSync(`src/${f}`, 'utf8').includes('new DecompressionStream'))
    expect(files.map(f => f.replace(/\\/g, '/'))).toEqual(['game/gfx/sculpt/readPack.ts'])
  })

  it('read in steps, it is the same', async () => {
    let asked = 0
    expect(await unpackGently(plain, () => { asked++ })).toEqual(unpackSculpts(plain))
    expect(asked).toBe(2)
  })
})
