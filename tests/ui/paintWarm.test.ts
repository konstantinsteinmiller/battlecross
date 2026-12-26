// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createI18n } from 'vue-i18n'
import en from '@/i18n/locales/en'
import PaintWarm from '@/components/game/PaintWarm.vue'
import { paintSteps } from '@/components/game/paintWarm'
import { heroChoice } from '@/game/heroChoice'
import { flow } from '@/game/flow'
import { hud } from '@/game/state/hud'
import { isAnyModalOpen } from '@/use/useModalState'

// jsdom has no ResizeObserver (FModal measures its header with one).
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
const i18n = createI18n({ legacy: false, locale: 'en', messages: { en } as never, missingWarn: false, fallbackWarn: false })

/** The interface painted once, unseen (#312). */
describe('PaintWarm', () => {
  let frames: Array<(t: number) => void> = []
  beforeEach(() => {
    paintSteps.done = 0
    frames = []
    flow.loading = false
    hud.phase = 'play'
    vi.stubGlobal('requestAnimationFrame', (f: (t: number) => void) => frames.push(f))
    vi.stubGlobal('cancelAnimationFrame', () => {})
  })
  afterEach(() => { heroChoice.open = false; vi.unstubAllGlobals(); vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }) })
  const group = (): string | null => document.querySelector('[data-paint-warm]')?.getAttribute('data-paint-warm') ?? null
  const calm = async (): Promise<void> => {
    let t = performance.now()
    const was = group()
    for (let i = 0; i < 9 && group() === was; i++) { t += 16; const f = frames.splice(0); f.forEach(g => g(t)); await nextTick() }
    await nextTick()
  }

  it('paints only while nobody waits for a frame, every group once, and never counts as a window', async () => {
    const w = mount(PaintWarm, { global: { plugins: [i18n] }, attachTo: document.body })
    await nextTick()
    expect(group(), 'play is on').toBeNull()
    heroChoice.open = true
    await nextTick(); await nextTick()
    expect(group()).toBe('0')
    const seen = new Set<string>()
    for (let i = 0; i < 12 && group() !== null; i++) {
      seen.add(group()!)
      expect(isAnyModalOpen.value, `group ${group()}`).toBe(false)
      await calm()
    }
    expect([...seen]).toEqual(['0', '1', '2', '3', '4', '5'])
    expect(group()).toBeNull()
    w.unmount()
  })

  it('paints under the loader too, where our own building makes every frame late', async () => {
    hud.phase = 'boot'
    const w = mount(PaintWarm, { global: { plugins: [i18n] }, attachTo: document.body })
    await nextTick(); await nextTick()
    expect(group()).toBe('0')
    let t = performance.now()
    for (let i = 0; i < 30 && group() !== null; i++) { t += 130; const f = frames.splice(0); f.forEach(g => g(t)); await nextTick(); await nextTick() }
    expect(paintSteps.done).toBe(6)
    w.unmount()
  })

  it('stops as play begins and goes on at the next still moment', async () => {
    const w = mount(PaintWarm, { global: { plugins: [i18n] }, attachTo: document.body })
    heroChoice.open = true
    await nextTick(); await nextTick()
    await calm()
    expect(group()).toBe('1')
    heroChoice.open = false
    await nextTick()
    expect(group()).toBeNull()
    flow.loading = true
    await nextTick(); await nextTick()
    expect(group()).toBe('1')
    flow.loading = false
    w.unmount()
  })
})
