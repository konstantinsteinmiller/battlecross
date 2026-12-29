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
  it('goes by the save: the first place of the arc not won yet, to the Dread Fortress', async () => {
    const p = await import('@/game/state/profile')
    const plan = await import('@/game/bot/plan')
    expect(plan.ARC[0]).toBe('plains')
    expect(plan.ARC.at(-1)).toBe('fortress')
    expect(plan.nextPlace()).toBe('plains')
    p.profile.level = 30
    for (const z of plan.ARC) { expect(plan.nextPlace()).toBe(z); p.clearNode(z) }
    expect(plan.nextPlace()).toBe('')
    expect(plan.arcDone()).toBe(true)
  })

  it('never goes where the foes stand more than two levels above him: it gains the level in a place already won', async () => {
    const p = await import('@/game/state/profile')
    const plan = await import('@/game/bot/plan')
    for (const z of ['plains', 'hollows', 'woods', 'outskirts'] as const) p.clearNode(z)
    p.profile.level = 8
    expect(plan.nextPlace()).toBe('outskirts')
    p.profile.level = 9
    expect(plan.nextPlace()).toBe('crags')
    // A place it fell at asks for a level more.
    expect(plan.nextPlace({ crags: 10 })).not.toBe('crags')
  })

  it('counts a won result screen once, looks at it a few seconds as a player does, spends every point, Dexterity first, and moves on', async () => {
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
    expect(p.profile.hero.attrs.dex).toBeGreaterThanOrEqual(dex + 3)
    expect(f.flow.modal).not.toBe('results')
  })

  it('beaten twice at a place, it asks for a level more before it goes back', async () => {
    vi.useFakeTimers()
    const f = await import('@/game/flow')
    const p = await import('@/game/state/profile')
    p.profile.level = 3
    a.startAutopilot()
    for (let i = 0; i < 2; i++) {
      f.flow.results = { node: 'hollows', outcome: 'defeat', xp: 0, gold: 0, goldLost: 0, kills: 0, items: [], levelBefore: 3, levelAfter: 3, seconds: 60 + i, firstClear: false } as never
      f.flow.modal = 'results'
      await vi.advanceTimersByTimeAsync(150)
      f.flow.modal = ''
    }
    expect(a.__autopilotState().needs).toEqual({ hollows: 4 })
  })

  it('a save it has played posts no score', async () => {
    const p = await import('@/game/state/profile')
    expect(p.wasTrained()).toBe(false)
    a.startAutopilot()
    a.stopAutopilot()
    expect(p.wasTrained()).toBe(true)
  })

  it('its dice are its own: nothing of it draws on the game\'s', async () => {
    const { readFileSync } = await import('node:fs')
    for (const x of ['autopilot', 'bot/plan', 'bot/level']) expect(readFileSync(`src/game/${x}.ts`, 'utf8')).not.toContain('Math.random')
  })
})

