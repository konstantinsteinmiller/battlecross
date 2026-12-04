// @vitest-environment jsdom
// The training run (roadmap #263): its two doors (the typed word, thirty taps in a row on the mute button), that it keeps
// nothing anywhere a page could read it back, the road it takes (each place twice, a place back after falls in a row), the
// result screen it counts, and the Dexterity it shops for.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { drainAndResetModules, drainPersist, holdGameState } from '../stubs/drainPersist'

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (k: string) => k, te: () => false }) }))
vi.mock('@/game/engine/app', () => ({ app: { mode: null, setMode() {}, setWanted() {}, setSuspended() {}, renderOnce() {} } }))
vi.mock('@/game/engine/quality', () => ({ sceneQuality: () => 'low' }))
vi.mock('@/use/usePortalLeaderboard', () => ({ joinPortalBoard: async () => {}, reportPortalBest: async () => {} }))
vi.mock('@/use/useLeaderboard', () => ({ reportRun: async () => {}, reportLadder: async () => {} }))
vi.mock('@/use/useAds', () => ({ showMidgameAd: async () => {} }))
vi.mock('@/use/useAdGate', () => ({ canShowInterstitial: () => false, markInterstitialShown: () => {}, canOfferReward: { value: false }, isRewardGated: false, adInFlight: { value: false }, claimReward: async () => false }))
vi.mock('@/utils/pokiPlugin', () => ({ pokiMeasure: () => {} }))
vi.mock('@/use/useCrazyGames', () => ({ triggerHappytime: () => {} }))
globalThis.ResizeObserver ??= class { observe(): void {} unobserve(): void {} disconnect(): void {} } as unknown as typeof ResizeObserver

type A = typeof import('@/game/autopilot')
type D = typeof import('@/use/useAutopilotDoor')
let a: A
let d: D
let removeDoor: (() => void) | null = null

beforeEach(async () => {
  drainAndResetModules()
  await holdGameState()
  const p = await import('@/game/state/profile')
  p.initProfile()
  a = await import('@/game/autopilot')
  d = await import('@/use/useAutopilotDoor')
  d.__resetMuteTaps()
})
afterEach(() => {
  a.stopAutopilot()
  removeDoor?.()
  removeDoor = null
  document.body.innerHTML = ''
  vi.useRealTimers()
  drainPersist()
})

const type = (word: string): void => {
  for (const key of word) window.dispatchEvent(new KeyboardEvent('keydown', { key }))
}

describe('the doors', () => {
  it('thirty taps in a row on the mute button switch it on, and thirty more off', () => {
    const btn = document.createElement('button')
    document.body.append(btn)
    removeDoor = d.installAutopilotDoor()
    const tap = (now: number): boolean => {
      btn.dispatchEvent(new Event('pointerdown', { bubbles: true }))
      return d.muteTap({ currentTarget: btn } as unknown as Event, now)
    }
    for (let i = 0; i < d.MUTE_TAPS - 1; i++) expect(tap(1000 + i * 150)).toBe(false)
    expect(a.autopilotOn()).toBe(false)
    expect(tap(1000 + 29 * 150)).toBe(true)
    expect(a.autopilotOn()).toBe(true)
    for (let i = 0; i < d.MUTE_TAPS; i++) tap(10_000 + i * 150)
    expect(a.autopilotOn()).toBe(false)
  })

  it('a tap anywhere else, a key, or a long pause starts the count again', () => {
    const btn = document.createElement('button')
    const other = document.createElement('div')
    document.body.append(btn, other)
    removeDoor = d.installAutopilotDoor()
    const tap = (now: number): boolean => {
      btn.dispatchEvent(new Event('pointerdown', { bubbles: true }))
      return d.muteTap({ currentTarget: btn } as unknown as Event, now)
    }
    for (let i = 0; i < 20; i++) tap(1000 + i * 100)
    other.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    for (let i = 0; i < 20; i++) expect(tap(5000 + i * 100)).toBe(false)
    type('x')
    for (let i = 0; i < 20; i++) expect(tap(9000 + i * 100)).toBe(false)
    for (let i = 0; i < 10; i++) expect(tap(9000 + 20 * 100 + d.TAP_GAP_MS + 1 + i * 100)).toBe(false)
    expect(a.autopilotOn()).toBe(false)
  })

  it('the typed word switches it on and off; the cheat menu\'s word does not', () => {
    removeDoor = d.installAutopilotDoor()
    type('cmonc')
    expect(a.autopilotOn()).toBe(false)
    type('cmpnc')
    expect(a.autopilotOn()).toBe(true)
    type('cmpnc')
    expect(a.autopilotOn()).toBe(false)
  })

  it('keeps nothing a page could read back: no storage key, no window property, no element', () => {
    const local = Object.keys(localStorage).sort()
    const session = Object.keys(sessionStorage).sort()
    const props = new Set(Object.keys(window))
    const nodes = document.body.innerHTML
    removeDoor = d.installAutopilotDoor()
    type('cmpnc')
    expect(a.autopilotOn()).toBe(true)
    expect(Object.keys(localStorage).sort()).toEqual(local)
    expect(Object.keys(sessionStorage).sort()).toEqual(session)
    expect(Object.keys(window).filter(k => !props.has(k))).toEqual([])
    expect(document.body.innerHTML).toBe(nodes)
  })

  it('the release stub has neither door', async () => {
    const stub = await import('../../src/use/useAutopilotDoor.stub')
    expect(stub.muteTap()).toBe(false)
    stub.installAutopilotDoor()()
  })
})

