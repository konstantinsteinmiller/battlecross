import { describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { BARK_QUEUE_MAX, BARK_STALE_MS, barksWaiting, clearBarks, sayBark, takeBark } from '@/game/state/hud'

/**
 * Lines said over someone's head queue up (owner: the hero's monologue at the Goblin King's poster was cut off mid-sentence
 * by the next line as the group walked to the campfire). The next waits until the one up has been said to its end.
 */
describe('the bark queue', () => {
  it('keeps every line in order, the same line once, and drops one that waited too long', () => {
    clearBarks()
    sayBark(1, 'a')
    sayBark(2, 'b')
    sayBark(1, 'a')
    expect(barksWaiting()).toBe(2)
    expect(takeBark()?.key).toBe('a')
    expect(takeBark()?.key).toBe('b')
    expect(takeBark()).toBeNull()
    for (let i = 0; i < BARK_QUEUE_MAX + 2; i++) sayBark(1, `k${i}`)
    expect(barksWaiting()).toBe(BARK_QUEUE_MAX)
    clearBarks()
    const now = performance.now()
    const spy = vi.spyOn(performance, 'now').mockReturnValue(now)
    sayBark(1, 'old')
    spy.mockReturnValue(now + BARK_STALE_MS + 1)
    sayBark(1, 'new')
    expect(takeBark()?.key).toBe('new')
    spy.mockRestore()
  })

  it('a warning has a short shelf life: "Barrel ahead!" is not said once the barrel is under the wheels', () => {
    clearBarks()
    const now = performance.now()
    const spy = vi.spyOn(performance, 'now').mockReturnValue(now)
    sayBark(1, 'warning', 1800)
    sayBark(1, 'line')
    spy.mockReturnValue(now + 1700)
    expect(takeBark()?.key).toBe('warning')
    clearBarks()
    spy.mockReturnValue(now)
    sayBark(1, 'warning', 1800)
    sayBark(1, 'line')
    spy.mockReturnValue(now + 1900)
    expect(takeBark()?.key).toBe('line')
    spy.mockRestore()
    const zone = readFileSync('src/game/modes/zoneMode.ts', 'utf8')
    expect(zone).toContain('sayBark(e.unit, e.key, e.key === UNDER_LINES.barrel.key ? BARREL_SHOUT_MS : undefined)')
  })

  it('the layer takes the next line only when none is up, and holds one while its recording plays', () => {
    const src = readFileSync('src/components/hud/BossBarkLayer.vue', 'utf8')
    expect(src).toContain('const next = line.value ? null : takeBark()')
    expect(src).toContain('now.t >= now.dur && !speaking()')
    const heard = readFileSync('src/components/dialog/OverheardLayer.vue', 'utf8')
    expect(heard).toContain('!hud.barkUp) void speakLine')
  })
})
