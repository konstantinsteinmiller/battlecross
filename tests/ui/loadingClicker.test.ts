// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MONSTER_KINDS, bindInput, monsterAt } from '@/utils/loadingClicker/logic'
import { blend, readFigure, type FigureData } from '@/utils/loadingClicker/figures'
import { AGAIN, BAR_Y, DYING, FAR, FEET, JOLT, LINE, PITCH, REST, SWAY, VIEW, WIDE, heroAt, monsterMove, type Between } from '@/utils/loadingClicker/stage'
import { isRunning, mountClicker } from '@/utils/loadingClicker/index'

describe('loading clicker rules', () => {
  it('runs the monsters in the set order, then loops with a tougher round', () => {
    const order = ['goblin', 'treant']
    expect(order.map((_, i) => monsterAt(i).kind)).toEqual(order)
    expect(monsterAt(MONSTER_KINDS.length)).toMatchObject({ kind: 'goblin', round: 1 })
    expect(monsterAt(0).kind).toBe('goblin')
    expect(monsterAt(MONSTER_KINDS.length).hp).toBeGreaterThan(monsterAt(0).hp)
  })
  it('never gets easier, and stays finite', () => {
    for (let i = 1; i < 200; i++) expect(monsterAt(i).hp).toBeGreaterThanOrEqual(monsterAt(i - 1).hp)
    expect(Number.isFinite(monsterAt(1e9).hp)).toBe(true)
    expect(monsterAt(0).hp).toBe(3)
  })
})

describe('loading clicker input', () => {
  const setup = () => {
    let hits = 0
    const off = bindInput(window, () => { hits++ })
    return { hits: () => hits, off }
  }
  const down = (target: EventTarget, init: PointerEventInit = {}) =>
    target.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, ...init }))
  it('a click anywhere (far from any canvas) is one attack, even if a layer stops propagation', () => {
    const s = setup()
    const layer = document.createElement('div')
    layer.addEventListener('pointerdown', e => e.stopPropagation())
    document.body.append(layer)
    down(document.body)
    down(layer)
    expect(s.hits()).toBe(2)
    s.off(); layer.remove()
  })
  it('any plain key is one attack; held keys, modifiers and shortcuts are not', () => {
    const s = setup()
    const key = (init: KeyboardEventInit) => window.dispatchEvent(new KeyboardEvent('keydown', init))
    key({ key: 'a' })
    key({ key: ' ' })
    expect(s.hits()).toBe(2)
    key({ key: 'a', repeat: true }); key({ key: 'Shift' }); key({ key: 'r', ctrlKey: true }); key({ key: 'l', metaKey: true })
    expect(s.hits()).toBe(2)
    s.off()
  })
  it('stops listening once removed', () => {
    const s = setup()
    s.off()
    down(document.body)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }))
    expect(s.hits()).toBe(0)
  })
})

describe('the figures written into the page', () => {
  const data = JSON.parse(readFileSync(resolve(process.cwd(), 'src/utils/loadingClicker/figures.json'), 'utf8')) as Record<string, FigureData>
  it('carries the hero and every monster of the rules, and nothing else', () => {
    expect(Object.keys(data).sort()).toEqual([...MONSTER_KINDS, 'hero'].sort())
  })
  it.each(Object.keys(data))('%s reads back whole: its triangles, its bones, its poses, standing on its feet', (name) => {
    const f = readFigure(data[name]!)
    expect(f.count).toBe(data[name]![0][0]! * 3)
    expect(f.corners).toHaveLength(f.count * 15)
    // Idle takes poses 0 to 2, the hero's blow 3 to 13.
    expect(f.poses).toHaveLength(name === 'hero' ? 14 : 3)
    // The shader has room for 25 bones.
    expect(f.bones).toBeLessThanOrEqual(25)
    let low = 9, high = -9
    for (let o = 0; o < f.corners.length; o += 15) {
      const c = f.corners
      low = Math.min(low, c[o + 1]!); high = Math.max(high, c[o + 1]!)
      if (Math.abs(Math.hypot(c[o + 3]!, c[o + 4]!, c[o + 5]!) - 1) > 1e-3 && Math.hypot(c[o + 3]!, c[o + 4]!, c[o + 5]!) > 1e-3) throw Error('a normal of the wrong length')
      if (c[o + 9]! >= f.bones || c[o + 10]! >= f.bones || c[o + 11]! > 1 || c[o + 12]! > 1) throw Error('out of range')
    }
    expect(Math.abs(low)).toBeLessThan(0.06)
    expect(high).toBeGreaterThan(0.9)
    expect(high).toBeLessThan(2)
  })
  it('a pose is a set of turns: every bone keeps its size on the way between two', () => {
    const f = readFigure(data.hero!)
    const m = blend(f.poses[3]!, f.poses[8]!, 0.5, new Float32Array(f.bones * 12))
    for (let o = 0; o < m.length; o += 4) expect(Math.hypot(m[o]!, m[o + 1]!, m[o + 2]!)).toBeCloseTo(1, 3)
  })
})

