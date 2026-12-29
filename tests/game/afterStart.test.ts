import { afterEach, describe, expect, it, vi } from 'vitest'
import { __resetAfterStart, afterStart, playerPlays } from '@/game/afterStart'

/** #315-2: what nobody needs in the first minute waits until the player plays. */
describe('loads that wait for the player', () => {
  afterEach(__resetAfterStart)
  it('nothing is fetched before play, everything once it begins, later asks at once', () => {
    const got: string[] = []
    afterStart(() => got.push('music'))
    afterStart(() => { throw new Error('offline') })
    afterStart(() => got.push('cast'))
    expect(got).toEqual([])
    playerPlays()
    expect(got).toEqual(['music', 'cast'])
    playerPlays()
    afterStart(() => got.push('late'))
    expect(got).toEqual(['music', 'cast', 'late'])
  })
  it('a refused load is no unhandled error', async () => {
    const seen = vi.fn()
    process.on('unhandledRejection', seen)
    afterStart(() => Promise.reject(new Error('offline')))
    playerPlays()
    await new Promise(r => setTimeout(r, 10))
    process.off('unhandledRejection', seen)
    expect(seen).not.toHaveBeenCalled()
  })
})
