import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it } from 'vitest'
import { CONVERSATIONS } from '@/game/data/dialogs'
import { CHIEF_QUEST, QUESTS, decisionQuestOf } from '@/game/data/quests'
import { abortTalk, beginTalk, installTalkCode, linesAhead, openingLines, talk, talkNext, talkPick } from '@/game/talk'
import * as talkCode from '@/game/talkCode'
import { profile } from '@/game/state/profile'

/** Which recordings a conversation has fetched before they are spoken: every topic's first line before any second (2026-12-30). */
const opts = { stage: 'world' as const, onOpen: () => {}, onEnd: () => {} }
const topicsOf = (): { id: string; text: string }[] => talk.choices.filter(c => !c.locked.length)

describe('the lines fetched ahead', () => {
  beforeEach(() => { installTalkCode(talkCode); abortTalk(); profile.world.said = [] })

  it.each(CONVERSATIONS.map(c => [c.id, c] as const))('%s: walked up to, the greeting and then the topics are known, and nothing is remembered', (_, conv) => {
    const before = JSON.stringify([profile.world.said, profile.gold, profile.inv, profile.quests, profile.world.flags])
    const ahead = openingLines(conv)
    expect(JSON.stringify([profile.world.said, profile.gold, profile.inv, profile.quests, profile.world.flags])).toBe(before)
    expect(beginTalk(conv, opts)).toBe(true)
    const heard: string[] = []
    for (let n = 0; n < 40 && talk.phase === 'line'; n++) { heard.push(talk.line!.id); talkNext() }
    // What was heard until the list came up is what was fetched first, in that order; then what the hero may say.
    const labels = topicsOf().map(c => c.text)
    expect(ahead.slice(0, heard.length + labels.length)).toEqual([...new Set([...heard, ...labels])])
  })

  it('every topic picked: its first two lines were already asked for while the list was up', () => {
    let picked = 0
    for (const conv of CONVERSATIONS) {
      beginTalk(conv, opts)
      for (let n = 0; n < 40 && talk.phase === 'line'; n++) talkNext()
      const ids = topicsOf().filter(c => c.id !== 'end').map(c => c.id)
      abortTalk()
      for (const id of ids) {
        profile.world.said = []
        beginTalk(conv, opts)
        for (let n = 0; n < 40 && talk.phase === 'line'; n++) talkNext()
        const ahead = new Set(linesAhead())
        if (!talkPick(id)) { abortTalk(); continue }
        picked++
        for (let n = 0; n < 2 && talk.phase === 'line'; n++) { expect(ahead, `${conv.id} ${id}`).toContain(talk.line!.id); talkNext() }
        abortTalk()
      }
    }
    expect(picked).toBeGreaterThan(50)
  })

  it('a conversation about one topic asks for no other', () => {
    const conv = CONVERSATIONS.find(c => c.id === 'sunfordSmith')!
    beginTalk(conv, opts)
    for (let n = 0; n < 40 && talk.phase === 'line'; n++) talkNext()
    // (One that opens no window: after a window comes a word about it.)
    const topic = topicsOf().find(t => t.id !== 'end' && !conv.nodes.root!.choices.find(c => c.id === t.id)!.effects.some(e => e.t === 'open'))!.id
    abortTalk()
    beginTalk(conv, { ...opts, only: topic })
    const said = new Set(conv.nodes.root!.choices.find(c => c.id === topic)!.replies.flatMap(r => r.lines).map(l => l.id))
    expect(linesAhead().length).toBeGreaterThan(0)
    expect(linesAhead().slice(1).filter(id => !said.has(id))).toEqual([])
  })

  it('a won place knows whose decision follows', () => {
    for (const q of QUESTS) expect(decisionQuestOf(q.node)).toBe(q.id)
    expect(decisionQuestOf('plains')).toBe(CHIEF_QUEST)
    expect(decisionQuestOf('woods')).toBe('')
  })
})

describe('the decision after a fight', () => {
  it('its first words are fetched as the fight with the place\'s last boss begins, and asked again once it is won', () => {
    const src = readFileSync('src/use/useLoadAhead.ts', 'utf8')
    expect(src).toMatch(/!faced && u\.awake && sim\.groupById\(u\.group\)\?\.finale\) \{ faced = true; decision\(m\) \}/)
    expect(src).toMatch(/stage < LEAVING && !p\.town\) decision\(m\)/)
  })
})

describe('the way to the world map', () => {
  it('a retreat asks for the map before it leaves, a result screen as it opens', () => {
    const pause = readFileSync('src/components/modals/PauseModal.vue', 'utf8')
    expect(pause).toMatch(/const retreat = \(\): void => \{ loadMapAhead\(\); void retreatVisit\(\) \}/)
    expect(readFileSync('src/use/useLoadAhead.ts', 'utf8')).toMatch(/w === 'results'\) loadMapAhead\(\)/)
  })
})
