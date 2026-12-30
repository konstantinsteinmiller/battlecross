// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent } from 'vue'
import { mount } from '@vue/test-utils'

vi.mock('virtual:asset-overrides', () => ({ default: { sfx: [], music: ['boss.ogg', 'chase.ogg'], textures: [], items: [], skills: [], portraits: [], ui: [] } }))

/** The songs asked for, and the convolvers made, on a context that counts instead of sounding. */
const g = vi.hoisted(() => {
  const s = { halls: 0, delays: [] as number[], parts: [] as number[], now: 0 }
  const param = (): Record<string, unknown> => { const p: Record<string, unknown> = { value: 0 }; for (const k of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'cancelScheduledValues']) p[k] = () => p; return p }
  const node = (o: Record<string, unknown> = {}): Record<string, unknown> => Object.assign(o, { connect: (d: unknown) => d, disconnect: () => {}, addEventListener: () => {} })
  const src = (): Record<string, unknown> => node({ frequency: param(), detune: param(), start: () => {}, stop: () => {}, setPeriodicWave: () => {} })
  const ctx = {
    sampleRate: 8000, get currentTime () { return s.now }, destination: node(),
    createOscillator: src, createBufferSource: src, createGain: () => node({ gain: param() }), createMediaElementSource: () => node(),
    createBiquadFilter: () => node({ frequency: param(), Q: param(), gain: param() }), createStereoPanner: () => node({ pan: param() }),
    createConvolver: () => { s.halls++; let b: { length: number } | null = null; return node({ normalize: true, get buffer () { return b }, set buffer (x: { length: number } | null) { b = x; if (x) s.parts.push(x.length) } }) },
    createDelay: () => { const d = { value: 0 }; return node({ delayTime: { get value () { return d.value }, set value (v: number) { d.value = v; s.delays.push(v) } } }) },
    createBuffer: (_c: number, length: number) => { const d = [new Float32Array(length), new Float32Array(length)]; return { length, getChannelData: (c: number) => d[c] ?? d[0] } },
    createPeriodicWave: () => ({})
  }
  return { s, ctx, node }
})
vi.mock('@/game/audio/engine', () => ({
  audio: () => ({ ctx: g.ctx, music: g.node(), sfx: g.node(), voice: g.node() }), audioAllowed: () => true, audioContext: () => g.ctx
}))

import { HALL_PARTS, hallReady, hallScale, prepareHall } from '@/game/audio/voices'
import { getSong } from '@/game/audio/songs'
import { currentMusic, prepareMusic, stopMusic, warmBossSong, warmMusicFiles } from '@/game/audio/music'
import { holdMusic, landMusic, setBossMusic, setMusicTrack, startGameMusic, startIntroMusic, stopIntroMusic, useMusic } from '@/use/useSound'
import { __resetIdleQueue, idleTask, idleWaiting, setIdleStop, startIdleQueue, trackLoad } from '@/utils/idleQueue'

const ctx = g.ctx as unknown as BaseAudioContext
const wait = (ms: number): Promise<void> => new Promise(r => setTimeout(r, ms))

