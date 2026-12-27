// @vitest-environment jsdom
// What the Guild Enamel interface (#307) draws with a markup of its own: the bar and the hero's corner.
import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import FBar from '@/components/atoms/FBar.vue'
import HeroFrame from '@/components/hud/HeroFrame.vue'
import { hud } from '@/game/state/hud'

vi.mock('@/use/guildUi', () => ({ GUILD_UI: true }))
const i18n = createI18n({ legacy: false, locale: 'en', missingWarn: false, fallbackWarn: false, messages: { en: {} } })

describe('the guild bar', () => {
  it('one frame family for hero, foe and boss: the rank only adds ornaments, and none of the old ones are drawn', () => {
    for (const frame of ['plain', 'elite', 'champion', 'boss'] as const) {
      const w = mount(FBar, { props: { value: 0.5, frame } })
      expect(w.classes(), frame).toContain('is-guild')
      expect(w.classes(), frame).toContain(`f-bar--${frame}`)
      expect(w.classes(), frame).not.toContain('has-art')
      expect(w.findAll('.f-bar__rim'), frame).toHaveLength(1)
    }
  })

  it('still moves by scaleX alone', () => {
    const fill = mount(FBar, { props: { value: 0.62 } }).find('.f-bar__fill').element as HTMLElement
    expect(fill.style.transform).toContain('scaleX(0.62')
    expect(fill.style.width).toBe('')
  })
})

describe('the hero frame', () => {
  it('shows the level on its shield and the experience as the enamel of the frame, told to a screen reader', async () => {
    Object.assign(hud, { level: 12, xp01: 0.25, hp: 86, maxHp: 100 })
    const w = mount(HeroFrame, { global: { plugins: [i18n] } })
    expect(w.find('.hero-frame__gold').exists()).toBe(true)
    const xp = w.find('.hero-frame__enamel')
    expect(xp.attributes('role')).toBe('meter')
    expect((xp.element as HTMLElement).style.getPropertyValue('--xp')).toBe('90.0deg')
    expect(w.find('.hero-frame__level').text()).toBe('12')
    // One painting holds the frame, the heart, the crystal and the coin (the owner's picture, #307): no second coin beside it.
    expect(w.find('[data-hud-coins] .gold__icon').exists()).toBe(false)
  })
})
