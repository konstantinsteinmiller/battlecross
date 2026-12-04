import { beforeEach, describe, expect, it, vi } from 'vitest'

/** Every measure the play stats send, as `category:what:action`. */
const sent = vi.hoisted(() => ({ events: [] as string[] }))
vi.mock('@/utils/pokiPlugin', () => ({ pokiMeasure: (c: string, w: string, a: string) => { sent.events.push(`${c}:${w}:${a}`) } }))

import {
  __resetPlayStats, beginScene, clearedBucket, countBucket, currentScene, endScene, inputBucket, minuteBucket,
  lastSceneKey, loadBucket, noteFirstInput, noteHeroDown, noteHeroLevel, noteLoaded, noteStep, reportLeave, setQuitProbe,
  setSceneCleared, STEP_SCENES, tickAlive, ALIVE_MINUTES
} from '@/game/playStats'
import { __resetAnalytics, analyticsLog } from '@/use/useAnalytics'

/** The rows of one category, `what:action`. */
const rows = (cat: string): string[] => sent.events.filter(e => e.startsWith(`${cat}:`)).map(e => e.slice(cat.length + 1))
/** Poki forbids these two characters in any argument: the SDK drops the event. */
const FORBIDDEN = /[/^]/

beforeEach(() => {
  sent.events.length = 0
  __resetPlayStats()
  __resetAnalytics()
})

describe('the buckets (the Player Fit table rows: never renamed)', () => {
  it('minutes, seconds to the first input, the share cleared, a count of falls', () => {
    expect([0, 59, 60, 119, 120, 239, 240, 479, 480, 899, 900, 5000].map(minuteBucket)).toEqual([
      'm00-01', 'm00-01', 'm01-02', 'm01-02', 'm02-04', 'm02-04', 'm04-08', 'm04-08', 'm08-15', 'm08-15', 'm15+', 'm15+'
    ])
    expect([0, 0.9, 1, 2.9, 3, 9.9, 10, 29.9, 30, 300].map(inputBucket)).toEqual([
      's00-01', 's00-01', 's01-03', 's01-03', 's03-10', 's03-10', 's10-30', 's10-30', 's30+', 's30+'
    ])
    expect([0, 0.004, 0.01, 0.24, 0.25, 0.5, 0.74, 0.75, 0.99, 1, 1.4].map(clearedBucket)).toEqual([
      'p000', 'p000', 'p001-024', 'p001-024', 'p025-049', 'p050-074', 'p050-074', 'p075-099', 'p075-099', 'p100', 'p100'
    ])
    expect([0, 1, 9, 10, 11, 40].map(countBucket)).toEqual(['n00', 'n01', 'n09', 'n10', 'n11+', 'n11+'])
  })
})

describe('a scene', () => {
  it('a level opens with a start and closes with exactly one complete or fail, with its time and cleared share', () => {
    beginScene('plains', { level: true, cleared: () => 0.6 })
    endScene('plains', 'won')
    expect(rows('level')).toEqual(['plains:start', 'plains:complete'])
    expect(rows('scene')).toEqual(['plains:start', 'plains:complete'])
    expect(rows('level_time')).toEqual(['plains:m00-01:start', 'plains:m00-01:complete'])
    expect(rows('level_cleared')).toEqual(['plains:p050-074:start', 'plains:p050-074:complete'])
    const end = analyticsLog().find(r => r.event === 'scene_end')!
    expect(end.props).toMatchObject({ scene: 'plains', outcome: 'won', deaths: 0, input: -1, cleared: 0.6 })
  })

  it('a lost or left level is a fail; a town or a film has no level row', () => {
    beginScene('woods', { level: true })
    endScene('woods', 'lost')
    beginScene('sunford', { level: false })
    beginScene('hollows', { level: true })
    endScene('hollows', 'left')
    expect(rows('level')).toEqual(['woods:start', 'woods:fail', 'hollows:start', 'hollows:fail'])
    expect(rows('scene').filter(r => r.endsWith(':start'))).toEqual(['woods:start', 'sunford:start', 'hollows:start'])
  })

  it('a level left open is closed as a fail by the next scene, and a report for another scene changes nothing', () => {
    beginScene('undercroft', { level: true })
    endScene('hollows', 'won')
    expect(currentScene()).toBe('undercroft')
    beginScene('sunford', { level: false })
    expect(rows('level')).toEqual(['undercroft:start', 'undercroft:fail'])
    expect(currentScene()).toBe('sunford')
  })

  it('the cleared share can be handed in once the place exists, and a reader that throws is no share', () => {
    beginScene('woods', { level: true })
    setSceneCleared('woods', () => 1)
    endScene('woods', 'won')
    beginScene('crags', { level: true, cleared: () => { throw new Error('no sim') } })
    endScene('crags', 'lost')
    expect(rows('level_cleared')).toEqual(['woods:p100:start', 'woods:p100:complete'])
  })
})

