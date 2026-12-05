// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { drainAndResetModules, drainPersist, holdGameState } from '../stubs/drainPersist'

/**
 * Finds go into the bag the moment they are found (owner, 2026-12-05: "why do I have to wait till the result screen to find items
 * in my inventory? I want to equip items directly when I find them"). The zone banks each find as it lands
 * (`ZoneMode.bankRunItems`); the visit's end counts those as given and lists them on the result screen as before.
 */
describe('a find is in the bag at once, and counted once', () => {
  type Flow = typeof import('@/game/flow')
  type P = typeof import('@/game/state/profile')
  type I = typeof import('@/game/data/items')
  let f: Flow
  let p: P
  let items: I
  beforeEach(async () => {
    drainAndResetModules()
    await holdGameState()
    vi.doMock('@/use/useLeaderboard', () => ({ reportRun: async () => {}, reportLadder: async () => {} }))
    vi.doMock('@/use/usePortalLeaderboard', () => ({ joinPortalBoard: async () => {}, reportPortalBest: async () => {} }))
    vi.doMock('@/game/engine/app', () => ({ app: { mode: null, setMode() {}, setWanted() {}, setSuspended() {}, renderOnce() {} } }))
    p = await import('@/game/state/profile')
    f = await import('@/game/flow')
    items = await import('@/game/data/items')
    p.initProfile()
    p.profile.stats.runs = 4
  })
  afterEach(() => { drainPersist() })

  it('a find banked during the visit is not given again (nor sold as a second copy) at its end, and still shows', async () => {
    const [a, b] = items.ITEMS.filter(it => !p.owns(it.id)).map(it => it.id)
    // `a` went into the bag as it was found; `b` was found in the visit's last moment, not banked yet.
    const r = p.gainItem(a!)
    expect(r.added).toBe(true)
    p.profile.gold = 0
    await f.bankVisit('victory', 'plains', {
      xp: 0, gold: 0, kills: 0, items: [a!, b!], itemsBanked: [{ id: a!, added: true, gold: 0 }], seconds: 30, waves: 0
    })
    expect(p.profile.inv.items.filter(id => id === a).length).toBe(1)
    expect(p.owns(b!)).toBe(true)
    expect(p.profile.gold).toBe(0)
    expect(f.flow.results!.items.map(x => x.id)).toEqual([a, b])
    expect(f.flow.results!.items.every(x => x.added)).toBe(true)
  })

  it('the zone banks its finds every HUD beat and before the visit is handed over', () => {
    const zone = readFileSync('src/game/modes/zoneMode.ts', 'utf8')
    expect(zone).toMatch(/private syncHud\(force: boolean\): void \{\s+this\.bankRunItems\(\)/)
    const flow = readFileSync('src/game/flow.ts', 'utf8')
    expect(flow).toMatch(/mode\.bankRunItems\(\)\s+mode\.bankRunGold\(\)/)
    expect(flow).toContain('itemsBanked: mode.bankedItems')
  })
})
