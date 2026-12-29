import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PerspectiveCamera } from 'three'
import { topBand, underBand } from '@/game/state/topBand'
import { nextNode } from '@/game/coach/goal'
import { MAP, NODE_BY_ID } from '@/game/data/zones'
import { profile, townVisits } from '@/game/state/profile'
import { sharedSeeFoe, updateSeeFoes } from '@/game/gfx/cel'

/** The owner's notes on the playthroughs, 2026-12-29 (#fix-1 … #fix-18, #315): the rules that a later change could undo unseen. */
const read = (rel: string): string => readFileSync(resolve(__dirname, '../..', rel), 'utf8').replace(/\r\n/g, '\n')

describe('what stands at the top of the screen (#fix-4, #fix-16)', () => {
  afterEach(() => { topBand.left = topBand.right = topBand.bottom = 0 })
  it('a number or a bar stops under the plates, and only between their sides', () => {
    expect(underBand(400), 'nothing up there').toBe(0)
    Object.assign(topBand, { left: 300, right: 500, bottom: 64 })
    expect(underBand(400)).toBe(64)
    expect(underBand(290), 'beside it').toBe(0)
    expect(underBand(290, 20), 'half of it reaches under').toBe(64)
    expect(underBand(520, 10)).toBe(0)
  })
})

describe('where the road goes on (#fix-8)', () => {
  let was: string[]
  beforeEach(() => { was = [...profile.world.cleared] })
  afterEach(() => { profile.world.cleared = was })
  it('the Victory window names the story\'s next place, never a town it could always have named', () => {
    profile.world.cleared = ['plains', 'sunford', 'hollows']
    const next = nextNode(true)
    expect(next).toBeTruthy()
    expect(NODE_BY_ID[next!]!.kind).not.toBe('town')
  })
})

describe('Silverbridge calls (owner, 2026-12-29)', () => {
  const map = read('src/components/screens/WorldMap.vue')
  it('its name is gold until he has been there twice; the marker comes with the King\'s fall and goes with the first visit', () => {
    expect(townVisits('silverbridge')).toBe(0)
    expect(map).toContain("const lure = computed(() => townVisits('silverbridge') < 2)")
    expect(map).toMatch(/const lureMark = computed\(\(\) => townVisits\('silverbridge'\) < 1 .*flags\.value\.has\('arenaOpen'\)/)
    expect(map).toContain('lureMark === n.id')
  })
})

describe('the enemies behind a gate tower (#fix-2)', () => {
  it('a window opens where he fights and closes when nobody is left', () => {
    const cam = new PerspectiveCamera(40, 16 / 9, 0.1, 200)
    cam.position.set(0, 20, 14)
    cam.lookAt(0, 0, 0)
    cam.updateMatrixWorld()
    const s = sharedSeeFoe.value
    for (let i = 0; i < 40; i++) updateSeeFoes(cam, [{ x: 3, y: 0, z: 0 }], 1 / 30)
    expect(s.w).toBeGreaterThan(0.9)
    expect(s.x).toBeGreaterThan(0.05)
    for (let i = 0; i < 40; i++) updateSeeFoes(cam, [], 1 / 30)
    expect(s.w).toBe(0)
  })
})

describe('the journey\'s pictures (#fix-10)', () => {
  it('every place of the map has its painting', () => {
    const none = MAP.map(n => n.id).filter(id => !existsSync(resolve(__dirname, `../../public/images/guild/ui/place-${id}.webp`)))
    expect(none).toEqual([])
  })
})

describe('without a graphics chip (#315-4)', () => {
  it('what alone had the whole map drawn anew stands still', () => {
    const map = read('src/components/screens/WorldMap.vue')
    const rule = /^html\.no-chip \.wmap\n((?: .*\n)+)/m.exec(map)?.[1] ?? ''
    for (const c of ['.sky-cloud', '.sky-birds', '.node__new', "[class*='lf-']", "[class*='lm-']"]) expect(rule, c).toContain(c)
    expect(rule).toContain('animation: none')
    expect(read('src/components/hud/FloatLayer.vue')).toMatch(/^html\.no-chip \.float-layer__low\.on\n {2}animation: none/m)
    expect(read('src/views/GameScene.vue')).toContain("classList.add('no-chip')")
  })
})