describe('nothing ever leaves the picture', () => {
  const data = JSON.parse(readFileSync(resolve(process.cwd(), 'src/utils/loadingClicker/figures.json'), 'utf8')) as Record<string, FigureData>
  /** How far a figure reaches, as shares of the picture (0 to 1 is inside): the shader's own steps, at the camera's farthest sways. */
  const reach = (name: string, pose: Between, at: { x: number, size?: number, lean?: number }): number[] => {
    const f = readFigure(data[name]!), c = f.corners
    const m = blend(f.poses[pose[0]]!, f.poses[pose[1]]!, pose[2], new Float32Array(f.bones * 12))
    const out = [9, -9, 9, -9]
    for (let o = 0; o < c.length; o += 15) {
      const q = [0, 0, 0]
      for (const [bone, w] of [[c[o + 9]!, 1 - c[o + 11]!], [c[o + 10]!, c[o + 11]!]] as const) for (let r = 0; r < 3; r++) {
        const k = (bone * 3 + r) * 4
        q[r]! += w * (m[k]! * (c[o]! + c[o + 6]! * LINE) + m[k + 1]! * (c[o + 1]! + c[o + 7]! * LINE) + m[k + 2]! * (c[o + 2]! + c[o + 8]! * LINE) + m[k + 3]!)
      }
      const s = at.size ?? 1, l = at.lean ?? 0
      const x = (Math.cos(l) * q[0]! - Math.sin(l) * q[1]!) * s + at.x, y = (Math.sin(l) * q[0]! + Math.cos(l) * q[1]!) * s - 0.7, z = q[2]! * s
      for (const cam of [-SWAY, 0, SWAY + JOLT]) {
        const X = Math.cos(cam) * x + Math.sin(cam) * z, Z = -Math.sin(cam) * x + Math.cos(cam) * z
        const near = FAR / (FAR - Math.sin(PITCH) * y - Math.cos(PITCH) * Z)
        const u = X * near / VIEW / WIDE + 0.5, v = (Math.cos(PITCH) * y - Math.sin(PITCH) * Z + 0.7) * near / VIEW + FEET
        out[0] = Math.min(out[0]!, u); out[1] = Math.max(out[1]!, u); out[2] = Math.min(out[2]!, v); out[3] = Math.max(out[3]!, v)
      }
    }
    return out
  }
  const inside = (r: number[], what: string): void => { for (const v of r) if (v < 0.004 || v > 0.996) throw Error(`${what} leaves the picture: ${r.map(x => x.toFixed(3)).join(' ')}`) }

  it('the hero: every moment of a blow, out of rest and out of another blow', () => {
    for (const from of [0, 9]) for (let since = 0; since < REST + 0.1; since += 0.02) { const h = heroAt(since, since, from); inside(reach('hero', h.pose, h), `the hero, ${since.toFixed(2)} s into a blow,`) }
    expect(AGAIN).toBeLessThan(REST)
  })
  it.each([...MONSTER_KINDS])('the %s: standing, hurt and going down, its life bar over its head', (kind) => {
    for (const p of [0, 1, 2]) {
      inside(reach(kind, [p, p, 0], monsterMove(9, 9, 9)), kind)
      for (let s = 0; s < DYING; s += 0.03) {
        inside(reach(kind, [p, p, 0], monsterMove(s, 9, 9)), `${kind} hurt`)
        inside(reach(kind, [p, p, 0], monsterMove(s, s, 9)), `${kind} going down`)
      }
      expect((BAR_Y[kind] - 0.035) / VIEW + FEET).toBeGreaterThan(reach(kind, [p, p, 0], monsterMove(9, 9, 9))[3]! - 0.02)
    }
    expect((BAR_Y[kind] + 0.135) / VIEW + FEET).toBeLessThan(1)
  })
})