describe('inside a scene', () => {
  it('the first input is sent once, bucketed by its seconds', () => {
    beginScene('plains', { level: true })
    noteFirstInput(4.2)
    noteFirstInput(9)
    expect(rows('first_input')).toEqual(['plains:s03-10:start', 'plains:s03-10:complete'])
    expect(analyticsLog().filter(r => r.event === 'first_input').map(r => r.props.s)).toEqual([4.2])
  })

  it('every fall counts for the scene, its cause and the session', () => {
    beginScene('hollows', { level: true })
    noteHeroDown('boss', { by: 'goblinKing', t: 80, x: 12, z: -3 })
    noteHeroDown('foe', { by: 'goblin' })
    beginScene('woods', { level: true })
    noteHeroDown('hazard')
    expect(rows('death').filter(r => r.endsWith(':start'))).toEqual(['hollows:start', 'hollows:start', 'woods:start'])
    expect(rows('death_cause').filter(r => r.endsWith(':start'))).toEqual(['hollows:boss:start', 'hollows:foe:start', 'woods:hazard:start'])
    expect(rows('session_deaths').filter(r => r.endsWith(':start'))).toEqual(['n01:start', 'n02:start', 'n03:start'])
    const down = analyticsLog().find(r => r.event === 'hero_down')!
    expect(down.props).toMatchObject({ scene: 'hollows', cause: 'boss', by: 'goblinKing', t: 80, n: 1 })
  })

  it('the hero\'s level: the first one seen is the base, every level above it is a row (a jump sends each)', () => {
    noteHeroLevel(3)
    noteHeroLevel(3)
    noteHeroLevel(4)
    noteHeroLevel(6)
    noteHeroLevel(5)
    expect(rows('hero_level').filter(r => r.endsWith(':start'))).toEqual(['lv04:start', 'lv05:start', 'lv06:start'])
  })
})

