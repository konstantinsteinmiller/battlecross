import { describe, expect, it } from 'vitest'
import { CAMP_CAGE_FLAGS, CAMP_TEACHERS } from '@/game/sim/camp'
import { TOWNS, foundFlag } from '@/game/data/zones'
import { conversationOf } from '@/game/data/dialogs'
import { findBlock, meets } from '@/game/dialog/conditions'
import type { Cond, DialogWorld } from '@/game/dialog/types'

/**
 * The beast caller freed from the first level's cage teaches his rescuer in town (owner, 2026-12-13): opening the cage finds his
 * class on the spot, as the Goblin King's cage finds the Frostwarden's, and his test is asked only of a hero who left him caged.
 */
const world = (flags: string[]): DialogWorld => ({
  level: 2, gold: 0, attrs: {} as never, flags: new Set(flags), rep: {} as never, quests: {}, cleared: new Set(), said: new Set(), errands: {}
})

describe('the beast caller the hero let out of the cage', () => {
  const conv = conversationOf('sbMasterBeastcaller')!
  const topics = (w: DialogWorld): string[] => conv.nodes.root!.choices.filter(c => meets((c as { when?: Cond }).when, w, conv.id)).map(c => c.id)

  it('opening the cage finds his class', () => {
    expect(CAMP_TEACHERS.some(t => t.cls === 'beastcaller')).toBe(true)
    expect(CAMP_CAGE_FLAGS).toEqual([foundFlag('beastcaller')])
  })

  it('freed, he greets the hero as someone he knows and teaches; his test is not asked', () => {
    const w = world(CAMP_CAGE_FLAGS.slice())
    expect(findBlock(conv.greet, w, conv.id)?.id).toBe('open')
    const t = topics(w)
    expect(t).toContain('train')
    expect(t).toContain('class')
    expect(t).not.toContain('favor')
    expect(t).not.toContain('waiting')
  })

  it('left in the cage, he is a stranger with a test, in Sunford as in Silverbridge', () => {
    const w = world([])
    expect(findBlock(conv.greet, w, conv.id)?.id).toBe('hello')
    const t = topics(w)
    expect(t).toContain('favor')
    expect(t).not.toContain('train')
    for (const town of ['sunford', 'silverbridge'] as const) {
      const n = TOWNS[town].npcs.find(q => q.id === 'sbMasterBeastcaller')!
      expect(n.secret, town).toBe(foundFlag('beastcaller'))
    }
  })
})