describe('no music is made under a loading screen (#325)', () => {
  mount(defineComponent({ setup () { useMusic().initMusic(); return () => null } }))
  beforeEach(() => { stopMusic(0); setBossMusic(false); g.s.halls = 0; g.s.parts.length = 0; g.s.delays.length = 0 })

  it('the next place\'s song is only written down there; after the landing its hall is ready first, then it plays', async () => {
    holdMusic()
    setMusicTrack('ember')
    startGameMusic()
    expect(currentMusic()).toBeNull()
    expect(g.s.halls).toBe(0)
    await landMusic()
    expect(currentMusic()).toBe('ember')
    // The hall it plays in is the one made ready, in parts: none was built as its first bar was due.
    expect(g.s.halls).toBe(HALL_PARTS)
    expect(hallReady(ctx, getSong('ember').reverb)).toBe(false)
  })

  it('what played before plays on until then; a second journey on the way keeps it waiting', async () => {
    setMusicTrack('town')
    startGameMusic()
    expect(currentMusic()).toBe('town')
    holdMusic()
    setMusicTrack('frost')
    startGameMusic()
    expect(currentMusic()).toBe('town')
    const first = landMusic()
    holdMusic()
    await first
    expect(currentMusic()).toBe('town')
    await landMusic()
    expect(currentMusic()).toBe('frost')
  })

  it('a cue cut to a running film does not wait', () => {
    holdMusic()
    startIntroMusic(() => 0)
    expect(currentMusic()).toBe('introFight')
    stopIntroMusic(0)
  })

  it('the hall in parts is the whole one: its lengths add up, each begins where the last one ends', async () => {
    await prepareHall(ctx, { seconds: 1.5, decay: 2 }, () => {}, async () => {})
    expect(g.s.parts.reduce((a, b) => a + b, 0)).toBe(12000)
    let sum = 0
    g.s.delays.forEach((d, i) => { sum += g.s.parts[i]!; expect(d * 8000).toBeCloseTo(sum, 6); expect(sum % 128).toBe(0) })
    // Twice asked: made once.
    await prepareHall(ctx, { seconds: 1.5, decay: 2 }, () => {}, async () => {})
    expect(g.s.halls).toBe(HALL_PARTS)
  })

  it('scales as the browser does for a whole one, and silence is no division by nothing', () => {
    const d = new Float32Array(100).fill(0.5)
    expect(hallScale([d, d], 44100)).toBeCloseTo(0.0025, 9)
    expect(hallScale([new Float32Array(10)], 44100)).toBeCloseTo(10, 6)
  })

  it('a recorded song needs no hall', async () => { await prepareMusic('boss'); expect(g.s.halls).toBe(0) })
})

describe('the recorded songs come last of all (#325)', () => {
  beforeEach(() => { __resetIdleQueue(); stopMusic(0) })

  it('behind every other background load; not beside a load under way, nor a loading screen; the boss\'s only when asked for', async () => {
    const got: string[] = []
    vi.stubGlobal('fetch', (u: string, o?: { priority?: string }) => { got.push(`${u.split('/').pop()} ${o?.priority}`); return Promise.reject(new Error('offline')) })
    vi.stubGlobal('requestIdleCallback', (cb: (d: { didTimeout: boolean }) => void) => setTimeout(() => cb({ didTimeout: false }), 1) as unknown as number)
    vi.stubGlobal('cancelIdleCallback', (h: number) => clearTimeout(h))
    let veil = true
    setIdleStop(() => veil)
    let end = (): void => {}
    void trackLoad(new Promise<void>(r => { end = r }))
    warmMusicFiles()
    idleTask('art', async () => { got.push('art') }, 40, { quiet: true })
    expect(idleWaiting()).toEqual(['art', 'music:chase'])
    startIdleQueue()
    await wait(700)
    expect(got).toEqual([])
    veil = false
    await wait(900)
    expect(got).toEqual([])
    end()
    await wait(1500)
    expect(got).toEqual(['art', 'chase.ogg low'])
    void warmBossSong()
    expect(got.at(-1)).toBe('boss.ogg low')
    setIdleStop(() => false)
    vi.unstubAllGlobals()
  })

  it('a boss met before his song is here: the place\'s own plays on until it is, and a fight already over changes nothing', async () => {
    vi.resetModules()
    const m = await import('@/game/audio/music')
    let come: (r: unknown) => void = () => {}
    vi.stubGlobal('fetch', () => new Promise(r => { come = r }))
    vi.stubGlobal('Audio', class { dataset = {}; loop = false; preload = ''; src = ''; addEventListener (): void {} play (): Promise<void> { return Promise.resolve() } pause (): void {} })
    URL.createObjectURL = () => 'blob:x'
    m.playMusic('town')
    m.playMusic('boss')
    expect(m.currentMusic()).toBe('town')
    m.playMusic('town')
    come({ ok: true, blob: async () => new Blob() })
    await wait(20)
    expect(m.currentMusic()).toBe('town')
    m.playMusic('boss')
    expect(m.currentMusic()).toBe('boss')
    m.stopMusic(0)
    vi.unstubAllGlobals()
  })
})