describe('the leave', () => {
  it('says the scene, the moment, the spot, the times, the furthest scene and the falls', () => {
    setQuitProbe(() => ({ phase: 'boss', spot: 'c5of5', x: 40, z: 12 }))
    beginScene('plains', { level: true })
    beginScene('descent', { level: false })
    beginScene('undercroft', { level: true })
    noteHeroDown('boss', { by: 'boreMole' })
    reportLeave('hidden')
    const starts = (cat: string): string[] => rows(cat).filter(r => r.endsWith(':start')).map(r => r.slice(0, -':start'.length))
    expect(starts('quit')).toEqual(['undercroft'])
    expect(starts('quit_at')).toEqual(['undercroft:boss'])
    expect(starts('quit_spot')).toEqual(['undercroft:c5of5'])
    expect(starts('quit_level_time')).toEqual(['undercroft:m00-01'])
    expect(starts('quit_time')).toEqual(['m00-01'])
    expect(starts('quit_peak')).toEqual(['undercroft'])
    expect(starts('quit_deaths')).toEqual(['n01'])
    const q = analyticsLog().find(r => r.event === 'quit')!
    expect(q.props).toMatchObject({ scene: 'undercroft', phase: 'boss', spot: 'c5of5', x: 40, z: 12, deaths: 1, peak: 'undercroft', why: 'hidden' })
  })

  it('the furthest scene is the story\'s furthest, not the last one: a town after the Hollows keeps the Hollows', () => {
    beginScene('hollows', { level: true })
    beginScene('sunford', { level: false })
    setQuitProbe(() => ({ phase: 'town' }))
    reportLeave('pagehide')
    expect(rows('quit_peak')).toEqual(['hollows:start', 'hollows:complete'])
    expect(rows('quit_at')).toEqual(['sunford:town:start', 'sunford:town:complete'])
  })

  it('on the map with no scene open, and with a probe that throws, it still reports', () => {
    setQuitProbe(() => ({ phase: 'map' }))
    reportLeave('hidden')
    setQuitProbe(() => { throw new Error('no zone') })
    reportLeave('hidden')
    expect(rows('quit').filter(r => r.endsWith(':start'))).toEqual(['map:start', 'none:start'])
    expect(rows('quit_at').filter(r => r.endsWith(':start'))).toEqual(['map:map:start', 'none:unknown:start'])
  })

  it('every row is a start with its complete, and no argument carries a character Poki drops', () => {
    setQuitProbe(() => ({ phase: 'menu_inventory', spot: 'c2of4' }))
    beginScene('woods', { level: true, cleared: () => 0.3 })
    noteFirstInput(0.4)
    noteHeroDown('elite', { by: 'broodSpider' })
    noteHeroLevel(7)
    noteHeroLevel(8)
    reportLeave('hidden')
    endScene('woods', 'lost')
    for (const e of sent.events) expect(e.split(':').some(p => FORBIDDEN.test(p)), e).toBe(false)
    const byRow = new Map<string, string[]>()
    for (const e of sent.events) {
      const action = e.slice(e.lastIndexOf(':') + 1)
      const row = e.slice(0, e.lastIndexOf(':'))
      byRow.set(row, [...(byRow.get(row) ?? []), action])
    }
    for (const [row, actions] of byRow) {
      expect(actions[0], row).toBe('start')
      expect(actions.filter(a => a === 'start').length, row).toBe(actions.filter(a => a !== 'start').length)
    }
  })
})

describe('the beats, the heartbeat and the load (#Event-Analysis)', () => {
  it('a beat of a story scene is a step row, once a session; other scenes and empty names send nothing', () => {
    beginScene('plains', { level: true })
    noteStep('dummy')
    noteStep('dummy')
    noteStep('pack1')
    noteStep('')
    beginScene('woods', { level: true })
    noteStep('pack1')
    expect(rows('step')).toEqual(['plains:dummy:start', 'plains:dummy:complete', 'plains:pack1:start', 'plains:pack1:complete'])
    expect(STEP_SCENES.has('woods')).toBe(false)
  })

  it('a beat may name its scene (the intro, the map opened after a scene ended)', () => {
    noteStep('pick', 'intro')
    beginScene('sunford', { level: false })
    endScene('sunford', 'left')
    expect(lastSceneKey()).toBe('sunford')
    noteStep('map', lastSceneKey())
    expect(rows('step')).toEqual(['intro:pick:start', 'intro:pick:complete', 'sunford:map:start', 'sunford:map:complete'])
  })

  it('the heartbeat sends each minute it has passed, once, and none before the first minute', () => {
    vi.useFakeTimers()
    try {
      __resetPlayStats()
      const t0 = performance.now()
      vi.spyOn(performance, 'now').mockImplementation(() => t0 + 30_000)
      tickAlive()
      expect(rows('alive')).toEqual([])
      vi.spyOn(performance, 'now').mockImplementation(() => t0 + 5.5 * 60_000)
      tickAlive()
      tickAlive()
      expect(rows('alive').filter(r => r.endsWith(':start'))).toEqual(['m01:start', 'm02:start', 'm03:start', 'm04:start', 'm05:start'])
      expect(ALIVE_MINUTES[ALIVE_MINUTES.length - 1]).toBe(30)
    } finally { vi.restoreAllMocks(); vi.useRealTimers() }
  })

  it('the load is one row, bucketed by its seconds', () => {
    expect([0, 4.9, 5, 9.9, 10, 19.9, 20, 39.9, 40, 90].map(loadBucket)).toEqual(['s00-05', 's00-05', 's05-10', 's05-10', 's10-20', 's10-20', 's20-40', 's20-40', 's40+', 's40+'])
    noteLoaded(7)
    noteLoaded(30)
    expect(rows('load')).toEqual(['s05-10:start', 's05-10:complete'])
  })
})