describe('who gets the mini-game', () => {
  afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); document.documentElement.className = ''; document.body.innerHTML = '' })
  const place = (): HTMLElement => { const d = document.createElement('div'); document.body.append(d); return d }
  it('a weak device gets nothing at all: no canvas, no question to the graphics chip, no listener, its place folded away at once', () => {
    vi.spyOn(navigator, 'hardwareConcurrency', 'get').mockReturnValue(2)
    const ask = vi.spyOn(HTMLCanvasElement.prototype, 'getContext')
    const listen = vi.spyOn(window, 'addEventListener')
    const host = place()
    mountClicker(host)
    expect(document.documentElement.classList.contains('no-play')).toBe(true)
    expect(host.childElementCount).toBe(0)
    expect(isRunning()).toBe(false)
    expect(ask).not.toHaveBeenCalled()
    expect(listen).not.toHaveBeenCalled()
  })
  it.each([
    ['no graphics chip (the browser refuses)', null],
    ['a software renderer', 'Google SwiftShader'],
    ['Windows without a driver', 'ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11 vs_5_0 ps_5_0, D3D11)'],
    ['a budget phone', 'Mali-G52'],
    ['a Chromebook', 'ANGLE (freedreno, FD618, OpenGL ES 3.2)']
  ])('%s: nothing is drawn', (_, name) => {
    vi.useFakeTimers()
    vi.spyOn(navigator, 'hardwareConcurrency', 'get').mockReturnValue(8)
    const lost = vi.fn()
    const ask = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(name === null ? null : {
      RENDERER: 1, getExtension: (e: string) => (e === 'WEBGL_lose_context' ? { loseContext: lost } : null), getParameter: () => name
    } as never)
    const host = place()
    mountClicker(host)
    vi.advanceTimersByTime(500)
    expect(ask).toHaveBeenCalledWith('webgl', expect.objectContaining({ failIfMajorPerformanceCaveat: true }))
    expect(document.documentElement.classList.contains('no-play')).toBe(true)
    expect(document.documentElement.classList.contains('lively'), 'the loading screen stands still').toBe(false)
    expect(host.childElementCount).toBe(0)
    expect(isRunning()).toBe(false)
    if (name) expect(lost).toHaveBeenCalled()
  })
  it.each([[1, true], [12, false]])('a picture that costs %i ms: stays %s (a device in between gets half the pictures first, then the game fades away)', (ms, stays) => {
    vi.useFakeTimers()
    vi.spyOn(navigator, 'hardwareConcurrency', 'get').mockReturnValue(8)
    const now = performance.now.bind(performance)
    let spent = 0
    vi.spyOn(performance, 'now').mockImplementation(() => now() + spent)
    const pictures: number[] = []
    const gl = new Proxy({}, { get: (_, k) => ({
      getParameter: () => 'NVIDIA GeForce RTX 3060', getExtension: () => null, getProgramParameter: () => true, clear: () => { pictures.push(now()); spent += ms }
    } as Record<string, unknown>)[k as string] ?? (/^[A-Z]/.test(String(k)) ? 1 : () => ({})) })
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(gl as never)
    const host = place()
    const stop = mountClicker(host)
    vi.advanceTimersByTime(600)
    expect(host.querySelector('canvas')).not.toBeNull()
    const from = now(), in600 = (at: number) => pictures.filter(p => p >= from + at && p < from + at + 600).length
    for (let i = 0; i < 20; i++) { window.dispatchEvent(new MouseEvent('pointerdown')); vi.advanceTimersByTime(300) }
    expect(isRunning()).toBe(stays)
    expect(host.querySelector('canvas') !== null).toBe(stays)
    expect(document.documentElement.classList.contains('no-play')).toBe(false)
    expect(document.documentElement.classList.contains('lively'), 'a real chip: the loading screen may move').toBe(true)
    if (stays) expect(in600(3000)).toBeGreaterThan(in600(0) * 0.8)
    else expect(in600(1200)).toBeLessThan(in600(0) * 0.8)
    stop()
  })
  it('all loading screens stand still until a graphics chip has answered (#315)', () => {
    const read = (f: string) => readFileSync(resolve(process.cwd(), f), 'utf8').replace(/\r\n/g, '\n')
    expect(read('index.html')).toContain('html:not(.lively) .s-grid, html:not(.lively) .s-fill::after { animation-play-state: paused; }')
    expect(read('src/components/atoms/FLogoProgress.vue')).toMatch(/\nhtml:not\(\.lively\)\n {2}\.backdrop-grid, \.fill::after\n {4}animation-play-state: paused\n {2}\.fill, \.rail\n {4}transition-property: none/)
    expect(read('src/components/hud/TravelVeil.vue')).toMatch(/\nhtml:not\(\.lively\) \.[\w-]+\n {2}animation-play-state: paused/)
  })
  it('both loading screens fold the place away', () => {
    const read = (f: string) => readFileSync(resolve(process.cwd(), f), 'utf8')
    expect(read('index.html')).toContain('.no-play .s-play { display: none; }')
    expect(read('src/components/atoms/LoadingClicker.vue')).toMatch(/\n\.no-play \.clicker\n {2}display: none/)
  })
})