describe('the shops', () => {
  it('offers only what beats what he wears, of his level and his purse, a Dexterity weapon before all else', async () => {
    const p = await import('@/game/state/profile')
    const plan = await import('@/game/bot/plan')
    const { TOWNS } = await import('@/game/data/zones')
    const { ITEM_BY_ID } = await import('@/game/data/items')
    p.profile.gold = 1_000_000
    p.profile.level = 20
    for (const t of Object.values(TOWNS)) for (const n of t.npcs) {
      const d = plan.deals(n)
      for (const x of d) {
        const it = ITEM_BY_ID[x.id]!
        expect(it.level).toBeLessThanOrEqual(20)
        expect(x.gain).toBeGreaterThan(0)
        if (it.slot === 'main') expect(it.weapon!.scale).toBe('dex')
      }
      if (d.some(x => x.slot === 'main')) expect(d[0]!.slot).toBe('main')
    }
    p.profile.gold = 0
    for (const n of TOWNS.sunford.npcs) expect(plan.deals(n)).toEqual([])
  })

  it('keeps the price of the next blade back from everything else', async () => {
    const p = await import('@/game/state/profile')
    const plan = await import('@/game/bot/plan')
    p.profile.level = 3
    p.profile.gold = 0
    const price = plan.reserve()
    expect(price).toBeGreaterThan(0)
    p.profile.gold = price - 1
    expect(plan.freeGold()).toBe(0)
    p.profile.gold = price
    expect(plan.business('sunford')[0]).toMatchObject({ npc: 'sunfordSmith', job: 'trade', rank: 0 })
  })

  it('finds the Windrunner as soon as Silverbridge is open: her test to take, then to hand in, then her lessons', async () => {
    const p = await import('@/game/state/profile')
    const plan = await import('@/game/bot/plan')
    p.profile.level = 8
    p.profile.inv.items.push('pickpocketsKnife')
    p.equipItem('pickpocketsKnife', 'main')
    expect(plan.windTalk()).toBe(false)
    p.clearNode('plains')
    p.clearNode('woods')
    expect(plan.business('silverbridge')[0]).toMatchObject({ npc: 'sbMasterWindrunner', job: 'wind' })
    expect(plan.shopTown('sunford')).toBe('silverbridge')
    // Been there since the last level: whatever is still open there waits for the next round.
    expect(plan.shopTown('silverbridge', new Set(['silverbridge']))).not.toBe('silverbridge')
    p.startErrand('windrunnerTest')
    expect(plan.windTalk()).toBe(false)
    expect(plan.wantedHerb()).toBe('swiftfern')
    p.countErrands({ node: 'outskirts', won: true, kills: { banditArcher: 8 } })
    p.addHerbs({ swiftfern: 2 })
    expect(plan.wantedHerb()).toBe('')
    expect(plan.windTalk()).toBe(true)
    p.completeErrand('windrunnerTest')
    p.profile.gold = 100_000
    expect(plan.business('silverbridge').some(b => b.job === 'train' && b.npc === 'sbMasterWindrunner')).toBe(true)
  })
})

describe('the build', () => {
  it('puts on the best Dexterity weapon of the bag, and the Dexterity skills in the slots of others', async () => {
    const p = await import('@/game/state/profile')
    const plan = await import('@/game/bot/plan')
    p.profile.level = 20
    p.profile.hero.attrs.dex = 60
    p.profile.inv.items.push('pickpocketsKnife', 'serpentsFang', 'ironBroadsword')
    p.profile.hero.learned.push('shieldSlam', 'shadowstep', 'starFan')
    p.profile.hero.active.fill('')
    p.profile.hero.active[0] = 'shieldSlam'
    plan.undress()
    plan.dressUp()
    expect(p.profile.inv.equipped.main).toBe('serpentsFang')
    expect(p.profile.hero.active).toContain('shadowstep')
    expect(p.profile.hero.active).toContain('starFan')
  })

  it('learns all three Dexterity schools of the arc, and nothing of another', async () => {
    const p = await import('@/game/state/profile')
    const plan = await import('@/game/bot/plan')
    const { SKILL_BY_ID, skillsOf } = await import('@/game/data/skills')
    p.profile.gold = 1_000_000
    p.profile.level = 30
    for (const k of Object.keys(p.profile.hero.attrs)) p.profile.hero.attrs[k as 'dex'] = 99
    for (const c of ['aegis', 'pyro', 'geo', ...plan.DEX_SCHOOLS]) while (plan.learnNext(c)) { /* all of it */ }
    for (const id of p.profile.hero.learned.filter(x => x !== 'shieldSlam')) expect(plan.suits(id)).toBe(true)
    for (const c of plan.DEX_SCHOOLS) for (const s of skillsOf(c)) if (!s.endgame && !s.capstone) expect(p.knows(s.id), s.id).toBe(true)
    expect(p.profile.hero.learned.every(id => !!SKILL_BY_ID[id])).toBe(true)
  })
})
