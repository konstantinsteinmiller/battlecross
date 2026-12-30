import { afterEach, describe, expect, it, vi } from 'vitest'
import { FILM_KINDS, GNOME_KINDS, LAND_KINDS } from '@/game/gfx/sculpt/firstCast'
import { generateZone, zoneSteps } from '@/game/sim/zoneGen'
import { OPENING, ZONES } from '@/game/data/zones'
import { fxLight } from '@/game/gfx/particles'
import { groundAt, setGround } from '@/game/gfx/ground'
import { buildBeside } from '@/game/gfx/sceneLook'

/** A new player's start (owner, 2026-12-30): the first picture's figures, no interface pictures, the level built in the dark times. */
afterEach(() => { vi.useRealTimers(); vi.resetModules() })

describe('the figures of the first picture', () => {
  it('no bear, wolf, goblin or gnome is among them', () => {
    expect([...LAND_KINDS].sort()).toEqual(['caravanGuard', 'caravanGuardB', 'gnomeOverseer', 'strayRat'])
    for (const k of GNOME_KINDS) expect([...LAND_KINDS, ...FILM_KINDS]).not.toContain(k)
  })
})

describe("the first level's map, a step at a time", () => {
  it('is the map made in one go', () => {
    const o = { tutorial: true, alt: true, openingPack: OPENING.pack }
    const steps = zoneSteps(ZONES.plains, 4711, o)
    let n = 0, s = steps.next()
    while (!s.done) { n++; s = steps.next() }
    expect(n).toBeGreaterThan(6)
    expect(JSON.stringify(s.value)).toBe(JSON.stringify(generateZone(ZONES.plains, 4711, o)))
  })
})

describe('a place built beside another (`sceneLook.ts`)', () => {
  it('the one on screen has its own light back whenever the build gives way, the build has its own when it goes on', async () => {
    const flat = (y: number): void => setGround({ w: 1, h: 1, cell: 1, height: new Float32Array(4).fill(y) } as unknown as Parameters<typeof setGround>[0])
    const now = (): number[] => [fxLight.value, groundAt(0.5, 0.5)].map(v => Math.round(Number(v) * 10) / 10)
    fxLight.value = 0.1; flat(1)
    const film = now()
    let wait: (() => void) | null = null
    const b = buildBeside(() => true, () => new Promise<void>((r) => { wait = r }))
    fxLight.value = 0.9; flat(5)
    const level = now()
    expect(level).not.toEqual(film)
    const step = b.slice() as Promise<void>
    expect(now()).toEqual(film)
    wait!()
    await step
    expect(now()).toEqual(level)
    b.leave()
    expect(now()).toEqual(film)
    b.takeOver()
    expect(now()).toEqual(level)
  })
})

describe('figures before sounds (`figureGate.ts`)', () => {
  it('waits for the figures, and never longer than its cap', async () => {
    vi.useFakeTimers()
    const g = await import('@/game/assets/figureGate')
    const heard: string[] = []
    await g.afterFigures('level')
    let come!: () => void
    g.figuresComing('level', new Promise<void>((r) => { come = r }))
    g.figuresComing('all', new Promise<void>(() => {}))
    void g.afterFigures('level').then(() => heard.push('level'))
    void g.afterFigures('all').then(() => heard.push('all'))
    await vi.advanceTimersByTimeAsync(1000)
    expect(heard).toEqual([])
    expect(g.figuresAwaited('level')).toBe(true)
    come()
    await vi.advanceTimersByTimeAsync(0)
    expect(heard).toEqual(['level'])
    expect(g.figuresAwaited('level')).toBe(false)
    await vi.advanceTimersByTimeAsync(30_000)
    expect(heard).toEqual(['level', 'all'])
  })
})

describe('the interface pictures (`startArt.ts`)', () => {
  it('a new player\'s wait for the start picture; whoever has played gets them at once', async () => {
    const a = await import('@/game/assets/startArt')
    const got: string[] = []
    a.withStartArt(() => got.push('before the save is read'))
    a.decideStartArt(true)
    a.withStartArt(() => got.push('new'))
    expect(got).toEqual([])
    a.releaseStartArt()
    expect(got).toEqual(['before the save is read', 'new'])
    vi.resetModules()
    const b = await import('@/game/assets/startArt')
    b.withStartArt(() => got.push('returning'))
    b.decideStartArt(false)
    expect(got).toContain('returning')
  })
})
