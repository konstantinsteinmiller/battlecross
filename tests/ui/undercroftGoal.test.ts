// @vitest-environment jsdom
// One badge for every objective (owner, 2026-12-14: the Undercroft and the siege of the Hollows' gate each said their step on a dark
// banner of their own make, where the tutorial's is a parchment chip). The chip says a set piece's step too: the Undercroft's line
// (the stash says what to do there, owner 2026-12-10: open its chests, counted, then on down the tunnel), the siege's with its towers.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (k: string, p?: Record<string, unknown>) => (p && 'n' in p && k.startsWith('assault.') ? `${k}:${p.n}` : k) }) }))
vi.mock('@/game/audio/sfx', () => ({ sfx: () => {} }))

import GoalTracker from '@/components/hud/GoalTracker.vue'
import UndercroftHud from '@/components/hud/UndercroftHud.vue'
import AssaultHud from '@/components/hud/AssaultHud.vue'
import { underHud } from '@/game/state/underHud'
import { assaultHud } from '@/game/state/assaultHud'
import { hud } from '@/game/state/hud'
import { flow } from '@/game/flow'
import { onboard } from '@/game/coach/state'
import { STASH_CHESTS } from '@/game/sim/undercroft'
import en from '@/i18n/locales/en'

beforeEach(() => {
  flow.modal = ''
  flow.talk = null as never
  flow.loading = false as never
  flow.screen = 'zone' as never
  hud.bossKey = ''
  onboard.goal = { id: 'clear', n: 0, of: 0 }
  Object.assign(assaultHud, { active: false, phase: 'play', towers: 2, sally: false, foes: 0 })
  Object.assign(underHud, { active: true, phase: 'stash', chests: 0, thieves: false, station: false, riding: false, canRide: false, hopStop: false, afoot: false })
})

const chip = (w: ReturnType<typeof mount>) => w.get('button.goal')
const line = (w: ReturnType<typeof mount>) => chip(w).get('.goal__text').text()
const count = (w: ReturnType<typeof mount>) => (chip(w).find('[data-goal-count]').exists() ? chip(w).get('[data-goal-count]').text() : '')

describe('the Undercroft says its step on the objective badge', () => {
  it('the stash: a chest icon and the count on the pill, then the thieves, then on down the tunnel', async () => {
    const w = mount(GoalTracker)
    expect(line(w)).toBe('under.goal.stash')
    expect(count(w)).toBe(`0/${STASH_CHESTS}`)
    expect(chip(w).attributes('data-goal')).toBe('under.stash')
    underHud.chests = 2
    await nextTick()
    expect(count(w)).toBe(`2/${STASH_CHESTS}`)
    underHud.chests = STASH_CHESTS
    underHud.thieves = true
    await nextTick()
    expect(line(w)).toBe('under.goal.thieves')
    expect(count(w)).toBe('')
    expect(chip(w).classes()).toContain('is-foe')
    underHud.thieves = false
    await nextTick()
    expect(line(w)).toBe('under.goal.stashDone')
  })

  it('the waiting train asks him aboard; a hero who walks on down the rails is told to follow them', async () => {
    Object.assign(underHud, { phase: 'corridor', station: true })
    const w = mount(GoalTracker)
    expect(line(w)).toBe('under.goal.ride')
    underHud.afoot = true
    await nextTick()
    expect(line(w)).toBe('under.goal.rails')
    // On foot into the stash: the stash's own step, like a rider's.
    Object.assign(underHud, { phase: 'stash', station: false })
    await nextTick()
    expect(line(w)).toBe('under.goal.stash')
  })

  it('no badge at the hop lesson\'s stop; in the arena the zone\'s goal names the Bore Mole, then the way out', async () => {
    underHud.hopStop = true
    const w = mount(GoalTracker)
    expect(w.find('button.goal').exists()).toBe(false)
    Object.assign(underHud, { hopStop: false, phase: 'warden' })
    await nextTick()
    expect(line(w)).toBe('goal.boss')
    underHud.phase = 'done'
    await nextTick()
    expect(line(w)).toBe('goal.exit')
  })

  it('the overlay keeps no banner of its own', () => {
    const w = mount(UndercroftHud)
    expect(w.find('.under__goal').exists()).toBe(false)
  })

  it('the English lines say what to do (the count is the pill\'s)', () => {
    const g = (en as unknown as { under: { goal: Record<string, string> } }).under.goal
    expect(g.stash).toMatch(/^Open /)
    expect(g.stash).not.toMatch(/\{n\}/)
    expect(g.stashDone).toMatch(/Follow the tunnel/)
    expect(g.rails).toMatch(/rails/)
  })
})

describe('the siege of the Hollows\' gate says its step on the objective badge', () => {
  beforeEach(() => { underHud.active = false; Object.assign(assaultHud, { active: true, phase: 'play', towers: 2 }) })

  it('the goal with its two towers, drawn; a fallen one is rubble under a tick', async () => {
    const w = mount(GoalTracker)
    expect(line(w)).toBe('assault.goal')
    expect(chip(w).findAll('.goal__tower')).toHaveLength(2)
    expect(chip(w).findAll('.goal__tower.is-down')).toHaveLength(0)
    assaultHud.towers = 1
    await nextTick()
    expect(chip(w).findAll('.goal__tower.is-down')).toHaveLength(1)
  })

  it('the sally counts the guards left; the breach says the gate is open; the opening film has no badge', async () => {
    Object.assign(assaultHud, { sally: true, foes: 4 })
    const w = mount(GoalTracker)
    expect(line(w)).toBe('assault.sally:4')
    expect(chip(w).find('.goal__towers').exists()).toBe(false)
    Object.assign(assaultHud, { sally: false, phase: 'breach' })
    await nextTick()
    expect(line(w)).toBe('assault.breach')
    assaultHud.phase = 'panorama'
    await nextTick()
    expect(w.find('button.goal').exists()).toBe(false)
  })

  it('the overlay keeps no banner of its own', () => {
    const w = mount(AssaultHud, { global: { stubs: { SkipButton: true } } })
    expect(w.find('.assault__goal').exists()).toBe(false)
  })
})

describe('who is to be beaten shows his face', () => {
  beforeEach(() => { underHud.active = false; flow.screen = 'town' as never })

  it('the Goblin King\'s portrait on "Defeat the Goblin King"', () => {
    onboard.goal = { id: 'king' }
    const w = mount(GoalTracker)
    expect(chip(w).classes()).toContain('has-face')
    expect(chip(w).find('.goal__face').exists()).toBe(true)
  })

  it('a goal without a foe keeps its glyph', () => {
    onboard.goal = { id: 'chest' }
    const w = mount(GoalTracker)
    expect(chip(w).classes()).not.toContain('has-face')
  })
})
