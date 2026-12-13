// @vitest-environment jsdom
// The Undercroft's goal line in the stash says what to do there (owner, 2026-12-10: "The smugglers' stash." named the place and
// nothing else): open its chests, counted, then on down the tunnel once they are plundered and the thieves are beaten.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'

vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (k: string, p?: Record<string, unknown>) => (p && 'n' in p ? `${k}:${p.n}` : k) }) }))

import UndercroftHud from '@/components/hud/UndercroftHud.vue'
import { underHud } from '@/game/state/underHud'
import { STASH_CHESTS } from '@/game/sim/undercroft'
import en from '@/i18n/locales/en'

beforeEach(() => {
  Object.assign(underHud, { active: true, phase: 'stash', chests: 0, thieves: false, station: false, riding: false, canRide: false, hopStop: false })
})

const line = (w: ReturnType<typeof mount>) => w.get('.under__goal').text()

describe('the stash line', () => {
  it('counts the chests, then the thieves, then sends him on', async () => {
    const w = mount(UndercroftHud)
    expect(line(w)).toBe('under.goal.stash:0')
    underHud.chests = 2
    await nextTick()
    expect(line(w)).toBe('under.goal.stash:2')
    underHud.chests = STASH_CHESTS
    underHud.thieves = true
    await nextTick()
    expect(line(w)).toBe('under.goal.thieves:3')
    underHud.thieves = false
    await nextTick()
    expect(line(w)).toBe('under.goal.stashDone:3')
  })

  it('the English lines say what to do', () => {
    const g = (en as unknown as { under: { goal: Record<string, string> } }).under.goal
    expect(g.stash).toMatch(/^Open .*\{n\}\/3/)
    expect(g.stashDone).toMatch(/Follow the tunnel/)
  })
})
