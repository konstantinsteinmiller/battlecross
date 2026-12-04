// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { drainAndResetModules, drainPersist, holdGameState } from '../stubs/drainPersist'
import type { GoalCtx, ZoneGoalState } from '@/game/coach/goal'
import type { FeatureCtx } from '@/game/coach/features'
import { xpToNext } from '@/game/data/progression'

/**
 * The next goal (roadmap #2), walked through a new player's whole first hour:
 * the dummy, the plains, the map, Sunford's trainer and the points, the road
 * to the Goblin Hollows, the King, the decision, the next place. And the
 * guided first town visit (roadmap #3): the way out is always there, and a
 * player who skips the trainer is not held to him.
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

const zone = (over: Partial<ZoneGoalState> = {}): ZoneGoalState =>
  ({ kind: 'zone', node: 'plains', done: 0, total: 3, boss: '', ended: '', dummy: false, wave: 0, waves: 8, ...over })
const at = (screen: string, node: string, over: Partial<GoalCtx> = {}): GoalCtx => ({ screen, node, modal: '', quest: '', zone: null, ...over })
const inZone = (z: Partial<ZoneGoalState>): GoalCtx => at('zone', z.node ?? 'plains', { zone: zone(z) })

describe('the next goal through the first hour', () => {
  it('fresh save → dummy → the plains, counted → the way out after the win', () => {
    expect(g.nextGoal(inZone({ dummy: true }))).toEqual({ id: 'dummy' })
    expect(g.nextGoal(inZone({}))).toEqual({ id: 'clear', place: 'plains', n: 0, of: 3 })
    expect(g.nextGoal(inZone({ done: 2 }))).toEqual({ id: 'clear', place: 'plains', n: 2, of: 3 })
    expect(g.nextGoal(inZone({ done: 3, ended: 'victory' }))).toEqual({ id: 'exit' })
    // The first visit's teachers are still caged (#177): freeing them is the goal, then the way out.
    expect(g.nextGoal(inZone({ done: 3, ended: 'victory', camp: 'cage' }))).toEqual({ id: 'rescue' })
    // Out of the cage, the teachers' free lesson is the goal (#180); learned, the way out.
    expect(g.nextGoal(inZone({ done: 3, ended: 'victory', camp: 'lesson' }))).toEqual({ id: 'campLesson' })
    expect(g.nextGoal(inZone({ done: 3, ended: 'victory', camp: '' }))).toEqual({ id: 'exit' })
    // The camp's teachers are out and a lesson is learned: the way out is to take them to town (the Leave key shows on a keyboard).
    expect(g.nextGoal(inZone({ done: 3, ended: 'victory', camp: '', teachers: true }))).toEqual({ id: 'accompany' })
    expect(g.GOAL_LESSON.accompany).toBe('exit')
    // A defeat goes to the result screen: no goal over it.
    expect(g.nextGoal(inZone({ ended: 'defeat' }))).toBeNull()
  })

  it('the first visit before the cage is open: "Find the prisoners", then in sight of it "Rescue…", and the road teacher waits (playtest of #261)', () => {
    expect(g.nextGoal(inZone({ done: 1, prisoners: 'find' }))).toEqual({ id: 'clear', place: 'plains', n: 1, of: 3, prisoners: 'find' })
    expect(g.nextGoal(inZone({ done: 2, prisoners: 'rescue' }))).toEqual({ id: 'clear', place: 'plains', n: 2, of: 3, prisoners: 'rescue' })
    // Nettle stands waiting after the first pack: while the cage waits she is not the goal.
    expect(g.nextGoal(inZone({ done: 1, mentor: true, prisoners: 'find' }))?.id).toBe('clear')
    // Elsewhere (no cage), as before: she is.
    expect(g.nextGoal(inZone({ done: 1, mentor: true }))).toEqual({ id: 'trainer' })
    // The boss up and fighting names the boss, the cage or not.
    expect(g.nextGoal(inZone({ done: 2, boss: 'banditChief', bossAwake: true, prisoners: 'rescue' }))?.id).toBe('boss')
    // A change of words pops the tracker.
    expect(g.goalSig({ id: 'clear', prisoners: 'find' })).not.toBe(g.goalSig({ id: 'clear', prisoners: 'rescue' }))
  })

  it('the map after the first win: to Sunford first (a town not yet walked into)', () => {
    p.clearNode('plains')
    expect(g.nextGoal(at('map', 'plains'))).toEqual({ id: 'travel', place: 'sunford' })
  })

  it('Sunford: a trainer while a skill can be learned → learn it → spend the points → leave for the Hollows', () => {
    p.clearNode('plains')
    p.clearNode('sunford')
    p.profile.gold = 120
    p.grantXp(xpToNext(1))
    expect(p.profile.hero.points).toBe(3)
    expect(g.teachersIn('sunford')).toContain('trainerPyro')
    expect(g.nextGoal(at('town', 'sunford'))).toEqual({ id: 'trainer' })
    expect(g.nextGoal(at('town', 'sunford', { modal: 'trainer' }))).toEqual({ id: 'learn' })
    expect(p.learnSkill('fireball')).toBe(true)
    expect(g.nextGoal(at('town', 'sunford'))).toEqual({ id: 'points', n: 3, of: 0 })
    p.spendPoint('int', 3)
    // Bram, Sunford's smith, until the hero has talked to him once (#playtest-weakspots round 2 #9).
    expect(g.nextGoal(at('town', 'sunford'))).toEqual({ id: 'smith' })
    p.profile.tips[g.SMITH_MET_TIP] = true
    expect(g.nextGoal(at('town', 'sunford'))).toEqual({ id: 'leave', place: 'hollows' })
  })

  it('the smith step is in Sunford only, and gone once the Hollows are won', () => {
    p.clearNode('plains')
    p.clearNode('sunford')
    p.profile.gold = 0
    expect(g.nextGoal(at('town', 'sunford'))).toEqual({ id: 'smith' })
    expect(g.nextGoal(at('map', 'sunford'))).toEqual({ id: 'travel', place: 'hollows' })
    p.clearNode('hollows')
    expect(g.smithPending()).toBe(false)
  })

  it('points he chose to keep (the sheet closed on some) do not hold him in town', () => {
    p.clearNode('plains')
    p.clearNode('sunford')
    p.profile.gold = 0
    p.grantXp(xpToNext(1))
    expect(g.nextGoal(at('town', 'sunford'))).toEqual({ id: 'points', n: 3, of: 0 })
    expect(g.nextGoal(at('town', 'sunford', { pointsKept: true }))).toEqual({ id: 'smith' })
  })

  it('no trainer goal where nothing can be learned (no gold, no level): straight on', () => {
    p.clearNode('plains')
    p.clearNode('sunford')
    p.profile.gold = 0
    expect(g.teachersIn('sunford')).toEqual([])
    p.profile.tips[g.SMITH_MET_TIP] = true
    expect(g.nextGoal(at('town', 'sunford'))).toEqual({ id: 'leave', place: 'hollows' })
  })

  it('a player who walks out on the trainer: the map points on; the trainer is back only in a town', () => {
    p.clearNode('plains')
    p.clearNode('sunford')
    p.profile.gold = 120
    expect(g.nextGoal(at('map', 'sunford'))).toEqual({ id: 'travel', place: 'hollows' })
    expect(g.nextGoal(at('town', 'sunford'))).toEqual({ id: 'trainer' })
  })

  it('the Hollows: its groups, then the King himself; his decision; then the next place', () => {
    for (const n of ['plains', 'sunford']) p.clearNode(n as 'plains')
    p.profile.hero.learned.push('fireball')
    const hollows = { node: 'hollows', total: 3, boss: 'goblinKing' }
    expect(g.bossOf(['goblinKing', 'goblin'])).toBe('goblinKing')
    expect(g.bossOf(['banditChief', 'bandit'])).toBe('')
    expect(g.nextGoal(inZone({ ...hollows, done: 1 }))).toEqual({ id: 'clear', place: 'hollows', n: 1, of: 3 })
    expect(g.nextGoal(inZone({ ...hollows, done: 2 }))).toEqual({ id: 'boss', foe: 'goblinKing', finale: true })
    // A branch's boss met off the road: beating him is the goal while he fights, not the King.
    expect(g.nextGoal(inZone({ ...hollows, done: 1, sideBoss: 'banditChief' }))).toEqual({ id: 'boss', foe: 'banditChief' })
    // Run straight into the King: he is the goal while he fights.
    expect(g.nextGoal(inZone({ ...hollows, done: 0, bossAwake: true }))).toEqual({ id: 'boss', foe: 'goblinKing', finale: true })
    // #playtest-weakspots #2: the finale's chain is one goal. Tusker leads; the King leaps off; once seen, the King stays the goal
    // (no "Beat Tusker" again while a goblin of theirs is left), and it is never a side boss.
    const chain = { node: 'hollows', total: 4, boss: 'tusker' }
    expect(g.nextGoal(inZone({ ...chain, done: 3, bossAwake: true, finaleFoe: 'tusker' }))).toEqual({ id: 'boss', foe: 'tusker', finale: true })
    expect(g.nextGoal(inZone({ ...chain, done: 3, bossAwake: true, finaleFoe: 'goblinKing' }))).toEqual({ id: 'boss', foe: 'goblinKing', finale: true })
    expect(g.nextGoal(inZone({ ...chain, done: 3, finaleFoe: 'goblinKing' }))).toEqual({ id: 'boss', foe: 'goblinKing', finale: true })
    p.clearNode('hollows')
    expect(g.nextGoal(at('zone', 'hollows', { quest: 'goblinKing', zone: zone({ ...hollows, done: 3, ended: 'victory' }) }))).toEqual({ id: 'decide' })
    p.decideQuest('goblinKing', 'slay')
    // The colosseum opened too; the story's road goes on to the Woods, but Elder Mara tells of it first (#201):
    // the map points to Sunford, and in Sunford to her.
    expect(g.maraPending()).toBe(true)
    expect(g.nextGoal(at('map', 'hollows'))).toEqual({ id: 'mara', place: 'sunford' })
    expect(g.nextGoal(at('town', 'sunford'))).toEqual({ id: 'mara' })
    // Another town sends him back to Sunford.
    expect(g.nextGoal(at('town', 'silverbridge'))).toEqual({ id: 'mara', place: 'sunford' })
    // Told (her "Where should I go next?" sets the flag): on to the Woods.
    p.profile.world.flags.push(g.MARA_TOLD_FLAG)
    expect(g.maraPending()).toBe(false)
    expect(g.nextGoal(at('map', 'hollows'))).toEqual({ id: 'travel', place: 'woods' })
    expect(g.nextGoal(at('town', 'sunford'))).toEqual({ id: 'leave', place: 'woods' })
  })

  it('Mara is not asked for before the King is answered, nor once the Woods are cleared', () => {
    for (const n of ['plains', 'sunford']) p.clearNode(n as 'plains')
    expect(g.maraPending()).toBe(false)
    p.decideQuest('goblinKing', 'slay')
    expect(g.maraPending()).toBe(true)
    p.clearNode('woods')
    expect(g.maraPending()).toBe(false)
  })

  it('the colosseum counts its waves; a pending decision outranks everything', () => {
    expect(g.nextGoal(at('zone', 'arena', { zone: zone({ kind: 'arena', node: 'arena', wave: 3 }) }))).toEqual({ id: 'wave', n: 2, of: 8 })
    expect(g.nextGoal(at('map', 'plains', { quest: 'goblinKing' }))).toEqual({ id: 'decide' })
  })

  it('every open place cleared: explore', () => {
    for (const n of ['plains', 'sunford', 'hollows', 'woods']) p.clearNode(n as 'plains')
    // Close the rest by clearing them as well (the whole map).
    for (const n of ['outskirts', 'oakhaven', 'silverbridge', 'crags', 'mines', 'ironhold', 'tundra', 'temple', 'citadel', 'peak', 'fortress']) p.clearNode(n as 'plains')
    expect(g.nextGoal(at('map', 'fortress'))).toEqual({ id: 'explore' })
  })

  it('a goal is one comparable string; its progress changes it', () => {
    expect(g.goalSig({ id: 'clear', place: 'plains', n: 1, of: 3 })).not.toBe(g.goalSig({ id: 'clear', place: 'plains', n: 2, of: 3 }))
    expect(g.goalSig(null)).toBe('')
  })

  it('tapping the tracker brings back the right pointer for each goal', () => {
    expect(g.GOAL_LESSON).toMatchObject({ trainer: 'talk', points: 'attr', leave: 'exit', travel: 'travel', clear: 'move' })
  })
})

describe('the guided first town visit (roadmap #3)', () => {
  const ctx = (over: Partial<FeatureCtx> = {}): FeatureCtx => ({
    screen: 'town', modal: '', talk: '', talkPhase: 'idle', npcRole: '', trainerCls: '', node: 'sunford', family: 'touch',
    dom: { has: () => false, attr: () => null, all: () => [] }, ...over
  })

  it('the way to a trainer only while that is the goal; the way out once the town is done', async () => {
    const f = await import('@/game/coach/features')
    expect(f.stepOf('talk', ctx({ goal: 'trainer' }))).toEqual({ kind: 'world', here: true })
    expect(f.stepOf('talk', ctx({ goal: 'leave' }))).toBeNull()
    // The map button is not on the HUD yet: nothing to point at.
    expect(f.stepOf('exit', ctx({ goal: 'leave' }))).toBeNull()
    p.profile.tips['reveal:map'] = 1
    expect(f.stepOf('exit', ctx({ goal: 'leave' }))).toEqual({ kind: 'tap', at: '[data-coach="menu-map"]', here: true })
    expect(f.stepOf('exit', ctx({ goal: 'points' }))).toBeNull()
    expect(f.stepOf('exit', ctx({ goal: 'leave', talk: 'npc' }))).toBeNull()
  })

  it('in town the order is: the trainer, the hero sheet, then the bag, then the way out', async () => {
    const f = await import('@/game/coach/features')
    const o = f.FEATURE_ORDER
    expect(o.indexOf('talk')).toBeLessThan(o.indexOf('attr'))
    expect(o.indexOf('attr')).toBeLessThan(o.indexOf('equip'))
    expect(o.indexOf('equip')).toBeLessThan(o.indexOf('exit'))
  })

  it('the tracker\'s tap puts its lesson first, at once', async () => {
    const { Pacer } = await import('@/game/coach/pacing')
    const pc = new Pacer()
    pc.breathe(0)
    pc.step({ now: 1, want: ['equip', 'attr'], blocked: false, reveals: [] })
    pc.retire('equip')
    // Another feature would wait for the next pause; asked for, it shows now.
    pc.prefer('attr', 2)
    expect(pc.step({ now: 2.05, want: ['attr'], blocked: false, reveals: [] })).toMatchObject({ lesson: 'attr', shown: true })
  })
})
