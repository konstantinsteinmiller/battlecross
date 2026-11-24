// @vitest-environment jsdom
// Loot that is felt (roadmap #5), the UI half: a new find goes on straight
// from the result screen ("Equip" → "Equipped", disabled while the hero is
// too low), and the green "better" arrow shows on the result, in the bag's
// grid and on the socket the bag has something better for.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { drainAndResetModules, drainPersist, holdGameState } from '../stubs/drainPersist'

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k}:${JSON.stringify(p)}` : k), te: () => false }) }))
vi.mock('@/game/engine/app', () => ({ app: { mode: null, setMode() {}, setWanted() {}, setSuspended() {}, renderOnce() {} } }))
vi.mock('@/game/engine/quality', () => ({ sceneQuality: () => 'low' }))
vi.mock('@/use/usePortalLeaderboard', () => ({ joinPortalBoard: async () => {}, reportPortalBest: async () => {} }))
vi.mock('@/use/useLeaderboard', () => ({ reportRun: async () => {}, reportLadder: async () => {} }))
vi.mock('@/use/useAds', () => ({ showMidgameAd: async () => {} }))
vi.mock('@/use/useAdGate', () => ({ canShowInterstitial: () => false, markInterstitialShown: () => {}, canOfferReward: { value: false }, isRewardGated: false, adInFlight: { value: false }, claimReward: async () => false }))
vi.mock('@/utils/pokiPlugin', () => ({ pokiMeasure: () => {} }))
vi.mock('@/use/useCrazyGames', () => ({ triggerHappytime: () => {} }))

type P = typeof import('@/game/state/profile')
type F = typeof import('@/game/flow')
let p: P
let f: F
let w: VueWrapper | null = null

// The modal measures its header; jsdom has no ResizeObserver.
globalThis.ResizeObserver ??= class { observe(): void {} unobserve(): void {} disconnect(): void {} } as unknown as typeof ResizeObserver

const $ = <T extends Element = HTMLElement>(sel: string): T | null => document.querySelector<T>(sel)
const $$ = (sel: string): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(sel)]

const showResults = async (items: string[]): Promise<void> => {
  for (const id of items) p.gainItem(id)
  f.flow.results = {
    node: 'plains' as never, outcome: 'victory', xp: 10, gold: 5, goldLost: 0, kills: 3,
    items: items.map(id => ({ id, added: true, gold: 0 })),
    levelBefore: p.profile.level, levelAfter: p.profile.level, seconds: 60, firstClear: false, unlocked: [], waves: 0
  }
  f.flow.modal = 'results'
  const ResultsModal = (await import('@/components/modals/ResultsModal.vue')).default
  // The rank badge reads the live board: not this spec's business.
  w = mount(ResultsModal, { attachTo: document.body, global: { stubs: { RankBadge: true } } })
  await nextTick()
}

beforeEach(async () => {
  drainAndResetModules()
  await holdGameState()
  p = await import('@/game/state/profile')
  f = await import('@/game/flow')
  p.initProfile()
})
afterEach(() => {
  w?.unmount()
  w = null
  document.body.innerHTML = ''
  drainPersist()
})

describe('the result screen', () => {
  it('equips a new find on the spot and says so', async () => {
    p.profile.level = 6
    await showResults(['ironBroadsword'])
    const row = $$('.loot')[0]!
    // Better than the rusted sword the hero starts with.
    expect(row.querySelector('.loot__up')).toBeTruthy()
    const btn = row.querySelector<HTMLButtonElement>('.loot__act button:not([data-inspect])')!
    expect(btn.disabled).toBe(false)
    btn.click()
    await nextTick()
    expect(p.profile.inv.equipped.main).toBe('ironBroadsword')
    expect(row.querySelector('.loot__done')?.textContent).toContain('results.equipped')
    expect(row.querySelector('.loot__act button:not([data-inspect])')).toBeNull()
    expect(row.querySelector('.loot__up')).toBeNull()
  })

  it('inspects a find: an enlarged card with its changes against the worn piece', async () => {
    p.profile.level = 6
    await showResults(['ironBroadsword'])
    expect($('[data-inspect-card]')).toBeNull()
    $<HTMLButtonElement>('.loot__act [data-inspect]')!.click()
    await nextTick()
    expect($('[data-inspect-card] .item-card')).toBeTruthy()
    $<HTMLButtonElement>('.loot__act [data-inspect]')!.click()
    await nextTick()
    expect($('[data-inspect-card]')).toBeNull()
  })

  it('an opened find is not shown twice: the slip keeps its icon, name and buttons in one row, the card has what it gives and no second frame', async () => {
    p.profile.level = 6
    await showResults(['ironBroadsword'])
    const row = $$('.loot')[0]!
    expect(row.querySelector('.loot__name')).toBeTruthy()
    $<HTMLButtonElement>('.loot__act [data-inspect]')!.click()
    await nextTick()
    // The row does not change when it opens: the icon, the name and the buttons stay where they were.
    expect(row.querySelector('.loot__name')).toBeTruthy()
    expect(row.querySelector('.loot__icon')).toBeTruthy()
    expect(row.querySelector('[data-inspect-card] .item-card__name')).toBeNull()
    expect(row.querySelector('[data-inspect-card] .item-card__kind')).toBeTruthy()
    expect(row.querySelector('[data-inspect-card] .item-card')!.classList.contains('is-flat')).toBe(true)
    expect(row.querySelector('.loot__act [data-inspect]')).toBeTruthy()
  })

  it('a find for an empty slot shows each number it gives as a green gain', async () => {
    p.profile.level = 6
    const { ITEM_BY_ID } = await import('@/game/data/items')
    const piece = Object.values(ITEM_BY_ID).find(i => i.slot === 'hands' && i.mods && Object.keys(i.mods).length >= 2)!
    expect(p.profile.inv.equipped.hands).toBeFalsy()
    await showResults([piece.id])
    $<HTMLButtonElement>('.loot__act [data-inspect]')!.click()
    await nextTick()
    expect($$('[data-inspect-card] .delta.is-up').length).toBeGreaterThanOrEqual(2)
    expect($$('[data-inspect-card] .delta.is-down')).toHaveLength(0)
  })

  it('equips a find above the hero\'s level at once (#98)', async () => {
    p.profile.level = 1
    await showResults(['ironBroadsword'])
    const btn = $<HTMLButtonElement>('.loot__act button:not([data-inspect])')!
    expect(btn.disabled).toBe(false)
    btn.click()
    await nextTick()
    expect(p.profile.inv.equipped.main).toBe('ironBroadsword')
  })
})

describe('the bag', () => {
  it('marks a better piece in the grid, and the socket it would improve', async () => {
    p.profile.level = 6
    p.gainItem('ironBroadsword')
    f.flow.modal = 'inventory'
    const HeroBook = (await import('@/components/screens/hero/HeroBook.vue')).default
    w = mount(HeroBook, { attachTo: document.body })
    await nextTick()
    expect($('.bag__grid [data-item="ironBroadsword"] .item-cell__up')).toBeTruthy()
    // What is worn gets no arrow.
    expect($('.bag__grid [data-item="rustedShortsword"] .item-cell__up')).toBeNull()
    expect($('.doll__socket[data-slot="main"] .doll__up')).toBeTruthy()
    expect($('.doll__socket[data-slot="body"] .doll__up')).toBeNull()
    p.equipItem('ironBroadsword')
    await nextTick()
    expect($('.doll__socket[data-slot="main"] .doll__up')).toBeNull()
  })
})
