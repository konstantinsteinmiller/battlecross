import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { stalled } from '@/utils/stalled'

/** The first scene builds its own copy only when the preparing hangs, never because the device is slow (#315). */
describe('a preparing that hangs, told from one that is slow', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })
  const watch = (last: () => number): { s: ReturnType<typeof stalled>; out: () => boolean } => {
    let over = false
    const s = stalled(last, 20_000)
    void s.done.then(() => { over = true })
    return { s, out: () => over }
  }
  it('waits as long as it gets on', async () => {
    let last = 0
    const w = watch(() => last)
    for (let i = 0; i < 12; i++) { await vi.advanceTimersByTimeAsync(15_000); last = performance.now() }
    expect(w.out()).toBe(false)
    await vi.advanceTimersByTimeAsync(20_100)
    expect(w.out()).toBe(true)
  })
  it('gives up when nothing ever moves, and not after it was told to stop', async () => {
    const hung = watch(() => 0)
    const ended = watch(() => 0)
    ended.s.stop()
    await vi.advanceTimersByTimeAsync(20_100)
    expect(hung.out()).toBe(true)
    expect(ended.out()).toBe(false)
  })
})
