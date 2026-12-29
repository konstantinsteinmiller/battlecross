import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { aboveBar, barkPlace, besideClose, clearOfNotice, freeSpot, sideWalls, type FloatBox } from '@/components/hud/hudPlace'

describe('a shout from off the screen', () => {
  const W = 1280, H = 720, w = 220, h = 70
  it.each([[-300, 200], [1700, 200], [640, -90], [640, 900], [1275, 300]])('is whole on the screen (speaker at %i, %i)', (x, y) => {
    const p = barkPlace(x, y, w, h, W, H)
    expect(p.x).toBeGreaterThanOrEqual(0)
    expect(p.y).toBeGreaterThanOrEqual(0)
    expect(p.x + w).toBeLessThanOrEqual(W)
    expect(p.y + h).toBeLessThanOrEqual(H)
    expect(p.tail).toBeGreaterThan(0)
    expect(p.tail).toBeLessThan(w)
  })
  it('sits over a speaker in the middle, the tail on him', () => {
    expect(barkPlace(640, 360, w, h, W, H)).toEqual({ x: 530, y: 278, tail: 110 })
  })
})

describe('the prompt over a chest', () => {
  const notice = { left: 400, right: 880, top: 160, bottom: 230 }
  it('goes under a notice it would cover, and stays put otherwise', () => {
    const y = clearOfNotice(600, 220, 120, 44, notice)
    expect(y - 44).toBeGreaterThanOrEqual(notice.bottom)
    expect(clearOfNotice(600, 400, 120, 44, notice)).toBe(400)
    expect(clearOfNotice(100, 220, 120, 44, notice)).toBe(220)
  })
})

describe('the goal after the party in the Hollows', () => {
  it('goes on: the party silences the lessons on its own screen only (the map kept "Rescue the prisoners")', () => {
    expect(readFileSync('src/views/GameScene.vue', 'utf8')).toMatch(/LessonLayer\(v-if="!introOn && !\(celebrateHud\.active && flow\.screen === 'zone'\)"\)/)
  })
})

describe('a bubble beside the close button', () => {
  const low = { left: 0, right: 40, top: 330, bottom: 370 }
  it('starts beside the button on its row, and stays put elsewhere', () => {
    expect(besideClose(0, 280, 320, 90, 820, low)).toBe(46)
    expect(besideClose(0, 100, 320, 90, 820, low)).toBe(0)
    expect(besideClose(200, 280, 320, 90, 820, low)).toBe(200)
  })
  it('keeps clear of a button on the right as well, and never leaves the screen', () => {
    expect(besideClose(480, 0, 320, 90, 820, { left: 780, right: 820, top: 0, bottom: 40 })).toBe(454)
    expect(besideClose(0, 280, 320, 90, 340, low)).toBe(0)
  })
})

it('a prompt over a chest at the foot of the screen stands on the skill row, not in it', () => {
  const bar = { left: 500, right: 1100, top: 820, bottom: 890 }
  expect(aboveBar(700, 850, 110, 44, bar)).toBe(814)
  expect(aboveBar(700, 700, 110, 44, bar)).toBe(700)
  expect(aboveBar(300, 850, 110, 44, bar)).toBe(850)
})

describe('floating numbers and words', () => {
  it('five in one place in one moment stand clear of each other', () => {
    const on: FloatBox[] = []
    for (const [w, h] of [[95, 60], [70, 23], [95, 60], [70, 23], [40, 26]] as const) {
      const m = freeSpot(on, 400, 300, w, h, 100)
      on.push({ x: 400 + m.dx, y: 300 + m.dy, w, h, until: 1200 })
    }
    for (const a of on) for (const b of on) if (a !== b) expect(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 - 1e-6 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2 - 1e-6).toBe(true)
  })
  it('the hit count makes way for a number without leaving the screen', () => {
    const W = 390
    for (const x of [44, 120, 250, 300, W - 44]) {
      const m = freeSpot([{ x, y: 300, w: 110, h: 60, until: 900 }, ...sideWalls(W)], x, 300, 84, 36, 100)
      expect(m.dx !== 0 || m.dy !== 0, `at ${x}`).toBe(true)
      expect(x + m.dx - 42, `at ${x}`).toBeGreaterThanOrEqual(0)
      expect(x + m.dx + 42, `at ${x}`).toBeLessThanOrEqual(W)
    }
  })
  it('a lone one keeps its place, and one that is gone takes none', () => {
    expect(freeSpot([], 400, 300, 90, 40, 0)).toEqual({ dx: 0, dy: 0 })
    expect(freeSpot([{ x: 400, y: 300, w: 90, h: 40, until: 50 }], 400, 300, 90, 40, 60)).toEqual({ dx: 0, dy: 0 })
  })
})
