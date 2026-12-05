// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { drainAndResetModules, drainPersist, holdGameState } from '../stubs/drainPersist'
import type { GoalCtx } from '@/game/coach/goal'
import type { FeatureCtx } from '@/game/coach/features'
import { UNDER_FLAG } from '@/game/data/undercroft'
import { KING_DONE_FLAG } from '@/game/data/assault'
import { FIRST_WOODS_EASE, firstVisitEase } from '@/game/coach/kitEase'

/**
 * #273: the road from Sunford to the Goblin King for a player who came up through the Undercroft; the bag lesson kept to the
 * Hollows' way in; and the Whispering Woods' first visit made softer.
 */

type P = typeof import('@/game/state/profile')
type G = typeof import('@/game/coach/goal')
let p: P
let g: G

beforeEach(async () => {
  drainAndResetModules()
  await holdGameState()
  p = await import('@/game/state/profile')
  p.initProfile()
  g = await import('@/game/coach/goal')
})
afterEach(() => { drainPersist(); vi.restoreAllMocks() })

const at = (screen: string, node: string, over: Partial<GoalCtx> = {}): GoalCtx => ({ screen, node, modal: '', quest: '', zone: null, ...over })

/** Up out of the Undercroft into Sunford: the plains won, the Bore Mole beaten, nothing to learn or spend, Bram met. */
const upInSunford = (): void => {
  p.clearNode('plains')
  p.clearNode('sunford')
  p.profile.world.flags.push(UNDER_FLAG)
  p.profile.gold = 0
  p.profile.tips[g.SMITH_MET_TIP] = true
}

describe('Sunford to the Goblin King (#273)', () => {
  it('the chip leads to Elder Mara, then says "Defeat the Goblin King", in town and on the map', () => {
    upInSunford()
    expect(g.kingTalkPending()).toBe(true)
    expect(g.nextGoal(at('town', 'sunford'))).toEqual({ id: 'mara' })
    // Her Goblin King topic heard (its quest hint is remembered).
    p.profile.world.said.push(g.KING_HINT)
    expect(g.kingGoalDue()).toBe(true)
    expect(g.nextGoal(at('town', 'sunford'))).toEqual({ id: 'king' })
    expect(g.nextGoal(at('map', 'sunford'))).toEqual({ id: 'king' })
  })

  it('once Mara has told of him the King comes before points and the smith (owner); the goal ends with him, or with the Hollows won', () => {
    upInSunford()
    p.profile.tips[g.SMITH_MET_TIP] = false
    p.profile.hero.points = 6
    // Before her word: Mara first, unspent points or not.
    expect(g.nextGoal(at('town', 'sunford'))).toEqual({ id: 'mara' })
    p.profile.world.said.push(g.KING_HINT)
    expect(g.nextGoal(at('town', 'sunford'))).toEqual({ id: 'king' })
    p.profile.hero.points = 0
    p.profile.tips[g.SMITH_MET_TIP] = true
    p.profile.world.flags.push(KING_DONE_FLAG)
    expect(g.kingGoalDue()).toBe(false)
    expect(g.nextGoal(at('town', 'sunford'))?.id).not.toBe('king')
  })

  it('without the Undercroft (the Bore Mole not beaten) the road stays as it was', () => {
    p.clearNode('plains')
    p.clearNode('sunford')
    p.profile.gold = 0
    p.profile.tips[g.SMITH_MET_TIP] = true
    p.profile.world.said.push(g.KING_HINT)
    expect(g.kingGoalDue()).toBe(false)
    expect(g.nextGoal(at('town', 'sunford'))).toEqual({ id: 'leave', place: 'hollows' })
  })
})

describe('the bag lesson belongs to the Hollows\' way in (#273)', () => {
  const ctx = (over: Partial<FeatureCtx> = {}): FeatureCtx => ({
    screen: 'town', modal: '', talk: '', talkPhase: 'idle', npcRole: '', trainerCls: '', node: 'sunford', family: 'touch',
    dom: { has: () => false, attr: () => null, all: () => [] }, ...over
  })

  it('in town the equip lesson waits until the Hollows have taught the bag; an open bag is still helped', async () => {
    const f = await import('@/game/coach/features')
    const { ITEMS } = await import('@/game/data/items')
    p.clearNode('plains')
    p.clearNode('sunford')
    p.profile.tips['reveal:bag'] = 1
    // A piece the hero can put on, better than what he wears.
    for (const it of ITEMS) {
      if (f.equipCandidate()) break
      p.gainItem(it.id)
      if (!f.equipCandidate()) p.profile.inv.items = p.profile.inv.items.filter(i => i !== it.id)
    }
    expect(f.equipCandidate()).not.toBeNull()
    expect(f.bagTaught()).toBe(false)
    expect(f.stepOf('equip', ctx())).toBeNull()
    expect(f.stepOf('equip', ctx({ screen: 'map', node: 'sunford' }))).toBeNull()
    expect(f.stepOf('equip', ctx({ modal: 'inventory' }))).not.toBeNull()
    p.profile.tips[f.BAG_TIP] = true
    expect(f.stepOf('equip', ctx())).toEqual({ kind: 'tap', at: '[data-coach="menu-inventory"]', here: false })
  })

  it('the Hollows won without the lightbox count as taught', async () => {
    const f = await import('@/game/coach/features')
    p.clearNode('hollows')
    expect(f.bagTaught()).toBe(true)
  })
})

describe('the Whispering Woods\' first visit (#273)', () => {
  it('a fifth softer on the first visit only, never once won, and nowhere else', () => {
    expect(FIRST_WOODS_EASE).toEqual({ dmg: 0.8, hp: 0.8 })
    expect(firstVisitEase('woods', 1, false)).toEqual(FIRST_WOODS_EASE)
    expect(firstVisitEase('woods', 2, false)).toBeNull()
    expect(firstVisitEase('woods', 1, true)).toBeNull()
    expect(firstVisitEase('hollows', 1, false)).toBeNull()
    expect(firstVisitEase(undefined, 1, false)).toBeNull()
  })
})
