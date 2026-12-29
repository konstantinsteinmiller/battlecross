// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'

const PLACES = ['sunford', 'woods', 'hollows', 'fortress', 'arena', 'plains', 'outskirts', 'peak', 'tundra']
vi.mock('virtual:asset-overrides', () => ({
  default: {
    sfx: [], music: [], textures: [], items: [], skills: [], portraits: [],
    ui: ['sunford', 'woods', 'hollows', 'fortress', 'arena', 'plains', 'outskirts', 'peak', 'tundra'].map(p => `place-${p}.webp`)
      .concat(['1', '2', '3', '4', 'hollows', 'deal'].map(c => `chapter-${c}.webp`), 'ending-free.webp')
  }
}))

const asked: string[] = []
let fail = false
class FakeImage {
  decoding = ''
  private url = ''
  get src (): string { return this.url }
  set src (u: string) { this.url = u; asked.push(u.split('/').pop()!) }
  decode (): Promise<void> { return fail ? Promise.reject(new Error('offline')) : Promise.resolve() }
}

import { __resetJourneyArt, holdPainting, paintingReady, placePainting } from '@/game/assets/journeyArt'
import { makeReady, paintingsAhead, paintingsTo, type Whereabouts } from '@/game/assets/journeyAhead'
import { chapterTip } from '@/game/state/chapter'
import { profile } from '@/game/state/profile'

const at = (w: Partial<Whereabouts>): string[] =>
  paintingsAhead({ modal: '', screen: 'zone', node: 'plains', outcome: '', scene: '', won: false, king: false, ...w }).map(u => u.split('/').pop()!.replace('.webp', ''))

/** #325: a loading screen's painting is fetched and decoded before the loading screen comes up. */
describe('the paintings of the next journey', () => {
  beforeEach(() => {
    vi.stubGlobal('Image', FakeImage)
    asked.length = 0
    fail = false
    __resetJourneyArt()
    for (const n of [1, 2, 3, 4]) delete profile.tips[chapterTip(n)]
    profile.world.flags.length = 0
    profile.world.visits = {}
  })
  afterEach(() => vi.unstubAllGlobals())

  it('every window with ways on names the places its buttons lead to, the first button first', () => {
    expect(at({ modal: 'arenaUnlock', node: 'hollows' })).toEqual(['place-sunford', 'place-woods'])
    expect(at({ modal: 'kingCall', screen: 'town', node: 'sunford', king: true })).toEqual(['place-hollows'])
    expect(at({ modal: 'woodsCall', screen: 'town', node: 'sunford' })).toEqual(['place-woods'])
    expect(at({ modal: 'arenaStart', screen: 'map' })).toEqual(['place-arena'])
  })

  it('down: up again in the same place, or off to the trainers', () => {
    expect(at({ modal: 'secondWind', node: 'woods' })).toEqual(['place-woods', 'place-sunford'])
    expect(at({ modal: 'results', outcome: 'defeat', node: 'woods' })).toEqual(['place-woods', 'place-sunford'])
  })

  it('a level won for the first time: its chapter first, then where the story goes; later wins name nothing', () => {
    expect(at({ won: true })).toEqual(['chapter-1', 'place-hollows'])
    expect(at({ won: true, node: 'outskirts' })).toEqual(['chapter-3'])
    expect(at({ won: true, node: 'hollows' })[0]).toBe('chapter-2')
    profile.tips[chapterTip(1)] = true
    expect(at({ won: true })).toEqual([])
    expect(at({})).toEqual([])
  })

  it('the scenes that end in a journey, and the goal chip that is one', () => {
    expect(at({ scene: 'assault', node: 'hollows' })).toEqual(['chapter-hollows', 'place-hollows'])
    expect(at({ scene: 'under', node: 'hollows' })).toEqual(['place-sunford'])
    expect(at({ scene: 'chase', node: 'woods' })).toEqual(['place-woods'])
    expect(at({ screen: 'town', node: 'sunford', king: true })).toEqual(['place-hollows'])
  })

  it('the way to the Demon King opens a chapter first, once', () => {
    expect(paintingsTo('fortress').map(u => u.split('/').pop())).toEqual(['chapter-4.webp', 'place-fortress.webp'])
    profile.tips[chapterTip(4)] = true
    expect(paintingsTo('fortress').map(u => u.split('/').pop())).toEqual(['place-fortress.webp'])
  })

  it('is asked for once, stands ready when decoded, and only the last few are held', async () => {
    const woods = placePainting('woods')
    expect(paintingReady(woods)).toBe(false)
    await makeReady([woods, woods])
    expect(asked).toEqual(['place-woods.webp'])
    expect(paintingReady(woods)).toBe(true)
    for (const p of PLACES.filter(x => x !== 'woods')) await holdPainting(placePainting(p))
    expect(paintingReady(woods)).toBe(false)
    expect(PLACES.filter(p => paintingReady(placePainting(p))).length).toBe(5)
  })

  it('a painting that did not come is asked for again the next time', async () => {
    fail = true
    await holdPainting(placePainting('woods'))
    expect(paintingReady(placePainting('woods'))).toBe(false)
    fail = false
    await holdPainting(placePainting('woods'))
    expect(asked.length).toBe(2)
    expect(paintingReady(placePainting('woods'))).toBe(true)
  })

  it('the map makes a place ready as the hero nears it: the card\'s item pictures, then the painting', () => {
    const m = readFileSync('src/components/screens/WorldMap.vue', 'utf8')
    expect(m).toMatch(/if \(!pending && near\.d < AHEAD\) readyPlace\(near\.id\)/)
    expect(m).toMatch(/warmItems\(dropIds\([\s\S]{0,60}\)\)\.then\(\(\) => makeReady\(paintingsTo\(id\)\)\)/)
    // (Well before his card opens.)
    expect(+/const AHEAD = (\d+)/.exec(m)![1]!).toBeGreaterThan(3 * +/const ARRIVE = (\d+)/.exec(m)![1]!)
  })

  it('the map is not restyled as a loading screen covers it', () => {
    const m = readFileSync('src/components/screens/WorldMap.vue', 'utf8')
    expect(m).toContain("'is-paused': still,")
    expect(m).toMatch(/if \(!loading\) still\.value = paused/)
  })

  it('seen is: faded in a little, however many pictures that takes; nothing on screen, or a tab in the background, is not waited for', async () => {
    const { veilSeen } = await import('@/utils/veilSeen')
    await veilSeen()
    const v = document.createElement('div')
    v.className = 'veil'
    v.style.opacity = '0'
    document.body.append(v)
    let seen = false
    const p = veilSeen(5000).then(() => { seen = true })
    await new Promise(r => setTimeout(r, 120))
    expect(seen).toBe(false)
    v.style.opacity = '0.2'
    await p
    v.style.opacity = '0'
    const t0 = performance.now()
    await veilSeen(150)
    expect(performance.now() - t0).toBeGreaterThanOrEqual(149)
    v.remove()
  })

  it('no build begins before its loading screen is seen', () => {
    const f = readFileSync('src/game/flow.ts', 'utf8')
    const starts = f.split('flow.loadProgress = 0\n').slice(1)
    expect(starts.length).toBeGreaterThanOrEqual(5)
    for (const s of starts) expect(s.slice(0, s.indexOf('buildNode('))).toMatch(/await veilSeen\(\)\n\s+app\.setWanted\(false\)/)
  })
})
