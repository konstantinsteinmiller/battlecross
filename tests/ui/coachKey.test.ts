// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (k: string) => k, te: () => false }) }))

import CoachLayer from '@/components/hud/CoachLayer.vue'
import InputGlyph from '@/components/glyphs/InputGlyph.vue'
import { hud, tickHud } from '@/game/state/hud'
import { hintGeo } from '@/game/coach'

afterEach(() => { hud.hints = []; hintGeo.skill.on = false })

describe('the coach names the key of the skill it points at', () => {
  it('changes the key when the ring moves to another skill', async () => {
    hud.device = 'mouse'
    hintGeo.skill.slot = 0
    hintGeo.skill.on = true
    hud.hints = [{ id: 'skill', pips: 3, done: 0, flash: 0 }] as typeof hud.hints
    const w = mount(CoachLayer)
    const key = (): unknown => (w.findComponent(InputGlyph).props() as { code?: string }).code
    tickHud(0.016)
    await nextTick()
    expect(key()).toBe('Digit1')
    hintGeo.skill.slot = 2
    tickHud(0.016)
    await nextTick()
    expect(key()).toBe('Digit3')
    w.unmount()
  })
})
