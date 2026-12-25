import { beforeAll, describe, expect, it } from 'vitest'
import type { KitParts } from '@/game/gfx/sculpt/kit'
import { checkSculpt } from '@/game/gfx/sculpt/verify'
import { dressed, kitCover, readKitFile } from './sculptKitCast'

// Every part of the kit through every animation, on the fewest people who wear them all (two files, so they run side by side).
let kit: KitParts
beforeAll(async () => { kit = await readKitFile('low') }, 60_000)

describe('no part of the kit tears in any animation, second half', () => {
  it.each(kitCover().filter((_, i) => i % 2 === 1).map(d => [d.id, d] as const))('%s', (_id, d) => {
    const { bones, geo, opts } = dressed(d, kit)
    expect(checkSculpt(d.c, d.look, geo, bones, Infinity, opts).filter(x => !x.ok).map(x => `${x.id}: ${x.note}`)).toEqual([])
  }, 60_000)
})
