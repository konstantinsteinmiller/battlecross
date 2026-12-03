// @vitest-environment jsdom
// The goal chip: a tap on "spend your points" opens the hero sheet.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (k: string) => k }) }))
vi.mock('@/game/audio/sfx', () => ({ sfx: () => {} }))

import GoalTracker from '@/components/hud/GoalTracker.vue'
import { flow } from '@/game/flow'
import { onboard } from '@/game/coach/state'

beforeEach(() => {
  flow.modal = ''
  flow.talk = null as never
  flow.loading = false as never
  flow.screen = 'town' as never
})

describe('GoalTracker', () => {
  it('opens the character sheet when the points goal is tapped', async () => {
    onboard.goal = { id: 'points', n: 7, of: 0 }
    const w = mount(GoalTracker)
    await w.get('button.goal').trigger('click')
    expect(flow.modal).toBe('character')
  })
  it('opens the skills sheet for the learn goal, and never over another window', async () => {
    onboard.goal = { id: 'learn' }
    const w = mount(GoalTracker)
    flow.modal = 'shop' as never
    await w.get('button.goal').trigger('click')
    expect(flow.modal).toBe('shop')
  })
})

describe('the top badge breathes ("Quest UI is blocking the view")', () => {
  beforeEach(() => { vi.useFakeTimers(); flow.screen = 'zone' as never })
  afterEach(() => vi.useRealTimers())
  const dimmed = (w: ReturnType<typeof mount>) => w.get('button.goal').classes().includes('is-dim')
  it('3 s at full strength, then 12 s at 0.3, round and round', async () => {
    onboard.goal = { id: 'rescue' }
    const w = mount(GoalTracker, { props: { breathe: true } })
    await vi.advanceTimersByTimeAsync(2900)
    expect(dimmed(w)).toBe(false)
    await vi.advanceTimersByTimeAsync(200)
    expect(dimmed(w)).toBe(true)
    await vi.advanceTimersByTimeAsync(11800)
    expect(dimmed(w)).toBe(true)
    await vi.advanceTimersByTimeAsync(300)
    expect(dimmed(w)).toBe(false)
    await vi.advanceTimersByTimeAsync(3000)
    expect(dimmed(w)).toBe(true)
  })
  it('a new goal or a goal reached brings it back at once, for its 3 s', async () => {
    onboard.goal = { id: 'rescue' }
    const w = mount(GoalTracker, { props: { breathe: true } })
    await vi.advanceTimersByTimeAsync(5000)
    expect(dimmed(w)).toBe(true)
    onboard.goalN++
    await nextTick()
    expect(dimmed(w)).toBe(false)
    await vi.advanceTimersByTimeAsync(3100)
    expect(dimmed(w)).toBe(true)
    onboard.goalDoneN++
    await nextTick()
    expect(dimmed(w)).toBe(false)
  })
  it('back from a window it starts bright', async () => {
    onboard.goal = { id: 'rescue' }
    const w = mount(GoalTracker, { props: { breathe: true } })
    await vi.advanceTimersByTimeAsync(5000)
    flow.modal = 'shop' as never
    await nextTick()
    flow.modal = ''
    await nextTick()
    expect(dimmed(w)).toBe(false)
  })
  it("only the top badge breathes: the town's and the map's copies stay bright", async () => {
    onboard.goal = { id: 'rescue' }
    const w = mount(GoalTracker)
    await vi.advanceTimersByTimeAsync(20000)
    expect(dimmed(w)).toBe(false)
  })
})

describe('the way out on the chip (#268)', () => {
  it('after a win the chip says "Leave the area" beside the Leave button (it used to step aside)', () => {
    flow.screen = 'zone' as never
    onboard.goal = { id: 'exit' }
    const w = mount(GoalTracker)
    expect(w.find('button.goal').exists()).toBe(true)
    expect(w.get('.goal__text').text()).toBe('goal.exit')
  })
})
