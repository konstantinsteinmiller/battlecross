import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Scene, PerspectiveCamera, SkinnedMesh, type Material, type Mesh, type ShaderMaterial, type WebGLRenderer } from 'three'
import { createPacer } from '@/game/engine/slicer'
import { keepers, skinnedKeeper, warmPrograms } from '@/game/gfx/keepers'
import { rigToon, setCelOpacity, softenCel } from '@/game/gfx/cel'

/** Roadmap #312: nothing that play is sure to need is made while it is played. */
describe('work beside the game (#312)', () => {
  let frames: Array<() => void> = []
  beforeEach(() => {
    frames = []
    vi.stubGlobal('requestAnimationFrame', (f: () => void) => { frames.push(f); return frames.length })
  })
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

  it('stops at its budget and goes on only after the next frame', async () => {
    let now = 0
    vi.spyOn(performance, 'now').mockImplementation(() => now)
    const pace = createPacer(() => 4)
    now = 3
    expect(pace(), 'inside the budget').toBeUndefined()
    now = 5
    let on = false
    const wait = Promise.resolve(pace()).then(() => { on = true })
    await new Promise(r => setTimeout(r, 20))
    expect(on, 'no frame yet').toBe(false)
    expect(frames).toHaveLength(1)
    frames[0]!()
    await wait
    expect(on).toBe(true)
  })
  it('takes the same share of a slow device\'s long frames, not the same few milliseconds (#315)', async () => {
    let now = 0
    vi.spyOn(performance, 'now').mockImplementation(() => now)
    const pace = createPacer(() => 4, 0.15)
    // The first frame it waits for comes 100 ms after it began: from then on 15 ms of each.
    now = 5
    const wait = Promise.resolve(pace())
    now = 100
    frames[0]!()
    await wait
    now = 114
    expect(pace(), 'inside its share').toBeUndefined()
    now = 116
    expect(pace()).toBeInstanceOf(Promise)
  })
})

/** What three makes a program from, of what our materials differ in. */
const kind = (o: Mesh): string => {
  const m = o.material as ShaderMaterial
  return [o instanceof SkinnedMesh ? 'skin' : 'mesh', m.type, m.transparent, m.side, Object.keys(m.defines ?? {}).sort().join(), Object.keys(o.geometry.attributes).sort().join(), o.geometry.attributes.color?.itemSize].join('|')
}

describe('the programs kept alive (#312)', () => {
  it('holds a figure in every state it can be drawn in, for good', () => {
    const have = new Set((keepers().children as Mesh[]).map(kind))
    for (const soft of [true, false]) for (const see of [true, false]) {
      const m = rigToon()
      if (soft) softenCel(m)
      setCelOpacity(m, see ? 0.4 : 1)
      expect(have.has(kind(skinnedKeeper(m))), `soft ${soft}, see-through ${see}`).toBe(true)
    }
    expect(keepers(), 'made once').toBe(keepers())
  })

  it('compiles each and reads its uniforms back', async () => {
    const seen: Mesh[] = [], read: Material[] = []
    const r = {
      compile: (o: Mesh) => { seen.push(o); return new Set([o.material as Material]) },
      properties: { get: (m: Material) => ({ currentProgram: { getUniforms: () => { read.push(m) } } }) }
    } as unknown as WebGLRenderer
    await warmPrograms(r, keepers(), new PerspectiveCamera(), new Scene(), () => {})
    expect(seen).toHaveLength(keepers().children.length)
    expect(new Set(read).size).toBe(new Set(seen.map(o => o.material)).size)
  })
})