describe('the road', () => {
  it('each place twice, in order, to the Ashen Crags; a farm comes first', () => {
    expect(a.ROUTE).toEqual(['plains', 'hollows', 'woods', 'outskirts', 'crags'])
    expect(a.RUNS).toBe(2)
    expect(a.nextOnRoad({})).toBe('plains')
    expect(a.nextOnRoad({ plains: 1 })).toBe('plains')
    expect(a.nextOnRoad({ plains: 2 })).toBe('hollows')
    expect(a.nextOnRoad({ plains: 2, hollows: 2 })).toBe('woods')
    expect(a.nextOnRoad({ plains: 2, hollows: 2, woods: 2, outskirts: 2 })).toBe('crags')
    expect(a.nextOnRoad({ plains: 2, hollows: 2, woods: 2, outskirts: 2, crags: 2 })).toBe('')
    expect(a.nextOnRoad({ plains: 2, hollows: 1 }, 'plains')).toBe('plains')
  })

  it('counts a won result screen once, looks at it a few seconds as a player does, spends every point on Dexterity, and moves on', async () => {
    vi.useFakeTimers()
    const f = await import('@/game/flow')
    const p = await import('@/game/state/profile')
    p.profile.hero.points = 5
    const dex = p.profile.hero.attrs.dex
    a.startAutopilot()
    f.flow.results = { node: 'plains', outcome: 'victory', xp: 0, gold: 0, goldLost: 0, kills: 0, items: [], levelBefore: 1, levelAfter: 1, seconds: 60, firstClear: false } as never
    f.flow.modal = 'results'
    // Counted at once, but read before Continue (three seconds at the least).
    await vi.advanceTimersByTimeAsync(2500)
    expect(a.__autopilotState().wins).toEqual({ plains: 1 })
    expect(f.flow.modal).toBe('results')
    await vi.advanceTimersByTimeAsync(6500)
    expect(a.__autopilotState().wins).toEqual({ plains: 1 })
    expect(p.profile.hero.points).toBe(0)
    expect(p.profile.hero.attrs.dex).toBe(dex + 5)
    expect(f.flow.modal).not.toBe('results')
  })

  it('falls in a row at a place send it back a place for one more win', async () => {
    vi.useFakeTimers()
    const f = await import('@/game/flow')
    a.startAutopilot()
    for (let i = 0; i < 3; i++) {
      f.flow.results = { node: 'hollows', outcome: 'defeat', xp: 0, gold: 0, goldLost: 0, kills: 0, items: [], levelBefore: 3, levelAfter: 3, seconds: 60, firstClear: false } as never
      f.flow.modal = 'results'
      await vi.advanceTimersByTimeAsync(150)
      f.flow.modal = ''
    }
    expect(a.__autopilotState().farm).toBe('plains')
  })
})

describe('the shops', () => {
  it('offers only what raises the worn Dexterity, affordable and of his level, the biggest gain first', async () => {
    const p = await import('@/game/state/profile')
    const { ITEM_BY_ID } = await import('@/game/data/items')
    p.profile.gold = 1_000_000
    p.profile.level = 20
    const deals = a.dexDeals('sunford')
    expect(deals.length).toBeGreaterThan(0)
    for (const x of deals) {
      const it = ITEM_BY_ID[x.id]!
      expect(it.mods.dex ?? 0).toBeGreaterThan(0)
      expect(it.level).toBeLessThanOrEqual(20)
      expect(x.gain).toBeGreaterThan(0)
    }
    for (let i = 1; i < deals.length; i++) expect(deals[i - 1]!.gain).toBeGreaterThanOrEqual(deals[i]!.gain)
    p.profile.gold = 0
    expect(a.dexDeals('sunford')).toEqual([])
  })

  it('a town visit: two different townspeople at random, one of them a trainer or a trader with something for it', async () => {
    const p = await import('@/game/state/profile')
    const { TOWNS } = await import('@/game/data/zones')
    p.profile.gold = 1_000_000
    p.profile.level = 20
    const role = (id: string): string => TOWNS.sunford.npcs.find(n => n.id === id)!.role
    const seen = new Set<string>()
    for (let i = 0; i < 40; i++) {
      const plan = a.planTown('sunford')
      expect(plan.length).toBe(2)
      expect(plan[0]!.npc).not.toBe(plan[1]!.npc)
      const work = plan.filter(e => e.job !== 'chat')
      expect(work.length).toBe(1)
      expect(role(work[0]!.npc)).toBe(work[0]!.job === 'train' ? 'trainer' : 'shop')
      for (const e of plan) seen.add(e.npc)
    }
    // At random: more than the same two every time.
    expect(seen.size).toBeGreaterThan(3)
    // Nothing to buy or learn (no gold): two people to hear out.
    p.profile.gold = 0
    const idle = a.planTown('sunford')
    expect(idle.length).toBe(2)
    expect(idle.every(e => e.job === 'chat')).toBe(true)
  })

  it('a weapon worth buying is a main-hand weapon of his level that he can pay for, not one he owns', async () => {
    const p = await import('@/game/state/profile')
    const { TOWNS } = await import('@/game/data/zones')
    const { ITEM_BY_ID } = await import('@/game/data/items')
    const smith = TOWNS.sunford.npcs.find(n => n.id === 'sunfordSmith')!
    p.profile.gold = 1_000_000
    p.profile.level = 20
    const w = a.weaponDeal(smith)!
    expect(w).toBeTruthy()
    const it = ITEM_BY_ID[w.id]!
    expect(it.slot).toBe('main')
    expect(it.level).toBeLessThanOrEqual(20)
    p.profile.gold = 0
    expect(a.weaponDeal(smith)).toBeNull()
  })
})
